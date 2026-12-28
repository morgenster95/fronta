// Obrázek vojáka ke sdílení do Instagram story (1080×1920).
// Pixelová vrstva se kreslí na malé plátno a zvětšuje se celočíselně (ostré pixely), text je ostrý přímo ve velkém rozlišení.
import { loadImage } from './assets.js';
import { dayLabel, dayNo } from './day.js';
import { medalList } from './keepsakes.js';

const W = 1080, H = 1920, K = 5; // pixelová vrstva 216×384, zvětšená ×5
const PAL = { ink: '#0e0d0c', dark: '#1c1a17', mud: '#2b2722', bone: '#a39782', white: '#e3d9c3', gold: '#d98f3f', rust: '#7e3b2a', grey: '#8a9295', khaki: '#c9c26a' };

function loadImg(src) {
  // rekvizity ze zrcadla (GitHub Pages) s pádem zpět na vlastní doménu; ostatní zdroje (data:, blob:) přímo
  if (src.startsWith('/assets/')) return loadImage(src);
  return new Promise((ok, err) => {
    const i = new Image();
    i.onload = () => ok(i);
    i.onerror = err;
    i.src = src;
  });
}

function text(ctx, s, x, y, size, color, { font = 'Silkscreen', align = 'center', shadow = true } = {}) {
  ctx.font = `${size}px '${font}', monospace`;
  ctx.textAlign = align;
  ctx.textBaseline = 'top';
  if (shadow) {
    ctx.fillStyle = PAL.ink;
    ctx.fillText(s, x + size / 8, y + size / 8);
  }
  ctx.fillStyle = color;
  ctx.fillText(s, x, y);
}

// zalomí text na řádky podle šířky
function wrap(ctx, s, maxW) {
  const words = s.split(' ');
  const lines = [];
  let line = '';
  for (const w of words) {
    const t = line ? `${line} ${w}` : w;
    if (ctx.measureText(t).width > maxW && line) {
      lines.push(line);
      line = w;
    } else line = t;
  }
  if (line) lines.push(line);
  return lines;
}

// Zimní závod o zásoby (do Štědrého dne): jiná výzva dole na kartě, zbytek karty zůstává. Zapíná se `theme.winterSupply.enabled`, v DEV náhled `?winter=1`.
export function winterOn(theme) {
  const w = theme.winterSupply;
  if (import.meta.env.DEV && new URLSearchParams(location.search).get('winter') === '1') return true;
  return !!(w?.enabled && (!w.until || Date.now() < Date.parse(w.until)));
}

export async function shareCard({ s, rec, theme, tex }) {
  const winter = winterOn(theme);
  await document.fonts.load("40px 'Silkscreen'");
  await document.fonts.load("40px 'VT323'");
  const f = theme.factions[s.faction];
  const fcol = s.faction === 0 ? PAL.grey : PAL.khaki;

  // --- pixelová vrstva 216×384 ---
  const px = document.createElement('canvas');
  px.width = W / K;
  px.height = H / K;
  const p = px.getContext('2d');
  p.imageSmoothingEnabled = false;
  p.fillStyle = PAL.dark;
  p.fillRect(0, 0, px.width, px.height);
  try { // hlavička na prknech místo černého bloku
    const pl = await loadImg('/assets/ui/planks.png');
    for (let x = 0; x < 216; x += 100) p.drawImage(pl, 0, 20, 100, 34, x, 0, 100, 34);
    p.fillStyle = 'rgba(20,17,13,.45)'; p.fillRect(0, 0, 216, 34); p.fillStyle = PAL.ink; p.fillRect(0, 33, 216, 2);
  } catch {}
  // pozadí (17. 12., uživatel): jen horizont, drát a krátery z pravé půlky mood.png (levá má vojáky v zákopu); zrcadlená kopie k ní přiléhá bez švu
  try {
    const mood = await loadImg('/assets/props/mood.png');
    p.save(); p.translate(88, 0); p.scale(-1, 1); p.drawImage(mood, 128, 0, 128, 144, 0, 34, 128, 144); p.restore(); // zrcadlená půlka vlevo (x −40…88)
    p.drawImage(mood, 128, 0, 128, 144, 88, 34, 128, 144);
  } catch {}
  // ztmavení k dolní části + barevný pruh frakce
  const g = p.createLinearGradient(0, 120, 0, 190);
  g.addColorStop(0, 'rgba(28,26,23,0)');
  g.addColorStop(1, 'rgba(28,26,23,1)');
  p.fillStyle = g;
  p.fillRect(0, 100, 216, 100);
  p.fillStyle = fcol;
  p.fillRect(0, 0, 216, 3);
  p.fillRect(0, 381, 216, 3);
  // voják ×4, stojí na hraně „zákopu“
  const sprite = tex.south?.source?.resource;
  if (sprite) {
    p.fillStyle = PAL.mud;
    p.fillRect(40, 214, 136, 6);
    p.drawImage(sprite, 0, 0, 32, 32, 44, 94, 128, 128);
  }
  // Officers' Mess: zlatá hvězda nad hlavou (jako na mapě); v01py ji nemá, takže se mu neukáže
  if (theme.support?.star && s.medals?.includes(theme.support.star.medal)) {
    const cx = 108, cy = 84; p.fillStyle = PAL.ink;
    const starPts = (r1, r2) => { p.beginPath(); for (let k = 0; k < 10; k++) { const r = k % 2 ? r2 : r1, a = -Math.PI / 2 + k * Math.PI / 5; p.lineTo(cx + r * Math.cos(a), cy + r * Math.sin(a)); } p.closePath(); };
    starPts(9, 4); p.fill(); p.fillStyle = PAL.gold; starPts(7, 3); p.fill();
  }
  // Trench Dog: pes sedí vedle vojáka (stejný sprite jako na mapě, ×4)
  if (rec?.dog) {
    try {
      const dog = await loadImg(`/assets/props/dog_${rec.dog.breed}_sit.png`);
      p.drawImage(dog, 0, 0, 32, 32, 104, 94, 128, 128);
    } catch {}
  }

  // podlaha z prken (nové UI, ui/planks.png) pod vojákem: na ní jméno a statistiky
  try {
    const pl = await loadImg('/assets/ui/planks.png');
    for (let x = 0; x < 216; x += 100) p.drawImage(pl, 0, 0, 100, 162, x, 222, 100, 162);
    p.fillStyle = 'rgba(20,17,13,.5)'; p.fillRect(0, 222, 216, 162);
    p.fillStyle = PAL.ink; p.fillRect(0, 221, 216, 2);
  } catch {}
  const mlist = medalList(theme, s.medals, s.faction, rec?.dog, s.handle).slice(0, 4);
  const mimgs = [];
  for (const m of mlist) { try { mimgs.push({ m, im: await loadImg(`/assets/medals/${m.img}.png`) }); } catch {} }

  // --- výsledné plátno ---
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(px, 0, 0, W, H);

  // medaile pod sebou vlevo (×7, celé pixely), jen když nějaké má
  if (mimgs.length) {
    const M = mimgs.length > 3 ? 6 : mimgs.length > 2 ? 8 : 9, mw = 15 * M, mh = 23 * M, x0 = 44, y0 = 300;
    text(ctx, 'MEDALS', x0 + mw / 2, y0 - 36, 26, PAL.bone);
    mimgs.forEach(({ m, im }, i) => {
      const cy = y0 + i * (mh + 50);
      ctx.drawImage(im, x0, cy, mw, mh);
      text(ctx, m.label.toUpperCase(), x0 + mw / 2, cy + mh + 8, 20, PAL.bone);
    });
  }

  // hlavička
  text(ctx, 'MUD', W / 2 - 150, 52, 64, PAL.white);
  text(ctx, '&', W / 2, 30, 110, PAL.white, { font: 'VT323' });
  text(ctx, 'IRON', W / 2 + 170, 52, 64, PAL.white);
  text(ctx, 'I ENLISTED', W / 2, 130, 34, PAL.gold);

  // medaile First Wave: stuha přes horní okraj scény
  if (s.medals?.includes('first-wave')) {
    const y0 = 196;
    ctx.fillStyle = PAL.rust;
    ctx.fillRect(W / 2 - 260, y0, 520, 72);
    ctx.fillStyle = PAL.gold;
    ctx.fillRect(W / 2 - 260, y0, 520, 6);
    ctx.fillRect(W / 2 - 260, y0 + 66, 520, 6);
    text(ctx, 'FIRST WAVE', W / 2, y0 + 16, 40, PAL.white);
  }

  // stužka War Bonds (dobrovolný dar): pruhy v paletě hry, pod First Wave, když má voják obě
  if (theme.support && s.medals?.includes(theme.support.medal)) {
    const y0 = s.medals.includes('first-wave') ? 280 : 196, x0 = W / 2 - 260;
    const st = [[PAL.rust, 70], [PAL.gold, 60], [PAL.white, 40], [PAL.gold, 50], ['#6f7148', 80], [PAL.gold, 50], [PAL.white, 40], [PAL.gold, 60], [PAL.rust, 70]];
    let x = x0;
    for (const [c, w] of st) { ctx.fillStyle = c; ctx.fillRect(x, y0, w, 72); x += w; }
    ctx.fillStyle = PAL.ink;
    ctx.fillRect(W / 2 - 170, y0 + 14, 340, 44);
    text(ctx, theme.support.name.toUpperCase(), W / 2, y0 + 16, 40, PAL.gold);
  }

  // jméno a hodnost
  const rank = theme.ranks[s.rank].toUpperCase();
  text(ctx, rank, W / 2, 1128, 34, PAL.bone);
  ctx.font = "64px 'Silkscreen', monospace";
  const nameLines = wrap(ctx, s.name.toUpperCase(), W - 120);
  nameLines.forEach((l, i) => text(ctx, l, W / 2, 1172 + i * 72, 64, PAL.white));
  let y = 1172 + nameLines.length * 72 + 4;
  text(ctx, `@${s.handle}`, W / 2, y, 52, PAL.gold, { font: 'VT323' });
  y += 62;
  if (rec?.dog) {
    const br = theme.dog?.breeds?.find((b) => b.id === rec.dog.breed)?.name || 'dog';
    text(ctx, `WITH ${rec.dog.name.toUpperCase()}, ${br.toUpperCase()}`, W / 2, y - 6, 28, PAL.khaki); // bez „&“ (v pixelovém písmu vypadá jako $)
    y += 36;
  }
  const where = [f.name.toUpperCase(), rec?.unit ? rec.unit.toUpperCase() : null].filter(Boolean).join(' · ');
  text(ctx, where, W / 2, y, 30, fcol);
  y += 40;
  const facts = [rec?.sector ? `SECTOR ${rec.sector}` : null, s.archetype?.name].filter(Boolean).join(' · ').toUpperCase();
  if (facts) { text(ctx, facts, W / 2, y, 26, PAL.bone, { shadow: false }); y += 40; }

  // statistiky: tabulka na prknech (to, co stojí za sdílení)
  if (rec) {
    const stats = [['DAYS ON THE FRONT', (rec.days ?? 0) + 1], ['KILLS', rec.kills || 0], ['WOUNDS', rec.wounds || 0],
      ['LEVEL', (rec.level || 'RECRUIT').toUpperCase()], [rec.treated ? 'WOUNDED TREATED' : 'NIGHT RAIDS', rec.treated || rec.raids || 0], ['GENERATION', rec.generation || 1]];
    const top = y + 6, bottom = H - (winter ? 330 : 262), rh = Math.min(104, (bottom - top - 12) / 2), bw = 318, gap = 24, x0 = (W - 3 * bw - 2 * gap) / 2;
    if (rh > 60) stats.forEach(([lab, val], i) => {
      const bx = x0 + (i % 3) * (bw + gap), by = top + Math.floor(i / 3) * (rh + 12);
      ctx.fillStyle = PAL.ink; ctx.fillRect(bx - 4, by - 4, bw + 8, rh + 8);
      ctx.fillStyle = fcol; ctx.fillRect(bx - 2, by - 2, bw + 4, rh + 4);
      ctx.fillStyle = 'rgba(14,13,12,.9)'; ctx.fillRect(bx, by, bw, rh);
      let ls = 20; for (; ls > 12; ls -= 2) { ctx.font = `${ls}px 'Silkscreen', monospace`; if (ctx.measureText(lab).width <= bw - 20) break; }
      text(ctx, lab, bx + bw / 2, by + 10, ls, PAL.bone, { shadow: false });
      // hodnota se přizpůsobí šířce i výšce políčka (s výzvou Winter Supply je tabulka nižší, dřív se číslo useklo)
      const v = String(val), fmax = Math.min(52, rh - 44); let fs = fmax;
      for (; fs > 16; fs -= 2) { ctx.font = `${fs}px 'Silkscreen', monospace`; if (ctx.measureText(v).width <= bw - 28) break; }
      text(ctx, v, bx + bw / 2, by + 34 + (rh - 42 - fs) / 2, fs, PAL.gold);
    });
  }

  // výzva
  if (winter) {
    // @ ve Silkscreenu vypadá jako jiný znak → jméno účtu písmem VT323 jako @handle výš
    ctx.fillStyle = 'rgba(14,13,12,.4)'; ctx.fillRect(0, H - 318, W, 268);
    ctx.fillStyle = PAL.ink; ctx.fillRect(0, H - 320, W, 6); ctx.fillRect(0, H - 54, W, 6);
    ctx.fillStyle = PAL.rust; ctx.fillRect(W / 2 - 330, H - 304, 660, 50); ctx.fillStyle = PAL.gold; ctx.fillRect(W / 2 - 330, H - 304, 660, 4); ctx.fillRect(W / 2 - 330, H - 258, 660, 4);
    text(ctx, 'WINTER SUPPLY · NEW SOLDIER = 1 CRATE', W / 2, H - 294, 26, PAL.white, { shadow: false });
    text(ctx, 'BECOME A SOLDIER TOO', W / 2, H - 236, 40, PAL.white);
    text(ctx, `COMMENT ${theme.factions[1].keyword} OR ${theme.factions[0].keyword} ON`, W / 2, H - 182, 30, PAL.gold);
    text(ctx, theme.instagram, W / 2, H - 140, 84, PAL.white, { font: 'VT323', shadow: false });
  } else {
    ctx.fillStyle = 'rgba(14,13,12,.4)'; ctx.fillRect(0, H - 250, W, 200); // prkna prosvítají
    ctx.fillStyle = PAL.ink; ctx.fillRect(0, H - 252, W, 6); ctx.fillRect(0, H - 54, W, 6);
    text(ctx, 'PICK YOUR SIDE', W / 2, H - 230, 36, PAL.white);
    text(ctx, `COMMENT ${theme.factions[1].keyword} OR ${theme.factions[0].keyword}`, W / 2, H - 180, 34, PAL.gold);
    text(ctx, theme.instagram.toUpperCase(), W / 2, H - 125, 40, PAL.white);
  }

  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}

// Pamětní karta padlého do Instagram story (1080×1920): šedý portrét, dny na frontě, příčina smrti, kdo z rodu bojuje dál.
// life = záznam generace (engine/soldier.js lifeRecord), heir = { name, kin } nebo null, spriteUrl = PNG spritu (south)
export async function shareMemorial({ life, handle = '', family, faction, heir, theme, spriteUrl, cause }) {
  await document.fonts.load("40px 'Silkscreen'");
  await document.fonts.load("40px 'VT323'");
  const fcol = faction === 0 ? PAL.grey : PAL.khaki;
  const px = document.createElement('canvas');
  px.width = W / K;
  px.height = H / K;
  const p = px.getContext('2d');
  p.imageSmoothingEnabled = false;
  p.fillStyle = PAL.ink;
  p.fillRect(0, 0, px.width, px.height);
  try {
    const mood = await loadImg('/assets/props/mood.png');
    p.globalAlpha = 0.35;
    p.drawImage(mood, 20, 0, 216, 144, 0, 30, 216, 144);
    p.globalAlpha = 1;
  } catch {}
  const g = p.createLinearGradient(0, 90, 0, 190);
  g.addColorStop(0, 'rgba(14,13,12,0)');
  g.addColorStop(1, 'rgba(14,13,12,1)');
  p.fillStyle = g;
  p.fillRect(0, 80, 216, 120);
  p.fillStyle = fcol;
  p.fillRect(0, 0, 216, 3);
  p.fillRect(0, 381, 216, 3);
  // portrét v šedi (ruční odbarvení: ctx.filter neumí všechny prohlížeče)
  try {
    const img = await loadImg(spriteUrl);
    const t = document.createElement('canvas');
    t.width = 32;
    t.height = 32;
    const tc = t.getContext('2d');
    tc.drawImage(img, 0, 0);
    const d = tc.getImageData(0, 0, 32, 32);
    for (let i = 0; i < d.data.length; i += 4) {
      const v = (d.data[i] * 0.3 + d.data[i + 1] * 0.59 + d.data[i + 2] * 0.11) * 0.62;
      d.data[i] = v + 8; d.data[i + 1] = v + 4; d.data[i + 2] = v;
    }
    tc.putImageData(d, 0, 0);
    p.fillStyle = PAL.mud;
    p.fillRect(48, 214, 120, 5);
    p.drawImage(t, 0, 0, 32, 32, 52, 98, 112, 112);
    // kříž nad hlavou
    p.fillStyle = PAL.bone;
    p.fillRect(106, 70, 4, 22);
    p.fillRect(99, 76, 18, 4);
  } catch {}

  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(px, 0, 0, W, H);

  // medaile a čísla padlého (28. 12., Discord: „deceased share cards include previous medals“)
  const meds = [];
  for (const m of medalList(theme, life.medals || [], faction, null, handle).slice(0, 4)) { try { meds.push({ m, im: await loadImg(`/assets/medals/${m.img}.png`) }); } catch {} }
  if (meds.length) {
    const M = meds.length > 3 ? 6 : meds.length > 2 ? 8 : 9, mw = 15 * M, mh = 23 * M, x0 = 64, y0 = 330;
    text(ctx, 'MEDALS', x0 + mw / 2, y0 - 40, 26, PAL.bone);
    meds.forEach(({ m, im }, i) => { const cy = y0 + i * (mh + 50); ctx.drawImage(im, x0, cy, mw, mh); text(ctx, m.label.toUpperCase(), x0 + mw / 2, cy + mh + 8, 20, PAL.bone); });
  }
  [['KILLS', life.kills || 0], ['WOUNDS', life.wounds || 0], ...(life.treated ? [['TREATED', life.treated]] : life.raids ? [['RAIDS', life.raids]] : [])].forEach(([lab, v], i) => { const x = W - 140, cy = 330 + i * 150; text(ctx, lab, x, cy, 26, PAL.bone); text(ctx, String(v), x, cy + 36, 60, PAL.gold); });

  text(ctx, 'IN MEMORY', W / 2, 60, 52, PAL.bone);
  text(ctx, `HOUSE OF ${family.toUpperCase()}`, W / 2, 130, 34, fcol);

  const rank = theme.ranks[life.rank]?.toUpperCase() ?? '';
  text(ctx, rank, W / 2, 1150, 36, PAL.bone);
  ctx.font = "62px 'Silkscreen', monospace";
  const nameLines = wrap(ctx, life.name.toUpperCase(), W - 120);
  nameLines.forEach((l, i) => text(ctx, l, W / 2, 1198 + i * 74, 62, PAL.white));
  let y = 1198 + nameLines.length * 74 + 14;
  text(ctx, `${dayLabel(life.enlisted).toUpperCase()} – DAY ${dayNo(life.day)}`, W / 2, y, 34, PAL.bone, { shadow: false });
  y += 60;
  text(ctx, `${life.days} ${life.days === 1 ? 'DAY' : 'DAYS'} AT THE FRONT`, W / 2, y, 50, PAL.gold);
  y += 90;
  ctx.font = "48px 'VT323', monospace";
  for (const l of wrap(ctx, cause, W - 160)) {
    text(ctx, l, W / 2, y, 48, PAL.white, { font: 'VT323', shadow: false });
    y += 50;
  }
  if (heir) {
    y += 26;
    ctx.font = "46px 'VT323', monospace";
    for (const l of wrap(ctx, `His ${heir.kin} ${heir.name} fights on.`, W - 160)) {
      text(ctx, l, W / 2, y, 46, PAL.gold, { font: 'VT323', shadow: false });
      y += 48;
    }
  }
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(0, H - 220, W, 170);
  text(ctx, 'THE WAR GOES ON', W / 2, H - 200, 34, PAL.white);
  text(ctx, theme.instagram.toUpperCase(), W / 2, H - 140, 40, PAL.gold);
  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}
