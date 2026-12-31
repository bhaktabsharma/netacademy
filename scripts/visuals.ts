import { existsSync, writeFileSync } from 'node:fs';
import { lessons } from '../src/content/index';
import { visuals } from '../src/content/visuals';

const errors: string[] = [], rows: string[] = [], lists: string[] = [];
for (const [id, map] of Object.entries(visuals)) for (const [h, items] of Object.entries(map)) {
  if (!lessons[+id]?.sections.some(s => s.h === h)) errors.push(`${id}: no section "${h}"`);
  for (const v of items) {
    if (!v.alt.trim() || !v.caption.trim()) errors.push(`${id}/${h}: missing alt or caption`);
    if (v.type === 'net' && v.links.some(([a, b]) => [a, b].some(e => !v.nodes.some(n => n[0] === e)))) errors.push(`${id}/${h}: link to unknown node`);
    if (v.type === 'image' && !existsSync(`public/${v.src}`)) errors.push(`${id}/${h}: missing ${v.src}`);
  }
}
for (const [id, l] of Object.entries(lessons)) {
  const topics = l.sections.filter(s => !/^(Objectives|Prerequisites|Summary)$/.test(s.h));
  const n = topics.reduce((a, s) => a + (s.visuals?.length ?? 0), 0);
  rows.push(`| ${id} | ${topics.length} | ${n} | ${n >= 3 ? 'meets minimum' : 'incomplete'} |`);
  if (n < 3) errors.push(`${id}: only ${n} visuals, needs 3`);
  lists.push(`\n## Module ${id}\n` + topics.map(s => `- [${s.visuals ? 'x' : ' '}] ${s.h}`).join('\n'));
}
writeFileSync('VISUAL_MANIFEST.md', `# Visual manifest\n\nCounts cover the new data-driven visuals only, not the older built-in widgets.\n\n| Module | Topics | Visuals | Status |\n|---|---|---|---|\n${rows.join('\n')}\n${lists.join('\n')}\n`);
if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
console.log(`${rows.filter(r => r.includes('meets')).length}/${rows.length} modules meet the minimum`);
