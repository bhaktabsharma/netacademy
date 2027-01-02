# Claims checked against vendor documentation (1 January 2027)

Only the items below were checked. The rest of the content still needs review, and nothing here was run on equipment.

| Claim | Source |
|---|---|
| Port security: protect drops without notice; restrict logs and counts; shutdown err-disables the port | [Cisco port security guide](https://www.cisco.com/c/deleteme/sec/b_1710_sec_9300_cg/port_security.pdf) (unusual path, may move) |
| `root primary` and `root secondary` give priorities 24576 and 28672 in the usual case | [Cisco MST example](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-6500-series-switches/72844-MST.html) |
| Dynamic ARP inspection uses the DHCP snooping binding database | [Cisco DAI troubleshooting](https://www.cisco.com/c/en/us/support/docs/switches/lan-switch-software/222274-troubleshoot-dynamic-arp-inspection-dai.html) |
| Default administrative distances: connected 0, static 1, eBGP 20, EIGRP 90, OSPF 110, RIP 120 | [Cisco: administrative distance](https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/15986-admin-distance.html) |
| BGP order: weight, local preference, locally originated, AS path, origin, MED, eBGP over iBGP | [Cisco: BGP best path](https://www.cisco.com/c/en/us/support/docs/ip/border-gateway-protocol-bgp/13753-25.html) |
| HSRP defaults: priority 100, hello 3 s, hold 10 s | [Cisco: HSRP preempt and track](https://www.cisco.com/c/en/us/support/docs/ip/hot-standby-router-protocol-hsrp/13780-6.html) |
| OSPF neighbours stuck in ExStart or Exchange commonly means an MTU mismatch | [Cisco: ExStart/Exchange](https://www.cisco.com/c/en/us/support/docs/ip/open-shortest-path-first-ospf/13684-12.html) |
| LACP forms with active/active or active/passive; `on` mode exchanges no LACP or PAgP | [Cisco: EtherChannel modes](https://www.cisco.com/c/en/us/support/docs/switches/catalyst-4000-series-switches/23408-140.html) |

## Read-through without a source check
Modules 26, 27, 29, 31, 36 and 40 were reread and no errors were spotted. This is weaker than checking against a source.
