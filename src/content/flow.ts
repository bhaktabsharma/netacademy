export const m09 = `
= Objectives
- Explain ARP resolution and the main ICMP messages, and use them to troubleshoot.
- Recognise ARP spoofing and know the defence.
= Prerequisites
Modules 03, 04 and 06.
= ARP
ARP (RFC 826) finds the MAC address for an IPv4 address on the local link. The request is a broadcast asking who has an address; the owner replies by unicast. Answers are cached and expire. For remote destinations the host resolves its gateway. A gratuitous ARP announces the sender’s own address unasked, for example after a failover. With proxy ARP a router answers for a host elsewhere; turn it off with no ip proxy-arp if not needed.
= ARP defences
ARP has no authentication, so an attacker on the LAN can claim the gateway’s address and intercept traffic. Signs: one MAC for several IPs, or the gateway’s MAC changing. Dynamic ARP Inspection checks ARP against DHCP snooping bindings. Hosts with static addresses need their own ARP ACL entries, or DAI drops their ARP.
| Mode|Command
| (config)#|ip dhcp snooping
| (config)#|ip dhcp snooping vlan 1
| (config)#|ip arp inspection vlan 1
| Uplink or DHCP server port (config-if)#|ip dhcp snooping trust
| Uplink (config-if)#|ip arp inspection trust
= ICMP
ICMP reports errors and tests paths. Traceroute sends rising TTL values and reads each time-exceeded reply. Path MTU Discovery relies on “fragmentation needed” (IPv4) or “packet too big” (ICMPv6), so blocking all ICMP can make large transfers hang. ICMPv6 also carries Neighbor Discovery: types 133–136 are router solicitation and advertisement, neighbor solicitation and advertisement.
| ICMPv4 type|Meaning
| 0|Echo reply
| 3|Destination unreachable (code 4: fragmentation needed)
| 5|Redirect
| 8|Echo request
| 11|Time exceeded
= Commands
| Where|Command
| Windows, Linux|arp -a, ip neigh
| Router#|show ip arp
| Windows|tracert 8.8.8.8, ping -f -l 1472 8.8.8.8
| Linux|traceroute 8.8.8.8, ping -M do -s 1472 8.8.8.8
On Cisco ping output, ! is a reply, . a timeout and U unreachable. The first request may time out while ARP resolves.
= Packet Tracer lab
- Connect two PCs and a router G0/0 to a switch; address one subnet.
- In Simulation mode filter ARP and ICMP, then ping PC to PC twice. The second needs no ARP.
- Run arp -a, then arp -d and repeat.
- Ping an address with no route and read the message returned.
= Summary
- ARP: broadcast request, unicast reply.
- Traceroute works through TTL expiry.
C A ping to the gateway works, a remote ping times out. Name two causes.
H Think about both directions.
S A missing route forward or back, or a firewall or ACL dropping ICMP. A wrong or missing gateway on the far host also does it.
? ARP # How is an ARP request sent? # All hosts must hear it. # Broadcast # Unicast # Anycast
? ARP # Pinging a server on another subnet, whose MAC is resolved? # Frames stop at routers. # The default gateway # The server # The DNS server
? ARP defences # Which checks ARP against snooping bindings? # That is DAI. # Dynamic ARP Inspection # PortFast # NAT
! ICMP # Type number of an ICMPv4 echo request? # The reply is 0. # 8
? ICMP # TTL reaches 0 at a router. What is sent back? # Type 11. # Time exceeded # Echo reply # Redirect
? ICMP # Dropping “fragmentation needed” breaks… # The sender never learns the limit. # Path MTU Discovery # ARP # DNS caching`;
export const m10 = `
= Objectives
- Trace any packet hop by hop and say what each device reads and changes.
- Choose where to capture or filter during an investigation.
= Prerequisites
Modules 06 to 09.
= Start here
MAC addresses get a frame over one link. IP addresses name the two ends. Switches read MACs; routers read IPs.
= The journey
This is a simplified model: no NAT, no packet loss, routes are configured, and routers already know each other’s MACs.
= Router decisions
A router checks the frame, removes it, finds the longest matching prefix in the routing table, lowers TTL (discarding at 0), recalculates the IPv4 header checksum, resolves the next hop and builds a new frame. Switches learn from source MACs, forward on destination MACs and flood unknown ones within the VLAN.
= Before the first byte
Opening a new website with empty caches and a remote DNS server:
> ARP for the default gateway.
> DNS query for the server’s address.
> TCP handshake: SYN, SYN-ACK, ACK.
> TLS handshake for HTTPS, then the HTTP request.
= NAT and captures
An edge router using PAT rewrites the private source address and port to public ones and reverses this for replies. A capture shows only that link: next to a client, remote traffic carries the gateway’s MAC. Capture both sides of a NAT device, or keep its translation logs, to tie a public connection to an inside host. HTTP/3 uses QUIC over UDP instead of TCP and TLS as separate steps.
= Packet Tracer lab
- Build PC, switch, R1, R2, server. Address three subnets and add static routes both ways.
- In Simulation mode, request the web page and open the PDU at every hop.
- Write down MACs, IPs and TTL per hop and compare with this lesson.
- Delete R2’s return route and find where the reply is lost.
= Summary
- IPs stay, frames change, TTL falls at each router.
- No route back means no reply.
C A firewall log shows only the public address of your office. How do you find the PC?
H What did the edge router record?
S Match the public source port and timestamp with NAT translation logs, then DHCP leases and the switch MAC table. Clocks must be synchronised.
? The journey # Without NAT, what stays the same end to end? # Frames are rebuilt per link. # IP addresses # MAC addresses # TTL
! Router decisions # TTL starts at 64 and crosses 3 routers. TTL on arrival? # 64 − 3. # 61
? Router decisions # A switch sees an unknown destination MAC. # Unknown unicast is flooded. # Floods it in the VLAN # Drops it # Routes it
? Before the first byte # Correct order for a first HTTP visit with remote DNS? # DNS itself needs the gateway. # ARP, DNS, TCP, HTTP # DNS, ARP, HTTP, TCP # TCP, DNS, ARP, HTTP
? Router decisions # Which table chooses a router’s next hop? # By longest match. # Routing table # MAC address table # ARP cache
? NAT and captures # Outbound PAT changes… # Both identify the connection. # Source IP and source port # Destination IP only # Source MAC only`;
