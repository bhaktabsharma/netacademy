import { useState } from 'react';
import { Visuals } from './Visuals';
import { Device, kindOf } from './Device';
import type { Lesson, Question } from '../content/types';
import { correct } from '../utils/grade';
import { ipv6 } from '../utils/ipv6';
import { journey, nodes } from '../utils/journey';
import { lookup, type Route } from '../utils/lookup';

function Explorer({ rows }: { rows: string[] }) {
  const [head, ...body] = rows.map(r => r.split('|')), [i, setI] = useState(0);
  return <div>{body.map((r, j) => <button key={r[0]} style={{ display: 'block', width: '100%' }} aria-pressed={i === j} onClick={() => setI(j)}>{r[0]}</button>)}
    <dl aria-live="polite">{body[i].slice(1).map((c, k) => <div key={head[k + 1]}><dt>{head[k + 1]}</dt><dd>{c}</dd></div>)}</dl></div>;
}
function Journey() {
  const [remote, setRemote] = useState(false), [i, setI] = useState(0);
  const steps = journey(remote), [at, text, sm, dm, si, di, ttl] = steps[i];
  const pick = (v: boolean) => { setRemote(v); setI(0); };
  return <div><button aria-pressed={!remote} onClick={() => pick(false)}>Same network</button> <button aria-pressed={remote} onClick={() => pick(true)}>Remote network</button>
    <svg className="path" style={{ maxWidth: nodes(remote).length * 130 }} viewBox={`0 0 ${nodes(remote).length * 70} 64`} role="img" aria-label={`Packet is at ${nodes(remote)[at]}`}>
      <line x1="35" y1="22" x2={nodes(remote).length * 70 - 35} y2="22" />
      {nodes(remote).map((n, k) => <g key={n} className={k === at ? 'on' : ''}><Device kind={kindOf(n)} x={k * 70 + 35} y={22} /><text x={k * 70 + 35} y="54" textAnchor="middle">{n}</text></g>)}</svg>
    <p aria-live="polite"><b>Step {i + 1} of {steps.length}.</b> {text}</p>
    {sm && <div className="headers"><div><b>Layer 2 frame</b><span>Source MAC <code>{sm}</code></span><span>Destination MAC <code>{dm}</code></span><small>Rewritten by each router</small></div>
      <div><b>{ttl === '' ? 'ARP message' : 'Layer 3 packet'}</b><span>{ttl === '' ? 'Sender' : 'Source'} IP <code>{si}</code></span><span>{ttl === '' ? 'Target' : 'Destination'} IP <code>{di}</code></span><small>{ttl === '' ? 'Stays on the local network' : `TTL ${ttl}. IPs stay the same here (no NAT)`}</small></div></div>}
    <button disabled={i === 0} onClick={() => setI(i - 1)}>Previous hop</button> <button disabled={i === steps.length - 1} onClick={() => setI(i + 1)}>Next hop</button></div>;
}
const TABLE: Route[] = [{ prefix: '0.0.0.0', len: 0, via: '203.0.113.1' }, { prefix: '10.0.0.0', len: 8, via: '192.0.2.1' }, { prefix: '10.1.0.0', len: 16, via: '192.0.2.5' }, { prefix: '10.1.1.0', len: 24, via: '192.0.2.9' }];
function Lookup() {
  const [d, setD] = useState('10.1.1.5'), hit = lookup(TABLE, d);
  return <div><label>Destination address <input value={d} onChange={e => setD(e.target.value)} /></label>
    <ul>{TABLE.map(r => <li key={r.len}>{r === hit ? <b>{r.prefix}/{r.len} via {r.via} (chosen)</b> : `${r.prefix}/${r.len} via ${r.via}`}</li>)}</ul>
    <p aria-live="polite">{hit === null ? 'Enter a valid IPv4 address.' : hit ? `Longest match is /${hit.len}.` : 'No route: the packet is dropped.'}</p></div>;
}
function Bits() {
  const [n, setN] = useState(192);
  return <div>{[128, 64, 32, 16, 8, 4, 2, 1].map(v => <button key={v} aria-pressed={!!(n & v)} aria-label={`Bit worth ${v}`} onClick={() => setN(n ^ v)}>{n & v ? 1 : 0}<small> ×{v}</small></button>)}
    <p>Decimal {n}, hex {n.toString(16).toUpperCase().padStart(2, '0')}</p></div>;
}
function V6() {
  const [v, setV] = useState('2001:0db8:0000:0000:0000:0000:0000:0001'), r = ipv6(v);
  return <div><label>IPv6 address <input size={42} value={v} onChange={e => setV(e.target.value)} /></label>
    {r ? <p>Short: {r.short}<br />Full: {r.full}</p> : <p role="alert">Enter an IPv6 address without a prefix length.</p>}</div>;
}

const P = [[160,30],[270,85],[230,175],[90,175],[50,85]];
const topo: Record<string, { n: number[][]; e: number[][] }> = {
  Bus: { n: [[40,50],[120,150],[200,50],[280,150],[20,100],[300,100],[40,100],[120,100],[200,100],[280,100]], e: [[4,5],[0,6],[1,7],[2,8],[3,9]] },
  Star: { n: [...P, [160,105]], e: P.map((_, i) => [i, 5]) },
  Ring: { n: P, e: P.map((_, i) => [i, (i + 1) % 5]) },
  Mesh: { n: P, e: P.flatMap((_, i) => P.slice(i + 1).map((_, j) => [i, i + j + 1])) },
  Tree: { n: [[160,25],[80,100],[240,100],[40,175],[120,175],[200,175],[280,175]], e: [[0,1],[0,2],[1,3],[1,4],[2,5],[2,6]] },
  Hybrid: { n: [[80,100],[240,100],[30,35],[30,165],[130,35],[290,35],[290,165]], e: [[0,1],[0,2],[0,3],[0,4],[1,5],[1,6],[5,6]] },
};
function Topology() {
  const [t, setT] = useState('Star'), g = topo[t];
  return <figure><div>{Object.keys(topo).map(k => <button key={k} aria-pressed={k === t} onClick={() => setT(k)}>{k}</button>)}</div>
    <svg viewBox="0 0 320 210" role="img" aria-label={`${t} topology diagram`}>
      {g.e.map(([a, b], i) => <line key={i} x1={g.n[a][0]} y1={g.n[a][1]} x2={g.n[b][0]} y2={g.n[b][1]} />)}
      {g.n.map(([x, y], i) => t === 'Bus' && i > 3 ? null : <Device key={i} x={x} y={y} kind={t === 'Mesh' ? 'router' : g.e.filter(e => e.includes(i)).length >= (t === 'Tree' ? 2 : 3) ? 'switch' : 'host'} />)}
    </svg></figure>;
}

function Steps({ items }: { items: string[] }) {
  const [i, setI] = useState(0);
  return <div><p aria-live="polite"><b>Step {i + 1} of {items.length}.</b> {items[i]}</p>
    <button disabled={i === 0} onClick={() => setI(i - 1)}>Previous step</button> <button disabled={i === items.length - 1} onClick={() => setI(i + 1)}>Next step</button></div>;
}

export function QuestionCard({ q, i, value, sent, onChange }: { q: Question; i: number; value?: number[] | string; sent: boolean; onChange: (v: number[] | string) => void }) {
  return <fieldset disabled={sent}><legend>{i + 1}. {q.q}</legend>
    <details><summary>Hint</summary>Review: {q.s}.</details>
    {typeof q.a === 'string' ? <input aria-label="Answer" value={(value as string) ?? ''} onChange={e => onChange(e.target.value)} />
    : q.o!.map((o, j) => { const multi = (q.a as number[]).length > 1, cur = (value as number[]) ?? [];
      return <label key={j}><input type={multi ? 'checkbox' : 'radio'} name={`q${i}`} checked={cur.includes(j)} onChange={() => onChange(!multi ? [j] : cur.includes(j) ? cur.filter(x => x !== j) : [...cur, j])} /> {o}</label>; })}
    {sent && <p className={correct(q, value) ? 'ok' : 'no'}>{correct(q, value) ? 'Correct. ' : `Incorrect. Answer: ${typeof q.a === 'string' ? q.a : q.a.map(j => q.o![j]).join(', ')}. Revise “${q.s}”. `}{q.why}</p>}
  </fieldset>;
}

export function Quiz({ id, lesson, onScore }: { id: number; lesson: Lesson; onScore: (id: number, n: number) => void }) {
  const [r, setR] = useState<Record<number, number[] | string>>({}), [sent, setSent] = useState(false);
  const score = lesson.quiz.filter((q, i) => correct(q, r[i])).length;
  return <section><h2>Quiz</h2>{lesson.quiz.map((q, i) => <QuestionCard key={i} q={q} i={i} value={r[i]} sent={sent} onChange={v => setR({ ...r, [i]: v })} />)}
  {sent ? <><p role="status">Score: {score} of {lesson.quiz.length}</p><progress aria-label="Score" value={score} max={lesson.quiz.length} /><button onClick={() => { setR({}); setSent(false); }}>Retake quiz</button></>
    : <button onClick={() => { setSent(true); onScore(id, score); }}>Submit answers</button>}</section>;
}

export function LessonView({ id, lesson, best, onScore }: { id: number; lesson: Lesson; best?: number; onScore: (id: number, n: number) => void }) {
  return <>{lesson.short && <p><em>Short notes. The full lesson, diagrams and lab are not written yet.</em></p>}{lesson.sections.map(s => <section key={s.h} id={`s${lesson.sections.indexOf(s)}`} tabIndex={-1}><h2>{s.h}</h2>
    {s.p?.map(x => <p key={x}>{x}</p>)}
    {s.list && <ol>{s.list.map(x => <li key={x}>{x.startsWith('https') ? <a href={x} target="_blank" rel="noreferrer">{x}</a> : x}</li>)}</ol>}
    {s.h === 'Layer explorer' ? <Explorer rows={s.table!} /> : s.table && <div className="scroll"><table><tbody>{s.table.map((row, i) => <tr key={row}>{row.split('|').map((c, j) => i ? <td key={j}>{c}</td> : <th key={j}>{c}</th>)}</tr>)}</tbody></table></div>}
    {s.practice && <ol>{s.practice.map(([q, hint, answer]) => <li key={q}><p>{q}</p><details><summary>Hint</summary><p>{hint}</p></details><details><summary>Answer</summary><p>{answer}</p></details></li>)}</ol>}
    {s.visuals && <Visuals items={s.visuals} />}
    {s.steps && <Steps items={s.steps} />}
    {s.code && <><button onClick={() => navigator.clipboard?.writeText(s.code!)}>Copy code</button><pre className="scroll">{s.code}</pre></>}
    {s.h === 'Topologies' && <Topology />}
    {s.h === 'Binary and hex' && <Bits />}
    {s.h === 'The journey' && <Journey />}
    {s.h === 'Longest prefix match' && <Lookup />}
    {s.h === 'IPv6' && <V6 />}
  </section>)}
  {lesson.challenge && <section><h2>Challenge</h2><p>{lesson.challenge.task}</p>
    {lesson.challenge.hints.map((h, i) => <details key={h}><summary>Hint {i + 1}</summary>{h}</details>)}
    <details><summary>Solution</summary>{lesson.challenge.solution}</details></section>}
  <Quiz id={id} lesson={lesson} onScore={onScore} />
  {best !== undefined && <p>Best score: {best} of {lesson.quiz.length}</p>}</>;
}
