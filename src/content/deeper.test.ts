import { expect, it } from 'vitest';
import { lessons } from './index';

it('deepened lessons have troubleshooting and valid review targets', () => {
  for (const id of Object.keys(lessons).map(Number)) {
    const l = lessons[id], heads = l.sections.map(s => s.h);
    expect(heads.some(h => h.startsWith('Troubleshooting'))).toBe(true);
    expect(l.quiz.length).toBeGreaterThanOrEqual(8);
    for (const q of l.quiz.slice(-4)) expect(heads).toContain(q.s);
  }
});

it('has no repeated question within a module', () => {
  for (const [id, l] of Object.entries(lessons)) expect(new Set(l.quiz.map(q => q.q)).size, `module ${id}`).toBe(l.quiz.length);
});
