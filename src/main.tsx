import { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { phases, modules } from './data/curriculum';
import { subnet } from './utils/ipv4';
import './styles.css';
import { LessonView } from './components/Lesson';
import { lessons } from './content';

const SCORES = 'netacademy:scores';
type Scores = Record<string, number>;
const okScores = (v: unknown): v is Scores => !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(n => Number.isInteger(n) && n >= 0);
const loadScores = (): Scores => { try { const v = JSON.parse(localStorage.getItem(SCORES) ?? '{}'); return okScores(v) ? v : {}; } catch { return {}; } };

const KEY = 'netacademy:v1';
const valid = (v: unknown): v is number[] => Array.isArray(v) && v.every(i => modules.some(m => m.id === i));
const load = (): number[] => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return valid(v) ? v : []; } catch { return []; } };

function Calculator() {
  const [ip, setIp] = useState('192.168.1.130'), [p, setP] = useState(26);
  const r = subnet(ip, p);
  return <section><h1>Subnet calculator</h1>
    <label>IPv4 address <input value={ip} onChange={e => setIp(e.target.value)} /></label>
    <label>Prefix /{p} <input type="range" min="0" max="32" value={p} onChange={e => setP(+e.target.value)} /></label>
    <div className="bits" aria-label={`${p} network bits, ${32 - p} host bits`}>{Array.from({ length: 32 }, (_, i) => <i key={i} className={i < p ? 'n' : ''} />)}</div>
    {r ? <dl>{Object.entries(r).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl> : <p role="alert">Enter four numbers from 0 to 255, such as 10.0.0.1.</p>}
  </section>;
}

function App() {
  const [hash, setHash] = useState(location.hash), [done, setDone] = useState(load), [msg, setMsg] = useState('');
  const [scores, setScores] = useState(loadScores);
  useEffect(() => { try { localStorage.setItem(SCORES, JSON.stringify(scores)); } catch { setMsg('Scores cannot be saved in this browser.'); } }, [scores]);
  const onScore = (id: number, n: number) => setScores(s => ({ ...s, [id]: Math.max(n, s[id] ?? 0) }));
  useEffect(() => { const f = () => setHash(location.hash); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch { setMsg('Progress cannot be saved in this browser.'); } }, [done]);
  const m = modules.find(x => hash === `#/module/${x.id}`);
  const next = modules.find(x => !done.includes(x.id));
  const exportIt = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, done, scores })])); a.download = 'progress.json'; a.click(); };
  const importIt = async (f?: File) => { if (!f) return; try { const d = JSON.parse(await f.text()); if (d.version !== 1 || !valid(d.done) || (d.scores !== undefined && !okScores(d.scores))) throw 0; setDone(d.done); setScores(d.scores ?? {}); setMsg('Progress imported.'); } catch { setMsg('That file is not a NetAcademy progress file.'); } };
  return <>
    <nav><a href="#/">Roadmap</a><a href="#/subnet">Subnet calculator</a></nav>
    <main>{hash === '#/subnet' ? <Calculator /> : m ? <section>
      <h1>{m.id}. {m.title}</h1>
      <p>Recommended first: {m.pre.length ? m.pre.map(i => <a key={i} href={`#/module/${i}`}>Module {i} </a>) : 'nothing, start here'}</p>
      {lessons[m.id] ? <LessonView key={m.id} id={m.id} lesson={lessons[m.id]} best={scores[m.id]} onScore={onScore} /> : <p>The lesson for this module is not written yet.</p>}
      <button onClick={() => setDone(done.includes(m.id) ? done.filter(i => i !== m.id) : [...done, m.id])}>{done.includes(m.id) ? 'Unmark as studied' : 'Mark as studied'}</button>
    </section> : <>
      <h1>Networking roadmap</h1>
      <p>{done.length} of {modules.length} modules studied. {next && <a href={`#/module/${next.id}`}>Continue with module {next.id}</a>}</p>
      <progress value={done.length} max={modules.length} />
      {phases.map(p => <section key={p.name}><h2>{p.name}</h2><ol>{p.modules.map(x => <li key={x.id} value={x.id} className={done.includes(x.id) ? 'done' : ''}><a href={`#/module/${x.id}`}>{x.title}</a></li>)}</ol></section>)}
      <button onClick={exportIt}>Export progress</button> <label>Import progress <input type="file" accept=".json" onChange={e => importIt(e.target.files?.[0])} /></label>
    </>}<p role="status">{msg}</p></main>
  </>;
}
createRoot(document.getElementById('root')!).render(<App />);
