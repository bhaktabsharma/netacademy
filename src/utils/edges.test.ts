import { expect, it } from 'vitest';
import { exec, factory } from './ios';
import { subnet, toInt } from './ipv4';
import { lookup } from './lookup';
import { acl, summarise, vlsm } from './netmath';
import { filterPackets } from './pcap';

it('handles prefix edge cases', () => {
  expect(subnet('10.1.2.3', 31)).toMatchObject({ broadcast: 'none', first: '10.1.2.2', last: '10.1.2.3', hosts: 2 });
  expect(subnet('10.1.2.3', 32)).toMatchObject({ first: '10.1.2.3', last: '10.1.2.3', hosts: 1 });
  expect(subnet('10.1.2.3', 0)).toMatchObject({ mask: '0.0.0.0', network: '0.0.0.0', broadcast: '255.255.255.255' });
  expect(subnet('10.1.2.3', 33)).toBeNull();
  expect(toInt('192.168.01.1')).toBeNull();
});
it('rejects VLSM requests that cannot fit', () => {
  expect(vlsm('10.0.0.0/30', [3])).toBeNull();
  expect(vlsm('10.0.0.0/30', [2])?.[0].subnet).toBe('10.0.0.0/30');
  expect(vlsm('10.0.0.0/24', [0])).toBeNull();
});
it('summarises a range that crosses a boundary', () => {
  expect(summarise(['192.168.2.0/24', '192.168.5.0/24'])).toEqual({ summary: '192.168.0.0/21', extra: 1536 });
});
it('uses the default route only when nothing longer matches', () => {
  const routes = [{ prefix: '0.0.0.0', len: 0, via: 'isp' }, { prefix: '10.0.0.0', len: 8, via: 'lan' }];
  expect(lookup(routes, '8.8.8.8')?.via).toBe('isp');
  expect(lookup(routes, '10.1.1.1')?.via).toBe('lan');
  expect(lookup([], '1.1.1.1')).toBeUndefined();
  expect(lookup([], 'x')).toBeNull();
});
it('rejects unsupported ACL and filter syntax', () => {
  const pkt = { protocol: 'tcp' as const, src: '10.0.0.1', dst: '10.0.0.2', port: 80 };
  expect(acl('permit ip any any eq 80', pkt)).toHaveProperty('error');
  expect(acl('permit icmp any any', pkt)).toEqual({ action: 'deny', line: 0 });
  expect(filterPackets([], 'tcp || udp')).toBeNull();
  expect(filterPackets([], 'http.request')).toBeNull();
});
it('does not accept EIGRP in the IOS model', () => {
  let device = factory('router');
  for (const line of ['enable', 'configure terminal']) device = exec(device, line).device;
  const result = exec(device, 'router eigrp 10');
  expect(result.out).toContain('%');
  expect(result.device.mode).toBe('config');
});
