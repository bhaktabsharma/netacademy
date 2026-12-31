import type { Lab } from './labs';

// Manual-build labs. No .pkt files are provided, and these have not been run in Packet Tracer.
const pair = ['R1|G0/0|192.168.1.1/24|', 'R1|G0/1|10.0.0.1/30|', 'R2|G0/1|10.0.0.2/30|', 'R2|G0/0|192.168.2.1/24|', 'PC-A|NIC|192.168.1.10/24|192.168.1.1', 'PC-B|NIC|192.168.2.10/24|192.168.2.1'];
const cfg = (name: string, lan: string, wan: string) => `! ${name}\nenable\nconfigure terminal\nhostname ${name}\ninterface g0/0\n ip address ${lan} 255.255.255.0\n no shutdown\ninterface g0/1\n ip address ${wan} 255.255.255.252\n no shutdown\n`;
const two = { devices: 'Two 2911 routers, two PCs, two 2960 switches.', topology: 'PC-A -- S1 -- G0/0 [R1] G0/1 ---- G0/1 [R2] G0/0 -- S2 -- PC-B', addresses: pair };
const one = { devices: 'One 2911 router, one 2960 switch, PCs.', topology: 'PC-A -- S1 -- G0/0 [R1]' };

export const moreLabs: Lab[] = [
  { ...one, id: 'basic', title: 'Basic device configuration', level: 'Beginner', module: 8, scenario: 'Prepare a new router and switch for management.',
    objectives: ['Name and protect devices', 'Give the switch a management address'], tasks: ['Set hostnames and secrets', 'Address R1 and VLAN 1', 'Save the configuration'],
    addresses: ['R1|G0/0|192.168.1.1/24|', 'S1|VLAN1|192.168.1.2/24|192.168.1.1', 'PC-A|NIC|192.168.1.10/24|192.168.1.1'],
    hints: ['A switch needs ip default-gateway to answer other networks.'], verify: ['show ip interface brief', 'PC-A: ping 192.168.1.2'], expected: ['Interfaces are up/up', 'PC-A reaches S1'], trouble: ['VLAN 1 is down|Enter no shutdown and connect an active port'],
    solution: `enable\nconfigure terminal\nhostname R1\nenable secret <choose-a-secret>\ninterface g0/0\n ip address 192.168.1.1 255.255.255.0\n no shutdown\nend\ncopy running-config startup-config\n! S1\nenable\nconfigure terminal\nhostname S1\ninterface vlan 1\n ip address 192.168.1.2 255.255.255.0\n no shutdown\nexit\nip default-gateway 192.168.1.1\nend` },
  { ...two, id: 'dualstack', title: 'IPv4 and IPv6 dual stack', level: 'Beginner', module: 3, scenario: 'One router serves two LANs with both protocols.', devices: 'One 2911 router, two switches, two PCs.', topology: 'PC-A -- S1 -- G0/0 [R1] G0/1 -- S2 -- PC-B',
    objectives: ['Run IPv4 and IPv6 together'], tasks: ['Address both router interfaces', 'Enable IPv6 routing', 'Set PCs to automatic IPv6'],
    addresses: ['R1|G0/0|192.168.1.1/24|', 'R1|G0/1|192.168.2.1/24|', 'PC-A|NIC|192.168.1.10/24|192.168.1.1', 'PC-B|NIC|192.168.2.10/24|192.168.2.1'],
    hints: ['Without ipv6 unicast-routing the router sends no advertisements.'], verify: ['show ipv6 interface brief', 'PC-A: ping 192.168.2.10', 'PC-A: ping the IPv6 address of PC-B'], expected: ['Each PC has a 2001:db8 address', 'Both pings succeed'], trouble: ['PC has only an fe80 address|Check ipv6 unicast-routing'],
    solution: `enable\nconfigure terminal\nipv6 unicast-routing\ninterface g0/0\n ip address 192.168.1.1 255.255.255.0\n ipv6 address 2001:db8:1::1/64\n no shutdown\ninterface g0/1\n ip address 192.168.2.1 255.255.255.0\n ipv6 address 2001:db8:2::1/64\n no shutdown\nend` },
  { ...two, id: 'rip', title: 'RIPv2 between two routers', level: 'Intermediate', module: 13, scenario: 'Replace static routes with RIP.',
    objectives: ['Configure RIPv2', 'Make LAN ports passive'], tasks: ['Address all interfaces', 'Enable RIPv2 on both routers'],
    hints: ['RIP network statements use classful networks.'], verify: ['show ip route rip', 'show ip protocols', 'PC-A: ping 192.168.2.10'], expected: ['An R route to the far LAN', 'Ping succeeds'], trouble: ['No R routes|Check version 2 and network statements on both routers'],
    solution: cfg('R1', '192.168.1.1', '10.0.0.1') + `router rip\n version 2\n no auto-summary\n network 192.168.1.0\n network 10.0.0.0\n passive-interface g0/0\nend\n` + cfg('R2', '192.168.2.1', '10.0.0.2') + `router rip\n version 2\n no auto-summary\n network 192.168.2.0\n network 10.0.0.0\n passive-interface g0/0\nend` },
  { ...two, id: 'eigrp', title: 'EIGRP between two routers', level: 'Intermediate', module: 14, scenario: 'Exchange LAN routes with EIGRP.',
    objectives: ['Form an EIGRP adjacency', 'Read the topology table'], tasks: ['Address all interfaces', 'Enable EIGRP AS 10 on both routers'],
    hints: ['Both routers need the same AS number.'], verify: ['show ip eigrp neighbors', 'show ip eigrp topology', 'show ip route eigrp'], expected: ['One neighbour', 'A D route to the far LAN'], trouble: ['No neighbour|Match the AS number and check the link'],
    solution: cfg('R1', '192.168.1.1', '10.0.0.1') + `router eigrp 10\n no auto-summary\n network 192.168.1.0 0.0.0.255\n network 10.0.0.0 0.0.0.3\n passive-interface g0/0\nend\n` + cfg('R2', '192.168.2.1', '10.0.0.2') + `router eigrp 10\n no auto-summary\n network 192.168.2.0 0.0.0.255\n network 10.0.0.0 0.0.0.3\n passive-interface g0/0\nend` },
  { ...one, id: 'dhcp', title: 'DHCP server on a router', level: 'Intermediate', module: 18, scenario: 'Hosts should receive addresses automatically.',
    objectives: ['Create a pool', 'Reserve static addresses'], tasks: ['Address R1', 'Exclude .1 to .20', 'Create the pool', 'Set PCs to DHCP'], addresses: ['R1|G0/0|192.168.10.1/24|'],
    hints: ['Exclude addresses before clients ask.'], verify: ['show ip dhcp binding', 'PC-A: ipconfig'], expected: ['PC-A gets an address from .21 upward'], trouble: ['169.254 address|Check the interface, pool network and cabling'],
    solution: `enable\nconfigure terminal\ninterface g0/0\n ip address 192.168.10.1 255.255.255.0\n no shutdown\nexit\nip dhcp excluded-address 192.168.10.1 192.168.10.20\nip dhcp pool LAN\n network 192.168.10.0 255.255.255.0\n default-router 192.168.10.1\n dns-server 192.168.10.5\nend` },
  { id: 'nat', title: 'PAT to a simulated ISP', level: 'Advanced', module: 25, scenario: 'Inside hosts share one outside address.', devices: 'Two 2911 routers, one switch, one PC.', topology: 'PC-A -- S1 -- G0/0 [R1] G0/1 ---- G0/1 [ISP]',
    objectives: ['Configure PAT', 'Read translations'], tasks: ['Address R1 and ISP', 'Mark inside and outside', 'Add PAT and a default route'],
    addresses: ['R1|G0/0|192.168.1.1/24|', 'R1|G0/1|203.0.113.1/30|', 'ISP|G0/1|203.0.113.2/30|', 'ISP|Lo0|198.51.100.1/32|', 'PC-A|NIC|192.168.1.10/24|192.168.1.1'],
    hints: ['The ACL lists inside sources.'], verify: ['PC-A: ping 198.51.100.1', 'show ip nat translations'], expected: ['Ping succeeds', 'The source is translated to 203.0.113.1'], trouble: ['No translations|Check inside, outside and the ACL'],
    solution: `! R1\nenable\nconfigure terminal\ninterface g0/0\n ip address 192.168.1.1 255.255.255.0\n ip nat inside\n no shutdown\ninterface g0/1\n ip address 203.0.113.1 255.255.255.252\n ip nat outside\n no shutdown\nexit\naccess-list 1 permit 192.168.1.0 0.0.0.255\nip nat inside source list 1 interface g0/1 overload\nip route 0.0.0.0 0.0.0.0 203.0.113.2\nend\n! ISP\nenable\nconfigure terminal\ninterface g0/1\n ip address 203.0.113.2 255.255.255.252\n no shutdown\ninterface loopback0\n ip address 198.51.100.1 255.255.255.255\nend` },
  { ...one, id: 'ssh', title: 'SSH-only router management', level: 'Intermediate', module: 17, scenario: 'Remove Telnet access from a router.',
    objectives: ['Enable SSH version 2'], tasks: ['Set a domain name and local user', 'Generate keys', 'Restrict the vty lines'],
    addresses: ['R1|G0/0|192.168.1.1/24|', 'PC-A|NIC|192.168.1.10/24|192.168.1.1'],
    hints: ['Change the hostname before generating keys.'], verify: ['show ip ssh', 'PC-A: ssh -l admin 192.168.1.1', 'PC-A: telnet 192.168.1.1'], expected: ['SSH logs in', 'Telnet is refused'], trouble: ['Keys will not generate|Set hostname and ip domain-name'],
    solution: `enable\nconfigure terminal\nhostname R1\nip domain-name lab.local\nusername admin secret <choose-a-secret>\ncrypto key generate rsa modulus 2048\nip ssh version 2\ninterface g0/0\n ip address 192.168.1.1 255.255.255.0\n no shutdown\nline vty 0 4\n login local\n transport input ssh\nend` },
];
