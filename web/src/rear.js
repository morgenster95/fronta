// Týl za nemocnicemi (10. 12. 2026, NÁVRH, jen dev náhled /?rear=1): pás map.rear dlaždic za okrajem mapy,
// u Hegemonie nahoře (y < 0), u Concordu dole (y > výška mapy). Mřížka mapy ani stav se nemění.
// Obsah od okraje mapy dál: polní cesta s kuchyní a rozcestníkem → baterie děl v okopech (obsluha se hýbe, nosič granátů chodí
// mezi skladem a děly) → muniční sklad (bedny, sudy, muniční vozy) → železniční vlečka. Telefonní sloupy vedou od baterie k frontě.
// Park tanků (až přijdou tanky): /?rear=1&tankpark=1. Počet děl: /?rear=1&guns=4 (výchozí 4 na stranu).
// Rekvizity: props/rear_*.png (PixelLab, arch art/cine/rear_sheet_a.png, měřítko 1 px = 5,8 cm zkontrolované s vojákem),
// paleta granátů, rozcestník, nábojnice, cesta a koleje kreslené v kódu (Trench-24). Děla a okopy jsou stejné jako v guns.js.
import { AnimatedSprite, Container, Graphics, Rectangle, Sprite, Texture } from 'pixi.js';
import { loadTexture } from './assets.js';

const C = { ink: 0x0e0d0c, d: 0x1c1a17, m0: 0x2b2722, m1: 0x3d3730, m2: 0x524a3f, m3: 0x6b6152, sand: 0x857a68, bone: 0xa39782, pale: 0xc4b8a0,
  steel: 0x4a4f52, steel2: 0x666d70, grey: 0x8a9295, brass: 0xd98f3f, brass2: 0xc9c26a, olive: 0x6f7148, olive2: 0x545639, rust: 0x7e3b2a, snow: 0xc9d3d9, snow2: 0x9aa7b1 };

export async function initRear({ world, anchor, map, theme, tex, anims, openX0, openX1, snow = 0, V = '' }) {
  const q = new URLSearchParams(location.search);
  if (!map.rear) return { update() {} };
  const T = map.tile, R = map.rear * T, H = map.H * T;
  const load = (n) => loadTexture(`/assets/props/${n}.png${V}`).catch(() => null);
  const names = ['gun_pit', 'gun_heg', 'gun_con', 'rear_crates', 'rear_kitchen', 'rear_drums', 'rear_pole', 'tank_heg_front', 'tank_con_back', 'truck_heg', 'truck_con'];
  const P = Object.fromEntries(await Promise.all(names.map(async (n) => [n, await load(n)])));
  // bedny a sudy v kódu ve správném měřítku (12. 12., uživatel: původní byly ~1,7× moc velké; 1 px = 5,8 cm): bedna 0,7×0,5 m = 12×9 px, sud 0,55×0,85 m = 9×14 px
  const mk = (w, h, draw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d'); draw((col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); }); return Texture.from(c); };
  const hex = (n) => `#${n.toString(16).padStart(6, '0')}`;
  const crate = (r, x, y) => { r(hex(C.ink), x, y, 12, 9); r(hex(C.m3), x + 1, y + 1, 10, 7); r(hex(C.sand), x + 1, y + 1, 10, 1); r(hex(C.m2), x + 1, y + 4, 10, 1); r(hex(C.m1), x + 5, y + 1, 1, 7); r(hex(C.bone), x + 8, y + 3, 2, 1); r(hex(C.rust), x + 2, y + 2, 2, 1); };
  P.rear_crates = mk(26, 19, (r) => { crate(r, 0, 10); crate(r, 14, 10); crate(r, 7, 1); });
  const drum = (r, x, y) => { r(hex(C.ink), x, y, 9, 14); r(hex(C.olive2), x + 1, y + 1, 7, 12); r(hex(C.olive), x + 1, y + 1, 2, 12); r(hex(C.steel2), x + 1, y + 3, 7, 1); r(hex(C.steel2), x + 1, y + 10, 7, 1); r(hex(C.ink), x + 1, y, 7, 1); r(hex(C.grey), x + 2, y + 1, 5, 1); };
  P.rear_drums = mk(20, 19, (r) => { drum(r, 0, 5); drum(r, 10, 5); drum(r, 5, 0); });
  // pásy animací vozidel (9 snímků, convoy.js): točí se kola, kůň kráčí
  const sheet = async (n) => { const t = await load(`${n}_anim`); if (!t) return P[n] ? [P[n]] : null; const w = t.width / 9; return Array.from({ length: 9 }, (_, i) => new Texture({ source: t.source, frame: new Rectangle(i * w, 0, w, t.height) })); };
  const [truckH, truckC, cart] = await Promise.all(['truck_heg', 'truck_con', 'cart_horse'].map(sheet));
  const fleet = [];
  const ground = new Container(), layer = new Container();
  world.addChildAt(ground, world.getChildIndex(anchor) + 1);
  world.addChildAt(layer, world.getChildIndex(ground) + 1);
  layer.sortableChildren = true;
  const nGuns = Number(q.get('guns') || theme.rear?.guns || 4);
  const tankPark = !q.has('notankpark') && theme.rear?.tankPark !== false; // park tanků je ve výchozím stavu zapnutý (12. 12., uživatel: tanky tam měly být)
  const walkers = [], idlers = [], guns = [], info = {}; // info: pro Day reel (poloha parku tanků)
  const W0 = openX0 + 60, W1 = openX1 - 60;

  for (let f = 0; f < 2; f++) {
    // y ve vzdálenosti d za okrajem mapy (Hegemonie nahoru, Concord dolů)
    const Y = (d) => (f === 0 ? -d : H + d);
    const base = theme.factions[f].sprite;
    const toEnemy = f === 0 ? 'south' : 'north';
    const put = (t, x, y, ax = 0.5, ay = 1) => { if (!t) return null; const s = new Sprite(t); s.anchor.set(ax, ay); s.x = Math.round(x); s.y = Math.round(y); s.zIndex = s.y; layer.addChild(s); return s; };
    const g = new Graphics(); ground.addChild(g);
    // udusaný sníh a bláto (skvrny 2 px poloprůhledně, hustší uprostřed, roztřepený okraj)
    const trample = (x0, y0, x1, y1, a = 0.3) => {
      const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rx = (x1 - x0) / 2, ry = (y1 - y0) / 2;
      for (let y = y0; y < y1; y += 2) for (let x = x0; x < x1; x += 2) {
        const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2, h = ((x * 73856093) ^ (y * 19349663)) >>> 0;
        if (d < 1 - (h % 100) / 260) g.rect(x, y, 2, 2).fill({ color: h % 5 === 0 ? C.m0 : C.m1, alpha: a * (1 - d * 0.6) });
      }
    };
    const path = (x, y0, y1) => { for (let y = Math.min(y0, y1); y < Math.max(y0, y1); y += 2) { const h = (y * 2654435761) >>> 0; g.rect(x - 3 + (h % 3) - 1, y, 6 - (h % 2), 2).fill({ color: C.m1, alpha: 0.28 }); if (h % 7 === 0) g.rect(x - 1, y, 2, 2).fill({ color: C.d, alpha: 0.4 }); } };

    // polní cesta podél okraje mapy: rozježděná (poloprůhledně přes terén jako convoy.js), nepravidelné okraje, kaluže
    const roadY = Y(56);
    for (let x = W0 - 60; x < W1 + 60; x += 4) {
      const k = (x * 7919) % 17, w = Math.sin(x / 97) * 2 + Math.sin(x / 31);
      g.rect(x, roadY - 11 + w, 4, 22 - (k % 3)).fill({ color: C.m1, alpha: 0.32 });
      g.rect(x, roadY - 7 + w + (k % 3 === 0 ? 1 : 0), 4, 2).fill({ color: C.d, alpha: 0.6 });
      g.rect(x, roadY + 4 + w + (k % 4 === 0 ? 1 : 0), 4, 2).fill({ color: C.d, alpha: 0.6 });
      if (k === 5) g.rect(x, roadY - 2 + w, 7, 2).fill({ color: 0x2a3138, alpha: 0.7 });
      if (k === 9) g.rect(x + 1, roadY - 12 + w, 2, 1).fill({ color: C.m0, alpha: 0.5 });
    }
    // železniční vlečka nejdál vzadu (pražce + dvě kolejnice)
    const railY = Y(R / T > 40 ? 680 : R - 60);
    for (let x = W0 - 60; x < W1 + 60; x += 9) g.rect(x, railY - 6, 4, 13).fill(C.m2).rect(x, railY - 6, 4, 1).fill(C.m3);
    g.rect(W0 - 60, railY - 4, W1 - W0 + 120, 2).fill(C.steel2).rect(W0 - 60, railY + 3, W1 - W0 + 120, 2).fill(C.steel2);
    g.rect(W0 - 60, railY - 4, W1 - W0 + 120, 1).fill(C.grey).rect(W0 - 60, railY + 3, W1 - W0 + 120, 1).fill(C.grey);

    // baterie děl: okopy v řadě, uprostřed otevřené fronty (u Concordu posunutá, ať nejsou přesně proti sobě)
    const batY = Y(250), span = 150;
    const cx0 = (W0 + W1) / 2 + (f === 0 ? -260 : 260) - ((nGuns - 1) * span) / 2;
    const dumpY = Y(410);
    for (let i = 0; i < nGuns; i++) {
      const x = cx0 + i * span;
      const pit = put(P.gun_pit, x, batY + 25, 0.5, 0.6 + 0.4); if (pit) pit.zIndex = batY - 40;
      const gun = put(f === 0 ? P.gun_heg : P.gun_con, x, batY + 12, 0.5, 1); if (gun) gun.zIndex = batY;
      // granáty u okopu (kresleno v kódu: mosaz na paletě) a hromádka vystřílených nábojnic
      const sh = new Graphics(); sh.x = Math.round(x + (f === 0 ? -40 : 40)); sh.y = Math.round(batY + 18); sh.zIndex = sh.y;
      sh.rect(-8, -2, 17, 4).fill(C.m2).rect(-8, -2, 17, 1).fill(C.m3);
      for (let k = 0; k < 5; k++) sh.rect(-7 + k * 3, -9, 2, 7).fill(C.brass).rect(-7 + k * 3, -10, 2, 1).fill(C.steel2).rect(-7 + k * 3, -9, 1, 7).fill(C.brass2);
      for (let k = 0; k < 4; k++) sh.rect(12 + (k % 2) * 3, 0 + (k >> 1), 3, 1).fill(k % 2 ? C.brass2 : C.brass);
      layer.addChild(sh);
      // obsluha: dva u děla (práce / kouření / zahřívání rukou se střídají), jeden nosí granáty ze skladu
      for (const [dx, dy, dir] of [[-26, 6, 'east'], [26, 6, 'west']]) idlers.push(actor(base, x + dx, batY + dy, dir));
      walkers.push({ base, a: actor(base, x - 10, dumpY - 10, 'south'), from: dumpY - 14, to: batY + 30, x: x - 10, t: Math.random(), speed: 0.000035 + Math.random() * 0.00001 });
      guns.push({ x, y: batY, f, next: 2000 + i * 1700 + Math.random() * 3000, flash: 0, fx: new Graphics() });
      const gfx = guns.at(-1).fx; gfx.zIndex = batY + 1; layer.addChild(gfx);
      trample(x - 70, batY - 30, x + 70, batY + 50, 0.26);
      path(x - 10, dumpY - 6, batY + 30);
      // telefonní linka od baterie k frontě (sloupy po ~3 m výšky, drát mezi nimi)
      if (i === 0) {
        const px = x - 50, ys = [];
        for (let d = 210; d > -40; d -= 70) { put(P.rear_pole, px, Y(d)); ys.push(Y(d)); }
        // drát mezi sloupy (dvě linky na břevnu, lehce prověšené)
        const wire = new Graphics(); wire.zIndex = Math.max(...ys) + 1;
        for (let k = 0; k + 1 < ys.length; k++) for (const ox of [-11, 10]) {
          const a0 = ys[k] - 52, a1 = ys[k + 1] - 52;
          for (let t = 0; t <= 1; t += 1 / 24) wire.rect(px + ox + 0, Math.round(a0 + (a1 - a0) * t + Math.sin(Math.PI * t) * 3), 1, 1).fill(C.d);
        }
        layer.addChild(wire);
      }
    }
    // muniční sklad: bedny ve dvou řadách, sudy, muniční vozy (bez koní: stojí)
    trample(cx0 - 100, dumpY - 40, cx0 + (nGuns - 1) * span + 140, dumpY + 50, 0.24);
    for (let r = 0; r < 2; r++) for (let k = 0; k < 6; k++) put(P.rear_crates, cx0 - 20 + k * 44 + (r % 2) * 18, dumpY + r * 30);
    put(P.rear_drums, cx0 - 70, dumpY + 22); put(P.rear_drums, cx0 + 270, dumpY + 10);
    // polní kuchyně u cesty, fronta vojáků na jídlo, rozcestník
    const kx = cx0 + (nGuns - 1) * span + 220;
    put(P.rear_kitchen, kx, roadY + (f === 0 ? -16 : 40));
    for (let k = 0; k < 3; k++) idlers.push(actor(base, kx - 40 - k * 16, roadY + (f === 0 ? -14 : 42), k === 0 ? 'east' : 'east', true));
    const sp = new Graphics(); sp.x = Math.round(cx0 - 120); sp.y = Math.round(roadY + (f === 0 ? -14 : 30)); sp.zIndex = sp.y;
    sp.rect(-1, -36, 3, 36).fill(C.m2).rect(-1, -36, 1, 36).fill(C.m3); // sloupek 2,1 m
    for (const [yy, dir] of [[-34, 1], [-27, -1], [-20, 1]]) { const x0 = dir > 0 ? 2 : -12; sp.rect(x0, yy, 11, 4).fill(C.bone).rect(x0, yy, 11, 1).fill(C.pale).rect(dir > 0 ? x0 + 10 : x0, yy + 1, 1, 2).fill(C.m2).rect(x0 + 2, yy + 2, 6, 1).fill(C.m1); }
    layer.addChild(sp);
    // provoz na cestě: auta strany a povoz s koněm, z profilu, tam i zpět (obrázky míří doprava)
    for (let i = 0; i < 4; i++) {
      const horse = cart && i % 2 === 1, frames = horse ? cart : f === 0 ? truckH : truckC;
      if (!frames) continue;
      const dir = (i + f) % 2 ? 1 : -1, sp = new Sprite(frames[0]); sp.anchor.set(0.5, 1); sp.scale.x = dir; layer.addChild(sp);
      fleet.push({ sp, frames, dir, v: horse ? 0.014 : 0.03, x: W0 + ((i + 0.5) / 4) * (W1 - W0), y: roadY + (dir > 0 ? 6 : -2), ph: i * 2 });
    }
    // nákladní auto u skladu (z profilu, stojí)
    put(f === 0 ? P.truck_heg : P.truck_con, cx0 - 150, dumpY + 20);

    // park tanků (až přijdou tanky): tanky čelem k nepříteli, sudy s palivem, bedny, mechanici
    if (tankPark) { // 16. 12.: obě strany (Hegemonie 3 Eisenwurmy, Concord 5 Alderů); tanky stojí a mechanici na nich pracují
      const tx0 = (W0 + W1) / 2 + (f === 0 ? 520 : -520);
      const tY = Y(330);
      info[f === 0 ? "tank" : "tankC"] = { x: tx0, y: tY, roadY }; // info.tank = Hegemonie (reel-front34), tankC = Concord
      trample(tx0 - 160, tY - 100, tx0 + 160, tY + 40, 0.42);
      // stopy pásů od parku k cestě
      for (const ox of [-90, 0, 90]) for (let d = 0; d < Math.abs(tY - roadY) - 20; d += 4) { const yy = f === 0 ? tY + 8 + d : tY - 70 - d; g.rect(tx0 + ox - 19, yy, 5, 2).fill({ color: C.d, alpha: 0.45 }).rect(tx0 + ox + 14, yy, 5, 2).fill({ color: C.d, alpha: 0.45 }); }
      const nT = f === 0 ? 3 : 5, gap = f === 0 ? 90 : 62, x00 = tx0 - ((nT - 1) * gap) / 2;
      for (let k = 0; k < nT; k++) {
        const ts = put(f === 0 ? P.tank_heg_front : P.tank_con_back, x00 + k * gap, tY);
        const idler = f === 0 || k % 2 === 0 ? actor(base, x00 + k * gap + (f === 0 ? 30 : 34), tY + 6, 'west') : null;
        if (idler) idlers.push(idler);
        if (ts) (info.tankSprites ||= [[], []])[f].push({ spr: ts, x: x00 + k * gap, y: tY - ts.height / 2, idler }); // živé tanky (tank-routes) zaujmou místo svého stojícího kusu a ten skryjí; mechanik u něj pracuje jen, když tank stojí v depu (17. 12.)
      }
      put(P.rear_drums, tx0 - 140, tY + 30); put(P.rear_drums, tx0 + 140, tY - 70); put(P.rear_crates, tx0 + 130, tY + 30);
    }
  }

  // voják ze hry s animací (nikdo nestojí zkamenělý): střídá práci, kouření, zahřívání rukou a dupání
  function actor(base, x, y, dir, queue = false) {
    const A = anims[base] || {};
    const pick = (n, d) => A[n]?.[d] || A[n]?.south || A[n]?.north;
    const face = dir === 'east' || dir === 'west' ? dir : (base === 'concord' ? 'north' : 'south');
    const opts = queue ? [['idle', face === 'east' || face === 'west' ? (base === 'concord' ? 'north' : 'south') : face]] : [['work', dir], ['smoke', 'any'], ['warmhands', 'any'], ['work', dir]]; // fronta u kuchyně: jediná animace, žádné střídání (jiné animace mají jiné snímky a vojáka to nadhazuje o pixely)
    const frames = (n, d) => pick(n, d === 'any' ? (base === 'concord' ? 'north' : 'south') : d) || [tex[base]?.[dir] || tex[base]?.south];
    const a = new AnimatedSprite(frames(...opts[0])); a.anchor.set(0.5, 30 / 32); a.x = Math.round(x); a.y = Math.round(y); a.zIndex = a.y; a.animationSpeed = 0.1; a.play(); layer.addChild(a);
    a._opts = opts; a._k = 0; a._next = 2500 + Math.random() * 5000; a._frames = frames;
    a._mode = 'work';
    a._setMode = (mode) => { // 'stand' = jen stojí čelem k nepříteli (tank je pryč), 'work' = střídá práci (tank stojí v depu)
      if (a._mode === mode) return; a._mode = mode;
      if (mode === 'stand') { a.textures = frames('idle', 'any'); a.animationSpeed = 0.05; } else { a._k = 0; a.textures = frames(...opts[0]); a.animationSpeed = 0.1; }
      a.play();
    };
    return a;
  }

  function update(now, dt) {
    for (const v of fleet) {
      v.x += v.dir * v.v * dt; if (v.x > W1 + 80) v.x = W0 - 80; if (v.x < W0 - 80) v.x = W1 + 80;
      v.sp.x = Math.round(v.x); v.sp.y = Math.round(v.y + (Math.floor(now / 180 + v.ph) % 2)); v.sp.zIndex = v.sp.y;
      v.sp.texture = v.frames[Math.floor(now / 110 + v.ph) % v.frames.length];
    }
    for (const a of idlers) {
      a._next -= dt;
      if (a._opts.length < 2 || a._mode === 'stand') continue;
      if (a._next <= 0) { a._k = (a._k + 1) % a._opts.length; a.textures = a._frames(...a._opts[a._k]); a.play(); a._next = 3000 + Math.random() * 5000; }
    }
    // nosič granátů: sklad → dělo → zpět (chůze tam a zpět, otočí se)
    for (const w of walkers) {
      w.t = (w.t + dt * w.speed) % 2;
      const u = w.t < 1 ? w.t : 2 - w.t;
      const toGun = w.to > w.from ? 'south' : 'north', back = toGun === 'south' ? 'north' : 'south';
      const dir = w.t < 1 ? toGun : back;
      if (w.dir !== dir) { w.dir = dir; const fr = anims[w.base]?.walk?.[dir]; if (fr) { w.a.textures = fr; w.a.play(); } }
      w.a.y = Math.round(w.from + (w.to - w.from) * u); w.a.zIndex = w.a.y;
    }
    // výstřely baterie: záblesk, kouř (dopad dělá guns.js jen pro skutečné dělo; týl je zatím kulisa)
    for (const g of guns) {
      g.next -= dt; g.fx.clear();
      if (g.next <= 0 && !theme.__quiet) { g.next = 9000 + Math.random() * 9000; g.flash = 140; g.puffs = [...(g.puffs || []), ...Array.from({ length: 4 }, () => ({ x: (g.f === 0 ? 20 : -22) + (Math.random() - 0.5) * 6, y: (g.f === 0 ? -8 : -30), r: 2, a: 0.7 }))]; }
      const mx = g.x + (g.f === 0 ? 20 : -22), my = g.y + (g.f === 0 ? -8 : -30);
      if (g.flash > 0) { g.fx.circle(mx, my, 6).fill({ color: 0xfff6dc, alpha: 0.9 }).circle(mx, my, 11).fill({ color: C.brass, alpha: 0.35 }); g.flash -= dt; }
      for (const p of g.puffs || []) { p.y -= 0.01 * dt; p.r += 0.006 * dt; p.a -= 0.0004 * dt; if (p.a > 0) g.fx.circle(g.x + p.x, g.y + p.y, p.r).fill({ color: 0x9a958a, alpha: p.a }); }
      if (g.puffs) g.puffs = g.puffs.filter((p) => p.a > 0);
    }
  }
  return { update, guns, info };
}
