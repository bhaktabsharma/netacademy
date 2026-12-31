export type Packet = { n: number; t: number; src: string; dst: string; proto: string; info: string; detail: string[]; ips?: string[]; l4?: string; ports?: number[]; flags?: string; retx?: boolean };
type Test = (p: Packet) => boolean;

function term(t: string): Test | null {
  if (['arp', 'icmp', 'dns', 'dhcp', 'http', 'tls'].includes(t)) return p => p.proto.toLowerCase() === t;
  if (t === 'tcp' || t === 'udp') return p => p.l4 === t;
  if (t === 'tcp.analysis.retransmission') return p => !!p.retx;
  const ip = t.match(/^ip\.addr\s*==\s*([\d.]+)$/);
  if (ip) return p => !!p.ips?.includes(ip[1]);
  const port = t.match(/^(tcp|udp)\.port\s*==\s*(\d+)$/);
  if (port) return p => p.l4 === port[1] && !!p.ports?.includes(+port[2]);
  const flag = t.match(/^tcp\.flags\.(syn|ack|reset|fin)\s*==\s*([01])$/);
  if (flag) return p => p.flags !== undefined && p.flags.includes(flag[1][0].toUpperCase()) === (flag[2] === '1');
  return null;
}

/** A small subset of Wireshark display filters joined by &&. Null means unsupported. */
export function filterPackets(list: Packet[], expr: string): Packet[] | null {
  if (!expr.trim()) return list;
  const tests = expr.trim().toLowerCase().split('&&').map(t => term(t.trim()));
  return tests.every(Boolean) ? list.filter(p => tests.every(f => f!(p))) : null;
}
