// Simulovaný život na frontě: dýchání, střelba, kulometné dávky, granáty, světlice, zdravotník u raněného, bombardování.
// Čistě vizuální a jen ve viditelné části mapy: nikoho to nezraní. Skutečné osudy řeší denní tah (pomalu).
//
// Tempo podle klidného dne na západní frontě: průběžná ojedinělá palba (odstřelovači, hlídky; plánovalo se ~4 náboje
// na pušku denně, tj. při tisících vojáků výstřel každých pár sekund někde na linii), občasné kulometné dávky
// a „morning hate“ při ranním a večerním stand-to, kdy obě strany pálí naplno.
import { AnimatedSprite, Container, Graphics, Sprite } from 'pixi.js';

const RATE = {
  shot: [600, 1600], // voják v záběru vystřelí (vždy s animací; záblesk patří k ní)
  distant: [250, 800], // záblesk na linii, jen při oddálení (vojáci jsou tečky)
  burst: [7000, 16000], // kulometná dávka (jen kulometčík s animací)
  shell: [20000, 50000],
  flare: [25000, 60000],
  barrageShell: [40, 150], // dělostřelectvo z dobyté kóty: hustá palba, ať je to na první pohled vidět
};
const rnd = (a, b) => a + Math.random() * (b - a);

// Ústí hlavně vůči patě (px) pro animace střelby; builtin = záblesk už je nakreslený ve snímcích z PixelLabu.
const MUZZLE = {
  // šikmé výstřely (natočení k nepříteli; pro opačnou stranu se snímky zrcadlí)
  'hegemony:diag': { x: 16, y: -17, builtin: true },
  'hegemony_sniper:diag': { x: 16, y: -17, builtin: true },
  'concord:diag': { x: 7, y: -24, builtin: true },
  'concord_sniper:diag': { x: 16, y: -18, builtin: true },
  concord: { x: 5, y: -31 },
  concord_sniper: { x: 5, y: -31 },
  concord_machinegunner: { x: -12, y: -18, builtin: true },
  hegemony: { x: 9, y: -17, builtin: true },
  hegemony_sniper: { x: 10, y: -17, builtin: true },
  hegemony_machinegunner: { x: -11, y: -25 },
};
const MEDIC_SPEED = 0.016; // px/ms ≈ 1 m/s

// „Morning hate“: stand-to za úsvitu a za soumraku (místní čas diváka) → palba ×3
export function standTo(date = new Date()) {
  const m = date.getHours() * 60 + date.getMinutes();
  return (m >= 330 && m < 375) || (m >= 1110 && m < 1155);
}

// Animace z PixelLabu můžou mít větší plátno (např. 44 px, rozšířené symetricky).
// Pata je vždy na řádku 30 původního 32px plátna → kotvu dopočítáme z velikosti snímku.
function setTex(sp, t) {
  if (sp.texture === t) return;
  sp.texture = t;
  const off = (t.height - 32) / 2;
  sp.anchor.set(0.5, (30 + off) / t.height);
}

export function createLife({ world, actorLayer, theme, anims, tex, map, dirs, fx = {}, aims = {}, breath = {}, sfx = null, winter = false, truce = false, onFlare = null }) {
  const layer = new Container(); // efekty nad terénem i vojáky
  world.addChild(layer);
  const particles = [];
  const actors = []; // dočasní chodící zdravotníci (ve vrstvě pod okrajem zákopu)
  const events = []; // naplánované výstřely kulometné dávky
  const t = { shot: rnd(...RATE.shot), distant: 0, burst: rnd(...RATE.burst), shell: rnd(...RATE.shell), flare: rnd(4000, 12000), barrage: 0, fire: 0 };
  const g = new Graphics();
  layer.addChild(g);
  let barrage = null; // { faction: cílová frakce }
  const fires = []; // požáry po dopadech dělostřelectva: { x, y, until }
  let shake = 0;
  const T = map.tile;
  const cellPos = ([cx, cy]) => ({ x: cx * T + 16, y: cy * T + 27 }); // stejně jako sloty vojáků

  // index buněk zákopů → (trasa, pořadí), aby zdravotník chodil po zákopu včetně cikcaku
  const cellIndex = new Map();
  map.paths.forEach((p, pi) => p.cells.forEach(([cx, cy], ci) => {
    const k = `${cx},${cy}`;
    if (!cellIndex.has(k)) cellIndex.set(k, { pi, ci });
  }));

  // --- animace postav: dýchání (idle) a jednorázová akce (výstřel) ---
  function setupSprite(s, sp) {
    const key = s.texKey;
    const dir = dirs[s.slot.d];
    const rest = tex[key][dir];
    const inhale = breath[key]?.[dir];
    const cycle = 2600 + Math.random() * 1400; // každý dýchá svým tempem
    // míření přímo k nepříteli: Hegemonie zepředu (jih), Concord zezadu (sever); snímek zamíření z PixelLabu
    s.aim = (s.slot.d === 0 || s.slot.d === 4) ? aims[key]?.[dir] : null;
    s.fire = null;
    const baseScale = sp.scale.x;
    s.restTex = () => { setTex(sp, rest); sp.scale.x = baseScale; sp.x = s.x; sp.y = s.y; };
    const phase = Math.random() * 4000;
    sp.animate = (now) => {
      if (s.nest || s.onWire) return; // kulometčík u hnízda je přikrčený; dobrovolníka u drátu animuje web/src/wire.js
      if (s.action) {
        const a = s.action;
        const t = now - a.t0;
        if (t < a.end) {
          setTex(sp, s.aim.tex);
          // jeden snímek výstřelu: ráz o 1 px dozadu (od nepřítele) + záblesk přesně na ústí hlavně
          const firing = t >= a.fireAt && t < a.fireAt + 70;
          sp.y = s.y + (firing ? (s.slot.d === 0 ? -1 : 1) : 0);
          if (firing && !a.fired) {
            a.fired = true;
            muzzle(s);
          }
          return;
        }
        s.action = null;
        sp.y = s.y;
        setTex(sp, tex[key][dir]);
      }
      if (s.wounded) return;
      if (s.stroll && strollStep(s, sp, now)) return; // procházka po zákopu (poručík, kaplan, odstřelovač)
      // drobná činnost v zákopu (22. 11.): kouří, jí z konzervy, v zimě si zahřívá ruce a podupává; 2–3 opakování a zpět
      if (s.fidget) {
        const f = s.fidget, k = Math.floor((now - f.t0) / 150);
        if (k < f.frames.length * f.loops) { setTex(sp, f.frames[k % f.frames.length]); return; }
        s.fidget = null;
        setTex(sp, rest);
      }
      // dýchání: ramena o 1 px dolů a zpět, nohy stojí, barvy beze změny
      if (inhale) setTex(sp, (now + phase) % cycle < cycle * 0.45 ? inhale : rest);
    };
  }

  // --- procházky po zákopu (10. 12., uživatel): poručík projde kus zákopu, kaplan dojde k raněnému, odstřelovač změní stanoviště.
  //     Chodí vojákův VLASTNÍ sprite (žádný dvojník), jen pár políček po zákopu a vrátí se přesně na své místo; engine o tom neví.
  //     Klepnutí funguje i za chůze (strollers → main.js pickAt). V reelech vypnuto (nikdo se nesmí objevit ani zmizet).
  const STROLL = { officer: { cells: [3, 6], pause: [2500, 5000] }, sniper: { cells: [2, 4], pause: [3000, 6000] }, chaplain: { cells: [3, 7], pause: [5000, 9000], wounded: true } };
  const STROLL_SPEED = 0.012; // px/ms, klidná chůze
  const strollers = new Set();
  const noStroll = new URLSearchParams(location.search).has('reel');
  let keep = () => false; // vybraný voják (otevřená karta) nechodí
  function startStroll(s, now, wounded) {
    const cfg = STROLL[s.archetype?.id], walk = anims[s.texKey]?.walk;
    if (!cfg || !walk) return false;
    const cx = Math.round((s.x - 16) / T), cy = Math.round((s.y - 27) / T);
    const hit = cellIndex.get(`${cx},${cy}`) || cellIndex.get(`${cx},${cy - 1}`) || cellIndex.get(`${cx},${cy + 1}`);
    if (!hit) return false;
    const cells = map.paths[hit.pi].cells;
    let to = null;
    if (cfg.wounded) { // kaplan: k nejbližšímu raněnému na stejném zákopu (do 8 políček)
      for (const w of wounded) {
        const wh = cellIndex.get(`${Math.round((w.x - 16) / T)},${Math.round((w.y - 27) / T)}`);
        if (wh && wh.pi === hit.pi && Math.abs(wh.ci - hit.ci) <= 8 && Math.abs(wh.ci - hit.ci) >= 2) { to = wh.ci - Math.sign(wh.ci - hit.ci); break; }
      }
    }
    if (to == null) to = hit.ci + (Math.random() < 0.5 ? -1 : 1) * Math.round(rnd(...cfg.cells));
    to = Math.max(0, Math.min(cells.length - 1, to));
    if (Math.abs(to - hit.ci) < 2) return false;
    const route = [{ x: s.x, y: s.y }];
    for (let i = hit.ci; i !== to; i += Math.sign(to - hit.ci)) route.push(cellPos(cells[i + Math.sign(to - hit.ci)]));
    s.stroll = { route, i: 0, x: s.x, y: s.y, phase: 'go', t0: now, last: now, pause: rnd(...cfg.pause), walk, look: dirs[s.slot.d] };
    strollers.add(s);
    return true;
  }
  function strollStep(s, sp, now) {
    const a = s.stroll, dt = Math.min(100, now - a.last);
    a.last = now;
    if (a.phase === 'pause') {
      setTex(sp, tex[s.texKey][a.look] || tex[s.texKey].south); sp.scale.x = 1;
      if (now - a.t0 > a.pause) { a.phase = 'back'; a.route.reverse(); a.i = 0; }
      return true;
    }
    let budget = dt * STROLL_SPEED, dir = a.dir || 'east';
    while (budget > 0 && a.i < a.route.length - 1) {
      const n = a.route[a.i + 1], dx = n.x - a.x, dy = n.y - a.y, d = Math.hypot(dx, dy);
      if (d > 0.01) dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : dy > 0 ? 'south' : 'north';
      if (d <= budget) { a.x = n.x; a.y = n.y; a.i++; budget -= d; } else { a.x += (dx / d) * budget; a.y += (dy / d) * budget; budget = 0; }
    }
    a.dir = dir;
    sp.x = Math.round(a.x); sp.y = Math.round(a.y); sp.scale.x = 1;
    const fr = a.walk[dir] || a.walk.east;
    setTex(sp, fr[Math.floor(now / 110) % fr.length]);
    if (a.i >= a.route.length - 1) {
      if (a.phase === 'go') { a.phase = 'pause'; a.t0 = now; }
      else { endStroll(s); }
    }
    return true;
  }
  function endStroll(s) {
    s.stroll = null;
    strollers.delete(s);
    s.restTex?.();
  }
  function strollTick(visible, now) {
    if (noStroll || quiet || strollers.size >= 2) return;
    const pool = visible.filter((s) => STROLL[s.archetype?.id] && !s.stroll && !s.action && !s.fidget && !s.wounded && !s.onWire && !s.nest && !s.dog && s.slot && !keep(s) && !(s.sprite && s.sprite.visible === false));
    if (!pool.length) return;
    const s = pool[Math.floor(Math.random() * pool.length)];
    startStroll(s, now, visible.filter((w) => w.wounded && w.faction === s.faction));
  }

  // --- drobné činnosti (nové animace z PixelLabu, jen tam, kde je postava má: puškaři obou stran) ---
  const FIDGETS = winter ? ['warmhands', 'stamp', 'warmhands', 'smoke', 'eat'] : ['smoke', 'eat', 'smoke', 'wave'];
  function fidget(candidates, now) {
    const pool = candidates.filter((s) => !s.action && !s.fidget && !s.stroll && !s.wounded && !s.onWire && !s.nest && s.slot);
    for (let n = 0; n < 3 && pool.length; n++) {
      const s = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      const name = FIDGETS[Math.floor(Math.random() * FIDGETS.length)];
      const frames = anims[s.texKey]?.[name]?.[dirs[s.slot.d]];
      if (frames?.length) s.fidget = { t0: now, frames, loops: name === 'wave' ? 2 : 3 };
    }
  }

  // --- výstřely ---
  function shoot(candidates, now) {
    // střílí jen ten, kdo má animaci střelby: záblesk a kouř vždy patří k pohybu postavy
    const pool = candidates.filter((s) => s.aim && !s.action && !s.stroll && !s.wounded && !s.onWire);
    if (!pool.length) return;
    const s = pool[Math.floor(Math.random() * pool.length)];
    // zamíří, chvíli drží, vystřelí, ještě chvíli drží a skloní zbraň
    const hold = rnd(350, 900);
    s.action = { t0: now, fireAt: hold, end: hold + rnd(250, 600), fired: false };
  }
  const hiddenInReel = (s) => !!(s?.sprite && s.sprite.visible === false); // reel: voják skrytý reflektorem/hercem nesmí střílet (zůstávaly by záblesky bez střelce)
  function muzzle(s) {
    if (hiddenInReel(s)) return;
    // ústí hlavně je změřené ze snímku zamíření (aims[key][dir].mx/my, vůči patě)
    const x = s.x + s.aim.mx, y = s.y + s.aim.my;
    particles.push({ kind: 'flash', x, y, life: 70, max: 70, back: s.slot.d === 4 });
    sfx?.rifle(x, y);
    // jen pár drobných obláčků, které rychle zmizí
    for (let i = 0; i < 3; i++) particles.push({ kind: 'puff', x: x + rnd(-1, 1), y: y + rnd(-1, 1), vx: rnd(-0.003, 0.003), vy: -rnd(0.004, 0.008), life: rnd(450, 750), max: 750 });
  }
  function flash(x, y, visible = true) {
    if (visible) particles.push({ kind: 'flash', x, y, life: 110, max: 110 });
    particles.push({ kind: 'glow', x, y, life: 140, max: 140 });
  }
  function tracer(x, y, dir, vx = 0) {
    particles.push({ kind: 'tracer', x, y, vx: vx + rnd(-0.03, 0.03), vy: dir * 0.9, life: 420, max: 420 });
  }
  // vzdálený výstřel z linie (bez postavy, pro pocit živé fronty)
  let shooters = []; // skuteční vojáci (jen ti smí střílet, i zdálky)
  function distantShot(view) {
    const pool = shooters.filter((s) => !s.wounded && !s.onWire && !hiddenInReel(s) && s.x > view.x0 && s.x < view.x1 && s.y > view.y0 && s.y < view.y1);
    if (!pool.length) return;
    const s = pool[Math.floor(Math.random() * pool.length)];
    const f = s.faction;
    const x = s.x, y = s.y - 14;
    flash(x, y);
    sfx?.rifle(x, y, { gain: 0.45 });
    playFx('smoke-small', x, y - 4, 0.6, 0.35);
    if (Math.random() < 0.5) tracer(x, y, f === 0 ? 1 : -1);
  }
  // kulometná dávka z hnízda: série záblesků z ústí hlavně kulometu na trojnožce, zbraň se při výstřelech chvěje
  let nests = [];
  function burst(view, now) {
    const pool = nests.filter((n) => n.gun.x > view.x0 && n.gun.x < view.x1 && n.gun.y > view.y0 && n.gun.y < view.y1 && !n.gunner.wounded && !hiddenInReel(n.gunner));
    if (!pool.length) return;
    const n = pool[Math.floor(Math.random() * pool.length)];
    const shots = 8 + Math.floor(Math.random() * 8);
    for (let i = 0; i < shots; i++) {
      events.push({ at: now + i * 80, run: () => {
        n.gun.x = n.gx + (i % 2 ? 1 : 0); // zpětný ráz
        flash(n.mx + (i % 2), n.my, true);
        sfx?.rifle(n.mx, n.my, { mg: true });
        tracer(n.mx, n.my, n.dy, n.dx * 0.6);
      } });
    }
    events.push({ at: now + shots * 80, run: () => { n.gun.x = n.gx; playFx('smoke-small', n.mx, n.my - 4, 0.5, 0.55); } });
  }

  // přehraje efekt z PixelLab VFX (spritesheet) jednou a odstraní ho
  function playFx(name, x, y, speed = 1, alpha = 1) {
    const sheet = fx[name];
    if (!sheet) return false;
    const a = new AnimatedSprite(sheet.frames);
    a.anchor.set(sheet.pivot.x, sheet.pivot.y);
    a.x = Math.round(x);
    a.y = Math.round(y);
    a.loop = false;
    a.alpha = alpha;
    a.animationSpeed = (sheet.fps / 60) * speed;
    a.onComplete = () => a.destroy();
    layer.addChild(a);
    a.play();
    return true;
  }

  // --- granát: VFX z PixelLabu (sloup bláta, kouř), jinak jednoduchý záblesk ---
  function shell(x, y, big = false) {
    if (!playFx(big ? 'shell-blast' : 'shell-small', x, y)) particles.push({ kind: 'boom', x, y, life: 220, max: 220, r: big ? 22 : 14 });
    shake = Math.max(shake, big ? 3 : 1.5);
    sfx?.boom(x, y, big);
  }

  // --- světlice: stoupá, visí, osvětluje okolí, pomalu klesá ---
  function flare(view) {
    const mid = ((map.front[0] + map.front[1]) / 2) * T + 16;
    const p = { kind: 'flare', x: rnd(view.x0, view.x1), y: mid + rnd(-60, 60), vy: -0.05, life: 7000, max: 7000 };
    particles.push(p);
    onFlare?.(p);
    sfx?.flare(p.x, p.y);
  }

  // --- zdravotník: přijde po zákopu (po buňkách trasy, i cikcak), ošetří raněného, odejde zpět ---
  function sendMedic(s, now) {
    const fk = theme.factions[s.faction].sprite;
    const key = anims[`${fk}_medic`] ? `${fk}_medic` : fk;
    const walk = anims[key]?.walk;
    if (!walk) return;
    const cx = Math.round((s.x - 16) / T), cy = Math.round((s.y - 27) / T);
    let hit = null;
    for (let dy = -1; dy <= 1 && !hit; dy++) for (let dx = -1; dx <= 1 && !hit; dx++) hit = cellIndex.get(`${cx + dx},${cy + dy}`);
    if (!hit) return;
    const cells = map.paths[hit.pi].cells;
    const dirSign = Math.random() < 0.5 ? -1 : 1;
    let from = hit.ci + dirSign * Math.round(rnd(14, 26));
    from = Math.max(0, Math.min(cells.length - 1, from));
    if (Math.abs(from - hit.ci) < 4) return;
    // trasa po buňkách od startu k buňce vedle raněného
    const stop = hit.ci - Math.sign(hit.ci - from) * 1;
    const route = [];
    for (let i = from; i !== stop; i += Math.sign(stop - from)) route.push(cellPos(cells[i]));
    route.push(cellPos(cells[stop]));
    const sp = new Sprite(tex[key].south);
    sp.anchor.set(0.5, 30 / 32);
    sp.x = route[0].x;
    sp.y = route[0].y;
    actorLayer.addChild(sp);
    actors.push({ sp, walk, idle: tex[key], target: s, route, i: 0, x: route[0].x, y: route[0].y, phase: 'go', t0: now });
    s.medicOn = true;
  }
  function updateActors(now, dt) {
    for (let k = actors.length - 1; k >= 0; k--) {
      const a = actors[k];
      if (a.phase === 'tend') {
        const face = a.target.x > a.x ? 'east' : 'west';
        setTex(a.sp, a.idle[face]);
        if (now - a.t0 > 9000) {
          a.phase = 'back';
          a.route.reverse();
          a.i = 0;
          a.target.medicOn = false;
        }
        continue;
      }
      let budget = dt * MEDIC_SPEED;
      let dir = null;
      while (budget > 0 && a.i < a.route.length - 1) {
        const n = a.route[a.i + 1];
        const dx = n.x - a.x, dy = n.y - a.y;
        const d = Math.hypot(dx, dy);
        dir = Math.abs(dx) >= Math.abs(dy) ? (dx > 0 ? 'east' : 'west') : dy > 0 ? 'south' : 'north';
        if (d <= budget) { a.x = n.x; a.y = n.y; a.i++; budget -= d; }
        else { a.x += (dx / d) * budget; a.y += (dy / d) * budget; budget = 0; }
      }
      a.sp.x = Math.round(a.x);
      a.sp.y = Math.round(a.y);
      if (dir) {
        const frames = a.walk[dir] || a.walk.east;
        setTex(a.sp, frames[((Math.floor(now / 110) % frames.length) + frames.length) % frames.length] /* i záporný čas (zahřátí natáčení) */);
      }
      if (a.i >= a.route.length - 1) {
        if (a.phase === 'go') { a.phase = 'tend'; a.t0 = now; }
        else { a.sp.destroy(); actors.splice(k, 1); }
      }
    }
  }

  let lastNow = 0, lastView = null;
  let quiet = false; // reel
  function update(now, dt, view, chunkSoldiers, showSprites) {
    lastNow = now;
    lastView = view;
    sfx?.setView(view);
    // jen vojáci opravdu na obrazovce (bloky mapy jsou širší než záběr)
    const visibleSoldiers = chunkSoldiers.filter((s) => s.x > view.x0 + 8 && s.x < view.x1 - 8 && s.y > view.y0 + 30 && s.y < view.y1);
    const heat = standTo() ? 3 : 1; // morning hate
    t.shot -= dt * heat;
    t.distant -= dt * heat;
    t.burst -= dt * heat;
    t.shell -= dt;
    t.flare -= dt;
    if (truce) { t.shot = t.distant = t.burst = t.shell = t.flare = 1e6; if (barrage) t.barrage = 1e6; } // příměří: nikdo nestřílí, nic nedopadá
    if (quiet) { t.shot = Math.max(t.shot, 400); t.distant = Math.max(t.distant, 400); t.shell = Math.max(t.shell, 400); t.flare = Math.max(t.flare, 400); } // reel řídí palbu sám (Front News)
    t.stroll = (t.stroll ?? rnd(3000, 8000)) - dt;
    if (showSprites && t.stroll < 0) { t.stroll = rnd(6000, 14000); strollTick(visibleSoldiers, now); }
    for (const q of strollers) if (!visibleSoldiers.includes(q)) endStroll(q); // mimo záběr: hned zpět na místo
    t.fidget = (t.fidget ?? 1500) - dt;
    if (showSprites && !quiet && t.fidget < 0) { t.fidget = rnd(1200, 3000); fidget(visibleSoldiers, now); }
    if (showSprites && t.shot < 0) {
      t.shot = rnd(...RATE.shot);
      // střílí hlavně přední linie čelem k nepříteli
      shoot(visibleSoldiers, now);
    }
    if (t.distant < 0) {
      t.distant = rnd(...RATE.distant);
      if (!showSprites) distantShot(view); // zblízka by blikalo přes vojáky bez pohybu
    }
    // kulometná hnízda jsou dočasně vypnutá (čekají na přesnou kresbu kulometu zepředu a zezadu)
    for (let i = events.length - 1; i >= 0; i--) if (events[i].at <= now) { events[i].run(); events.splice(i, 1); }
    if (t.shell < 0) {
      t.shell = rnd(...RATE.shell);
      const mid = ((map.front[0] + map.front[1]) / 2) * T + 16;
      shell(rnd(view.x0, view.x1), mid + rnd(-map.nmlHalf * 10, map.nmlHalf * 10));
    }
    if (t.flare < 0) {
      t.flare = rnd(...RATE.flare);
      flare(view);
    }
    if (barrage) {
      t.barrage -= dt;
      if (t.barrage < 0) {
        t.barrage = rnd(...RATE.barrageShell);
        // dopady na stranu cílové frakce: přední linie a země nikoho před ní
        const fy = map.front[barrage.faction] * T + 16;
        const toRear = barrage.faction === 0 ? -1 : 1;
        const sx = rnd(view.x0 - 100, view.x1 + 100), sy = fy + toRear * rnd(-60, 220);
        shell(sx, sy, Math.random() < 0.6);
        if (fires.length < 26 && Math.random() < 0.3) fires.push({ x: sx, y: sy, until: now + rnd(25000, 70000) }); // dopad zažehne požár, který kouří dál
        // salvy: 2–5 dopadů těsně u sebe
        if (Math.random() < 0.3) for (let k = 1 + Math.floor(Math.random() * 4); k > 0; k--)
          events.push({ at: now + k * rnd(90, 220), run: () => shell(sx + rnd(-50, 50), sy + rnd(-30, 30), Math.random() < 0.4) });
        if (Math.random() < 0.04) flare(view);
      }
    }
    if (barrage) { // hořící trosky z dopadů: sloupy černého kouře a mihotavý žár
      t.fire -= dt;
      if (t.fire < 0) {
        t.fire = 110;
        for (let i = fires.length - 1; i >= 0; i--) {
          const f = fires[i];
          if (now > f.until) { fires.splice(i, 1); continue; }
          if (f.x < view.x0 - 40 || f.x > view.x1 + 40 || f.y < view.y0 - 40 || f.y > view.y1 + 40) continue;
          particles.push({ kind: 'smoke', x: f.x + rnd(-2, 2), y: f.y - 4, vx: rnd(-0.004, 0.012), vy: -rnd(0.012, 0.022), life: 2600, max: 2600 });
          if (Math.random() < 0.5) particles.push({ kind: 'glow', x: f.x + rnd(-3, 3), y: f.y - rnd(0, 4), life: 160, max: 160 });
        }
      }
    }
    // zdravotníci k viditelným raněným (max 3 najednou)
    if (showSprites && !quiet && actors.length < 3) { // v reelu (quiet) žádný náhodný medik, 23. 12. zakryl hlavní postavu
      const w = visibleSoldiers.find((s) => s.wounded && !s.medicOn && Math.random() < 0.02);
      if (w) sendMedic(w, now);
    }
    updateActors(now, dt);

    // částice
    g.clear();
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      const k = p.life / p.max;
      if (p.vx !== undefined) { p.x += p.vx * dt; p.y += p.vy * dt; }
      switch (p.kind) {
        case 'flash': {
          // pixelová hvězdička: bílé jádro, žluto-oranžové paprsky (zezadu je vidět jen část nad hlavní)
          const fx0 = Math.round(p.x), fy0 = Math.round(p.y);
          g.rect(fx0 - 1, fy0 - 1, 2, 2).fill({ color: 0xe3d9c3 });
          g.rect(fx0 - 2, fy0 - 1, 1, 2).fill({ color: 0xd98f3f });
          g.rect(fx0 + 1, fy0 - 1, 1, 2).fill({ color: 0xd98f3f });
          g.rect(fx0 - 1, fy0 - 2, 2, 1).fill({ color: 0xc9c26a });
          if (!p.back) g.rect(fx0 - 1, fy0 + 1, 2, 1).fill({ color: 0xc9c26a });
          break;
        }
        case 'puff':
          g.rect(Math.round(p.x), Math.round(p.y), k > 0.5 ? 2 : 1, k > 0.5 ? 2 : 1).fill({ color: 0xa39782, alpha: 0.35 * k });
          break;
        case 'smoke':
          g.circle(Math.round(p.x), Math.round(p.y), 2 + (1 - k) * 6).fill({ color: 0x2a3138, alpha: 0.34 * k });
          break;
        case 'glow':
          g.circle(p.x, p.y, 4).fill({ color: 0xd98f3f, alpha: 0.18 * k });
          break;
        case 'tracer':
          g.rect(Math.round(p.x), Math.round(p.y), 1, 4).fill({ color: 0xc9c26a, alpha: 0.8 * k });
          break;
        case 'boom': {
          const r = p.r * (1 - k * 0.5);
          g.circle(p.x, p.y - 4, r).fill({ color: 0xd98f3f, alpha: 0.35 * k });
          g.circle(p.x, p.y - 4, r * 0.5).fill({ color: 0xe3d9c3, alpha: 0.6 * k });
          break;
        }
        case 'flare': {
          if (p.life < p.max - 900) p.vy = 0.004; // po výstupu pomalu klesá
          g.circle(p.x, p.y, 90).fill({ color: 0xc9c26a, alpha: 0.06 * Math.min(1, k * 3) });
          g.circle(p.x, p.y, 40).fill({ color: 0xe3d9c3, alpha: 0.05 * Math.min(1, k * 3) });
          g.rect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2).fill({ color: 0xe3d9c3 });
          break;
        }
      }
    }
    const s = shake;
    shake = Math.max(0, shake - dt * 0.006);
    return s > 0 ? { x: rnd(-s, s), y: rnd(-s, s) } : null;
  }

  return {
    setupSprite,
    strollers,
    setKeep: (fn) => (keep = fn),
    stopStrolls: () => { for (const q of [...strollers]) endStroll(q); },
    update,
    setBarrage: (b) => (barrage = b),
    setShooters: (list) => (shooters = list),
    setNests: (list) => (nests = list),
    shell,
    flareAt: (x, y) => particles.push({ kind: 'flare', x, y, vy: -0.05, life: 7000, max: 7000 }),
    // ladění v konzoli (jen dev)
    // přestřelka raiderů v zemi nikoho (web/src/raid-fx.js): záblesk, stopovka a zvuk; granát bez otřesu kamery
    combat: {
      defend: (s) => shoot([s], lastNow),
      shot: (x, y, dir, loud) => { flash(x, y); if (loud) sfx?.rifle(x, y, { gain: 0.7 }); playFx('smoke-small', x, y - 3, 0.6, 0.4); if (Math.random() < 0.6) tracer(x, y, dir); },
      blast: (x, y) => { if (!playFx('shell-small', x, y)) particles.push({ kind: 'boom', x, y, life: 220, max: 220, r: 10 }); sfx?.boom(x, y, false); },
    },
    debug: { quiet: (v) => { quiet = v; if (v) for (const q of [...strollers]) endStroll(q); }, flare: () => lastView && flare(lastView), shoot: (list) => list.forEach((s) => shoot([s], lastNow)), shell: (x, y, big) => shell(x, y, big), sendMedic: (s) => sendMedic(s, lastNow), stroll: (s) => startStroll(s, lastNow, []), burst: () => burst(lastView, lastNow), actors },
  };
}
