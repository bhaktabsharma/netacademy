export const m33 = `
= Objectives
- Route, secure and troubleshoot IPv6.
= Prerequisites
Modules 03, 12 and 15.
= Neighbor Discovery
Hosts send router solicitations to ff02::2; routers advertise prefixes to ff02::1. Address resolution uses a neighbor solicitation to the solicited-node group (ff02::1:ff plus the last 24 bits). Duplicate Address Detection asks for your own tentative address before using it.
= Routing and design
Static routes, RIPng, OSPFv3 and EIGRP for IPv6 work much as in IPv4; a link-local next hop needs an exit interface. A site with a /48 has 65,536 /64 subnets. Use /64 on LANs; /127 is common on point-to-point links. Transition options are dual stack, tunnels and NAT64.
= Security
A rogue router advertisement can redirect a whole LAN. Use RA Guard and DHCPv6 Guard on access ports, filter IPv6 with its own ACLs, and do not block the ICMPv6 that Neighbor Discovery and path MTU need.
| Purpose|Command
| RA Guard policy|ipv6 nd raguard policy HOSTS, then device-role host
| Apply to port|ipv6 nd raguard attach-policy HOSTS
| Neighbours and routes|show ipv6 neighbors, show ipv6 route
| Test|ping 2001:db8:2::10
= Packet Tracer lab
- Address two LANs and a router link, and configure OSPFv3.
- Observe solicitations and advertisements in Simulation mode. RA Guard may be unavailable.
C Hosts have addresses but cannot leave the LAN. What do you check?
H Where do they learn the default router?
S Router advertisements, the gateway, ipv6 unicast-routing and routes both ways.
? Neighbor Discovery # Router advertisements go to… # All nodes. # ff02::1 # ff02::2 # ::1
? Neighbor Discovery # DAD checks for… # Before using an address. # A duplicate address # A duplicate MAC # A loop
! Routing and design # How many /64 subnets in a /48? # 2^16. # 65536
? Security # RA Guard blocks… # Only routers should advertise. # Rogue router advertisements # All ICMPv6 # ARP`;
export const m34 = `
= Objectives
- Explain BGP policy and configure a filtered eBGP peering.
= Prerequisites
Modules 11 and 15.
= BGP basics
BGP exchanges routes between autonomous systems over TCP 179. Private AS numbers include 64512–65534. eBGP joins different systems (distance 20); iBGP runs inside one (distance 200) and needs a full mesh or route reflectors. A session ends up in Established; Active means it is still trying.
= Path selection
Simplified Cisco order: highest weight, highest LOCAL_PREF, locally originated, shortest AS_PATH, best origin, lowest MED, eBGP over iBGP, lowest cost to NEXT_HOP. Communities tag routes for policy. A VRF is a separate routing table; MPLS VPNs use VRFs.
= Configuration and safety
Accept and advertise only intended prefixes: a leak can divert other networks’ traffic. RPKI validates route origins. A network statement needs the exact prefix already in the routing table.
| Mode|Command
| (config)#|router bgp 65001
| (config-router)#|neighbor 203.0.113.2 remote-as 65002
| (config-router)#|network 198.51.100.0 mask 255.255.255.0
| (config)#|ip prefix-list OUT permit 198.51.100.0/24
| (config-router)#|neighbor 203.0.113.2 prefix-list OUT out
| Verify|show ip bgp summary, show ip bgp
= Packet Tracer lab
- Peer two routers in AS 65001 and 65002, each with a loopback network.
- Verify the routes. Some filtering features may be missing.
C The session stays in Active. Name causes.
H It runs over TCP.
S No route to the neighbour, wrong address or AS number, or an ACL blocking TCP 179.
! BGP basics # TCP port used by BGP? # Well-known port. # 179
? Path selection # Preferred first of these? # It comes earlier in the order. # Higher LOCAL_PREF # Shorter AS_PATH # Lower MED
? BGP basics # Healthy session state? # Routes are exchanged. # Established # Active # Idle
? Configuration and safety # Which limits advertised prefixes? # Applied outbound. # Prefix list # PortFast # NTP`;
export const m35 = `
= Objectives
- Provide a redundant gateway, prioritise traffic and explain multicast.
= Prerequisites
Modules 07 and 21.
= Gateway redundancy
HSRP (Cisco) and VRRP (open) share a virtual gateway address so hosts need not change. GLBP (Cisco) also balances load. HSRP priority defaults to 100 and preemption is off.
| Command (config-if)#|Purpose
| standby 1 ip 192.168.1.254|Virtual gateway
| standby 1 priority 110|Prefer this router
| standby 1 preempt|Take back the role
| standby 1 track g0/1|Lower priority if the uplink fails
Verify with show standby brief.
= QoS
QoS manages congestion; it does not add bandwidth. Classify, then mark with DSCP (voice is usually EF, 46) or CoS in the VLAN tag. Priority queuing serves voice first. Shaping buffers excess; policing drops or re-marks it. Common voice targets: delay under 150 ms one way, jitter under 30 ms, loss under 1%.
= Multicast
One stream reaches a group (224.0.0.0/4). Hosts join with IGMP, switches use IGMP snooping to avoid flooding, and PIM builds paths between routers.
= Packet Tracer lab
- Two routers on one LAN, HSRP with a virtual address as the PCs’ gateway.
- Ping continuously, shut the active router’s LAN interface and watch failover.
C After the preferred router returns it stays standby. Why?
H Check a default.
S Preemption is not enabled.
? Gateway redundancy # Which is an open standard? # Defined by the IETF. # VRRP # HSRP # GLBP
! Gateway redundancy # Default HSRP priority? # Higher wins. # 100
? QoS # Which buffers excess traffic? # It delays instead of dropping. # Shaping # Policing # Marking
? Multicast # Hosts join groups using… # Between host and router. # IGMP # PIM # ARP`;
export const m36 = `
= Objectives
- Explain data-centre overlays, cloud networks and container networking.
= Prerequisites
Modules 11, 21 and 30.
= Data centre
Hypervisors connect virtual NICs to virtual switches. Spine-leaf gives predictable paths for east-west (server to server) traffic; north-south enters or leaves. VXLAN carries layer 2 frames over a routed underlay (UDP 4789) with a 24-bit identifier; EVPN uses BGP to distribute endpoint information. VRFs separate routing tables.
= Cloud
A VPC or VNet is a private network split into subnets with route tables. An internet gateway serves public access; a NAT gateway gives private hosts outbound access. In AWS security groups are stateful and network ACLs stateless. Peering is generally not transitive and needs non-overlapping ranges. Hybrid links use VPN or dedicated circuits.
= Containers
Docker containers on a user-defined bridge reach each other by name; publishing a port exposes one outside. Kubernetes gives each pod an address, and network policies restrict traffic when the network plugin enforces them.
= Lab with Docker
- Run docker network create lab.
- Run docker run -d --name web --network lab nginx.
- Run docker run --rm --network lab busybox wget -qO- http://web.
- Clean up with docker rm -f web, then docker network rm lab.
C A private instance cannot download updates. What do you check?
H Outbound only.
S Its route to a NAT gateway, outbound rules, any stateless return rules and DNS.
! Data centre # Bits in a VXLAN network identifier? # About 16 million segments. # 24
? Cloud # Which is stateful in AWS? # Replies are allowed automatically. # Security group # Network ACL # Route table
? Data centre # Server-to-server traffic is… # It stays inside. # East-west # North-south # Broadcast
? Cloud # VPC peering is usually… # A to B and B to C does not join A to C. # Not transitive # Transitive # Encrypted by ACLs`;
export const m37 = `
= Objectives
- Read structured data and automate a safe configuration backup.
= Prerequisites
Modules 17 and 31; basic Python helps.
= Data and APIs
Automation reduces repeated manual errors. JSON and YAML hold structured data. REST uses GET to read and POST, PUT, PATCH or DELETE to change. NETCONF (SSH, port 830, XML) and RESTCONF (HTTPS) use YANG models. Netmiko drives the CLI over SSH, NAPALM offers a common interface across vendors, and Ansible applies playbooks.
= First script
Install with pip install netmiko. Use a lab device you are authorised to manage; Packet Tracer devices cannot be reached this way. Backups contain sensitive data, so protect them.
$ from getpass import getpass
$ from netmiko import ConnectHandler
$ r1 = {"device_type": "cisco_ios", "host": "192.168.1.1",
$       "username": "admin", "password": getpass()}
$ with ConnectHandler(**r1) as conn:
$     config = conn.send_command("show running-config")
$ with open("r1.cfg", "w") as f:
$     f.write(config)
= Safe practice
Keep code in version control and secrets out of it. Preview changes, limit the accounts, verify after each change and compare backups to detect drift.
C The script times out. What do you check?
H Test by hand first.
S Reachability, SSH enabled, VTY ACL, and the address and credentials.
? Data and APIs # Which HTTP method only reads? # It should not change state. # GET # POST # DELETE
! Data and APIs # NETCONF default port? # Over SSH. # 830
? First script # Why use getpass? # No secret in the file. # Keeps the password out of the code # Speeds login # Encrypts SSH
? Safe practice # Configuration drift means… # Actual differs from intended. # Devices differ from the intended state # Cable movement # Clock error`;
