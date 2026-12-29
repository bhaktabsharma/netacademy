export type Step = [at: number, text: string, srcMac: string, dstMac: string, srcIp: string, dstIp: string, ttl: number | ''];
const A = '192.168.1.10', B = '192.168.1.20', S = '203.0.113.10', ALL = 'FF:FF:FF:FF:FF:FF';
export const nodes = (remote: boolean) => (remote ? ['PC-A', 'Switch', 'R1', 'R2', 'Server'] : ['PC-A', 'Switch', 'PC-B']);
export const journey = (remote: boolean): Step[] => remote ? [
  [0, '203.0.113.10 is outside 192.168.1.0/24, so PC-A must use its gateway, 192.168.1.1.', '', '', '', '', ''],
  [0, 'PC-A broadcasts an ARP request for the gateway.', 'MAC-A', ALL, A, '192.168.1.1', ''],
  [2, 'R1 answers with the MAC of its LAN interface.', 'MAC-R1a', 'MAC-A', '192.168.1.1', A, ''],
  [0, 'PC-A sends the packet: the server’s IP inside a frame for R1.', 'MAC-A', 'MAC-R1a', A, S, 64],
  [1, 'The switch forwards by destination MAC and changes nothing.', 'MAC-A', 'MAC-R1a', A, S, 64],
  [2, 'R1 finds the longest matching route, lowers TTL and builds a new frame for R2.', 'MAC-R1b', 'MAC-R2a', A, S, 63],
  [3, 'R2 does the same and frames the packet for the server.', 'MAC-R2b', 'MAC-S', A, S, 62],
  [4, 'The server replies through its own gateway.', 'MAC-S', 'MAC-R2b', S, A, 64],
  [2, 'R2 has forwarded the reply to R1.', 'MAC-R2a', 'MAC-R1b', S, A, 63],
  [0, 'R1 delivers the reply to PC-A through the switch.', 'MAC-R1a', 'MAC-A', S, A, 62],
] : [
  [0, '192.168.1.20 is in PC-A’s own /24, so no router is needed.', '', '', '', '', ''],
  [0, 'PC-A broadcasts an ARP request for PC-B.', 'MAC-A', ALL, A, B, ''],
  [1, 'The switch learns MAC-A on its port and floods the broadcast.', 'MAC-A', ALL, A, B, ''],
  [2, 'PC-B answers with a unicast ARP reply.', 'MAC-B', 'MAC-A', B, A, ''],
  [1, 'The switch learns MAC-B and forwards only towards PC-A.', 'MAC-B', 'MAC-A', B, A, ''],
  [0, 'PC-A sends an ICMP echo request.', 'MAC-A', 'MAC-B', A, B, 64],
  [1, 'The switch looks up MAC-B and forwards out one port.', 'MAC-A', 'MAC-B', A, B, 64],
  [2, 'PC-B removes the headers and sends an echo reply.', 'MAC-B', 'MAC-A', B, A, 64],
];
