// Dry run opravy míst zranění ve starých zápisech (engine/roster.js fixWoundParts): ukáže počty a příklady, nic neukládá.
//   node tools/fix-wound-parts.mjs            stav z origin/main
import { execFileSync } from 'node:child_process';
import { ROOT, loadTheme, stateFromGit } from './lib.mjs';
import { fixWoundParts } from '../engine/roster.js';
execFileSync('git', ['fetch', '-q', 'origin', 'main'], { cwd: ROOT });
const { story } = loadTheme();
const r = fixWoundParts(stateFromGit('origin/main'), story, { dry: true });
console.log({ soldiers: r.soldiers, entries: r.entries, marks: r.marks });
for (const x of r.samples) console.log(`\n@${x.handle} den ${x.day}\n  PŘED: ${x.from}\n  PO:   ${x.to}`);
