# What the simulators do and do not model

These are teaching models. None of them is real Cisco IOS, a real shell or a real capture tool.

## Cisco CLI emulator
- Models one router or one switch at a time, and assumes every enabled port is cabled.
- Because there is only one device, no neighbours form and no packets are exchanged.
- OSPF is limited to one process. RIP, EIGRP, IPv6, ping and traceroute are not modelled.

## Network playground
- Models PCs, switches, routers, links and ping, with connected and static routes.
- Does not model dynamic routing, VLANs, ACLs or NAT.

## ACL tester
- Accepts `permit` or `deny`, then `ip`, `tcp`, `udp` or `icmp`, source, destination and an optional `eq PORT` (TCP or UDP).
- Does not accept the `access-list` prefix, standard-ACL syntax, source ports, port ranges, port names or `established`.

## Packet capture centre
- Packets are synthetic teaching data, not captured traffic.
- Filters support protocol names, `ip.addr`, `tcp.port`, `udp.port`, some TCP flags and `tcp.analysis.retransmission`, joined with `&&`. `||` and `!` are not supported.

## Terminal practice
- Responses are scripted. Nothing runs on your computer or on a network.

## VLSM planner and route summarisation
- IPv4 only. VLSM blocks are at least /30. Summarisation returns one covering prefix and reports the extra addresses it includes.
