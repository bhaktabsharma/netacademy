import { parse } from '../content/parse';

const make = (id: string, level: string, title: string, brief: string, q: string) => ({ id, level, title, brief, quiz: parse(q).quiz });
export const scenarios = [
  make('arp', 'Beginner', 'ARP and ping', 'PC-A pings a neighbour it has not contacted before.', `
! Read the Info column of packet 2 # Which MAC address owns 192.168.10.20? # The ARP reply states it. # 02:00:00:00:00:0b
? Check the destination MAC of packet 1 # Why does every local host receive the ARP request? # It is sent to ff:ff:ff:ff:ff:ff. # It is an Ethernet broadcast # It is routed to them # It uses TCP
? Look at packets 3 and 4 # Which protocol carries ping? # Ping uses ICMP echo. # ICMP # TCP # UDP`),
  make('dns', 'Beginner', 'DNS lookups', 'A client resolves two names.', `
! Read packet 2 # What address does www.example.com resolve to? # The A record gives it. # 203.0.113.80
? Read packet 4 # What happened to the second name? # Response code 3 is NXDOMAIN. # It does not exist # The server timed out # ARP blocked it
! Open a query and read the UDP line # Which destination port do the queries use? # DNS servers listen on port 53. # 53`),
  make('dhcp', 'Beginner', 'DHCP lease', 'A new client obtains its address.', `
? Think of DORA # Which message is third? # Discover, Offer, Request, Acknowledge. # Request # Offer # Acknowledge
! Look at the source of packet 1 # Which source IP does the client use before it has a lease? # It has no address yet. # 0.0.0.0
! Read the offer # Which address is offered? # The server proposes it in the offer. # 192.168.10.10`),
  make('web', 'Intermediate', 'A plain HTTP session', 'Follow a connection from handshake to close.', `
! Filter for http # Which path does the client request? # The request line names it. # /index.html
? Look at the flags of packet 2 # Which flags show the server accepting? # The reply to SYN is SYN and ACK. # SYN and ACK # RST # FIN
? Ask what protects the data # Why can you read the request? # Plain HTTP has no encryption. # HTTP is not encrypted # TCP decrypts it # DNS stores it`),
  make('tls', 'Intermediate', 'TLS metadata', 'See what remains visible when a client starts TLS.', `
! Read the Info of packet 4 # Which server name does the client ask for? # SNI is sent before encryption, unless Encrypted Client Hello is used. # files.example.net
! Read the TCP ports # Which server port is used? # HTTPS uses 443. # 443
? Think about what TLS hides # What can an analyst usually still see? # Content is encrypted, but traffic metadata is not. # Addresses, ports and timing # Passwords sent # Page contents`),
  make('retx', 'Advanced', 'Retransmission', 'A transfer is slower than expected.', `
! Filter tcp.analysis.retransmission # Which packet number is the retransmission? # It repeats the same sequence number and data. # 5
? Think about acknowledgements # Why does a sender retransmit? # No acknowledgement arrived in time. # It saw no acknowledgement # The port is closed # DNS changed
! Read the last packet # Which acknowledgement number finally arrives? # 1001 plus 100 bytes. # 1101`),
  make('scan', 'Advanced', 'SOC: a port scan', 'An alert reports many connection attempts to one host.', `
! Which source sends the SYNs? # Which address is scanning? # One source probes several ports. # 192.168.10.66
! Count replies with both SYN and ACK # How many probed ports are open? # Ports 22 and 80 accept. # 2
? Read a reply from port 21 # What does a closed port send? # It resets the attempt. # RST and ACK # SYN and ACK # An ICMP echo`),
  make('beacon', 'Advanced', 'DFIR: regular connections', 'A workstation connects outward again and again.', `
! Compare the times of the SYN packets # How many seconds separate the connections? # They repeat each minute. # 60
! Read the DNS response # Which external address is contacted? # The name resolves to it. # 198.51.100.23
? Consider what timing can prove # What is the right conclusion? # Regular timing is a lead. Software updates can look the same. # Possible beaconing to investigate # Proven malware # Normal ARP traffic`),
  make('spoof', 'Advanced', 'SOC: gateway impersonation', 'Users report an odd network problem.', `
? Compare the ARP replies # What is suspicious? # One IP is claimed by two MAC addresses. # The gateway's MAC changes # DNS uses UDP # The TTL is 64
! Find the later claim for 192.168.10.1 # Which MAC is the likely impostor? # It claims the gateway after the first owner. # 02:00:00:00:00:66
? Think about switch protections # Which feature helps block this? # It validates ARP against trusted bindings. # Dynamic ARP Inspection # PortFast # EtherChannel`),
];
