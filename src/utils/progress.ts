export const cleanDone = (v: number[]) => [...new Set(v)];
/** Drops unknown modules and caps each score at its quiz length. */
export const cleanScores = (s: Record<string, number>, max: (id: number) => number): Record<string, number> =>
  Object.fromEntries(Object.entries(s).flatMap(([id, n]) => max(+id) ? [[id, Math.min(n, max(+id))]] : []));
