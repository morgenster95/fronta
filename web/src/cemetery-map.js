// Samostatná mapa hřbitova (12. 12., NÁVRH, mimo herní mapu): vlastní plátno, dvě strany, ohrádka pro každý rod, hledání rodu.
// Data: /data/cemetery.json (engine/cemetery.js). Zapíná se theme.cemetery.enabled nebo dev /?mapcem=1.
import { Application, Container, Graphics, Sprite, Text } from 'pixi.js';
import { loadTexture } from './assets.js';

const SPR = { heg: { cross: 4, stone: 3, fine: 4, crypt: 1 }, con: { cross: 4, stone: 3, fine: 3, crypt: 1 } };
const KINDS = ['cross', 'stone', 'fine', 'crypt'];
const PITCH = [17, 24, 28, 50], HT = [23, 28, 34, 54];
const PLOTH = 80, STEP = 94, WIDTH = 2600;

export function initCemeteryMap({ theme, openHouse, esc }) {
  const q = import.meta.env.DEV ? new URLSearchParams(location.search) : null;
  if (!(theme.cemetery?.enabled || q?.has('mapcem'))) return null;
  let data = null, loading = null, app = null, T = null;
  const sides = [], view = { x: 0, y: 0, z: 1 };
  let cur = 0, stage = null, mark = null, markT = 0;
  const $ = (id) => document.getElementById(id);

  const ensure = () => loading ||= fetch('/data/cemetery.json').then((r) => r.json()).then((d) => { data = d; }).catch(() => { loading = null; });

  function makePlot(e, sd, f) {
    const n = e.g.length, hasCrypt = e.g.some((g) => g[4] === 3);
    const cap = n <= 2 ? 2 : n <= 4 ? 4 : n <= 8 ? 8 : 12;
    const top = Math.max(...e.g.map((g) => (g[4] === 3 ? 0 : g[4])));
    const pitch = PITCH[top], ncols = cap / 2, cols = ncols + (hasCrypt ? 2 : 0);
    const w = cols * pitch + 14;
    const pc = new Container();
    const g = new Graphics();
    g.rect(0, 0, w, PLOTH - 8).fill({ color: 0x5b4c36, alpha: 0.35 });
    g.rect(0, 0, w, 1).fill(0x9a835a); g.rect(0, PLOTH - 9, w, 1).fill(0x9a835a); g.rect(0, 4, w, 1).fill(0x7a6644); g.rect(0, PLOTH - 13, w, 1).fill(0x7a6644);
    for (let x = 0; x <= w - 2; x += 6) { g.rect(x, 0, 2, 7).fill(0x7a6644); g.rect(x, PLOTH - 15, 2, 7).fill(0x7a6644); }
    g.rect(0, 0, 2, PLOTH - 8).fill(0x7a6644); g.rect(w - 2, 0, 2, PLOTH - 8).fill(0x7a6644);
    pc.addChild(g);
    let cell = 0;
    e.g.slice().sort((a, b) => b[4] - a[4]).forEach((gr) => {
      const k = KINDS[gr[4]], tx = T[`${sd}_${k}${(gr[1] + e.h.length) % SPR[sd][k]}`]; if (!tx) return;
      const sp = new Sprite(tx); sp.anchor.set(0.5, 1);
      if (gr[4] === 3) { sp.x = 7 + pitch; sp.y = 9 + 54; }
      else { const c = (hasCrypt ? 2 : 0) + (cell % ncols), rw = Math.floor(cell / ncols); cell++; sp.x = 7 + c * pitch + pitch / 2; sp.y = 11 + HT[gr[4]] + rw * (HT[top] + 2); }
      pc.addChild(sp);
    });
    const t = new Text({ text: (e.f || e.h).slice(0, Math.max(3, Math.floor(w / 6))), style: { fontFamily: 'Silkscreen, monospace', fontSize: 9, fill: 0xf0e6c4 } });
    t.x = 1; t.y = -12; t.resolution = 2; pc.addChild(t);
    pc.eventMode = 'static'; pc.cursor = 'pointer'; pc.hitArea = { contains: (x, y) => x >= 0 && x <= w && y >= 0 && y <= PLOTH - 8 };
    let down = null;
    pc.on('pointerdown', (ev) => { down = [ev.global.x, ev.global.y]; });
    pc.on('pointerup', (ev) => { if (down && Math.hypot(ev.global.x - down[0], ev.global.y - down[1]) < 6) openHouse?.(e.h); });
    return { pc, w };
  }

  function buildSide(f) {
    const sd = f === 0 ? 'heg' : 'con', c = new Container(), plots = {};
    const list = [...data.sides[f]].sort((a, b) => a.g[0][2] - b.g[0][2]);
    let x = 20, y = 46, h = 0;
    const items = list.map((e) => ({ e, ...makePlot(e, sd, f) }));
    for (const it of items) { if (x + it.w > WIDTH) { x = 20; y += STEP; } it.pc.x = x; it.pc.y = y; plots[it.e.h] = { x: x + it.w / 2, y: y + PLOTH / 2, w: it.w, f: it.e.f, n: it.e.g.length }; x += it.w + 10; }
    h = y + STEP;
    const bg = new Graphics(); bg.rect(0, 0, WIDTH, h).fill(f === 0 ? 0x8a8a6a : 0x7f8a6c);
    for (let i = 0; i < WIDTH * h / 900; i++) { const px = ((i * 7919) % WIDTH), py = ((i * 104729) % h); bg.rect(px, py, 4, 2).fill({ color: 0xcfd2c0, alpha: 0.18 }); }
    c.addChild(bg); items.forEach((it) => c.addChild(it.pc));
    const title = new Text({ text: `${theme.factions[f].name.toUpperCase()} · THE CEMETERY`, style: { fontFamily: 'Silkscreen, monospace', fontSize: 14, fill: 0xffd34a } });
    title.x = 20; title.y = 6; c.addChild(title);
    return { c, plots, h };
  }

  function apply() { stage.position.set(view.x, view.y); stage.scale.set(view.z); }
  function clamp() { view.z = Math.max(0.35, Math.min(5, view.z)); }
  function zoomAt(px, py, nz) { const wx = (px - view.x) / view.z, wy = (py - view.y) / view.z; view.z = nz; clamp(); view.x = px - wx * view.z; view.y = py - wy * view.z; apply(); }

  async function setup() {
    await ensure(); if (!data) throw new Error('no data');
    T = {};
    for (const sd of ['heg', 'con']) for (const [k, n] of Object.entries(SPR[sd])) for (let i = 0; i < n; i++) T[`${sd}_${k}${i}`] = await loadTexture(`/assets/graves/${sd}_${k}${i}.png`).catch(() => null);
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
  }

  function showSide(f) {
    cur = f; if (!sides[f]) sides[f] = buildSide(f);
    stage.removeChildren(); stage.addChild(sides[f].c); sides[f].c.addChild(mark); mark.clear();
    document.querySelectorAll('#cemmap .cm-side').forEach((b) => b.classList.toggle('on', +b.dataset.f === f));
  }

  async function open(h) {
    $('cemmap').hidden = false;
    $('cemmap-view').dataset.loading = '1';
    try { if (!app) await setup(); } catch { $('cemmap-view').textContent = 'The cemetery register could not be loaded.'; return; }
    delete $('cemmap-view').dataset.loading;
    const f = h ? [0, 1].find((s) => data.sides[s].some((e) => e.h === h)) ?? cur : cur;
    showSide(f); app.resize();
    if (h && sides[f].plots[h]) go(h); else { view.z = Math.max(0.6, Math.min(1.2, app.screen.width / 900)); view.x = 0; view.y = 0; apply(); }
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
    $('cemmap-close').onclick = () => { $('cemmap').hidden = true; };
    document.querySelectorAll('#cemmap .cm-side').forEach((b) => { b.onclick = () => { if (data) { showSide(+b.dataset.f); view.x = 0; view.y = 0; view.z = Math.max(0.6, Math.min(1.2, app.screen.width / 900)); apply(); } }; });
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
  return { open, search, ensure };
}
