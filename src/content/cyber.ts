export const m38 = `
= Objectives
- Discover assets and services on authorised networks and report exposure.
= Prerequisites
Modules 07, 28 and 30.
= Authorisation first
Scan only what you own or have written permission to test. Record scope, addresses, times and a contact. Scanning can disturb fragile devices.
= How scans work
Work in order: find hosts, then ports, services and versions. A connect scan completes the handshake. A SYN scan stops after the reply and resets. UDP is slow and silence is ambiguous. Version and OS detection are estimates to verify.
| Result|Meaning
| open|A service answered
| closed|Reachable, nothing listening (TCP reset)
| filtered|A filter hides the state
= Nmap basics
The default TCP scan covers 1,000 common ports.
| Command|Purpose
| nmap -sn 192.168.56.0/24|Host discovery only
| nmap -sT 192.168.56.10|Connect scan
| sudo nmap -sS -p- 192.168.56.10|SYN scan of all TCP ports
| sudo nmap -sU --top-ports 20 192.168.56.10|Common UDP ports
| nmap -sV -oA web01 192.168.56.10|Versions, saved to files
| sudo nmap -O 192.168.56.10|OS estimate
= Reporting
For each finding give the asset, port, service and version, evidence, risk and fix. Compare with the inventory: an unknown device or unexpected service is a finding.
= Lab on an isolated network
- Put two of your own virtual machines on a host-only network.
- Discover hosts and scan one; save the output.
- Stop a service, rescan and compare.
- Capture the SYN scan in Wireshark and find it.
C A port shows filtered. Is the service absent?
H What did the scanner receive?
S Unknown. Probes or replies were blocked or lost; check from another permitted position or on the host.
? How scans work # A SYN-ACK reply means the port is… # Something is listening. # Open # Closed # Filtered
? Nmap basics # Host discovery without a port scan? # No ports probed. # -sn # -sV # -sS
? Authorisation first # Before scanning you need… # Permission defines legality and scope. # Written authorisation # A faster link # Root access only
! Nmap basics # Common TCP ports scanned by default? # Nmap’s top list. # 1000`;
export const m39 = `
= Objectives
- Explain why network weaknesses exist, detect them and prevent them.
= Prerequisites
Modules 09, 18, 21, 23 and 30.
= Layer 2 and address services
| Weakness, and why|Evidence|Defence
| ARP spoofing: ARP is unauthenticated|Gateway MAC changes|Dynamic ARP Inspection
| Rogue DHCP or starvation: first offers are trusted|Unknown offers, full pool|DHCP snooping and rate limit
| MAC flooding: finite table|Many MACs on one port|Port security
| VLAN hopping: trunk negotiation, native VLAN|Unexpected trunk|Access mode, no DTP, unused native VLAN
| STP manipulation: any BPDU is believed|Root changes|BPDU Guard, Root Guard
| DNS spoofing: forged or altered answers|Unexpected addresses|DNSSEC, trusted resolvers
= Wireless, IP, transport and routing
| Weakness, and why|Evidence|Defence
| Rogue or evil twin AP: users trust the name|Unknown BSSID|802.1X with certificate checks, WIPS
| Weak Wi-Fi authentication: guessable secrets|Repeated failures|WPA3, long passphrases, no WPS
| IP spoofing: source not checked|Impossible source addresses|uRPF, IP Source Guard
| TCP reset or hijack: forged segments|Sudden resets|TLS or SSH, patched stacks
| Routing attacks: false neighbours or routes|New neighbour or path|Authentication, filters
| Denial of service: finite capacity|Traffic spike, half-open sessions|Rate limits, upstream filtering
Interception (man in the middle) is often the result of these. Weak segmentation lets one compromise spread, and clear-text management exposes credentials: use SSH, SNMPv3 and a management VLAN.
= Hardening commands
| Where|Command
| Global|ip dhcp snooping, ip dhcp snooping vlan 10, ip arp inspection vlan 10
| Untrusted port|ip dhcp snooping limit rate 10, ip verify source
| Access port|switchport mode access, switchport nonegotiate, switchport port-security
| Edge port|spanning-tree bpduguard enable
| OSPF interface|ip ospf authentication message-digest, ip ospf message-digest-key 1 md5 <key>
| Verify|show ip dhcp snooping, show ip arp inspection, show port-security, show spanning-tree
= Defence lab in Packet Tracer
- Build a LAN with your DHCP server and a second, unwanted one.
- Note which server clients use.
- Enable snooping, trust only the real server’s port and renew.
- Confirm only the real server is accepted.
C The gateway MAC in a PC’s cache changed. What do you do?
H Verify before concluding.
S Compare with the real gateway MAC, rule out failover or replacement, trace the port in the MAC table, isolate if unauthorised, and keep evidence.
? Layer 2 and address services # Control against MAC flooding? # It limits addresses. # Port security # NAT # DNSSEC
? Layer 2 and address services # DAI relies on… # IP to MAC bindings. # DHCP snooping bindings # STP root # DNS cache
? Wireless, IP, transport and routing # Which checks source addresses against routing? # Reverse path check. # uRPF # PortFast # VTP
? Layer 2 and address services # BPDU Guard reacts to… # Edge ports should receive none. # A BPDU on the port # A new MAC # A DHCP offer`;
export const m40 = `
= Objectives
- Preserve network evidence, build a timeline and triage an alert.
= Prerequisites
Modules 31 and 32.
= Evidence handling
Collect the most volatile data first (RFC 3227). Keep the original untouched, hash it, work on a copy, and record who handled it, when and how. Note time zones and clock drift.
| Source|Shows
| PCAP|Content and exact packets, if captured in time
| Flow records|Who talked to whom, when and how much
| DNS and proxy|Names and URLs requested
| Firewall and VPN|Allowed, denied and remote sessions
| DHCP and switch tables|Which device held an address
| Endpoint and SIEM|Process context and correlation
= Indicators
Regular beacon intervals, new destinations, unusual ports, many internal hosts contacted on 445 or 3389, scan patterns, odd DNS and large uploads suggest follow-up. Each can also be legitimate. TLS still exposes timing, size, addresses and often the server name.
= Triage and report
Confirm the alert, find the asset and owner, scope it, decide severity, escalate or close with reasons. A report states facts, timeline, impact, confidence and actions, and separates observation from inference.
= Scenario timeline
> 09:00 DHCP leases 10.0.5.23 to PC-23.
> 09:14 PC-23 resolves an unfamiliar name and connects to 203.0.113.50:443.
> 09:14 to 11:14 it reconnects every 60 seconds: possible beaconing.
> 11:20 it tries TCP 445 on many internal hosts: possible lateral movement.
> 11:30 it uploads 1.8 GB to 203.0.113.50: possible exfiltration.
= Practice
- Capture your own test traffic, then record sha256sum and capinfos output.
- Run tshark -r case.pcap -q -z conv,tcp and write a five-line timeline.
C What would you do at 11:30 in the scenario?
H Limit harm, keep evidence.
S Escalate, isolate PC-23 by your procedure without wiping it, block the destination, preserve logs and check the other contacted hosts.
? Evidence handling # First thing to do with an acquired PCAP? # Proves it is unchanged. # Hash it # Filter and overwrite it # Email it
? Indicators # Connections every 60 s suggest… # Possible, not proven. # Beaconing # A routing loop # STP
? Evidence handling # Which best links an address to a device at a time? # Leases are timestamped. # DHCP logs # NAT pool size # RFC numbers
? Triage and report # A report should… # It keeps conclusions honest. # Separate facts from inference # State guesses as facts # Omit times`;
export const m41 = `
= Objectives
- Design, document, test and troubleshoot a secure network.
= Prerequisites
All earlier modules.
= Design steps
Gather users, applications, growth, availability and budget. Then plan addressing, VLANs, routing, redundancy, firewall placement and a separate management network. Document a diagram, address table and decisions.
| VLAN|Subnet
| 10 Users|192.168.10.0/24
| 20 Servers|192.168.20.0/26
| 30 Guests|192.168.30.0/24
| 99 Management|192.168.99.0/27
= Change and troubleshooting
Every change needs a backup, plan, test and rollback. Troubleshoot: define the problem, gather facts, form a theory, test one change, verify, find the root cause and document. For slowness compare latency, loss, errors and utilisation with the baseline.
= Capstone projects
| Project|Passes when
| 1 Small office|All PCs reach services and internet
| 2 Multi-VLAN enterprise|VLANs route and policy holds
| 3 Multi-router OSPF|Survives one link failure
| 4 EIGRP and OSPF redistribution|All routes present, no loop
| 5 Branch WAN|Sites communicate with backup path
| 6 ACL and port security|Blocked tests fail, allowed tests pass
| 7 DHCP, DNS and NAT|New client works with no manual setup
| 8 Multi-site VPN|Private traffic crosses the tunnel
| 9 Monitoring and packets|Fault found from logs and capture
| 10 Secure enterprise|Segmented, monitored and hardened
= Assessment
Score each out of 20: design 4, configuration 6, security 4, testing 4, documentation 2. Keep the address plan, saved configurations, test results and one fault you diagnosed. Aim for 14 or more, with no failed security test.
C Design an office with 60 users, 8 servers, 40 guests and remote administration.
H Start with requirements and failure points.
S Separate user, server, guest and management VLANs sized with growth; guests internet only; ACL or firewall between zones; administration over VPN then SSH; DHCP, NAT, logging, backups and a second uplink if downtime matters.
? Design steps # First design step? # Needs drive choices. # Gather requirements # Buy switches # Configure routing
? Change and troubleshooting # Before a change you need… # To recover from failure. # A backup and rollback plan # A faster router # Disabled logging
? Change and troubleshooting # During troubleshooting, change… # You learn what fixed it. # One thing at a time # Everything at once # Nothing ever
! Design steps # Usable hosts in the management /27? # 32 − 2. # 30`;
