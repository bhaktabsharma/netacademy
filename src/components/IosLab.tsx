import { useEffect, useRef, useState } from 'react';
import { exec, factory, help, MISSIONS, prompt, type Device, type Kind } from '../utils/ios';

const key = (k: Kind) => `netacademy:ios:${k}`;
const load = (kind: Kind): Device => {
  try {
    const d = JSON.parse(localStorage.getItem(key(kind)) ?? 'null');
    if (d?.kind === kind && [d.cfg, d.startup].every(c => c?.ifaces && c.vlans && Array.isArray(c.routes))) { d.cfg.acls ??= {}; d.startup.acls ??= {}; return { ...d, mode: 'exec' }; }
  } catch {}
  return factory(kind);
};

function Session({ kind }: { kind: Kind }) {
  const [d, setD] = useState(() => load(kind)), [log, setLog] = useState<string[]>([]), [cmd, setCmd] = useState('');
  const history = useRef<string[]>([]), at = useRef(0), box = useRef<HTMLDivElement>(null);
  useEffect(() => { try { localStorage.setItem(key(kind), JSON.stringify(d)); } catch {} }, [d, kind]);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [log]);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const r = exec(d, cmd);
    setD(r.device); setLog(l => [...l, `${prompt(d)} ${cmd}`, ...(r.out ? [r.out] : [])]);
    if (cmd.trim()) history.current.push(cmd);
    at.current = history.current.length; setCmd('');
  };
  const type = (v: string) => {
    if (!v.endsWith('?')) return setCmd(v);
    const text = v.slice(0, -1); setLog(l => [...l, `${prompt(d)} ${v}`, help(d, text)]); setCmd(text);
  };
  const arrows = (e: React.KeyboardEvent) => {
    if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
    e.preventDefault();
    at.current = Math.max(0, Math.min(history.current.length, at.current + (e.key === 'ArrowUp' ? -1 : 1)));
    setCmd(history.current[at.current] ?? '');
  };
  return <><div className="term" ref={box}><div role="log">{log.join('\n')}</div>
    <form onSubmit={submit}><span>{prompt(d)}</span><input aria-label="IOS command" autoCapitalize="off" autoComplete="off" spellCheck={false} value={cmd} onChange={e => type(e.target.value)} onKeyDown={arrows} /></form></div>
    <button onClick={() => { setD(factory(kind)); setLog([]); history.current = []; at.current = 0; }}>Erase and reset device</button>
    <h2>Tasks</h2>{MISSIONS[kind].map(([task, hint, why, done]) => { const ok = done(d.cfg, d.startup); return <details key={task}><summary>{ok ? '✅ ' : '⬜ '}{task}</summary>Hint: {hint}.{ok && <p className="ok">{why}</p>}</details>; })}</>;
}

export function IosLab() {
  const [kind, setKind] = useState<Kind>('router');
  return <section><h1>Cisco CLI practice</h1><p>A training emulator of a small part of IOS, not Cisco software. Type <code>?</code> for help and use the arrow keys for history.</p>
    <div role="group" aria-label="Device">{(['router', 'switch'] as Kind[]).map(k => <button key={k} aria-pressed={k === kind} onClick={() => setKind(k)}>{k === 'router' ? 'Router' : 'Switch'}</button>)}</div>
    <Session key={kind} kind={kind} /></section>;
}
