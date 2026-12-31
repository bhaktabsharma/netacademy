import { expect, it } from 'vitest';
import { buildExam, review } from './exam';

const q = (s: string, a: string) => ({ s, q: s, a, why: '' });
const bank = { 1: { sections: [], quiz: [q('a', '1'), q('b', '2')] }, 2: { sections: [], quiz: [q('c', '3')] } };

it('limits an exam to the chosen modules in order', () => {
  expect(buildExam(bank, [2, 1], 10).map(x => x.module)).toEqual([1, 1, 2]);
  expect(buildExam(bank, [2], 10)).toHaveLength(1);
  expect(buildExam(bank, [1, 2], 2)).toHaveLength(2);
});
it('scores unanswered as wrong and lists the weakest module first', () => {
  const r = review(buildExam(bank, [1, 2], 3), { 2: 'wrong' });
  expect(r.score).toBe(0);
  expect(r.revise[0]).toEqual({ module: 1, wrong: 2, topics: expect.any(Array) });
});
