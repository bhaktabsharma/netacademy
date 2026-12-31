import { expect, it } from 'vitest';
import { acl, drill, summarise, vlsm } from './netmath';
import { correct } from './grade';

it('allocates VLSM largest first', () => {
  expect(vlsm('192.168.1.0/24', [2, 100, 25, 50])?.map(x => x.subnet)).toEqual(['192.168.1.0/25', '192.168.1.128/26', '192.168.1.192/27', '192.168.1.224/30']);
  expect(vlsm('192.168.1.0/24', [200, 100])).toBeNull();
  expect(vlsm('bad', [2])).toBeNull();
});
it('summarises and reports extra space', () => {
  expect(summarise(['192.168.0.0/24', '192.168.1.0/24', '192.168.2.0/24', '192.168.3.0/24'])).toEqual({ summary: '192.168.0.0/22', extra: 0 });
  expect(summarise(['10.0.0.0/24', '10.0.3.0/24'])).toEqual({ summary: '10.0.0.0/22', extra: 512 });
  expect(summarise(['10.0.0.0'])).toBeNull();
});
it('evaluates an ACL top down with implicit deny', () => {
  const rules = 'deny tcp 192.168.1.0 0.0.0.255 host 10.0.0.5 eq 23\npermit ip 192.168.1.0 0.0.0.255 any';
  const pkt = { protocol: 'tcp' as const, src: '192.168.1.9', dst: '10.0.0.5', port: 23 };
  expect(acl(rules, pkt)).toEqual({ action: 'deny', line: 1 });
  expect(acl(rules, { ...pkt, port: 80 })).toEqual({ action: 'permit', line: 2 });
  expect(acl(rules, { ...pkt, src: '172.16.0.1' })).toEqual({ action: 'deny', line: 0 });
  expect(acl('permit ip any any\nallow all', pkt)).toHaveProperty('error');
});
it('drill answers grade as correct', () => {
  for (const r of [0, 0.5, 0.999]) for (const q of drill(() => r)) expect(correct(q, q.a as string)).toBe(true);
});
