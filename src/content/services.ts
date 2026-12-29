export const m23 = `
= Objectives
- Limit which devices can use a switch port and recover from violations.
= Prerequisites
Module 20.
= Why port security
MAC flooding fills the MAC table so that traffic floods and can be captured. Limiting addresses per access port stops this and restricts casual unauthorised devices. MACs can be spoofed, so it is not identity control.
= Secure addresses and violations
Static addresses are typed in; dynamic ones are learned and lost on reload; sticky ones are learned and written to the running configuration (save it to keep them). The default maximum is 1.
| Violation|Effect
| protect|Drops unknown sources silently
| restrict|Drops, logs and counts
| shutdown (default)|Err-disables the port
= Configuration
| Purpose|Command (config-if)#
| Access port|switchport mode access
| Enable|switchport port-security
| Limit|switchport port-security maximum 2
| Learn|switchport port-security mac-address sticky
| Mode|switchport port-security violation restrict
| Aging|switchport port-security aging time 10
| Recover|shutdown, then no shutdown
| Verify|show port-security interface fa0/1, show port-security address
= Packet Tracer lab
- Secure Fa0/1 with a maximum of 1, sticky, shutdown.
- Ping from the PC, then connect a different PC to that port and send traffic.
- Read the status, remove the intruder and recover.
C The port shows err-disabled again straight after recovery. Why?
H What is still plugged in?
S The offending device, or an old secure address, still causes the violation.
? Secure addresses and violations # Default violation mode? # The strictest. # shutdown # protect # restrict
! Secure addresses and violations # Default maximum secure addresses? # One per port. # 1
? Secure addresses and violations # Which drops and counts but keeps the port up? # It also logs. # restrict # protect # shutdown
? Why port security # MAC flooding aims to… # The full table causes flooding. # Make the switch flood frames # Change IP addresses # Crash DNS`;
export const m24 = `
= Objectives
- Follow a lookup, read record types and troubleshoot DNS.
= Prerequisites
Modules 07 and 09.
= Hierarchy and resolution
A fully qualified name such as www.example.com reads right to left: root, top-level domain, domain, host. The client asks a resolver a recursive question; the resolver asks root, TLD and authoritative servers iteratively, then caches the answer for its TTL. DNS uses UDP and TCP port 53.
= Records
| Type|Holds
| A, AAAA|IPv4 and IPv6 address
| CNAME|Alias
| MX|Mail server
| NS|Authoritative server
| PTR|Reverse lookup
| TXT|Text, such as mail policy
| SRV|Service location and port
= Security
Cache poisoning plants false answers. Randomised source ports and DNSSEC validation help; DNSSEC gives authenticity, not secrecy. DNS over TLS (TCP 853) and over HTTPS encrypt the client’s query. Split-horizon DNS answers inside and outside users differently. Long random names or high query volume can indicate tunnelling.
= Commands
| Command|Use
| nslookup -type=mx example.com|Query a record type
| dig +trace example.com|Follow the hierarchy
| ipconfig /displaydns, /flushdns|Windows cache
NXDOMAIN means the name does not exist; SERVFAIL means the server could not complete the lookup.
= Packet Tracer lab
- Enable DNS on a server and add www.lab.local for a web server.
- Set the PCs’ DNS address and browse by name, watching Simulation mode.
C One PC still reaches the old address after a record change. Why?
H Think about copies.
S A cached answer has not expired, or the hosts file overrides DNS.
? Records # Which record maps a name to IPv6? # Four times the size of A. # AAAA # A # PTR
! Hierarchy and resolution # DNS port number? # UDP and TCP. # 53
? Security # DNSSEC mainly provides… # It signs data. # Authenticity # Encryption # Faster lookups
? Hierarchy and resolution # How long is an answer cached? # Set by the record. # For its TTL # Forever # One hour always`;
export const m25 = `
= Objectives
- Configure static NAT, dynamic NAT and PAT, and read translations.
= Prerequisites
Modules 03, 11 and 19.
= Terms
| Term|Meaning
| Inside local|Inside host’s private address
| Inside global|How that host appears outside
| Outside global|The outside host’s real address
| Outside local|How the outside host appears inside
Static NAT maps one to one, dynamic NAT draws from a pool, and PAT (overload) lets many hosts share an address by tracking ports.
= Configuration
| Purpose|Command
| Mark interfaces|ip nat inside, ip nat outside
| Static|ip nat inside source static 192.168.1.10 203.0.113.10
| Choose hosts|access-list 1 permit 192.168.1.0 0.0.0.255
| Pool|ip nat pool P 203.0.113.20 203.0.113.30 netmask 255.255.255.0
| Dynamic|ip nat inside source list 1 pool P
| PAT|ip nat inside source list 1 interface g0/1 overload
| Port forward|ip nat inside source static tcp 192.168.1.10 80 203.0.113.5 8080
| Verify|show ip nat translations, show ip nat statistics
= Security and IPv6
NAT hides addressing but is not a firewall, and port forwards expose services. IPv6 usually removes the need for NAT, so filtering must be explicit.
= Packet Tracer lab
- Use PAT on the edge router with two inside PCs and an outside server.
- Browse from both and compare the translation ports.
C The translation table stays empty. What do you check?
H What triggers a translation?
S Inside and outside marks, the ACL, routing and that traffic actually crosses the router.
? Terms # A private host’s own address is the… # Seen inside. # Inside local # Inside global # Outside global
? Terms # Many hosts, one public address needs… # Ports tell flows apart. # PAT # Static NAT # DHCP relay
? Security and IPv6 # NAT is a firewall. # It does not apply a security policy. # False # True
? Configuration # Which keyword enables PAT? # It overloads the address. # overload # pool # static`;
export const m26 = `
= Objectives
- Describe Wi-Fi parts, plan channels and secure a WLAN.
= Prerequisites
Modules 08 and 18.
= Wi-Fi architecture
An access point offers a network named by an SSID; each radio network has a BSSID (a MAC address). Several APs with one SSID form an extended service set, allowing roaming. A controller manages many APs, often over CAPWAP.
= Standards and channels
| Standard|Name and bands
| 802.11n|Wi-Fi 4, 2.4 and 5 GHz
| 802.11ac|Wi-Fi 5, 5 GHz
| 802.11ax|Wi-Fi 6 at 2.4 and 5 GHz; 6E adds 6 GHz
| 802.11be|Wi-Fi 7, up to 2.4, 5 and 6 GHz
Lower bands travel farther; higher bands offer more channels. Overlapping channels and busy neighbours reduce throughput.
= Security
WEP and WPA are obsolete. WPA2-Personal allows offline guessing from a captured handshake, so use long passphrases. WPA3-Personal uses SAE to resist that. Enterprise mode uses 802.1X: client (supplicant), AP or controller (authenticator) and RADIUS server, giving each user separate credentials. Disable WPS, check server certificates, watch for rogue and evil-twin APs, and isolate guests in their own VLAN.
= Packet Tracer lab
- Configure a wireless router with an SSID and WPA2 passphrase.
- Fit a laptop with a wireless module and connect.
- Try a wrong passphrase and confirm refusal.
C Users have a strong signal but poor speed. What might cause it?
H Signal is not capacity.
S Channel interference, too many clients on one AP, or a slow wired uplink.
? Wi-Fi architecture # A BSSID is… # It identifies one AP radio network. # A MAC address # A passphrase # A VLAN number
? Security # WPA3-Personal uses… # It resists offline guessing. # SAE # WEP # PAP
? Security # In 802.1X the authenticator is the… # It relays to RADIUS. # AP or controller # Laptop # DNS server
? Standards and channels # Which band usually reaches farthest? # Lower frequency. # 2.4 GHz # 5 GHz # 6 GHz`;
export const m27 = `
= Objectives
- Compare WAN services, configure PPP with CHAP and plan failover.
= Prerequisites
Modules 11 and 12.
= WAN services
| Service|Notes
| Leased line|Dedicated point-to-point
| Metro Ethernet|Ethernet handoff across a city
| Broadband and cellular|DSL, cable, fibre, 4G and 5G
| MPLS|Provider forwards by labels and can offer private VPNs; not encrypted by itself
| SD-WAN|Central policy chooses among several links
= Serial and PPP protocols
Cisco serial links default to Cisco HDLC. PPP is standard: LCP sets up the link and NCPs configure network protocols. PAP sends the password in clear text; CHAP uses a challenge. PPPoE carries PPP over Ethernet, typically with an MTU of 1492.
= Configuration
| Purpose|Command (on R1, mirrored on R2)
| Identity|hostname R1
| Peer secret|username R2 password <shared-secret>
| Serial link|interface s0/0/0, encapsulation ppp, ppp authentication chap
| Verify|show interfaces s0/0/0, show ip interface brief
= Internet edge and redundancy
The edge holds the firewall, NAT and default route. For failover use a second link or provider, a floating static route with reachability tracking (IP SLA), or BGP. For ISP faults check the link, session, route, DNS and traceroute in that order.
= Packet Tracer lab
- Join two routers with serial interfaces; set a clock rate on the DCE end.
- Configure PPP CHAP and ping.
- Change one secret, reset the interface and observe the protocol going down.
C The serial line is up but the protocol is down. Name two causes.
H Layer 2.
S Encapsulation mismatch or failed CHAP authentication.
? Serial and PPP protocols # Which avoids sending the password? # Challenge and response. # CHAP # PAP # Telnet
? Serial and PPP protocols # Default Cisco serial encapsulation? # Cisco’s variant. # HDLC # PPP # PPPoE
? WAN services # MPLS encrypts traffic by default. # Add IPsec if needed. # False # True
! Serial and PPP protocols # Typical PPPoE MTU? # 1500 − 8. # 1492`;
