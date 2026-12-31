import { expect, it } from 'vitest';
import { labs } from './labs';
import { modules } from './curriculum';
import { subnet } from '../utils/ipv4';

const split = (a: string) => { const [ip, p] = a.split('/'); return subnet(ip, +p)!; };

it('labs have consistent addressing', () => {
  for (const l of labs) {
    expect(modules.some(m => m.id === l.module)).toBe(true);
    const rows = l.addresses.map(r => r.split('|'));
    for (const [, , addr, gw] of rows) {
      expect(split(addr)).toBeTruthy();
      if (gw) expect(rows.some(r => r[2] === `${gw}/${addr.split('/')[1]}` && split(r[2]).network === split(addr).network), `${l.id} ${gw}`).toBe(true);
    }
    for (const [, ip, mask] of l.solution.matchAll(/ip address (\S+) (\S+)/g))
      expect(rows.some(r => r[2].startsWith(`${ip}/`) && split(r[2]).mask === mask), `${l.id} ${ip}`).toBe(true);
  }
});
