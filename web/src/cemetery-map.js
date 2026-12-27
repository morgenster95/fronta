// Samostatná mapa hřbitova (12. 12., NÁVRH, mimo herní mapu): vlastní plátno, dvě strany, ohrádka pro každý rod, hledání rodu.
// Data: /data/cemetery.json (engine/cemetery.js). Zapíná se theme.cemetery.enabled nebo dev /?mapcem=1.
import { Application, BitmapText, Container, Graphics, Rectangle, Sprite, Text, Texture } from 'pixi.js';
import { loadTexture } from './assets.js';

const SPR = { heg: { cross: 4, stone: 3, fine: 4, crypt: 1 }, con: { cross: 4, stone: 3, fine: 3, crypt: 1 } };
const KINDS = ['cross', 'stone', 'fine', 'crypt'];
const PITCH = [17, 24, 28, 50], HT = [23, 28, 34, 54];
const PLOTH = 80, STEP = 96, WIDTH = 2600;

import { dayNo } from './day.js';
import { signInAsOwner, sendCandle } from './claim.js';

let tipEl = null, tipText = '';
function tip(text, ev) {
  tipEl ||= document.getElementById('cemmap-tip');
  if (text === '') { tipEl.style.display = 'none'; return; }
  if (text) { tipText = text; tipEl.textContent = text; }
  tipEl.style.display = 'block'; const o = ev?.client || ev?.global; tipEl.style.left = `${(ev?.clientX ?? ev?.nativeEvent?.clientX ?? 0) + 12}px`; tipEl.style.top = `${(ev?.clientY ?? ev?.nativeEvent?.clientY ?? 0) + 12}px`;
}

export function initCemeteryMap({ theme, openHouse, esc, toast, getSoldier }) {
  const q = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
  if (!(theme.cemetery?.enabled || q?.has('mapcem'))) return null;
  let data = null, loading = null, app = null, T = null;
  const sides = [], view = { x: 0, y: 0, z: 1 };
  let cur = 0, stage = null, mark = null, markT = 0;
  const $ = (id) => document.getElementById(id);

  let loadedAt = 0;
  const ensure = () => loading ||= fetch('/data/cemetery.json', { cache: 'no-cache' }).then((r) => r.json()).then((d) => { data = d; loadedAt = Date.now(); }).catch(() => { loading = null; });
  // po denním rollu (13:00 UTC) smyčka přepíše cemetery.json; otevřená stránka si data po 5 minutách stáhne znovu a pozemky se přestaví
  async function freshen() {
    if (data && Date.now() - loadedAt > 300000) { loading = null; await ensure(); sides.length = 0; for (const k of Object.keys(lamps)) delete lamps[k]; lights.length = 0; }
  }

  let glowTex = null, flameTex = null; const lights = [];
  const lamps = {}; // handle -> [{ gl, fl }]
  const litLocal = (h) => { try { return localStorage.getItem(`candle:${h}`) === String(data?.day); } catch { return false; } };
  function setLit(h, on) { for (const l of lamps[h] || []) { l.gl.__lit = on; l.gl.tint = on ? 0xffffff : 0x7f90c0; l.fl.tint = on ? 0xffffff : 0xb8b09a; } }
  function lamp(pc, x, y, k, seed, h, lit, mine) { // svíčka: plamínek + měkká záře (sčítací průhlednost); svítí jen po úctě majitele
    if (!glowTex) {
      const c = document.createElement('canvas'); c.width = c.height = 48; const g = c.getContext('2d');
      const gr = g.createRadialGradient(24, 24, 1, 24, 24, 24); gr.addColorStop(0, 'rgba(255,214,120,.95)'); gr.addColorStop(0.35, 'rgba(255,170,70,.38)'); gr.addColorStop(1, 'rgba(255,140,40,0)');
      g.fillStyle = gr; g.fillRect(0, 0, 48, 48); glowTex = Texture.from(c);
      const f = document.createElement('canvas'); f.width = 3; f.height = 6; const hh = f.getContext('2d');
      hh.fillStyle = '#e9e2cc'; hh.fillRect(0, 3, 3, 3); hh.fillStyle = '#ffd36a'; hh.fillRect(1, 0, 1, 3); flameTex = Texture.from(f);
    }
    const gl = new Sprite(glowTex); gl.anchor.set(0.5); gl.x = x; gl.y = y - 3; gl.scale.set(1.5 * k); gl.blendMode = 'add'; gl.alpha = 0.7; gl.__lit = lit; gl.tint = lit ? 0xffffff : 0x7f90c0; gl.visible = lit || mine; pc.addChild(gl);
    const fl = new Sprite(flameTex); fl.anchor.set(0.5, 1); fl.x = x; fl.y = y; fl.tint = lit ? 0xffffff : 0xb8b09a; if (mine) fl.scale.set(1.5); pc.addChild(fl);
    (lamps[h] ||= []).push({ gl, fl });
    lights.push([gl, seed, k]);
    if (mine) { // vlastní rod: klepnutí na svíčku = zapálit (úcta, bez herní výhody)
      fl.eventMode = 'static'; fl.cursor = 'pointer'; fl.hitArea = { contains: (px, py) => Math.abs(px) < 16 && py > -22 && py < 12 };
      fl.on('pointerdown', (ev) => ev.stopPropagation());
      fl.on('pointerup', (ev) => { ev.stopPropagation(); lightCandle(h); });
    }
  }
  async function lightCandle(h) {
    await ensure();
    if (litLocal(h)) { toast?.('Your candle is already burning. It burns until the next morning edition at 13:00 UTC, and your soldier stays 5% safer until then.'); return true; }
    const s = getSoldier?.(h); if (!s) { toast?.('Sign in as the owner of this house to light a candle.'); return false; }
    const owner = await signInAsOwner(s, toast).catch(() => null); if (!owner) return false;
    const ok = await sendCandle(owner, data.day).catch(() => false);
    if (!ok) { toast?.('The candle could not be lit. Try again.'); return false; }
    try { localStorage.setItem(`candle:${h}`, String(data.day)); } catch { /* bez úložiště */ }
    setLit(h, true); toast?.('You lit a candle. It burns for the fallen of your house until the next morning edition, and your soldier is 5% less likely to be hurt tonight. Everyone who visits the cemetery can see it.');
    return true;
  }

  function makePlot(e, sd, f) {
    const n = e.g.length, hasCrypt = e.g.some((g) => g[4] === 3);
    const cap = n <= 2 ? 2 : n <= 4 ? 4 : n <= 8 ? 8 : n <= 12 ? 12 : Math.ceil(n / 4) * 4; // pozemek roste bez limitu (od 12 hrobů o dva sloupce)
    const top = Math.max(...e.g.map((g) => (g[4] === 3 ? 0 : g[4])));
    const pitch = PITCH[top], ncols = cap / 2, cols = ncols + (hasCrypt ? 2 : 0);
    const w = cols * pitch + 14;
    const pc = new Container();
    const build = () => {
    const g = new Graphics(), H = PLOTH - 8;
    g.rect(0, 0, w, H).fill(0x56683b); // trávník rodinného pozemku
    for (let i = 0; i < w * H / 60; i++) g.rect((i * 7919) % (w - 8) + 4, (i * 104729) % (H - 12) + 6, 2, 1).fill(i % 5 ? 0x6b8147 : 0x44552f);
    const hedge = (x, y, ww, hh) => { g.rect(x, y, ww, hh).fill(0x33482a); g.rect(x, y, ww, 2).fill(0x5d7d3a); for (let k = 0; k < ww * hh / 14; k++) g.rect(x + (k * 31) % ww, y + (k * 17) % hh, 2, 2).fill(k % 3 ? 0x426234 : 0x2a3b22); };
    const gate = Math.floor(w / 2) - 6;
    hedge(0, 0, w, 6); hedge(0, H - 6, gate, 6); hedge(gate + 12, H - 6, w - gate - 12, 6); hedge(0, 0, 4, H); hedge(w - 4, 0, 4, H);
    g.rect(gate - 2, H - 8, 3, 8).fill(0xb9b3a0); g.rect(gate + 11, H - 8, 3, 8).fill(0xb9b3a0); // sloupky branky
    pc.addChild(g);
    let cell = 0;
    e.g.slice().sort((a, b) => b[4] - a[4]).forEach((gr) => {
      const k = KINDS[gr[4]], tx = T[`${sd}_${k}${(gr[1] + e.h.length) % SPR[sd][k]}`]; if (!tx) return;
      const sp = new Sprite(tx); sp.anchor.set(0.5, 1);
      const sh = new Graphics(); pc.addChild(sh);
      if (gr[4] === 3) { sp.x = 7 + pitch; sp.y = 9 + 54; }
      else { const c = (hasCrypt ? 2 : 0) + (cell % ncols), rw = Math.floor(cell / ncols); cell++; sp.x = 7 + c * pitch + pitch / 2; sp.y = 11 + HT[gr[4]] + rw * (HT[top] + 2); }
      sp.eventMode = 'static'; sp.cursor = 'pointer';
      let sd0 = null; sp.on('pointerdown', (ev) => { sd0 = [ev.global.x, ev.global.y]; ev.stopPropagation(); });
      sp.on('pointerup', (ev) => { ev.stopPropagation(); if (sd0 && Math.hypot(ev.global.x - sd0[0], ev.global.y - sd0[1]) < 6) openHouse?.(e.h, gr[1]); });
      sp.on('pointerover', (ev) => tip(`${gr[0]} · ${theme.ranks?.[gr[3]] ?? ''} · fell on Day ${dayNo(gr[2])}`, ev)); sp.on('pointermove', (ev) => tip(null, ev)); sp.on('pointerout', () => tip(''));
      sh.ellipse(sp.x, sp.y - 1, tx.width * 0.42, 3).fill({ color: 0x1a2412, alpha: 0.4 });
      pc.addChild(sp);
      const mine = !!window.__mudMe && e.h === window.__mudMe, hsh = ((e.h.length * 31 + gr[1] * 17 + gr[2] * 13) >>> 0) % 100;
      const lit = !!e.l || litLocal(e.h);
      if (mine || lit) lamp(pc, sp.x + Math.round(tx.width / 2) - 1, sp.y - 2, mine ? 1.25 : 1, hsh, e.h, lit, mine);
    });
    const t = new BitmapText({ text: (e.f || e.h).slice(0, Math.max(3, Math.floor(w / 6))), style: { fontFamily: 'Silkscreen, monospace', fontSize: 9, fill: 0x2a261c } });
    t.x = 1; t.y = -13; pc.addChild(t);
    };
    pc.__build = build;
    pc.eventMode = 'static'; pc.cursor = 'pointer'; pc.hitArea = { contains: (x, y) => x >= 0 && x <= w && y >= 0 && y <= PLOTH - 8 };
    let down = null;
    pc.on('pointerdown', (ev) => { down = [ev.global.x, ev.global.y]; });
    pc.on('pointerup', (ev) => { if (down && Math.hypot(ev.global.x - down[0], ev.global.y - down[1]) < 6) openHouse?.(e.h); });
    return { pc, w };
  }

  function buildSide(f) {
    const sd = f === 0 ? 'heg' : 'con', c = new Container(), plots = {};
    const list = [...data.sides[f]].sort((a, b) => a.g[0][2] - b.g[0][2]);
    const X0 = 70, Y0 = 190, CW = WIDTH + 140, gx = CW / 2;
    let x = X0, y = Y0;
    const items = list.map((e) => ({ e, built: false, ...makePlot(e, sd, f) }));
    const rows = [];
    for (const it of items) { if (x + it.w > WIDTH + X0 - 20) { x = X0; y += STEP; } if (!rows.includes(y)) rows.push(y); it.pc.x = x; it.pc.y = y; plots[it.e.h] = { x: x + it.w / 2, y: y + PLOTH / 2 - 4, w: it.w, f: it.e.f, n: it.e.g.length }; x += it.w + 12; }
    const CH = y + STEP + 60;
    const bg = new Graphics(); bg.rect(0, 0, CW, CH).fill(0x4a5c36); // tráva
    for (let i = 0; i < CW * CH / 260; i++) { const px = (i * 7919) % CW, py = (i * 104729) % CH; bg.rect(px, py, 2, 2).fill(i % 7 === 0 ? 0x6e8a4a : i % 11 === 0 ? 0x3a4a2a : 0x587040); }
    for (let i = 0; i < CW * CH / 5000; i++) { const px = (i * 15485863) % CW, py = (i * 32452843) % CH; bg.rect(px, py, 2, 2).fill([0xe0c04a, 0xe8e4d8, 0xc86a6a][i % 3]); } // květiny
    for (const ry of rows) { // štěrkové cesty mezi řadami
      bg.rect(30, ry + PLOTH - 8, CW - 60, 20).fill(0xa8976c);
      for (let i = 0; i < CW / 6; i++) bg.rect(30 + (i * 6277) % (CW - 60), ry + PLOTH - 8 + (i * 31) % 20, 2, 2).fill(i % 3 ? 0xbfae82 : 0x8c7c58);
      bg.rect(30, ry - 22 + 0, 0, 0).fill(0);
    }
    bg.rect(30, Y0 - 38, CW - 60, 20).fill(0xa8976c); for (let i = 0; i < CW / 6; i++) bg.rect(30 + (i * 6277) % (CW - 60), Y0 - 38 + (i * 31) % 20, 2, 2).fill(i % 3 ? 0xbfae82 : 0x8c7c58);
    const wallC = f === 0 ? 0x8a8c90 : 0x9c9272;
    bg.rect(0, 0, CW, 12).fill(wallC); bg.rect(0, CH - 12, CW, 12).fill(wallC); bg.rect(0, 0, 12, CH).fill(wallC); bg.rect(CW - 12, 0, 12, CH).fill(wallC); // zeď
    bg.rect(0, 0, CW, 3).fill(0xc4c6c8); bg.rect(0, CH - 12, CW, 3).fill(0xc4c6c8); bg.rect(0, 12, CW, 3).fill(0x4a4c50); bg.rect(12, 0, 3, CH).fill(0x4a4c50);
    
    bg.rect(gx - 60, 0, 12, 36).fill(0xb9b3a0); bg.rect(gx + 48, 0, 12, 36).fill(0xb9b3a0); bg.rect(gx - 60, 0, 120, 6).fill(0xb9b3a0);
    bg.rect(gx - 48, 6, 96, 3).fill(0x2a261c); for (let k = -44; k < 48; k += 8) bg.rect(gx + k, 9, 2, 24).fill(0x2a261c);
    for (const ry of [Y0 - 38, ...rows.map((r) => r + PLOTH - 8)]) for (const lx of [40, CW - 40]) { bg.rect(lx, ry - 14, 2, 16).fill(0x2a261c); bg.rect(lx - 2, ry - 20, 6, 6).fill(0xf0c85a); bg.rect(lx - 14, ry - 32, 30, 30).fill({ color: 0xf0c85a, alpha: 0.16 }); bg.rect(lx - 8, ry - 26, 18, 18).fill({ color: 0xf0c85a, alpha: 0.22 }); } // lucerny
    c.addChild(bg);
    const trees = []; // stromy ze hry (props/tree.png), zrcadlené a rozestavené podél zdí
    for (let k = 50, i = 0; k < CW - 40; k += 130 + (i * 37) % 50, i++) { if (Math.abs(k - CW / 2) > 90) trees.push([k, 84]); trees.push([k + 55, CH - 24]); }
    for (let k = 140, i = 0; k < CH - 90; k += 150 + (i * 41) % 40, i++) { trees.push([36, k]); trees.push([CW - 36, k + 60]); }
    trees.forEach(([tx, ty], i) => { const sp = new Sprite(T.tree); sp.anchor.set(0.5, 0.92); sp.x = tx; sp.y = ty; if (i % 2) sp.scale.x = -1; c.addChild(sp); });
    if (T.church) { const ch = new Sprite(T.church); ch.anchor.set(0.5, 1); ch.scale.set(1.6); ch.x = gx; ch.y = Y0 - 34; c.addChild(ch); } // zničený kostel uprostřed
    items.forEach((it) => c.addChild(it.pc));
    const title = new Text({ text: `${theme.factions[f].name.toUpperCase().replace('THE ', '')} · THE CEMETERY`, style: { fontFamily: 'Silkscreen, monospace', fontSize: 16, fill: 0xf0e6c4 } });
    title.anchor.set(0.5, 0); title.x = gx; title.y = 50; title.resolution = 2; c.addChild(title);
    return { c, plots, h: CH, items, PLOTH };
  }

  function refresh() { // virtualizace: pozemky se kreslí až když jsou vidět (paměť, rychlost)
    const sd = sides[cur]; if (!sd || !app) return;
    const W = app.screen.width, H = app.screen.height, mg = 120;
    for (const it of sd.items) {
      const sx = view.x + it.pc.x * view.z, sy = view.y + it.pc.y * view.z;
      const vis = sx + it.w * view.z > -mg && sx < W + mg && sy + 80 * view.z > -mg && sy < H + mg;
      if (vis && !it.built) { it.pc.__build(); it.built = true; }
      it.pc.visible = vis;
    }
  }
  function apply() { stage.position.set(view.x, view.y); stage.scale.set(view.z); refresh(); }
  function clamp() { view.z = Math.max(0.35, Math.min(5, view.z)); }
  function zoomAt(px, py, nz) { const wx = (px - view.x) / view.z, wy = (py - view.y) / view.z; view.z = nz; clamp(); view.x = px - wx * view.z; view.y = py - wy * view.z; apply(); }

  async function setup() {
    await ensure(); if (!data) throw new Error('no data');
    T = {}; // jeden atlas (graves/atlas.png) místo ~30 souborů: Pixi kreslí hroby v jedné dávce
    const [base, idx] = await Promise.all([loadTexture('/assets/graves/atlas.png'), fetch('/assets/graves/atlas.json').then((r) => r.json())]);
    for (const [n, [x, y, w, h]] of Object.entries(idx)) T[n] = new Texture({ source: base.source, frame: new Rectangle(x, y, w, h) });
    T.tree = T.tree || null; T.church = T.map_church || null;
    app = new Application();
    await app.init({ resizeTo: $('cemmap-view'), background: 0x2a261c, antialias: false, roundPixels: true, resolution: Math.min(devicePixelRatio || 1, 2), autoDensity: true });
    $('cemmap-view').appendChild(app.canvas);
    stage = new Container(); app.stage.addChild(stage);
    app.stage.eventMode = 'static'; app.stage.hitArea = app.screen;
    const ptrs = new Map(); let last = 0;
    app.canvas.addEventListener('pointerdown', (e) => { ptrs.set(e.pointerId, [e.clientX, e.clientY]); last = ptrs.size === 2 ? Math.hypot(...[...ptrs.values()].reduce((a, p) => [a[0] - p[0], a[1] - p[1]], [0, 0])) : 0; });
    window.addEventListener('pointerup', (e) => ptrs.delete(e.pointerId));
    app.canvas.addEventListener('pointermove', (e) => {
      const p = ptrs.get(e.pointerId); if (!p) return;
      if (ptrs.size === 1) { view.x += e.clientX - p[0]; view.y += e.clientY - p[1]; apply(); }
      ptrs.set(e.pointerId, [e.clientX, e.clientY]);
      if (ptrs.size === 2) { const [a, b] = [...ptrs.values()]; const d = Math.hypot(a[0] - b[0], a[1] - b[1]); if (last) { const r = app.canvas.getBoundingClientRect(); zoomAt((a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top, view.z * d / last); } last = d; }
    });
    app.canvas.addEventListener('wheel', (e) => { e.preventDefault(); const r = app.canvas.getBoundingClientRect(); zoomAt(e.clientX - r.left, e.clientY - r.top, view.z * (e.deltaY < 0 ? 1.15 : 1 / 1.15)); }, { passive: false });
    mark = new Graphics();
    app.ticker.add(() => { const t = performance.now() / 200; for (const [gl, sd, k] of lights) gl.alpha = (gl.__lit ? (k > 1 ? 0.8 : 0.6) : 0.28) + (gl.__lit ? 0.25 : 0.12) * Math.sin(t + sd * 1.3) * Math.sin(t * 0.37 + sd); });
  }

  function showSide(f) {
    cur = f; if (!sides[f]) sides[f] = buildSide(f);
    stage.removeChildren(); stage.addChild(sides[f].c); sides[f].c.addChild(mark); mark.clear(); refresh();
    document.querySelectorAll('#cemmap .cm-side').forEach((b) => b.classList.toggle('on', +b.dataset.f === f));
  }

  async function open(h) {
    const ft = document.querySelector('footer'); $('cemmap').style.bottom = `${ft ? ft.offsetHeight : 0}px`;
    const cd = $('card')?.getBoundingClientRect(); $('cemmap').style.right = cd && cd.left > innerWidth * 0.4 && cd.width < innerWidth * 0.5 && cd.width > 0 ? `${innerWidth - cd.left}px` : '0px'; // na počítači nezakrývej boční panel
    $('cemmap').hidden = false; document.body.classList.add('cem-open');
    $('cemmap-view').dataset.loading = '1';
    try { if (!app) await setup(); else await freshen(); } catch { $('cemmap-view').textContent = 'The cemetery register could not be loaded.'; return; }
    delete $('cemmap-view').dataset.loading;
    if (!h && window.__mudMe && data.sides.some((sd) => sd.some((e) => e.h === window.__mudMe))) h = window.__mudMe;
    const f = h ? [0, 1].find((s) => data.sides[s].some((e) => e.h === h)) ?? cur : cur;
    showSide(f); app.resize();
    if (h === '@church') { view.z = 2.2; view.x = app.screen.width / 2 - (WIDTH + 140) / 2 * view.z; view.y = app.screen.height * 0.15 - 20 * view.z; apply(); return; }
    if (h && sides[f].plots[h]) go(h); else { view.z = Math.max(0.6, Math.min(1.2, app.screen.width / 900)); view.x = app.screen.width / 2 - ((WIDTH + 140) / 2) * view.z; view.y = 10; apply(); }
  }

  function go(h) {
    const p = sides[cur].plots[h]; if (!p) return;
    view.z = Math.max(1.6, Math.min(4, app.screen.width / (p.w + 120)));
    view.x = app.screen.width / 2 - p.x * view.z; view.y = app.screen.height / 2 - p.y * view.z; apply();
    mark.clear(); mark.rect(p.x - p.w / 2 - 4, p.y - PLOTH / 2 - 4 + 4, p.w + 8, PLOTH).stroke({ width: 3, color: 0xffd34a });
    markT = 0; const my = ++open.token;
    const tick = () => { if (open.token !== my) return; markT++; mark.alpha = 0.5 + 0.5 * Math.sin(markT / 6); if (markT < 900) requestAnimationFrame(tick); else mark.clear(); }; tick();
  }
  open.token = 0;

  function bindUi() {
    const close = () => { $('cemmap').hidden = true; document.body.classList.remove('cem-open'); };
    $('cemmap-close').onclick = close;
    document.querySelector('footer')?.addEventListener('click', (e) => { if (e.target.closest('button') && e.target.id !== 'cem-btn') close(); }, true); // jakékoli tlačítko ve spodní liště zavře hřbitov
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !$('cemmap').hidden) close(); });
    document.querySelectorAll('#cemmap .cm-side').forEach((b) => { b.onclick = () => { if (data) { showSide(+b.dataset.f); view.z = Math.max(0.6, Math.min(1.2, app.screen.width / 900)); view.x = app.screen.width / 2 - ((WIDTH + 140) / 2) * view.z; view.y = 10; apply(); } }; });
    $('cemmap-zin').onclick = () => zoomAt(app.screen.width / 2, app.screen.height / 2, view.z * 1.4);
    $('cemmap-zout').onclick = () => zoomAt(app.screen.width / 2, app.screen.height / 2, view.z / 1.4);
    const inp = $('cemmap-find'), ls = $('cemmap-hits');
    inp.oninput = () => { const hits = search(inp.value.trim().replace(/^@/, ''), 6); ls.innerHTML = hits.map((x) => `<li data-h="${esc(x.h)}">🪦 ${esc(x.f || x.h)} <span>@${esc(x.h)} · ${x.n}</span></li>`).join(''); };
    ls.onclick = (e) => { const li = e.target.closest('li'); if (!li) return; const h = li.dataset.h; ls.innerHTML = ''; inp.value = ''; const f = [0, 1].find((s) => data.sides[s].some((en) => en.h === h)); showSide(f); go(h); };
  }

  function search(q, max = 4) {
    if (!data || q.length < 2) return [];
    q = q.toLowerCase(); const out = [];
    for (const f of [0, 1]) for (const e of data.sides[f]) { if (out.length >= max) return out; if (e.h.toLowerCase().includes(q) || (e.f || '').toLowerCase().includes(q)) out.push({ h: e.h, f: e.f, side: f, n: e.g.length }); }
    return out;
  }
  bindUi();
  return { open, search, ensure, light: lightCandle, isLit: async (h) => { await ensure(); return litLocal(h); } };
}
