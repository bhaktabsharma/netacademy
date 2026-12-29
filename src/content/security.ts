export const m28 = `
= Objectives
- Know what common application protocols do and which are unsafe in clear text.
= Prerequisites
Modules 07 and 24.
= Web and TLS
HTTP is request and response: methods such as GET and POST, status codes 2xx success, 3xx redirect, 4xx client error, 5xx server error. HTTPS wraps it in TLS, which authenticates the server by certificate and encrypts data. HTTP/3 runs over QUIC on UDP 443.
= Services and ports
| Protocol|Port|Secure choice
| FTP|TCP 21, data 20 in active mode|SFTP (TCP 22) or FTPS
| TFTP|UDP 69|No authentication: trusted networks only
| Telnet|TCP 23|SSH, TCP 22
| SMTP|TCP 25, submission 587|TLS
| POP3 and IMAP|TCP 110 and 143|TLS on 995 and 993
| LDAP|TCP 389|LDAPS 636 or StartTLS
| SMB and RDP|TCP 445 and 3389|Never expose directly to the internet
| NTP, SNMP, Syslog|UDP 123, 161/162, 514|Authentication, SNMPv3, TLS where supported
= Troubleshooting
Resolve the name, test the port, then inspect the application. A refused connection means something answered; a timeout suggests filtering or no path.
| Command|Use
| curl -v https://example.com|TLS and HTTP exchange
| Test-NetConnection host -Port 443|Windows TCP test
| nc -vz host 22|Linux TCP test
= Packet Tracer lab
- Enable HTTP, FTP and email on a server and use each from a PC.
- In Simulation mode identify transport protocol and port.
C Ping works but the website times out. What next?
H Which layers has ping proven?
S Test TCP 443, then check firewall rules and that the service is listening.
? Services and ports # Which runs over SSH? # Same port 22. # SFTP # FTPS # TFTP
? Web and TLS # A 404 status is a… # 4xx class. # Client error # Server error # Redirect
! Services and ports # IMAP over TLS port? # Plain IMAP is 143. # 993
? Troubleshooting # A connection refused means… # A reset came back. # Something actively rejected it # DNS failed # Cable fault`;
export const m29 = `
= Objectives
- Compare VPN types and build a tunnel.
= Prerequisites
Modules 11, 19 and 25.
= VPN types
Remote-access VPNs connect one user; site-to-site VPNs connect networks. TLS VPNs run over TLS. Split tunnelling sends only chosen traffic through the VPN, saving bandwidth but bypassing central inspection.
= IPsec and GRE
Encapsulation wraps a packet; encryption hides it. IKE (UDP 500, or 4500 through NAT) authenticates peers and agrees keys. ESP (protocol 50) gives encryption and integrity; AH (51) gives integrity only. Tunnel mode protects the whole original packet. GRE (protocol 47) carries routing protocols and multicast but has no encryption, so it is often run inside IPsec.
= GRE configuration
| Mode|Command
| (config)#|interface tunnel0
| (config-if)#|ip address 10.10.10.1 255.255.255.252
| (config-if)#|tunnel source g0/1
| (config-if)#|tunnel destination 203.0.113.2
| (config)#|ip route 192.168.2.0 255.255.255.0 10.10.10.2
= IPsec outline
IKEv1 crypto-map syntax is shown for learning; prefer IKEv2 on current equipment. Mirror the settings on the peer.
| Step|Command
| IKE policy|crypto isakmp policy 10: encryption aes 256, hash sha256, authentication pre-share, group 14
| Key|crypto isakmp key <secret> address 203.0.113.2
| Protection|crypto ipsec transform-set TS esp-aes 256 esp-sha256-hmac
| Traffic|access-list 110 permit ip 192.168.1.0 0.0.0.255 192.168.2.0 0.0.0.255
| Map|crypto map CMAP 10 ipsec-isakmp: set peer, set transform-set TS, match address 110
| Apply|interface g0/1, crypto map CMAP
| Verify|show crypto isakmp sa, show crypto ipsec sa
= Packet Tracer lab
- Join two sites through a middle router and build the GRE tunnel both ways.
- Ping across and confirm the middle router has no LAN routes.
- IPsec needs the security licence, and your version may offer fewer algorithms.
C The tunnel is configured but down. What do you check?
H Can the public ends reach each other?
S A route to the tunnel destination, the source interface and matching addresses on both ends.
? IPsec and GRE # Which gives no encryption? # It only encapsulates. # GRE # ESP # TLS
! IPsec and GRE # UDP port IKE starts on? # 4500 is used through NAT. # 500
? IPsec and GRE # AH provides… # No confidentiality. # Integrity without encryption # Encryption only # Compression
? VPN types # Connecting two office networks is… # Gateways do the work. # Site-to-site # Remote access # NAT`;
export const m30 = `
= Objectives
- Design zones, choose controls and harden devices.
= Prerequisites
Modules 19 and 21.
= Zones and firewalls
Defence in depth layers controls. Put public servers in a DMZ that cannot freely reach the inside. Stateless filters judge each packet; stateful firewalls track connections; next-generation firewalls also identify applications. IDS alerts on a copy of traffic; IPS sits inline and blocks.
= Access control
802.1X authenticates a device or user before the port opens, and network access control adds posture checks. RADIUS (UDP 1812, 1813) hides only the password; TACACS+ (TCP 49) encrypts the message body and separates authorisation, which suits device administration. Zero Trust verifies every access and grants the least privilege, wherever the user sits.
= Planes and hardening
The management plane is administrator access, the control plane is protocols the device runs, and the data plane is forwarded traffic. Restrict management, police control traffic, remove unused services and keep firmware current.
| Purpose|Command
| Strong enable|enable secret <password>
| Slow guessing|login block-for 120 attempts 3 within 60
| No web server|no ip http server
| AAA|aaa new-model
| Server|radius server LAB, address ipv4 192.168.1.5, key <secret>
| Login order|aaa authentication login default group radius local
= Packet Tracer lab
- Build inside, DMZ and outside networks and allow only web access into the DMZ with ACLs.
- Block DMZ-initiated access to the inside and test each path.
C A compromised DMZ server reaches the database. What failed?
H Which direction was filtered?
S Traffic from the DMZ inward was too open: permit only the required port from that server, deny the rest and log.
? Zones and firewalls # Which can block inline? # It sits in the path. # IPS # IDS # NetFlow
? Access control # Which encrypts the whole message body? # Cisco-originated protocol. # TACACS+ # RADIUS # SNMPv2c
? Planes and hardening # SSH access belongs to which plane? # Administration. # Management # Data # Control
? Zones and firewalls # Public web servers belong in the… # Isolated from inside. # DMZ # Management VLAN # User VLAN`;
export const m31 = `
= Objectives
- Collect logs, metrics and flows, and recognise abnormal behaviour.
= Prerequisites
Modules 28 and 30.
= SNMP and syslog
A manager reads an agent’s values, named by object identifiers (OIDs) in a MIB; agents send traps or acknowledged informs. SNMPv2c community strings travel in clear text; SNMPv3 can authenticate and encrypt. Syslog severities run from 0 emergency, 1 alert, 2 critical, 3 error, 4 warning, 5 notification, 6 informational to 7 debugging.
= Flows and mirroring
NetFlow and IPFIX record who talked to whom and how much; sFlow samples packets. SPAN mirrors traffic on one switch, RSPAN across switches, ERSPAN across routed networks.
= Baselines
Record normal utilisation, errors and latency. Utilisation = bits sent ÷ (seconds × link speed). If a byte counter rises 375,000,000 in 60 s on 100 Mb/s, that is 3,000,000,000 ÷ 6,000,000,000 = 50%. NTP keeps log times comparable.
= Configuration
| Purpose|Command (config)#
| Time|ntp server 192.168.1.5
| Timestamps|service timestamps log datetime msec
| Logs|logging host 192.168.1.5, logging trap informational
| SNMPv3|snmp-server group ADMIN v3 priv
| User|snmp-server user monitor ADMIN v3 auth sha <password> priv aes 128 <password>
| Mirror|monitor session 1 source interface fa0/1, monitor session 1 destination interface fa0/24
= Packet Tracer lab
- Send router logs to a syslog server and set NTP.
- Shut an interface and find the message with its time.
C Logs from two devices disagree about event order. Why?
H Clocks.
S They are not synchronised or use different time zones.
! SNMP and syslog # Most urgent syslog severity number? # Emergency. # 0
? SNMP and syslog # Which SNMP version can encrypt? # Uses authPriv. # v3 # v1 # v2c
? Flows and mirroring # Which summarises conversations? # No payload is needed. # NetFlow # SPAN # NTP
! Baselines # Percent utilisation: 750,000,000 bytes in 60 s on 1 Gb/s? # 6 ÷ 60. # 10`;
export const m32 = `
= Objectives
- Capture, filter and interpret traffic to diagnose faults and investigate.
= Prerequisites
Modules 07, 09 and 24.
= Capturing
Capture only networks you own or are authorised to inspect; files can contain secrets. Install Wireshark (Npcap on Windows) and choose the active interface. The packet list summarises, details decodes layers and bytes shows raw data.
= Filters
Capture filters decide what is saved. Display filters only hide.
| Display filter|Shows
| arp or icmp|Resolution and ping
| dns.flags.rcode != 0|DNS errors
| dhcp|DHCP exchange
| tcp.flags.syn == 1 && tcp.flags.ack == 0|Connection attempts
| tcp.analysis.retransmission|Retransmissions
| tcp.flags.reset == 1|Resets
| tls.handshake.type == 1|Client Hello, often with the server name
| http.request|Clear-text requests
= Investigation
Use Follow TCP Stream, Statistics for conversations and protocol hierarchy, and Expert Information. Many SYNs to many ports, regular outbound intervals or very long DNS names deserve a closer look, but are not proof.
= Command line
| Command|Use
| sudo tcpdump -ni eth0 -w lab.pcap host 192.168.56.10|Capture to a file
| tcpdump -nr lab.pcap port 53|Read and filter
| tshark -r lab.pcap -Y dns -T fields -e dns.qry.name|List queried names
= Wireshark lab
- Start a capture on your own computer, flush DNS and visit a site you choose.
- Find the DNS query, TCP or QUIC setup and Client Hello.
- Save the file and record its SHA-256 hash.
C A download is slow. What would the capture show if loss is the cause?
H How does TCP react?
S Retransmissions and duplicate ACKs, with throughput dropping.
? Filters # Which filter limits what is saved? # Applied before writing. # Capture filter # Display filter # Colour rule
? Filters # A SYN without ACK is… # The first handshake step. # A connection attempt # A reset # A close
? Capturing # Which pane decodes protocol layers? # The middle one. # Packet details # Packet list # Packet bytes
? Investigation # Long random DNS names prove exfiltration. # A lead only. # False # True`;
