import { useEffect, useState } from 'react';
import { example, healthy, inject, ping, portsOf, type Link, type Net, type Node } from '../utils/sim';
import { Device } from './Device';

const KEY = 'netacademy:playground';
const load = (): Net => {
  try {
    const v = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (v?.nodes.every((n: Node) => typeof n.id === 'string' && ['pc', 'switch', 'router'].includes(n.kind)) && v.links.every((l: Link) => [l.a, l.b].every(id => v.nodes.some((n: Node) => n.id === id)))) return v;
  } catch {}
  return example();
};

export function Playground() {
  const [net, setNet] = useState(load), [from, setFrom] = useState('PC-A'), [to, setTo] = useState('192.168.2.10');
  const [run, setRun] = useState<ReturnType<typeof ping>>(), [at, setAt] = useState(0);
  const [fault, setFault] = useState(''), [note, setNote] = useState(''), [a, setA] = useState(''), [b, setB] = useState('');
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(net)); } catch {} }, [net]);
  const change = (next: Net) => { setNet(next); setRun(undefined); setNote(''); };
  const edit = (f: (n: Net) => void) => { const copy = structuredClone(net); f(copy); change(copy); };
  const sources = net.nodes.filter(n => n.kind !== 'switch'), source = sources.some(n => n.id === from) ? from : sources[0]?.id ?? '';
  const step = run?.steps[at];
  const xy = (i: number) => { const angle = i / net.nodes.length * 2 * Math.PI + Math.PI; return [200 + 155 * Math.cos(angle), 140 + 100 * Math.sin(angle)]; };
  const hop = (x: string, y: string) => !!step?.path.some((id, i) => (id === x && step.path[i + 1] === y) || (id === y && step.path[i + 1] === x));

  const add = (kind: Node['kind']) => edit(n => {
    const prefix = { pc: 'PC-', switch: 'S', router: 'R' }[kind];
    let i = 1; while (n.nodes.some(x => x.id === prefix + i)) i++;
    n.nodes.push({ id: prefix + i, kind });
  });
  const connect = () => {
    const busy = (id: string) => net.nodes.find(n => n.id === id)?.kind === 'pc' && net.links.some(l => l.a === id || l.b === id);
    if (!a || !b || a === b) return setNote('Choose two different devices.');
    if (net.links.some(l => (l.a === a && l.b === b) || (l.a === b && l.b === a))) return setNote('Those devices are already connected.');
    if (busy(a) || busy(b)) return setNote('A PC has only one network port.');
    edit(n => { n.links.push({ a, b, up: true }); });
  };
  const kind = (id: string) => net.nodes.find(n => n.id === id)!.kind;

  return <section><h1>Network playground</h1><p>A teaching model of IPv4 pings across switches and static routers. It has no VLANs, STP or dynamic routing.</p>
    <p>{(['pc', 'switch', 'router'] as const).map(k => <button key={k} disabled={net.nodes.length >= 12} onClick={() => add(k)}>Add {k === 'pc' ? 'PC' : k}</button>)} <button onClick={() => { change(example()); setFault(''); }}>Load example</button></p>
    <svg className="pg" viewBox="0 0 400 290" role="img" aria-label={`Topology: ${net.links.map(l => `${l.a} to ${l.b}${l.up ? '' : ' (down)'}`).join(', ')}`}>
      {net.links.map(l => { const [x1, y1] = xy(net.nodes.findIndex(n => n.id === l.a)), [x2, y2] = xy(net.nodes.findIndex(n => n.id === l.b)); return <line key={l.a + l.b} className={!l.up ? 'down' : hop(l.a, l.b) ? 'on' : ''} x1={x1} y1={y1} x2={x2} y2={y2} />; })}
      {net.nodes.map((n, i) => { const [x, y] = xy(i); return <g key={n.id} className={step?.path.includes(n.id) ? 'on' : ''}><Device kind={n.kind === 'pc' ? 'host' : n.kind} x={x} y={y} /><text x={x} y={y + 30} textAnchor="middle">{n.id}</text></g>; })}</svg>

    <h2>Ping</h2>
    <p><label>From <select value={source} onChange={e => setFrom(e.target.value)}>{sources.map(n => <option key={n.id}>{n.id}</option>)}</select></label> <label>To address <input list="targets" value={to} onChange={e => setTo(e.target.value)} /></label>
      <datalist id="targets">{sources.flatMap(n => portsOf(net, n.id).map(p => <option key={n.id + p.link} value={p.ip}>{n.id}</option>))}</datalist>
      <button className="cta" onClick={() => { setRun(ping(net, source, to.trim())); setAt(0); }}>Send ping</button></p>
    {run && <><p role="status" className={run.ok ? 'ok' : 'no'}>{run.message}</p>
      {step && <><p>Step {at + 1} of {run.steps.length}. {step.text}</p>
        {step.l2 && <div className="headers"><div><b>Ethernet frame</b><span>Source <code>{step.l2[0]}</code></span><span>Destination <code>{step.l2[1]}</code></span></div><div><b>IPv4 packet</b><span>Source <code>{step.l3![0]}</code></span><span>Destination <code>{step.l3![1]}</code></span><span>TTL <code>{step.l3![2]}</code></span></div></div>}
        <button disabled={!at} onClick={() => setAt(at - 1)}>Previous step</button> <button disabled={at === run.steps.length - 1} onClick={() => setAt(at + 1)}>Next step</button></>}</>}

    <h2>Troubleshooting challenge</h2>
    <button onClick={() => { const r = inject(net); if (!r) return setNote('First make every PC able to ping the others, or load the example.'); change(r.net); setFault(r.answer); }}>Break something</button>
    {fault && <><p>One fault was added. Find it and fix it.</p><details key={`h${fault}`}><summary>Hint</summary>Ping between the PCs and note the device named where it stops. Check its cable, address, gateway and routes.</details>
      <details key={fault}><summary>Reveal the fault</summary>{fault}</details>{healthy(net) && <p className="ok">Fixed: every PC can reach the others again.</p>}</>}
    {note && <p role="alert" className="no">{note}</p>}

    <h2>Configuration</h2>
    {net.nodes.map(n => <details key={n.id}><summary>{n.id} ({n.kind})</summary>
      {n.kind === 'pc' && <p><label>Address/prefix <input value={n.addr ?? ''} placeholder="192.168.1.10/24" onChange={e => edit(c => { c.nodes.find(x => x.id === n.id)!.addr = e.target.value; })} /></label> <label>Gateway <input value={n.gw ?? ''} onChange={e => edit(c => { c.nodes.find(x => x.id === n.id)!.gw = e.target.value; })} /></label></p>}
      {n.kind === 'router' && <>{net.links.map((l, i) => l.a !== n.id && l.b !== n.id ? null : <p key={l.a + l.b}><label>Port to {l.a === n.id ? l.b : l.a} <input value={(l.a === n.id ? l.addrA : l.addrB) ?? ''} placeholder="address/prefix" onChange={e => edit(c => { c.links[i][l.a === n.id ? 'addrA' : 'addrB'] = e.target.value; })} /></label></p>)}
        <label>Static routes, one per line: network/prefix next-hop<textarea rows={3} value={n.routes ?? ''} onChange={e => edit(c => { c.nodes.find(x => x.id === n.id)!.routes = e.target.value; })} /></label></>}
      <button onClick={() => edit(c => { c.nodes = c.nodes.filter(x => x.id !== n.id); c.links = c.links.filter(l => l.a !== n.id && l.b !== n.id); })}>Remove {n.id}</button></details>)}

    <h2>Cables</h2>
    {net.links.map((l, i) => <p key={l.a + l.b}><label><input type="checkbox" checked={l.up} onChange={() => edit(c => { c.links[i].up = !l.up; })} /> {l.a} to {l.b} ({kind(l.a)} to {kind(l.b)}) connected</label> <button onClick={() => edit(c => { c.links.splice(i, 1); })}>Remove cable</button></p>)}
    <p>{([[a, setA, 'First device'], [b, setB, 'Second device']] as const).map(([v, set, label]) => <select key={label} aria-label={label} value={v} onChange={e => set(e.target.value)}><option value="">{label}</option>{net.nodes.map(n => <option key={n.id}>{n.id}</option>)}</select>)} <button onClick={connect}>Connect</button></p>
  </section>;
}
