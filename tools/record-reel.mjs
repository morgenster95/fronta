// Natočí promo video ze hry: node tools/record-reel.mjs <scénář> [výstup.mp4]
// Potřebuje běžící vývojový server (npm run dev, port v REEL_URL) a Chrome. Snímá 540×960 a ffmpeg zvětší ×2
// metodou nejbližšího souseda (pixel art zůstane ostrý) → MP4 1080×1920, 30 fps.
//
// Lokálně s grafickou kartou (9. 12. 2026, tools/render-local.sh): REEL_GPU=1 (výchozí na Windows, když ffmpeg umí
// h264_nvenc). Úzké hrdlo nebylo kreslení (frame(t) ~10 ms, WebGL běží na NVIDII), ale page.screenshot (~300 ms).
// Proto se snímá přes CDP screencast: po frame(t) se počká na dva requestAnimationFrame a vezme se PRVNÍ snímek
// kompozitoru, který přijde potom (ověřeno: bitově stejný jako screenshot; snímek, který přijde dřív, bývá o krok starý).
// Když kompozitor nic nepošle (statický obraz) nebo má jiný rozměr, vezme se klasický screenshot. Snímky jdou rourou
// rovnou do ffmpeg a kóduje NVENC. Víc prohlížečů najednou NE: scénáře mají náhodu, každé načtení stránky dá trochu
// jiný svět a proložené snímky by blikaly. REEL_CAPTURE=screenshot = jen screenshoty (pomalé, pro srovnání).
// REEL_GPU=0 = postaru (PNG na disk + libx264), tak to běží ve workflow reel.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync, spawn } from 'node:child_process';
import puppeteer from 'puppeteer-core';
import { ROOT } from './lib.mjs';

const name = process.argv[2] || 'teaser';
const out = process.argv[3] || path.join(ROOT, 'marketing', 'reels', `${name}.mp4`);
const base = process.env.REEL_URL || 'http://localhost:5187';
const FPS = 30;
const CHROME = process.env.CHROME || (process.platform === 'win32' ? 'C:/Program Files/Google/Chrome/Application/chrome.exe' : '/usr/bin/google-chrome');
const hasNvenc = () => { try { return /h264_nvenc/.test(execFileSync('ffmpeg', ['-hide_banner', '-encoders'], { encoding: 'utf8' })); } catch { return false; } };
const GPU = process.env.REEL_GPU ? process.env.REEL_GPU === '1' : (process.platform === 'win32' && hasNvenc());
const CAST = GPU && process.env.REEL_CAPTURE !== 'screenshot';
const WIDE = /^(news|film)/.test(name); // Front News (YouTube, 19. 11.): na šířku 960×540 → 1920×1080
const scale = WIDE ? 'scale=1920:1080:flags=neighbor' : 'scale=1080:1920:flags=neighbor';
const tmp = path.join(ROOT, 'marketing', 'reels', `_frames_${name}`);
if (!GPU) { fs.rmSync(tmp, { recursive: true, force: true }); fs.mkdirSync(tmp, { recursive: true }); }

// Windows: WebGL přes ANGLE/D3D11; force_high_performance_gpu = u notebooku s dvěma kartami vždy ta výkonná (NVIDIA)
const ARGS = process.platform === 'win32' ? ['--enable-gpu', '--ignore-gpu-blocklist', '--use-angle=d3d11', '--force_high_performance_gpu', '--enable-gpu-rasterization'] : ['--no-sandbox', '--use-gl=swiftshader', '--enable-unsafe-swiftshader'];
if (process.env.REEL_CHROME_ARGS) ARGS.push(...process.env.REEL_CHROME_ARGS.split(/\s+/).filter(Boolean)); // přídavné přepínače Chrome
const browser = await puppeteer.launch({ executablePath: CHROME, headless: true, protocolTimeout: 600000, args: ARGS });
const page = await browser.newPage();
const vp = { width: WIDE ? 960 : 540, height: WIDE ? 540 : 960, deviceScaleFactor: ['newshist', 'counting', 'film50', 'front50', 'front51', 'front52', 'front53', 'front54'].includes(name) ? 2 : 1 }; // newshist: hi-res plátno 1920×1080 natvrdo
await page.setViewport(vp);
let extraQ = ''; try { extraQ = JSON.parse(fs.readFileSync(path.join(ROOT, `marketing/reels/${name}.cfg.json`), 'utf8')).q || ''; } catch {} // 6. 12.: přídavné dev parametry (pozorovatelna, bunkry, drát…) podle dílu
await page.goto(`${base}/?reel=${name}&vacant=700${extraQ ? '&' + extraQ : ''}`, { waitUntil: 'networkidle0', timeout: 120000 });
await page.waitForFunction(() => window.__reel?.ready, { timeout: 120000 });
await page.evaluate(() => document.fonts.ready);
const seconds = await page.evaluate(() => window.__reel.seconds);
// zvukové značky scénáře (příběhový reel) pro marketing/reel_audio.py
const sfx = await page.evaluate(() => window.__reel.sfx);
if (sfx) fs.writeFileSync(path.join(ROOT, 'marketing', 'reels', `${name}.sfx.json`), JSON.stringify({ seconds, sfx }));
// zahřátí: terén se kreslí po blocích, necháme ho dokreslit
for (let i = 0; i < 40; i++) await page.evaluate((t) => window.__reel.frame(t), i / FPS - 40 / FPS);
const total = Math.min(Math.round(seconds * FPS), Number(process.env.LIMIT) || Infinity);
const startF = Math.round((Number(process.env.START) || 0) * FPS);
if (GPU) console.log(`${name}: ${await page.evaluate(() => { const g = document.createElement('canvas').getContext('webgl2'); const e = g?.getExtension('WEBGL_debug_renderer_info'); return e ? g.getParameter(e.UNMASKED_RENDERER_WEBGL) : '?'; })}, ${CAST ? 'screencast' : 'screenshot'} + NVENC`);

console.time('frames');
if (!GPU) {
  for (let f = startF; f < total; f++) {
    await page.evaluate((t) => window.__reel.frame(t), f / FPS);
    await page.screenshot({ path: path.join(tmp, `f${String(f).padStart(5, '0')}.png`), optimizeForSpeed: true });
    if (f % 60 === 0) console.log(`${name}: ${f}/${total}`);
  }
  console.timeEnd('frames');
  await browser.close();
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-start_number', String(startF), '-i', path.join(tmp, 'f%05d.png'),
    '-vf', scale, '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '18', '-preset', 'medium', '-movflags', '+faststart', out]);
  fs.rmSync(tmp, { recursive: true, force: true });
} else {
  // ffmpeg čte PNG ze stdin a kóduje NVENC souběžně s natáčením (mezivýsledek ve vysoké kvalitě,
  // do IG verze ho stejně zmenší tools/make-reel.sh)
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-c:v', 'png', '-framerate', String(FPS), '-i', '-',
    '-vf', scale, '-c:v', 'h264_nvenc', '-preset', 'p5', '-tune', 'hq', '-rc', 'constqp', '-qp', '16', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  let failed = null;
  const ffDone = new Promise((res, rej) => {
    ff.on('error', (e) => { failed ??= e; rej(e); });
    ff.on('close', (c) => { if (c === 0) res(); else { failed ??= new Error(`ffmpeg skončil s kódem ${c}`); ff.stdin.emit('drain'); rej(failed); } });
  });
  ffDone.catch(() => {});
  const write = (buf) => new Promise((res, rej) => {
    if (failed) return rej(failed);
    if (ff.stdin.write(buf)) res(); else ff.stdin.once('drain', () => (failed ? rej(failed) : res()));
  });

  // screencast: snímky kompozitoru; bereme jen první, který přijde po frame(t) + 2× rAF
  const cdp = await page.createCDPSession();
  let want = null, castOk = CAST, fallbacks = 0;
  const W = vp.width * vp.deviceScaleFactor, H = vp.height * vp.deviceScaleFactor;
  if (CAST) {
    cdp.on('Page.screencastFrame', (e) => {
      cdp.send('Page.screencastFrameAck', { sessionId: e.sessionId }).catch(() => {});
      if (want) { const w = want; want = null; w(e); }
    });
    await cdp.send('Page.startScreencast', { format: 'png', everyNthFrame: 1, maxWidth: W, maxHeight: H });
  }
  const shot = () => page.screenshot({ type: 'png', optimizeForSpeed: true, captureBeyondViewport: false });
  const grab = async () => {
    if (!castOk) return shot();
    const e = await new Promise((r) => { want = r; setTimeout(() => { if (want === r) { want = null; r(null); } }, 1000); });
    if (!e) { fallbacks++; return shot(); } // kompozitor nic nového nenakreslil
    const buf = Buffer.from(e.data, 'base64');
    const pw = buf.readUInt32BE(16), ph = buf.readUInt32BE(20); // hlavička PNG (IHDR)
    if (pw !== W || ph !== H) { console.log(`screencast dává ${pw}×${ph} místo ${W}×${H}, přepínám na screenshoty`); castOk = false; return shot(); }
    return buf;
  };
  try {
    for (let f = startF; f < total; f++) {
      await page.evaluate((t) => { window.__reel.frame(t); return new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))); }, f / FPS);
      await write(await grab());
      if (f % 60 === 0) console.log(`${name}: ${f}/${total}`);
    }
  } finally {
    if (CAST) await cdp.send('Page.stopScreencast').catch(() => {});
    await browser.close();
    ff.stdin.end();
  }
  await ffDone;
  console.timeEnd('frames');
  if (fallbacks) console.log(`${name}: ${fallbacks}× screenshot místo screencastu (statický obraz)`);
}
console.log(`hotovo: ${out}`);
