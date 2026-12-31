import { expect, it } from 'vitest';
import { filterPackets } from './pcap';
import { captures } from '../data/captures';
import { scenarios } from '../data/scenarios';

const ids = (name: string, f: string) => filterPackets(captures[name], f)?.map(p => p.n);

it('every scenario has packets and questions', () => {
  for (const s of scenarios) { expect(captures[s.id].length).toBeGreaterThan(0); expect(s.quiz).toHaveLength(3); }
});
it('supports the taught filters', () => {
  expect(ids('retx', 'tcp.analysis.retransmission')).toEqual([5]);
  expect(filterPackets(captures.scan, 'tcp.flags.syn == 1 && tcp.flags.ack == 1')?.map(p => p.ports![0])).toEqual([22, 80]);
  expect(ids('arp', 'arp')).toEqual([1, 2]);
  expect(ids('web', 'http && ip.addr == 203.0.113.80')).toEqual([4, 5]);
  expect(filterPackets(captures.web, 'frame contains x')).toBeNull();
});
