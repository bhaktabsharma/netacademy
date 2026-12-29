export const m18 = `
= Objectives
- Configure DHCP and relay, and stop rogue servers.
= Prerequisites
Modules 03 and 09.
= DORA and leases
Discover, Offer, Request, Acknowledge. The client uses UDP 68 and the server 67. A lease is renewed with the same server at about 50% of its life and with any server at 87.5%. Options carry the gateway (3), DNS (6) and lease time (51). A relay (ip helper-address) forwards broadcasts to a server elsewhere.
= DHCPv6
Messages are Solicit, Advertise, Request and Reply (UDP 546 client, 547 server). Router advertisement flags tell hosts what to use: M for addresses (stateful), O for other settings only (stateless).
= Configuration
| Mode|Command
| (config)#|ip dhcp excluded-address 192.168.1.1 192.168.1.10
| (config)#|ip dhcp pool LAN
| (dhcp-config)#|network 192.168.1.0 255.255.255.0
| (dhcp-config)#|default-router 192.168.1.1
| (dhcp-config)#|dns-server 192.168.1.5
| Client-side interface|ip helper-address 10.0.0.5
| Reservation pool|host 192.168.1.50 255.255.255.0, then hardware-address or client-identifier
| Switch (config)#|ip dhcp snooping, ip dhcp snooping vlan 1
| Server-facing port|ip dhcp snooping trust
| Verify|show ip dhcp binding, show ip dhcp conflict
If clients get nothing after enabling snooping on an IOS setup, check option 82; no ip dhcp snooping information option disables its insertion.
= Packet Tracer lab
- Configure the pool on R1 and set two PCs to DHCP.
- Watch DORA in Simulation mode.
- Move the pool to a second router and add ip helper-address.
C A PC shows 169.254.x.x. What do you check?
H Follow the Discover.
S Link and VLAN, pool exhaustion, the relay address, routing to the server’s reply and snooping trust.
? DORA and leases # Second DORA message? # The server answers. # Offer # Request # Acknowledge
? DORA and leases # What forwards DHCP across subnets? # Routers block broadcasts. # A relay # A hub # PortFast
? DHCPv6 # Stateless DHCPv6 gives… # SLAAC provides the address. # Other settings only # Addresses only # MAC addresses
! DORA and leases # Server UDP port for DHCPv4? # Clients use 68. # 67`;
export const m19 = `
= Objectives
- Write, place and troubleshoot IPv4 and IPv6 ACLs.
= Prerequisites
Modules 05 and 07.
= How ACLs work
Entries are read top down, the first match decides, and an implicit deny ends the list. Standard ACLs (1–99, 1300–1999) match source only. Extended (100–199, 2000–2699) match protocol, source, destination and ports. Named ACLs are easier to edit using sequence numbers. One ACL per protocol, direction and interface.
= Placement
Inbound is checked before routing, outbound after. Usually put extended ACLs near the source and standard ones near the destination. ACLs are stateless: established only checks for ACK or RST.
= Configuration
| Purpose|Command
| Named list|ip access-list extended USERS
| Block one service|deny tcp 192.168.1.0 0.0.0.255 host 10.0.0.5 eq 23
| Allow the rest|permit ip any any
| Apply|ip access-group USERS in
| IPv6 list|ipv6 access-list V6USERS
| Apply IPv6|ipv6 traffic-filter V6USERS in
| Verify|show access-lists, show ip interface
IPv6 ACLs implicitly permit neighbor discovery, but an explicit deny ipv6 any any overrides that.
= Packet Tracer lab
- Block Telnet from the user LAN to a server, permit everything else.
- Test ping and Telnet, then read the match counters.
C All traffic stopped after adding one deny line. Why?
H What ends every list?
S No permit follows, so the implicit deny drops the rest.
? How ACLs work # A standard ACL matches… # Source only. # Source address # Destination port # Protocol
? How ACLs work # What ends every ACL? # Unmatched traffic is dropped. # Implicit deny # Implicit permit # A log
? Placement # Extended ACLs usually go near the… # Drop unwanted traffic early. # Source # Destination # Internet
? Configuration # Which applies an IPv6 ACL to an interface? # Different from IPv4. # ipv6 traffic-filter # ip access-group # access-class`;
export const m20 = `
= Objectives
- Explain Ethernet forwarding and diagnose port problems.
= Prerequisites
Modules 02 and 06.
= Ethernet frames
Fields: destination MAC, source MAC, type or length, payload of 46–1500 bytes and FCS. A standard frame is 64–1518 bytes, or 1522 with a VLAN tag; the preamble is not counted.
= Forwarding
The switch learns the source MAC and port, then forwards a known unicast, filters it if the destination is on the arrival port, and floods broadcast and unknown unicast in the VLAN. Entries age out after 300 s by default. Store-and-forward checks the FCS. Cut-through forwards after reading the destination; fragment-free waits for 64 bytes. A layer 3 switch also routes using virtual VLAN interfaces.
= Troubleshooting and security
CRC errors suggest cabling or interference; late collisions suggest duplex mismatch; err-disabled means a protection shut the port. Shut unused ports and put them in an unused VLAN.
| Command|Use
| show mac address-table|Learned addresses
| show interfaces status|Port state on real switches
| show interfaces fa0/1|Errors and duplex
| interface range fa0/10-24, then shutdown|Disable unused ports
= Packet Tracer lab
- Connect three PCs, clear mac address-table dynamic, ping and watch learning and flooding.
C One MAC keeps moving between two ports. What might cause it?
H How can one frame arrive twice?
S A switching loop, or a spoofed MAC.
! Ethernet frames # Minimum standard frame size in bytes? # Including FCS. # 64
? Forwarding # A switch learns from the… # It records where the sender is. # Source MAC # Destination MAC # Source IP
? Forwarding # Which checks the whole frame first? # It verifies the FCS. # Store-and-forward # Cut-through # Fragment-free
? Troubleshooting and security # Late collisions suggest… # One side is half duplex. # Duplex mismatch # Wrong IP # DNS failure`;
export const m21 = `
= Objectives
- Configure VLANs and trunks, explain spanning tree, and close common layer 2 weaknesses.
= Prerequisites
Module 20.
= CDP and LLDP
CDP is Cisco’s neighbour discovery; LLDP (IEEE 802.1AB) is vendor neutral. Both reveal device details, so disable them on user and outside ports.
= VLANs and trunks
A VLAN is a separate broadcast domain. Access ports carry one data VLAN (plus optionally voice). Trunks carry many, tagged with 802.1Q; the native VLAN is untagged and must match. Route between VLANs with router-on-a-stick or layer 3 switch SVIs.
= Spanning tree
STP blocks redundant paths to prevent loops and broadcast storms. The root is the lowest bridge ID (priority, default 32768 plus VLAN, then MAC). Each other switch picks a root port; each segment has a designated port; others block. Switches exchange BPDUs. Costs: 100 Mb/s 19, 1 Gb/s 4. 802.1D moves through blocking, listening, learning and forwarding; RSTP uses discarding, learning and forwarding and converges faster. Rapid PVST+ runs it per VLAN; MST maps VLANs into groups.
PortFast is for end hosts, BPDU Guard shuts a PortFast port that receives BPDUs, Root Guard stops an unwanted new root, and Loop Guard covers lost BPDUs.
= DTP and VTP
DTP negotiates trunks: desirable with auto forms one, auto with auto does not. An attacker can abuse negotiation to hop VLANs. VTP copies the VLAN list in server, client or transparent mode. A switch with a higher revision number can overwrite it, so prefer transparent mode. Pruning limits unneeded trunk traffic.
= Configuration
| Purpose|Command
| VLAN|vlan 10, name SALES
| Access port|switchport mode access, switchport access vlan 10
| Trunk|switchport mode trunk, switchport nonegotiate
| Native VLAN|switchport trunk native vlan 99
| Router subinterface|interface g0/0.10, encapsulation dot1q 10, ip address 192.168.10.1 255.255.255.0
| SVI routing|ip routing, interface vlan 10
| Edge protection|spanning-tree portfast, spanning-tree bpduguard enable
| Set root|spanning-tree vlan 10 root primary
| Verify|show vlan brief, show interfaces trunk, show spanning-tree, show cdp neighbors, show vtp status
= Packet Tracer lab
- Create VLANs 10 and 20, one PC in each, a trunk to a router and two subinterfaces. Enable G0/0 and ping across.
- Add a second switch with two links and find the blocked port.
C Two PCs in VLAN 10 on different switches cannot ping. What do you check?
H The path between switches.
S VLAN exists on both, ports assigned, trunk up, VLAN allowed and native VLANs matching.
? Spanning tree # Who becomes root? # Lowest wins. # Lowest bridge ID # Highest MAC # Most ports
? VLANs and trunks # Which traffic is untagged on an 802.1Q trunk? # By design. # Native VLAN # Voice VLAN # All VLANs
? DTP and VTP # Auto with auto gives… # Neither side starts. # Access link # Trunk # Error disable
? Spanning tree # Which shuts an edge port receiving a BPDU? # Hosts should not send them. # BPDU Guard # Root Guard # PortFast`;
export const m22 = `
= Objectives
- Bundle links with LACP or PAgP and verify them.
= Prerequisites
Module 21.
= Why EtherChannel
Several physical links become one logical port-channel, giving more total bandwidth and redundancy without STP blocking a member. A hash of addresses or ports picks the link, so one flow cannot exceed one link’s speed.
= Negotiation
| Protocol|Modes that form a channel
| LACP (standard)|active with active or passive
| PAgP (Cisco)|desirable with desirable or auto
| Static|on with on
Members need the same speed, duplex, port mode, allowed VLANs and native VLAN. Usually up to eight links are active.
= Configuration
| Purpose|Command
| Bundle|interface range g0/1-2, channel-group 1 mode active
| Trunk it|interface port-channel 1, switchport mode trunk
| Balance|port-channel load-balance src-dst-ip
| Verify|show etherchannel summary
In the summary, SU marks a layer 2 channel in use and P a bundled port.
= Packet Tracer lab
- Join two switches with two links, configure LACP and verify SU and P.
- Ping continuously and remove one cable.
C A member shows as suspended. What do you compare?
H Settings must be identical.
S Speed, duplex, VLAN mode, allowed and native VLANs, and the negotiation mode on both ends.
? Negotiation # Which pair fails? # Neither initiates. # passive and passive # active and passive # active and active
? Negotiation # The open standard is… # IEEE defined. # LACP # PAgP # DTP
? Why EtherChannel # One flow’s maximum speed is… # It is hashed to one member. # One link # All links combined # Half a link`;
