export type OS = 'linux' | 'windows';
export type Fault = 'none' | 'gateway' | 'dns' | 'mask' | 'port';
const HOSTS = new Map([['gateway', '192.168.1.1'], ['server', '10.0.0.10'], ['web.lab', '10.0.0.80']]);

/** Simulated command output. Nothing is sent over a real network. */
export function run(os: OS, input: string, fault: Fault = 'none'): string {
  const s = input.trim().toLowerCase().replace(/\s+/g, ' ');
  if (!s) return '';
  const L = os === 'linux', words = s.split(' '), c = words[0];
  const gw = fault === 'gateway' ? '192.168.1.254' : '192.168.1.1', dns = fault === 'dns' ? '192.168.1.53' : '192.168.1.1';
  const [len, mask, netw, brd] = fault === 'mask' ? ['26', '255.255.255.192', '192.168.1.64', '192.168.1.127'] : ['24', '255.255.255.0', '192.168.1.0', '192.168.1.255'];
  const dnsDown = fault === 'dns' || fault === 'mask';
  const port = s.match(L ? /^nc -zv (\S+) (\d+)$/ : /^powershell (?:tnc|test-netconnection) (\S+) -port (\d+)$/);
  const t = port ? port[1] : (words.slice(1).filter(x => !x.startsWith('-')).pop() ?? '').replace(/^https?:\/\//, '').replace(/\/$/, '');
  const ip = HOSTS.get(t) ?? ([...HOSTS.values()].includes(t) ? t : '');
  const reach = !!ip && fault !== 'mask' && (fault !== 'gateway' || ip.startsWith('192.168.1.'));

  if (c === 'help') return L ? 'ip a | ip route | ip neigh | cat /etc/resolv.conf | ping -c 4 HOST | traceroute HOST | dig NAME | curl http://HOST | nc -zv HOST PORT | ss -tuln | clear'
    : 'ipconfig /all | route print | arp -a | ping HOST | tracert HOST | nslookup NAME | curl http://HOST | powershell Test-NetConnection HOST -Port N | netstat -an | cls';
  if (L && (s === 'ip a' || s === 'ip addr')) return `2: eth0: <UP,LOWER_UP>\n    link/ether 02:42:c0:a8:01:64\n    inet 192.168.1.100/${len} brd ${brd}`;
  if (!L && (s === 'ipconfig' || s === 'ipconfig /all')) {
    const all = s.endsWith('/all');
    return `Ethernet adapter Ethernet:\n${all ? '  Physical Address: 02-42-C0-A8-01-64\n' : ''}  IPv4 Address: 192.168.1.100\n  Subnet Mask: ${mask}\n  Default Gateway: ${gw}${all ? `\n  DNS Servers: ${dns}` : ''}`;
  }
  if (L && s === 'cat /etc/resolv.conf') return `nameserver ${dns}`;
  if (L ? s === 'ip r' || s === 'ip route' : s === 'route print') return L ? `default via ${gw} dev eth0\n${netw}/${len} dev eth0 src 192.168.1.100`
    : `Destination    Netmask          Gateway\n0.0.0.0        0.0.0.0          ${gw}\n${netw.padEnd(15)}${mask.padEnd(17)}On-link`;
  if (L ? s === 'ip neigh' : s === 'arp -a') {
    if (fault === 'mask') return L ? '192.168.1.1 dev eth0 FAILED' : 'No ARP Entries Found.';
    return L ? `192.168.1.1 dev eth0 lladdr 02:00:00:00:00:01 REACHABLE${fault === 'gateway' ? '\n192.168.1.254 dev eth0 FAILED' : ''}` : '192.168.1.1    02-00-00-00-00-01    dynamic';
  }
  if (L && s === 'ss -tuln') return 'Proto  Local address   State\ntcp    0.0.0.0:22      LISTEN\ntcp    127.0.0.1:631   LISTEN';
  if (!L && s === 'netstat -an') return 'Proto  Local address   State\nTCP    0.0.0.0:135     LISTENING\nTCP    0.0.0.0:445     LISTENING';
  if (c === (L ? 'dig' : 'nslookup')) {
    if (dnsDown) return `DNS request to ${dns} timed out; no servers could be reached`;
    if (!HOSTS.has(t)) return 'NXDOMAIN: name not found';
    return L ? `;; ANSWER SECTION:\n${t}.  300  IN  A  ${ip}` : `Server: ${dns}\nName: ${t}\nAddress: ${ip}`;
  }
  if (c === 'ping' || c === 'curl' || c === (L ? 'traceroute' : 'tracert') || port) {
    if (t === 'web.lab' && dnsDown) return 'Could not resolve host: web.lab';
    if (!ip && !/^(\d{1,3}\.){3}\d{1,3}$/.test(t)) return `Unknown host. Try: ${[...HOSTS.keys()].join(', ')}`;
    const blocked = fault === 'port' && ip === HOSTS.get('server');
    if (port) {
      const p = port[2], web = ip.startsWith('10.'), open = reach && ((p === '80' && web && !blocked) || (p === '22' && ip === HOSTS.get('server')));
      if (!L) return `ComputerName: ${t}\nRemotePort: ${p}\nTcpTestSucceeded: ${open ? 'True' : 'False'}`;
      return open ? `Connection to ${t} ${p} port [tcp/*] succeeded!` : `nc: connect to ${t} port ${p} (tcp) failed: ${!reach || (blocked && p === '80') ? 'Connection timed out' : 'Connection refused'}`;
    }
    if (c === 'curl') {
      if (!reach || blocked) return `curl: failed to connect to ${t} port 80: timed out`;
      if (!ip.startsWith('10.')) return `curl: failed to connect to ${t} port 80: connection refused`;
      return words.includes('-i') ? 'HTTP/1.1 200 OK\nContent-Type: text/html' : '<h1>Lab web server</h1>';
    }
    if (c === 'ping') {
      if (reach) return `Pinging ${ip}\n${[1, 2, 3, 4].map(n => `reply from ${ip}: seq=${n} time=${ip.startsWith('192.') ? 1 : 12} ms`).join('\n')}\n4 sent, 4 received, 0% loss`;
      return `${fault === 'mask' ? 'Destination host unreachable' : 'Request timed out'} (x4)\n4 sent, 0 received, 100% loss`;
    }
    if (!reach) return '1  * * *  Request timed out';
    return ip === HOSTS.get('gateway') ? `1  ${ip}  1 ms` : `1  ${gw}  1 ms\n2  ${ip}  12 ms`;
  }
  if (!L && /^(tnc|test-netconnection) /.test(s)) return 'That is a PowerShell cmdlet. Run: powershell Test-NetConnection server -Port 80';
  return `${c}: command or option not supported. Type help.`;
}
