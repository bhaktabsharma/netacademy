"""Writes the synthetic .pcap files and src/data/captures.ts. Run from the repo root (needs scapy)."""
import json, struct
from scapy.all import ARP, BOOTP, DHCP, DNS, DNSQR, DNSRR, ICMP, IP, TCP, UDP, Ether, Raw, mac2str, wrpcap

M = {n: f'02:00:00:00:00:{v}' for n, v in dict(a='0a', b='0b', gw='01', x='66').items()}
A, B, G, NS, X, WEB, C2 = '192.168.10.10', '192.168.10.20', '192.168.10.1', '192.168.10.53', '192.168.10.66', '203.0.113.80', '198.51.100.23'
ALL = 'ff:ff:ff:ff:ff:ff'
def ip(s, d, sm='a', dm='gw'): return Ether(src=M[sm], dst=M.get(dm, dm)) / IP(src=s, dst=d)
def tcp(s, d, sp, dp, flags, seq=0, ack=0, data=b'', sm='a', dm='gw'):
    p = ip(s, d, sm, dm) / TCP(sport=sp, dport=dp, flags=flags, seq=seq, ack=ack)
    return p / Raw(data) if data else p
def shake(s, d, sp, dp):
    return [tcp(s, d, sp, dp, 'S', 1000), tcp(d, s, dp, sp, 'SA', 5000, 1001, sm='gw', dm='a'), tcp(s, d, sp, dp, 'A', 1001, 5001)]
def arp(op, sm, ps, pd, dm=ALL): return Ether(src=M[sm], dst=dm) / ARP(op=op, hwsrc=M[sm], psrc=ps, pdst=pd, hwdst=dm if op == 2 else '00:00:00:00:00:00')
def query(n, i): return ip(A, NS) / UDP(sport=50000 + i, dport=53) / DNS(id=i, rd=1, qd=DNSQR(qname=n))
def reply(n, i, addr=None):
    extra = dict(an=DNSRR(rrname=n, rdata=addr, ttl=300)) if addr else dict(rcode=3)
    return ip(NS, A, 'gw', 'a') / UDP(sport=53, dport=50000 + i) / DNS(id=i, qr=1, rd=1, ra=1, qd=DNSQR(qname=n), **extra)
def dhcp(kind, server):
    base = ip(G, '255.255.255.255', 'gw', ALL) if server else ip('0.0.0.0', '255.255.255.255', 'a', ALL)
    return base / UDP(sport=67 if server else 68, dport=68 if server else 67) / BOOTP(op=2 if server else 1, xid=0x1234, chaddr=mac2str(M['a']), yiaddr=A if server else '0.0.0.0') / DHCP(options=[('message-type', kind), 'end'])
def hello(name):
    n = name.encode()
    sni = struct.pack('!HHHBH', 0, len(n) + 5, len(n) + 3, 0, len(n)) + n
    body = b'\x03\x03' + bytes(range(32)) + b'\x00\x00\x02\x13\x01\x01\x00' + struct.pack('!H', len(sni)) + sni
    msg = b'\x01' + len(body).to_bytes(3, 'big') + body
    return b'\x16\x03\x01' + struct.pack('!H', len(msg)) + msg

get = b'GET /index.html HTTP/1.1\r\nHost: www.example.com\r\n\r\n'
ok = b'HTTP/1.1 200 OK\r\nContent-Length: 5\r\n\r\nhello'
echo = lambda s, d, t, sm, dm: ip(s, d, sm, dm) / ICMP(type=t, id=1, seq=1)
scan = []
for i, port in enumerate([21, 22, 23, 80, 443]):
    sp, open_ = 40000 + i, port in (22, 80)
    scan += [tcp(X, B, sp, port, 'S', 1, sm='x', dm='b'), tcp(B, X, port, sp, 'SA' if open_ else 'RA', 9, 2, sm='b', dm='x')]
    if open_: scan.append(tcp(X, B, sp, port, 'R', 2, sm='x', dm='b'))
beacon = [query('sync.example.org', 9), reply('sync.example.org', 9, C2)]
for i in range(4): beacon += shake(A, C2, 51000 + i, 443)
data = tcp(A, WEB, 50100, 80, 'PA', 1001, 5001, b'x' * 100)
caps = {
    'arp': [arp(1, 'a', A, B), arp(2, 'b', B, A, M['a']), echo(A, B, 8, 'a', 'b'), echo(B, A, 0, 'b', 'a')],
    'dns': [query('www.example.com', 1), reply('www.example.com', 1, WEB), query('nosuch.example.com', 2), reply('nosuch.example.com', 2)],
    'dhcp': [dhcp('discover', False), dhcp('offer', True), dhcp('request', False), dhcp('ack', True)],
    'web': shake(A, WEB, 50100, 80) + [tcp(A, WEB, 50100, 80, 'PA', 1001, 5001, get), tcp(WEB, A, 80, 50100, 'PA', 5001, 1001 + len(get), ok, 'gw', 'a'),
        tcp(A, WEB, 50100, 80, 'FA', 1001 + len(get), 5001 + len(ok)), tcp(WEB, A, 80, 50100, 'FA', 5001 + len(ok), 1002 + len(get), sm='gw', dm='a'), tcp(A, WEB, 50100, 80, 'A', 1002 + len(get), 5002 + len(ok))],
    'tls': shake(A, WEB, 50200, 443) + [tcp(A, WEB, 50200, 443, 'PA', 1001, 5001, hello('files.example.net'))],
    'retx': shake(A, WEB, 50100, 80) + [data, data.copy(), tcp(WEB, A, 80, 50100, 'A', 5001, 1101, sm='gw', dm='a')],
    'scan': scan, 'beacon': beacon,
    'spoof': [arp(2, 'gw', G, A, M['a']), arp(2, 'x', G, A, M['a']), arp(2, 'x', G, A, M['a']), ip(A, WEB, 'a', 'x') / TCP(sport=50300, dport=80, flags='S', seq=1)],
}

def row(n, p, t, seen):
    r = dict(n=n, t=round(t, 3), detail=[f'Ethernet: {p[Ether].src} → {p[Ether].dst}'])
    if ARP in p:
        a = p[ARP]
        r.update(src=p[Ether].src, dst=p[Ether].dst, proto='ARP', info=f'Who has {a.pdst}? Tell {a.psrc}' if a.op == 1 else f'{a.psrc} is at {a.hwsrc}')
        r['detail'].append(f'ARP: opcode {a.op}, sender {a.psrc} ({a.hwsrc}), target {a.pdst}')
        return r
    s, d = p[IP].src, p[IP].dst
    r.update(src=s, dst=d, ips=[s, d])
    r['detail'].append(f'IPv4: {s} → {d}, TTL {p[IP].ttl}')
    if ICMP in p:
        r.update(proto='ICMP', info='Echo (ping) request' if p[ICMP].type == 8 else 'Echo (ping) reply')
        return r
    l = p[TCP] if TCP in p else p[UDP]
    r.update(l4='tcp' if TCP in p else 'udp', ports=[l.sport, l.dport])
    r['detail'].append(f"{r['l4'].upper()}: port {l.sport} → {l.dport}")
    if DHCP in p:
        kind = dict(o for o in p[DHCP].options if isinstance(o, tuple))['message-type']
        kind = kind if isinstance(kind, str) else {1: 'discover', 2: 'offer', 3: 'request', 5: 'ack'}[kind]
        r.update(proto='DHCP', info=f'DHCP {kind}' + (f', your address {p[BOOTP].yiaddr}' if p[BOOTP].op == 2 else ''))
    elif p.haslayer(DNS):
        name = (p[DNS].qd[0] if isinstance(p[DNS].qd, list) else p[DNS].qd).qname.decode().rstrip('.')
        answer = '' if not p[DNS].qr else (' → no such name (rcode 3)' if p[DNS].rcode == 3 else f' → {WEB if name.startswith("www") else C2}')
        r.update(proto='DNS', info=f"{'Response' if p[DNS].qr else 'Query'} A {name}{answer}")
    else:
        body = bytes(p[Raw].load) if Raw in p else b''
        flags = str(l.flags)
        key = (s, l.sport, d, l.dport, l.seq, len(body))
        r.update(proto='TCP', flags=flags, info=f'[{flags}] seq={l.seq} ack={l.ack} len={len(body)}')
        if body.startswith((b'GET', b'HTTP')): r.update(proto='HTTP', info=body.split(b'\r\n')[0].decode())
        elif body[:1] == b'\x16': r.update(proto='TLS', info='Client Hello, SNI files.example.net')
        if body and key in seen: r.update(retx=True, info='[Retransmission] ' + r['info'])
        seen.add(key)
    return r

out = {}
for name, packets in caps.items():
    seen, rows, stamped = set(), [], []
    for i, p in enumerate(packets):
        t = i * 0.02
        if name == 'beacon' and i >= 2: t = 1 + 60 * ((i - 2) // 3) + ((i - 2) % 3) * 0.02
        if name == 'retx' and i >= 4: t += 1
        q = Ether(bytes(p)); q.time = 1700000000 + t; stamped.append(q)
        rows.append(row(i + 1, q, t, seen))
    wrpcap(f'public/pcaps/{name}.pcap', stamped)
    out[name] = rows
open('src/data/captures.ts', 'w').write("// Generated by scripts/make_captures.py. Do not edit by hand.\nimport type { Packet } from '../utils/pcap';\nexport const captures: Record<string, Packet[]> = " + json.dumps(out, ensure_ascii=False) + ';\n')
