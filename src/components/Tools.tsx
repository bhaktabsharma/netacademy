import { useState } from 'react';
import { acl, drill, summarise, vlsm, type Packet } from '../utils/netmath';
import { Quiz } from './Lesson';

function Vlsm() {
  const [block, setBlock] = useState('192.168.1.0/24'), [needs, setNeeds] = useState('100, 50, 25, 2');
  const rows = vlsm(block, needs.split(/[,\s]+/).filter(Boolean).map(Number));
  return <><p><label>Address block <input value={block} onChange={e => setBlock(e.target.value)} /></label> <label>Hosts per subnet <input value={needs} onChange={e => setNeeds(e.target.value)} /></label></p>
    {rows ? <div className="scroll"><table><tbody><tr><th>Hosts</th><th>Subnet</th><th>Mask</th><th>Usable range</th></tr>{rows.map(r => <tr key={r.subnet}><td>{r.hosts}</td><td>{r.subnet}</td><td>{r.mask}</td><td>{r.first} to {r.last}</td></tr>)}</tbody></table></div>
      : <p role="alert">Check the block and host counts, or use a larger block.</p>}</>;
}
function Summary() {
  const [text, setText] = useState('192.168.0.0/24\n192.168.1.0/24\n192.168.2.0/24\n192.168.3.0/24');
  const r = summarise(text.split('\n').filter(x => x.trim()));
  return <><label>Routes, one per line<textarea rows={5} value={text} onChange={e => setText(e.target.value)} /></label>
    {r ? <p role="status" className={r.extra ? 'no' : 'ok'}>Summary: <code>{r.summary}</code>. {r.extra ? `It also covers ${r.extra} addresses that are not in your list.` : 'It covers exactly your routes.'}</p> : <p role="alert">Write each route like 10.1.0.0/24.</p>}</>;
}
function Acl() {
  const [rules, setRules] = useState('deny tcp 192.168.1.0 0.0.0.255 host 10.0.0.5 eq 23\npermit ip 192.168.1.0 0.0.0.255 any');
  const [p, setP] = useState<Packet>({ protocol: 'tcp', src: '192.168.1.10', dst: '10.0.0.5', port: 23 });
  const r = acl(rules, p);
  return <><p>A training model of extended ACLs (ip, tcp, udp, icmp and destination <code>eq</code>), not Cisco IOS.</p>
    <label>Rules<textarea rows={4} value={rules} onChange={e => setRules(e.target.value)} spellCheck={false} /></label>
    <p><label>Protocol <select value={p.protocol} onChange={e => setP({ ...p, protocol: e.target.value as Packet['protocol'] })}>{['tcp', 'udp', 'icmp'].map(x => <option key={x}>{x}</option>)}</select></label> <label>Source <input value={p.src} onChange={e => setP({ ...p, src: e.target.value })} /></label> <label>Destination <input value={p.dst} onChange={e => setP({ ...p, dst: e.target.value })} /></label> {p.protocol !== 'icmp' && <label>Port <input inputMode="numeric" value={p.port} onChange={e => setP({ ...p, port: Number(e.target.value) })} /></label>}</p>
    {'error' in r ? <p role="alert" className="no">{r.error}</p> : <p role="status" className={r.action === 'permit' ? 'ok' : 'no'}>{r.action === 'permit' ? 'Permitted' : 'Denied'} by {r.line ? `line ${r.line}` : 'the implicit deny at the end'}.</p>}</>;
}
function Drill() {
  const [set, setSet] = useState(() => ({ n: 0, quiz: drill() }));
  return <><button onClick={() => setSet({ n: set.n + 1, quiz: drill() })}>New questions</button>
    <Quiz key={set.n} id={0} lesson={{ sections: [], quiz: set.quiz }} onScore={() => {}} /></>;
}
const TABS = { 'VLSM planner': Vlsm, 'Route summary': Summary, 'ACL tester': Acl, 'Subnet drill': Drill };

export function Tools() {
  const [tab, setTab] = useState<keyof typeof TABS>('VLSM planner'), View = TABS[tab];
  return <section><h1>Network tools</h1>
    <div role="group" aria-label="Tool">{(Object.keys(TABS) as (keyof typeof TABS)[]).map(t => <button key={t} aria-pressed={t === tab} onClick={() => setTab(t)}>{t}</button>)}</div><View /></section>;
}
