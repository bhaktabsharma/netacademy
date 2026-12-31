import { useEffect, useState } from 'react';
import { lessons } from '../content';
import { modules, phases } from '../data/curriculum';
import { buildExam, review, type ExamQuestion } from '../utils/exam';
import { QuestionCard } from './Lesson';

export function Exam() {
  const [scope, setScope] = useState(-1), [count, setCount] = useState(10), [timed, setTimed] = useState(false);
  const [qs, setQs] = useState<ExamQuestion[]>(), [answers, setAnswers] = useState<Record<number, number[] | string>>({});
  const [sent, setSent] = useState(false), [end, setEnd] = useState(0), [left, setLeft] = useState(0);

  const start = () => {
    const set = buildExam(lessons, (scope < 0 ? modules : phases[scope].modules).map(m => m.id), count);
    setQs(set); setAnswers({}); setSent(false);
    setEnd(timed ? Date.now() + set.length * 60000 : 0); setLeft(set.length * 60);
    scrollTo(0, 0);
  };
  // Uses a deadline, so a background tab cannot stretch the time limit.
  useEffect(() => {
    if (!end || sent) return;
    const tick = setInterval(() => { const s = Math.max(0, Math.ceil((end - Date.now()) / 1000)); setLeft(s); if (!s) setSent(true); }, 500);
    return () => clearInterval(tick);
  }, [end, sent]);

  if (!qs) return <section><h1>Exams</h1><p>Questions come from the module quizzes. Module scores are not changed.</p>
    <p><label>Coverage <select value={scope} onChange={e => setScope(+e.target.value)}><option value={-1}>All phases (comprehensive)</option>{phases.map((p, i) => <option key={p.name} value={i}>{p.name}</option>)}</select></label></p>
    <p><label>Questions <select value={count} onChange={e => setCount(+e.target.value)}>{[10, 20, 40].map(n => <option key={n}>{n}</option>)}</select></label></p>
    <p><label><input type="checkbox" checked={timed} onChange={e => setTimed(e.target.checked)} /> Timed, one minute per question</label></p>
    <button className="cta" onClick={start}>Start exam</button></section>;

  const result = sent ? review(qs, answers) : null;
  return <section><h1>Exam</h1>
    {end > 0 && !sent && <p className="clock" role="timer">Time left {Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</p>}
    {result && <div role="status"><h2>Score: {result.score} of {qs.length} ({Math.round(result.score / qs.length * 100)}%)</h2>
      {result.revise.length ? <><p>Revise these, most missed first. Links open in a new tab.</p><ul>{result.revise.map(r => <li key={r.module}><a href={`#/module/${r.module}`} target="_blank" rel="noreferrer">{modules.find(m => m.id === r.module)?.title}</a>: {r.wrong} missed ({r.topics.join(', ')})</li>)}</ul></> : <p>Every answer was correct.</p>}</div>}
    {qs.map((q, i) => <QuestionCard key={`${q.module}-${q.q}`} q={q} i={i} value={answers[i]} sent={sent} onChange={v => setAnswers(a => ({ ...a, [i]: v }))} />)}
    {sent ? <button onClick={() => setQs(undefined)}>New exam</button> : <button className="cta" onClick={() => { setSent(true); scrollTo(0, 0); }}>Submit answers</button>}
  </section>;
}
