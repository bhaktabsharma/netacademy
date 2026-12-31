import { useState } from 'react';
import { captures } from '../data/captures';
import { scenarios } from '../data/scenarios';
import { filterPackets } from '../utils/pcap';
import { Quiz } from './Lesson';

function Viewer({ id }: { id: string }) {
  const [expr, setExpr] = useState(''), [open, setOpen] = useState<number>();
  const rows = filterPackets(captures[id], expr), packet = captures[id].find(p => p.n === open);
  return <><p><a className="pill" href={`./pcaps/${id}.pcap`} download>Download .pcap for Wireshark</a></p>
    <input type="search" aria-label="Display filter" placeholder="Filter, e.g. tcp.port == 80" value={expr} onChange={e => setExpr(e.target.value)} />
    {!rows ? <p role="alert">Unsupported filter. Try arp, dns, ip.addr == x, tcp.port == n or tcp.flags.syn == 1, joined with &amp;&amp;.</p>
      : <div className="scroll"><table className="packets"><tbody><tr>{['No.', 'Time', 'Source', 'Destination', 'Protocol', 'Info'].map(h => <th key={h}>{h}</th>)}</tr>
        {rows.map(p => <tr key={p.n}><td><button aria-label={`Details of packet ${p.n}`} aria-pressed={open === p.n} onClick={() => setOpen(p.n)}>{p.n}</button></td><td>{p.t}</td><td>{p.src}</td><td>{p.dst}</td><td>{p.proto}</td><td>{p.info}</td></tr>)}</tbody></table></div>}
    {packet && <pre>{[`Packet ${packet.n}`, ...packet.detail, packet.info].join('\n')}</pre>}</>;
}

export function Captures() {
  const [id, setId] = useState(scenarios[0].id), s = scenarios.find(x => x.id === id)!;
  return <section><h1>Packet capture centre</h1><p>Synthetic traffic made for this course, using private and documentation addresses. Capture real traffic only with permission.</p>
    <div role="group" aria-label="Scenario">{scenarios.map(x => <button key={x.id} aria-pressed={x.id === id} onClick={() => setId(x.id)}>{x.title}</button>)}</div>
    <h2>{s.title} <span className="pill">{s.level}</span></h2><p>{s.brief}</p>
    <Viewer key={`v-${id}`} id={id} /><Quiz key={id} id={0} lesson={{ sections: [], quiz: s.quiz }} onScore={() => {}} /></section>;
}
