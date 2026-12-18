// Snímek karty vojáka a jeho sdílecí karty z běžícího dev serveru (port 5196): node tools/shoot-card.mjs <handle> <složka>; panel karty jako <handle>_card.png, sdílecí karta jako <handle>_share.png
import puppeteer from 'puppeteer-core';
import fs from 'fs';
const [h, outDir] = process.argv.slice(2);
const b = await puppeteer.launch({ executablePath: '/opt/pw-browsers/chromium', headless: true, args: ['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage();
await p.setViewport({ width: 560, height: 2000, deviceScaleFactor: 2 });
p.on('pageerror', e => console.log('ERR', e.message));
await p.evaluateOnNewDocument(() => { const o = URL.createObjectURL; window.__blob = null; URL.createObjectURL = (x) => { if (x instanceof Blob && x.type === 'image/png') { const r = new FileReader(); r.onload = () => (window.__blob = r.result); r.readAsDataURL(x); } return o.call(URL, x); }; });
await p.goto(`http://127.0.0.1:5196/?s=${h}`, { waitUntil: 'domcontentloaded', timeout: 90000 });
await new Promise(r => setTimeout(r, 15000));
await p.screenshot({ path: `${outDir}/${h}_card.png`, clip: { x: 0, y: 1060, width: 560, height: 860 } });
const clicked = await p.evaluate(() => { const b = [...document.querySelectorAll('button')].find(x => x.textContent.trim() === 'Share'); if (b) { b.click(); return true; } return false; });
console.log('share clicked', clicked);
for (let i = 0; i < 40 && !(await p.evaluate(() => window.__blob)); i++) await new Promise(r => setTimeout(r, 500));
const d = await p.evaluate(() => window.__blob);
if (d) fs.writeFileSync(`${outDir}/${h}_share.png`, Buffer.from(d.split(',')[1], 'base64')); else console.log('no share blob');
await b.close();
