import { useState } from 'react';
import { labs } from '../data/labs';
import { labDiagrams } from '../data/labDiagrams';
import { Visuals } from './Visuals';

const List = ({ title, items }: { title: string; items: string[] }) => <><h3>{title}</h3><ul>{items.map(x => <li key={x}>{x}</li>)}</ul></>;

export function Labs() {
  const [q, setQ] = useState(''), [level, setLevel] = useState('All');
  const shown = labs.filter(l => (level === 'All' || l.level === level) && `${l.title} ${l.scenario} ${l.objectives.join(' ')}`.toLowerCase().includes(q.trim().toLowerCase()));
  return <section><h1>Packet Tracer labs</h1><p>Written guides to build yourself. They have not been run in Packet Tracer, and there are no .pkt downloads.</p>
    <input type="search" aria-label="Search labs" placeholder="Search labs" value={q} onChange={e => setQ(e.target.value)} />
    <div role="group" aria-label="Difficulty">{['All', 'Beginner', 'Intermediate', 'Advanced'].map(x => <button key={x} aria-pressed={x === level} onClick={() => setLevel(x)}>{x}</button>)}</div>
    {!shown.length && <p>No lab matches. Clear the search or choose All.</p>}
    {shown.map(l => <details key={l.id}><summary>{l.title} <span className="pill">{l.level}</span></summary>
      <p>{l.scenario} <a href={`#/module/${l.module}`}>Read module {l.module}</a></p>
      <List title="Objectives" items={l.objectives} />
      <h3>Topology</h3><Visuals items={[labDiagrams[l.id]]} /><pre>{l.topology}</pre><p>{l.devices}</p>
      <h3>Addressing</h3><div className="scroll"><table><tbody><tr>{['Device', 'Interface', 'Address', 'Gateway'].map(h => <th key={h}>{h}</th>)}</tr>{l.addresses.map(r => <tr key={r}>{r.split('|').map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody></table></div>
      <List title="Tasks" items={l.tasks} />
      {l.hints.map((h, i) => <details key={h}><summary>Hint {i + 1}</summary>{h}</details>)}
      <List title="Verification" items={l.verify} />
      <List title="Expected results" items={l.expected} />
      <List title="Troubleshooting" items={l.trouble.map(t => t.replace('|', ': '))} />
      <details><summary>Solution</summary><button onClick={() => navigator.clipboard?.writeText(l.solution)}>Copy commands</button><pre>{l.solution}</pre></details>
    </details>)}
  </section>;
}
