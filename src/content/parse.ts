import type { Lesson, Question } from './types';
export function parse(src: string): Lesson {
  const sections: Lesson['sections'] = [], quiz: Question[] = [], challenge = { task: '', hints: [] as string[], solution: '' };
  let cur!: Lesson['sections'][number];
  for (const line of src.trim().split('\n')) {
    const tag = line.slice(0, 2), x = line.slice(2);
    if (tag === '= ') sections.push(cur = { h: x });
    else if (tag === '- ') (cur.list ??= []).push(x);
    else if (tag === '| ') (cur.table ??= []).push(x);
    else if (tag === '> ') (cur.steps ??= []).push(x);
    else if (tag === '$ ') cur.code = cur.code ? `${cur.code}\n${x}` : x;
    else if (tag === 'C ') challenge.task = x;
    else if (tag === 'H ') challenge.hints.push(x);
    else if (tag === 'S ') challenge.solution = x;
    else if (tag === '? ') { const [s, q, why, right, ...o] = x.split(' # '), at = [...q].reduce((h, ch) => (h * 31 + ch.charCodeAt(0)) >>> 0, 7) % (o.length + 1); o.splice(at, 0, right); quiz.push({ s, q, o, a: [at], why }); }
    else if (tag === '! ') { const [s, q, why, a] = x.split(' # '); quiz.push({ s, q, a, why }); }
    else (cur.p ??= []).push(line);
  }
  return { sections, challenge, quiz };
}
