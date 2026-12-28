// Obrázky do výběrů (Highlights) na Instagramu, 1080×1920 (28. 12. 2026). Snímky skutečné hry jsou v marketing/highlights/, texty tady.
//   node tools/highlights.mjs [skupina]   → marketing/promo/highlights/<skupina>_<n>.png
import fs from 'node:fs';
import path from 'node:path';
import puppeteer from 'puppeteer-core';
import { ROOT } from './lib.mjs';
const A = path.join(ROOT, 'marketing/highlights'), OUT = path.join(ROOT, 'marketing/promo/highlights'), W = path.join(ROOT, 'web/public/assets');
const img = (p) => `data:image/png;base64,${fs.readFileSync(p).toString('base64')}`;
const sh = (n) => img(path.join(A, `${n}.png`)), as = (n) => img(path.join(W, n));
// výřez obrazovky telefonu (390×720): od y, výška h; box = zlatý rámeček kolem tlačítka [x, y, š, v]
const ui = (n, y, h, box) => { const k = 460 / 390; return `<div class="ui" style="height:${h * k}px"><img src="${sh(n)}" style="width:460px;top:${-y * k}px">${box ? `<i style="left:${box[0] * k}px;top:${(box[1] - y) * k}px;width:${box[2] * k}px;height:${box[3] * k}px"></i>` : ''}</div>`; };
// výřez mapy (540×960) zvětšený k×, střed cx, cy
const shot = (n, cx, cy, h, k = 1) => `<div class="ui" style="height:${h}px"><img src="${sh(n)}" style="width:${540 * k}px;left:${230 - cx * k}px;top:${h / 2 - cy * k}px"></div>`;
const spr = (n, s = 5) => `<img class="spr" src="${as(`soldiers/${n}.png`)}" style="width:${32 * s}px">`;
const steps = (...l) => `<ol>${l.map((x) => `<li>${x}</li>`).join('')}</ol>`;
const g = (x) => `<b>${x}</b>`;
export const SETS = {
  start: ['START HERE', [
    ['map_hawkenram', 'ONE COMMENT.<br>ONE SOLDIER.', `<div class="solo">${spr('concord_south', 9)}</div>`, `Your username joins the war.<br>A real soldier on a living front.`],
    ['map_eversonae', 'PICK YOUR SIDE', `<div class="duo"><div>${spr('hegemony_south')}<u>HEGEMONY</u></div><div>${spr('concord_south')}<u>CONCORD</u></div></div>`, `Comment ${g('HEGEMONY')} or ${g('CONCORD')} under any post. That is how you enlist.<br><br>Want a role? Add it: ${g('CONCORD MEDIC')}`],
    ['map_f1', 'WITHIN MINUTES', ui('ui_find', 508, 197, [14, 611, 362, 40]), `Your soldier takes a post in the trench.<br>Open ${g('mudandiron.app')}, tap ${g('Find')} and type your @handle.`],
    ['map_f0', 'EVERY DAY<br>THE FRONT MOVES', ui('ui_diary', 342, 250), `Raids. Gas. Wounds. Medals.<br>Your soldier writes a diary every day.`],
    ['map_iamthreatnotyou', 'IF YOUR<br>SOLDIER FALLS', `<div class="ui tree"><img src="${sh('ui_tree')}"></div>`, `The next one in the family takes the same post. The diary goes on.`],
    ['map_zidane_mcnamara', 'THE TRENCH<br>GAZETTE', ui('ui_gaz', 268, 220), `Every day at ${g('13:00 UTC')}. Who fell, who held the line. Look for your name.<br><br>Free to play: ${g('mudandiron.app')}`],
  ]],
  claim: ['CLAIM', [
    ['map_f1', '1. FIND YOUR<br>SOLDIER', ui('ui_find', 508, 197, [14, 611, 362, 40]), steps(`Open ${g('mudandiron.app')}`, `Tap ${g('Find')}, type your @handle`, 'Tap your name')],
    ['map_f1', '2. CLAIM IT', ui('ui_claim', 500, 158, [14, 609, 362, 42]), `Scroll down on the card and tap ${g('This is me: claim')}.<br><br>Sign in with Google. One account, one soldier.`],
    ['map_f1', '3. COMMENT<br>YOUR CODE', ui('ui_code', 462, 90, [8, 468, 366, 78]), `You get your own code. Comment it under any @mudandiron post, from the same Instagram account.<br><br>Within minutes the soldier is yours.`],
    ['map_f0', '4. GIVE<br>THE ORDERS', ui('ui_orders', 408, 165), `Tap ${g('Orders')} on your card. The order works every night until you change it.<br><br>Send a letter once a day: 15% safer that night.`],
    ['map_f0', 'YOUR CARD', ui('ui_scars', 342, 235), `Medals, scars and your nemesis.<br>Tap ${g('Share')} to show your soldier.`],
    ['map_hawkenram', 'NOT WORKING?', `<div class="solo">${spr('concord_runner_south', 4)}</div>`, `${g('No soldier yet?')}<br>Comment HEGEMONY or CONCORD under any post and wait a few minutes.<br><br>${g('Code did nothing?')}<br>Instagram sometimes hides comments. Post the same code again under another post.`],
  ]],
  patrons: ['PATRONS', [
    ['map_dominicanknght', 'THE FRONT RUNS<br>ON PATRONS', shot('pat_dominicanknght', 270, 480, 285, 1.1), `They pay for the servers, the art, the videos and a new Gazette every day.`],
    ['map_hawkenram', 'HONOUR ONLY', `<div class="med"><img src="${as('medals/war-bonds.png')}"><img src="${as('medals/field-post.png')}"><img src="${as('medals/officers-mess.png')}"></div>`, `A ribbon never makes a soldier shoot straighter or live longer.<br><br>Everyone plays the same game.`],
    ['map_f1', 'WAR BONDS', `<div class="med one"><img src="${as('medals/war-bonds.png')}"></div><div class="price">$4 A MONTH</div>`, `A ribbon on your soldier's card.<br><br>Your name in the next Gazette and a line in the diary.<br><br>The ribbon stays, even if you stop.`],
    ['map_f1', 'FIELD POST', `${shot('pat_dominicanknght', 275, 500, 185, 1.35)}<div class="price">$6 A MONTH</div>`, `A trench dog with its own name, and dog stories in the diary.<br><br>Behind the scenes posts.<br><br>Everything in War Bonds.`],
    ['map_f0', "OFFICERS' MESS", `${shot('pat_mszertao', 245, 418, 225, 1.35)}<div class="price">$10 A MONTH</div>`, `A gold star over your soldier. You can find it even from far away.<br><br>Everything in Field Post and War Bonds: dog, ribbon, thanks.`],
    ['map_dominicanknght', 'HOW TO JOIN', `<div class="med"><img src="${as('medals/war-bonds.png')}"><img src="${as('medals/field-post.png')}"><img src="${as('medals/officers-mess.png')}"></div>`, steps(`Open ${g('patreon.com/cw/MudandIron')}`, 'Pick your tier', `Send us your ${g('Instagram handle')} in a Patreon message`) + `<br>Your soldier gets it within a day.`],
  ]],
  discord: ['DISCORD', [
    ['map_zidane_mcnamara', 'THE TRENCH<br>TALKS', `<div class="ui" style="height:250px"><img src="${sh('discord_table')}" style="width:460px;top:-150px"></div>`, `Our Discord is the mess hall behind the lines.<br><br>Both sides, one warm stove.`],
    ['map_hawkenram', 'WHAT IS INSIDE', '', `<div class="ch">${[['soldier-stories', 'share your diary'], ['raid-reports', 'who came back'], ['posters-and-art', 'draw for your side'], ['ideas-board', 'the best ones get built'], ['ask-command', 'questions, we read all'], ['hegemony / concord', 'a trench for each side']].map(([a, b]) => `<div><b>${a.includes('/') ? '' : '#'}${a}</b><span>${b}</span></div>`).join('')}</div>`],
    ['map_f1', 'COME IN', `<div class="duo"><div>${spr('hegemony_south')}<u>HEGEMONY</u></div><div>${spr('concord_south')}<u>CONCORD</u></div></div>`, steps(`Open ${g('discord.gg/JDPKstQSXG')}`, 'Pick Hegemony or Concord', 'Set your nickname to your @handle, so friends can find you')],
  ]],
  fallen: ['FALLEN', [
    ['map_iamthreatnotyou', 'SOLDIERS DIE<br>HERE', ui('ui_gaz', 268, 220), `Every day at 13:00 UTC the Gazette prints the losses.<br><br>One day it can be yours.`],
    ['map_iamthreatnotyou', 'THE FAMILY<br>GOES ON', `<div class="ui tree"><img src="${sh('ui_tree')}"></div>`, `The next one takes the same post. Tap ${g('House')} on your card to see the family tree.`],
    ['map_iamthreatnotyou', 'VISIT<br>THE GRAVES', ui('ui_graves', 60, 245), `Tap ${g('Graves')} at mudandiron.app and find your house. If your soldier is claimed, you can light a candle.`],
  ]],
};
const CSS = `*{box-sizing:border-box;margin:0}body{width:540px;height:960px;overflow:hidden;background:#1c1a17;position:relative;font:30px/1.1 VT323;color:#e8dcc0;text-align:center}
#bg{position:absolute;inset:0;width:540px;height:960px;image-rendering:pixelated;filter:brightness(.8)}#n{position:absolute;inset:0;background:radial-gradient(circle at 50% 46%,#8f8674 0,#56607e 55%,#232a44 100%);mix-blend-mode:multiply}
#c{position:absolute;left:0;right:0;top:136px;bottom:196px;display:flex;flex-direction:column;justify-content:center;align-items:center;gap:20px}
.k{font:17px Silkscreen;color:#d98f3f;letter-spacing:.06em;background:#1c1a17;padding:5px 12px}
h1{background:#1c1a17cc;padding:6px 16px 10px;font:400 39px/1.12 Silkscreen;color:#f0e6cf;letter-spacing:.02em;text-shadow:3px 3px 0 #1c1a17,-1px -1px 0 #1c1a17,3px 0 0 #1c1a17,0 3px 0 #1c1a17}
.t{text-wrap:balance;width:480px;background:#1c1a17ee;border:2px solid #524a3f;border-left:0;border-right:0;padding:16px 18px;text-align:center}.t b,li b{font-weight:400;color:#f0a24a}
.ui{position:relative;width:460px;overflow:hidden;border:3px solid #c9a35a;background:#1c1a17;flex:none}.ui img{position:absolute;left:0;image-rendering:pixelated}.ui i{position:absolute;border:4px solid #ffcf5a;box-shadow:0 0 0 3px #1c1a17}
.ui.tree{width:340px;height:300px}.ui.tree img{width:334px;top:auto;bottom:-42px}.solo{background:#1c1a17dd;border:3px solid #c9a35a;padding:6px 30px 12px}
ol{text-align:left;padding-left:34px}li{margin:7px 0}li::marker{color:#f0a24a}
.duo{display:flex;gap:40px}.duo div{background:#1c1a17dd;border:3px solid #c9a35a;padding:6px 16px 10px;width:200px}.spr{image-rendering:pixelated;display:block;margin:auto}.duo u{text-decoration:none;font:22px Silkscreen;color:#f0a24a}
.med{display:flex;gap:18px;align-items:center;background:#1c1a17dd;border:3px solid #c9a35a;padding:16px 26px}.med img{height:112px;image-rendering:pixelated}.med.one img{height:140px}
.price{font:27px Silkscreen;color:#1c1a17;background:#e8b84a;padding:3px 16px;margin-top:-10px}
.ch{text-align:left;width:440px;margin:auto}.ch div{padding:4px 0;border-bottom:2px solid #3d3730}.ch div:last-child{border:0}.ch b{display:block}.ch span{color:#bfb39a}`;
const only = process.argv[2], b = await puppeteer.launch({ executablePath: process.env.CHROME || '/opt/pw-browsers/chromium', args: ['--no-sandbox'] });
fs.mkdirSync(OUT, { recursive: true });
const FONT = `<link href="https://fonts.googleapis.com/css2?family=Silkscreen&family=VT323&display=swap" rel="stylesheet">`;
const p = await b.newPage(); await p.setViewport({ width: 540, height: 960, deviceScaleFactor: 2 });
await p.setContent(`${FONT}<style>${CSS}</style><div id="all"></div>`, { waitUntil: 'load' });
await p.evaluate(async () => { await document.fonts.load('20px Silkscreen'); await document.fonts.load('20px VT323'); });
for (const [k, [label, list]] of Object.entries(SETS).filter(([k]) => !only || k === only)) {
  for (let i = 0; i < list.length; i++) {
    const [bg, h, art, text] = list[i];
    await p.evaluate(async (h) => { document.querySelector('#all').innerHTML = h; await Promise.all([...document.images].map((i) => i.decode())); }, `<img id="bg" src="${sh(bg)}"><div id="n"></div><div id="c"><div class="k">${label} ${i + 1}/${list.length}</div><h1>${h}</h1>${art}<div class="t">${text}</div></div>`);
    const o = await p.evaluate(() => { const c = document.querySelector('#c'), k = [...c.children].map((x) => x.getBoundingClientRect()), f = document.fonts.check('20px Silkscreen') && document.fonts.check('20px VT323'); return { top: Math.round(k[0].top), bottom: Math.round(k.at(-1).bottom), wide: Math.max(...k.map((r) => r.width)), over: [...c.querySelectorAll('*')].some((e) => !e.closest('.ui') && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).display !== 'inline'), f }; });
    if (o.top < 134 || o.bottom > 768 || o.wide > 520 || o.over || !o.f) console.log(`POZOR ${k} ${i + 1}`, JSON.stringify(o));
    await p.screenshot({ path: path.join(OUT, `${k}_${i + 1}.png`) });
  }
}
await b.close();
