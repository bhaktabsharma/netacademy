import { toInt } from './ipv4';
export type Route = { prefix: string; len: number; via: string };
// null: bad input. undefined: no matching route.
export function lookup(routes: Route[], dest: string) {
  const d = toInt(dest);
  if (d === null) return null;
  return routes.filter(r => { const size = 2 ** (32 - r.len); return Math.floor(d / size) === Math.floor(toInt(r.prefix)! / size); })
    .sort((a, b) => b.len - a.len)[0];
}
