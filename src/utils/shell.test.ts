import { describe, expect, it } from 'vitest';
import { run } from './shell';
describe('simulated shell', () => {
  it('shows the address per OS', () => { expect(run('linux', 'ip a')).toContain('192.168.1.100/24'); expect(run('windows', 'ipconfig /all')).toContain('255.255.255.0'); });
  it('pings known hosts only', () => { expect(run('linux', 'ping -c 4 gateway')).toContain(', 0% loss'); expect(run('linux', 'ping constructor')).toContain('Unknown'); });
  it('keeps OS commands separate', () => expect(run('windows', 'ip a')).toContain('not supported'));
});
describe('faults', () => {
  it('wrong gateway blocks only off-subnet traffic', () => { expect(run('linux', 'ping server', 'gateway')).toContain('100% loss'); expect(run('linux', 'ping gateway', 'gateway')).toContain(', 0% loss'); });
  it('dead DNS breaks names, not addresses', () => { expect(run('windows', 'nslookup web.lab', 'dns')).toContain('timed out'); expect(run('windows', 'ping 10.0.0.80', 'dns')).toContain(', 0% loss'); });
});
describe('mask and port faults', () => {
  it('a /26 mask cuts off the gateway', () => { expect(run('linux', 'ip a', 'mask')).toContain('/26'); expect(run('linux', 'ping gateway', 'mask')).toContain('unreachable'); });
  it('a blocked port still answers ping and SSH', () => {
    expect(run('linux', 'ping server', 'port')).toContain(', 0% loss');
    expect(run('linux', 'curl http://server', 'port')).toContain('timed out');
    expect(run('linux', 'nc -zv server 22', 'port')).toContain('succeeded');
    expect(run('windows', 'powershell test-netconnection server -port 80', 'port')).toContain('False');
  });
});
