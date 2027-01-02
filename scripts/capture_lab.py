#!/usr/bin/env python3
"""Screenshot real output from a lab built in Linux network namespaces.
Run as root on a disposable Linux VM: it creates namespaces and starts daemons."""
import json, os, signal, subprocess as sp, time

W = '/tmp/lab'; os.makedirs(W, exist_ok=True); os.makedirs('public/images', exist_ok=True)
procs = []
ONLY = set(os.environ.get('ONLY', '').split())  # retake just these ids
def sh(c): return sp.run(c, shell=True, capture_output=True, text=True, timeout=25)
def bg(c):
    procs.append(sp.Popen(c, shell=True, stdout=sp.DEVNULL, stderr=sp.DEVNULL, start_new_session=True))
    return procs[-1]
def stop(p):
    try: os.killpg(p.pid, signal.SIGTERM)
    except ProcessLookupError: pass
def lines(text):  # "ns: command" runs inside that namespace
    for l in text.strip().splitlines():
        ns, _, c = l.partition(': ')
        yield f'ip netns exec {ns} {c}' if ns in ('h1', 'r1', 'r2', 'h2', 'sw', 'a', 'b') else l

for ns in 'h1 r1 r2 h2 sw a b'.split():
    sh(f'ip netns del {ns}; ip netns add {ns}; ip netns exec {ns} ip link set lo up')
for c in lines('''
ip link add eth0 netns h1 type veth peer name lan1 netns r1
ip link add wan netns r1 type veth peer name wan netns r2
ip link add lan2 netns r2 type veth peer name eth0 netns h2
ip link add eth0 netns a type veth peer name p1 netns sw
ip link add eth0 netns b type veth peer name p2 netns sw
h1: ip addr add 10.0.1.10/24 dev eth0
r1: ip addr add 10.0.1.1/24 dev lan1
r1: ip addr add 10.0.12.1/30 dev wan
r2: ip addr add 10.0.12.2/30 dev wan
r2: ip addr add 10.0.2.1/24 dev lan2
h2: ip addr add 10.0.2.10/24 dev eth0
h1: ip -6 addr add 2001:db8:1::10/64 dev eth0 nodad
r1: ip -6 addr add 2001:db8:1::1/64 dev lan1 nodad
h1: ip link set eth0 up
r1: ip link set lan1 up
r1: ip link set wan up
r2: ip link set wan up
r2: ip link set lan2 up
h2: ip link set eth0 up
h1: ip route add default via 10.0.1.1
h2: ip route add default via 10.0.2.1
r1: sysctl -qw net.ipv4.ip_forward=1
r2: sysctl -qw net.ipv4.ip_forward=1
r1: nft add table ip nat
r1: nft 'add chain ip nat post { type nat hook postrouting priority 100; }'
r1: nft add rule ip nat post oifname wan ip saddr 10.0.1.0/24 tcp dport 80 masquerade
r2: nft add table ip filter
r2: nft 'add chain ip filter forward { type filter hook forward priority 0; policy accept; }'
r2: nft add rule ip filter forward tcp dport 23 counter drop
r1: tc qdisc add dev wan root fq_codel
sw: ip link add br0 type bridge stp_state 1
sw: ip link set p1 master br0
sw: ip link set p2 master br0
sw: ip link set br0 up
sw: ip link set p1 up
sw: ip link set p2 up
a: ip link set eth0 up
b: ip link set eth0 up
a: ip addr add 10.9.0.1/24 dev eth0
b: ip addr add 10.9.0.2/24 dev eth0
'''): sh(c)
dumps = [bg(f'ip netns exec {ns} tcpdump -i {i} -U -w {W}/{n}.pcap') for n, ns, i in (('wan', 'r1', 'wan'), ('lan', 'r1', 'lan1'), ('sw', 'sw', 'p1'))]
sh('chmod 777 /tmp/lab; mkdir -p /var/run/frr; chown -R frr:frr /var/run/frr')
for r, rid, peer, asn, pas, lan in (('r1', '1.1.1.1', '10.0.12.2', 65001, 65002, '10.0.1.0/24'), ('r2', '2.2.2.2', '10.0.12.1', 65002, 65001, '10.0.2.0/24')):
    sh(f'mkdir -p /etc/frr/{r} /var/run/frr/{r}; touch /etc/frr/{r}/vtysh.conf; chown -R frr:frr /var/run/frr/{r} /etc/frr/{r}')
    for d in ('zebra', 'staticd', 'ospfd', 'ripd', 'bgpd', 'eigrpd'):
        sh(f'ip netns exec {r} /usr/lib/frr/{d} -d -N {r}')
    cfg = ['configure terminal', 'interface wan', 'ip ospf network point-to-point', 'router ospf', f'ospf router-id {rid}', 'network 10.0.12.0/30 area 0', f'network {lan} area 0',
           'router rip', 'version 2', 'network wan', 'redistribute connected', 'router eigrp 10', 'network 10.0.12.0/30',
           f'router bgp {asn}', 'no bgp ebgp-requires-policy', f'neighbor {peer} remote-as {pas}', f'network {lan}']
    sh(f'vtysh -N {r} ' + ' '.join(f"-c '{c}'" for c in cfg))
bg('ip netns exec r1 dnsmasq -d --interface=lan1 --bind-interfaces --no-ping --dhcp-range=10.0.1.100,10.0.1.150,12h --address=/www.lab.test/10.0.2.10 --no-resolv')
bg('ip netns exec h2 python3 -m http.server 80')
sh(f'openssl req -x509 -newkey rsa:2048 -nodes -keyout {W}/k.pem -out {W}/c.pem -subj /CN=www.lab.test -days 1')
bg(f'ip netns exec h2 openssl s_server -accept 443 -cert {W}/c.pem -key {W}/k.pem -www')
# SSH server, VRRP gateway, OpenVPN tunnel and a static route redistributed into OSPF
sh('mkdir -p /run/sshd; ssh-keygen -A')
bg('ip netns exec h2 /usr/sbin/sshd -D')
open(f'{W}/ka.conf', 'w').write('vrrp_instance V {\n interface lan1\n state MASTER\n virtual_router_id 1\n priority 110\n virtual_ipaddress {\n  10.0.1.254/24\n }\n}\n')
bg(f'ip netns exec r1 keepalived -n -f {W}/ka.conf -p {W}/ka.pid -r {W}/vr.pid')
sh(f'openvpn --genkey secret {W}/vpn.key')
for r, peer, mine, far in (('r1', '', '10.8.0.1', '10.8.0.2'), ('r2', '--remote 10.0.12.1', '10.8.0.2', '10.8.0.1')):
    bg(f'ip netns exec {r} openvpn --dev tun0 {peer} --ifconfig {mine} {far} --secret {W}/vpn.key --cipher AES-256-CBC --auth SHA256 --ping 5')
sh("vtysh -N r2 -c 'configure terminal' -c 'ip route 192.168.50.0/24 blackhole' -c 'router ospf' -c 'redistribute static'")
# two Open vSwitch bridges joined by a two-link LACP bundle (userspace datapath)
if not ONLY or ONLY & {'lab-lacp', 'lab-lacpw'}:
    sh(f'mkdir -p /var/run/openvswitch; rm -f {W}/ovs.db; ovsdb-tool create {W}/ovs.db /usr/share/openvswitch/vswitch.ovsschema')
    sh(f'ovsdb-server {W}/ovs.db --remote=punix:/var/run/openvswitch/db.sock --pidfile --detach >/dev/null 2>&1')
    sh('ovs-vsctl --no-wait init; ovs-vswitchd --pidfile --detach >/dev/null 2>&1')
    for i in '12': sh(f'ip link add e{i} type veth peer name f{i}; ip link set e{i} up; ip link set f{i} up')
    dumps.append(bg(f'tcpdump -i e1 -w {W}/lacp.pcap -U'))
    for br, bond, ports in (('s1', 'bond0', 'e1 e2'), ('s2', 'bond1', 'f1 f2')):
        sh(f'ovs-vsctl add-br {br} -- set bridge {br} datapath_type=netdev')
        sh(f'ovs-vsctl add-bond {br} {bond} {ports} lacp=active bond_mode=balance-tcp other_config:lacp-time=fast')
open(f'{W}/snmpd.conf', 'w').write('rocommunity public\n')
bg(f'ip netns exec h2 snmpd -f -C -c {W}/snmpd.conf udp:161')
time.sleep(45)
for c in lines(f'''
a: ping -c 2 10.9.0.2
h1: ping -c 3 10.0.2.10
h1: ping -6 -c 2 2001:db8:1::1
h1: dig @10.0.1.1 www.lab.test
h1: curl -s -m 5 http://10.0.2.10/
h1: sh -c 'echo | timeout 5 openssl s_client -connect 10.0.2.10:443'
r1: ping -c 3 10.8.0.2
h1: ssh -o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o BatchMode=yes root@10.0.2.10 true
h1: snmpget -v2c -c public 10.0.2.10 1.3.6.1.2.1.1.5.0
h1: timeout 12 dhclient -1 -sf /bin/true -lf {W}/lease -pf {W}/dh.pid eth0
'''): 
    try: sh(c)
    except sp.TimeoutExpired: pass
time.sleep(6)
for p in dumps: stop(p)
sh(f'cp {W}/wan.pcap {W}/evidence-copy.pcap')
open(f'{W}/audit.py', 'w').write('import json\nr = \'[{"host": "R1", "ports": [22]}, {"host": "SW1", "ports": [22, 23]}]\'\nfor d in json.loads(r):\n    if 23 in d["ports"]:\n        print(d["host"], "has Telnet open")\n')

bg('Xvfb :99 -screen 0 1100x700x24'); os.environ['DISPLAY'] = ':99'; time.sleep(2)
shots = []
def shot(name, wait, command):
    p = bg(command); time.sleep(wait)
    sh(f'import -window root public/images/{name}.png; convert public/images/{name}.png -trim +repage public/images/{name}.png'); stop(p)
def add(name, module, heading, caption, marks=None):
    w, h = sh(f"identify -format '%w %h' public/images/{name}.png").stdout.split()
    e = dict(id=name, ok=True, module=module, heading=heading, src=f'images/{name}.png', width=int(w), height=int(h), alt=caption, caption=caption, credit='Own Linux lab, NetAcademy')
    if marks: e['marks'] = marks
    shots.append(e)
def term(name, module, heading, caption, ns, cmd):
    if ONLY and name not in ONLY: return
    full = cmd if ns == '-' else f'ip netns exec {ns} {cmd}'
    big = ' -s ' in cmd
    open(f'{W}/t.sh', 'w').write(f"cd {W}\nprintf '%s\\n' \"{'' if ns == '-' else ns}$ {cmd.replace(chr(34), chr(39))}\"\n{full} 2>&1 | head -{40 if big else 22}\nsleep 30\n")
    shot(name, 7 if cmd.startswith(('ping', 'nmap', 'mtr')) else 2.5, f"xterm -geometry 88x{42 if big else 24}+10+10 -fa Monospace -fs {8 if big else 10} -bg '#0b1220' -fg '#e6edf3' -e bash {W}/t.sh")
    add(name, module, heading, 'Linux lab: ' + caption)
def wire(name, module, heading, caption, cap, flt):
    if ONLY and name not in ONLY: return
    if not sh(f"tshark -r {W}/{cap}.pcap -Y '{flt}' | head -1").stdout.strip():
        print('no packets, skipped:', name); return
    # Wireshark misreads static-key OpenVPN as TLS mode, so show it as plain UDP
    extra = '--disable-protocol openvpn' if name == 'lab-vpn' else ''
    shot(name, 4.5, f"wireshark -r {W}/{cap}.pcap -Y '{flt}' {extra}")
    add(name, module, heading, 'Wireshark, real lab traffic: ' + caption, [[45, 13, 'Display filter'], [62, 33, 'Packet list'], [30, 80, 'Packet details'], [80, 80, 'Packet bytes']])

F = 'FRRouting (not Cisco IOS), '
term('lab-ping', 1, 'Performance', 'ping reports round-trip latency.', 'h1', 'ping -c 4 10.0.2.10')
term('lab-curl', 2, 'Worked example: opening a web page', 'the HTTP exchange behind a page.', 'h1', 'curl -sv -o /dev/null http://10.0.2.10/')
term('lab-addr', 3, 'Start here', 'the IPv4 address on an interface.', 'h1', 'ip addr show eth0')
term('lab-ipcalc', 4, 'Sizes', 'ipcalc breaks down a /27.', '-', 'ipcalc -n -b 10.20.30.200/27')
term('lab-vlsm', 5, 'VLSM allocation', 'ipcalc allocates 100, 50 and 25 hosts.', '-', 'ipcalc -n -b 192.168.1.0/24 -s 100 50 25')
wire('lab-encap', 6, 'Encapsulation', 'Ethernet, IP, TCP and HTTP in one frame.', 'lan', 'http.request')
term('lab-ethtool', 8, 'Power and negotiation', 'speed and duplex of a virtual link.', 'h1', 'ethtool eth0')
wire('lab-arp', 9, 'ARP', 'ARP requests and replies.', 'lan', 'arp')
term('lab-trace', 10, 'The journey', 'traceroute shows each router.', 'h1', 'traceroute -n 10.0.2.10')
term('lab-route', 11, 'Routing table', F + 'routes with their source codes.', '-', "vtysh -N r1 -c 'show ip route'")
term('lab-static', 12, 'Forms of static route', 'adding and listing a static route.', 'h2', "sh -c 'ip route add 192.168.50.0/24 via 10.0.2.1; ip route'")
wire('lab-rip', 13, 'RIP basics', 'RIPv2 messages.', 'wan', 'rip')
wire('lab-eigrp', 14, 'Neighbours and packets', 'EIGRP hellos from FRRouting.', 'wan', 'eigrp')
wire('lab-ospf', 15, 'Link state', 'OSPF packets between two routers.', 'wan', 'ospf')
term('lab-ospfn', 15, 'Neighbours', F + 'an OSPF neighbour.', '-', "vtysh -N r1 -c 'show ip ospf neighbor'")
wire('lab-dhcp', 18, 'DORA and leases', 'the DHCP exchange.', 'lan', 'dhcp')
term('lab-acl', 19, 'How ACLs work', 'an nftables rule that drops Telnet, much like an ACL.', 'r2', 'nft list ruleset')
term('lab-fdb', 20, 'Forwarding', 'a bridge MAC address table.', 'sw', 'bridge fdb show br br0')
wire('lab-stp', 21, 'Spanning tree', 'spanning tree BPDUs.', 'sw', 'stp')
term('lab-dig', 24, 'Hierarchy and resolution', 'a DNS query to a lab server.', 'h1', 'dig @10.0.1.1 www.lab.test')
wire('lab-natin', 25, 'Terms', 'before NAT, the source is the inside host 10.0.1.10.', 'lan', 'http.request')
wire('lab-natout', 25, 'Terms', 'after NAT, the source is the router address 10.0.12.1.', 'wan', 'http.request')
wire('lab-tls', 28, 'Web and TLS', 'a TLS handshake.', 'lan', 'tls.handshake')
term('lab-fw', 30, 'Zones and firewalls', 'firewall rules on a router.', 'r2', 'nft list table ip filter')
term('lab-ss', 2, 'Ports and sockets', 'listening TCP sockets and their port numbers.', 'h2', 'ss -tln')
wire('lab-nd', 33, 'Neighbor Discovery', 'Neighbor Solicitation and Advertisement.', 'lan', 'icmpv6.type == 135 || icmpv6.type == 136')
term('lab-bgp', 34, 'BGP basics', F + 'a BGP neighbour summary.', '-', "vtysh -N r1 -c 'show ip bgp summary'")
wire('lab-bgpw', 34, 'Worked example: eBGP between two networks', 'BGP messages.', 'wan', 'bgp')
term('lab-netns', 36, 'Containers', 'network namespaces, the isolation containers use.', '-', 'ip netns list')
term('lab-python', 37, 'Worked example: audit an inventory for Telnet', 'the audit script and its output.', '-', f'python3 {W}/audit.py')
term('lab-nmap', 38, 'Worked example: reading scan results', 'an authorised scan of a lab host.', 'h1', 'nmap -n -sS -p 22,80,443 10.0.2.10')
term('lab-hash', 40, 'Worked example: hashing evidence', 'matching hashes of a capture and its copy.', '-', 'sha256sum wan.pcap evidence-copy.pcap')

term('lab-redist', 16, 'Why and where', F + 'a static route redistributed into OSPF appears with metric 20.', '-', "vtysh -N r1 -c 'show ip route ospf'")
wire('lab-ssh', 17, 'Telnet and SSH', 'SSH version and key exchange; what follows is encrypted.', 'lan', 'ssh')
term('lab-lock', 23, 'Why port security', 'a locked bridge port, similar to port security, drops an unapproved MAC address.', '-', "sh -c 'ip netns exec sw bridge link set dev p2 learning off locked on; ip netns exec sw bridge -d link show dev p2; ip netns exec sw bridge fdb flush dev p2 master; ip netns exec a ping -c 2 -W 1 10.9.0.2'")
wire('lab-vpn', 29, 'VPN types', 'an OpenVPN tunnel carries a ping inside encrypted UDP.', 'wan', 'udp.port == 1194')
wire('lab-vrrp', 35, 'Gateway redundancy', 'VRRP advertisements, the open-standard counterpart of HSRP.', 'lan', 'vrrp')
term('lab-syn', 39, 'Wireless, IP, transport and routing', 'a firewall rule that rate-limits TCP SYN packets.', 'r2', "sh -c 'nft add rule ip filter forward tcp flags syn limit rate over 10/second counter drop; nft list table ip filter'")
term('lab-mtr', 41, 'Troubleshooting method', 'mtr reports loss and delay at every hop.', 'h1', 'mtr -rn -c 3 -G 1 10.0.2.10')

wire('lab-lacpw', 22, 'Negotiation', 'Open vSwitch (not Cisco IOS) exchanging LACP messages.', 'lacp', 'lacp')
term('lab-lacp', 22, 'Worked example: LACP bundle', 'Open vSwitch (not Cisco IOS) showing a negotiated two-link bundle.', '-', 'ovs-appctl bond/show bond0')

term('lab-snmp', 31, 'SNMP versions', 'SNMPv2c sends the community string "public" in clear text.', '-', "sh -c 'tshark -r lan.pcap -Y snmp -T fields -e ip.src -e ip.dst -e snmp.community 2>/dev/null'")

db = 'src/content/photos.json'
new = {p['id'] for p in shots}
old = [p for p in json.load(open(db)) if p['id'] not in new and (ONLY or not p['id'].startswith('lab-'))]
json.dump(old + shots, open(db, 'w'), indent=1)
for p in procs: stop(p)
sh('pkill -x zebra; pkill -x staticd; pkill -x ospfd; pkill -x ripd; pkill -x bgpd; pkill -x eigrpd')
sh('pkill -x ovs-vswitchd; pkill -x ovsdb-server; ip link del e1; ip link del e2')
for ns in 'h1 r1 r2 h2 sw a b'.split(): sh(f'ip netns del {ns}')
print(len(shots), 'new screenshots;', len({p['module'] for p in old + shots if p['ok']}), 'modules with a real image')
