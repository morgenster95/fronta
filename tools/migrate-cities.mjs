// Jednorázově (13. 12., pokyn uživatele): domovská města jen z bible (docs/canon/CITIES.md). Každému vojákovi vylosuje nové město podle strany,
// přepíše bg.home a ve VŠECH jeho zápisech nahradí staré město novým (výjimka z pravidla nedotknutelných deníků, výslovný pokyn uživatele).
import fs from 'node:fs';
import path from 'node:path';
import { ROOT, loadTheme } from './lib.mjs';
import { makeBackground } from '../engine/story.js';
import { hashString } from '../engine/rng.js';
const { story } = loadTheme();
const OLD = ['Coldwater','Ashford Vale','Lindenbruck','Marrow Fen','Port Abel','Greyhallow','Oakmere','Tannenfeld','Brennmoor','Saint-Lune','Old Harrow','Kesselby','Wyvern Cross','Halden','Rosenau','Millbank','Varenne','Stoneyford','Dunmarrow','Esterhaus','Belmonte','Northwick'];
const lists = story.background.homesByFaction;
const sf = path.join(ROOT, 'data', 'state.json');
const st = JSON.parse(fs.readFileSync(sf, 'utf8'));
const map = {}; // handle → { oldHome, newHome, faction }
for (const s of st.soldiers) {
  if (!s.bg) continue;
  const old = s.bg.home;
  if (!OLD.includes(old)) continue; // už nové
  const nw = makeBackground(s, story).home;
  map[s.handle] = { old, nw, f: s.faction };
  s.bg.home = nw;
}
fs.writeFileSync(sf, JSON.stringify(st));
const rx = new RegExp(`\\b(${OLD.map((o) => o.replace(/[-]/g, '\\-')).join('|')})\\b`, 'g');
const dir = path.join(ROOT, 'data', 'state-records');
let files = 0, repl = 0;
for (const fn of fs.readdirSync(dir)) {
  const fp = path.join(dir, fn);
  const rec = JSON.parse(fs.readFileSync(fp, 'utf8'));
  for (const [h, arr] of Object.entries(rec)) {
    const m = map[h]; if (!m || !Array.isArray(arr)) continue;
    const pool = lists[m.f];
    for (const e of arr) for (let i = 0; i < e.length; i++) if (typeof e[i] === 'string') {
      e[i] = e[i].replace(rx, (t) => { repl++; if (t === m.old) return m.nw; const alt = pool.filter((c) => c !== m.nw); return alt[hashString(`${h}|${t}`) % alt.length]; });
    }
  }
  fs.writeFileSync(fp, JSON.stringify(rec)); files++;
}
console.log('vojáků', Object.keys(map).length, 'souborů', files, 'náhrad', repl);
