import { subnet, toInt, toIp } from './ipv4';
import type { Question } from '../content/types';

const size = (p: number) => 2 ** (32 - p);
export function cidr(text: string) {
  const m = text.trim().match(/^([\d.]+)\/(\d{1,2})$/);
  const r = m && subnet(m[1], +m[2]);
  return m && r ? { start: toInt(r.network)!, prefix: +m[2], network: r.network } : null;
}

/** Largest need first. Returns null if input is invalid or the block is too small. */
export function vlsm(block: string, needs: number[]) {
  const base = cidr(block);
  if (!base || !needs.length || needs.some(n => !Number.isInteger(n) || n < 1)) return null;
  let at = base.start;
  const out: { hosts: number; subnet: string; mask: string; first: string; last: string }[] = [];
  for (const hosts of [...needs].sort((a, b) => b - a)) {
    const p = 32 - Math.max(2, Math.ceil(Math.log2(hosts + 2)));
    if (p < base.prefix || at + size(p) > base.start + size(base.prefix)) return null;
    const r = subnet(toIp(at), p)!;
    out.push({ hosts, subnet: `${r.network}/${p}`, mask: r.mask, first: r.first, last: r.last });
    at += size(p);
  }
  return out;
}

/** Smallest single prefix covering every input, plus how many addresses it adds. */
export function summarise(list: string[]) {
  const parsed = list.map(cidr);
  if (!parsed.length || parsed.some(x => !x)) return null;
  const ranges = parsed.map(x => [x!.start, x!.start + size(x!.prefix) - 1]).sort((a, b) => a[0] - b[0]);
  const lo = ranges[0][0], hi = Math.max(...ranges.map(r => r[1]));
  let p = 32;
  while (Math.floor(lo / size(p)) !== Math.floor(hi / size(p))) p--;
  let covered = 0, end = -1;
  for (const [a, b] of ranges) { if (b > end) { covered += b - Math.max(a, end + 1) + 1; end = b; } }
  return { summary: `${toIp(lo - (lo % size(p)))}/${p}`, extra: size(p) - covered };
}

export type Packet = { protocol: 'tcp' | 'udp' | 'icmp'; src: string; dst: string; port: number };

/** IOS-style extended ACL subset. First match wins; line 0 is the implicit deny. */
export function acl(rules: string, pkt: Packet): { action: 'permit' | 'deny'; line: number } | { error: string } {
  const src = toInt(pkt.src), dst = toInt(pkt.dst);
  if (src === null || dst === null) return { error: 'Enter valid source and destination addresses.' };
  let hit: { action: 'permit' | 'deny'; line: number } | undefined;
  const lines = rules.split('\n');
  for (let i = 0; i < lines.length; i++) {
    const w = lines[i].trim().toLowerCase().split(/\s+/);
    if (!w[0]) continue;
    const bad = { error: `Line ${i + 1} is not valid. Example: permit tcp 192.168.1.0 0.0.0.255 host 10.0.0.5 eq 80` };
    const [action, proto] = [w.shift(), w.shift()];
    if ((action !== 'permit' && action !== 'deny') || !['ip', 'tcp', 'udp', 'icmp'].includes(proto ?? '')) return bad;
    const address = () => {
      const first = w.shift();
      if (first === 'any') return [0, 2 ** 32 - 1];
      const a = toInt((first === 'host' ? w.shift() : first) ?? ''), wild = first === 'host' ? 0 : toInt(w.shift() ?? '');
      return a === null || wild === null ? null : [a, wild];
    };
    const s = address(), d = address();
    let port: number | undefined;
    if (w[0] === 'eq' && (proto === 'tcp' || proto === 'udp') && /^\d+$/.test(w[1] ?? '') && +w[1] <= 65535) port = +w.splice(0, 2)[1];
    if (!s || !d || w.length) return bad;
    const match = (ip: number, [a, wild]: number[]) => (((ip ^ a) & ~wild) >>> 0) === 0;
    if (!hit && (proto === 'ip' || proto === pkt.protocol) && match(src, s) && match(dst, d) && (port === undefined || port === pkt.port)) hit = { action, line: i + 1 };
  }
  return hit ?? { action: 'deny', line: 0 };
}

/** Six typed questions, easiest first. */
export function drill(random = Math.random): Question[] {
  const int = (a: number, b: number) => a + Math.floor(random() * (b - a + 1));
  const net = () => { const p = int(25, 29), ip = `192.168.${int(0, 254)}.${int(1, 254)}`; return { p, ip, r: subnet(ip, p)!, block: size(p) }; };
  const q = (s: string, text: string, a: string | number, why: string): Question => ({ s, q: text, a: String(a), why });
  const a = net(), b = net(), c = net(), d = net(), e = net(), need = int(5, 120), np = 32 - Math.ceil(Math.log2(need + 2));
  return [
    q('host bits', `Usable hosts in a /${a.p}?`, a.r.hosts, `32 − ${a.p} = ${32 - a.p} host bits: 2^${32 - a.p} − 2 = ${a.r.hosts}.`),
    q('mask octets', `Dotted mask for /${b.p}?`, b.r.mask, `The block size is ${b.block}, so the last octet is 256 − ${b.block}.`),
    q('block size', `Network address of ${c.ip}/${c.p}?`, c.r.network, `Block ${c.block}: take the highest multiple of ${c.block} not above the last octet.`),
    q('broadcast address', `Broadcast address of ${d.ip}/${d.p}?`, d.r.broadcast, `Network ${d.r.network} plus block ${d.block}, minus 1.`),
    q('usable range', `Last usable host in the subnet of ${e.ip}/${e.p}?`, e.r.last, `One below the broadcast address ${e.r.broadcast}.`),
    q('VLSM sizing', `Longest prefix that fits ${need} hosts? Answer without the slash.`, np, `2^${32 - np} − 2 = ${size(np) - 2} hosts, which holds ${need}; one bit fewer does not.`),
  ];
}
