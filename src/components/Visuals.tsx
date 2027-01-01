import { useRef, useState } from 'react';
import { Device, kindOf } from './Device';
import type { Visual } from '../content/types';

function Flow({ v }: { v: Extract<Visual, { type: 'flow' }> }) {
  const x = (i: number) => 45 + i * (230 / Math.max(1, v.actors.length - 1)), h = 50 + v.messages.length * 36, n = v.messages.length;
  const [step, setStep] = useState(0); // 0 shows every message
  return <><svg className="flow" viewBox={`0 0 320 ${h}`} role="img" aria-label={v.alt}>
    {v.actors.map((a, i) => <g key={a}><text x={x(i)} y={14} textAnchor="middle">{a}</text><line x1={x(i)} x2={x(i)} y1={22} y2={h} strokeDasharray="3 4" opacity=".5" /></g>)}
    {v.messages.map(([a, b, label], k) => { const y = 55 + k * 36, d = b > a ? -8 : 8;
      return <g key={k} opacity={step && k >= step ? 0.15 : 1}><line x1={x(a)} x2={x(b)} y1={y} y2={y} /><polygon points={`${x(b)},${y} ${x(b) + d},${y - 4} ${x(b) + d},${y + 4}`} /><text x={(x(a) + x(b)) / 2} y={y - 6} textAnchor="middle">{label}</text></g>; })}
  </svg>
  <p><button onClick={() => setStep(step % n + 1)}>Next step</button> <button onClick={() => setStep(0)}>Show all</button> <span aria-live="polite">{step ? `Step ${step} of ${n}: ${v.messages[step - 1][2]}` : ''}</span></p></>;
}

function Packet({ v }: { v: Extract<Visual, { type: 'packet' }> }) {
  return <div className="packet" role="img" aria-label={v.alt}>{v.fields.map(([name, bits]) =>
    <div key={name} style={{ width: `${bits / (v.total ?? 32) * 100}%` }}><b>{name}</b><small>{bits} bits</small></div>)}</div>;
}

function Stack({ v }: { v: Extract<Visual, { type: 'stack' }> }) {
  return <dl className="stack">{v.rows.map(([name, detail]) => <div key={name}><dt>{name}</dt><dd>{detail}</dd></div>)}</dl>;
}

function Net({ v }: { v: Extract<Visual, { type: 'net' }> }) {
  const at = (n: string) => v.nodes.find(x => x[0] === n)!;
  return <svg className="flow topo" viewBox={`0 0 320 ${Math.max(...v.nodes.map(n => n[2])) + 36}`} role="img" aria-label={v.alt}>
    {v.links.map(([a, b]) => <line key={a + b} x1={at(a)[1]} y1={at(a)[2]} x2={at(b)[1]} y2={at(b)[2]} />)}
    {v.nodes.map(([n, x, y]) => <g key={n}><Device kind={kindOf(n)} x={x} y={y} /><text x={x} y={y + 29} textAnchor="middle">{n}</text></g>)}
    {v.links.map(([a, b, t]) => <text key={a + b} x={(at(a)[1] + at(b)[1]) / 2} y={(at(a)[2] + at(b)[2]) / 2 - 6} textAnchor="middle">{t}</text>)}
  </svg>;
}

function Compare({ v }: { v: Extract<Visual, { type: 'compare' }> }) {
  return <table aria-label={v.alt}><thead><tr><th>Field</th><th>Before</th><th>After</th></tr></thead>
    <tbody>{v.rows.map(([field, before, after]) => <tr key={field}><th>{field}</th><td>{before}</td><td>{before === after ? after : <mark>{after}</mark>}</td></tr>)}</tbody></table>;
}

function Figure({ v }: { v: Visual }) {
  const big = useRef<HTMLDialogElement>(null);
  return <figure className="visual">
    {v.type === 'flow' ? <Flow v={v} /> : v.type === 'packet' ? <Packet v={v} /> : v.type === 'compare' ? <Compare v={v} /> : v.type === 'net' ? <Net v={v} /> : v.type === 'stack' ? <Stack v={v} /> : <>
      <div className="marked"><button aria-label={`Enlarge: ${v.alt}`} onClick={() => big.current?.showModal()}><img src={`./${v.src}`} alt={v.alt} width={v.width} height={v.height} loading="lazy" /></button>{v.marks?.map(([x, y], i) => <span key={i} aria-hidden="true" style={{ left: `${x}%`, top: `${y}%` }}>{i + 1}</span>)}</div>
      {v.marks && <ol>{v.marks.map(m => <li key={m[2]}>{m[2]}</li>)}</ol>}
      <dialog ref={big} onClick={() => big.current?.close()}><img src={`./${v.src}`} alt={v.alt} loading="lazy" /><form method="dialog"><button>Close</button></form></dialog></>}
    <figcaption>{v.caption}{v.credit && <small> Credit: {v.credit}</small>}</figcaption>
  </figure>;
}

export const Visuals = ({ items }: { items: Visual[] }) => <>{items.map(v => <Figure key={v.caption} v={v} />)}</>;
