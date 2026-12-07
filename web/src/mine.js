// Mina pod frontou na mapě (odměna kóty reward 'mine', engine/mine.js → roster.mines), 21. 11. 2026:
// kopání (status digging): vstup do štoly v první linii vítěze (rám z trámů, rumpál), hromada vytěžené hlíny v pytlích, ženista u rumpálu, z tunelu občas vyletí hlína.
// výbuch (status blown): obří kráter natrvalo uprostřed zasaženého úseku nepřátelské první linie (props/crater_huge.png, okraje z rozházené hlíny).
// zavalená (collapsed): jen zasypaný vstup. Náhled: /?mine=0 (kope Hegemonie), /?mine=0:blown, /?mine=1:collapsed (jen dev).
import { Container, Graphics, Sprite, Texture } from 'pixi.js';
import { loadTexture } from './assets.js';

// Seznam min pro mapu (v dev náhledu ?mine=1:blown). Společné pro jizvy terénu i kreslení.
export function listMines(roster, openX0, openX1) {
  let mines = roster.mines || [];
  const dev = import.meta.env.DEV ? new URLSearchParams(location.search).get('mine') : null;
  if (dev) mines = dev.split(',').map((p) => { const [f, st, pr] = p.split(':'); const fx = Number(f); const mid = (openX0 + openX1) / 2; return { id: `dev${fx}`, faction: fx, status: st || 'digging', devProgress: pr != null ? Number(pr) : null, blown: st === 'blown' ? { x0: mid - 531, x1: mid + 531, n: 81, crater: { x: mid, y: null, r: 240 } } : null }; });
  return mines;
}
const CRATER_RX = 110, CRATER_RY = 62; // poloosy kráteru v px (sprite 96×64 ×2,2 + okraj) při 24 mužích
const craterScale = (m) => (m.blown?.crater ? m.blown.crater.r / CRATER_RX : Math.max(0.9, Math.min(2.4, Math.sqrt((m.blown?.n || 24) / 24)))); // velká mina = větší kráter

// Kráter kreslený v kódu (7. 12., uživatel: natažený sprite vypadá divně): kruh o poloměru r px ve světových pixelech, buňky 2×2 px, paleta Trench-24 s ditheringem.
// Dno s vodou, svah, hrana vyhozené hlíny a rozházené hroudy za okrajem. Osvětlení zleva shora. Deterministický (stejný vzhled každému hráči).
const CP = ['#0e0d0c', '#1c1a17', '#2b2722', '#3d3730', '#524a3f', '#6b6152', '#857a68', '#a39782'];
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const hs = (x, y, k) => { let h = (x * 374761393 + y * 668265263 + k * 2147483647) | 0; h = (h ^ (h >>> 13)) * 1274126177; return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
export function makeCraterTexture(r) {
  const C = 2, R = Math.round(r / C), S = Math.ceil(R * 3.3), cx = S / 2, cy = S / 2;
  const cv = document.createElement('canvas'); cv.width = S; cv.height = S;
  const g = cv.getContext('2d'), put = (x, y, c, w = 1) => { g.fillStyle = CP[c] || c; g.fillRect(x, y, w, w); };
  const ph = [hs(1, 1, 5) * 6.28, hs(2, 2, 5) * 6.28, hs(3, 3, 5) * 6.28, hs(4, 4, 5) * 6.28];
  const edge = (a) => 1 + 0.07 * Math.sin(3 * a + ph[0]) + 0.05 * Math.sin(5 * a + ph[1]) + 0.03 * Math.sin(9 * a + ph[2]);
  for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
    const dx = x - cx, dy = y - cy, d = Math.hypot(dx, dy), a = Math.atan2(dy, dx), rr = d / R / edge(a), b = BAYER[(y & 3) * 4 + (x & 3)] / 16;
    const lit = -(dx / (d || 1)) * 0.7 - (dy / (d || 1)) * 0.7; // světlo zleva shora: + = osvětlená strana
    let c = -1;
    if (rr < 0.3) { // dno: tmavá voda s odleskem
      const wx = x - cx + R * 0.05, wy = y - cy - R * 0.03, wr = Math.hypot(wx, wy) / (R * 0.27);
      c = wr < 0.95 ? (hs(x >> 1, y >> 1, 12) > 0.93 ? '#4a5560' : (wr < 0.7 && b > 0.5 ? '#222a31' : '#2b343b')) : 0;
    } else if (rr < 0.9) { // svah: tmavé terasy, ke kraji světlejší, dithering mezi pásy
      const v = (rr - 0.3) / 0.6, band = v * 4.2 + (hs(x >> 2, y >> 2, 7) - 0.5) * 0.7 + lit * 0.35 * v;
      c = Math.max(1, Math.min(5, 1 + Math.floor(band + b * 0.85)));
    } else if (rr < 1.13) { // hrana: nasypaná hlína, světlá zleva shora, stín vpravo dole
      const t = 4.4 + lit * 2.1 + (hs(x, y, 8) - 0.5) * 1.0;
      c = Math.max(2, Math.min(7, Math.floor(t + b * 0.9)));
    } else if (rr < 1.6) { // rozhozená hlína: paprsky od středu, tmavá hlína na sněhu
      const ray = 0.55 + 0.45 * Math.sin(17 * a + ph[3]) * Math.sin(7 * a + ph[0]), p = (1.6 - rr) / 0.47;
      if (hs(x, y, 9) < p * p * 0.5 * ray + (rr < 1.22 ? 0.35 : 0)) { const q = hs(x, y, 10); c = q < 0.35 ? 1 : q < 0.65 ? 2 : q < 0.9 ? 3 : 4; }
    }
    if (typeof c === 'string') put(x, y, c); else if (c >= 0) put(x, y, c);
  }
  // trosky v kráteru: pár prken a smyček drátu
  for (let k = 0; k < 14; k++) { const a = hs(k, 1, 11) * 6.28, d = (0.35 + hs(k, 2, 11) * 0.5) * R, x = Math.round(cx + Math.cos(a) * d), y = Math.round(cy + Math.sin(a) * d), len = 3 + Math.floor(hs(k, 3, 11) * 4), wire = k % 3 === 0;
    for (let i = 0; i < len; i++) put(x + (hs(k, 4, 11) > 0.5 ? i : 0), y + (hs(k, 4, 11) > 0.5 ? 0 : i), wire ? '#8a9295' : '#7e3b2a'); }
  const tex = Texture.from(cv); if (tex.source) tex.source.scaleMode = 'nearest';
  return { tex, scale: C };
}

// Jizva po výbuchu (5. 12.): v kráteru zmizí zákop, pytle, dřevěné kryty i drát, stanoviště se zruší a vojáci se přesunou k okraji.
// Volá se PŘED vykreslením terénu (mění map.grid a map.slots) a PŘED rozdělením neobsazených stanovišť.
export function applyMineScars({ map, roster, openX0, openX1, T }) {
  const scars = [];
  for (const m of listMines(roster, openX0, openX1)) {
    if (m.status !== 'blown' || !m.blown) continue;
    const e = 1 - m.faction, tile = map.tile;
    const ys = map.slots[e].filter((sl) => sl.line === 'front').map((sl) => sl.y);
    let cy = ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : map.front[e] * tile;
    if (m.blown.crater) cy = m.blown.crater.y ?? cy + 250 * (map.front[e] > map.front[1 - e] ? 1 : -1); // dev: střed mezi řadami
    const cr = m.blown.crater; // kruhový kráter ze serveru (7. 12.): stejný střed a poloměr jako přesun vojáků v enginu
    const cx = cr ? cr.x : Math.round((m.blown.x0 + m.blown.x1) / 2);
    const sc = craterScale(m), RX = cr ? cr.r : CRATER_RX * sc, RY = cr ? cr.r : CRATER_RY * sc;
    scars.push({ e, cx, cy, rx: RX, ry: RY });
    for (let ty = Math.floor((cy - RY) / tile); ty <= Math.ceil((cy + RY) / tile); ty++) {
      for (let tx = Math.floor((cx - RX) / tile); tx <= Math.ceil((cx + RX) / tile); tx++) {
        if (tx < 0 || ty < 0 || tx >= map.W || ty >= map.H) continue;
        const dx = (tx + 0.5) * tile - cx, dy = (ty + 0.5) * tile - cy;
        if ((dx * dx) / (RX * RX) + (dy * dy) / (RY * RY) > 1) continue;
        const i = ty * map.W + tx;
        if ([T.TRENCH, T.PARAPET, T.DUGOUT, T.WIRE].includes(map.grid[i])) map.grid[i] = T.CRATER;
      }
    }
    map.slots[e] = map.slots[e].filter((sl) => ((sl.x - cx) / RX) ** 2 + ((sl.y - cy) / RY) ** 2 > 1);
  }
  return scars;
}

// Vojáci, jejichž místo zničil výbuch, se přesunou na nejbližší okraj kráteru (zákop kolem pokračuje); rozloží se po stranách.
export function moveFromScars(soldiers, scars) {
  for (const sc of scars) {
    const hit = soldiers.filter((s) => s.faction === sc.e && s.slot && ((s.x - sc.cx) / sc.rx) ** 2 + ((s.y - sc.cy) / sc.ry) ** 2 <= 1);
    hit.sort((a, b) => a.x - b.x);
    hit.forEach((s, k) => {
      const left = k % 2 === 0, step = Math.floor(k / 2);
      const nx = Math.round(sc.cx + (left ? -1 : 1) * (sc.rx + 6 + step * 7));
      s.x = nx; s.slot = { ...s.slot, x: nx }; // y zůstává ve stejné linii (zákop vedle kráteru)
      s.moved = true;
    });
  }
}

export async function initMines({ world, anchor, roster, map, theme, tex, openX0, openX1, V = '' }) {
  const mines = listMines(roster, openX0, openX1);
  if (!mines.length) return { update() {}, sites: [] };
  const T = map.tile;
  const crater = await loadTexture(`/assets/props/crater_huge.png${V}`).catch(() => null);
  const adit = await loadTexture(`/assets/props/mine_adit.png${V}`).catch(() => null); // vstup do štoly zepředu (PixelLab, 5. 12.)
  const aditCol = await loadTexture(`/assets/props/mine_adit_collapsed.png${V}`).catch(() => null);
  const layer = new Container();
  world.addChildAt(layer, world.getChildIndex(anchor) + 1);
  const lineY = (f, line) => { const ys = map.slots[f].filter((sl) => sl.line === line).map((sl) => sl.y); return ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : null; };
  const frontY = (f) => { const ys = map.slots[f].filter((sl) => sl.line === 'front').map((sl) => sl.y); return ys.length ? ys.reduce((a, b) => a + b, 0) / ys.length : map.front[f] * T; };
  const items = [];
  for (const m of mines) {
    const f = m.faction, e = 1 - f;
    const toEnemy = map.front[f] < map.front[e] ? 1 : -1;
    if (m.status === 'blown' && m.blown && crater) {
      // kráter v nepřátelské první linii, natrvalo
      const box = new Container(); box.x = m.blown.crater ? m.blown.crater.x : Math.round((m.blown.x0 + m.blown.x1) / 2); box.y = m.blown.crater ? (m.blown.crater.y ?? Math.round(frontY(e) + 250 * (map.front[e] > map.front[f] ? 1 : -1))) : Math.round(frontY(e)); layer.addChild(box);
      let c;
      if (m.blown.crater) { const ct = makeCraterTexture(m.blown.crater.r); c = new Sprite(ct.tex); c.anchor.set(0.5); c.scale.set(ct.scale); box.addChild(c); items.push({ m, box, fx: null, bits: [] }); continue; } // kruhový kráter z kódu
      c = new Sprite(crater); c.anchor.set(0.5); c.scale.set(2.2 * craterScale(m)); box.addChild(c);
      const lip = new Graphics();
      for (let k = 0; k < 40; k++) { const a = (k / 40) * Math.PI * 2, r = (70 + ((k * 37) % 23)) * craterScale(m); lip.rect(Math.round(Math.cos(a) * r * 1.3), Math.round(Math.sin(a) * r * 0.75), 3 + (k % 3), 2 + (k % 2)).fill(k % 3 ? 0x3d3730 : 0x524a3f); }
      box.addChildAt(lip, 0);
      items.push({ m, box, fx: null, bits: [] });
      continue;
    }
    // vstup do štoly: za první linií vítěze (mezi první a podpůrnou linií), odtud vede tunel pod zemí nikoho
    const sup = lineY(f, 'support');
    const x = Math.round(openX0 + (openX1 - openX0) * (f === 0 ? 0.45 : 0.55)), y = Math.round(sup != null ? (frontY(f) + sup) / 2 : frontY(f) - toEnemy * 40);
    const box = new Container(); box.x = x; box.y = y; layer.addChild(box);
    const g = new Graphics();
    // vytěžená hlína v pytlích (hromada roste s časem kopání)
    for (let k = 0; k < 14; k++) { const bx = -38 + (k % 7) * 7 - ((k / 7) | 0) * 3, by = 10 - ((k / 7) | 0) * 4; g.rect(bx, by, 7, 4).fill(0x3d3730).rect(bx + 1, by, 5, 3).fill(k % 2 ? 0x857a68 : 0x6b6152).rect(bx + 1, by, 5, 1).fill(0xa39782); }
    const aditTex = m.status === 'collapsed' ? aditCol : adit;
    if (aditTex) { /* vstup je sprite (níž) */ } else if (m.status === 'collapsed') {
      g.rect(-10, -8, 20, 14).fill(0x2b2722); for (let k = 0; k < 10; k++) g.rect(-10 + ((k * 7) % 20), -8 + ((k * 5) % 14), 4, 3).fill(0x524a3f); // zasypáno
      g.rect(-12, -10, 2, 6).fill(0x6b6152).rect(8, -12, 2, 5).fill(0x6b6152); // zlomené trámy
    } else {
      g.rect(-11, -12, 22, 18).fill(0x0e0d0c); // černý otvor štoly
      g.rect(-13, -14, 3, 20).fill(0x6b6152).rect(10, -14, 3, 20).fill(0x6b6152).rect(-14, -16, 28, 3).fill(0x857a68); // rám z trámů
      g.rect(18, -12, 2, 14).fill(0x524a3f).rect(30, -12, 2, 14).fill(0x524a3f).rect(18, -13, 14, 2).fill(0x857a68).circle(25, -12, 3).fill(0x3d3730); // rumpál
      g.rect(24, -12, 1, 10).fill(0xa39782); // lano
    }
    // tunel pod zemí nikoho (5. 12.): tmavý pruh s tečkami a větracími šachtami od vstupu k nepřátelské první linii, roste s kopáním
    const tun = new Graphics();
    let redrawTun = null;
    if (m.status === 'digging') {
      // postup kopání (6. 12.): od novin s výhrou (won + 1) do novin s výbuchem (at), plynule po hodinách; přepočítává se každou minutu
      redrawTun = () => {
        tun.clear();
        const now = new Date(), sinceTick = (((now.getUTCHours() + now.getUTCMinutes() / 60 + 11) % 24)) / 24;
        const start = (m.won ?? roster.day) + 1;
        const prog = m.devProgress != null ? m.devProgress : Math.min(1, Math.max(0.1, ((roster.day - start) + sinceTick) / Math.max(1, (m.at ?? start + 1) - start)));
        const dy = (frontY(e) - y) * 0.92 * prog; box.dyHead = dy; const n = Math.floor(Math.abs(dy) / 5), dir = dy < 0 ? -1 : 1;
        for (let k = 1; k <= n; k++) {
          const ty = dir * k * 4, tx = Math.round(Math.sin(k * 0.3) * 2);
          tun.rect(tx - 4, ty - 1, 9, 5).fill(0x6b6152).rect(tx - 3, ty, 7, 3).fill(0x2b2722).rect(tx - 1, ty + 1, 3, 1).fill(0x0e0d0c); // pás čerstvé hlíny nad tunelem s tmavým středem
          if (k % 3 === 0) tun.rect(tx - 6, ty + 2, 2, 2).fill(0xa39782).rect(tx + 5, ty, 2, 2).fill(0xa39782); // vyhozená hlína po stranách
          if (k % 9 === 0) tun.rect(tx - 2, ty - 1, 5, 4).fill(0x857a68).rect(tx - 1, ty, 3, 2).fill(0x0e0d0c); // větrací šachta
        }
        tun.rect(-4, dy - 2, 9, 5).fill(0xd98f3f).rect(-2, dy - 1, 5, 3).fill(0xf0c060); // čelba: kde se právě kope (světlo lampy)
        tun.alpha = 0.9;
      };
      redrawTun();
    }
    box.addChild(tun);
    g.visible = !aditTex; // násep ze spritu má pytle sám
    box.addChild(g);
    if (aditTex) { const a = new Sprite(aditTex); a.anchor.set(0.5, 1); a.y = 10; box.addChild(a); }
    const set = tex[theme.factions[f].sprite];
    if (set && m.status !== 'collapsed') { const sp = new Sprite(set.west || set.south); sp.anchor.set(0.5, 30 / 32); sp.x = 40; sp.y = 4; box.addChild(sp); }
    const fx = new Graphics(); box.addChild(fx);
    items.push({ m, box, fx, bits: [], next: 1500, redrawTun, nextTun: 60000 });
  }
  function update(now, dt) {
    for (const it of items) {
      if (it.m.status !== 'digging') continue;
      it.next -= dt;
      if (it.redrawTun && (it.nextTun -= dt) <= 0) { it.nextTun = 60000; it.redrawTun(); }
      if (it.next <= 0) { it.next = 1800 + Math.random() * 2600; for (let k = 0; k < 4; k++) it.bits.push({ x: (Math.random() - 0.5) * 10, y: -4, vx: (Math.random() - 0.5) * 0.04, vy: -0.05 - Math.random() * 0.04, t: 0 }); }
      it.fx.clear();
      it.bits = it.bits.filter((b) => (b.t += dt) < 700);
      for (const b of it.bits) { b.x += b.vx * dt; b.vy += 0.00018 * dt; b.y += b.vy * dt; it.fx.rect(Math.round(b.x), Math.round(b.y), 2, 2).fill(0x524a3f); }
    }
  }
  const sites = items.filter((it) => it.m.status === 'digging').map((it) => ({ faction: it.m.faction, x: it.box.x, y: it.box.y, get head() { return { x: it.box.x, y: it.box.y + (it.box.dyHead || 0) }; } }));
  return { update, items, sites };
}
