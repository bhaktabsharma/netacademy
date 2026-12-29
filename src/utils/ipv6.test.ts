import { expect, test } from 'vitest';
import { ipv6 } from './ipv6';
test('ipv6', () => {
  const full = '2001:0db8:0000:0000:0000:0000:0000:0001';
  expect(ipv6(full)).toEqual({ short: '2001:db8::1', full });
  expect(ipv6('::')?.full).toBe('0000:0000:0000:0000:0000:0000:0000:0000');
  expect(ipv6('2001:db8::1::2')).toBeNull();
});
