// Obrázek vojáka ke sdílení do Instagram story (1080×1920).
// Pixelová vrstva se kreslí na malé plátno a zvětšuje se celočíselně (ostré pixely), text je ostrý přímo ve velkém rozlišení.
import { loadImage } from './assets.js';
import { dayLabel, dayNo } from './day.js';
import { combatMedals, supporterMedal } from './keepsakes.js';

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

export async function shareCard({ s, rec, theme, tex }) {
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
  // atmosféra fronty nahoře
  try {
    const mood = await loadImg('/assets/props/mood.png');
    p.drawImage(mood, 20, 0, 216, 144, 0, 34, 216, 144);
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

  // okénko s medailemi vlevo od vojáka (17. 12.): bojové medaile a medaile podpory, jen když nějaké má; pixelově 1:1 jako ve hře
  const mlist = [...(supporterMedal(theme, s.medals, rec?.dog, s.handle) ? [supporterMedal(theme, s.medals, rec?.dog, s.handle)] : []), ...combatMedals(theme, s.medals, s.faction)].slice(0, 3);
  let medalBox = null;
  if (mlist.length) {
    const bx = 6, by = 86, bw = 36, bh = 12 + mlist.length * 27;
    p.fillStyle = PAL.ink; p.fillRect(bx, by, bw, bh);
    p.fillStyle = PAL.dark; p.fillRect(bx + 1, by + 1, bw - 2, bh - 2);
    p.fillStyle = fcol; p.fillRect(bx, by, bw, 1); p.fillRect(bx, by + bh - 1, bw, 1); p.fillRect(bx, by, 1, bh); p.fillRect(bx + bw - 1, by, 1, bh);
    for (const [i, m] of mlist.entries()) {
      try { const im = await loadImg(`/assets/medals/${m.img}.png`); p.drawImage(im, bx + 10, by + 11 + i * 27); } catch {}
    }
    medalBox = { x: (bx + bw / 2) * K, y: (by + 2) * K };
  }

  // --- výsledné plátno ---
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(px, 0, 0, W, H);
  if (medalBox) text(ctx, 'MEDALS', medalBox.x, medalBox.y, 20, PAL.bone);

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
  text(ctx, rank, W / 2, 1140, 38, PAL.bone);
  ctx.font = "64px 'Silkscreen', monospace";
  const nameLines = wrap(ctx, s.name.toUpperCase(), W - 120);
  nameLines.forEach((l, i) => text(ctx, l, W / 2, 1192 + i * 76, 64, PAL.white));
  let y = 1192 + nameLines.length * 76 + 6;
  text(ctx, `@${s.handle}`, W / 2, y, 56, PAL.gold, { font: 'VT323' });
  y += 78;
  if (rec?.dog) {
    const br = theme.dog?.breeds?.find((b) => b.id === rec.dog.breed)?.name || 'dog';
    text(ctx, `WITH ${rec.dog.name.toUpperCase()}, ${br.toUpperCase()}`, W / 2, y - 8, 30, PAL.khaki); // bez „&“ (v pixelovém písmu vypadá jako $)
    y += 44;
  }

  // frakce, jednotka, stanoviště
  text(ctx, f.name.toUpperCase(), W / 2, y, 44, fcol);
  y += 64;
  const facts = [rec?.unit, rec?.sector ? `SECTOR ${rec.sector}` : null, s.archetype?.name].filter(Boolean);
  for (const t of facts) {
    text(ctx, t.toUpperCase(), W / 2, y, 30, PAL.bone, { shadow: false });
    y += 44;
  }

  // výzva
  ctx.fillStyle = PAL.ink;
  ctx.fillRect(0, H - 250, W, 200);
  text(ctx, 'PICK YOUR SIDE', W / 2, H - 230, 36, PAL.white);
  text(ctx, `COMMENT ${theme.factions[1].keyword} OR ${theme.factions[0].keyword}`, W / 2, H - 180, 34, PAL.gold);
  text(ctx, theme.instagram.toUpperCase(), W / 2, H - 125, 40, PAL.white);

  return new Promise((ok) => c.toBlob(ok, 'image/png'));
}

// Pamětní karta padlého do Instagram story (1080×1920): šedý portrét, dny na frontě, příčina smrti, kdo z rodu bojuje dál.
// life = záznam generace (engine/soldier.js lifeRecord), heir = { name, kin } nebo null, spriteUrl = PNG spritu (south)
export async function shareMemorial({ life, family, faction, heir, theme, spriteUrl, cause }) {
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
