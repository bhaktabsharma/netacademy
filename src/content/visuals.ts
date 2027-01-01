import type { Lesson, Visual } from './types';
import photos from './photos.json';

const P = (caption: string, fields: [string, number][], total = 32): Visual => ({ type: 'packet', caption, alt: `${caption} Fields: ${fields.map(f => f[0]).join(', ')}`, fields, total });
// rows are written as 'name=detail;name=detail'
const S = (caption: string, rows: string): Visual => ({ type: 'stack', caption, alt: caption, rows: rows.split(';').map(r => [r.slice(0, r.indexOf('=')), r.slice(r.indexOf('=') + 1)] as [string, string]) });
const F = (caption: string, actors: string[], messages: [number, number, string][]): Visual => ({ type: 'flow', caption, alt: `${caption} Messages in order: ${messages.map(m => m[2]).join(', ')}`, actors, messages });

// nodes 'name,x,y;...' and links 'a>b=label;...'
export const N = (caption: string, nodes: string, links: string): Visual => ({ type: 'net', caption,
  alt: `${caption} Links: ${links.replace(/>/g, ' to ').replace(/=/g, ', ')}`,
  nodes: nodes.split(';').map(n => { const [name, x, y] = n.split(','); return [name, +x, +y] as [string, number, number]; }),
  links: links.split(';').map(l => { const [ends, t] = l.split('='), [a, b] = ends.split('>'); return [a, b, t] as [string, string, string]; }) });

// module id -> exact section heading -> visuals. Contributors edit only this file.
export const visuals: Record<number, Record<string, Visual[]>> = {
  3: {
    'Binary and hex': [P('192.168.1.10 as four 8-bit octets.', [['192\n11000000', 8], ['168\n10101000', 8], ['1\n00000001', 8], ['10\n00001010', 8]])],
    'Special ranges': [S('IPv4 ranges with a special purpose.', '10.0.0.0/8=Private;172.16.0.0/12=Private;192.168.0.0/16=Private;127.0.0.0/8=Loopback;169.254.0.0/16=Link-local;224.0.0.0/4=Multicast')],
    IPv6: [P('A typical IPv6 global unicast layout, 128 bits. SID is the subnet ID.', [['Global routing prefix', 48], ['SID', 16], ['Interface ID', 64]], 128)],
  },
  4: {
    'Start here': [P('Last octet of a /27 cut from a /24.', [['Borrowed subnet bits', 3], ['Host bits', 5]], 8)],
    Sizes: [S('Prefix, mask and usable hosts.', '/24=255.255.255.0, 254;/25=255.255.255.128, 126;/26=255.255.255.192, 62;/27=255.255.255.224, 30;/28=255.255.255.240, 14;/29=255.255.255.248, 6;/30=255.255.255.252, 2')],
    'Worked example: 10.20.30.200/27': [S('The block that contains 10.20.30.200/27.', 'Network=10.20.30.192;First host=10.20.30.193;Last host=10.20.30.222;Broadcast=10.20.30.223;Next block=10.20.30.224')],
  },
  5: {
    'VLSM allocation': [S('VLSM plan for 192.168.1.0/24, largest first.', '100 hosts, /25=.0 to .127;50 hosts, /26=.128 to .191;25 hosts, /27=.192 to .223;Router link, /30=.224 to .227;Free=.228 to .255')],
    'Wildcard masks': [P('Last octet of 192.168.1.16 with wildcard 0.0.0.15.', [['0001 must match', 4], ['xxxx ignored', 4]], 8)],
    Summarisation: [S('Four /24 networks summarised as one /22.', '192.168.0.0/24=third octet 000000 00;192.168.1.0/24=third octet 000000 01;192.168.2.0/24=third octet 000000 10;192.168.3.0/24=third octet 000000 11;192.168.0.0/22=first 22 bits shared')],
  },
  6: {
    'Start here': [S('The seven OSI layers with examples.', '7 Application=HTTP, DNS;6 Presentation=Data formats, encoding;5 Session=Dialogue control;4 Transport=TCP, UDP;3 Network=IP, routers;2 Data link=Ethernet, switches;1 Physical=Cables, signals')],
    Encapsulation: [S('Each layer wraps the data from the layer above.', 'Data=Application data;Segment=TCP header + data;Packet=IP header + segment;Frame=Ethernet header + packet + FCS;Bits=Signals on the medium')],
    Troubleshooting: [S('A bottom-up check order.', '1 Physical=Link light, cable;2 Data link=VLAN, MAC table;3 Network=Address, route, ping;4 Transport=Port listening;7 Application=Name and service response')],
  },
  7: {
    'Start here': [S('TCP/IP layers mapped to OSI.', 'Application=OSI 5 to 7;Transport=OSI 4;Internet=OSI 3;Network access=OSI 1 and 2')],
    'Handshake and closing': [F('A normal TCP close.', ['Client', 'Server'], [[0, 1, 'FIN'], [1, 0, 'ACK'], [1, 0, 'FIN'], [0, 1, 'ACK']])],
    'Worked example: sequence and acknowledgement numbers': [F('Three-way handshake with sequence numbers.', ['Client', 'Server'], [[0, 1, 'SYN seq=1000'], [1, 0, 'SYN-ACK seq=5000 ack=1001'], [0, 1, 'ACK seq=1001 ack=5001']])],
  },
  8: {
    Devices: [S('What each device acts on.', 'Hub=Layer 1, repeats signals;Switch=Layer 2, MAC addresses;Access point=Layer 2, wireless to wired;Router=Layer 3, IP addresses;Firewall=Filters traffic by rules')],
    Pinouts: [S('T568A and T568B wire colours.', 'Pin 1=A white/green, B white/orange;Pin 2=A green, B orange;Pin 3=A white/orange, B white/green;Pin 4=blue in both;Pin 5=white/blue in both;Pin 6=A orange, B green;Pin 7=white/brown in both;Pin 8=brown in both')],
    'Power and negotiation': [F('Simplified IEEE PoE startup.', ['Switch', 'Device'], [[0, 1, 'Detection voltage'], [1, 0, 'Valid signature'], [0, 1, 'Classification'], [1, 0, 'Power class'], [0, 1, 'Power on']])],
  },
  10: {
    'Before the first byte': [F('Resolving the gateway, then a name.', ['Host', 'Gateway', 'DNS'], [[0, 1, 'ARP request'], [1, 0, 'ARP reply'], [0, 2, 'DNS query'], [2, 0, 'DNS answer']])],
    'Router decisions': [S('What a router does with each packet.', '1 Receive=Check FCS, remove frame;2 Look up=Longest prefix match;3 TTL=Reduce by 1, drop at 0;4 Rewrite=New source and destination MAC;5 Send=Out the exit interface')],
    'Worked example: one router hop': [N('One router between two networks.', 'PC-A,40,40;R1,160,40;Server,280,40', 'PC-A>R1=192.168.1.10;R1>Server=10.0.0.10')],
  },
  11: {
    'Choosing routes': [S('Cisco default administrative distance.', 'Connected=0;Static=1;eBGP=20;EIGRP=90;OSPF=110;RIP=120')],
    'Control and data planes': [S('Two jobs inside a router.', 'Control plane=Protocols build the routing table;Data plane=Forwards packets using the FIB')],
    'Worked example: choosing a route': [S('Which route wins for 10.1.1.5.', '10.1.1.0/24 OSPF=Chosen, longest match;10.1.0.0/16 RIP=Matches, shorter;10.0.0.0/8 static=Matches, shorter;0.0.0.0/0=Last resort')],
  },
  12: {
    'Forms of static route': [S('Three forms of a static route to 192.168.2.0/24.', 'Next hop=ip route 192.168.2.0 255.255.255.0 10.0.0.2;Exit interface=ip route 192.168.2.0 255.255.255.0 s0/0/0;Fully specified=ip route 192.168.2.0 255.255.255.0 g0/0 10.0.0.2')],
    'Default and floating routes': [N('A floating route waits as backup.', 'R1,60,75;R2,250,30;R3,250,120', 'R1>R2=primary, AD 1;R1>R3=backup, AD 200')],
    'Worked example: two-router static routing': [N('Two LANs joined by a /30 link.', 'PC1,45,140;R1,90,30;R2,230,30;PC2,275,140', 'PC1>R1=192.168.1.0/24;R1>R2=10.0.0.0/30;R2>PC2=192.168.2.0/24')],
  },
  13: {
    'RIP versions': [S('The three RIP versions.', 'RIPv1=Classful, broadcast;RIPv2=Classless, multicast 224.0.0.9;RIPng=IPv6, multicast FF02::9')],
    'Timers and loop prevention': [S('Cisco default RIP timers.', 'Update=30 s;Invalid=180 s;Hold-down=180 s;Flush=240 s')],
    'Worked example: hop count': [N('RIP takes the direct slow link.', 'R1,50,100;R3,160,30;R2,270,100', 'R1>R2=10 Mb/s;R1>R3=1 Gb/s;R3>R2=1 Gb/s')],
  },
  14: {
    'Neighbours and packets': [F('EIGRP neighbours exchanging routes.', ['R1', 'R2'], [[0, 1, 'Hello'], [1, 0, 'Hello'], [1, 0, 'Update'], [0, 1, 'ACK'], [0, 1, 'Update'], [1, 0, 'ACK']])],
    'DUAL and metrics': [N('DUAL ranks three paths from R1.', 'R1,50,100;R2,260,30;R3,260,100;R4,260,170', 'R1>R2=successor;R1>R3=feasible;R1>R4=not feasible')],
    'Worked example: feasible successor': [S('Feasibility test, feasible distance 1500.', 'R2 successor=Reported 1000, total 1500;R3 backup=Reported 1200, below 1500;R4 rejected=Reported 1600, above 1500')],
  },
  15: {
    'Link state': [N('R1 reaches R3 through R2 at cost 20.', 'R1,50,100;R2,160,30;R3,270,100', 'R1>R2=10;R2>R3=10;R1>R3=100')],
    Neighbours: [S('OSPF neighbour states.', 'Down=No hello heard;Init=Hello received;2-Way=Each sees itself in hellos;ExStart=Choose who leads;Exchange=Swap database summaries;Loading=Request missing LSAs;Full=Databases match')],
    'Worked example: path cost': [S('Cost with reference bandwidth 10000 Mb/s.', '100 Mb/s=100;1 Gb/s=10;10 Gb/s=1')],
  },
  16: {
    'Why and where': [N('R2 redistributes between two domains.', 'R1,40,40;R2,160,40;R3,280,40', 'R1>R2=OSPF;R2>R3=EIGRP')],
    'Filtering and loops': [S('Tools against redistribution loops.', 'Route tag=Mark redistributed routes;Route map=Deny tagged routes coming back;Distribute list=Filter chosen prefixes')],
    'Worked example: seed metrics': [S('Seed metrics by destination protocol.', 'Into OSPF=Default 20, type E2;Into EIGRP=Set bandwidth, delay, reliability, load, MTU;Into RIP=Set a hop count')],
  },
  17: {
    'Telnet and SSH': [S('Why SSH replaces Telnet.', 'Telnet=TCP 23, clear text;SSH=TCP 22, encrypted and authenticated')],
    'Configure SSH': [S('SSH setup order on IOS.', 'Step 1=Hostname and domain name;Step 2=Local user with a secret;Step 3=Generate RSA keys;Step 4=ip ssh version 2;Step 5=vty: login local, transport input ssh')],
    AAA: [F('Login checked by an AAA server.', ['Admin', 'Router', 'AAA'], [[0, 1, 'SSH login'], [1, 2, 'Access request'], [2, 1, 'Accept'], [1, 0, 'Shell']])],
  },
  18: {
    'DORA and leases': [F('DHCP address assignment.', ['Client', 'Server'], [[0, 1, 'Discover (broadcast)'], [1, 0, 'Offer'], [0, 1, 'Request (broadcast)'], [1, 0, 'Acknowledge']])],
    DHCPv6: [S('Router advertisement flags.', 'SLAAC only=M 0, O 0;Stateless DHCPv6=M 0, O 1;Stateful DHCPv6=M 1')],
    'Worked example: pool and relay': [N('A relay reaches a server on another subnet.', 'PC,40,40;R1,160,40;Server,280,40', 'PC>R1=broadcast;R1>Server=unicast')],
  },
  19: {
    'How ACLs work': [S('The first match wins.', 'Line 1=If it matches, apply and stop;Line 2=Checked only if line 1 missed;End=Implicit deny any')],
    Placement: [N('Usual placement: extended near the source, standard near the destination.', 'PC,30,40;R1,110,40;R2,210,40;Server,290,40', 'PC>R1=extended;R1>R2=;R2>Server=standard')],
    'Worked example: block Telnet, allow the rest': [S('ACL 101 against two packets to 10.0.0.5.', 'Telnet, TCP 23=Line 1 matches: denied;HTTP, TCP 80=Line 2 matches: permitted')],
  },
  20: {
    'Ethernet frames': [S('Ethernet II frame fields, in order.', 'Destination MAC=6 bytes;Source MAC=6 bytes;EtherType=2 bytes;Payload=46 to 1500 bytes;FCS=4 bytes')],
    Forwarding: [S('What a switch does with a frame.', 'Known unicast=Forward out one port;Unknown unicast=Flood the VLAN;Broadcast=Flood the VLAN;Same-port destination=Filter')],
    'Worked example: learning and flooding': [F('Flood first, then forward to one port.', ['PC-A', 'Switch', 'PC-B'], [[0, 1, 'Frame to B'], [1, 2, 'Flooded'], [2, 1, 'Reply'], [1, 0, 'To A only']])],
  },
  21: {
    'VLANs and trunks': [P('802.1Q tag, 32 bits.', [['TPID 0x8100', 16], ['PCP DEI', 4], ['VLAN ID', 12]])],
    'Spanning tree': [N('SW1 is root. One port on the SW2 to SW3 link blocks.', 'SW1,160,30;SW2,50,130;SW3,270,130', 'SW1>SW2=forwarding;SW1>SW3=forwarding;SW2>SW3=blocked')],
    'Worked example: VLANs and a trunk': [N('Access port for VLAN 10, trunk between switches.', 'PC1,40,40;SW1,140,40;SW2,270,40', 'PC1>SW1=VLAN 10;SW1>SW2=trunk')],
  },
  22: {
    'Why EtherChannel': [S('Parallel links with and without bundling.', 'Without=STP blocks the extra links;With=One logical link, all members forward')],
    Negotiation: [S('Which mode pairs form a channel.', 'active + active=LACP forms;active + passive=LACP forms;passive + passive=No channel;desirable + auto=PAgP forms;auto + auto=No channel;on + on=Forms without negotiation')],
    'Worked example: LACP bundle': [N('Two cables bundled as one port-channel.', 'SW1,60,40;SW2,260,40', 'SW1>SW2=Po1: g0/1 - 2')],
  },
  23: {
    'Why port security': [N('A port accepts only permitted MAC addresses.', 'PC,50,30;SW1,160,100;Rogue,270,30', 'PC>SW1=allowed;Rogue>SW1=refused')],
    'Secure addresses and violations': [S('Violation modes.', 'Protect=Drop silently;Restrict=Drop, log and count;Shutdown=Port is err-disabled (default)')],
    'Worked example: sticky port security': [S('How a sticky address is kept.', 'Learn=MAC seen in traffic;Running config=Sticky line added;Save=Survives a reload')],
  },
  24: {
    'Hierarchy and resolution': [S('The DNS hierarchy.', 'Root=.;Top level=com;Domain=example.com;Host=www.example.com')],
    Records: [S('Common record types.', 'A=Name to IPv4;AAAA=Name to IPv6;CNAME=Alias of another name;MX=Mail server;NS=Name server;PTR=Address to name;TXT=Text, such as SPF')],
    'Worked example: resolving www.example.com': [F('A resolver answering on a cache miss.', ['Resolver', 'Root', 'com', 'Auth'], [[0, 1, 'Query'], [1, 0, 'Ask com'], [0, 2, 'Query'], [2, 0, 'Ask auth'], [0, 3, 'Query'], [3, 0, 'Address']])],
  },
  25: {
    Terms: [S('NAT address terms.', 'Inside local=Inside host, private address;Inside global=Inside host as seen outside;Outside local=Outside host as seen inside;Outside global=Outside host, real address')],
    Configuration: [S('PAT table: inside local to inside global.', '192.168.1.10:50000=203.0.113.5:50000;192.168.1.11:50000=203.0.113.5:50001')],
    'Worked example: PAT on the outside interface': [N('Two hosts share one outside address.', 'PC1,40,30;PC2,40,130;R1,160,80;Server,285,80', 'PC1>R1=;PC2>R1=;R1>Server=overload')],
  },
  26: {
    'Standards and channels': [S('Common Wi-Fi standards.', 'Wi-Fi 4, 802.11n=2.4 and 5 GHz;Wi-Fi 5, 802.11ac=5 GHz;Wi-Fi 6, 802.11ax=2.4 and 5 GHz, plus 6 GHz with 6E')],
    Security: [F('Joining a WPA2 network, simplified.', ['Client', 'AP'], [[1, 0, 'Beacon'], [0, 1, 'Authentication'], [1, 0, 'Auth response'], [0, 1, 'Association request'], [1, 0, 'Association response'], [1, 0, '4-way handshake begins']])],
    'Worked example: choosing channels': [S('2.4 GHz plan for three access points.', 'AP 1=Channel 1, 2412 MHz;AP 2=Channel 6, 2437 MHz;AP 3=Channel 11, 2462 MHz')],
  },
  27: {
    'WAN services': [S('Common WAN options.', 'Leased line=Dedicated point to point;MPLS VPN=Private network routed by provider;Broadband + VPN=Internet with encryption;Cellular=Mobile access or backup')],
    'Internet edge and redundancy': [N('R2 and R3 belong to two different providers.', 'SW1,35,80;R1,130,80;R2,270,30;R3,270,130', 'SW1>R1=;R1>R2=primary;R1>R3=backup')],
    'Worked example: PPP with CHAP': [F('R1 authenticates R2 with CHAP.', ['R1', 'R2'], [[0, 1, 'Challenge'], [1, 0, 'Response (hash)'], [0, 1, 'Success or failure']])],
  },
  28: {
    'Web and TLS': [F('TLS 1.3 handshake, simplified.', ['Client', 'Server'], [[0, 1, 'ClientHello'], [1, 0, 'ServerHello'], [1, 0, 'Certificate, Finished'], [0, 1, 'Finished'], [0, 1, 'HTTP request']])],
    'Services and ports': [S('Common services and ports.', 'HTTP=TCP 80;HTTPS=TCP 443, UDP 443 for HTTP/3;SSH=TCP 22;DNS=UDP and TCP 53;SMTP=TCP 25;DHCPv4=UDP 67 and 68')],
    'Worked example: reading an HTTPS request': [S('Order of an HTTPS request over TCP.', '1 DNS=Name to address;2 TCP=Handshake on 443;3 TLS=Certificate and keys;4 HTTP=Request and status code')],
  },
  29: {
    'VPN types': [N('A site-to-site tunnel between two routers.', 'PC1,30,40;R1,110,40;R2,210,40;PC2,290,40', 'PC1>R1=;R1>R2=tunnel;R2>PC2=')],
    'IPsec and GRE': [S('GRE over IPv4 adds 24 bytes.', 'Outer IPv4=20 bytes;GRE=4 bytes;Original packet=Inner IP header and data')],
    'IPsec outline': [S('IPsec building blocks.', 'IKE=Negotiates keys and SAs;ESP=Encrypts and authenticates;AH=Authenticates only;Tunnel mode=Protects the whole IP packet;Transport mode=Protects the payload')],
  },
  30: {
    'Zones and firewalls': [N('R1 acts as a firewall between three zones.', 'PC,40,40;R1,160,40;R2,280,40;Server,160,170', 'PC>R1=inside;R1>R2=outside;R1>Server=DMZ')],
    'Planes and hardening': [S('The three device planes.', 'Management=SSH, SNMP: restrict sources;Control=Routing protocols: authenticate;Data=Transit traffic: filter and rate limit')],
    'Worked example: three-zone policy': [S('A typical three-zone policy.', 'Inside to outside=Allow, replies return;Outside to DMZ=Published ports only;Outside to inside=Deny;DMZ to inside=Deny unless required')],
  },
  31: {
    'SNMP and syslog': [S('Syslog severity levels.', '0=Emergency;1=Alert;2=Critical;3=Error;4=Warning;5=Notification;6=Informational;7=Debugging')],
    'Flows and mirroring': [N('A mirror port copies traffic to a sensor.', 'PC,40,40;SW1,160,40;Server,280,40;Sensor,160,170', 'PC>SW1=;SW1>Server=;SW1>Sensor=copy')],
    'Worked example: reading a syslog message': [S('Parts of %LINK-3-UPDOWN.', 'LINK=Facility;3=Severity: error;UPDOWN=Mnemonic')],
  },
  32: {
    Capturing: [S('Where a capture can be taken.', 'On a host=Traffic that host sees;Mirror port=Copies of switch traffic;Network TAP=Inline copy of a link')],
    Filters: [S('Capture filters and display filters differ.', 'Capture=host 10.0.0.5;Capture, port=tcp port 443;Display=ip.addr == 10.0.0.5;Display, reset=tcp.flags.reset == 1')],
    'Worked example: reading a handshake': [S('What the start of a TCP connection shows.', 'SYN, SYN-ACK, ACK=Connection opened;SYN then RST=Closed or rejected;Repeated SYN=No reply: filtered or unreachable')],
  },
  33: {
    'Neighbor Discovery': [F('Neighbor Discovery does the job of ARP.', ['Host A', 'Host B'], [[0, 1, 'NS (solicited-node)'], [1, 0, 'NA with MAC']])],
    Security: [S('First-hop protections.', 'RA Guard=Blocks rogue router adverts;DHCPv6 Guard=Blocks rogue DHCPv6 servers;IPv6 ACL=Filters traffic, keep needed ICMPv6')],
    'Worked example: subnetting a /48': [P('2001:db8:abcd:10::/64 in three parts.', [['2001:db8:abcd', 48], ['10', 16], ['Interface ID', 64]], 128)],
  },
  1: {
    'Network types': [S('Network types by reach.', 'PAN=Around one person;LAN=A building or site;MAN=A city;WAN=Across cities or countries')],
    Topologies: [N('A star: every device connects to one switch.', 'PC1,40,40;PC2,280,40;Switch,160,95;PC3,50,165;Server,270,165', 'PC1>Switch=;PC2>Switch=;PC3>Switch=;Server>Switch=')],
    Performance: [S('Four measures of performance.', 'Bandwidth=Maximum rate of a link;Throughput=Rate actually achieved;Latency=Time taken to arrive;Jitter=Variation in delay')],
  },
  2: {
    'Ports and sockets': [S('What identifies one conversation.', 'Protocol=TCP;Source=192.168.1.10:51000;Destination=203.0.113.20:443')],
    'Broadcast and collision domains': [N('A router separates two broadcast domains.', 'PC1,30,40;SW1,110,40;R1,200,40;SW2,285,40', 'PC1>SW1=;SW1>R1=LAN A;R1>SW2=LAN B')],
    'Worked example: opening a web page': [F('Opening a page over HTTPS with TCP.', ['Browser', 'DNS', 'Web'], [[0, 1, 'Name query'], [1, 0, 'IP address'], [0, 2, 'TCP handshake'], [0, 2, 'TLS setup'], [0, 2, 'HTTP request'], [2, 0, 'Response']])],
  },
  34: {
    'BGP basics': [N('R1 is in one AS. R2 and R3 share another.', 'R1,40,40;R2,160,40;R3,280,40', 'R1>R2=eBGP;R2>R3=iBGP')],
    'Path selection': [S('Cisco best-path order, first steps.', '1=Highest weight;2=Highest local preference;3=Locally originated;4=Shortest AS path;5=Lowest origin code;6=Lowest MED;7=eBGP over iBGP')],
    'Worked example: eBGP between two networks': [F('R1 and R2 bring up a BGP session.', ['R1', 'R2'], [[0, 1, 'TCP to port 179'], [0, 1, 'OPEN'], [1, 0, 'OPEN'], [0, 1, 'KEEPALIVE'], [1, 0, 'KEEPALIVE'], [0, 1, 'UPDATE']])],
  },
  35: {
    'Gateway redundancy': [N('Two routers back one virtual gateway.', 'PC,40,90;SW1,130,90;R1,270,30;R2,270,150', 'PC>SW1=;SW1>R1=active;SW1>R2=standby')],
    QoS: [S('Common DSCP markings.', 'EF (46)=Voice;AF41 (34)=Interactive video;CS3 (24)=Call signalling;Default (0)=Best effort')],
    Multicast: [S('Parts of IPv4 multicast.', 'Group address=From 224.0.0.0/4;IGMP=Hosts join and leave;PIM=Routers build delivery trees;IGMP snooping=Switch sends only to members')],
  },
  36: {
    'Data centre': [N('SW1 and SW2 are spines, SW3 to SW5 are leaves.', 'SW1,90,30;SW2,230,30;SW3,40,160;SW4,160,160;SW5,280,160', 'SW1>SW3=;SW1>SW4=;SW1>SW5=;SW2>SW3=;SW2>SW4=;SW2>SW5=')],
    Containers: [S('Default Docker bridge networking.', 'Container=Own namespace and private IP;Bridge=Virtual switch on the host;NAT=Outbound uses the host address;Published port=Host port forwarded inward')],
    'Worked example: VPC subnet plan': [S('Subnets inside VPC 10.0.0.0/16.', 'Public 10.0.1.0/24=Routes to internet gateway;App 10.0.11.0/24=No internet gateway route;Data 10.0.21.0/24=No internet gateway route')],
  },
  37: {
    'Data and APIs': [F('A REST API read.', ['Script', 'Router'], [[0, 1, 'GET over HTTPS'], [1, 0, '200 OK + JSON']]), S('HTTP methods in REST APIs.', 'GET=Read;POST=Create;PUT=Replace;PATCH=Change part;DELETE=Remove')],
    'Safe practice': [S('Habits for safe automation.', 'Secrets=Environment variables or a vault;Test=Lab device first;Order=Read before changing;Rollback=Keep the old configuration')],
  },
  38: {
    'How scans work': [F('SYN scan of an open port.', ['Scanner', 'Target'], [[0, 1, 'SYN'], [1, 0, 'SYN-ACK'], [0, 1, 'RST']])],
    'Lab on an isolated network': [N('Scanner and target on a host-only network.', 'PC,60,40;Server,260,40', 'PC>Server=192.168.56.0/24')],
    'Worked example: reading scan results': [S('Port states in a SYN scan.', 'open=SYN-ACK received;closed=RST received;filtered=No reply or ICMP unreachable')],
  },
  39: {
    'Layer 2 and address services': [S('Layer 2 attacks and defences.', 'MAC flooding=Port security;Rogue DHCP=DHCP snooping;ARP spoofing=Dynamic ARP inspection;VLAN hopping=Disable DTP, unused native VLAN;Rogue switch=BPDU guard')],
    'Wireless, IP, transport and routing': [S('Other attacks and defences.', 'Evil twin=802.1X with server validation;IP spoofing=Ingress filtering, uRPF;SYN flood=SYN cookies, rate limits;Route injection=Routing authentication')],
    'Worked example: hardening an access port': [N('Harden the host port; SW2 is the uplink.', 'PC,40,40;SW1,160,40;SW2,280,40', 'PC>SW1=access;SW1>SW2=trunk')],
  },
  40: {
    'Evidence handling': [S('Order of evidence handling.', '1 Acquire=Capture without altering;2 Hash=SHA-256 at acquisition;3 Copy=Work only on a copy;4 Record=UTC times and custody log')],
    'Triage and report': [S('A report outline.', 'Summary=What happened, in plain words;Timeline=Events in UTC;Findings=Evidence for each claim;Limits=What could not be determined;Actions=Containment and fixes')],
    'Worked example: hashing evidence': [S('What a hash comparison shows.', 'Hashes match=Same content as when hashed;Hashes differ=Content changed: investigate')],
  },
  41: {
    'Design steps': [S('A design order.', '1=Gather requirements;2=Plan addressing and VLANs;3=Draw the topology;4=Configure and secure;5=Test and document')],
    'Capstone projects': [N('A two-site design with a remote server.', 'PC,30,40;SW1,105,40;R1,180,40;R2,280,40;SW2,240,140;Server,110,140', 'PC>SW1=;SW1>R1=;R1>R2=WAN;R2>SW2=;SW2>Server=')],
    'Troubleshooting method': [S('A troubleshooting method.', '1=Define the problem;2=Gather facts;3=Form a theory;4=Test one change;5=Verify and document')],
  },
  9: {
    ARP: [{ type: 'flow', actors: ['PC1 .10', 'PC2 .20'], messages: [[0, 1, 'Broadcast: who has .20?'], [1, 0, 'Unicast: .20 is at my MAC']],
      alt: 'PC1 broadcasts an ARP request and PC2 replies by unicast', caption: 'ARP exchange on 192.168.1.0/24. Other hosts also receive the broadcast but do not reply.' }],
    ICMP: [{ type: 'packet', fields: [['Type', 8], ['Code', 8], ['Checksum', 16], ['Identifier', 16], ['Sequence number', 16]],
      alt: 'ICMP echo header: type, code, checksum, identifier, sequence number', caption: 'ICMP echo header, 8 bytes. Type 8 is a request and type 0 a reply.' }],
    'Worked example: how traceroute works': [{ type: 'flow', actors: ['Host', 'R1', 'R2', 'Server'],
      messages: [[0, 1, 'TTL 1'], [1, 0, 'Time exceeded'], [0, 2, 'TTL 2'], [2, 0, 'Time exceeded'], [0, 3, 'TTL 3'], [3, 0, 'Echo reply']],
      alt: 'Traceroute raises TTL by one to reveal each router, then the server replies', caption: 'ICMP traceroute, as used by Windows tracert. Linux traceroute sends UDP probes by default.' }],
  },
};

const C = (caption: string, rows: [string, string, string][]): Visual => ({ type: 'compare', caption, alt: caption, rows });
visuals[10]['Worked example: one router hop'].push(C('What R1 rewrites when it forwards the packet.', [['Source MAC', 'PC-A', 'R1 exit interface'], ['Destination MAC', 'R1 inside interface', 'Server'], ['Source IP', '192.168.1.10', '192.168.1.10'], ['Destination IP', '10.0.0.10', '10.0.0.10'], ['TTL', '64', '63']]));
visuals[21]['VLANs and trunks'].push(C('A frame before and after it enters a trunk (tagged VLAN 10).', [['Addresses', 'Destination and source MAC', 'Destination and source MAC'], ['802.1Q tag', 'none', 'VLAN ID 10'], ['Frame check sequence', 'original', 'recalculated']]));
visuals[25]['Worked example: PAT on the outside interface'].push(C('An outgoing packet before and after PAT.', [['Source address', '192.168.1.11', '203.0.113.5'], ['Source port', '50000', '50001'], ['Destination', '198.51.100.1:443', '198.51.100.1:443']]));

export function addVisuals(lessons: Record<number, Lesson>) {
  for (const [id, byHeading] of Object.entries(visuals))
    for (const s of lessons[+id].sections) if (byHeading[s.h]) s.visuals = byHeading[s.h];
  for (const p of photos.filter(p => p.ok)) for (const s of lessons[p.module].sections) if (s.h === p.heading) s.visuals = [...(s.visuals ?? []), { ...p, type: 'image' } as unknown as Visual];
}
