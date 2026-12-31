import { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { phases, modules } from './data/curriculum';
import { subnet } from './utils/ipv4';
import './styles.css';
import { LessonView } from './components/Lesson';
import { lessons } from './content';
import { Exam } from './components/Exam';
import { Glossary } from './components/Glossary';
import { Device } from './components/Device';
import { cleanDone, cleanScores } from './utils/progress';
import { search } from './utils/search';
import { Playground } from './components/Playground';
import { Captures } from './components/Captures';
import { IosLab } from './components/IosLab';
import { Labs } from './components/Labs';
import { labs } from './data/labs';
import { Tools } from './components/Tools';
import { Terminal } from './components/Terminal';

const loadTheme = () => { try { const t = localStorage.getItem('netacademy:theme'); if (t === 'light' || t === 'dark') return t; } catch {} return matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'; };
const go = (id: string) => { const el = document.getElementById(id); el?.focus({ preventScroll: true }); el?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); };

function Search() {
  const ref = useRef<HTMLDialogElement>(null), [q, setQ] = useState('');
  useEffect(() => { const f = (e: KeyboardEvent) => { const typing = /INPUT|TEXTAREA/.test((e.target as HTMLElement).tagName);
    if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') || (e.key === '/' && !typing)) { e.preventDefault(); if (!ref.current?.open) ref.current?.showModal(); } };
    addEventListener('keydown', f); return () => removeEventListener('keydown', f); }, []);
    const hits = search(q, modules, lessons);
  return <><button onClick={() => ref.current?.showModal()}>Search <kbd>/</kbd></button>
    <dialog ref={ref} aria-label="Search modules"><input type="search" autoFocus placeholder="Try OSPF, VLAN or ARP" aria-label="Search" value={q} onChange={e => setQ(e.target.value)} />
      {hits.map(h => <a key={h.id} href={`#/module/${h.id}`} onClick={() => { ref.current?.close(); if (h.section >= 0) setTimeout(() => go(`s${h.section}`), 100); }}>{h.id}. {h.title}{h.heading && <small> in {h.heading}</small>}</a>)}
      {q.trim() && !hits.length && <p>No module mentions that. Try a shorter term.</p>}
      <button onClick={() => ref.current?.close()}>Close</button></dialog></>;
}

const SCORES = 'netacademy:scores';
type Scores = Record<string, number>;
const okScores = (v: unknown): v is Scores => !!v && typeof v === 'object' && !Array.isArray(v) && Object.values(v).every(n => Number.isInteger(n) && n >= 0);
const loadScores = (): Scores => { try { const v = JSON.parse(localStorage.getItem(SCORES) ?? '{}'); return okScores(v) ? cleanScores(v, id => lessons[id]?.quiz.length ?? 0) : {}; } catch { return {}; } };

const KEY = 'netacademy:v1';
const valid = (v: unknown): v is number[] => Array.isArray(v) && v.every(i => modules.some(m => m.id === i));
const load = (): number[] => { try { const v = JSON.parse(localStorage.getItem(KEY) ?? '[]'); return valid(v) ? cleanDone(v) : []; } catch { return []; } };

function Calculator() {
  const [ip, setIp] = useState('192.168.1.130'), [p, setP] = useState(26);
  const r = subnet(ip, p);
  return <section><h1>Subnet calculator</h1>
    <label>IPv4 address <input value={ip} onChange={e => setIp(e.target.value)} /></label>
    <p>{[8, 16, 24, 26, 30].map(n => <button key={n} aria-pressed={p === n} onClick={() => setP(n)}>/{n}</button>)}</p>
    <label>Prefix /{p} <input type="range" min="0" max="32" value={p} onChange={e => setP(+e.target.value)} /></label>
    <div className="bits" aria-label={`${p} network bits, ${32 - p} host bits`}>{Array.from({ length: 32 }, (_, i) => <i key={i} className={i < p ? 'n' : ''}>{r ? (Number(ip.split('.')[i >> 3]) >> (7 - i % 8)) & 1 : ''}</i>)}</div>
    <p className="legend"><i className="n" />Network bits: {p}<i />Host bits: {32 - p}</p>
    {r ? <dl>{Object.entries(r).map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd><button onClick={() => navigator.clipboard?.writeText(String(v))} aria-label={`Copy ${k}`}>Copy</button></div>)}</dl> : <p role="alert">Enter four numbers from 0 to 255, such as 10.0.0.1.</p>}
  </section>;
}

function App() {
  const [hash, setHash] = useState(location.hash), [done, setDone] = useState(load), [msg, setMsg] = useState('');
  const [scores, setScores] = useState(loadScores);
  useEffect(() => { try { localStorage.setItem(SCORES, JSON.stringify(scores)); } catch { setMsg('Scores cannot be saved in this browser.'); } }, [scores]);
  const onScore = (id: number, n: number) => setScores(s => ({ ...s, [id]: Math.max(n, s[id] ?? 0) }));
  useEffect(() => { const f = () => setHash(location.hash); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, []);
  useEffect(() => { try { localStorage.setItem(KEY, JSON.stringify(done)); } catch { setMsg('Progress cannot be saved in this browser.'); } }, [done]);
  const [tab, setTab] = useState(-1);
  const weak = modules.filter(x => scores[x.id] !== undefined && !!lessons[x.id]?.quiz.length && scores[x.id] / lessons[x.id].quiz.length < 0.7);
  const [theme, setTheme] = useState(loadTheme);
  useEffect(() => { document.documentElement.dataset.theme = theme; }, [theme]);
  const toggle = () => { const t = theme === 'dark' ? 'light' : 'dark'; setTheme(t); try { localStorage.setItem('netacademy:theme', t); } catch {} };
  useEffect(() => { scrollTo(0, 0); }, [hash]);
  const pct = Math.round(done.length / modules.length * 100);
  const marks = Object.entries(scores).flatMap(([id, n]) => lessons[+id]?.quiz.length ? [Math.min(1, n / lessons[+id].quiz.length)] : []);
  const avg = marks.length ? `${Math.round(marks.reduce((a, b) => a + b, 0) / marks.length * 100)}%` : 'no quizzes yet';
  const m = modules.find(x => hash === `#/module/${x.id}`);
  const next = modules.find(x => !done.includes(x.id));
  const exportIt = () => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ version: 1, done, scores })])); a.download = 'progress.json'; a.click(); };
  const importIt = async (f?: File) => { if (!f) return; try { const d = JSON.parse(await f.text()); if (d.version !== 1 || !valid(d.done) || (d.scores !== undefined && !okScores(d.scores))) throw 0; setDone(cleanDone(d.done)); setScores(cleanScores(d.scores ?? {}, id => lessons[id]?.quiz.length ?? 0)); setMsg('Progress imported.'); } catch { setMsg('That file is not a NetAcademy progress file.'); } };
  return <>
    <header><a className="brand" href="#/"><svg width="28" height="28" viewBox="0 0 32 32" aria-hidden="true"><rect width="32" height="32" rx="7" fill="#0c1b33" /><path d="M16 8L7 23h18z" fill="none" stroke="#38bdf8" strokeWidth="2" /><g fill="#fbbf24"><circle cx="16" cy="8" r="3.5" /><circle cx="7" cy="23" r="3.5" /><circle cx="25" cy="23" r="3.5" /></g></svg>NetAcademy</a>
      <nav>{[['#/', 'Roadmap'], ['#/subnet', 'Subnet Calculator'], ['#/tools', 'Tools'], ['#/practice', 'Terminal'], ['#/ios', 'Cisco CLI'], ['#/labs', 'Labs'], ['#/pcap', 'Captures'], ['#/playground', 'Playground'], ['#/exam', 'Exams'], ['#/glossary', 'Glossary']].map(([h, t]) => <a key={h} href={h} aria-current={(hash || '#/') === h ? 'page' : undefined}>{t}</a>)}</nav>
      <Search /><button onClick={toggle}>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</button></header>
    <main>{hash === '#/subnet' ? <Calculator /> : hash === '#/playground' ? <Playground /> : hash === '#/pcap' ? <Captures /> : hash === '#/ios' ? <IosLab /> : hash === '#/labs' ? <Labs /> : hash === '#/tools' ? <Tools /> : hash === '#/glossary' ? <Glossary /> : hash === '#/exam' ? <Exam /> : hash === '#/practice' ? <Terminal /> : m ? <section>
      <h1>{m.id}. {m.title}</h1>
      <p>Recommended first: {m.pre.length ? m.pre.map(i => <a className="pill" key={i} href={`#/module/${i}`}>Module {i} </a>) : 'nothing, start here'}</p>
      <div className="lesson"><aside className="toc" aria-label="On this page">{lessons[m.id]?.sections.map((s, i) => <button key={s.h} onClick={() => go(`s${i}`)}>{s.h}</button>)}</aside><div>
      {labs.some(l => l.module === m.id) && <p><a className="pill" href="#/labs">A practical lab covers this module</a></p>}
      {lessons[m.id] ? <LessonView key={m.id} id={m.id} lesson={lessons[m.id]} best={scores[m.id]} onScore={onScore} /> : <p>The lesson for this module is not written yet.</p>}
      <button onClick={() => setDone(done.includes(m.id) ? done.filter(i => i !== m.id) : [...done, m.id])}>{done.includes(m.id) ? 'Unmark as studied' : 'Mark as studied'}</button>
      <div className="pager">{[-1, 1].map(d => { const x = modules[modules.indexOf(m) + d]; return x ? <a key={d} className="pill" href={`#/module/${x.id}`}>{d < 0 ? 'Previous' : 'Next'}: {x.title}</a> : <span key={d} />; })}</div>
      </div></div>
    </section> : <>
      <div className="hero"><div className="ring" style={{ '--p': pct } as React.CSSProperties}>{pct}%</div><div>
        <h1>Networking roadmap</h1><p>{done.length} of {modules.length} modules studied. Quiz average: {avg}.</p>
        {next && <a className="cta" href={`#/module/${next.id}`}>Continue module {next.id}</a>} <a className="pill" href="#/practice">Practice in the terminal</a>
        <svg className="net" viewBox="0 0 280 40" aria-hidden="true"><line x1="20" y1="20" x2="260" y2="20" />{(['host', 'switch', 'router', 'server'] as const).map((k, i) => <Device key={k} kind={k} x={20 + i * 80} y={20} />)}</svg></div></div>
      {weak.length > 0 && <p className="weak">Revisit these (best quiz below 70%): {weak.map(x => <a key={x.id} className="pill" href={`#/module/${x.id}`}>{x.title}</a>)}</p>}
      <div role="group" aria-label="Phase">{['All phases', ...phases.map(p => p.name)].map((t, i) => <button key={t} aria-pressed={tab === i - 1} onClick={() => setTab(i - 1)}>{t}</button>)}</div>
      {phases.filter((_, i) => tab < 0 || i === tab).map(p => <section key={p.name}><h2>{p.name}</h2><progress aria-label={`${p.name} progress`} value={p.modules.filter(x => done.includes(x.id)).length} max={p.modules.length} />
        <div className="grid">{p.modules.map(x => <a key={x.id} className={done.includes(x.id) ? 'card done' : 'card'} href={`#/module/${x.id}`}><small>Module {x.id}</small><b>{x.title}</b>
          <small>{done.includes(x.id) ? 'Studied' : 'Not studied'}{scores[x.id] !== undefined && lessons[x.id] ? `, best quiz ${scores[x.id]}/${lessons[x.id].quiz.length}` : ''}</small></a>)}</div></section>)}
      <button onClick={exportIt}>Export progress</button> <label>Import progress <input type="file" accept=".json" onChange={e => { importIt(e.target.files?.[0]); e.target.value = ''; }} /></label>
    </>}<p role="status">{msg}</p></main>
  </>;
}
createRoot(document.getElementById('root')!).render(<App />);
