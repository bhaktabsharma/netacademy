import type { Lesson } from '../content/types';

export type Hit = { id: number; title: string; section: number; heading: string };

/** Title matches rank first, then section headings, then section text. */
export function search(query: string, mods: { id: number; title: string }[], lessons: Record<number, Lesson>): Hit[] {
  const k = query.trim().toLowerCase();
  if (!k) return [];
  return mods.flatMap(m => {
    const secs = lessons[m.id]?.sections ?? [], inTitle = m.title.toLowerCase().includes(k);
    let i = secs.findIndex(s => s.h.toLowerCase().includes(k)), rank = 1;
    if (i < 0) { i = secs.findIndex(s => Object.values(s).flat().join(' ').toLowerCase().includes(k)); rank = 2; }
    if (!inTitle && i < 0) return [];
    return [{ id: m.id, title: m.title, section: inTitle ? -1 : i, heading: inTitle ? '' : secs[i].h, rank: inTitle ? 0 : rank }];
  }).sort((a, b) => a.rank - b.rank).slice(0, 10);
}
