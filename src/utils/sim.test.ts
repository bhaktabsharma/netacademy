import { expect, it } from 'vitest';
import { example, healthy, inject, ping } from './sim';

it('rewrites MACs and lowers TTL at each router', () => {
  const r = ping(example(), 'PC-A', '192.168.2.10');
  expect(r.ok).toBe(true);
  const sent = r.steps.filter(s => s.text.startsWith('Echo request'));
  expect(sent.map(s => s.l3![2])).toEqual([64, 63, 62]);
  expect(new Set(sent.map(s => s.l2![0])).size).toBe(3);
  expect(sent[0].path).toEqual(['PC-A', 'S1', 'R1']);
});
it('explains common failures', () => {
  const change = (f: (n: ReturnType<typeof example>) => void) => { const n = example(); f(n); return ping(n, 'PC-A', '192.168.2.10').message; };
  expect(change(n => { n.nodes[3].routes = ''; })).toContain('reply failed');
  expect(change(n => { n.links[3].up = false; })).toContain('R1');
  expect(change(n => { n.nodes[0].gw = '10.9.9.9'; })).toContain('not inside');
  expect(change(n => { n.nodes[5].addr = '192.168.1.1/24'; })).toContain('Duplicate');
  expect(change(n => { n.nodes[2].routes = '192.168.2.0/24 10.0.0.2'; n.nodes[3].routes = '192.168.2.0/24 10.0.0.1\n192.168.1.0/24 10.0.0.1'; n.links[4].addrA = ''; })).toContain('TTL expired');
});
it('injects only faults that break something', () => {
  expect(healthy(example())).toBe(true);
  for (const r of [0, 0.3, 0.6, 0.999]) expect(healthy(inject(example(), () => r)!.net)).toBe(false);
});
