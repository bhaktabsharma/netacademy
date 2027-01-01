import { moreLabs } from './labs2';
export type Lab = {
  id: string; title: string; level: 'Beginner' | 'Intermediate' | 'Advanced'; module: number; scenario: string; topology: string; devices: string;
  objectives: string[]; addresses: string[]; tasks: string[]; hints: string[]; verify: string[]; expected: string[]; trouble: string[]; solution: string;
};
// Address rows are Device|Interface|Address/prefix|Gateway. Trouble rows are Symptom|Fix.
const coreLabs: Lab[] = [
  { id: 'subnet', title: 'Subnet a small office', level: 'Beginner', module: 4,
    scenario: 'Split 192.168.10.0/24 so two departments get separate networks on one router.',
    objectives: ['Plan two /26 subnets', 'Configure router interfaces', 'Verify routing between connected networks'],
    topology: 'PC-A -- S1 -- G0/0 [R1] G0/1 -- S2 -- PC-B', devices: 'One 2911 router, two 2960 switches, two PCs, straight-through cables.',
    addresses: ['R1|G0/0|192.168.10.1/26|', 'R1|G0/1|192.168.10.65/26|', 'PC-A|NIC|192.168.10.10/26|192.168.10.1', 'PC-B|NIC|192.168.10.70/26|192.168.10.65'],
    tasks: ['Cable the topology', 'Address and enable both router interfaces', 'Address both PCs'],
    hints: ['A /26 has mask 255.255.255.192 and a block size of 64.', 'Each gateway must be inside its PC subnet.'],
    verify: ['show ip interface brief', 'show ip route', 'PC-A: ping 192.168.10.70'],
    expected: ['Both router interfaces are up/up', 'Two connected /26 routes appear', 'PC-A reaches PC-B; the first ping may time out during ARP'],
    trouble: ['Interface administratively down|Enter no shutdown', 'PCs reach their gateway but not each other|Check both PC gateways and masks'],
    solution: `enable
configure terminal
hostname R1
interface g0/0
 ip address 192.168.10.1 255.255.255.192
 no shutdown
interface g0/1
 ip address 192.168.10.65 255.255.255.192
 no shutdown
end` },
  { id: 'static', title: 'Static routes between two sites', level: 'Beginner', module: 12,
    scenario: 'Two branch LANs are joined by a link between their routers.',
    objectives: ['Address a /30 link', 'Add a static route in each direction', 'Trace the path'],
    topology: 'PC-A -- G0/0 [R1] G0/1 ---- G0/1 [R2] G0/0 -- PC-B', devices: 'Two 2911 routers, two PCs, copper cross-over cables.',
    addresses: ['R1|G0/0|192.168.1.1/24|', 'R1|G0/1|10.0.0.1/30|', 'R2|G0/1|10.0.0.2/30|', 'R2|G0/0|192.168.2.1/24|', 'PC-A|NIC|192.168.1.10/24|192.168.1.1', 'PC-B|NIC|192.168.2.10/24|192.168.2.1'],
    tasks: ['Configure all addresses', 'Ping PC-B before adding routes and note the failure', 'Add one static route on each router'],
    hints: ['Each router knows only its connected networks.', 'The next hop is the other router address on the shared link.'],
    verify: ['show ip route static', 'PC-A: ping 192.168.2.10', 'PC-A: tracert 192.168.2.10'],
    expected: ['Each router shows one S route', 'Ping succeeds', 'Hops are 192.168.1.1, 10.0.0.2, then 192.168.2.10'],
    trouble: ['Ping still fails|Check the return route on R2', 'Route missing|Confirm the link is up and the next hop is correct'],
    solution: `! R1
enable
configure terminal
interface g0/0
 ip address 192.168.1.1 255.255.255.0
 no shutdown
interface g0/1
 ip address 10.0.0.1 255.255.255.252
 no shutdown
exit
ip route 192.168.2.0 255.255.255.0 10.0.0.2
! R2
enable
configure terminal
interface g0/0
 ip address 192.168.2.1 255.255.255.0
 no shutdown
interface g0/1
 ip address 10.0.0.2 255.255.255.252
 no shutdown
exit
ip route 192.168.1.0 255.255.255.0 10.0.0.1` },
  { id: 'vlan', title: 'VLANs and router-on-a-stick', level: 'Intermediate', module: 21,
    scenario: 'Sales and IT share one switch but need separate networks that can still communicate.',
    objectives: ['Create VLANs', 'Configure a trunk', 'Route between VLANs with subinterfaces'],
    topology: 'PC-A (Fa0/1) --\n                [S1] G0/1 == trunk == G0/0 [R1]\nPC-B (Fa0/2) --', devices: 'One 2911 router, one 2960 switch, two PCs, straight-through cables.',
    addresses: ['R1|G0/0.10|192.168.10.1/24|', 'R1|G0/0.20|192.168.20.1/24|', 'PC-A|NIC|192.168.10.10/24|192.168.10.1', 'PC-B|NIC|192.168.20.10/24|192.168.20.1'],
    tasks: ['Create VLAN 10 and VLAN 20', 'Assign the access ports', 'Trunk the router port', 'Create one subinterface per VLAN'],
    hints: ['The encapsulation number must equal the VLAN ID.', 'The physical router interface must also be enabled.'],
    verify: ['show vlan brief', 'show interfaces trunk', 'show ip interface brief', 'PC-A: ping 192.168.20.10'],
    expected: ['Fa0/1 is in VLAN 10 and Fa0/2 in VLAN 20', 'G0/1 is trunking', 'Both subinterfaces are up/up and the ping succeeds'],
    trouble: ['Subinterfaces down|Enable the parent G0/0', 'One VLAN unreachable|Check its access port and encapsulation number'],
    solution: `! S1
enable
configure terminal
vlan 10
 name SALES
vlan 20
 name IT
interface fa0/1
 switchport mode access
 switchport access vlan 10
interface fa0/2
 switchport mode access
 switchport access vlan 20
interface g0/1
 switchport mode trunk
! R1
enable
configure terminal
interface g0/0
 no shutdown
interface g0/0.10
 encapsulation dot1q 10
 ip address 192.168.10.1 255.255.255.0
interface g0/0.20
 encapsulation dot1q 20
 ip address 192.168.20.1 255.255.255.0` },
  { id: 'ospf', title: 'Single-area OSPF', level: 'Intermediate', module: 15,
    scenario: 'Three routers must learn each other’s networks automatically.',
    objectives: ['Enable OSPF in area 0', 'Set router IDs and passive LAN interfaces', 'Read OSPF routes'],
    topology: 'PC-A -- G0/0 [R1] G0/1 -- G0/0 [R2] G0/1 -- G0/1 [R3] G0/0 -- PC-B', devices: 'Three 2911 routers, two PCs, copper cross-over cables.',
    addresses: ['R1|G0/0|192.168.1.1/24|', 'R1|G0/1|10.0.12.1/30|', 'R2|G0/0|10.0.12.2/30|', 'R2|G0/1|10.0.23.1/30|', 'R3|G0/1|10.0.23.2/30|', 'R3|G0/0|192.168.3.1/24|', 'PC-A|NIC|192.168.1.10/24|192.168.1.1', 'PC-B|NIC|192.168.3.10/24|192.168.3.1'],
    tasks: ['Address and enable every interface from the table', 'Configure OSPF process 1 on each router', 'Make both LAN interfaces passive'],
    hints: ['OSPF network statements use wildcard masks: /30 is 0.0.0.3.', 'Never make a link between routers passive.'],
    verify: ['show ip ospf neighbor', 'show ip route ospf', 'PC-A: ping 192.168.3.10'],
    expected: ['R2 has two neighbours in FULL state', 'R1 shows 192.168.3.0/24 with [110/3]', 'Ping succeeds'],
    trouble: ['No neighbour|Compare subnet, area and timers; check passive settings', 'Network missing|Check its network statement'],
    solution: `! Address the interfaces first, then:
! R1
router ospf 1
 router-id 1.1.1.1
 network 192.168.1.0 0.0.0.255 area 0
 network 10.0.12.0 0.0.0.3 area 0
 passive-interface g0/0
! R2
router ospf 1
 router-id 2.2.2.2
 network 10.0.12.0 0.0.0.3 area 0
 network 10.0.23.0 0.0.0.3 area 0
! R3
router ospf 1
 router-id 3.3.3.3
 network 192.168.3.0 0.0.0.255 area 0
 network 10.0.23.0 0.0.0.3 area 0
 passive-interface g0/0` },
  { id: 'acl', title: 'Restrict web access with an ACL', level: 'Advanced', module: 19,
    scenario: 'Only PC-A may use HTTP on the server. Other traffic, including ping, stays allowed.',
    objectives: ['Write an extended ACL', 'Apply it near the source', 'Prove both permitted and denied traffic'],
    topology: 'PC-A --\n        [S1] -- G0/0 [R1] G0/1 -- Server\nPC-B --', devices: 'One 2911 router, one 2960 switch, two PCs, one server with HTTP on. Cross-over from R1 to the server.',
    addresses: ['R1|G0/0|192.168.1.1/24|', 'R1|G0/1|10.0.0.1/24|', 'PC-A|NIC|192.168.1.10/24|192.168.1.1', 'PC-B|NIC|192.168.1.11/24|192.168.1.1', 'Server|NIC|10.0.0.5/24|10.0.0.1'],
    tasks: ['Build the network and confirm both PCs can browse the server', 'Write ACL 101', 'Apply it inbound on G0/0', 'Test from both PCs'],
    hints: ['The first matching line wins.', 'Without a final permit, the implicit deny blocks everything else.'],
    verify: ['PC-A browser: http://10.0.0.5', 'PC-B browser: http://10.0.0.5', 'PC-B: ping 10.0.0.5', 'show access-lists'],
    expected: ['PC-A loads the page', 'PC-B cannot load it but can ping', 'Match counters increase. HTTPS on port 443 is not covered by this rule'],
    trouble: ['Both PCs blocked|Check line order and the PC-A address', 'PC-B still browses|Check the interface and direction'],
    solution: `! R1, after addressing the interfaces
access-list 101 permit tcp host 192.168.1.10 host 10.0.0.5 eq 80
access-list 101 deny tcp 192.168.1.0 0.0.0.255 host 10.0.0.5 eq 80
access-list 101 permit ip any any
interface g0/0
 ip access-group 101 in` },
];

export const labs: Lab[] = [...coreLabs, ...moreLabs].sort((a, b) => a.module - b.module);
