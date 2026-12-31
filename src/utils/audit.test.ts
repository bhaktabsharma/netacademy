import { expect, it } from 'vitest';
import { cleanDone, cleanScores } from './progress';
import { correct } from './grade';
import { toInt } from './ipv4';
import { search } from './search';

it('cleans imported progress', () => {
  expect(cleanDone([1, 1, 2])).toEqual([1, 2]);
  expect(cleanScores({ 1: 999, 99: 3 }, id => id === 1 ? 10 : 0)).toEqual({ 1: 10 });
});
it('accepts common number formats', () => {
  expect(correct({ s: '', q: '', a: '1000', why: '' }, '1,000')).toBe(true);
  expect(correct({ s: '', q: '', a: '10', why: '' }, '10 %')).toBe(true);
});
it('rejects ambiguous leading zeros', () => expect(toInt('192.168.010.1')).toBeNull());
it('does not match internal field names', () => expect(search('steps', [{ id: 1, title: 'A' }], { 1: { sections: [{ h: 'B', steps: ['go'] }], quiz: [] } })).toEqual([]));
