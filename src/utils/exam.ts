import { correct } from './grade';
import type { Lesson, Question } from '../content/types';

export type ExamQuestion = Question & { module: number };

/** Random questions from the chosen modules, ordered from early modules to later ones. */
export function buildExam(lessons: Record<number, Lesson>, ids: number[], count: number, random = Math.random): ExamQuestion[] {
  const all = ids.flatMap(module => (lessons[module]?.quiz ?? []).map(q => ({ ...q, module })));
  for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(random() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
  return all.slice(0, count).sort((a, b) => a.module - b.module);
}

/** Score plus the modules to revise, most missed first. Unanswered counts as wrong. */
export function review(questions: ExamQuestion[], answers: Record<number, number[] | string>) {
  const missed = new Map<number, string[]>();
  let score = 0;
  questions.forEach((q, i) => {
    if (correct(q, answers[i])) score++;
    else missed.set(q.module, [...(missed.get(q.module) ?? []), q.s]);
  });
  const revise = [...missed].sort((a, b) => b[1].length - a[1].length).map(([module, t]) => ({ module, wrong: t.length, topics: [...new Set(t)] }));
  return { score, revise };
}
