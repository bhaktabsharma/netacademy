import { expect, test } from 'vitest';
import { correct } from './grade';
import { lessons } from '../content';
test('grading', () => {
  const multi = { s: '', q: '', o: ['a', 'b', 'c'], a: [0, 2], why: '' };
  expect(correct(multi, [2, 0])).toBe(true);
  expect(correct(multi, [0])).toBe(false);
  expect(correct({ ...multi, a: '15' }, ' 15 ')).toBe(true);
  expect(correct(multi)).toBe(false);
});
test('all 41 modules have content', () => expect(Object.keys(lessons)).toHaveLength(41));
test('every lesson has valid answer keys and revision links', () => {
  for (const lesson of Object.values(lessons)) for (const q of lesson.quiz) {
    expect(lesson.sections.some(s => s.h === q.s)).toBe(true);
    if (Array.isArray(q.a)) q.a.forEach(i => expect(q.o?.[i]).toBeDefined());
  }
});
