import { subnet, toInt } from './ipv4';

export type Node = { id: string; kind: 'pc' | 'switch' | 'router'; addr?: string; gw?: string; routes?: string };
export type Link = { a: string; b: string; up: boolean; addrA?: string; addrB?: string };
export type Net = { nodes: Node[]; links: Link[] };
export type Step = { text: string; path: string[]; l2?: [string, string]; l3?: [string, string, number] };
type Port = { node: string; link: number; mac: string; ip: string; prefix: number };

export const example = (): Net => ({
  nodes: [{ id: 'PC-A', kind: 'pc', addr: '192.168.1.10/24', gw: '192.168.1.1' }, { id: 'S1', kind: 'switch' }, { id: 'R1', kind: 'router', routes: '192.168.2.0/24 10.0.0.2' },
    { id: 'R2', kind: 'router', routes: '192.168.1.0/24 10.0.0.1' }, { id: 'PC-C', kind: 'pc', addr: '192.168.2.10/24', gw: '192.168.2.1' }, { id: 'PC-B', kind: 'pc', addr: '192.168.1.11/24', gw: '192.168.1.1' }],
  links: [{ a: 'PC-A', b: 'S1', up: true }, { a: 'PC-B', b: 'S1', up: true }, { a: 'S1', b: 'R1', up: true, addrB: '192.168.1.1/24' },
    { a: 'R1', b: 'R2', up: true, addrA: '10.0.0.1/30', addrB: '10.0.0.2/30' }, { a: 'R2', b: 'PC-C', up: true, addrA: '192.168.2.1/24' }],
});

const address = (a?: string) => { const m = a?.trim().match(/^([\d.]+)\/(\d{1,2})$/); return m && subnet(m[1], +m[2]) ? { ip: m[1], prefix: +m[2] } : null; };
const inNet = (ip: string, net: string, p: number) => subnet(ip, p)?.network === subnet(net, p)?.network;
const hex = (n: number) => n.toString(16).padStart(2, '0');

function port(net: Net, id: string, link: number): Port | null {
  const i = net.nodes.findIndex(n => n.id === id), node = net.nodes[i], l = net.links[link];
  if (node.kind === 'switch' || (node.kind === 'pc' && net.links.findIndex(x => x.a === id || x.b === id) !== link)) return null;
  const a = address(node.kind === 'pc' ? node.addr : l.a === id ? l.addrA : l.addrB);
  return a && { node: id, link, mac: `02:00:00:00:${hex(i + 1)}:${hex(node.kind === 'pc' ? 1 : link + 1)}`, ...a };
}
export const portsOf = (net: Net, id: string): Port[] => net.links.flatMap((l, i) => l.a === id || l.b === id ? port(net, id, i) ?? [] : []);

/** Ports reachable at layer 2 through one link, crossing switches. */
function segment(net: Net, from: Port) {
  const found: (Port & { path: string[] })[] = [], seen = new Set([from.node]);
  const queue: [number, string, string[]][] = [[from.link, from.node, [from.node]]];
  while (queue.length) {
    const [li, at, path] = queue.shift()!, l = net.links[li], next = l.a === at ? l.b : l.a;
    if (!l.up || seen.has(next)) continue;
    if (net.nodes.find(n => n.id === next)!.kind === 'switch') {
      seen.add(next);
      net.links.forEach((x, j) => { if (x.a === next || x.b === next) queue.push([j, next, [...path, next]]); });
    } else { const p = port(net, next, li); if (p) found.push({ ...p, path: [...path, next] }); }
  }
  return found;
}

function route(net: Net, node: Node, dst: string): { out: Port; hop: string } | string {
  const ports = portsOf(net, node.id);
  if (!ports.length) return `${node.id} has no usable address or cable`;
  if (node.kind === 'pc') {
    const p = ports[0];
    if (inNet(dst, p.ip, p.prefix)) return { out: p, hop: dst };
    if (!node.gw) return `${node.id}: ${dst} is outside its subnet and no gateway is set`;
    if (toInt(node.gw) === null || !inNet(node.gw, p.ip, p.prefix)) return `${node.id}: gateway ${node.gw} is not inside its subnet`;
    return { out: p, hop: node.gw };
  }
  // Longest prefix wins; a connected network beats a static route of equal length.
  let best: { out: Port; hop: string; len: number } | undefined;
  const live = ports.filter(p => net.links[p.link].up);
  for (const p of live) if (inNet(dst, p.ip, p.prefix) && (!best || p.prefix > best.len)) best = { out: p, hop: dst, len: p.prefix };
  for (const line of (node.routes ?? '').split('\n')) {
    const [to, hop = ''] = line.trim().split(/\s+/), t = address(to);
    if (!t || toInt(hop) === null || !inNet(dst, t.ip, t.prefix) || (best && t.prefix <= best.len)) continue;
    const out = live.find(p => inNet(hop, p.ip, p.prefix));
    if (out) best = { out, hop, len: t.prefix };
  }
  return best ?? `${node.id} has no route to ${dst}`;
}

function send(net: Net, from: string, src: string, dst: string, kind: string, steps: Step[]): string | null {
  let at = from;
  for (let ttl = 64; ttl > 0; ttl--) {
    const node = net.nodes.find(n => n.id === at)!;
    if (at !== from && node.kind === 'pc') return `${at} is a PC and does not forward packets`;
    const r = route(net, node, dst);
    if (typeof r === 'string') return r;
    const peers = segment(net, r.out).filter(p => p.ip === r.hop);
    if (!peers.length) return `${at} sends an ARP request for ${r.hop} and gets no reply`;
    if (peers.length > 1) return `Duplicate address ${r.hop}: ${peers.map(p => p.node).join(' and ')} both answer ARP`;
    const peer = peers[0];
    steps.push({ text: `ARP (if not cached): ${at} asks who has ${r.hop}; ${peer.node} answers.`, path: peer.path });
    steps.push({ text: `${kind}: ${at} sends a frame to ${peer.node}.`, path: peer.path, l2: [r.out.mac, peer.mac], l3: [src, dst, ttl] });
    at = peer.node;
    if (portsOf(net, at).some(p => p.ip === dst)) return null;
  }
  return 'TTL expired: there is a routing loop';
}

export function ping(net: Net, from: string, dst: string): { ok: boolean; steps: Step[]; message: string } {
  const steps: Step[] = [], own = portsOf(net, from), src = own[0]?.ip;
  if (!src) return { ok: false, steps, message: `${from} needs a cable and an address such as 192.168.1.10/24` };
  if (toInt(dst) === null) return { ok: false, steps, message: 'Enter a valid destination address' };
  if (own.some(p => p.ip === dst)) return { ok: true, steps, message: 'That address belongs to the sender' };
  const out = send(net, from, src, dst, 'Echo request', steps);
  if (out) return { ok: false, steps, message: out };
  const path = steps[steps.length - 1].path, back = send(net, path[path.length - 1], dst, src, 'Echo reply', steps);
  return back ? { ok: false, steps, message: `The request arrived but the reply failed. ${back}` } : { ok: true, steps, message: `Ping succeeded: reply from ${dst}` };
}

export function healthy(net: Net) {
  const pcs = net.nodes.filter(n => n.kind === 'pc');
  return pcs.length > 1 && pcs.every(a => pcs.every(b => { const t = portsOf(net, b.id)[0]; return a === b || (!!t && ping(net, a.id, t.ip).ok); }));
}

/** Applies one random fault that really breaks a healthy network. */
export function inject(net: Net, random = Math.random): { net: Net; answer: string } | null {
  if (!healthy(net)) return null;
  const faults: ((c: Net) => string)[] = [
    ...net.links.map((_, i) => (c: Net) => { c.links[i].up = false; return `The cable between ${c.links[i].a} and ${c.links[i].b} was disconnected.`; }),
    ...net.nodes.flatMap((n, i) => [
      ...(n.gw ? [(c: Net) => { c.nodes[i].gw = n.gw!.replace(/\d+$/, '254'); return `${n.id} has the wrong default gateway.`; },
        (c: Net) => { c.nodes[i].addr = n.addr!.replace(/\/\d+$/, '/30'); return `${n.id} has the wrong subnet mask.`; }] : []),
      ...(n.routes ? [(c: Net) => { c.nodes[i].routes = ''; return `${n.id} lost its static routes.`; }] : []),
    ]),
  ];
  while (faults.length) {
    const copy = structuredClone(net), answer = faults.splice(Math.floor(random() * faults.length), 1)[0](copy);
    if (!healthy(copy)) return { net: copy, answer };
  }
  return null;
}
