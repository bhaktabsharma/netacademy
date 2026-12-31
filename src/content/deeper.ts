import type { Lesson } from './types';
import { parse } from './parse';

const depth: Record<number, string> = {
1: `
= Troubleshooting from the bottom up
Check one layer at a time and change one thing at a time.
> Physical: is the cable seated, the link light on or the Wi-Fi joined?
> Addressing: does the host have a sensible address and mask?
> Local: ping the default gateway.
> Remote: ping an address beyond the gateway.
> Names: resolve a name with nslookup.
An address starting 169.254 usually means no DHCP server answered.
= Advanced: delay and bottlenecks
Total delay adds transmission, propagation, processing and queuing delay. Transmission delay is frame size divided by link rate. Propagation delay is distance divided by signal speed, about 200,000 km per second in fibre.
A 1,500-byte frame is 12,000 bits, so a 100 Mb/s link takes 0.12 ms to send it. Crossing 2,000 km of fibre takes about 10 ms more.
End-to-end throughput cannot exceed the slowest link on the path.
? Troubleshooting from the bottom up # A PC has address 169.254.10.5. What is the most likely cause? # A host gives itself a link-local address when no DHCP server answers. # No DHCP reply reached it # Its DNS server is down # Its gateway is overloaded
? Troubleshooting from the bottom up # Pinging 8.8.8.8 works but pinging a website name fails. What do you check next? # IP connectivity works, so name resolution is the suspect. Some sites also ignore ping. # DNS settings # The network cable # The subnet mask
! Advanced: delay and bottlenecks # How many milliseconds does it take to transmit 12,000 bits at 10 Mb/s? # 12,000 ÷ 10,000,000 seconds is 1.2 ms. # 1.2
? Advanced: delay and bottlenecks # A path has links of 1 Gb/s, 20 Mb/s and 100 Mb/s. What limits throughput? # The slowest link limits the whole path. # The 20 Mb/s link # The 100 Mb/s link # The 1 Gb/s link`,
2: `
= Worked example: opening a web page
> The browser asks DNS for the server's IP address.
> The host sees the address is outside its subnet and picks the default gateway.
> ARP finds the gateway's MAC address.
> TCP connects from a temporary source port to port 443, then TLS secures the session.
> The browser sends the HTTP request and the server replies to that source port.
This is HTTP/1.1 and HTTP/2. HTTP/3 uses QUIC over UDP port 443.
= Troubleshooting services and ports
Reaching a host does not mean reaching its service. A refused connection usually means nothing is listening on the port. A timeout usually means traffic was dropped, for example by a firewall.
Use ss on Linux or netstat on Windows to list listening ports. The curl -I command fetches response headers.
$ ss -tln
$ netstat -ano
$ curl -I https://example.com
? Troubleshooting services and ports # A server answers ping but refuses a connection to TCP 22. What is most likely? # A refusal is an active reply, so the host was reached and nothing accepted the port. # SSH is not listening # The cable is unplugged # DNS cannot resolve the server
? Worked example: opening a web page # For a remote web server, whose MAC address does the PC put in the frame? # Frames travel only on the local link, so they go to the gateway. # The default gateway's # The web server's # The DNS server's
? Worked example: opening a web page # What keeps two connections from one client to the same server port apart? # Each connection uses a different temporary source port. # The source port # The destination MAC address # The TTL
! Worked example: opening a web page # Which transport protocol does a simple DNS lookup normally use? # Short queries use UDP port 53; larger responses can use TCP. # UDP`,
3: `
= Worked example: shortening IPv6
Start with 2001:0db8:0000:0000:0000:ff00:0042:8329.
> Drop leading zeros in each group: 2001:db8:0:0:0:ff00:42:8329.
> Replace the longest run of zero groups with a double colon, once only: 2001:db8::ff00:42:8329.
= Troubleshooting addresses
| Symptom|Likely cause|Check
| Address starts 169.254|No DHCP reply|DHCP server, VLAN and cabling
| Duplicate address warning|Two hosts share an address|Static entries against the DHCP pool
| Only an fe80 IPv6 address|No global address was assigned|Router advertisements or manual settings
| Local works, remote fails|Missing or wrong gateway|Routing table
! Binary and hex # Convert 10101100 to decimal. # 128 + 32 + 8 + 4 = 172. # 172
? Worked example: shortening IPv6 # How many times may a double colon appear in one IPv6 address? # Twice would make the length of each gap ambiguous. # Once # Twice # Once per zero group
? Troubleshooting addresses # An interface has only an fe80 address. What can it reach? # Link-local addresses are not routed. # Hosts on the same link # Any IPv6 internet host # Only itself
? Special ranges # Which range is reserved for documentation examples? # RFC 5737 sets it aside for documentation. # 192.0.2.0/24 # 10.0.0.0/8 # 224.0.0.0/4`,
4: `
= Worked example: 10.20.30.200/27
> A /27 has 5 host bits, so the block size is 32 and the mask is 255.255.255.224.
> Blocks start at multiples of 32, and 200 falls in the block starting at 192.
> The network is 10.20.30.192 and the broadcast is 10.20.30.223.
> The 30 usable hosts run from 10.20.30.193 to 10.20.30.222.
= Troubleshooting subnet errors
A mask that is too long can put the gateway outside the host's subnet. A mask that is too short makes the host treat remote addresses as local, so it sends ARP for them instead of using the gateway.
$ ip a
$ ipconfig /all
$ show ip interface
= Advanced: point-to-point links
RFC 3021 allows a /31 on point-to-point links, using both addresses with no broadcast address. A /32 identifies one address, as on a router loopback.
! Worked example: 10.20.30.200/27 # What is the network address of 192.168.10.77/27? # The block size is 32, and 77 falls in the block starting at 64. # 192.168.10.64
? Troubleshooting subnet errors # A host is 192.168.1.100/26 with gateway 192.168.1.1. Why does remote traffic fail? # The host's subnet runs from .64 to .127. # The gateway is outside the subnet # The gateway needs a /32 mask # 192.168.1.1 is a broadcast address
? Troubleshooting subnet errors # A host at 192.168.1.10 wrongly uses /16 on a /24 network. What does it do to reach 192.168.5.10? # It believes the destination is local. # It sends ARP for that address # It sends the packet to its gateway # It corrects its own mask
! Advanced: point-to-point links # How many usable addresses does a /31 point-to-point link have? # RFC 3021 lets both addresses be used. # 2`,
5: `
= Worked example: wildcard for a range
Subtract the mask from 255.255.255.255. The mask 255.255.255.240 gives wildcard 0.0.0.15, so 192.168.1.16 0.0.0.15 matches .16 to .31. A 0 bit must match and a 1 bit is ignored.
= Troubleshooting VLSM and summaries
| Symptom|Likely cause
| Router rejects an address as overlapping|Two subnets share addresses
| Traffic for an unused subnet loops|The summary covers space the router does not have
| ACL matches the wrong hosts|A subnet mask was typed where a wildcard was needed
A route to Null0 for the summary drops traffic for unused parts, which prevents loops with a default route. Check your own allocations on the Tools page.
$ ip route 192.168.0.0 255.255.252.0 Null0
$ show ip route
! Worked example: wildcard for a range # What is the wildcard for mask 255.255.254.0? # Subtract each octet from 255. # 0.0.1.255
? Worked example: wildcard for a range # What must match under wildcard 0.0.0.255? # A 0 bit must match and a 1 bit is ignored. # The first three octets # The last octet only # All four octets
? Troubleshooting VLSM and summaries # Why add a Null0 route for a summary you advertise? # Packets for missing subnets are dropped instead of following a default route back. # To stop loops for unused space # To raise link speed # To advertise more subnets
! VLSM allocation # What is the longest prefix that holds 50 hosts? Answer without the slash. # A /26 holds 62 hosts, while a /27 holds only 30. # 26`,
6: `
= Worked example: naming the layer
| Symptom|Layer|First check
| No link light|1 Physical|Cable and port
| Port in the wrong VLAN|2 Data link|show vlan brief
| No route to the network|3 Network|show ip route
| TCP connection refused|4 Transport|Whether the service is listening
= Advanced: data units
Application data becomes a TCP segment or UDP datagram at layer 4, a packet at layer 3, a frame at layer 2 and bits at layer 1. With a 1,500-byte MTU, IPv4 and TCP headers without options take 20 bytes each, leaving 1,460 bytes of data per segment.
? Worked example: naming the layer # A switch port is in the wrong VLAN. Which layer is at fault? # VLAN membership is a data link setting. # Layer 2 # Layer 1 # Layer 4
? Worked example: naming the layer # Ping by IP works but the web connection is refused. Where do you look next? # Ping shows layer 3 works, so test the port and service. # Transport and application # Physical cabling # Data link addressing
! Advanced: data units # With a 1,500-byte MTU and 20-byte IPv4 and TCP headers, how many data bytes fit in one segment? # 1,500 − 20 − 20 = 1,460. # 1460
? Advanced: data units # What is the data unit at layer 3 called? # Layer 3 carries packets. # Packet # Frame # Segment`,
7: `
= Worked example: sequence and acknowledgement numbers
> The client sends SYN with sequence number 1000.
> The server replies with SYN-ACK, sequence 5000 and acknowledgement 1001.
> The client sends ACK with sequence 1001 and acknowledgement 5001.
> The client sends 100 bytes starting at 1001 and the server acknowledges 1101.
The acknowledgement number is the next byte expected. SYN and FIN each use one sequence number.
= Troubleshooting TCP connections
| What you capture|Likely cause
| SYN, then RST|Nothing is listening, or a device rejected it
| Repeated SYN with no reply|A filter or routing fault dropped the traffic or reply
| Handshake, then retransmissions|Packet loss or an MTU problem
$ ss -tan
$ netstat -ano
! Worked example: sequence and acknowledgement numbers # A segment has sequence number 2000 and 500 bytes, with all earlier data received. What acknowledgement follows? # The next byte expected is 2000 + 500. # 2500
! Worked example: sequence and acknowledgement numbers # A SYN has sequence number 7000. What acknowledgement is in the SYN-ACK? # The SYN uses one sequence number. # 7001
? Troubleshooting TCP connections # A capture shows repeated SYNs and no reply. What fits best? # A closed port usually answers with a reset, so silence suggests a drop. # Traffic is being dropped # The closed port is refusing # The handshake succeeded
? Troubleshooting TCP connections # Which flag does a host with a closed TCP port normally send back? # A reset rejects the attempt. # RST # FIN # PSH`,
8: `
= Worked example: PoE budget
A switch has a 370 W PoE budget. At 15.4 W per port it can supply at most 24 ports, because 370 ÷ 15.4 is just over 24.
= Troubleshooting links
| What you see|Likely cause
| notconnect|Cable, far-end power or wrong port
| disabled|The port is shut down
| err-disabled|A protection such as port security or BPDU Guard
| Late collisions or CRC errors|Duplex mismatch or bad cabling
For an err-disabled port, fix the cause, then enter shutdown followed by no shutdown.
$ show interfaces status
$ show interfaces fa0/1
$ show power inline
$ show cdp neighbors
! Worked example: PoE budget # A 120 W budget powers devices drawing 30 W each. How many can it supply? # 120 ÷ 30 = 4. # 4
? Troubleshooting links # A port shows err-disabled. What do you do? # The port will disable again unless the cause is fixed. # Fix the cause, then shut and re-enable it # Replace the switch # Change its IP address
? Troubleshooting links # One side is full duplex and the other half. Which sign is typical? # The half-duplex side records late collisions. # Late collisions # A dark link light # A duplicate IP warning
? Troubleshooting links # Which command lists directly connected Cisco neighbours? # CDP advertises between directly connected devices. # show cdp neighbors # show ip route # show vlan brief`,
9: `
= Worked example: how traceroute works
> A probe leaves with TTL 1. The first router lowers it to 0, drops it and returns ICMP Time Exceeded.
> A probe with TTL 2 reveals the second router.
> This repeats until the destination answers.
Windows tracert sends ICMP echo requests. Linux traceroute sends UDP by default, and the destination normally answers with Port Unreachable.
= Troubleshooting ARP and ping
| What you see|Likely meaning
| Incomplete or failed ARP entry|The local target did not answer
| Destination unreachable|No route, or access is blocked
| Request timed out|The request or reply was lost or filtered
| A MAC address that keeps changing|Duplicate address, failover or ARP spoofing
$ arp -a
$ ip neigh
$ show ip arp
? Worked example: how traceroute works # Which ICMP message lets traceroute identify each router? # A router dropping a packet at TTL 0 reports Time Exceeded. # Time Exceeded # Echo Request # Redirect
? Worked example: how traceroute works # One hop shows asterisks but later hops answer. What does it mean? # Traffic still passes that router. # It did not reply to the probes # The path is broken there # DNS has failed
? Troubleshooting ARP and ping # The gateway's ARP entry is incomplete. Where is the fault most likely? # ARP does not cross routers. # Between the host and the gateway # On a distant provider router # On the web server
? ARP # How is an ARP reply normally sent? # The target answers the requester directly. # As a unicast # As a broadcast # As a multicast`,
10: `
= Worked example: one router hop
PC-A at 192.168.1.10 sends to a server at 10.0.0.10 through router R1, without NAT.
| Field|PC to R1|R1 onwards
| Source IP|192.168.1.10|192.168.1.10
| Destination IP|10.0.0.10|10.0.0.10
| Source MAC|PC-A|R1 exit interface
| Destination MAC|R1 entry interface|Next hop or server
| TTL|64|63
= Troubleshooting the path
> Confirm the source's address, mask and gateway.
> Check ARP for the gateway.
> Follow the route on every router to the destination.
> Check the return route as carefully as the forward one.
> Check ACLs and NAT along the path.
$ show ip route 10.0.0.10
$ show ip arp
$ traceroute 10.0.0.10
? Worked example: one router hop # What does R1 do with the incoming Ethernet frame? # A frame only lasts for one link. # Replaces it with a new frame # Forwards it unchanged # Encrypts it
! Worked example: one router hop # A packet leaves with TTL 64 and crosses 5 routers. What TTL arrives? # Each router lowers it by one. # 59
? Troubleshooting the path # Requests reach a server but replies never return. What do you check first? # Each direction is routed separately. # The return route # The forward route again # The client's DNS cache
? Troubleshooting the path # A host cannot reach any remote network. What comes first? # Without a correct gateway it cannot leave its subnet. # Address, mask and gateway # BGP path attributes # The server certificate`,
11: `
= Worked example: choosing a route
A router holds 10.0.0.0/8 (static), 10.1.0.0/16 (RIP), 10.1.1.0/24 (OSPF) and a default route.
> 10.1.1.5 matches all four, and the /24 wins as the longest prefix.
> 10.1.2.5 uses the RIP /16, despite RIP's higher administrative distance.
> 10.9.9.9 uses the static /8.
> 172.16.1.1 matches only the default route.
Administrative distance only compares sources offering the same prefix.
= Troubleshooting routing
| What you see|Likely cause
| No entry for the destination|Missing route or routing neighbour
| Unexpected next hop|A longer prefix or a lower distance
| A route that comes and goes|A flapping link or neighbour
$ show ip route 10.1.1.5
$ show ip interface brief
$ show ip protocols
? Worked example: choosing a route # Which route does 172.16.1.1 use if the specific routes are all inside 10.0.0.0/8? # Only the default matches. # The default route # The static /8 # None of them
? Worked example: choosing a route # When does administrative distance choose between routes? # Different prefix lengths are separate entries. # Sources offer the same prefix # Prefix lengths differ # The TTL is low
! Worked example: choosing a route # Matching routes are /8, /16, /24 and a default. Which prefix length wins? Answer with a number. # The longest match wins. # 24
? Troubleshooting routing # A router has no matching route and no default. What happens to the packet? # It cannot be forwarded. # It is dropped # It is flooded everywhere # It uses the first interface`,
12: `
= Worked example: two-router static routing
R1 has LAN 192.168.1.0/24, R2 has LAN 192.168.2.0/24, and they share 10.0.0.0/30 as .1 and .2.
$ R1(config)# ip route 192.168.2.0 255.255.255.0 10.0.0.2
$ R2(config)# ip route 192.168.1.0 255.255.255.0 10.0.0.1
= Advanced: silent failure of a static route
A static route can stay installed while its next hop looks reachable, even when a link further along has failed. A floating backup is then not used. IP SLA with object tracking can remove the primary route when a probe fails.
? Worked example: two-router static routing # R2 has no route back to R1's LAN and no default. What happens to a ping from that LAN? # The request arrives but the reply cannot return. # It fails # It succeeds # R2 learns the route from the request
? Worked example: two-router static routing # Which next hop does R2 use for R1's LAN? # The next hop is R1's address on the shared link. # 10.0.0.1 # 10.0.0.2 # 192.168.1.0
? Default and floating routes # When does a floating static route enter the routing table? # Its higher distance keeps it out while the preferred route exists. # When the preferred route is gone # Alongside the primary always # Only after a reboot
? Advanced: silent failure of a static route # A link beyond the next hop fails. What can remove the static route? # Tracking tests the path, which a plain static route does not. # IP SLA with tracking # A higher TTL # A longer mask on the PC`,
13: `
= Worked example: hop count
R1 reaches R2 by one 10 Mb/s link, or through R3 over two 1 Gb/s links. RIP picks the direct link, because it counts hops and ignores bandwidth.
= Troubleshooting RIP
| What you see|Likely cause
| No RIP routes|Missing network statement or a passive interface
| Discontiguous subnets unreachable|Automatic summarisation is on
| Some routes missing|Version mismatch or more than 15 hops
$ show ip protocols
$ show ip route rip
$ debug ip rip
$ undebug all
? Worked example: hop count # RIP can use one slow direct link or two fast links. Which wins? # RIP ignores bandwidth. # The direct link # The two fast links # Whichever is faster
! Worked example: hop count # What is the largest hop count RIP can use? # A metric of 16 is unreachable. # 15
? Troubleshooting RIP # Which command shows RIP versions, networks and timers? # It summarises the running routing protocols. # show ip protocols # show vlan brief # show arp
? Troubleshooting RIP # Discontiguous subnets fail with RIPv2. Which command helps? # It stops classful summaries at network boundaries. # no auto-summary # version 1 # passive-interface default`,
14: `
= Worked example: feasible successor
Path R2 has reported distance 1000 and total 1500. R3 has 1200 and 2000. R4 has 1600 and 1800.
> R2 is the successor, so the feasible distance is 1500.
> R3 qualifies as feasible successor because 1200 is below 1500.
> R4 does not qualify because 1600 is not below 1500, although its total beats R3.
= Troubleshooting EIGRP
| What you see|Likely cause
| No neighbour|AS number, K-values, subnet, authentication or passive interface
| Missing routes|Network statement, filtering or summarisation
| Stuck in active|A query is not being answered
$ show ip eigrp neighbors
$ show ip eigrp topology
$ show ip route eigrp
? Worked example: feasible successor # The feasible distance is 1500. Which backup reported distance qualifies? # It must be below the feasible distance. # 1200 # 1600 # 1500
! Worked example: feasible successor # What is the default administrative distance of internal EIGRP? # Internal EIGRP uses 90. # 90
? Troubleshooting EIGRP # Two routers use different AS numbers. What happens? # Neighbours must share the AS number. # No neighbour forms # Half the routes are shared # The lower number is adopted
? Troubleshooting EIGRP # Where do you see successors and feasible successors? # The EIGRP topology table holds both. # Topology table # ARP table # MAC address table`,
15: `
= Worked example: path cost
Cost is reference bandwidth divided by interface bandwidth, with a minimum of 1. With the IOS default of 100 Mb/s, Fast Ethernet and Gigabit both cost 1.
> Set auto-cost reference-bandwidth 10000 on every router.
> Fast Ethernet then costs 100, Gigabit 10 and 10 Gigabit 1.
= Troubleshooting OSPF adjacencies
| What you see|Likely cause
| No neighbour|Subnet, area, timer, authentication or passive mismatch
| Stuck in INIT|Hellos are received in one direction only
| Stuck in ExStart or Exchange|MTU mismatch
| 2-WAY between two DROthers|Normal on a broadcast network
The clear ip ospf process command drops every adjacency, so avoid it on a live network.
$ show ip ospf neighbor
$ show ip ospf interface brief
$ show ip protocols
! Worked example: path cost # With a reference of 10000 Mb/s, what is the cost of a 100 Mb/s link? # 10000 ÷ 100 = 100. # 100
? Worked example: path cost # Why raise the reference bandwidth? # By default, links of 100 Mb/s and faster all cost 1. # To tell fast links apart # To add more hops # To shorten hello timers
? Troubleshooting OSPF adjacencies # Neighbours stay in INIT. What does that suggest? # A router hears hellos that do not list it. # Hellos work in one direction only # The databases are synchronised # The MTUs differ
? Troubleshooting OSPF adjacencies # Two DROthers show 2-WAY. Is it a fault? # They form full adjacencies only with the DR and BDR. # No, it is normal # Yes, the area is wrong # Yes, hellos are failing`,
16: `
= Worked example: seed metrics
The five EIGRP values are bandwidth, delay, reliability, load and MTU. OSPF gives redistributed EIGRP routes metric 20 and type E2 by default.
$ router eigrp 100
$ redistribute ospf 1 metric 10000 100 255 1 1500
$ router ospf 1
$ redistribute eigrp 100 subnets
= Troubleshooting redistribution
| What you see|Likely cause
| No external routes in EIGRP|No seed metric
| Subnets missing in OSPF on older IOS|The subnets keyword is missing
| Loops or poor paths|Two-way redistribution at two points without tags or filters
$ show ip protocols
$ show route-map
$ show ip ospf database external
? Worked example: seed metrics # OSPF routes enter EIGRP with no metric or default metric set. What happens? # EIGRP treats the seed metric as unreachable. # They are not advertised # They get metric 1 # They become internal routes
! Worked example: seed metrics # What metric does OSPF give redistributed EIGRP routes by default? # The default is 20. # 20
! Worked example: seed metrics # How many values follow the metric keyword when redistributing into EIGRP? # Bandwidth, delay, reliability, load and MTU. # 5
? Worked example: seed metrics # On older IOS, what does the subnets keyword do? # Without it only classful networks are redistributed. # Includes subnetted networks # Creates VLANs # Sets the metric to 20
? Troubleshooting redistribution # Which command lists the external LSAs in OSPF? # External routes are carried in type 5 LSAs. # show ip ospf database external # show ip eigrp neighbors # show vlan brief`,
17: `
= Worked example: SSH-only access
Many switches have vty lines 0 to 15, so secure all of them.
$ hostname R1
$ ip domain-name lab.local
$ username admin privilege 15 secret <strong-password>
$ crypto key generate rsa modulus 2048
$ ip ssh version 2
$ line vty 0 4
$ login local
$ transport input ssh
= Troubleshooting SSH
| What you see|Likely cause
| Connection refused|SSH is off or the line excludes it
| Timeout|No route, or an ACL is blocking
| Login fails|Wrong credentials, or login local is missing
| Key generation fails|Hostname or domain name not set
$ show ip ssh
$ show ssh
$ show running-config | section line vty
? Worked example: SSH-only access # What must be set before generating an RSA key on a router? # The key name is built from them. # Hostname and domain name # An OSPF process # A VLAN
? Worked example: SSH-only access # Which command stops Telnet on the vty lines? # Only SSH is then accepted. # transport input ssh # login local # ip ssh version 2
? Worked example: SSH-only access # What does login local do on the vty lines? # It checks the device's own user list. # Uses local usernames # Allows access without a password # Limits access to the console
? Troubleshooting SSH # SSH is refused and show ip ssh reports it disabled. What is often missing? # RSA keys are required for the SSH server. # RSA keys # A VLAN name # A routing protocol`,
18: `
= Worked example: pool and relay
On a router that is the DHCP server:
$ ip dhcp excluded-address 192.168.10.1 192.168.10.20
$ ip dhcp pool LAN10
$ network 192.168.10.0 255.255.255.0
$ default-router 192.168.10.1
$ dns-server 192.168.1.5
If the server is on another subnet, relay from the client-facing interface instead:
$ interface g0/0
$ ip helper-address 192.168.1.5
= Troubleshooting DHCP
| What you see|Likely cause
| Client has a 169.254 address|No offer reached it
| A remote VLAN gets nothing|Missing helper address
| New clients fail while old ones work|The pool is exhausted
| No offers after enabling snooping|The server-facing port is untrusted
$ show ip dhcp binding
$ show ip dhcp pool
$ show ip dhcp conflict
? Worked example: pool and relay # Why is a helper address needed for a server on another subnet? # The relay turns the client broadcast into a unicast. # Routers do not forward broadcasts # DHCP uses TCP # Clients lack MAC addresses
! Worked example: pool and relay # A /24 pool excludes .1 to .20. How many host addresses remain? # 254 − 20 = 234. # 234
? Troubleshooting DHCP # After enabling snooping no client gets an address. What is likely? # Snooping drops server replies on untrusted ports. # The server-facing port is untrusted # Client ports are trusted # STP is disabled
? Troubleshooting DHCP # What is the DHCP message order? # The four steps are known as DORA. # Discover, Offer, Request, Acknowledge # Discover, Request, Offer, Acknowledge # Offer, Discover, Request, Acknowledge`,
19: `
= Worked example: block Telnet, allow the rest
Entries are checked from the top and the first match wins. Try the same rules in the ACL tester on the Tools page.
$ access-list 101 deny tcp 192.168.1.0 0.0.0.255 host 10.0.0.5 eq 23
$ access-list 101 permit ip any any
$ interface g0/0
$ ip access-group 101 in
= Troubleshooting ACLs
| What you see|Likely cause
| Everything is blocked|There is no permit entry
| A permit never matches|A broader deny sits above it
| The filter has no effect|Wrong interface or direction
$ show access-lists
$ show ip interface g0/0
? Worked example: block Telnet, allow the rest # What happens to HTTP from 192.168.1.10 to 10.0.0.5? # It skips the Telnet deny and matches the permit. # It is permitted # The first line denies it # The implicit deny drops it
? Worked example: block Telnet, allow the rest # The permit line is removed. What happens to other inbound IP traffic? # Every list ends with an implicit deny. # It is all denied # Only Telnet is denied # It is all permitted
! Worked example: block Telnet, allow the rest # Which wildcard mask matches a /24? # The first three octets must match. # 0.0.0.255
? Troubleshooting ACLs # Which command shows the match counters? # It lists each entry with its hits. # show access-lists # show vlan brief # show ip ssh`,
20: `
= Worked example: learning and flooding
> The table is empty and PC-A sends to PC-B.
> The switch learns the MAC address of PC-A on the incoming port.
> PC-B is unknown, so the frame is flooded within the VLAN.
> PC-B replies, and the switch forwards the reply only to PC-A.
= Troubleshooting MAC learning
| What you see|Likely cause
| One MAC moving between ports|A layer 2 loop or duplicated MAC
| Unicast seen on many ports|Unknown destination or a full table
| An expected MAC is missing|Silent host, aged entry or wrong VLAN
$ show mac address-table dynamic
$ show interfaces status
? Worked example: learning and flooding # After PC-B replies, where do later frames for PC-B go? # Its port is now in the MAC table. # Only to PC-B's port # To every port # To the router first
? Worked example: learning and flooding # What happens to an unknown unicast? # It goes out the other ports in that VLAN. # It is flooded in the VLAN # It is dropped # It goes only to the router
! Worked example: learning and flooding # What is the default MAC aging time on Cisco switches, in seconds? # Entries age out after 300 seconds of silence. # 300
? Troubleshooting MAC learning # A MAC address keeps moving between two ports. What do you suspect? # A loop delivers the same source on different ports. # A layer 2 loop # A wrong subnet mask # A DNS fault`,
21: `
= Worked example: VLANs and a trunk
Some switches need switchport trunk encapsulation dot1q before trunk mode.
$ vlan 10
$ name SALES
$ interface fa0/1
$ switchport mode access
$ switchport access vlan 10
$ interface g0/1
$ switchport mode trunk
$ switchport trunk allowed vlan 10,20
= Troubleshooting VLANs and STP
| What you see|Likely cause
| One VLAN fails across switches|VLAN missing or not allowed on the trunk
| Native VLAN mismatch message|The trunk ends differ
| A port waits about 30 seconds|Classic STP listening and learning
| Other VLANs stopped after adding one|The add keyword was left out
$ show vlan brief
$ show interfaces trunk
$ show spanning-tree
? Troubleshooting VLANs and STP # A trunk allows VLANs 10 and 20. Which command adds 30 and keeps them? # Without add, the list is replaced. # switchport trunk allowed vlan add 30 # switchport trunk allowed vlan 30 # switchport access vlan 30
? Troubleshooting VLANs and STP # VLAN 10 PCs on two switches cannot communicate. What do you check first? # Their frames must cross the trunk. # That the trunk allows VLAN 10 # The DNS server # The OSPF cost
! Worked example: VLANs and a trunk # How many bytes does an 802.1Q tag add to a frame? # The tag is 4 bytes long. # 4
? Worked example: VLANs and a trunk # What lets hosts in VLAN 10 reach hosts in VLAN 20? # VLANs are separate broadcast domains. # A layer 3 device # A second trunk # A crossover cable`,
22: `
= Worked example: LACP bundle
Use active or passive on the other switch.
$ interface range g0/1 - 2
$ channel-group 1 mode active
$ interface port-channel 1
$ switchport mode trunk
= Troubleshooting EtherChannel
| What you see|Likely cause
| Members not bundled|Incompatible modes, such as passive on both ends
| A member is suspended|Speed, duplex or VLAN settings differ
| Most traffic on one link|Few flows, or they hash to the same link
$ show etherchannel summary
$ show interfaces port-channel 1
$ show etherchannel load-balance
? Worked example: LACP bundle # Which LACP mode starts negotiation? # Passive only responds. # active # passive # on
! Worked example: LACP bundle # How many links can be active in one Cisco LACP bundle, typically? # Up to eight links forward at once. # 8
? Troubleshooting EtherChannel # What does flag P mean in the summary output? # P marks a port in the port channel. # Bundled in the channel # The port is passive # The port supplies power
? Troubleshooting EtherChannel # One member is suspended. What do you compare? # Members need matching settings. # The member interface settings # The PC addresses # The DNS records
? Troubleshooting EtherChannel # Why does STP leave all links of a working bundle forwarding? # STP runs on the logical port channel. # It sees one logical link # STP is disabled # The links use different subnets`,
23: `
= Worked example: sticky port security
Save the configuration to keep sticky addresses after a reload.
$ interface fa0/1
$ switchport mode access
$ switchport port-security
$ switchport port-security maximum 2
$ switchport port-security violation restrict
$ switchport port-security mac-address sticky
= Troubleshooting port security
| What you see|Likely cause
| Command rejected|The port is in a dynamic mode
| Port err-disabled|A violation occurred in shutdown mode
| Replacement PC blocked|The old secure address is still stored
$ show port-security interface fa0/1
$ show port-security address
$ clear port-security sticky
? Worked example: sticky port security # Sticky addresses vanish after a reload. What was missed? # They sit in the running configuration until saved. # Saving the configuration # Enabling a trunk # Setting a native VLAN
? Troubleshooting port security # The port security command is rejected on a dynamic port. What fixes it? # It needs a static access or trunk port. # Set switchport mode access # Change the speed # Enable STP
? Troubleshooting port security # Which command shows one port's violation count? # It lists status, mode and counters. # show port-security interface fa0/1 # show vlan brief # show ip route
? Troubleshooting port security # In protect mode, what happens to frames from an unknown source? # Protect drops them silently. # Dropped without a log # Dropped and logged # The port shuts down`,
24: `
= Worked example: resolving www.example.com
> The host checks its cache and hosts file, then asks its resolver.
> On a cache miss the resolver asks a root server, which refers it to the com servers.
> A com server refers it to the servers for example.com.
> The authoritative server answers, and the resolver caches the record for its TTL.
= Troubleshooting DNS
| What you see|Likely cause
| NXDOMAIN|The name does not exist
| SERVFAIL|The resolver could not complete the query, for example DNSSEC failed
| Timeout|Resolver unreachable or port 53 blocked
| Old address returned|A cached record has not expired
$ nslookup example.com
$ dig example.com
$ ipconfig /flushdns
? Worked example: resolving www.example.com # Which server holds a zone's records and answers for it? # It is the source of the zone data. # The authoritative server # A root server # The DHCP server
! Worked example: resolving www.example.com # Which record type makes one name an alias of another? # It points a name at another name. # CNAME
? Troubleshooting DNS # What does NXDOMAIN tell you? # The queried name was not found. # The name does not exist # The server timed out # The reply is encrypted
? Troubleshooting DNS # A record was changed but some users reach the old address. Why? # Resolvers keep answers until they expire. # Caches still hold the old record # The MAC table is full # TCP is blocked`,
25: `
= Worked example: PAT on the outside interface
Inside hosts share the address of g0/1 and are told apart by port numbers.
$ access-list 1 permit 192.168.1.0 0.0.0.255
$ interface g0/0
$ ip nat inside
$ interface g0/1
$ ip nat outside
$ ip nat inside source list 1 interface g0/1 overload
= Troubleshooting NAT
| What you see|Likely cause
| No translations|Inside and outside roles wrong, or the ACL does not match
| Only some hosts get out|The ACL omits their subnet
| Translation exists but no reply|A routing or filtering fault further on
$ show ip nat translations
$ show ip nat statistics
$ clear ip nat translation *
? Worked example: PAT on the outside interface # What is access list 1 used for here? # It selects which inside sources are translated. # Choosing addresses to translate # Blocking the internet # Leasing addresses
? Worked example: PAT on the outside interface # What tells two hosts apart behind one public address? # PAT tracks ports. # Port numbers # MAC addresses # TTL values
? Troubleshooting NAT # Which command shows the current mappings? # It lists the address and port pairs. # show ip nat translations # show ip route # show mac address-table
? Troubleshooting NAT # No translations appear at all. What do you check first? # Traffic must enter an inside interface and leave an outside one. # Inside and outside interface roles # The STP root # DNSSEC keys`,
26: `
= Worked example: choosing channels
In 2.4 GHz, channels 1, 6 and 11 are the usual non-overlapping 20 MHz set, so give neighbouring access points different ones. The 5 GHz band offers more channels.
= Troubleshooting Wi-Fi
| What you see|Likely cause
| Join fails|Wrong passphrase or security mode mismatch
| Joined with a 169.254 address|DHCP or the SSID to VLAN mapping
| Strong signal but slow|Channel congestion or interference
| Drops while moving|A coverage gap
$ netsh wlan show interfaces
$ netsh wlan show networks mode=bssid
$ iw dev wlan0 link
? Worked example: choosing channels # Which 2.4 GHz channels are the usual non-overlapping set? # They are spaced far enough apart. # 1, 6 and 11 # 1, 2 and 3 # 5, 6 and 7
? Troubleshooting Wi-Fi # Clients join but get 169.254 addresses. What do you check? # The radio link works but addressing failed. # DHCP and the VLAN mapping # The antenna colour # The SSID spelling
? Troubleshooting Wi-Fi # Signal is strong but a crowded office is slow. What is likely? # Devices on a channel share airtime. # Channel congestion # A coverage gap # A wrong passphrase
? Troubleshooting Wi-Fi # Which Windows command shows the current signal and channel? # It reports the connected wireless interface. # netsh wlan show interfaces # ipconfig /flushdns # arp -a`,
27: `
= Worked example: PPP with CHAP
On the other router, create a username matching this router's hostname, with the same secret.
$ username R2 password <shared-secret>
$ interface s0/0/0
$ encapsulation ppp
$ ppp authentication chap
= Troubleshooting serial and PPP links
| Status and protocol|Likely cause
| Up, down|Encapsulation, authentication or clocking problem
| Down, down|Cable or far end
| Administratively down|The interface is shut down
$ show interfaces s0/0/0
$ show controllers s0/0/0
$ debug ppp authentication
? Troubleshooting serial and PPP links # A serial interface is up but its protocol is down. What is a likely cause? # The physical signal is present. # Encapsulation mismatch # A missing cable # The shutdown command
? Worked example: PPP with CHAP # What must match on both routers for CHAP? # Both sides calculate the hash from it. # The shared secret # The hostname # The interface number
? Troubleshooting serial and PPP links # Which command shows whether a serial cable end is DTE or DCE? # Controller output reports the cable type. # show controllers # show ip route # show vlan brief
! Worked example: PPP with CHAP # CHAP uses a handshake of how many steps? Answer with a number. # Challenge, response, then success or failure. # 3`,
28: `
= Worked example: reading an HTTPS request
> DNS returns the server address.
> TCP completes its handshake on port 443.
> TLS checks the certificate and agrees keys.
> HTTP travels inside TLS and the server replies with a status code.
| Status|Meaning
| 200|Success
| 301|Moved permanently
| 403|Refused
| 503|Temporarily unavailable
= Advanced: timing a request
The connect time covers name lookup and TCP; appconnect adds TLS. A long wait after that points to the server.
$ curl -v https://example.com
$ curl -s -o /dev/null -w "%{time_connect} %{time_appconnect} %{time_starttransfer}" https://example.com
! Worked example: reading an HTTPS request # Which status code means moved permanently? # 301 is the permanent redirect. # 301
? Worked example: reading an HTTPS request # What follows the TCP handshake in HTTPS? # Keys are agreed before HTTP is sent. # The TLS handshake # The HTTP reply # A second DNS lookup
? Advanced: timing a request # Connection and TLS are fast but the first byte takes seconds. Where is the delay most likely? # The handshakes already finished. # The server application # ARP # The TCP handshake
? Worked example: reading an HTTPS request # What does status 503 mean? # The server cannot handle the request for now. # Temporarily unavailable # Moved permanently # Refused for this user`,
29: `
= Worked example: GRE tunnel checklist
> Confirm the two outer addresses can reach each other.
> Mirror the tunnel source and destination on the two routers.
> Put both tunnel interfaces in one subnet.
> Route the remote LAN through the tunnel.
Basic GRE over IPv4 adds 24 bytes.
= Troubleshooting VPNs
| What you see|Likely cause
| Tunnel down|No route to the destination
| Recursive routing message|The destination is learned through the tunnel
| Large transfers stall|MTU or MSS too large
| IPsec never negotiates|Policy or key mismatch, or UDP 500 blocked
$ show interfaces tunnel 0
$ show crypto isakmp sa
$ show crypto ipsec sa
! Worked example: GRE tunnel checklist # On a 1500-byte path with 24 bytes of GRE overhead, what is the tunnel MTU? # 1500 − 24 = 1476. # 1476
? Troubleshooting VPNs # Small pings cross the tunnel but large downloads stall. What do you suspect? # Encapsulation reduces the usable packet size. # An MTU or MSS problem # A wrong hostname # A VLAN mismatch
? Troubleshooting VPNs # Which command shows encrypted and decrypted packet counts? # IPsec security associations hold the counters. # show crypto ipsec sa # show vlan brief # show ip ospf neighbor
? Troubleshooting VPNs # A tunnel flaps with a recursive routing message. What is wrong? # The endpoint appears reachable through its own tunnel. # The destination is routed through the tunnel # The key is too short # The MTU is too small`,
30: `
= Worked example: three-zone policy
A stateful firewall permits the replies of connections it has allowed.
| From|To|Policy
| Internet|DMZ web server|Allow TCP 443 only
| Internet|Inside|Deny new connections
| Inside|Internet|Allow approved services
| DMZ|Inside|Allow only the required port
= Troubleshooting access control
| What you see|Likely cause
| Valid users rejected|Server unreachable or shared secret differs
| Administrators locked out|No local fallback
| Unwanted traffic allowed|An earlier rule is too broad
$ test aaa group radius <user> <password> legacy
$ show aaa servers
$ debug aaa authentication
? Worked example: three-zone policy # A DMZ web server is compromised. What limits the damage? # It can reach only what it needs inside. # A narrow DMZ to inside rule # A faster switch # A longer SSID
? Worked example: three-zone policy # Why are no extra rules needed for replies on a stateful firewall? # It records each allowed connection. # It tracks connection state # It allows all inbound traffic # Replies bypass it
? Troubleshooting access control # What keeps administrators from being locked out when RADIUS is down? # The next method is used when the server does not respond. # Local as a fallback method # A longer password # Enabling Telnet
? Troubleshooting access control # Which part of AAA records what a user did? # Accounting keeps the records. # Accounting # Authentication # Authorization`,
31: `
= Worked example: reading a syslog message
The message shows facility LINK, severity 3 (error) and mnemonic UPDOWN.
$ %LINK-3-UPDOWN: Interface GigabitEthernet0/1, changed state to down
$ service timestamps log datetime msec
$ ntp server 192.168.1.5
$ logging host 192.168.1.5
= Troubleshooting monitoring
| What you see|Likely cause
| No logs at the server|Wrong address or level, or UDP 514 blocked
| SNMP polls time out|Credentials, access list or UDP 161 blocked
| Timestamps disagree|Clocks are not synchronised
$ show logging
$ show ntp status
! Worked example: reading a syslog message # In %LINK-3-UPDOWN, what is the severity number? # The digit between the hyphens is the severity. # 3
? Troubleshooting monitoring # Logs from several routers appear out of order. What do you configure? # Correlation needs a common clock. # NTP # A longer hostname # STP
? Troubleshooting monitoring # The logging level is warnings (4). Which message is sent? # Severities from 0 up to the chosen level are sent. # An error, severity 3 # A notification, severity 5 # Information, severity 6
! Troubleshooting monitoring # Which UDP port does syslog use by default? # Syslog uses UDP 514. # 514`,
32: `
= Worked example: reading a handshake
Capture only traffic you are authorised to inspect.
| Packet|Flags|Meaning
| 1|SYN|Client asks to connect
| 2|SYN, ACK|Server accepts
| 3|ACK|Connection established
$ tcp.analysis.retransmission
$ dns.flags.rcode != 0
= Troubleshooting captures
| What you see|Likely cause
| Only your traffic and broadcasts|A switch port without mirroring
| Bad checksums on your own packets|Network card offloading
| Expected packets missing|Wrong interface or capture point
? Worked example: reading a handshake # Which display filter finds retransmissions? # Wireshark marks them in TCP analysis. # tcp.analysis.retransmission # tcp.port == 80 # arp.opcode == 1
! Worked example: reading a handshake # Which dns.flags.rcode value means the name does not exist? # Response code 3 is a name error. # 3
? Troubleshooting captures # A capture shows only your traffic and broadcasts. Why? # A switch sends unicast only toward its destination. # Other unicast never reaches your port # Wireshark is encrypted # The others use IPv6
? Troubleshooting captures # Your outgoing packets show bad checksums but connections work. What is likely? # The card fills checksums in after the capture point. # Checksum offloading # A failing cable # A routing loop`,
33: `
= Worked example: subnetting a /48
In 2001:db8:abcd::/48 the fourth group is a 16-bit subnet ID.
> VLAN 10 can use 2001:db8:abcd:10::/64.
> VLAN 20 can use 2001:db8:abcd:20::/64.
> Writing the VLAN number into the group keeps the plan readable.
= Troubleshooting IPv6
| What you see|Likely cause
| No global address|No router advertisement or DHCPv6 reply
| Neighbours answer but remote hosts do not|Missing route
| Large packets vanish|Packet Too Big messages are blocked
$ show ipv6 interface brief
$ show ipv6 route
$ show ipv6 neighbors
? Troubleshooting IPv6 # A Cisco router has IPv6 addresses but sends no advertisements. What is missing? # IPv6 routing must be enabled. # ipv6 unicast-routing # ip routing # spanning-tree
! Worked example: subnetting a /48 # How many /64 subnets fit in a /56? # Eight subnet bits give 256. # 256
? Troubleshooting IPv6 # Why must Packet Too Big not be blocked? # IPv6 routers do not fragment. # Path MTU discovery needs it # It carries DNS # It elects the root bridge
? Troubleshooting IPv6 # Which messages take over ARP's job in IPv6? # Neighbor Discovery uses ICMPv6. # Neighbor Solicitation and Advertisement # DHCPv6 Request and Reply # Router ID election`,
34: `
= Worked example: eBGP between two networks
The network statement needs a matching route in the routing table.
$ router bgp 65001
$ neighbor 203.0.113.2 remote-as 65002
$ network 198.51.100.0 mask 255.255.255.0
= Troubleshooting BGP
| What you see|Likely cause
| Idle or Active|No route to the peer, wrong AS or address, or TCP 179 blocked
| Prefix not advertised|No exact matching route
| Route received but unused|Next hop unreachable
$ show ip bgp summary
$ show ip bgp
$ show ip bgp neighbors
? Troubleshooting BGP # A network statement exists but the prefix is not advertised. Why? # BGP needs that exact prefix in the routing table. # No matching route exists # The router ID is too long # OSPF is enabled
? Troubleshooting BGP # What does the Active state suggest? # The router is still trying to open the session. # The session is not established # Routes are flowing # The peer is preferred
! Worked example: eBGP between two networks # What is the default administrative distance of eBGP? # External BGP uses 20. # 20
? Troubleshooting BGP # A received route has an unreachable next hop. What happens? # Only paths with a reachable next hop are usable. # It is not selected as best # It is installed anyway # It is flooded`,
35: `
= Worked example: HSRP pair
Hosts use the virtual address 192.168.1.1 as their gateway. The second router keeps the default priority.
$ interface g0/0
$ ip address 192.168.1.2 255.255.255.0
$ standby 1 ip 192.168.1.1
$ standby 1 priority 110
$ standby 1 preempt
= Troubleshooting redundancy and QoS
| What you see|Likely cause
| Both routers active|Hellos do not reach each other
| Higher priority router stays standby|Preempt is missing
| Voice breaks up under load|No priority queue
$ show standby brief
$ show policy-map interface
? Troubleshooting redundancy and QoS # A priority 110 router returns but stays standby. What is missing? # Without it the active router keeps the role. # standby preempt # A second virtual address # Spanning tree
? Troubleshooting redundancy and QoS # Both HSRP routers report active. What do you suspect? # Each thinks its peer is gone. # Hellos are not getting through # The priority is too high # DNS has failed
? Worked example: HSRP pair # Which address do hosts set as their gateway? # It moves between the routers. # The virtual address # The first router's address # The second router's address
! QoS # What is the decimal DSCP value for Expedited Forwarding? # EF is DSCP 46. # 46`,
36: `
= Worked example: VPC subnet plan
A 10.0.0.0/16 VPC has public 10.0.1.0/24, application 10.0.11.0/24 and database 10.0.21.0/24 subnets. Only the public subnet routes to an internet gateway. AWS reserves five addresses in each subnet.
= Troubleshooting cloud and container networks
| What you see|Likely cause
| Instance unreachable from the internet|Public address, route or security group
| Private instance cannot get updates|No NAT gateway route
| Container port unreachable|The port is not published
$ docker network inspect bridge
$ docker run -d -p 8080:80 nginx
! Worked example: VPC subnet plan # How many addresses can you use in an AWS /24 subnet? # 256 − 5 = 251. # 251
? Worked example: VPC subnet plan # What makes a subnet public? # Traffic needs a path to the internet. # A route to an internet gateway # Its name # A larger mask
? Troubleshooting cloud and container networks # A container serves port 80 but is unreachable on host port 8080. What is missing? # Publishing maps a host port to the container. # The -p 8080:80 option # A VLAN # A DNS zone
? Troubleshooting cloud and container networks # A private instance needs outbound updates but no inbound access. What do you use? # It allows only connections started from inside. # A NAT gateway # A public address # VPC peering`,
37: `
= Worked example: reading an API response
On Cisco IOS XE, RESTCONF needs the restconf and ip http secure-server commands.
| Status|Meaning
| 200|Success
| 201|Created
| 401|Authentication missing or invalid
| 404|Not found
$ curl -u <user> -H "Accept: application/yang-data+json" https://192.168.1.1/restconf/data/ietf-interfaces:interfaces
= Troubleshooting automation
| What you see|Likely cause
| Timeout|Reachability or an access list
| Authentication error|Credentials or privilege level
| Certificate error|Untrusted or mismatched certificate
! Worked example: reading an API response # Which status code means a resource was created? # 201 reports creation. # 201
? Worked example: reading an API response # Which data format does the example request? # The Accept header asks for it. # JSON # CSV # PDF
? Troubleshooting automation # What do you do before changing 100 devices? # A small test limits damage. # Test on one device first # Disable logging # Skip the backup
? Troubleshooting automation # A script reports a certificate error. What is the right response? # Turning checks off hides interception. # Fix or trust the correct certificate # Disable verification for good # Switch to Telnet`,
38: `
= Worked example: reading scan results
Scan only systems you own or have written permission to test.
| State|Meaning
| open|A service accepted the probe
| closed|The host replied but nothing is listening
| filtered|A block or silence, so Nmap cannot tell
$ nmap -sn 192.168.56.0/24
$ sudo nmap -sS -p 22,80,443 192.168.56.10
$ nmap -sV -p 22 192.168.56.10
= Troubleshooting scans
| What you see|Likely cause
| All ports filtered|A firewall or the wrong target
| A live host seems down|Discovery probes are blocked
| SYN scan will not run|Administrator rights are missing
? Worked example: reading scan results # A SYN probe gets a reset. How is the port reported? # The host answered but nothing listens. # closed # open # filtered
? Worked example: reading scan results # Which option identifies service versions? # It probes open ports for details. # -sV # -sn # -p
? Troubleshooting scans # A host you know is up appears down. Why? # Some hosts ignore discovery probes. # The probes are blocked # The scanner is too new # DNSSEC is enabled
! Worked example: reading scan results # How many usable host addresses does the scanned /24 hold? # 256 − 2 = 254. # 254`,
39: `
= Worked example: hardening an access port
$ interface fa0/1
$ switchport mode access
$ switchport nonegotiate
$ switchport port-security
$ spanning-tree portfast
$ spanning-tree bpduguard enable
= Troubleshooting defences
| What you see|Likely cause
| No addresses after enabling snooping|Uplink is not trusted
| Static host blocked by DAI|No binding or ARP ACL
| Port err-disabled|BPDU Guard or a violation
$ show ip dhcp snooping binding
$ show ip arp inspection
? Worked example: hardening an access port # What does switchport nonegotiate stop? # It stops the port sending DTP messages. # DTP negotiation # ARP replies # DHCP offers
? Worked example: hardening an access port # How should unused switch ports be left? # It removes an easy way in. # Shut down in an unused VLAN # Set as trunks # Active in VLAN 1
? Troubleshooting defences # A static-address server is blocked after DAI is enabled. Why? # DAI needs a binding or an ARP ACL. # It has no snooping binding # Its MTU is wrong # STP is off
? Troubleshooting defences # Which command lists learned DHCP bindings? # It shows address, MAC, VLAN and port. # show ip dhcp snooping binding # show vlan brief # show ip route`,
40: `
= Worked example: hashing evidence
Record the hash at acquisition, work on a copy and record times in UTC. The first command is for Linux, the second for PowerShell.
$ sha256sum case.pcap
$ Get-FileHash case.pcap -Algorithm SHA256
= Troubleshooting an investigation
| What you see|Likely cause
| Hash mismatch|The file changed or the copy is corrupt
| Events out of order|Clock drift or time zones
| One address on several devices|DHCP reassignment
? Worked example: hashing evidence # What should you analyse? # The original stays untouched. # A verified copy # The only original # A screenshot
! Worked example: hashing evidence # How many hexadecimal characters is a SHA-256 digest? # 256 bits at 4 bits per character. # 64
? Troubleshooting an investigation # A copy's hash does not match the record. What do you do? # Integrity cannot be assumed. # Stop and document it # Overwrite the recorded hash # Ignore it
? Troubleshooting an investigation # Two logs differ by exactly five hours. What do you check first? # A fixed whole-hour offset suggests time zones. # Time zone settings # Cable length # VLAN IDs`,
41: `
= Worked example: addressing a small office
| Group|Hosts|Subnet
| Users|100|192.168.10.0/25
| Voice|50|192.168.10.128/26
| Servers|20|192.168.10.192/27
| Management|10|192.168.10.224/28
= Troubleshooting method
> Define the problem and its scope.
> Gather facts.
> Form one theory and test it with one change.
> Verify the result and document it.
! Worked example: addressing a small office # Which prefix length does the 100-user group need? Answer without the slash. # A /25 holds 126 hosts. # 25
! Worked example: addressing a small office # What is the first unused address after the management subnet? # The /28 at .224 ends at .239. # 192.168.10.240
? Troubleshooting method # A fix works. What remains? # Others need to know what changed. # Verify and document it # Make more changes # Delete the logs
? Troubleshooting method # One user cannot reach a server that others can. Where do you start? # The scope points at that user's path. # That user's host and access port # The core routing protocol # The server's disks`,
};

/** Adds troubleshooting, worked examples and questions ahead of each Summary. */
export function addDepth(lessons: Record<number, Lesson>) {
  for (const [id, src] of Object.entries(depth)) {
    const lesson = lessons[+id], extra = parse(src), at = lesson.sections.findIndex(s => s.h === 'Summary' || s.h === 'References');
    lesson.sections.splice(at < 0 ? lesson.sections.length : at, 0, ...extra.sections);
    lesson.quiz.push(...extra.quiz);
  }
}
