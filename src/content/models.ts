export const m06 = `
= Objectives
- Name all seven layers, their PDUs and devices.
- Use the model to locate a fault or an attack.
= Prerequisites
Modules 01 to 05.
= Start here
OSI splits communication into seven layers. Each serves the one above and talks logically to the same layer on the other host. It is a reference model; real networks run TCP/IP. Memory aid from layer 1: Please Do Not Throw Sausage Pizza Away.
= Layer explorer
| Layer|Job|PDU|Devices|Examples|Security concern
| 7 Application|Network services for programs|Data|Proxy, application firewall|HTTP, DNS, SMTP|Web flaws, phishing
| 6 Presentation|Format, encode, compress, encrypt|Data|Hosts|Character encoding, JPEG|Unsafe parsing, weak encryption
| 5 Session|Manage dialogues|Data|Hosts|RPC, NetBIOS sessions|Session abuse
| 4 Transport|Process-to-process delivery|Segment or datagram|Stateful firewall|TCP, UDP|SYN flood, port scans
| 3 Network|Logical addressing and routing|Packet|Router, layer 3 switch|IPv4, IPv6, ICMP|IP spoofing
| 2 Data Link|Framing and MAC delivery|Frame|Switch, bridge, NIC|Ethernet, 802.11|ARP spoofing, MAC flooding
| 1 Physical|Signals on the medium|Bits|Cable, hub, repeater|Copper, light, radio|Tapping, jamming
= Encapsulation
Decapsulation is the reverse. Some protocols, such as TLS and ARP, do not fit one layer neatly.
> The application creates data.
> Transport adds ports, giving a segment or datagram.
> Network adds IP addresses, giving a packet.
> Data link adds MAC addresses and an error check, giving a frame.
> Physical sends the frame as bits.
= Troubleshooting
Work upward: link light (1), VLAN and MAC table (2), ping the gateway and target (3), test the port (4), then DNS and the application (7).
= Commands
| Layer|Command
| 1–2|show interfaces
| 2|show mac address-table
| 3|ping, show ip route
| 4|Test-NetConnection 192.168.1.100 -Port 80
| 7|nslookup example.com
= Packet Tracer lab
- Connect a PC and a server through a 2960 and give them addresses in one subnet.
- In Simulation mode, open the server’s web page from the PC.
- Click an HTTP event and compare the inbound and outbound PDU layers.
- Shut the switch port and identify which layer failed.
= Summary
- PDUs going down: data, segment, packet, frame, bits.
- Troubleshoot one layer at a time.
C Users can ping a web server but the page does not load. Which layers are cleared, and what next?
H Ping uses ICMP.
S Layers 1 to 3 work for that path. Test TCP 80 or 443, then the web service, TLS and name resolution.
? Layer explorer # At which layer does a switch mainly forward? # It reads MAC addresses. # Data Link # Network # Transport
? Layer explorer # PDU at the Network layer? # IP builds packets. # Packet # Frame # Segment
! Layer explorer # Layer number of Transport? # Physical is 1. # 4
? Encapsulation # Which header is added last? # The frame wraps the packet. # Ethernet # IP # TCP
? Troubleshooting # Ping by IP works but by name fails. Check first? # The path itself is fine. # DNS # Cabling # MAC table`;
export const m07 = `
= Objectives
- Map TCP/IP to OSI, and explain TCP and UDP behaviour.
- Recognise handshakes, resets and scans in a capture.
= Prerequisites
Module 06.
= Start here
TCP/IP is the model the internet uses. The five-layer view splits Network Access into Data Link and Physical.
| Four layers|Five layers|OSI
| Application|Application|5–7
| Transport|Transport|4
| Internet|Network|3
| Network Access|Data Link, Physical|1–2
= TCP and UDP
| |TCP|UDP
| Connection|Set up first|None
| Delivery|Reliable, ordered byte stream|Best effort datagrams
| Header|At least 20 bytes|8 bytes
| Uses|Web, mail, SSH|DNS queries, voice, DHCP
= Handshake and closing
A normal close takes FIN and ACK in each direction. RST aborts at once. Other flags include PSH and URG.
> Client sends SYN with sequence number x.
> Server replies SYN-ACK: its sequence y, acknowledgement x+1.
> Client sends ACK with acknowledgement y+1. The connection is established.
= Reliability and control
Sequence numbers count bytes; the acknowledgement names the next byte expected. Lost data is resent after a timeout or three duplicate ACKs. Flow control uses the receive window to protect the receiver. Congestion control slows the sender to protect the network. A SYN flood fills the server with half-open connections; SYN cookies are one defence.
= Common ports
A socket is address plus port. Ranges: well-known 0–1023, registered 1024–49151, dynamic 49152–65535.
| Service|Port
| FTP|20, 21
| SSH and SFTP|22
| Telnet|23
| SMTP|25
| DNS|53
| DHCP|67, 68
| HTTP and HTTPS|80, 443
| NTP and SNMP|123, 161
| SMB and RDP|445, 3389
= Commands
| Where|Command
| Windows|netstat -ano
| Linux|ss -tan
| Linux|sudo tcpdump -ni eth0 tcp port 80
| Wireshark filter|tcp.flags.syn == 1 && tcp.flags.ack == 0
= Packet Tracer lab
- Connect a PC to a server and request its web page in Simulation mode.
- Find SYN, SYN-ACK and ACK and note sequence and acknowledgement numbers.
- Follow the close and compare with a DNS exchange over UDP.
= Summary
- TCP trades overhead for reliability.
- Many unanswered or reset SYNs across ports can indicate a scan.
C A capture shows SYN, then RST-ACK from the server. What does it mean?
H Did the handshake complete?
S The connection was refused, usually because nothing listens on that port; a device rejecting it can look the same.
! Reliability and control # Sequence 1000 with 500 bytes of data. Acknowledgement number? # The next byte wanted. # 1500
? Handshake and closing # The second handshake message has… # It answers and starts its own side. # SYN and ACK # ACK only # FIN and ACK
? Reliability and control # Which protects the receiver? # It uses the advertised window. # Flow control # Congestion control # Routing
? TCP and UDP # Which suits live voice? # Late data is useless. # UDP # TCP
! Common ports # Default SSH port? # TCP 22. # 22`;
export const m08 = `
= Objectives
- Choose devices and cables, and move around the Cisco CLI.
- Know where physical access becomes a security risk.
= Prerequisites
Modules 06 and 07.
= Devices
| Device|Job
| NIC and transceiver|Connect a device to a medium
| Repeater and hub|Repeat signals to extend or share a link
| Bridge and layer 2 switch|Forward by MAC
| Layer 3 switch and router|Forward between IP networks
| Access point and wireless controller|Provide and manage Wi-Fi
| Firewall|Filter by policy
| Modem or ONT|Convert to the provider’s line
| Gateway|Way out of a network, or protocol translator
| Load balancer|Share requests among servers
= Cabling
UTP is unshielded twisted pair; STP adds shielding against interference. Coaxial is common in cable broadband. Single-mode fibre goes far; multimode suits shorter runs. LC and SC are fibre connectors; SFP and SFP+ are plug-in modules.
| Category|Typical Ethernet limit
| Cat5e|1 Gb/s to 100 m
| Cat6|10 Gb/s only on shorter runs, about 55 m
| Cat6a|10 Gb/s to 100 m
| Cat8|25 or 40 Gb/s to 30 m
= Pinouts
| Standard (RJ45 pins 1 to 8)|Colours
| T568A|white-green, green, white-orange, blue, white-blue, orange, white-brown, brown
| T568B|white-orange, orange, white-green, blue, white-blue, green, white-brown, brown
Same standard at both ends is straight-through; one of each is crossover.
= Power and negotiation
PoE supplies power over the cable: 802.3af up to 15.4 W per port, 802.3at 30 W, 802.3bt up to 90 W. Auto-negotiation agrees speed and duplex. A duplex mismatch gives errors and poor speed. Auto-MDIX corrects the pair crossing.
= Packet Tracer
Cisco’s network simulator. Get it by signing in to Cisco Networking Academy. Pick devices at the bottom left, build in the workspace, switch between Realtime and Simulation at the bottom right, and save as .pkt.
- https://www.netacad.com/resources/lab-downloads
- https://www.netacad.com/courses/getting-started-cisco-packet-tracer
= Console and CLI modes
A console cable gives direct management at 9600 baud, 8 data bits, no parity, 1 stop bit. Lock network cabinets and set console passwords.
| Prompt|Mode|Enter with
| Switch>|User EXEC|login
| Switch#|Privileged EXEC|enable
| Switch(config)#|Global configuration|configure terminal
| Switch(config-if)#|Interface|interface fa0/1
= Packet Tracer lab
- Place a PC, a 2960 and a 2911.
- Join PC RS-232 to the switch Console port; open Desktop, Terminal. Run enable, configure terminal, hostname S1.
- Cable PC to Fa0/1 and S1 G0/1 to R1 G0/0 with straight-through.
- On R1 G0/0 set 192.168.1.1 255.255.255.0 and no shutdown. PC: .10, gateway .1. Ping.
- On S1 run end, show interfaces fa0/1, then copy running-config startup-config.
= Summary
- Match cable, speed and distance to the need.
- The prompt tells you the mode.
C Pick a link for two buildings 600 m apart needing 10 Gb/s.
H What is the copper limit?
S Fibre, normally single-mode, with matching SFP+ modules at both ends.
? Devices # Which forwards between IP networks? # That is routing. # Router # Hub # Repeater
? Cabling # Which carries 10 Gb/s over 100 m? # Cat6 manages only shorter runs. # Cat6a # Cat6 # Cat5e
? Pinouts # One end T568A, the other T568B, makes a… # The pairs cross. # Crossover cable # Straight-through cable # Console cable
! Console and CLI modes # Default Cisco console baud rate? # 9600 8N1. # 9600
? Power and negotiation # Likely effect of a duplex mismatch? # One side ignores collisions. # Errors and slow transfer # More bandwidth # Longer cable reach`;
