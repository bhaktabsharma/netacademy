import { subnet, toInt } from './ipv4';
import { acl, type Packet } from './netmath';

// A small training model of IOS. It is not Cisco software and assumes every enabled port is cabled.
export type Mode = 'exec' | 'priv' | 'config' | 'if' | 'vlan' | 'router' | 'dhcp' | 'line';
export type Kind = 'router' | 'switch';
type Iface = { shut: boolean; ip?: string; prefix?: number; mode?: 'access' | 'trunk'; vlan?: number; dot1q?: number; aclIn?: string; aclOut?: string; sec?: { max: number; violation: string; sticky: boolean }; nat?: string; portfast?: boolean; guard?: boolean; channel?: string };
export type Config = { host: string; ifaces: Record<string, Iface>; vlans: Record<string, string>; routes: string[]; acls: Record<string, string[]>; pools?: Record<string, { network?: string; router?: string; dns?: string }>; excluded?: string[]; pat?: string; domain?: string; users?: string[]; rsa?: string; ssh?: string; vty?: { range: string; transport?: string; local?: boolean }; priority?: Record<string, string>; rapid?: boolean; ospf?: { pid: string; id?: string; networks: string[]; passive: string[] } };
export type Device = { kind: Kind; mode: Mode; cfg: Config; startup: Config; at?: string };

export function factory(kind: Kind): Device {
  const names = kind === 'router' ? [0, 1, 2].map(n => `GigabitEthernet0/${n}`) : [...Array.from({ length: 24 }, (_, i) => `FastEthernet0/${i + 1}`), 'GigabitEthernet0/1', 'GigabitEthernet0/2'];
  const cfg: Config = { host: kind === 'router' ? 'Router' : 'Switch', ifaces: Object.fromEntries(names.map(n => [n, { shut: kind === 'router' }])), vlans: kind === 'switch' ? { 1: 'default' } : {}, routes: [], acls: {} };
  return { kind, mode: 'exec', cfg, startup: structuredClone(cfg) };
}
export const prompt = (d: Device) => d.cfg.host + { exec: '>', priv: '#', config: '(config)#', if: d.at?.includes('.') ? '(config-subif)#' : '(config-if)#', vlan: '(config-vlan)#', router: '(config-router)#', dhcp: '(dhcp-config)#', line: '(config-line)#' }[d.mode];

const ifName = (t: string) => {
  const m = t.toLowerCase().match(/^([a-z]+)(0\/\d+)(\.\d+)?$/);
  const type = m && ['GigabitEthernet', 'FastEthernet'].find(x => x.toLowerCase().startsWith(m[1]));
  return m && type ? type + m[2] + (m[3] ?? '') : null;
};
const prefixOf = (mask: string) => { const n = toInt(mask); if (n === null) return null; const inv = 2 ** 32 - 1 - n; return Number.isInteger(Math.log2(inv + 1)) ? 32 - Math.log2(inv + 1) : null; };
const VALID: Record<string, (t: string) => boolean> = {
  '<ip>': t => toInt(t) !== null, '<wild>': t => toInt(t) !== null, '<mask>': t => prefixOf(t) !== null,
  '<num>': t => /^\d+$/.test(t), '<word>': () => true, '<rule>': () => true, '<if>': t => ifName(t) !== null,
};
const up = (c: Config, n: string) => !c.ifaces[n].shut && !c.ifaces[n.split('.')[0]].shut;
const connected = (c: Config) => Object.entries(c.ifaces).filter(([n, i]) => i.ip && up(c, n)).map(([name, i]) => ({ name, ip: i.ip!, prefix: i.prefix!, net: subnet(i.ip!, i.prefix!)!.network }));

function showRoutes(c: Config) {
  const own = connected(c);
  const lines = own.flatMap(x => [`C    ${x.net}/${x.prefix} is directly connected, ${x.name}`, `L    ${x.ip}/32 is directly connected, ${x.name}`]);
  for (const r of c.routes) {
    const [dest, mask, hop] = r.split(' ');
    if (own.some(x => subnet(hop, x.prefix)!.network === x.net)) lines.push(`${dest === '0.0.0.0' && mask === '0.0.0.0' ? 'S*' : 'S '}   ${dest}/${prefixOf(mask)} [1/0] via ${hop}`);
  }
  return lines.join('\n') || 'No routes yet. Address and enable an interface.';
}
function running(d: Device) {
  const c = d.cfg, out = [`hostname ${c.host}`];
  if (c.domain) out.push(`ip domain-name ${c.domain}`);
  for (const u of c.users ?? []) out.push(`username ${u} secret <hidden>`);
  if (c.ssh) out.push(`ip ssh version ${c.ssh}`);
  if (c.rapid) out.push('spanning-tree mode rapid-pvst');
  for (const [v, p] of Object.entries(c.priority ?? {})) out.push(`spanning-tree vlan ${v} priority ${p}`);
  for (const a of c.excluded ?? []) out.push(`ip dhcp excluded-address ${a}`);
  for (const [n, p] of Object.entries(c.pools ?? {})) out.push(`ip dhcp pool ${n}`, ...(p.network ? [` network ${p.network}`] : []), ...(p.router ? [` default-router ${p.router}`] : []), ...(p.dns ? [` dns-server ${p.dns}`] : []));
  for (const [id, name] of Object.entries(c.vlans)) if (id !== '1') out.push(`vlan ${id}`, ` name ${name}`);
  for (const [n, i] of Object.entries(c.ifaces)) {
    const body = [i.dot1q ? ` encapsulation dot1Q ${i.dot1q}` : '', i.ip ? ` ip address ${i.ip} ${subnet(i.ip, i.prefix!)!.mask}` : '', i.vlan ? ` switchport access vlan ${i.vlan}` : '', i.mode ? ` switchport mode ${i.mode}` : '', i.aclIn ? ` ip access-group ${i.aclIn} in` : '', i.aclOut ? ` ip access-group ${i.aclOut} out` : '',
      ...(i.sec ? [' switchport port-security', i.sec.max > 1 ? ` switchport port-security maximum ${i.sec.max}` : '', i.sec.violation !== 'shutdown' ? ` switchport port-security violation ${i.sec.violation}` : '', i.sec.sticky ? ' switchport port-security mac-address sticky' : ''] : []), i.nat ? ` ip nat ${i.nat}` : '', i.portfast ? ' spanning-tree portfast' : '', i.guard ? ' spanning-tree bpduguard enable' : '', i.channel ? ` channel-group ${i.channel}` : '', i.shut ? ' shutdown' : ''].filter(Boolean);
    if (d.kind === 'router' || body.length) out.push(`interface ${n}`, ...body);
  }
  if (c.ospf) out.push(`router ospf ${c.ospf.pid}`, ...(c.ospf.id ? [` router-id ${c.ospf.id}`] : []), ...c.ospf.passive.map(p => ` passive-interface ${p}`), ...c.ospf.networks.map(n => ` network ${n}`));
  return [...out, ...c.routes.map(r => `ip route ${r}`), ...Object.entries(c.acls).flatMap(([id, rules]) => rules.map(r => `access-list ${id} ${r}`)), ...(c.pat ? [`ip nat inside source list ${c.pat} overload`] : []), ...(c.vty ? [`line vty ${c.vty.range}`, ...(c.vty.local ? [' login local'] : []), ...(c.vty.transport ? [` transport input ${c.vty.transport}`] : [])] : []), 'end'].join('\n');
}
const cur = (d: Device) => d.cfg.ifaces[d.at!];
const save = (d: Device) => { d.startup = structuredClone(d.cfg); return 'Building configuration...\n[OK]'; };
const go = (mode: Mode) => (d: Device) => { d.mode = mode; };

type Cmd = [modes: string, syntax: string, help: string, run: (d: Device, a: string[]) => string | void, kind?: Kind];
const SUB = 'config if vlan router dhcp line';
const pool_ = (d: Device) => d.cfg.pools![d.at!];
const secure = (d: Device) => (cur(d).sec ??= { max: 1, violation: 'shutdown', sticky: false });
const PORTS: Record<string, string> = { www: '80', telnet: '23', domain: '53' };
const COMMANDS: Cmd[] = [
  ['exec', 'enable', 'Enter privileged mode', go('priv')],
  ['priv', 'disable', 'Leave privileged mode', go('exec')],
  ['priv', 'configure terminal', 'Enter global configuration', d => { d.mode = 'config'; return 'Enter configuration commands, one per line.'; }],
  ['priv', 'copy running-config startup-config', 'Save the configuration', save],
  ['priv', 'write memory', 'Save the configuration', save],
  ['priv', 'reload', 'Restart from the saved configuration', d => { d.cfg = structuredClone(d.startup); d.mode = 'exec'; return 'Reloaded. Unsaved changes are gone.'; }],
  ['exec priv', 'show ip interface brief', 'Interface summary', d => Object.entries(d.cfg.ifaces).map(([n, i]) => `${n.padEnd(24)}${(i.ip ?? 'unassigned').padEnd(16)}${i.shut ? 'administratively down down' : up(d.cfg, n) ? 'up up' : 'down down'}`).join('\n')],
  ['exec priv', 'show ip route', 'Routing table', d => showRoutes(d.cfg), 'router'],
  ['exec priv', 'show vlan brief', 'VLANs and access ports', d => Object.entries(d.cfg.vlans).map(([id, name]) => `${id.padEnd(6)}${name.padEnd(16)}${Object.entries(d.cfg.ifaces).filter(([, i]) => i.mode !== 'trunk' && String(i.vlan ?? 1) === id).map(([n]) => n.replace('FastEthernet', 'Fa').replace('GigabitEthernet', 'Gi')).join(', ')}`).join('\n'), 'switch'],
  ['priv', 'show running-config', 'Current configuration', running],
  ['config', 'hostname <word>', 'Name the device', (d, [n]) => { if (!/^[a-z][\w-]{0,62}$/i.test(n)) return '% Invalid hostname'; d.cfg.host = n; }],
  ['config', 'interface <if>', 'Configure an interface', (d, [t]) => {
    const n = ifName(t)!, parent = n.split('.')[0];
    if (!d.cfg.ifaces[parent] || (n !== parent && d.kind === 'switch')) return '% Invalid interface';
    d.cfg.ifaces[n] ??= { shut: false }; d.at = n; d.mode = 'if';
  }],
  ['config', 'ip route <ip> <mask> <ip>', 'Add a static route', (d, [dest, mask, hop]) => {
    if (subnet(dest, prefixOf(mask)!)!.network !== dest) return '% Inconsistent address and mask';
    const r = `${dest} ${mask} ${hop}`; if (!d.cfg.routes.includes(r)) d.cfg.routes.push(r);
  }, 'router'],
  ['config', 'no ip route <ip> <mask> <ip>', 'Remove a static route', (d, a) => { d.cfg.routes = d.cfg.routes.filter(r => r !== a.join(' ')); }, 'router'],
  ['config', 'vlan <num>', 'Create or edit a VLAN', (d, [id]) => { if (+id < 1 || +id > 4094) return '% Invalid VLAN ID'; d.cfg.vlans[+id] ??= `VLAN${id.padStart(4, '0')}`; d.at = String(+id); d.mode = 'vlan'; }, 'switch'],
  ['vlan', 'name <word>', 'Name the VLAN', (d, [n]) => { if (d.at === '1') return '% Default VLAN 1 cannot be renamed'; d.cfg.vlans[d.at!] = n; }],
  ['config', 'router ospf <num>', 'Configure OSPF', (d, [pid]) => { if (d.cfg.ospf && d.cfg.ospf.pid !== pid) return '% This emulator models one OSPF process'; d.cfg.ospf ??= { pid, networks: [], passive: [] }; d.mode = 'router'; }, 'router'],
  ['router', 'network <ip> <wild> area <num>', 'Advertise matching interfaces', (d, [ip, w, area]) => { d.cfg.ospf!.networks.push(`${ip} ${w} area ${area}`); }],
  ['router', 'router-id <ip>', 'Set the router ID', (d, [id]) => { d.cfg.ospf!.id = id; }],
  ['router', 'passive-interface <if>', 'Stop hellos on an interface', (d, [t]) => { const n = ifName(t)!; if (!d.cfg.ifaces[n]) return '% Invalid interface'; d.cfg.ospf!.passive.push(n); }],
  ['if', 'ip address <ip> <mask>', 'Set the IPv4 address', (d, [ip, mask]) => {
    const p = prefixOf(mask)!, s = subnet(ip, p)!;
    if (d.at!.includes('.') && !cur(d).dot1q) return '% Set encapsulation dot1q before the address';
    if (p < 1 || (p < 31 && (ip === s.network || ip === s.broadcast))) return `Bad mask /${p} for address ${ip}`;
    const clash = Object.entries(d.cfg.ifaces).find(([n, i]) => n !== d.at && i.ip && subnet(ip, Math.min(p, i.prefix!))!.network === subnet(i.ip, Math.min(p, i.prefix!))!.network);
    if (clash) return `% ${s.network} overlaps with ${clash[0]}`;
    cur(d).ip = ip; cur(d).prefix = p;
  }, 'router'],
  ['if', 'encapsulation dot1q <num>', 'Tag this subinterface', (d, [v]) => { if (!d.at!.includes('.') || +v < 1 || +v > 4094) return '% Needs a subinterface and a valid VLAN'; cur(d).dot1q = +v; }, 'router'],
  ['if', 'shutdown', 'Disable the interface', d => { cur(d).shut = true; }],
  ['if', 'no shutdown', 'Enable the interface', d => { cur(d).shut = false; }],
  ['if', 'switchport mode access', 'Access port', d => { cur(d).mode = 'access'; }, 'switch'],
  ['if', 'switchport mode trunk', 'Trunk port', d => { cur(d).mode = 'trunk'; }, 'switch'],
  ['if', 'switchport access vlan <num>', 'Assign the access VLAN', (d, [v]) => {
    if (+v < 1 || +v > 4094) return '% Invalid VLAN ID';
    cur(d).vlan = +v;
    if (!d.cfg.vlans[+v]) { d.cfg.vlans[+v] = `VLAN${v.padStart(4, '0')}`; return `% Access VLAN does not exist. Creating vlan ${+v}`; }
  }, 'switch'],
  ['config', 'access-list <num> <rule>', 'Extended ACL entry (100-199)', (d, [id, ...words]) => {
    if (+id >= 1 && +id <= 99) {
      const [action, a, b] = words.map(w => w.toLowerCase());
      const ok = (action === 'permit' || action === 'deny') && ((words.length === 2 && a === 'any') || (words.length === 3 && (a === 'host' ? toInt(b) !== null : toInt(a) !== null && toInt(b) !== null)));
      if (!ok) return '% Invalid rule. Example: permit 192.168.10.0 0.0.0.255';
      (d.cfg.acls[id] ??= []).push(words.join(' ').toLowerCase()); return;
    }
    if (+id < 100 || +id > 199) return '% Use 1-99 (standard) or 100-199 (extended)';
    const rule = words.join(' ').toLowerCase().replace(/eq (www|telnet|domain)$/, (_, p) => `eq ${PORTS[p]}`);
    if ('error' in acl(rule, { protocol: 'tcp', src: '0.0.0.0', dst: '0.0.0.0', port: 0 })) return '% Invalid rule. Example: permit tcp host 10.0.0.1 any eq 80';
    (d.cfg.acls[id] ??= []).push(rule);
  }, 'router'],
  ['config', 'no access-list <num>', 'Delete a whole ACL', (d, [id]) => { delete d.cfg.acls[id]; }, 'router'],
  ['if', 'ip access-group <num> <word>', 'Apply an ACL: in or out', (d, [id, way]) => {
    if ('in'.startsWith(way.toLowerCase())) cur(d).aclIn = id; else if ('out'.startsWith(way.toLowerCase())) cur(d).aclOut = id; else return '% Use in or out';
  }, 'router'],
  ['exec priv', 'show access-lists', 'ACL entries', d => Object.entries(d.cfg.acls).map(([id, rules]) => `${+id < 100 ? 'Standard' : 'Extended'} IP access list ${id}\n${rules.map((r, i) => `    ${(i + 1) * 10} ${r}`).join('\n')}`).join('\n') || 'No access lists.', 'router'],
  ['if', 'switchport port-security', 'Enable port security', d => { if (!cur(d).mode) return '% Command rejected: set switchport mode access first.'; secure(d); }, 'switch'],
  ['if', 'switchport port-security maximum <num>', 'Secure address limit', (d, [n]) => { if (+n < 1) return '% Invalid maximum'; secure(d).max = +n; }, 'switch'],
  ['if', 'switchport port-security violation <word>', 'shutdown, restrict or protect', (d, [v]) => { const mode = ['shutdown', 'restrict', 'protect'].find(x => x.startsWith(v.toLowerCase())); if (!mode) return '% Use shutdown, restrict or protect'; secure(d).violation = mode; }, 'switch'],
  ['if', 'switchport port-security mac-address sticky', 'Learn and keep addresses', d => { secure(d).sticky = true; }, 'switch'],
  ['exec priv', 'show port-security interface <if>', 'Port security settings', (d, [t]) => {
    const i = d.cfg.ifaces[ifName(t)!];
    if (!i) return '% Invalid interface';
    return `Port Security         : ${i.sec ? 'Enabled' : 'Disabled'}\nViolation Mode        : ${i.sec?.violation ?? 'shutdown'}\nMaximum MAC Addresses : ${i.sec?.max ?? 1}\nSticky learning       : ${i.sec?.sticky ? 'Yes' : 'No'}`;
  }, 'switch'],
  ['config', 'ip dhcp excluded-address <ip> <ip>', 'Reserve a range', (d, a) => { (d.cfg.excluded ??= []).push(a.join(' ')); }, 'router'],
  ['config', 'ip dhcp pool <word>', 'Create a DHCP pool', (d, [n]) => { (d.cfg.pools ??= {})[n] ??= {}; d.at = n; d.mode = 'dhcp'; }, 'router'],
  ['dhcp', 'network <ip> <mask>', 'Subnet to lease', (d, [ip, m]) => { if (subnet(ip, prefixOf(m)!)!.network !== ip) return '% Inconsistent address and mask'; pool_(d).network = `${ip} ${m}`; }],
  ['dhcp', 'default-router <ip>', 'Client gateway', (d, [ip]) => { pool_(d).router = ip; }],
  ['dhcp', 'dns-server <ip>', 'Client DNS server', (d, [ip]) => { pool_(d).dns = ip; }],
  ['if', 'ip nat inside', 'Private side', d => { cur(d).nat = 'inside'; }, 'router'],
  ['if', 'ip nat outside', 'Public side', d => { cur(d).nat = 'outside'; }, 'router'],
  ['config', 'ip nat inside source list <num> interface <if> overload', 'Port address translation', (d, [list, t]) => {
    const n = ifName(t)!;
    if (!d.cfg.ifaces[n]) return '% Invalid interface';
    d.cfg.pat = `${list} interface ${n}`;
  }, 'router'],
  ['config', 'ip domain-name <word>', 'Set the domain name', (d, [n]) => { d.cfg.domain = n; }],
  ['config', 'username <word> secret <word>', 'Create a local user', (d, [u]) => { if (!(d.cfg.users ??= []).includes(u)) d.cfg.users.push(u); }],
  ['config', 'crypto key generate rsa modulus <num>', 'Create SSH keys', (d, [bits]) => {
    if (d.cfg.host === 'Router' || d.cfg.host === 'Switch') return '% Set a hostname first';
    if (!d.cfg.domain) return '% Set ip domain-name first';
    if (+bits < 768 || +bits > 4096) return '% Use 768 to 4096 bits (2048 recommended)';
    d.cfg.rsa = bits; return `Generated ${bits}-bit RSA keys (simulated).`;
  }],
  ['config', 'ip ssh version <num>', 'SSH version', (d, [v]) => { if (v !== '1' && v !== '2') return '% Use 1 or 2'; d.cfg.ssh = v; }],
  ['config', 'line vty <num> <num>', 'Remote access lines', (d, [x, y]) => { d.cfg.vty = { ...d.cfg.vty, range: `${x} ${y}` }; d.mode = 'line'; }],
  ['line', 'transport input <word>', 'ssh, telnet, all or none', (d, [w]) => { if (!['ssh', 'telnet', 'all', 'none'].includes(w.toLowerCase())) return '% Use ssh, telnet, all or none'; d.cfg.vty!.transport = w.toLowerCase(); }],
  ['line', 'login local', 'Use local usernames', d => { d.cfg.vty!.local = true; }],
  ['config', 'spanning-tree mode rapid-pvst', 'Use rapid STP', d => { d.cfg.rapid = true; }, 'switch'],
  ['config', 'spanning-tree vlan <num> priority <num>', 'Influence the root election', (d, [v, p]) => { if (+p > 61440 || +p % 4096) return '% Priority must be 0-61440 in steps of 4096'; (d.cfg.priority ??= {})[v] = p; }, 'switch'],
  ['if', 'spanning-tree portfast', 'Edge port', d => { cur(d).portfast = true; }, 'switch'],
  ['if', 'spanning-tree bpduguard enable', 'Disable on BPDU', d => { cur(d).guard = true; }, 'switch'],
  ['if', 'channel-group <num> mode <word>', 'Join an EtherChannel', (d, [g, m]) => { if (!['active', 'passive', 'on', 'desirable', 'auto'].includes(m.toLowerCase())) return '% Use active, passive, on, desirable or auto'; cur(d).channel = `${g} mode ${m.toLowerCase()}`; }, 'switch'],
  ['exec priv', 'show etherchannel summary', 'Configured channel members', d => Object.entries(d.cfg.ifaces).filter(([, i]) => i.channel).map(([n, i]) => `group ${i.channel}  ${n}`).join('\n') || 'No channel groups configured.', 'switch'],
  [SUB, 'exit', 'Go back one level', d => { d.mode = d.mode === 'config' ? 'priv' : 'config'; }],
  [SUB, 'end', 'Return to privileged mode', go('priv')],
  ['exec priv', 'exit', 'Leave this level', go('exec')],
];

const part = (p: string[], i: number) => p[p.length - 1] === '<rule>' ? p[Math.min(i, p.length - 1)] : p[i];
const fits = (part: string, t: string) => part.startsWith('<') ? VALID[part](t) : part.startsWith(t.toLowerCase());
const pool = (d: Device, mode: Mode) => COMMANDS.filter(c => c[0].split(' ').includes(mode) && (!c[4] || c[4] === d.kind));

export function exec(device: Device, line: string): { device: Device; out: string } {
  const d = structuredClone(device), tokens = line.trim().split(/\s+/).filter(Boolean);
  if (!tokens.length) return { device: d, out: '' };
  if (tokens[0] === 'do' && d.mode !== 'exec' && d.mode !== 'priv') {
    const r = exec({ ...d, mode: 'priv' }, tokens.slice(1).join(' '));
    return { device: { ...r.device, mode: d.mode }, out: r.out };
  }
  const find = (mode: Mode) => pool(d, mode).filter(c => { const p = c[1].split(' '); return tokens.every((t, i) => !!part(p, i) && fits(part(p, i), t)); });
  let found = find(d.mode);
  if (!found.length && ['if', 'vlan', 'router', 'dhcp', 'line'].includes(d.mode)) found = find('config');
  const full = found.filter(c => { const p = c[1].split(' '); return p.length === tokens.length || (p[p.length - 1] === '<rule>' && tokens.length > p.length); });
  if (full.length === 1) { const p = full[0][1].split(' '); return { device: d, out: full[0][3](d, tokens.filter((_, i) => part(p, i).startsWith('<'))) || '' }; }
  return { device: d, out: full.length ? '% Ambiguous command' : found.length ? '% Incomplete command.' : `% Invalid input: "${line.trim()}". Type ? for help.` };
}

/** IOS-style context help for the text typed before "?". */
export function help(d: Device, line: string): string {
  const tokens = line.trim().split(/\s+/).filter(Boolean), last = line && !line.endsWith(' ') ? tokens.pop()! : '';
  const options = new Map<string, string>();
  for (const [, syntax, text] of pool(d, d.mode)) {
    const p = syntax.split(' ');
    if (!tokens.every((t, i) => !!part(p, i) && fits(part(p, i), t))) continue;
    const next = part(p, tokens.length);
    if (!next) { if (!last) options.set('<cr>', ''); } else if (next.startsWith(last.toLowerCase())) options.set(next, p.length === tokens.length + 1 ? text : '');
  }
  return [...options].map(([k, v]) => `  ${k.padEnd(20)}${v}`).join('\n') || '% Unrecognized command';
}

type Mission = [task: string, hint: string, why: string, done: (c: Config, saved: Config) => boolean];
const same = (a: Config, b: Config) => JSON.stringify(a) === JSON.stringify(b);
export const MISSIONS: Record<Kind, Mission[]> = {
  router: [
    ['Beginner: name the router R1', 'enable, configure terminal, hostname', 'Clear names stop you configuring the wrong device.', c => c.host === 'R1'],
    ['Beginner: give G0/0 192.168.10.1 255.255.255.192 and enable it', 'interface g0/0, ip address, no shutdown', 'Router ports start shut down. An address on an enabled port creates a connected route.', c => { const i = c.ifaces['GigabitEthernet0/0']; return i.ip === '192.168.10.1' && i.prefix === 26 && !i.shut; }],
    ['Intermediate: route 192.168.2.0/24 via 192.168.10.2', 'ip route in global configuration', 'A static route is installed only while its next hop can be reached.', c => c.routes.includes('192.168.2.0 255.255.255.0 192.168.10.2')],
    ['Advanced: let only 192.168.10.10 use HTTP on 10.0.0.5, keep other traffic, apply inbound on G0/0', 'three access-list 101 lines, then ip access-group 101 in', 'The first match wins, and without a final permit the implicit deny blocks everything else.', c => {
      const rules = (c.acls[c.ifaces['GigabitEthernet0/0'].aclIn ?? ''] ?? []).join('\n');
      const is = (action: string, src: string, port: number, protocol: Packet['protocol'] = 'tcp') => { const r = acl(rules, { protocol, src, dst: '10.0.0.5', port }); return 'action' in r && r.action === action; };
      return is('permit', '192.168.10.10', 80) && is('deny', '192.168.10.11', 80) && is('permit', '192.168.10.11', 23) && is('permit', '192.168.10.11', 0, 'icmp');
    }],
    ['Advanced: DHCP pool for 192.168.10.0 255.255.255.192 with gateway 192.168.10.1, excluding .1 to .9', 'ip dhcp excluded-address, then ip dhcp pool', 'Excluded addresses stay free for routers and servers.', c => !!c.excluded?.includes('192.168.10.1 192.168.10.9') && Object.values(c.pools ?? {}).some(p => p.network === '192.168.10.0 255.255.255.192' && p.router === '192.168.10.1')],
    ['Advanced: PAT for that subnet with access list 1, inside G0/0, outside G0/1', 'access-list 1, ip nat inside and outside, then ip nat inside source ... overload', 'PAT lets many inside hosts share the outside address by port number.', c => !!c.acls['1']?.includes('permit 192.168.10.0 0.0.0.63') && c.ifaces['GigabitEthernet0/0'].nat === 'inside' && c.ifaces['GigabitEthernet0/1'].nat === 'outside' && c.pat === '1 interface GigabitEthernet0/1'],
    ['Advanced: allow only SSH for remote login', 'hostname, domain name, username, RSA keys, ip ssh version 2, then line vty', 'SSH encrypts the session. Telnet sends it in clear text.', c => !!c.rsa && !!c.users?.length && c.ssh === '2' && !!c.vty?.local && c.vty.transport === 'ssh'],
    ['Advanced: save your work', 'copy running-config startup-config', 'Unsaved running configuration is lost on reload.', (c, s) => c.host === 'R1' && same(c, s)],
  ],
  switch: [
    ['Beginner: create VLAN 10 named SALES', 'vlan 10, then name', 'A VLAN is a separate broadcast domain.', c => c.vlans[10] === 'SALES'],
    ['Intermediate: make Fa0/1 an access port in VLAN 10', 'switchport mode access, switchport access vlan 10', 'An access port carries one data VLAN to an end device.', c => { const i = c.ifaces['FastEthernet0/1']; return i.mode === 'access' && i.vlan === 10; }],
    ['Intermediate: make G0/1 a trunk', 'switchport mode trunk', 'A trunk carries several VLANs between devices.', c => c.ifaces['GigabitEthernet0/1'].mode === 'trunk'],
    ['Advanced: secure Fa0/1 with a maximum of 2, restrict mode and sticky learning', 'switchport port-security, then maximum, violation and mac-address sticky', 'This limits which devices can use the port, and restrict logs violations without disabling it.', c => { const x = c.ifaces['FastEthernet0/1'].sec; return !!x && x.max === 2 && x.violation === 'restrict' && x.sticky; }],
    ['Advanced: set VLAN 10 priority to 4096, and protect edge port Fa0/2 with PortFast and BPDU Guard', 'spanning-tree vlan 10 priority, then two interface commands', 'The lowest priority wins the root election. BPDU Guard disables an edge port that hears another switch.', c => c.priority?.['10'] === '4096' && !!c.ifaces['FastEthernet0/2'].portfast && !!c.ifaces['FastEthernet0/2'].guard],
    ['Advanced: bundle G0/1 and G0/2 in channel group 1 with LACP active', 'channel-group 1 mode active on each port', 'LACP negotiates the bundle, and STP treats it as one link.', c => ['1', '2'].every(n => c.ifaces[`GigabitEthernet0/${n}`].channel === '1 mode active')],
    ['Advanced: save your work', 'write memory', 'Saved configuration survives a reload.', (c, s) => c.vlans[10] === 'SALES' && same(c, s)],
  ],
};
