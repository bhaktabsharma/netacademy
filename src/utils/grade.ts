import type { Question } from '../content/types';
export const correct = (q: Question, r: number[] | string = []) => typeof q.a === 'string'
  ? typeof r === 'string' && r.trim().toLowerCase() === q.a.toLowerCase()
  : Array.isArray(r) && r.length === q.a.length && q.a.every(i => r.includes(i));
