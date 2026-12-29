const raw: [string, string][] = [
['Networking foundations','Computer Networking|Introduction to Networking|IPv4 and IPv6|Subnet Mask, CIDR and Subnetting|VLSM, Wildcard, Summarization|OSI Model|TCP/IP Model|Network Devices, Cabling and Packet Tracer|ARP and ICMP|Packet Flow'],
['Routing and switching','Routing: Static and Dynamic|Static Routing: Next Hop and Exit Interface|Dynamic Routing: RIP|EIGRP|OSPF|Redistribution|Remote Services: Telnet and SSH|DHCP|ACL|Switching|CDP, VLAN, STP, DTP, VTP|EtherChannel|Port Security'],
['Services and connectivity','DNS and Name Resolution|NAT and PAT|Wireless Networking|WAN and Internet Connectivity|TCP, UDP and Application Networking|VPN and Secure Communication'],
['Advanced engineering','Network Security Architecture|Monitoring and Management|Packet Analysis and Wireshark|Advanced IPv6|BGP and Routing Design|High Availability, QoS and Multicast|Data Centre, Virtualization and Cloud|Automation and Programmability'],
['Networking for cybersecurity','Reconnaissance and Assessment|Attacks, Weaknesses and Defenses|Forensics, DFIR and SOC'],
['Design and capstone','Design, Troubleshooting and Capstones']];
// Recommended prerequisites where "the previous module" is wrong.
const pre: Record<number, number[]> = {6:[2],9:[3,6],10:[4,7,9],11:[10],16:[13,14,15],17:[8],18:[3,7],19:[5,7],20:[8,9],24:[7],25:[4,11],26:[20],27:[11],28:[7],30:[19,21],33:[3,15],34:[15,16],38:[28,30]};
let id = 0;
export const phases = raw.map(([name, titles]) => ({ name, modules: titles.split('|').map(title => { id++; return { id, title, pre: pre[id] ?? (id > 1 ? [id - 1] : []) }; }) }));
export const modules = phases.flatMap(p => p.modules);
