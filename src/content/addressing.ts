export const m03 = `
= Objectives
- Convert between binary, decimal and hex, and classify IPv4 and IPv6 addresses.
- Configure both on a router. In security work this is how you read logs and spot spoofed or unexpected sources.
= Prerequisites
Modules 01 and 02.
= Start here
An IP address says where a device is. It has a network part, shared by neighbours, and a host part, unique among them. A prefix such as /24 marks the split.
= Binary and hex
IPv4 is 32 bits in four octets. Bit values are 128, 64, 32, 16, 8, 4, 2, 1; add those set to 1. So 11000000 = 192. One hex digit is four bits, so 192 is C0.
= Classes and casting
Classes are historical; modern networks are classless (CIDR).
| Class|First octet|Old use
| A|1–126|/8
| B|128–191|/16
| C|192–223|/24
| D|224–239|Multicast
| E|240–255|Reserved
Unicast goes to one host, multicast to a group, broadcast to all on the subnet. The first address of a subnet is the network and the last is the broadcast (except /31 and /32).
= Special ranges
| Range|Meaning
| 10/8, 172.16/12, 192.168/16|Private, not routed on the internet
| 127/8|Loopback
| 169.254/16|Link-local (APIPA), used when no DHCP server answers
| 100.64/10|Carrier-grade NAT
| 192.0.2/24, 198.51.100/24, 203.0.113/24|Documentation
| 0.0.0.0 and 255.255.255.255|Unspecified and limited broadcast
= IPv6
IPv6 was introduced because IPv4 addresses ran short. It has 128 bits in eight hex groups. To shorten: drop leading zeros, and replace the longest run of two or more zero groups with :: once.
| Type|Prefix
| Global unicast|2000::/3
| Link-local, one link only|fe80::/10
| Unique local, private|fc00::/7 (fd00::/8 in practice)
| Multicast (ff02::1 all nodes, ff02::2 all routers)|ff00::/8
| Loopback|::1/128
Anycast uses a unicast address placed on several devices. There is no broadcast.
= IPv6 addressing on hosts
Neighbor Discovery replaces ARP and carries router advertisements. With SLAAC a host combines an advertised prefix with its own interface ID, then checks for duplicates. DHCPv6 can give extra settings only (stateless) or addresses too (stateful). EUI-64 builds an ID from a MAC by inserting fffe in the middle and flipping the seventh bit: 00:1A:2B:3C:4D:5E gives 021a:2bff:fe3c:4d5e. Many systems use random IDs for privacy.
= Moving from IPv4
Dual stack runs both. Tunnels carry IPv6 across IPv4. NAT64 with DNS64 lets IPv6-only clients reach IPv4 services. Filter IPv6 as carefully as IPv4: it is often enabled without anyone watching it.
= Commands
| Mode|Command
| R1(config)#|ipv6 unicast-routing
| R1(config)#|interface g0/0
| R1(config-if)#|ip address 192.168.1.1 255.255.255.0
| R1(config-if)#|ipv6 address 2001:db8:1::1/64
| R1(config-if)#|ipv6 address fe80::1 link-local
| R1(config-if)#|no shutdown
| R1#|show ipv6 interface brief
= Packet Tracer lab
- Connect a 2911 router (G0/0) and two PCs to a 2960 switch.
- Configure R1 with the commands above.
- PCs: 192.168.1.10 and .11 /24, gateway 192.168.1.1; 2001:db8:1::10 and ::11 /64, gateway fe80::1.
- Ping each neighbour and the router over both protocols.
= Summary
- Prefix length separates network from host.
- Know the private and link-local ranges on sight.
- IPv6 hosts hold a link-local address as well as any global one.
C Is 172.32.0.1 private? Write fe80::1 in full.
H Work out where 172.16/12 ends.
S No: the private block ends at 172.31.255.255. Full form: fe80:0000:0000:0000:0000:0000:0000:0001.
! Binary and hex # Decimal value of 11000000? # 128 + 64. # 192
! Binary and hex # Write decimal 10 as 8 bits. # 8 + 2. # 00001010
? Special ranges # Which address is private? # 172.16 to 172.31 is private. # 172.20.1.1 # 172.32.1.1 # 192.169.1.1
? Special ranges # A PC shows 169.254.10.5. Likely cause? # It assigned itself a link-local address. # No DHCP reply # DNS failure # Duplicate MAC
? IPv6 # Which address works on one link only? # Routers do not forward it. # Link-local # Global unicast # Unique local
? IPv6 addressing on hosts # What does EUI-64 insert into a MAC? # It goes between the two halves. # fffe # ffff # 0000`;
export const m04 = `
= Objectives
- Find the network, broadcast and host range for any IPv4 prefix by hand.
- Plan subnets. Subnet boundaries are where defenders filter and monitor.
= Prerequisites
Module 03: binary and IPv4 structure.
= Start here
Subnetting cuts one network into smaller ones by borrowing host bits. A mask has ones for network bits and zeros for host bits: /26 is 255.255.255.192.
Classful addressing fixed the split by class. Classless addressing (CIDR) allows any prefix.
= Sizes
Subnets created = 2^borrowed bits. Usable hosts = 2^host bits − 2.
| Prefix|Mask|Block|Hosts
| /24|255.255.255.0|256|254
| /25|255.255.255.128|128|126
| /26|255.255.255.192|64|62
| /27|255.255.255.224|32|30
| /28|255.255.255.240|16|14
| /29|255.255.255.248|8|6
| /30|255.255.255.252|4|2
/31 gives two addresses for point-to-point links (RFC 3021). /32 is a single host.
= Block size method
Example: 192.168.10.77/28.
> The interesting octet is the fourth, where the mask is 240.
> Block size is 256 − 240 = 16.
> Multiples of 16 are 0, 16, 32, 48, 64, 80. The network is 192.168.10.64.
> The broadcast is one below the next network: 192.168.10.79.
> Hosts run from .65 to .78, which is 14 addresses.
The same works in other octets: 172.16.45.14/20 has block 16 in the third octet, so the network is 172.16.32.0 and the broadcast 172.16.47.255.
= Enterprise planning
Give each VLAN its own subnet, leave room to grow, keep site ranges contiguous and record every allocation. Check your answers on the Subnet calculator page after solving by hand.
= Packet Tracer lab
- On a 2911, set G0/0 to 192.168.1.1 and G0/1 to 192.168.1.65, mask 255.255.255.192, then no shutdown.
- PC-A on G0/0: 192.168.1.10, gateway .1. PC-B on G0/1: 192.168.1.70, gateway .65. Use a switch for each side.
- Run show ip route, then ping PC-B from PC-A.
- Change PC-B’s gateway to .1 and explain why the ping now fails.
= Summary
- Block = 256 − mask octet.
- Network is a multiple of the block; broadcast is the next network minus one.
C Divide 192.168.5.0/24 into at least 6 equal subnets. Give the prefix and the third subnet’s host range.
H How many bits give at least 6 subnets?
S Borrow 3 bits: /27, eight subnets of 30 hosts. Third is 192.168.5.64/27, hosts .65 to .94, broadcast .95.
! Sizes # Usable hosts in a /27? # 32 − 2. # 30
! Block size method # Network address of 10.1.1.200/26? # Block 64: 192 to 255. # 10.1.1.192
! Block size method # Broadcast address of 172.16.5.9/30? # Block 4: 8 to 11. # 172.16.5.11
? Sizes # Smallest subnet for 50 hosts? # /26 holds 62. # /26 # /27 # /25
? Sizes # Mask for /29? # Five network bits in the last octet give 248. # 255.255.255.248 # 255.255.255.240 # 255.255.255.252
! Sizes # Subnets created by borrowing 3 bits? # 2^3. # 8`;
export const m05 = `
= Objectives
- Allocate unequal subnets, write wildcard masks and summarise routes.
- Read ACLs correctly: a wrong wildcard opens or blocks the wrong hosts.
= Prerequisites
Module 04.
= Start here
Fixed-length subnetting (FLSM) gives every segment the same size, wasting addresses. Variable-length (VLSM) sizes each to its need. It requires classless routing such as RIPv2, EIGRP or OSPF.
= VLSM allocation
Sort needs from largest to smallest, choose the smallest subnet that fits, and place each at the next free boundary. Example with 192.168.1.0/24:
| Need|Subnet|Range
| Sales, 100 hosts|192.168.1.0/25|.0–.127
| IT, 50|192.168.1.128/26|.128–.191
| HR, 25|192.168.1.192/27|.192–.223
| WAN link, 2|192.168.1.224/30|.224–.227
Addresses .228–.255 stay free.
= Wildcard masks
In a wildcard, 0 means the bit must match and 1 means ignore it. For a contiguous mask, subtract it from 255.255.255.255.
| Mask|Wildcard
| 255.255.255.0|0.0.0.255
| 255.255.255.224|0.0.0.31
| 255.255.255.255|0.0.0.0 (one host)
= Summarisation
192.168.0.0/24 to 192.168.3.0/24 share their first 22 bits, so advertise 192.168.0.0/22. Blocks must be contiguous and start on a boundary. Supernetting is aggregation into a prefix shorter than the old class. A summary that covers unused space can attract traffic for it.
= Longest prefix match
With routes 10.0.0.0/8, 10.1.0.0/16 and 10.1.1.0/24, a packet to 10.1.1.5 uses the /24, one to 10.1.2.5 uses the /16, and one to 10.9.9.9 uses the /8.
= Commands
| Purpose|Command
| ACL match|access-list 100 permit ip 192.168.1.192 0.0.0.31 any
| OSPF, inside router ospf 1|network 192.168.1.0 0.0.0.127 area 0
| Summary static|ip route 192.168.1.0 255.255.255.0 192.168.1.225
| Check|show ip route
= Packet Tracer lab
- R1 (2911): G0/0 192.168.1.1/25, G0/1 192.168.1.129/26, G0/2 192.168.1.225/30.
- R2 G0/2: 192.168.1.226/30. Join the routers with a crossover cable and enable every interface.
- Add a PC on R1 G0/0: 192.168.1.10/25, gateway .1.
- On R2 add the summary static route, then ping the PC and check show ip route.
= Summary
- Largest need first.
- Wildcard is the inverse of a contiguous mask.
- The longest matching prefix wins.
C Allocate 10.10.0.0/24 for 60, 28, 12 and 2 hosts.
H Find each prefix before placing anything.
S 10.10.0.0/26, 10.10.0.64/27, 10.10.0.96/28 and 10.10.0.112/30.
! Wildcard masks # Wildcard for 255.255.255.224? # 255 − 224 = 31. # 0.0.0.31
? VLSM allocation # Which need do you allocate first? # This avoids fragmented space. # The largest # The smallest # The WAN links
? Summarisation # Summary of 172.16.8.0/24 to 172.16.15.0/24? # Eight networks, 21 shared bits. # 172.16.8.0/21 # 172.16.8.0/22 # 172.16.0.0/21
? Longest prefix match # Routes 10.0.0.0/8 and 10.1.0.0/16 exist. Which carries 10.1.2.3? # Longer prefix. # 10.1.0.0/16 # 10.0.0.0/8 # Both, shared
? Wildcard masks # A 0 bit in a wildcard means… # 1 bits are ignored. # Must match # Ignore # Broadcast`;
