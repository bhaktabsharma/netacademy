import { expect, it } from 'vitest';
import { exec, factory, help, MISSIONS, prompt, type Device } from './ios';

const run = (d: Device, ...lines: string[]) => lines.reduce((a, l) => exec(a.device, l), { device: d, out: '' });
const ready = () => run(factory('router'), 'en', 'conf t', 'int g0/0', 'ip add 192.168.10.1 255.255.255.192', 'no shut').device;

it('accepts abbreviations and tracks modes', () => {
  const d = ready();
  expect(prompt(d)).toBe('Router(config-if)#');
  expect(run(d, 'do sh ip int br').out).toContain('up up');
});
it('reports bad input the way a learner needs', () => {
  const d = ready();
  expect(run(d, 'ip address 10.0.0.1').out).toContain('Incomplete');
  expect(run(d, 'ip address 10.0.0.0 255.255.255.0').out).toContain('Bad mask');
  expect(run(d, 'int g0/1', 'ip address 192.168.10.5 255.255.255.0').out).toContain('overlaps');
  expect(run(d, 'exit', 'e').out).toContain('Ambiguous');
  expect(run(d, 'dance').out).toContain('Invalid');
});
it('installs a static route only with a reachable next hop', () => {
  expect(run(ready(), 'ip route 10.0.0.0 255.0.0.0 172.16.0.1', 'do show ip route').out).not.toContain('10.0.0.0/8');
  expect(run(ready(), 'ip route 10.0.0.0 255.0.0.0 192.168.10.2', 'do show ip route').out).toContain('10.0.0.0/8 [1/0]');
});
it('loses unsaved changes on reload', () => {
  expect(run(factory('router'), 'en', 'conf t', 'hostname R1', 'end', 'reload').device.cfg.host).toBe('Router');
  expect(run(factory('router'), 'en', 'conf t', 'hostname R1', 'end', 'wr mem', 'reload').device.cfg.host).toBe('R1');
});
it('completes the switch missions and offers help', () => {
  const d = run(factory('switch'), 'en', 'conf t', 'vlan 10', 'name SALES', 'int fa0/1', 'sw mo ac', 'sw ac vl 10', 'sw po', 'sw po max 2', 'sw po vio restrict', 'sw po mac sticky', 'int g0/1', 'sw mo tr', 'channel-group 1 mode active', 'int g0/2', 'channel-group 1 mode active', 'int fa0/2', 'spanning-tree portfast', 'spanning-tree bpduguard enable', 'exit', 'spanning-tree vlan 10 priority 4096', 'end', 'wr mem').device;
  expect(MISSIONS.switch.every(m => m[3](d.cfg, d.startup))).toBe(true);
  expect(help(d, 'sh ')).toContain('vlan');
});

it('rejects port security on a dynamic port', () => {
  expect(run(factory('switch'), 'en', 'conf t', 'int fa0/2', 'sw po').out).toContain('rejected');
});
it('judges an ACL by what it permits, not by its text', () => {
  const task = MISSIONS.router[3][3], only = 'access-list 101 permit tcp host 192.168.10.10 host 10.0.0.5 eq www';
  const block = 'access-list 101 deny tcp any host 10.0.0.5 eq 80', rest = 'access-list 101 permit ip any any';
  const make = (...rules: string[]) => run(factory('router'), 'en', 'conf t', ...rules, 'int g0/0', 'ip access-group 101 in').device;
  const good = make(only, block, rest);
  expect(task(good.cfg, good.startup)).toBe(true);
  expect(task(make(block, only, rest).cfg, good.startup)).toBe(false);
  expect(run(good, 'do show run').out).toContain('eq 80');
  expect(run(good, 'exit', 'access-list 101 allow all').out).toContain('Invalid rule');
});

it('completes the DHCP, PAT and SSH tasks without storing secrets', () => {
  const d = run(factory('router'), 'en', 'conf t', 'ip dhcp excluded-address 192.168.10.1 192.168.10.9', 'ip dhcp pool LAN', 'network 192.168.10.0 255.255.255.192', 'default-router 192.168.10.1',
    'exit', 'access-list 1 permit 192.168.10.0 0.0.0.63', 'int g0/0', 'ip nat inside', 'int g0/1', 'ip nat outside', 'exit', 'ip nat inside source list 1 interface g0/1 overload',
    'hostname R1', 'ip domain-name lab.local', 'username admin secret Pa55word', 'crypto key generate rsa modulus 2048', 'ip ssh version 2', 'line vty 0 4', 'login local', 'transport input ssh').device;
  expect(MISSIONS.router.slice(4, 7).map(m => m[3](d.cfg, d.startup))).toEqual([true, true, true]);
  expect(JSON.stringify(d)).not.toContain('Pa55word');
  expect(run(factory('router'), 'en', 'conf t', 'crypto key generate rsa modulus 2048').out).toContain('hostname');
});
