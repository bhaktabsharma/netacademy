import { expect, test } from 'vitest';
import { subnet } from './ipv4';
test('/26', () => expect(subnet('192.168.1.130', 26)).toMatchObject({ network: '192.168.1.128', broadcast: '192.168.1.191', first: '192.168.1.129', last: '192.168.1.190', hosts: 62 }));
test('edges', () => {
  expect(subnet('10.0.0.1', 31)).toMatchObject({ first: '10.0.0.0', last: '10.0.0.1', hosts: 2 });
  expect(subnet('10.0.0.1', 32)?.hosts).toBe(1);
  expect(subnet('200.1.1.1', 0)).toMatchObject({ mask: '0.0.0.0', broadcast: '255.255.255.255' });
  expect(subnet('300.1.1.1', 24)).toBeNull();
});
