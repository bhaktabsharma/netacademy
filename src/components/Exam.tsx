import { useState } from 'react';
import { lessons } from '../content';
import type { Lesson } from '../content/types';
import { Quiz } from './Lesson';

/** Ten random questions, ordered from early modules to later ones. */
const build = (): Lesson => {
  const all = Object.entries(lessons).flatMap(([id, l]) => l.quiz.map(q => ({ ...q, s: `${q.s} (module ${id})`, id: +id })));
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return { sections: [], quiz: all.slice(0, 10).sort((a, b) => a.id - b.id) };
};

export function Exam() {
  const [set, setSet] = useState(() => ({ n: 0, lesson: build() }));
  return <section><h1>Practice exam</h1><p>Ten questions across the curriculum. Scores here do not change module scores.</p>
    <button onClick={() => setSet({ n: set.n + 1, lesson: build() })}>New set of questions</button>
    <Quiz key={set.n} id={0} lesson={set.lesson} onScore={() => {}} /></section>;
}
