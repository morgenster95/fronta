// Co už bylo o tématu napsáno? Prohledá noviny (kronika), zprávy ze světa, oznámení, lore dokumenty a CANON.
//   node tools/lore-grep.mjs Kharsun Zahran harbour
// Používá skill lore-check; spouštěj PŘED psaním příběhu, zprávy ze světa, scénáře videa nebo postu.
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadState } from './lib.mjs';

const terms = process.argv.slice(2).map((t) => t.toLowerCase());
if (!terms.length) { console.error('použití: node tools/lore-grep.mjs <slovo> [další…]'); process.exit(1); }
const hit = (s) => s && terms.some((t) => String(s).toLowerCase().includes(t));
const out = [];
const show = (src, text) => out.push(`- [${src}] ${String(text).replace(/\s+/g, ' ').slice(0, 330)}`);

const state = await loadState();
for (const c of state.chronicle || []) for (const b of c.blocks || []) if (hit(b.h) || hit(b.text)) show(`noviny Day ${c.day - 1}${b.kind ? ' ' + b.kind : ''} „${b.h}“`, b.text);

const theme = JSON.parse(fs.readFileSync(path.join(ROOT, 'themes/front-ww1/theme.json'), 'utf8'));
for (const a of theme.announce || []) if (hit(JSON.stringify(a))) show(`oznámení ${a.id || ''}`, a.text || JSON.stringify(a));

const story = JSON.parse(fs.readFileSync(path.join(ROOT, 'themes/front-ww1/story.json'), 'utf8'));
const walk = (o, p) => { if (typeof o === 'string') { if (hit(o)) show(`story.json ${p}`, o); } else if (o && typeof o === 'object') for (const [k, v] of Object.entries(o)) walk(v, `${p}.${k}`); };
walk(story.world, 'world');

for (const f of ['CANON.md', 'LORE.md', 'LEADERS.md', 'WORLD_NEWS.md', 'THIRD_POWER.md', 'MECHANICS.md']) {
  const fp = path.join(ROOT, 'docs', f);
  if (!fs.existsSync(fp)) continue;
  fs.readFileSync(fp, 'utf8').split('\n').forEach((l, i) => { if (hit(l)) show(`docs/${f}:${i + 1}`, l); });
}
console.log(out.length ? out.join('\n') : 'Nic nenalezeno (téma je nové, nebo hledej jiné slovo).');
console.log(`\n${out.length} zásahů pro: ${terms.join(', ')}`);
