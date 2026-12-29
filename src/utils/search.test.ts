import { expect, it } from 'vitest';
import { search } from './search';

const mods = [{ id: 1, title: 'Basics' }, { id: 2, title: 'OSPF' }];
const lessons = { 1: { sections: [{ h: 'Intro' }, { h: 'Routing', p: ['OSPF picks paths'] }], quiz: [] } };

it('ranks titles first and points to the matching section', () => {
  const r = search('ospf', mods, lessons);
  expect(r.map(h => [h.id, h.section])).toEqual([[2, -1], [1, 1]]);
  expect(search('  ', mods, lessons)).toEqual([]);
});
