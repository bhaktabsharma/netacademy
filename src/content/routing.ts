export const m11 = `
= Objectives
- Read a routing table and predict which route a packet takes.
- Spot unexpected routes, which can divert traffic.
= Prerequisites
Modules 05 and 10.
= Start here
Routing chooses the path between networks. A router has a CPU, RAM (running configuration and tables), flash (operating system), NVRAM (startup configuration) and interfaces.
= Routing table
Routes are connected (C), local (L, the router’s own address), static (S), or learned dynamically: R RIP, D EIGRP, O OSPF, B BGP. S* marks a default. In [110/2], 110 is administrative distance and 2 is the metric. A connected route appears only while its interface is up.
= Choosing routes
To fill the table, the lowest distance wins between sources of the same prefix, then the lowest metric within a protocol. Equal results can share load (equal-cost multipath). If the next hop is not directly connected, the router looks it up too.
| Source|Cisco distance
| Connected|0
| Static|1
| eBGP|20
| EIGRP|90
| OSPF|110
| RIP|120
= Longest prefix match
When forwarding, the most specific matching route wins, whatever its distance. Try it. A routing loop bounces a packet until TTL reaches 0.
= Control and data planes
The control plane builds the table with protocols and configuration. The data plane forwards packets using it. IPv4 and IPv6 keep separate tables; IPv6 routing needs ipv6 unicast-routing.
= Commands
| Command (Router#)|Shows
| show ip route|IPv4 table
| show ipv6 route|IPv6 table
| show ip route 10.1.1.5|The route used for one address
= Packet Tracer lab
- Connect PC-A, R1, R2 and PC-B in a line (crossover between routers).
- R1: G0/0 192.168.1.1/24, G0/1 10.0.0.1/30. R2: G0/1 10.0.0.2/30, G0/0 192.168.2.1/24.
- Enable interfaces, set PC gateways, and read both tables.
- Ping PC-B from PC-A and explain the failure. Module 12 fixes it.
= Summary
- Longest match first for forwarding.
- Distance compares sources; metric compares paths.
C Why can R1 reach 10.0.0.2 but not PC-B?
H Look for 192.168.2.0.
S R1 has a connected route for 10.0.0.0/30 and none for 192.168.2.0/24.
? Routing table # What does [110/2] mean? # Distance comes first. # Distance 110, metric 2 # Metric 110, two hops # VLAN 110, port 2
! Choosing routes # Default distance of a static route? # Only connected is lower. # 1
? Longest prefix match # Static 10.0.0.0/8 and RIP 10.1.0.0/16 exist. 10.1.2.3 uses… # Length beats distance when forwarding. # The RIP /16 # The static /8 # Neither
? Control and data planes # Which plane forwards user packets? # Control builds, data forwards. # Data plane # Control plane # Management plane
? Routing table # Code for the router’s own interface address? # A host route. # L # C # S`;
export const m12 = `
= Objectives
- Configure next-hop, exit-interface, default, floating and IPv6 static routes.
- Verify and troubleshoot them.
= Prerequisites
Module 11.
= Forms of static route
Static routes are predictable and send no updates, but do not adapt by themselves. A next-hop route needs a recursive lookup. An exit-interface route suits serial point-to-point links; on Ethernet it makes the router ARP for every destination. Fully specified gives both.
| Form (config)#|Command
| Next hop|ip route 192.168.2.0 255.255.255.0 10.0.0.2
| Exit interface|ip route 192.168.2.0 255.255.255.0 s0/0/0
| Fully specified|ip route 192.168.2.0 255.255.255.0 g0/1 10.0.0.2
= Default and floating routes
A default route matches anything without a longer match. A floating route has a higher distance and appears when the primary route leaves the table.
| Purpose|Command
| Default|ip route 0.0.0.0 0.0.0.0 10.0.0.2
| Floating backup|ip route 192.168.2.0 255.255.255.0 10.0.0.6 200
= IPv6 static routes
Enable ipv6 unicast-routing first.
| Purpose|Command
| Global next hop|ipv6 route 2001:db8:2::/64 2001:db8:12::2
| Link-local next hop|ipv6 route 2001:db8:2::/64 g0/1 fe80::2
| Default|ipv6 route ::/0 2001:db8:12::2
= Troubleshooting
Check interfaces (show ip interface brief), then the table (show ip route static), then the return route, then traceroute. Remove a wrong route by repeating it with no in front.
= Packet Tracer lab
- Use the Module 11 topology. On R1 route 192.168.2.0/24 via 10.0.0.2; on R2 route 192.168.1.0/24 via 10.0.0.1. Ping.
- Add a second link on G0/2: 10.0.0.5/30 and 10.0.0.6/30.
- Add floating routes with distance 200 on both routers.
- Shut R1 G0/1, then confirm the backup appears and ping again.
= Summary
- Route both directions.
- Higher distance means backup.
C Why might a floating route never take over when a remote link fails behind a switch?
H Does R1’s own interface go down?
S The local interface stays up, so the primary stays in the table. IP SLA tracking or a dynamic protocol can detect this.
? Forms of static route # Which is fully specified? # Interface and next hop. # ip route 192.168.2.0 255.255.255.0 g0/1 10.0.0.2 # ip route 192.168.2.0 255.255.255.0 10.0.0.2 # ip route 192.168.2.0 255.255.255.0 g0/1
? Default and floating routes # Default route network and mask? # It matches everything. # 0.0.0.0 0.0.0.0 # 255.255.255.255 0.0.0.0 # 0.0.0.0 255.255.255.255
! Default and floating routes # Lowest whole-number distance that backs up OSPF? # It must exceed 110. # 111
? IPv6 static routes # A link-local next hop also needs… # fe80 addresses repeat on every link. # The exit interface # A VLAN # NAT
? Troubleshooting # Packets arrive but no reply returns. Likely cause? # Replies need a route too. # No return route # Wrong cable colour # Spanning tree`;
export const m13 = `
= Objectives
- Explain distance-vector routing and configure RIPv2 and RIPng.
- Know why unauthenticated routing updates are a risk.
= Prerequisites
Module 12.
= RIP basics
Dynamic protocols learn routes and react to changes. A distance-vector router knows distances and directions from its neighbours, not the whole map. RIP’s metric is hop count: 15 is the maximum and 16 is unreachable. It suits labs and very small networks.
= RIP versions
| Version|Masks|Updates
| RIPv1|No, classful|Broadcast, UDP 520
| RIPv2|Yes, classless|224.0.0.9, UDP 520, optional authentication
| RIPng|IPv6 prefixes|ff02::9, UDP 521
= Timers and loop prevention
Defaults: update 30 s, invalid 180 s, holddown 180 s, flush 240 s. Split horizon does not advertise a route back out the interface it was learned on. Route poisoning advertises a failed route with metric 16. Poison reverse sends it back to the source as 16.
= Configuration
Auto-summary groups subnets at classful boundaries and can break discontiguous networks. A passive interface sends no updates but its network is still advertised. A forged update can divert traffic, so authenticate RIPv2 where supported.
| Mode|Command
| (config)#|router rip
| (config-router)#|version 2
| (config-router)#|no auto-summary
| (config-router)#|network 192.168.1.0
| (config-router)#|network 10.0.0.0
| (config-router)#|passive-interface g0/0
| IPv6, on each interface|ipv6 rip LAB enable
| Verify|show ip protocols, show ip route rip
= Packet Tracer lab
- Remove the static routes from the Module 12 lab.
- Configure RIPv2 on both routers with their own networks.
- Check for R routes and ping end to end.
- Shut one inter-router link and time the recovery. Watch with debug ip rip, then run undebug all.
= Summary
- Hop count ignores bandwidth.
- Use version 2, no auto-summary and passive LAN interfaces.
C Why might RIP prefer a slow path?
H What does its metric count?
S One slow hop beats two fast hops because only hops are counted.
! RIP basics # Hop count meaning unreachable? # 15 is the last usable. # 16
? RIP versions # Which sends no subnet mask? # It is classful. # RIPv1 # RIPv2 # RIPng
! Timers and loop prevention # Seconds between periodic updates? # The default update timer. # 30
? Timers and loop prevention # Advertising a failed route as 16 is… # Neighbours learn it is gone. # Route poisoning # Split horizon # Auto-summary
? Configuration # Which stops updates on a LAN but still advertises it? # Hosts do not need updates. # passive-interface # shutdown # no network`;
