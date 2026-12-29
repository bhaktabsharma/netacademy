export const m14 = `
= Objectives
- Explain DUAL and configure EIGRP for IPv4 and IPv6.
= Prerequisites
Modules 11 to 13.
= Neighbours and packets
EIGRP is an advanced distance-vector protocol (IP protocol 88). Neighbours must share an autonomous system number and K-values. Packets are Hello (to 224.0.0.10 or ff02::a), Update, Query, Reply and Acknowledgement. LAN hello and hold timers default to 5 and 15 s. It keeps neighbour, topology and routing tables.
= DUAL and metrics
The successor is the best next hop and its metric is the feasible distance. A neighbour is a feasible successor if its reported distance is lower than that feasible distance, which guarantees it is loop-free. Without one, the route goes Active and the router queries neighbours. The classic default metric is 256 × (10,000,000 ÷ slowest kb/s + total delay in tens of µs). At 100,000 kb/s with 200 µs delay: 256 × (100 + 20) = 30720. Distance is 90 internal and 170 external.
= Configuration
| Mode|Command
| (config)#|router eigrp 100
| (config-router)#|eigrp router-id 1.1.1.1
| (config-router)#|network 192.168.1.0 0.0.0.255
| (config-router)#|network 10.0.0.0 0.0.0.3
| (config-router)#|passive-interface g0/0
| Named mode|router eigrp LAB, then address-family ipv4 unicast autonomous-system 100
| IPv6|ipv6 router eigrp 100, and on each interface ipv6 eigrp 100
| Verify|show ip eigrp neighbors, show ip eigrp topology
Packet Tracer may not support named mode. IPv6 also needs ipv6 unicast-routing, and some versions need no shutdown under the EIGRP process.
= Packet Tracer lab
- Reuse the two-router topology and remove RIP with no router rip.
- Configure AS 100 on both, check the neighbour, then ping end to end.
- Change one AS number and observe the neighbour loss.
C Why can a router have a second path but no feasible successor?
H Compare reported and feasible distance.
S The other neighbour’s reported distance is not lower than the feasible distance, so DUAL cannot guarantee it is loop-free.
? Neighbours and packets # What must match between neighbours? # They must be in one AS. # AS number # Router ID # Hostname
! DUAL and metrics # Metric at 100,000 kb/s and 200 µs? # 256 × 120. # 30720
? DUAL and metrics # Feasibility condition? # It proves no loop. # Reported distance below feasible distance # Feasible distance below reported distance # Fewest hops
! DUAL and metrics # Distance of external EIGRP routes? # Internal is 90. # 170`;
export const m15 = `
= Objectives
- Configure single-area OSPFv2 and OSPFv3 and diagnose neighbour states.
- Protect routing from rogue neighbours.
= Prerequisites
Modules 05 and 11.
= Link state
Each router floods link-state advertisements (LSAs), builds the same link-state database (LSDB) for its area and runs the SPF (Dijkstra) algorithm. Other areas attach to area 0 through area border routers (ABR). A router injecting outside routes is an ASBR.
| LSA type|Carries
| 1|Router links
| 2|Multiaccess network, sent by the DR
| 3|Routes between areas
| 4|How to reach an ASBR
| 5|External routes
= Neighbours
States: Down, Init, 2-Way, ExStart, Exchange, Loading, Full. Area, hello and dead timers (10 and 40 s on Ethernet), authentication, subnet and stub flags must match, and router IDs must differ. An MTU mismatch often sticks at ExStart or Exchange. The router ID is the configured one, else the highest loopback, else the highest active interface address. On Ethernet the highest priority, then router ID, becomes DR; priority 0 never does, and a later router does not take over.
= Cost
Cost is reference bandwidth ÷ interface bandwidth, with a default reference of 100 Mb/s. So 100 Mb/s and faster all cost 1. Raise it equally on every router.
= Configuration
| Mode|Command
| (config)#|router ospf 1
| (config-router)#|router-id 1.1.1.1
| (config-router)#|network 192.168.1.0 0.0.0.255 area 0
| (config-router)#|network 10.0.0.0 0.0.0.3 area 0
| (config-router)#|passive-interface g0/0
| (config-router)#|auto-cost reference-bandwidth 10000
| (config-router)#|default-information originate
| OSPFv3 interface|ipv6 ospf 1 area 0
| Verify|show ip ospf neighbor, show ip ospf interface brief, show ip ospf database
The default is advertised only if one exists in the routing table. OSPFv3 also needs ipv6 unicast-routing and a router ID. Passive interfaces and authentication stop rogue neighbours.
= Packet Tracer lab
- Remove EIGRP and configure OSPF on both routers.
- Confirm Full and O routes.
- Set the hello interval to 5 on one side with ip ospf hello-interval 5, watch the neighbour drop, then fix it.
C Two routers stay in 2-Way. Is it a fault?
H Who else is on the segment?
S Not if both are DROthers: they become Full only with the DR and BDR.
? Link state # Which area do others attach to? # It is the backbone. # Area 0 # Area 1 # Area 255
! Neighbours # Default Ethernet dead interval in seconds? # Four hellos. # 40
? Neighbours # Stuck in ExStart often means… # Database exchange fails. # MTU mismatch # Wrong hostname # No DNS
! Cost # Cost of a 10 Mb/s link with the default reference? # 100 ÷ 10. # 10`;
export const m16 = `
= Objectives
- Redistribute between protocols without loops.
= Prerequisites
Modules 13 to 15.
= Why and where
Redistribution joins routing domains after mergers or migrations. It happens on a router that runs both. Each protocol measures differently, so you set a seed metric. OSPF defaults to metric 20, type E2, which ignores internal cost; E1 adds it.
= Commands
| Under|Command
| router ospf 1|redistribute eigrp 100 subnets
| router eigrp 100|redistribute ospf 1 metric 10000 100 255 1 1500
| router rip|redistribute eigrp 100 metric 3
| router eigrp 100|redistribute rip metric 10000 100 255 1 1500
The EIGRP values are bandwidth, delay, reliability, load and MTU.
= Filtering and loops
With two redistribution points a route can return to its origin and loop. Tag it on the way in and deny that tag on the way back.
| Step|Command
| Tag map|route-map TO-OSPF permit 10, then set tag 100
| Block map|route-map TO-EIGRP deny 10, then match tag 100
| Allow the rest|route-map TO-EIGRP permit 20
| Apply|add route-map and its name to each redistribute command
Higher external distance (EIGRP 170) also helps. Filtering with prefix lists limits what leaks between domains.
= Packet Tracer lab
- Build three routers: EIGRP between R1 and R2, OSPF between R2 and R3.
- Redistribute both ways on R2.
- Find EX and E2 routes and ping end to end. Route map support in Packet Tracer is limited.
C After redistribution, one side still has no routes. What do you check first?
H How is distance measured in the target protocol?
S The seed metric, the subnets keyword on older IOS, and that the source routes are in R2’s table.
? Why and where # Default OSPF external type? # Internal cost is not added. # E2 # E1 # Inter-area
? Commands # Why give EIGRP a metric? # OSPF cost cannot be converted. # Or OSPF routes are not advertised # To speed links # To set the AS
? Filtering and loops # What stops a route returning to its origin? # Mark it, then filter the mark. # Route tagging # A higher hop limit # Auto-summary`;
export const m17 = `
= Objectives
- Replace Telnet with SSH and restrict management access.
= Prerequisites
Modules 07 and 08.
= Telnet and SSH
Telnet (TCP 23) sends usernames, passwords and commands in clear text. SSH (TCP 22) encrypts them and authenticates the server. Use version 2; version 1 is weak.
= Configure SSH
Keep console access open while you work so you cannot lock yourself out.
| Mode|Command
| (config)#|hostname R1
| (config)#|ip domain-name lab.local
| (config)#|username admin privilege 15 secret <strong-password>
| (config)#|crypto key generate rsa modulus 2048
| (config)#|ip ssh version 2
| (config)#|access-list 10 permit 192.168.1.0 0.0.0.255
| (config)#|line vty 0 4
| (config-line)#|login local
| (config-line)#|transport input ssh
| (config-line)#|access-class 10 in
| (config-line)#|exec-timeout 5 0
| Verify|show ip ssh, show ssh
A layer 2 switch also needs an address on a management VLAN interface and ip default-gateway. Some devices have more VTY lines, so secure all of them.
= AAA
Authentication asks who you are, authorisation what you may do, and accounting what you did. A central RADIUS or TACACS+ server applies this across devices. Keep a local fallback account.
= Packet Tracer lab
- Configure R1 as above with a PC in 192.168.1.0/24.
- From the PC run ssh -l admin 192.168.1.1.
- Try Telnet and confirm it is refused.
- Try from a different subnet and explain the result.
C SSH fails although the VTY lines are configured. Name three causes.
H What does the key depend on?
S No RSA key (hostname or domain missing), no local user with login local, or an ACL blocking the source.
? Telnet and SSH # Which sends passwords in clear text? # No encryption. # Telnet # SSH # HTTPS
! Telnet and SSH # SSH TCP port? # Telnet uses 23. # 22
? Configure SSH # Which applies an ACL to VTY lines? # Interfaces use access-group instead. # access-class # access-group # access-list
? AAA # Recording commands run is… # It logs activity. # Accounting # Authorisation # Authentication`;
