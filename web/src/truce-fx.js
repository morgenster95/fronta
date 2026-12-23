// Příměří na mapě (22. 12. 2026, uživatel): v zemi nikoho se napříč frontou scházejí vojáci obou stran. Postavy vycházejí ze SCHVÁLENÉHO předního pohledu
// (kabát, opasek, postroj, bez pušky), 1:1 jako ve hře. Oba dny zápasy s míčem, řeč, kouření, hrnky; první den (stage 0) navíc
// lucerny a harmonika, druhý den (stage 1) pohřbívání se smeknutou přilbou. V zákopech se zpívá (SONGS): strany se střídají, zpívají skuteční vojáci hráčů. Míč NENÍ ve spritech, je to rekvizita s vlastní fyzikou. Žádní duchové (plné krytí postav).
// Směr east/west u animací = na kterou stranu jde gesto nebo noha, tělo je vždy zepředu. Zapíná theme.truce, dev náhled /?truce=1 a /?truce=2.
import { Container, Sprite, Graphics } from 'pixi.js';
import { T } from '../../engine/mapgen.js';
import { loadTexture } from './assets.js';

const h32 = (a, b = 0) => { let h = (Math.imul(a | 0, 374761393) + Math.imul(b | 0, 668265263)) >>> 0; h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0; return (h ^ (h >>> 16)) >>> 0; };
const FEET = 47 / 64; // chodidla na řádku 46 plátna 64 (tools/import-anim.py)
const KICK = 1, CONTACT = 0.45, REACH = 12; // kopnutí trvá 1 s, noha je nejdál ve 45 %, špička 12 px od středu postavy
// nájezd (jednou), smyčka, odjezd (nájezd pozpátku): všechny animace začínají stejnou klidovou pózou, takže nikdo neposkočí
const CLIP = { talk: [3, 6], laugh: [3, 6], point: [4, 7], smoking: [3, 0], cheer: [3, 6], mug: [3, 6], music: [3, 6], hat: [8, 1], whistle: [3, 4],
  pour: [2, 5], tend: [3, 5], bow: [4, 1], shake: [3, 4], fly: [2, 6], wave: [2, 6], salute: [4, 1], kick: [4, 1] };
// Hosté: další role vedle řadových vojáků (23. 12. 2026), každá má dva vlastní pohyby začínající jejím schváleným spritem zepředu
const GUEST = { cook: ['pour', 'laugh'], medic: ['tend', 'mug'], chaplain: ['bow', 'shake'], pilot: ['fly', 'laugh'], tanker: ['wave', 'mug'], runner: ['cheer', 'kick'], officer: ['salute', 'smoking'], sniper: ['hat', 'smoking'] };
const FPS = 7;
// Dvě vlastní melodie (půltóny od základu, doby; null = nádech). Hegemonie: hornická z Kaltmarku, hluboká a pomalá. Concord: lodnická z Fenwicku, houpavá.
export const SONGS = [
  { base: 98, beat: 0.62, notes: [[0, 2], [3, 1], [5, 1], [7, 2], [5, 1], [3, 1], [5, 2], [3, 1], [2, 1], [0, 3], [null, 1], [7, 2], [7, 1], [8, 1], [7, 2], [5, 1], [3, 1], [5, 1], [3, 1], [2, 1], [-2, 1], [0, 3], [null, 1]] },
  { base: 147, beat: 0.5, notes: [[7, 2], [4, 1], [7, 2], [4, 1], [9, 1], [7, 1], [4, 1], [2, 3], [4, 2], [5, 1], [7, 2], [9, 1], [7, 3], [null, 1], [12, 2], [9, 1], [12, 2], [9, 1], [7, 1], [9, 1], [7, 1], [4, 3], [2, 2], [4, 1], [5, 1], [4, 1], [2, 1], [0, 3], [null, 1]] },
];
const SINGERS = /^[a-z]+(_machinegunner|_sapper|_signaller)?$/;
const PAUSE = 2.5; // s ticha, než odpoví druhá strana
for (const s of SONGS) { let b = 0; s.at = s.notes.map(([n, d]) => { const o = { n, t: b * s.beat, d: d * s.beat }; b += d; return o; }); s.len = b * s.beat; }
// Harmonika: vlastní veselá písnička A A' B A' (16 taktů), pod ní akordy C, F, G po taktech
const HARP = { base: 523.25, beat: 0.33, notes: (() => {
  const A = [[4, 1], [5, 1], [7, 2], [7, 1], [9, 1], [7, 2], [4, 2], [5, 1], [4, 1], [2, 4]], A2 = [[4, 1], [5, 1], [7, 2], [7, 1], [9, 1], [12, 2], [9, 1], [7, 1], [4, 1], [2, 1], [0, 4]], B = [[9, 2], [9, 1], [12, 1], [11, 1], [9, 1], [7, 2], [5, 2], [5, 1], [9, 1], [7, 4]];
  return [...A, ...A2, ...B, ...A2]; })(), chords: 'CCCGCFGCFGFGCFGC' };
const CHORD = { C: [-12, -8, -5], F: [-7, -3, 0], G: [-5, -1, 2] };
{ let b = 0; HARP.at = HARP.notes.map(([n, d]) => { const o = { n, t: b * HARP.beat, d: d * HARP.beat }; b += d; return o; }); HARP.len = b * HARP.beat; for (let k = 0; k < b; k += 2) HARP.at.push({ chord: CHORD[HARP.chords[k >> 2]], t: k * HARP.beat, d: HARP.beat * (k % 4 ? 0.7 : 1.3) }); HARP.at.sort((p, q) => p.t - q.t); }
export { HARP };

export function initTruce({ world, anchor, map, theme, anims, openX0, openX1, soldiers = [], out = [], avoid = [], stage = 0 }) {
  const S = map.tile;
  const keyOf = (f) => theme.factions[f].sprite;
  const layer = new Container(); layer.sortableChildren = true;
  world.addChildAt(layer, world.getChildIndex(anchor) + 2);
  const open = (tx, ty) => tx >= 0 && ty >= 0 && tx < map.W && ty < map.H && map.grid[ty * map.W + tx] === T.NML;
  const front = (f) => map.slots[f].filter((sl) => sl.line === 'front' && sl.x >= openX0 && sl.x <= openX1);
  const fh = front(0), fc = front(1);
  const around = (arr, x, pick) => { const n = arr.filter((s) => Math.abs(s.x - x) < 120).map((s) => s.y); return n.length ? pick(...n) : null; };
  const men = (f) => soldiers.filter((s) => s.faction === f && !s.vacant && s.slot).length;
  const groups = [], actors = [], puffs = [];
  const count = Math.max(3, Math.min(14, Math.round(Math.min(men(0), men(1)) / 70))); // víc hráčů = víc skupin
  const span = (openX1 - openX0) / count;
  const KINDS = stage ? ['match', 'chat', 'match', 'rites'] : ['match', 'chat', 'match', 'music'];
  for (let i = 0; i < count; i++) {
    const x = openX0 + span * (i + 0.5) + ((h32(i, 3) % 40) - 20);
    const yh = around(fh, x, Math.max), yc = around(fc, x, Math.min);
    if (yh == null || yc == null || yc - yh < 60) continue;
    // volné místo v zemi nikoho (8 × 4 dlaždice bez drátu a kráterů, jinak 6 × 3), nejblíž středu
    const mid = (yh + yc) / 2, tx0 = Math.floor(x / S);
    const find = (w, h) => { for (let r = 0; r < 14; r++) for (const dy of r ? [-r, r] : [0]) for (let dx = -6; dx <= 6; dx++) {
      const ty = Math.floor(mid / S) + dy; let ok = true;
      for (let a = 0; ok && a < w; a++) for (let b = 0; ok && b < h; b++) ok = open(tx0 + dx + a, ty + b);
      const c = { x: (tx0 + dx + w / 2) * S, y: (ty + h / 2) * S };
      if (ok && !avoid.some((o) => Math.abs(o.x - c.x) < 84 && o.y > c.y - 62 && o.y < c.y + 66)) return c; // drátěná překážka nesmí nikoho zakrýt
    } return null; };
    const big = find(8, 4), spot = big || find(6, 3);
    if (!spot) continue;
    groups.push({ ...spot, kind: KINDS[i % KINDS.length], w: big ? 58 : 44, h: big ? 24 : 16, seed: i });
  }
  const frames = (a, anim, dir) => anims[a.key]?.[anim]?.[dir] || null;
  const mk = (g, f, dx, dy, role, plays, suffix = '') => {
    if (suffix && !anims[`${keyOf(f)}_${suffix}`]?.[plays[0]]) suffix = '';
    const sp = new Sprite(); sp.anchor.set(0.5, FEET); layer.addChild(sp);
    const x = g.x + dx, y = g.y + dy, seed = h32(Math.round(x) + actors.length * 7, Math.round(y));
    const a = { f, key: keyOf(f) + (suffix ? `_${suffix}` : ''), idle: suffix ? plays[0] : 'rest', sp, x, y, hx: x, hy: y, role, g, plays, dir: dx < 0 ? 'east' : 'west', seed, n: 0, clip: null, next: (seed % 40) / 10, kickT: -9, cool: 0, ph: (seed % 100) / 100 };
    actors.push(a); return a;
  };
  const guest = (g, f, dx, dy, who) => { if (anims[`${keyOf(f)}_${who}`]?.[GUEST[who][0]]) mk(g, f, dx, dy, 'chat', GUEST[who], who); else mk(g, f, dx, dy, 'chat', ['cheer', 'mug', 'laugh']); };
  const prop = (g, y, draw) => { const p = new Graphics(); draw(p); p.x = g.x; p.y = g.y + y; p.zIndex = p.y; layer.addChild(p); return p; };
  for (const g of groups) {
    if (g.kind === 'match') {
      g.ball = { x: g.x, y: g.y + 2, vx: 0, vy: 0 }; g.ballG = new Graphics(); layer.addChild(g.ballG); g.goalT = -9;
      g.ballG.ellipse(0, 0, 3, 1).fill({ color: 0x000000, alpha: 0.35 }); g.ballG.rect(-2, -4, 4, 4).fill(0x7a4a2a); g.ballG.rect(-1, -4, 2, 1).fill(0xb67653); g.ballG.rect(0, -3, 1, 2).fill(0x3b2417); // záplatovaný kožený míč
      // branky: dva kabáty z Reedbrooku a dvě plechovky od tuku
      for (const s of [-1, 1]) for (const dy of [-9, 9]) prop(g, dy, (p) => { const x = s * (g.w + 6); if (s < 0) { p.rect(x - 3, -3, 7, 3).fill(0x52543a); p.rect(x - 2, -4, 4, 1).fill(0x6f7148); p.rect(x - 3, 0, 7, 1).fill(0x1c1a17); } else { p.rect(x - 1, -4, 3, 4).fill(0x8a9295); p.rect(x - 1, -4, 3, 1).fill(0xc4b8a0); p.rect(x - 1, 0, 3, 1).fill(0x1c1a17); } });
      for (let k = 0; k < 6; k++) { const f = k % 2, r = k >> 1; mk(g, f, (f ? 1 : -1) * (r === 1 ? 40 : 20), (r - 1) * (g.h + 2), 'play', ['cheer']); }
      if (g.seed % 4 === 0) mk(g, g.seed % 8 ? 1 : 0, g.seed % 8 ? 62 : -62, -g.h - 24, 'officer', ['whistle'], 'officer');
      mk(g, 1, 30, -g.h - 20, 'chat', ['cheer', 'point', 'mug']); mk(g, 0, -30, -g.h - 20, 'chat', ['laugh', 'cheer', 'smoking']);
      const off = g.seed % 4 ? 0 : g.seed % 8 ? 1 : -1; // u rozhodčího už nikdo další nestojí
      for (const s of [-1, 1]) if (s !== off) { const f = s > 0 ? 1 : 0; guest(g, f, s * 50, -g.h - 20, ['runner', 'tanker', 'sniper', 'pilot'][(g.seed + (s > 0 ? 1 : 0)) % 4]); }
    } else if (g.kind === 'rites') { // společný pohřeb: muži obou stran stojí se smeknutou přilbou
      // schválené hroby ze hry: hlína a přilba na kůlu, jeden za každou stranu
      for (const [dx, k] of [[-14, 'heg'], [14, 'con']]) loadTexture(`/assets/graves/${k}_cross1.png`).then((tx) => { const sp = new Sprite(tx); sp.anchor.set(0.5, 1); sp.x = g.x + dx; sp.y = g.y + 18; sp.zIndex = sp.y; layer.addChild(sp); }).catch(() => {});
      for (let k = 0; k < 6; k++) { const f = k % 2, x = (f ? 1 : -1) * (9 + (k >> 1) * 15), y = -8 - ((k >> 1) % 2) * 3; if (k < 2 && anims[`${keyOf(f)}_chaplain`]?.bow) mk(g, f, x, y, 'rite', ['bow', 'shake', 'bow'], 'chaplain'); else mk(g, f, x, y, 'rite', ['hat']); }
    } else {
      const music = g.kind === 'music';
      const sets = music ? [['music'], ['music'], ['laugh', 'cheer'], ['mug', 'talk'], ['smoking', 'point']] : [['talk', 'laugh', 'point'], ['laugh', 'talk'], ['smoking', 'talk'], ['mug', 'laugh'], ['point', 'talk', 'smoking']];
      const at = [[-14, 4], [14, 4], [-27, -4], [27, -4], [0, -12]];
      for (let k = 0; k < 4 + (g.seed % 2 || music ? 1 : 0); k++) {
        const f = k === 4 ? g.seed % 2 : k % 2, who = k === 2 ? ['cook', 'medic', 'pilot'][g.seed % 3] : k === 3 ? ['officer', 'tanker', 'cook', 'sniper'][(g.seed >> 1) % 4] : '';
        if (who) guest(g, f, at[k][0] * 1.1, at[k][1], who); else mk(g, f, at[k][0], at[k][1], 'chat', sets[k]);
      }
      if (!stage) { // papírová lucerna z Copperwicku na kůlu mezi nimi
        const p = prop(g, 6, (q) => { q.circle(0, -17, 13).fill({ color: 0xd98f3f, alpha: 0.12 }); q.circle(0, -17, 7).fill({ color: 0xd98f3f, alpha: 0.18 }); q.rect(0, -13, 1, 13).fill(0x3d2a1c); q.rect(-2, -20, 5, 7).fill(0xd98f3f); q.rect(-1, -19, 3, 5).fill(0xe3d9c3); q.rect(0, -17, 1, 1).fill(0xc9c26a); q.rect(-2, -21, 5, 1).fill(0x1c1a17); });
        g.lamp = p;
      }
    }
  }
  // Přihlášení komentářem CHRISTMAS (roster.truceOut): skuteční vojáci hráčů nahradí bezejmenné postavy, další dostanou vlastní skupinky blízko svého zákopu.
  // Poloha se zapíše do s.x/s.y ještě před vznikem spritů (jako u wire.js), takže karta, klepnutí, hvězda i pes je najdou venku.
  const wanted = new Set(out), real = [0, 1].map((f) => soldiers.filter((s) => s.faction === f && wanted.has(s.handle) && s.slot && s.status === 0).sort((p, q) => p.x - q.x));
  const roleOf = (s) => (GUEST[s.archetype?.id] && anims[`${keyOf(s.faction)}_${s.archetype.id}`]?.[GUEST[s.archetype.id][0]] ? s.archetype.id : '');
  const seat = (a, s) => {
    const who = roleOf(s);
    if (a.role === 'chat' && who) { a.key = `${keyOf(a.f)}_${who}`; a.plays = GUEST[who]; a.idle = GUEST[who][0]; }
    else if (a.idle !== 'rest') { a.key = keyOf(a.f); a.plays = a.role === 'rite' ? ['hat'] : ['cheer', 'mug', 'laugh']; a.idle = 'rest'; }
    a.s = s; s.x = Math.round(a.x); s.y = Math.round(a.y); s.onWire = { truce: true };
  };
  const rest = [[], []];
  for (const f of [0, 1]) {
    const free = actors.filter((a) => a.f === f && a.role !== 'officer');
    for (const s of real[f]) { let b = null, bd = 5000; for (const a of free) { const d = Math.abs(a.hx - s.x) + (a.role === 'chat' && roleOf(s) && a.key.endsWith(roleOf(s)) ? -800 : 0); if (!a.s && d < bd) { bd = d; b = a; } } if (b) seat(b, s); else rest[f].push(s); }
  }
  for (let i = 0; i < Math.max(rest[0].length, rest[1].length); i += 3) {
    const p = [rest[0].slice(i, i + 3), rest[1].slice(i, i + 3)], all = [...p[0], ...p[1]], x0 = all.reduce((q, s) => q + s.x, 0) / all.length;
    let spot = null;
    for (let r = 0; r < 60 && !spot; r++) for (const sg of r ? [-1, 1] : [1]) {
      const x = x0 + sg * r * 56, yh = around(fh, x, Math.max), yc = around(fc, x, Math.min); if (yh == null || yc == null || yc - yh < 60) continue;
      for (const off of [0, -34, 34]) {
        const tx = Math.floor(x / S) - 3, ty = Math.floor(((yh + yc) / 2 + off) / S) - 1; let ok = true;
        for (let q = 0; ok && q < 7; q++) for (let w = 0; ok && w < 2; w++) ok = open(tx + q, ty + w);
        const c = { x: (tx + 3.5) * S, y: (ty + 1.5) * S };
        if (ok && !groups.some((g) => Math.abs(g.x - c.x) < (g.kind === 'match' ? 124 : 96) && Math.abs(g.y - c.y) < (g.kind === 'match' ? 84 : 44)) && !avoid.some((o) => Math.abs(o.x - c.x) < 64 && o.y > c.y - 40 && o.y < c.y + 50)) { spot = c; break; }
      }
      if (spot) break;
    }
    if (!spot) continue; // nenašlo se místo: zůstane na svém stanovišti
    const g = { ...spot, kind: 'chat', w: 44, h: 16, seed: groups.length }; groups.push(g);
    const PL = [['talk', 'laugh', 'point'], ['mug', 'cheer', 'talk'], ['smoking', 'laugh']];
    for (const f of [0, 1]) p[f].forEach((s, k) => seat(mk(g, f, (f ? 1 : -1) * [13, 30, 46][k], [4, -5, 5][k], 'chat', PL[(k + g.seed) % 3]), s));
  }
  // sprite z bloku vojáků ustoupí postavě venku (karta a hvězda pak sledují ji), pes jde s ní
  const bind = (a) => { const s = a.s; if (!s.sprite || a.bound) return; a.bound = true; s.sprite.visible = false; s.sprite = a.sp; a.sp.soldier = s; };
  const follow = (a) => { bind(a); a.s.x = a.x; a.s.y = a.y; const d = a.s.dogSprite; if (d) { const left = a.dir === 'east'; if (d.parent !== layer) layer.addChild(d); d.x = a.x + (left ? -5 : 5); d.y = a.y + 13; d.zIndex = d.y; d.scale.x = left ? 1 : -1; } };

  const smoke = new Graphics(); smoke.zIndex = 1e6; layer.addChild(smoke);

  const show = (a, anim, dir, i) => { const fr = frames(a, anim, dir) || frames(a, a.idle, dir); if (fr?.length) a.sp.texture = fr[Math.max(0, Math.min(fr.length - 1, i))]; };
  // jeden pohyb: nájezd → smyčka → odjezd; mezi pohyby chvíle klidu
  function perform(a, t) {
    if (!a.clip && t >= a.next) { const name = a.plays[(a.seed + a.n++) % a.plays.length], [inN, loopN] = CLIP[name]; a.clip = { name, t0: t, inN, loopN, dur: inN * 2 + loopN * (name === 'hat' ? 60 : name === 'music' ? 8 : name === 'bow' || name === 'salute' ? 12 : loopN > 1 ? 3 : 1) + (name === 'smoking' ? 6 : 0) }; }
    if (!a.clip) { show(a, a.idle, a.dir, a.idle !== 'rest' ? 0 : Math.floor(t * 1.5 + a.ph * 3) % 3); return; }
    const c = a.clip, k = Math.floor((t - c.t0) * FPS), left = c.dur - k;
    if (left <= 0) { a.clip = null; a.next = t + 0.8 + (h32(a.seed, a.n) % 25) / 10; show(a, a.idle, a.dir, 0); return; }
    const n = frames(a, c.name, a.dir)?.length || 1, i = k < c.inN ? k : left <= c.inN ? left - 1 : c.loopN ? c.inN + ((k - c.inN) % c.loopN) : c.inN;
    show(a, c.name, a.dir, Math.min(n - 1, i));
    if (c.name === 'smoking' && left === c.inN && c.puff !== c.t0) { c.puff = c.t0; for (let q = 0; q < 4; q++) puffs.push({ x: a.x + (a.dir === 'east' ? 3 : -3), y: a.y - 22, vx: (a.dir === 'east' ? 1 : -1) * (2 + q), vy: -4 - q * 1.5, t0: t + q * 0.12 }); }
  }
  // zpěv v zákopech: kdo je na řadě, určuje čas; zpívají skuteční vojáci v první linii (přes s.fidget v life.js, takže se po písni vrátí ke zbrani)
  const notes = []; let heard = null, turn = null, harp = null;
  const rowAt = (f, x) => { const a = f ? fc : fh; let m = a[0]; for (const s of a) if (Math.abs(s.x - x) < Math.abs(m.x - x)) m = s; return m?.y ?? 0; };
  function playHarp(t, view, sfx) { // harmonika hraje, jen když je její skupina v záběru; sbor pak mlčí, ať je písnička slyšet
    const g = view && view.x1 - view.x0 < 900 && groups.find((q) => q.kind === 'music' && q.x > view.x0 && q.x < view.x1 && q.y > view.y0 && q.y < view.y1);
    if (!g) { harp = null; return false; }
    if (!harp || harp.g !== g || t > harp.t0 + HARP.len + 2) harp = { g, t0: t + 0.3, i: 0 };
    while (harp.i < HARP.at.length && t >= harp.t0 + HARP.at[harp.i].t) {
      const n = HARP.at[harp.i++]; if (t - harp.t0 - n.t > 0.25) continue;
      if (n.chord) for (const c of n.chord) sfx?.harp?.(HARP.base * 2 ** (c / 12), n.d, g.x, g.y, 0.28); else { sfx?.harp?.(HARP.base * 2 ** (n.n / 12), n.d, g.x, g.y, 1); if (harp.i % 3 === 0) notes.push({ x: g.x + (harp.i % 2 ? -18 : 14), y: g.y - 24, t0: t, two: harp.i % 4 === 0 }); }
    }
    return true;
  }
  function sing(now, t, view, men2, sfx) {
    const cx = view ? (view.x0 + view.x1) / 2 : 0, cy = view ? (view.y0 + view.y1) / 2 : 0;
    const harpOn = playHarp(t, view, sfx); api.loud = harpOn;
    if (!turn) { if (!view) return; turn = { f: Math.abs(rowAt(1, cx) - cy) < Math.abs(rowAt(0, cx) - cy) ? 1 : 0, t0: t + 1, k: 0 }; } // první zpívá zákop, na který se hráč dívá
    if (t > turn.t0 + SONGS[turn.f].len + PAUSE) turn = { f: 1 - turn.f, t0: t, k: turn.k + 1 };
    const f = turn.f, song = SONGS[f], q = t - turn.t0; api.singing = q >= 0 && q < song.len ? f : null;
    if (api.singing == null) return;
    api.loud = true;
    const i = song.at.findIndex((n) => q >= n.t && q < n.t + n.d), n = song.at[i], id = `${turn.k}:${i}`;
    if (view && !harpOn && n?.n != null && heard !== id) { heard = id; if (q - n.t < 0.25) sfx?.sing?.(f, song.base * 2 ** (n.n / 12), n.d, cx, rowAt(f, cx)); }
    if (!men2) return;
    for (const s of men2) {
      if (s.faction !== f || s.slot?.line !== 'front' || s.fidget || s.action || s.stroll || s.wounded || s.onWire || s.nest || h32(s.x, s.y) % 10 > 8) continue;
      const fr = SINGERS.test(s.texKey || '') && anims[keyOf(f)]?.sing?.south; // kulometčík, ženista a spojař mají stejnou uniformu, výstroj na píseň odloží
      if (!fr?.length || q < (h32(s.y, s.x) % 12) / 10) continue;
      const mouth = fr.slice(3), loops = Math.max(1, Math.round(((song.len - q) * 1000) / (150 * mouth.length))); // ústa podle snímků 3–8, ruka na prsou
      s.fidget = { t0: now, frames: mouth, loops, song: true };
    }
    if (n?.n != null && Math.random() < 0.06) { const c = men2.filter((s) => s.fidget?.song); const s = c[Math.floor(Math.random() * c.length)]; if (s) notes.push({ x: s.x + (Math.random() < 0.5 ? -7 : 6), y: s.y - 30, t0: t, two: Math.random() < 0.4 }); }
  }
  const REEL = new URLSearchParams(location.search).has('reel');
  let last = 0, clock = 1000; // vlastní hodiny: běží jen dopředu (natáčení reelu vrací čas na nulu, míč pak odletěl a hráči stáli)
  function update(real, view = null, men2 = null, sfx = null) {
    const dt = Math.min(0.1, Math.max(0.001, last ? (real - last) / 1000 : 0.016)); last = real; clock += dt * 1000;
    const t = clock / 1000;
    for (const g of groups) {
      if (g.lamp) g.lamp.alpha = 0.94 + 0.06 * Math.sin(t * 5 + g.seed);
      const b = g.ball; if (!b) continue;
      b.x += b.vx * dt; b.y += b.vy * dt; const fr = Math.pow(0.3, dt); b.vx *= fr; b.vy *= fr;
      if (Math.abs(b.y - g.y) > g.h) { b.y = g.y + Math.sign(b.y - g.y) * g.h; b.vy *= -0.6; }
      if (Math.abs(b.x - g.x) > g.w + 4) {
        const side = Math.sign(b.x - g.x);
        if (Math.abs(b.y - g.y) < 9 && t - g.goalT > 5) { g.goalT = t; g.scorer = side > 0 ? 0 : 1; b.vx = -side * 3; b.vy = 0; } // gól: strelci jásají, pak se míč vrátí na střed
        else b.vx *= -0.6;
        b.x = g.x + side * (g.w + 4);
      }
      if (g.goalT > 0 && t - g.goalT > 3.2 && t - g.goalT < 4.4) { b.vx = (g.x - b.x) * 1.4; b.vy = (g.y - b.y) * 1.4; }
      g.ballG.x = Math.round(b.x); g.ballG.y = Math.round(b.y); g.ballG.zIndex = b.y + 0.5;
      g.chase = [0, 1].map((f) => { // za míčem jde jeden z týmu; vystřídá ho jen o dost bližší spoluhráč
        const dist = (a) => Math.hypot(b.x - a.x, b.y - a.y), team = actors.filter((a) => a.role === 'play' && a.g === g && a.f === f), cur = g.chase?.[f], best = team.reduce((p, q) => (dist(q) < dist(p) ? q : p));
        if (cur && (t - cur.kickT < KICK || t - (cur.chaseT || 0) < 1.5 || dist(best) > dist(cur) - 14)) return cur;
        if (cur) cur.think = 0; best.chaseT = t; return best;
      });
    }
    for (const a of actors) {
      if (a.s) follow(a);
      if (a.role !== 'play') perform(a, t);
      else {
        const g = a.g, b = g.ball, to = a.f === 0 ? 1 : -1, dir = to > 0 ? 'east' : 'west', party = t - g.goalT < 3 && g.scorer === a.f;
        const k = (t - a.kickT) / KICK;
        if (k < 1) {
          show(a, 'kick', dir, Math.floor(k * 9));
          if (!a.hit && k >= CONTACT) { a.hit = true; const dx = (b.x - a.x) * to; if (dx > 2 && dx < 18 && Math.abs(b.y - a.y) < 8) { const r = h32(a.seed, a.n++); b.vx = to * (45 + r % 40); b.vy = ((r >> 8) % 41) - 20; } }
        } else if (party) { a.clip ||= { name: 'cheer' }; const q = Math.floor((t - g.goalT) * FPS); show(a, 'cheer', dir, q < 3 ? q : 3 + ((q - 3) % 6)); }
        else {
          a.clip = null;
          // klidný pohyb: cíl drží, rozběhne se až od 8 px a stojí, dokud nemusí; otočí se nejvýš 1× za 0,7 s (dřív se stavy střídaly po snímcích a postavy blikaly)
          const mine = g.chase[a.f] === a && t - g.goalT > 4.4;
          if (mine) { a.tx = b.x - to * REACH; a.ty = b.y; }
          else if (!(t < a.think)) {
            a.think = t + 1.6 + (h32(a.seed, a.n++) % 12) / 10; a.tx = a.hx + (b.x - g.x) * 0.4; a.ty = a.hy + (b.y - g.y) * 0.25;
            for (const o of actors) if (o !== a && o.g === g && o.role === 'play') { const ox = a.tx - (o.tx ?? o.x), oy = a.ty - (o.ty ?? o.y); if (Math.abs(ox) < 20 && Math.abs(oy) < 14) a.ty += oy >= 0 ? 14 - oy : -14 - oy; } // místo pro sebe
          }
          const dx = a.tx - a.x, dy = a.ty - a.y, d = Math.hypot(dx, dy);
          if (mine && d < 3 && Math.hypot(b.vx, b.vy) < 26 && t > a.cool) { a.run = false; a.face = dir; a.faceT = t; a.kickT = t; a.hit = false; a.cool = t + 1.6 + (h32(a.seed, a.n) % 10) / 10; show(a, 'kick', dir, 0); }
          else {
            if (a.run ? d < 1.5 && t - a.runT > 0.35 : d > 8 && t - (a.runT || -9) > 0.6) { a.run = !a.run; a.runT = t; }
            if (a.run) {
              const v = Math.min(d / dt, mine ? 32 : 18), want = dx >= 0 ? 'east' : 'west';
              if (want !== a.face && Math.abs(dx) > 6 && t - (a.faceT || -9) > 0.7) { a.face = want; a.faceT = t; }
              if (d > 0.1) { a.x += (dx / d) * v * dt; a.y += (dy / d) * v * dt; }
              show(a, 'jog', a.face || dir, Math.floor((t - a.runT) * (mine ? 11 : 8)) % 8);
            } else show(a, 'rest', a.face || dir, Math.floor(t * 1.5 + a.ph * 3) % 3);
          }
        }
      }
      a.sp.x = Math.round(a.x); a.sp.y = Math.round(a.y); a.sp.zIndex = a.y;
    }
    smoke.clear();
    if (!REEL) sing(real, t, view, men2, sfx); // zápisy do s.fidget jedou podle hodin life.js; v reelu má hudbu zvuková stopa
    for (let i = notes.length - 1; i >= 0; i--) { // noty nad zpěváky, po pixelech
      const p = notes[i], q = t - p.t0; if (q > 1.8) { notes.splice(i, 1); continue; }
      const x = Math.round(p.x + Math.sin(q * 4) * 1.5), y = Math.round(p.y - q * 7), c = 0xe3d9c3, k = 0x1c1a17;
      const draw = (dx, dy, col) => { smoke.rect(x + dx, y + dy, 2, 2).rect(x + 1 + dx, y - 4 + dy, 1, 5); if (p.two) smoke.rect(x + 4 + dx, y + dy, 2, 2).rect(x + 5 + dx, y - 4 + dy, 1, 5).rect(x + 1 + dx, y - 5 + dy, 5, 1); else smoke.rect(x + 2 + dx, y - 3 + dy, 1, 2); smoke.fill(col); };
      draw(1, 1, k); draw(0, 0, c);
    }
    for (let i = puffs.length - 1; i >= 0; i--) { const p = puffs[i], q = t - p.t0; if (q > 1.6) { puffs.splice(i, 1); continue; } if (q < 0) continue; const s = q < 0.5 ? 1 : 2; smoke.rect(Math.round(p.x + p.vx * q), Math.round(p.y + p.vy * q), s, s).fill({ color: 0xc4b8a0, alpha: 0.7 * (1 - q / 1.6) }); }
  }
  const api = { update, groups, actors, singing: null, loud: false };
  return api;
}
