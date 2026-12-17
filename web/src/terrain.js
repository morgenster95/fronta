// Procedurální pixel art terénu z mřížky mapy (paleta Trench 24). Kreslí se po blocích (chunk) do canvasu.
// Je to dočasná náhrada za dlaždice z PixelLabu: stejné měřítko 16 px = 1 m, takže se dá později vyměnit.

import { T } from '../../engine/mapgen.js';
import { hash2 } from '../../engine/rng.js';

export const PAL = [
  '0e0d0c', '1c1a17', '2b2722', '3d3730', '524a3f', '6b6152', '857a68', 'a39782', 'c4b8a0', 'e3d9c3',
  '3a3b2c', '545639', '6f7148', '8c8a5c', '4a4f52', '666d70', '8a9295', '2a3138', '5c2a22', '7e3b2a',
  'a85a36', '9fa640', 'c9c26a', 'd98f3f',
  // zima (22. 11. 2026): studené sněhové tóny 24–26
  'eef1f2', 'c9d3d9', '9aa7b1',
].map((h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4, 6), 16)]);



export const CHUNK = 64; // dlaždic
// NÁHLED 17. 12. (`?depth=1`, jen dev): plastičtější zákop (stín valu na zem, kontaktní stín pod pytli, hrana, tma u paty valu); nic z toho není nasazené
const DEPTH = typeof location !== 'undefined' && /[?&]depth=1/.test(location.search);

// krátery u zákopů (10. 12., hlášeno na Discordu): obrázek kráteru je ve spodní vrstvě, pytle valu v horní, takže kráter,
// který zasahoval do zákopu nebo valu, vypadal useknutý. Kráter se proto posune svisle na nejbližší volné místo
// (nejdřív do země nikoho), kde nezasahuje do zákopu, krytu ani valu; když takové místo do 6 dlaždic není, nekreslí se.
const CRATER_PX = [[32, 24], [32, 24], [48, 32], [64, 40], [96, 64]]; // podle r: crater_s, crater_m, crater_water, crater_huge
export function settleCraters(map) {
  const S = map.tile, mid = map.H / 2;
  const hard = (x, y) => { if (x < 0 || y < 0 || x >= map.W || y >= map.H) return false; const t = map.grid[y * map.W + x]; return t === T.TRENCH || t === T.PARAPET || t === T.DUGOUT; };
  const clear = (cx, cy, w, h) => {
    const px = cx * S + 8, py = cy * S + 8;
    const x0 = Math.floor((px - w / 2 + 3) / S), x1 = Math.floor((px + w / 2 - 4) / S);
    const y0 = Math.floor((py - h / 2 + 2) / S) - 1, y1 = Math.floor((py + h / 2 - 3) / S); // −1: pytle přesahují nad svou dlaždici
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (hard(x, y)) return false;
    return true;
  };
  map.craters = map.craters.filter((cr) => {
    const [w, h] = CRATER_PX[Math.min(4, cr.r)] || CRATER_PX[1];
    const toNml = cr.y < mid ? 1 : -1;
    for (let d = 0; d <= 6; d++) for (const sg of d ? [toNml, -toNml] : [1]) {
      if (clear(cr.x, cr.y + sg * d, w, h)) { cr.y += sg * d; return true; }
    }
    return false;
  });
}

// hladký šum z mřížky hodnot (bilineární)
function vnoise(x, y, seed) {
  const xi = Math.floor(x), yi = Math.floor(y);
  const xf = x - xi, yf = y - yi;
  const a = hash2(xi, yi, seed), b = hash2(xi + 1, yi, seed), c = hash2(xi, yi + 1, seed), d = hash2(xi + 1, yi + 1, seed);
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}

export function paintChunk(map, cx, cy, images = {}) {
  const S = map.tile;
  const tw = Math.min(CHUNK, map.W - cx * CHUNK);
  // týl za nemocnicemi (map.rear dlaždic nahoře i dole, web/src/rear.js): bloky mimo mřížku jsou bahno, g() vrací MUD
  const th = cy < 0 ? CHUNK : Math.min(CHUNK, map.H + (map.rear || 0) - cy * CHUNK);
  const w = tw * S, h = th * S;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(w, h);
  const data = img.data;
  // vrstva NAD vojáky: bližší okraj zákopu a pytle na jižní straně → vojáci stojí v zákopu
  const overCanvas = document.createElement('canvas');
  overCanvas.width = w;
  overCanvas.height = h;
  const octx = overCanvas.getContext('2d');
  const oimg = octx.createImageData(w, h);
  const odata = oimg.data;
  const putOver = (px, py, ci) => {
    if (px < 0 || py < 0 || px >= w || py >= h) return;
    const p = PAL[ci];
    const i = (py * w + px) * 4;
    odata[i] = p[0]; odata[i + 1] = p[1]; odata[i + 2] = p[2]; odata[i + 3] = 255;
  };
  const ox = cx * CHUNK * S, oy = cy * CHUNK * S; // světové px levého horního rohu
  const g = (x, y) => (x < 0 || y < 0 || x >= map.W || y >= map.H ? T.MUD : map.grid[y * map.W + x]);
  const put = (px, py, ci) => {
    if (px < 0 || py < 0 || px >= w || py >= h) return;
    const p = PAL[ci];
    const i = (py * w + px) * 4;
    data[i] = p[0]; data[i + 1] = p[1]; data[i + 2] = p[2]; data[i + 3] = 255;
  };
  const isTr = (t) => t === T.TRENCH || t === T.DUGOUT;

  for (let ty = 0; ty < th; ty++) {
    for (let tx = 0; tx < tw; tx++) {
      const gx = cx * CHUNK + tx, gy = cy * CHUNK + ty;
      const t = g(gx, gy);
      const n = g(gx, gy - 1), s = g(gx, gy + 1), e = g(gx + 1, gy), wv = g(gx - 1, gy);
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const wx = ox + tx * S + x, wy = oy + ty * S + y; // světové px
          const px = tx * S + x, py = ty * S + y;
          const r = hash2(wx, wy, 7);
          let c;
          if (t === T.TRENCH || t === T.DUGOUT) {
            c = trenchPixel(x, y, r, wx, wy, isTr(n), isTr(s), isTr(e), isTr(wv), t === T.DUGOUT);
            // bližší okraj: povrch země, který zakrývá spodek zákopu (horní vrstva)
            if (!isTr(s) && y >= LIP_FROM && g(gx, gy + 1) !== T.PARAPET) putOver(px, py, lipPixel(y, r, wx, wy));
          } else if (t === T.PARAPET) {
            c = sandbagPixel(wx, wy, r);
            // pytle jižně od zákopu stojí před vojáky → horní vrstva
            if (isTr(n)) putOver(px, py, c);
          } else {
            const nml = t === T.NML || t === T.WIRE || ((t === T.CRATER || t === T.WATER) && Math.abs(gy - map.H / 2) < map.nmlHalf);
            c = groundPixel(nml, wx, wy, r, gy, map);
          }
          put(px, py, c);
        }
      }
      if (t === T.WIRE && !images.noWire) drawWire(put, tx * S, ty * S, gx, gy); // s rekvizitami (web/src/wire.js) se drát kreslí jako sprity
    }
  }

  // kulaté krátery přes zem (bez zákopů); jen když chybí obrázky z PixelLabu
  for (const cr of images.crater_s ? [] : map.craters) {
    const ccx = cr.x * S + 8 - ox, ccy = cr.y * S + 8 - oy, R = cr.r * S + 6;
    if (ccx < -R || ccy < -R || ccx > w + R || ccy > h + R) continue;
    for (let y = Math.max(0, Math.floor(ccy - R)); y < Math.min(h, ccy + R); y++)
      for (let x = Math.max(0, Math.floor(ccx - R)); x < Math.min(w, ccx + R); x++) {
        const tt = g(Math.floor((x + ox) / S), Math.floor((y + oy) / S));
        if (tt === T.TRENCH || tt === T.PARAPET || tt === T.DUGOUT) continue;
        const dx = x - ccx, dy = (y - ccy) * 1.25; // mírně zploštělé (pohled shora pod úhlem)
        const d = Math.hypot(dx, dy) / R;
        if (d > 1) continue;
        const rr = hash2(x + ox, y + oy, 13);
        let c;
        if (d > 0.9) c = dy < 0 ? (rr < 0.12 ? 5 : rr < 0.7 ? 4 : 3) : rr < 0.5 ? 2 : 3; // val: horní osvětlený, spodní ve stínu
        else if (cr.r >= 2 && d < 0.55) c = d < 0.5 ? (rr < 0.006 ? 15 : vnoise((x + ox) / 6, (y + oy) / 2, 4) < 0.35 ? 14 : 17) : 1; // voda
        else c = dy < 0 ? 1 : rr < 0.5 ? 2 : 3;
        put(x, y, c);
      }
  }
  // pytle jižně od zákopu mají výšku: horní řady přesahují nad okraj zákopu (horní vrstva)
  for (let ty = 0; ty < th; ty++)
    for (let tx = 0; tx < tw; tx++) {
      const gx = cx * CHUNK + tx, gy = cy * CHUNK + ty;
      if (g(gx, gy) !== T.PARAPET || !isTr(g(gx, gy - 1))) continue;
      for (let y = -BAG_RISE - 9 + LIP_FROM; y < 0; y++)
        for (let x = 0; x < S; x++) {
          const wx = ox + tx * S + x, wy = oy + ty * S + y;
          putOver(tx * S + x, ty * S + y, sandbagPixel(wx, wy, hash2(wx, wy, 7)));
        }
    }
  if (DEPTH) depthPass(data, odata, w, h, tw, th, cx, cy, g, S, ox, oy);
  ctx.putImageData(img, 0, 0);
  octx.putImageData(oimg, 0, 0);
  // krátery z PixelLabu (obrázky); bez nich zůstanou procedurální (výše)
  if (images.crater_s) {
    for (const cr of map.craters) {
      const im = cr.r <= 1 ? images.crater_s : cr.r === 2 ? images.crater_m : cr.r === 3 ? images.crater_water : images.crater_huge;
      if (!im) continue;
      const px = cr.x * S + 8 - ox, py = cr.y * S + 8 - oy;
      if (px < -100 || py < -80 || px > w + 100 || py > h + 80) continue;
      ctx.drawImage(im, Math.round(px - im.width / 2), Math.round(py - im.height / 2));
    }
  }
  // rekvizity (stromy, trosky) v tomto chunku
  for (const p of map.props) {
    const px = p.x * S - ox, py = p.y * S - oy;
    if (px < -40 || py < -60 || px > w + 40 || py > h + 20) continue;
    // obrázky z PixelLabu (patou na spodní hraně dlaždice), jinak procedurální náhrada
    const img = images[p.type];
    if (img) ctx.drawImage(img, Math.round(px + 8 - img.width / 2), py + 16 - img.height);
    else if (p.type === 'tree') drawTree(ctx, px, py, p.x * 31 + p.y);
    else if (p.type === 'debris') drawDebris(ctx, px, py, p.x + p.y * 17);
  }
  const SNOW = images.snow || 0; // zima: 0..1 (web/src/winter.js)
  if (SNOW > 0) { snowPass(ctx, w, h, ox, oy, g, S, false, SNOW); snowPass(octx, w, h, ox, oy, g, S, true, SNOW); }
  return { base: canvas, over: overCanvas };
}

const BAY4 = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const BY = (x, y) => (BAY4[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
// ---------- Zima: sníh (přebarví povrch země, pytle a rekvizity; dno zákopu zůstává bláto) ----------
// šum sněhu spočítaný jednou (dlaždice 512×512 px, opakuje se po 32 dlaždicích mapy): rychlé kreslení i na mobilu
const SN = 512;
let snowN = null, snowD = null;
function snowNoise() {
  if (snowN) return;
  snowN = new Float32Array(SN * SN); snowD = new Float32Array(SN * SN);
  for (let y = 0; y < SN; y++) for (let x = 0; x < SN; x++) {
    snowN[y * SN + x] = vnoise(x / 6, y / 5, 31) * 0.5 + vnoise(x / 22, y / 22, 32) * 0.35 + BY(x, y) * 0.15;
    snowD[y * SN + x] = vnoise(x / 10, y / 7, 34) + (BY(x, y) - 0.5) * 0.12;
  }
}
function snowPass(c2, w, h, ox, oy, g, S, over, SNOW) {
  snowNoise();
  const im = c2.getImageData(0, 0, w, h), d = im.data;
  // ušlapáno u zákopů: kolik sousedních dlaždic je zákop (jednou na dlaždici)
  const tw = Math.ceil(w / S), near = new Uint8Array(tw * Math.ceil(h / S));
  for (let ty = 0; ty < h / S; ty++) for (let tx = 0; tx < tw; tx++) {
    const gx = Math.floor(ox / S) + tx, gy = Math.floor(oy / S) + ty;
    let k = 0;
    for (const [dx, dy] of [[0, -1], [0, 1], [0, -2], [0, 2], [-1, 0], [1, 0]]) { const u = g(gx + dx, gy + dy); if (u === T.TRENCH || u === T.DUGOUT) k++; }
    near[ty * tw + tx] = k;
  }
  const P = (i) => PAL[i];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = (y * w + x) * 4;
    if (d[i + 3] === 0) continue;
    if (DEPTH && d[i + 3] === 254) { if (hash2(ox + x, oy + y, 47) < 0.75) continue; d[i + 3] = 255; } // svah zákopu: hlína prosvítá (sníh jen ojediněle)
    const wx = ox + x, wy = oy + y, t = g(Math.floor(wx / S), Math.floor(wy / S));
    const inTr = t === T.TRENCH || t === T.DUGOUT;
    const lum = (d[i] * 0.3 + d[i + 1] * 0.59 + d[i + 2] * 0.11) / 255;
    // voda zamrzne
    if (!inTr && d[i + 2] > d[i] + 8 && lum < 0.45 && SNOW > 0.45) { const q = P(hash2(wx, wy, 41) < 0.2 ? 24 : 25); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; continue; }
    if (inTr && !over) { // v zákopu jen poprašek na horní hraně stěny
      if (SNOW > 0.5 && lum > 0.42 && hash2(wx, wy, 43) < SNOW * 0.5) { const q = P(25); d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2]; }
      continue;
    }
    const nml = t === T.NML || t === T.WIRE || t === T.CRATER;
    const bag = t === T.PARAPET;
    const si = (wy & (SN - 1)) * SN + (wx & (SN - 1));
    const n = snowN[si];
    let nr = near[Math.floor(y / S) * tw + Math.floor(x / S)];
    if (DEPTH) { // plynulé „ušlapání“ místo skoku na hranicích dlaždic (ostré obdélníky sněhu): bilineárně mezi středy dlaždic
      const fx = (x - S / 2) / S, fy = (y - S / 2) / S, x0 = Math.floor(fx), y0 = Math.floor(fy), ax = fx - x0, ay = fy - y0, th2 = Math.ceil(h / S);
      const at = (a, b) => near[Math.min(th2 - 1, Math.max(0, b)) * tw + Math.min(tw - 1, Math.max(0, a))];
      nr = (at(x0, y0) * (1 - ax) + at(x0 + 1, y0) * ax) * (1 - ay) + (at(x0, y0 + 1) * (1 - ax) + at(x0 + 1, y0 + 1) * ax) * ay;
    }
    let cover = (0.15 + SNOW * 0.8) * (nml ? 0.85 : 1.05) - nr * (DEPTH ? 0.05 : 0.03); // ušlapáno u zákopů, rozryto v zemi nikoho
    if (bag) { if (lum < 0.66 || SNOW < 0.25) continue; cover = 1; }
    if (n > cover) continue;
    // pod sněhem zůstává tvar terénu: světlá místa bílá, stíny modrošedé
    const drift = snowD[si]; // závěje: plynulé světlé a stínované plochy
    const ci = lum < 0.16 ? 26 : drift > 0.52 ? 24 : 25;
    const q = P(cover - n < 0.035 ? 26 : ci);
    d[i] = q[0]; d[i + 1] = q[1]; d[i + 2] = q[2];
  }
  c2.putImageData(im, 0, 0);
}


const WALL = 14; // výška viditelné vzdálené stěny (px)
const LIP_FROM = 7; // od kterého řádku spodní dlaždice zákopu začíná bližší okraj
const BAG_RISE = 5; // o kolik px pytle převyšují okraj

function lipPixel(y, r, wx, wy) {
  if (y === LIP_FROM) return 6; // osvětlená hrana
  if (y === LIP_FROM + 1) return r < 0.5 ? 5 : 4;
  const v = vnoise(wx / 6, wy / 6, 1) * 0.7 + r * 0.3;
  return v < 0.35 ? 3 : v < 0.8 ? 4 : 5;
}

function groundPixel(nml, wx, wy, r, gy, map) {
  const big = vnoise(wx / 40, wy / 40, 11);
  const v = vnoise(wx / 12, wy / 12, 1) * 0.5 + vnoise(wx / 4, wy / 4, 2) * 0.2 + big * 0.22 + r * 0.08;
  let c;
  if (nml) c = v < 0.22 ? 1 : v < 0.58 ? 2 : v < 0.93 ? 3 : 4;
  else c = v < 0.3 ? 2 : v < 0.62 ? 3 : v < 0.92 ? 4 : 5;
  // dál od fronty trochu suchá tráva
  const fromMid = Math.abs(gy - map.H / 2);
  if (!nml && fromMid > 50 && r < 0.012 + (fromMid - 50) * 0.0006) c = r < 0.006 ? 12 : 11;
  if (r > 0.9975) c = nml ? 7 : 6; // kamínky / kosti
  if (nml && r < 0.003) c = 17; // louže
  return c;
}

function trenchPixel(x, y, r, wx, wy, n, s, e, w, dugout) {
  // vzdálená (severní) stěna: svislá hliněná plocha s obložením, světlo shora, tma u dna
  if (!n && y < WALL) {
    if (y === 0) return 6; // hrana terénu
    if (y === 1) return 3;
    const post = wx % 13;
    if (post === 0) return 2;
    if (post === 1) return y < 4 ? 6 : 5; // kůl s odleskem
    if (post === 2) return 3;
    const shade = y / WALL; // dole tmavší
    if ((y - 2) % 3 === 2) return shade > 0.6 ? 1 : 2; // spáry mezi prkny
    const v = r * 0.5 + (1 - shade) * 0.6;
    return v > 0.75 ? 5 : v > 0.45 ? 4 : v > 0.25 ? 3 : 2;
  }
  const belowWall = !n ? y - WALL : 99; // stín vrhaný stěnou na dno
  if (belowWall === 0) return 0;
  // boční stěny (svislé úseky)
  if (!w && x < 3) return x === 0 ? 6 : x === 1 ? 3 : 1;
  if (!e && x > 12) return x === 15 ? 0 : 1;
  if (dugout) {
    if (y < 12) return x === 2 || x === 13 || y === 1 ? 19 : 0;
    return 1;
  }
  const horizontal = e || w;
  // dřevěné rošty na dně
  if (horizontal && n && y <= 6) {
    if (y === 0 || y === 6) return 2;
    return wx % 3 === 2 ? 1 : r < 0.08 ? 4 : r < 0.12 ? 18 : y < 3 ? 6 : 5;
  }
  if (!horizontal && x >= 5 && x <= 10) {
    if (x === 5 || x === 10) return 2;
    return wy % 3 === 2 ? 1 : r < 0.08 ? 4 : 5;
  }
  const v = hash2(wx >> 2, wy >> 2, 21);
  if (v < 0.1) return r < 0.1 ? 14 : 17; // louže
  if (belowWall <= 2) return 1;
  return v < 0.55 ? 1 : 2;
}

function sandbagPixel(wx, wy, r) {
  // řady pytlů 8×5 px, každá druhá posunutá; zaoblené rohy, světlo shora
  const row = Math.floor(wy / 5);
  const off = row % 2 ? 4 : 0;
  const bx = (((wx + off) % 8) + 8) % 8, by = ((wy % 5) + 5) % 5;
  if (by === 4) return 0; // spára pod pytlem
  if (bx === 0) return by === 0 ? 0 : 1;
  if ((bx === 1 || bx === 7) && by === 0) return 2; // zaoblený roh
  if (by === 0) return r < 0.6 ? 8 : 7;
  if (by === 1) return bx === 1 ? 6 : 7;
  if (by === 3) return 5;
  return r < 0.85 ? 6 : 7;
}

function drawWire(put, x0, y0, gx, gy) {
  // kůl s křížem a smyčky drátu
  if ((gx * 7 + gy) % 5 === 0) {
    for (let i = 0; i < 9; i++) {
      put(x0 + 4 + i, y0 + 3 + i, 5);
      put(x0 + 12 - i, y0 + 3 + i, 4);
    }
  }
  const ph = hash2(gx, gy, 9) * 6;
  for (let x = 0; x < 16; x++) {
    const y1 = Math.round(7 + 3 * Math.sin((x + gx * 16) * 0.55 + ph));
    const y2 = Math.round(9 + 2 * Math.cos((x + gx * 16) * 0.8 + ph));
    put(x0 + x, y0 + y1, hash2(x, gy, 1) < 0.15 ? 15 : 0);
    if (x % 2) put(x0 + x, y0 + y2, 1);
  }
}

function drawTree(ctx, px, py, seed) {
  // ohořelý pahýl stromu
  const r = (k) => hash2(seed, k, 4);
  const hgt = 18 + Math.floor(r(1) * 26);
  const c = (i) => `rgb(${PAL[i].join(',')})`;
  ctx.fillStyle = c(0);
  ctx.fillRect(px + 6, py + 16 - hgt, 4, hgt);
  ctx.fillStyle = c(3);
  ctx.fillRect(px + 7, py + 16 - hgt, 2, hgt - 1);
  ctx.fillStyle = c(2);
  ctx.fillRect(px + 7, py + 16 - hgt + 2, 1, hgt - 3);
  for (let b = 0; b < 3; b++) {
    const by = py + 16 - hgt + 4 + Math.floor(r(b + 5) * (hgt * 0.5));
    const dir = r(b + 9) < 0.5 ? -1 : 1;
    const len = 3 + Math.floor(r(b + 12) * 6);
    for (let i = 0; i < len; i++) {
      ctx.fillStyle = c(i === len - 1 ? 1 : 0);
      ctx.fillRect(px + 8 + dir * (2 + i), by - Math.floor(i / 2), 1, 1);
    }
  }
  ctx.fillStyle = c(18);
  ctx.fillRect(px + 7, py + 16 - hgt, 1, 1);
  ctx.fillStyle = 'rgba(14,13,12,0.45)';
  ctx.fillRect(px + 3, py + 16, 12, 2);
}

function drawDebris(ctx, px, py, seed) {
  const c = (i) => `rgb(${PAL[i].join(',')})`;
  const r = (k) => hash2(seed, k, 8);
  for (let i = 0; i < 3; i++) {
    const x = px + Math.floor(r(i) * 12), y = py + Math.floor(r(i + 3) * 10);
    ctx.fillStyle = c(1);
    ctx.fillRect(x, y + 1, 7, 2);
    ctx.fillStyle = c(r(i + 6) < 0.5 ? 5 : 19);
    ctx.fillRect(x, y, 7, 2);
  }
  if (r(10) < 0.3) {
    // zrezivělá přilba
    ctx.fillStyle = c(1);
    ctx.fillRect(px + 5, py + 9, 6, 3);
    ctx.fillStyle = c(r(11) < 0.5 ? 14 : 12);
    ctx.fillRect(px + 6, py + 9, 4, 2);
  }
}

// Přehledová textura: 1 px na dlaždici (pro velké oddálení)
export function paintOverview(map, snow = 0) {
  const R = map.rear || 0; // týl za nemocnicemi (12. 12.): přehledový podklad (sníh, bahno) i v pásu nad a pod mapou, ne tmavá díra
  const canvas = document.createElement('canvas');
  canvas.width = map.W;
  canvas.height = map.H + 2 * R;
  const ctx = canvas.getContext('2d');
  const img = ctx.createImageData(map.W, map.H + 2 * R);
  const col = { [T.MUD]: 3, [T.NML]: 2, [T.TRENCH]: 0, [T.PARAPET]: 6, [T.CRATER]: 1, [T.WATER]: 17, [T.WIRE]: 1, [T.DUGOUT]: 0 };
  const n = map.W * (map.H + 2 * R);
  for (let i = 0; i < n; i++) {
    const x = i % map.W, y = ((i / map.W) | 0) - R;
    const t = y < 0 || y >= map.H ? T.MUD : map.grid[y * map.W + x];
    let p = PAL[col[t] ?? 3];
    if (snow > 0 && t !== T.TRENCH && t !== T.DUGOUT) { // zima: zem prosvítá podle pokrytí sněhem
      const nml = t === T.NML || t === T.WIRE || t === T.CRATER;
      if (vnoise(x / 7, y / 5, 35) * 0.8 + vnoise(x / 2, y / 2, 37) * 0.2 < snow * (nml ? 0.85 : 1.1)) p = PAL[vnoise(x / 9, y / 6, 36) > 0.5 ? 24 : 25];
    }
    img.data[i * 4] = p[0]; img.data[i * 4 + 1] = p[1]; img.data[i * 4 + 2] = p[2]; img.data[i * 4 + 3] = 255;
  }
  ctx.putImageData(img, 0, 0);
  return canvas;
}


// Hloubka (17. 12.): stíny a hrany přímo v pixelech terénu; světlo zleva shora, takže val vrhá stín dolů (na jih) a trochu doprava.
function depthPass(data, odata, w, h, tw, th, cx, cy, g, S, ox, oy) {
  slopePass(data, w, h, tw, th, cx, cy, g, S);
  const dark = (arr, x, y, k) => { if (x < 0 || y < 0 || x >= w || y >= h) return; const i = (y * w + x) * 4; if (!arr[i + 3]) return; arr[i] *= k; arr[i + 1] *= k; arr[i + 2] *= k; };
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) {
    const gx = cx * CHUNK + tx, gy = cy * CHUNK + ty;
    if (g(gx, gy) !== T.PARAPET) continue;
    const north = g(gx, gy - 1), south = g(gx, gy + 1);
    const trenchN = north === T.TRENCH || north === T.DUGOUT;
    if (trenchN && south !== T.PARAPET) {
      // jižní val: dlouhý stín na zem před ním (6 řádků, zřídnutý ditheringem) + tmavá patka
      for (let x = 0; x < S + 3; x++) for (let y = 0; y < 7; y++) {
        const px = tx * S + x, py = ty * S + S + y;
        if (bay(px, py) < 1 - y / 7) dark(data, px, py, y < 2 ? 0.55 : y < 4 ? 0.7 : 0.82);
      }
      for (let x = 0; x < S; x++) dark(data, tx * S + x, ty * S + S - 1, 0.6); // patka
    }
    if (!trenchN && (north === T.PARAPET || north === T.MUD || north === T.NML) && south !== T.PARAPET && south !== T.TRENCH) {
      for (let x = 0; x < S + 3; x++) for (let y = 0; y < 5; y++) { const px = tx * S + x, py = ty * S + S + y; if (bay(px, py) < 1 - y / 5) dark(data, px, py, 0.72); }
    }
  }
  // kontaktní stín uvnitř zákopu u přední stěny (nad pytli): tma pod hranou, ať je zákop hlubší
  for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) {
    const gx = cx * CHUNK + tx, gy = cy * CHUNK + ty, t = g(gx, gy);
    if (t !== T.TRENCH && t !== T.DUGOUT) continue;
    const south = g(gx, gy + 1);
    if (south === T.TRENCH || south === T.DUGOUT) continue;
    for (let y = 0; y < LIP_FROM; y++) for (let x = 0; x < S; x++) { const px = tx * S + x, py = ty * S + y; if (bay(px, py) < (y / LIP_FROM) * 0.85) dark(data, px, py, 0.55); }
    for (let y = 0; y < S; y++) { dark(data, tx * S + 3, ty * S + y, 0.7); dark(data, tx * S + S - 2, ty * S + y, 0.7); } // tmavší svislé hrany jámy
  }
}


// Svah kolem zákopu (17. 12., uživatel: sníh a zem končí u zákopu ostrou hranou, chybí sklon): země v okruhu SLOPE px od jámy přechází přes dithering
// do hlíny (světlejší na straně k nepříteli, tmavší a hlubší na straně k nám), takže okraj vypadá jako nasypaný násep, ne jako řez.
const SLOPE = 7;
function slopePass(data, w, h, tw, th, cx, cy, g, S) {
  const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const bay = (x, y) => (BAYER[((y & 3) << 2) | (x & 3)] + 0.5) / 16;
  const isPit = (t) => t === T.TRENCH || t === T.DUGOUT;
  const m2 = PAL[2], m3 = PAL[3], m1 = PAL[1];
  for (let ty = 0; ty < th; ty++) for (let tx = 0; tx < tw; tx++) {
    const gx = cx * CHUNK + tx, gy = cy * CHUNK + ty, t = g(gx, gy);
    if (isPit(t) || t === T.PARAPET) continue;
    // sousední jámy (8 směrů)
    const nb = [];
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx || dy) && isPit(g(gx + dx, gy + dy)) && !(dy === -1 && g(gx, gy - 1) === T.PARAPET)) nb.push([dx, dy]);
    if (!nb.length) continue;
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      let d = 99, south = false;
      for (const [dx, dy] of nb) {
        // vzdálenost bodu od obdélníku sousední dlaždice
        const rx0 = dx * S, rx1 = dx * S + S - 1, ry0 = dy * S, ry1 = dy * S + S - 1;
        const ddx = x < rx0 ? rx0 - x : x > rx1 ? x - rx1 : 0, ddy = y < ry0 ? ry0 - y : y > ry1 ? y - ry1 : 0;
        const dd = Math.hypot(ddx, ddy);
        if (dd < d) { d = dd; south = dy < 0; } // jáma je nad námi → jsme na jižním (blízkém) okraji
      }
      if (d >= SLOPE) continue;
      const px = tx * S + x, py = ty * S + y;
      if (px >= w || py >= h) continue;
      const i = (py * w + px) * 4;
      const k = (1 - d / SLOPE) * (south ? 1.1 : 0.9); // blíž k jámě = víc hlíny
      const lvl = k * 3 - bay(px, py) * 1.1;
      let c = null;
      if (lvl > 2) c = south ? m1 : m2; else if (lvl > 1) c = south ? m2 : m3; else if (lvl > 0) c = [(data[i] + m3[0]) >> 1, (data[i + 1] + m3[1]) >> 1, (data[i + 2] + m3[2]) >> 1];
      if (c) { data[i] = c[0]; data[i + 1] = c[1]; data[i + 2] = c[2]; data[i + 3] = 254; } // 254 = značka „svah“: sníh ho nepřekryje celý (snowPass)
    }
  }
}
