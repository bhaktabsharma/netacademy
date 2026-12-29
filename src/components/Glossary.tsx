import { useState } from 'react';

// term|definition|hint, ordered from beginner to advanced
const TERMS = `IP address|A logical address that identifies an interface on a network|Addressing
MAC address|A 48-bit hardware address used to deliver frames on a local link|Layer 2
Switch|Forwards frames using a table of learned MAC addresses|LAN device
Router|Forwards packets between networks using a routing table|Layer 3 device
Subnet mask|Marks which bits of an IPv4 address are the network part|Addressing
Default gateway|The router a host uses for destinations outside its subnet|Routing
DNS|Resolves names to IP addresses and other records|Names
DHCP|Leases IP settings to hosts automatically|Configuration
Port|A 16-bit number that identifies a service on a host|Transport layer
TCP|Connection-oriented transport with ordered, reliable delivery|Transport layer
UDP|Connectionless transport with no delivery guarantee|Transport layer
ARP|Finds the MAC address for an IPv4 address on the local link|Local delivery
ICMP|Carries IP error and diagnostic messages, including ping echoes|Troubleshooting
CIDR|Writes a network as an address and prefix length, such as /24|Addressing
TTL|A hop limit that each router lowers; at zero the packet is dropped|IP header
VLAN|A separate broadcast domain created on switches|Switching
Trunk|A link that carries several VLANs, usually tagged with 802.1Q|Switching
NAT|Rewrites IP addresses as packets cross a network boundary|Network edge
PAT|Lets many hosts share one address by translating port numbers|Network edge
STP|Blocks redundant switch paths to prevent loops|Switching
ACL|Ordered permit and deny rules with an implicit deny at the end|Security
Port security|Limits which MAC addresses may use a switch port|Security
SSH|Encrypted remote login and command access, on TCP port 22 by default|Remote access
VLSM|Uses different prefix lengths within one address block|Addressing
Longest prefix match|A router picks the matching route with the most specific prefix|Routing
OSPF|A link-state interior routing protocol that picks lowest-cost paths|Routing
EIGRP|An advanced distance-vector routing protocol developed by Cisco|Routing
EtherChannel|Bundles several physical links into one logical link|Switching
VPN|A tunnel that carries private traffic across another network|Security`.split('\n').map(l => l.split('|'));

export function Glossary() {
  const [cards, setCards] = useState(false), [q, setQ] = useState(''), [i, setI] = useState(0), [open, setOpen] = useState(false);
  const [term, def, hint] = TERMS[i];
  const move = (d: number) => { setI((i + d + TERMS.length) % TERMS.length); setOpen(false); };
  return <section><h1>Glossary</h1>
    <div role="group" aria-label="View"><button aria-pressed={!cards} onClick={() => setCards(false)}>List</button><button aria-pressed={cards} onClick={() => setCards(true)}>Flashcards</button></div>
    {cards ? <><p>Card {i + 1} of {TERMS.length}. Say the meaning aloud, then turn the card.</p>
      <button className={open ? 'flash open' : 'flash'} onClick={() => setOpen(!open)}><span aria-live="polite">{open ? def : term}</span></button>
      <details key={i}><summary>Hint</summary>Topic area: {hint}</details>
      <button onClick={() => move(-1)}>Previous card</button> <button onClick={() => move(1)}>Next card</button></>
    : <><p><input type="search" aria-label="Filter terms" placeholder="Filter terms" value={q} onChange={e => setQ(e.target.value)} /></p>
      <dl className="gloss">{TERMS.filter(t => `${t[0]} ${t[1]}`.toLowerCase().includes(q.trim().toLowerCase())).map(([t, d]) => <div key={t}><dt>{t}</dt><dd>{d}</dd></div>)}</dl></>}
  </section>;
}
