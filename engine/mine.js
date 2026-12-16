// Mina pod frontou (odměna kóty reward 'mine', 21. 11. 2026, uživatel: „mina je dobrá, ale ať kopou den“).
// Vítěz závodu dostane jednu minu: jeho ženisti kopou tunel z kóty pod nepřátelskou linii; příští noviny hlásí kopání, ty další výbuch (m.at = den výhry + 2),
// pak mina vybuchne pod nejhustším úsekem nepřítele (okno M.men vojáků po sobě podle x, nejkratší z M.tries náhodných). Kráter zůstane na mapě natrvalo.
// Nepřátelští ženisti můžou kopání zaslechnout a tunel zavalit (šance M.counterBase + M.counterPer × jejich ženisti, nejvýš M.counterMax).
// state.mines = [{ id, name, faction, won, at, diggers:[handle], status: 'digging'|'blown'|'collapsed', blown?: { day, target, secs, x0, x1, hit, killed } }]
import { rngFor } from './rng.js';

export function grantMine(state, theme, f, id, name, day) {
  const M = theme.battle?.mine || {};
  // „jeden den kopání, druhý bum“ (uživatel 21. 11.): příští noviny hlásí kopání, ty další výbuch
  const at = day + (M.digDays ?? 1) + 1;
  const r = rngFor(theme.id, `mine:${id}`, day);
  const sappers = state.soldiers.filter((s) => s.faction === f && s.archetype === 'sapper' && s.status === 'active' && !s.wound)
    .map((s) => [r(), s]).sort((a, b) => a[0] - b[0]).slice(0, M.diggers ?? 6).map(([, s]) => s.handle);
  state.mines = [...(state.mines || []), { id, name, faction: f, won: day, at, diggers: sappers, status: 'digging' }];
  return state.mines.at(-1);
}

// --- přihlášky DIG (5. 12., uživatel): ženisti OBOU stran, komentář DIG pod videem (post s `dig: true`) ---
// Strana, která minu vyhrála, ji kopá (víc kopáčů = větší výbuch), druhá strana se ji může pokusit zastavit (víc kopáčů = větší šance).
export const digCfg = (theme) => theme.battle?.mine?.dig || null;
export function openDig(state, mediaId) {
  const m = (state.mines || []).filter((x) => x.status === 'digging').at(-1);
  if (!m) return null;
  m.dig = { ...(m.dig || {}), media: m.dig?.media ?? mediaId, medias: [...new Set([...(m.dig?.medias || []), mediaId])], ids: m.dig?.ids || [] };
  return m.dig;
}
export function digMine(state, mediaId) {
  return (state.mines || []).find((x) => x.status === 'digging' && x.dig && (x.dig.medias || [x.dig.media]).includes(mediaId)) || null;
}
export function digCall(state, theme, comment) {
  const cfg = digCfg(theme);
  if (!cfg || !digMine(state, comment.mediaId)) return false;
  const kw = (cfg.keyword || 'DIG').toUpperCase();
  return (String(comment.text || '').toUpperCase().match(/[A-Z]+/g) || []).some((w) => w.replace(/(.)\1+/g, '$1') === kw.replace(/(.)\1+/g, '$1'));
}
// přihláška: ok | already | notSapper | wounded | fallen | captured | closed
export function joinDig(state, s, mediaId) {
  const m = digMine(state, mediaId);
  if (!m) return 'closed';
  if (s.status === 'fallen') return 'fallen';
  if (s.status === 'captured') return 'captured';
  if (s.archetype !== 'sapper') return 'notSapper';
  if (s.wound) return 'wounded';
  if (m.dig.ids.includes(s.id)) return 'already';
  m.dig.ids.push(s.id);
  return 'ok';
}

// miny, které dnes vybuchnou (nebo je nepřítel zavalí): [{ mine, target, ids:Set, secs, x0, x1, res }] + zavalené
export function mineBlasts(state, theme, day, X, able) {
  const M = theme.battle?.mine;
  const out = [];
  if (!M) return out;
  for (const m of state.mines || []) {
    if (m.status !== 'digging') continue;
    if (day < m.at) { out.push({ mine: m, digging: true }); continue; } // den kopání: jen zpráva
    const e = 1 - m.faction;
    const r = rngFor(theme.id, `mineblast:${m.id}`, day);
    const listeners = state.soldiers.filter((s) => s.faction === e && s.archetype === 'sapper' && able(s)).length;
    // přihlášení kopáči (DIG): vlastní navíc zvětšují výbuch, soupeřovi zvyšují šanci zavalit tunel
    const D = M.dig || {}, byId = new Map(state.soldiers.map((x) => [x.id, x]));
    const called = (m.dig?.ids || []).map((id) => byId.get(id)).filter((x) => x && x.status !== 'fallen' && !x.wound && x.archetype !== 'tanker'); // tankista nekope
    const ours = called.filter((x) => x.faction === m.faction && !m.diggers.includes(x.handle)), theirs = called.filter((x) => x.faction === e);
    m.digCount = { ours: m.diggers.length + ours.length, theirs: theirs.length };
    const chance = Math.max(0, Math.min(D.counterMax ?? M.counterMax ?? 0.25, (M.counterBase ?? 0) + listeners * (M.counterPer ?? 0) + theirs.length * (D.counterPerDigger ?? 0) - ours.length * (D.easePerDigger ?? 0)));
    if (r() < chance) { m.status = 'collapsed'; m.collapsed = { day, listeners, theirs: theirs.length }; out.push({ mine: m, collapsed: true }); continue; }
    const men = state.soldiers.filter((s) => s.faction === e && s.sector && able(s) && s.archetype !== 'pilot' && s.line === 'front').sort((a, b) => X(a) - X(b));
    const n = Math.min(D.perDigger ? (D.baseMen ?? 16) + D.perDigger * m.digCount.ours : (M.men || 24), men.length);
    if (!n) continue;
    let best = null;
    for (let k = 0; k < (M.tries || 8); k++) {
      const i = Math.floor(r() * (men.length - n + 1));
      const span = X(men[i + n - 1]) - X(men[i]);
      if (!best || span < best.span) best = { i, span };
    }
    const win = men.slice(best.i, best.i + n);
    m.status = 'blown';
    const Cr = M.crater;
    if (Cr) { // kruhový kráter (7. 12., uživatel): zasáhne všechny řady, ne jen první linii
      const mean = (a) => a.reduce((t, x) => t + x, 0) / Math.max(1, a.length);
      const alive = state.soldiers.filter((s) => s.faction === e && s.pos && s.status !== 'fallen');
      const fy = mean(win.map((s) => s.pos[1])), ry = mean(alive.filter((s) => s.line === 'reserve').map((s) => s.pos[1])) || fy;
      const cx = Math.round((X(win[0]) + X(win.at(-1))) / 2), cy = Math.round(fy + (Cr.depth ?? 0.44) * (ry - fy));
      const R = Math.min(Cr.max ?? 620, (Cr.r ?? 420) + (Cr.perDigger ?? 3) * m.digCount.ours), ring = R * (Cr.ring ?? 1.6);
      const core = new Set(), ids = new Set();
      for (const s of alive) { const d = Math.hypot(s.pos[0] - cx, s.pos[1] - cy); if (d <= ring && able(s) && s.archetype !== 'pilot') { ids.add(s.id); if (d <= R) core.add(s.id); } }
      const secs = [...new Set(alive.filter((s) => s.line === 'front' && Math.hypot(s.pos[0] - cx, s.pos[1] - cy) <= R && s.sector).sort((a, b) => a.pos[0] - b.pos[0]).map((s) => s.sector))];
      out.push({ mine: m, target: e, ids, core, secs, x0: cx - R, x1: cx + R, crater: { x: cx, y: cy, r: Math.round(R * (Cr.vis ?? 0.4)) }, res: { hit: 0, killed: 0 } });
      continue;
    }
    out.push({ mine: m, target: e, ids: new Set(win.map((s) => s.id)), secs: [...new Set(win.map((s) => s.sector))], x0: X(win[0]), x1: X(win.at(-1)), res: { hit: 0, killed: 0 } });
  }
  return out;
}

// 7. 12. (uživatel): zničená místa v kráteru po výbuchu miny. Nikdo tam nenarukuje a přeživší se přesunou.
export const craters = (state, f) => (state.mines || []).filter((m) => m.status === 'blown' && m.blown?.crater && m.blown.target === f).map((m) => m.blown.crater);
export const inCrater = (state, f, x, y, k = 1) => craters(state, f).some((c) => Math.hypot(x - c.x, y - c.y) <= c.r * k);
