import { expect, test } from 'vitest';
import { lookup } from './lookup';
const t = [{ prefix: '0.0.0.0', len: 0, via: 'a' }, { prefix: '10.0.0.0', len: 8, via: 'b' }, { prefix: '10.1.0.0', len: 16, via: 'c' }];
test('longest prefix wins', () => {
  expect(lookup(t, '10.1.2.3')?.via).toBe('c');
  expect(lookup(t, '10.9.9.9')?.via).toBe('b');
  expect(lookup(t, '8.8.8.8')?.via).toBe('a');
  expect(lookup(t.slice(1), '8.8.8.8')).toBeUndefined();
  expect(lookup(t, 'x')).toBeNull();
});
