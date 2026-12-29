import { expect, test } from 'vitest';
import { journey } from './journey';
test('routed hops rebuild the frame and lower TTL, keeping IPs', () => {
  const out = journey(true).filter(s => s[5] === '203.0.113.10');
  expect(out.map(s => s[6])).toEqual([64, 64, 63, 62]);
  expect(out.map(s => s[3])).toEqual(['MAC-R1a', 'MAC-R1a', 'MAC-R2a', 'MAC-S']);
  expect(new Set(out.map(s => s[4]))).toEqual(new Set(['192.168.1.10']));
});
test('a switch never lowers TTL', () => expect(journey(false).filter(s => s[6] !== '').every(s => s[6] === 64)).toBe(true));
