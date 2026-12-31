import type { Question } from '../content/types';
const norm = (s: string) => s.trim().toLowerCase().replace(/,/g, '').replace(/\s*%$/, '');
export const correct = (q: Question, r: number[] | string = []) => typeof q.a === 'string'
  ? typeof r === 'string' && norm(r) === norm(q.a)
  : Array.isArray(r) && r.length === q.a.length && q.a.every(i => r.includes(i));
