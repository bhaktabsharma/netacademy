# NetAcademy audit (29 December 2026)

All 41 lessons were read. Accuracy review is by inspection, not verified on Cisco equipment or in Packet Tracer.

## Fixed in this phase
- Search matched internal field names such as "table" and "steps".
- Correct-answer position followed a guessable cycle in parsed quizzes (modules 3 to 41).
- Typed answers such as "1,000" or "10%" were marked wrong.
- Imported or stored progress could exceed 100% or a quiz's length.
- IPv4 input accepted ambiguous leading zeros.
- Module 39 hardening list omitted `ip dhcp snooping vlan`.

## Gaps, in priority order
1. Depth: every module now has a troubleshooting section and at least eight questions, but lessons are still concise notes, not full courses.
2. Addressed in phase 2: VLSM, summary and ACL tools and a subnetting drill (IPv4 only; the ACL model is a subset).
3. No downloadable .pkt files. Five written labs have a full structure; other modules have only short lab notes. None has been run in Packet Tracer.
4. No diagrams in most modules.
5. A training IOS emulator covers basic router, VLAN, static route and OSPF configuration (OSPF adjacencies are not simulated). Extended ACL and port security settings are included but no traffic is forwarded. DHCP, NAT, SSH, STP and EtherChannel can be configured but are not simulated A packet-capture centre with nine synthetic scenarios was added. A first network playground (static IPv4 only; no VLANs or dynamic routing) was added.
6. A browser smoke test is in scripts/smoke.py; there are no component tests or linter.
7. No LICENSE yet: the owner needs to choose one.

## Per module
| # | Module | Words | Questions |
|---|---|---|---|
| 1 | Computer Networking | 937 | 14 |
| 2 | Introduction to Networking | 893 | 14 |
| 3 | IPv4 and IPv6 | 535 | 10 |
| 4 | Subnet Mask, CIDR and Subnetting | 428 | 10 |
| 5 | VLSM, Wildcard, Summarization | 405 | 9 |
| 6 | OSI Model | 397 | 9 |
| 7 | TCP/IP Model | 403 | 9 |
| 8 | Network Devices, Cabling and Packet Tracer | 484 | 9 |
| 9 | ARP and ICMP | 483 | 10 |
| 10 | Packet Flow | 400 | 10 |
| 11 | Routing: Static and Dynamic | 393 | 9 |
| 12 | Static Routing: Next Hop and Exit Interface | 321 | 9 |
| 13 | Dynamic Routing: RIP | 329 | 9 |
| 14 | EIGRP | 356 | 8 |
| 15 | OSPF | 414 | 8 |
| 16 | Redistribution | 310 | 8 |
| 17 | Remote Services: Telnet and SSH | 296 | 8 |
| 18 | DHCP | 306 | 8 |
| 19 | ACL | 264 | 8 |
| 20 | Switching | 277 | 8 |
| 21 | CDP, VLAN, STP, DTP, VTP | 445 | 8 |
| 22 | EtherChannel | 226 | 8 |
| 23 | Port Security | 252 | 8 |
| 24 | DNS and Name Resolution | 294 | 8 |
| 25 | NAT and PAT | 282 | 8 |
| 26 | Wireless Networking | 279 | 8 |
| 27 | WAN and Internet Connectivity | 276 | 8 |
| 28 | TCP, UDP and Application Networking | 280 | 8 |
| 29 | VPN and Secure Communication | 342 | 8 |
| 30 | Network Security Architecture | 290 | 8 |
| 31 | Monitoring and Management | 283 | 8 |
| 32 | Packet Analysis and Wireshark | 261 | 8 |
| 33 | Advanced IPv6 | 271 | 8 |
| 34 | BGP and Routing Design | 261 | 8 |
| 35 | High Availability, QoS and Multicast | 258 | 8 |
| 36 | Data Centre, Virtualization and Cloud | 270 | 8 |
| 37 | Automation and Programmability | 219 | 8 |
| 38 | Reconnaissance and Assessment | 298 | 8 |
| 39 | Attacks, Weaknesses and Defenses | 353 | 8 |
| 40 | Forensics, DFIR and SOC | 307 | 8 |
| 41 | Design, Troubleshooting and Capstones | 252 | 8 |
