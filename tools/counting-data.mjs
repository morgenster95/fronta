// Podklady pro Counting Reel z aktuálního stavu: skutečné členění obou stran (roty, čety, role) a texty hlasu. Spustit těsně před renderem (make-reel.sh to dělá sám).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadTheme, loadState } from './lib.mjs';
const { theme } = loadTheme(), s = loadState(theme);
const ONE = 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split(' '), TEN = 'x x twenty thirty forty fifty sixty seventy eighty ninety'.split(' ');
const words = (n) => (n < 20 ? ONE[n] : n < 100 ? TEN[Math.floor(n / 10)] + (n % 10 ? `-${ONE[n % 10]}` : '') : n < 1000 ? `${ONE[Math.floor(n / 100)]} hundred${n % 100 ? ` ${words(n % 100)}` : ''}` : `${words(Math.floor(n / 1000))} thousand${n % 1000 ? ` ${words(n % 1000)}` : ''}`);
const cap = (t) => t[0].toUpperCase() + t.slice(1), num = (n) => n.toLocaleString('en-US');
const size = (p) => Object.values(p).reduce((a, b) => a + b, 0), csize = (c) => c.platoons.reduce((a, p) => a + size(p), 0);
const sides = [0, 1].map((F) => {
  const comp = new Map(), L = s.soldiers.filter((x) => x.status !== 'fallen' && x.faction === F);
  for (const x of L) { const m = /^(\d+)\w+ Platoon, (\d+)\w+ Company$/.exec(x.unit || ''); if (!m) throw new Error(`voják bez jednotky: ${x.handle}`); const c = comp.get(+m[2]) || comp.set(+m[2], new Map()).get(+m[2]); const p = c.get(+m[1]) || c.set(+m[1], {}).get(+m[1]); p[x.archetype] = (p[x.archetype] || 0) + 1; }
  let companies = [...comp].sort((a, b) => a[0] - b[0]).map(([n, ps]) => ({ n, platoons: [...ps].sort((a, b) => a[0] - b[0]).map(([, r]) => r) }));
  // první rota v obraze: 4 čety a jedna z nich přesně 30, aby seděla čísla 20 a 60
  const hero = companies.find((c) => c.platoons.length === 4 && c.platoons.some((p) => size(p) === 30 && p.rifleman));
  if (!hero) throw new Error('žádná rota se 4 četami a četou o 30 vojácích');
  companies = [hero, ...companies.filter((c) => c !== hero)];
  return { total: L.length, companies };
});
const two = csize(sides[0].companies[0]) + csize(sides[1].companies[0]), total = sides[0].total + sides[1].total;
fs.writeFileSync(path.join(ROOT, 'marketing/reels/counting.data.json'), JSON.stringify({ day: s.day + (theme.dayShift ?? 0), total, two, sides }) + '\n');
// [čas nejdřív, věta hlasu, klíč, text v obraze (*slovo* = zlaté)]
const JOIN = '*COMMENT*|HEGEMONY OR CONCORD';
const lines = [[0.15, 'Comment Hegemony, or Concord.', 'join', JOIN], [2.1, 'One comment. One soldier.', 'one', '*1* COMMENT|*1* SOLDIER'], [4.0, 'With a name, and a diary.', 'name', 'A *NAME*|AND A *DIARY*'],
  [5.8, 'Twenty soldiers.', 'squad', '*20*|SOLDIERS'], [7.3, 'Sixty.', 'platoon', '*60*|SOLDIERS'], [8.6, `${cap(words(two))}.`, 'company', `*${two}*|SOLDIERS`], [10.8, `${cap(words(total))}.`, 'total', `*${num(total)}*|SOLDIERS`],
  [13.6, 'Two armies. One front.', 'sides', '*2* ARMIES|*1* FRONT'], [15.6, 'Which side are you on?', 'cta', JOIN]];
fs.writeFileSync(path.join(ROOT, 'marketing/reels/counting.script.json'), JSON.stringify({ seconds: 19, auto: true, drums: ['one', [], 'end'], _: 'Counting Reel (uživatel 28. 12.: kratší, výzva hned, dvě strany, naše titulky a hlas); čísla doplňuje tools/counting-data.mjs', text: Object.fromEntries(lines.map((l) => [l[2], l[3]])), lines: lines.map((l) => l.slice(0, 3)) }, null, 1) + '\n');
console.log(`Day ${s.day - 1}: ${sides.map((q) => `${q.total} v ${q.companies.length} rotách`).join(' + ')} = ${total}; dvě roty ${two}`);
