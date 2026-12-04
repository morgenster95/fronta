// Reel STORM (4. 12. 2026): výzva RAID + představení Storm Platoon (nášivky obou stran). Žádný Day reel, bez titulku dne.
import { CSS as BASE } from './reel-day1.js';
import { FX_CSS, cues, camPath, subtitles, transitions, fxLayers, slam, clamp01 } from './reel-kit.js';
import { makeStormScenes } from './cinema-storm.js';
const scripts = import.meta.glob('../../marketing/reels/storm*.script.json', { eager: true, import: 'default' });

const files = import.meta.glob('../../marketing/reels/storm*.vo.json', { eager: true, import: 'default' });

const CSS = `${BASE}${FX_CSS}
#st-night { position: absolute; inset: 0; background: rgba(40,46,90,0.42); mix-blend-mode: multiply; }
#st-flare { position: absolute; inset: 0; background: radial-gradient(circle at 62% 10%, rgba(255,246,220,0.55) 0, rgba(255,246,220,0.2) 25%, rgba(0,0,0,0) 60%); mix-blend-mode: screen; }
#st-flash { position: absolute; inset: 0; background: #fff6dc; opacity: 0; }
#st-art { position: absolute; inset: 0; width: 100%; height: 100%; image-rendering: pixelated; object-fit: cover; opacity: 0; }
.st-lbl { position: absolute; left: 0; right: 0; text-align: center; font-family: 'Silkscreen', monospace; color: #e3d9c3; text-shadow: 5px 5px 0 #0e0d0c; opacity: 0; }
#st-name { top: 9%; font-size: 64px; line-height: 1.05; } #st-name b { display: block; font-weight: 400; color: #d98f3f; }
#st-h { top: 39%; font-size: 30px; color: #a9b4b8; } #st-c { top: 72%; font-size: 30px; color: #c9c26a; }
#st-rule { top: 12%; font-size: 40px; color: #c8553d; line-height: 1.1; } #st-rule small { display: block; font-family: 'VT323', monospace; font-size: 38px; color: #c9b99a; margin-top: 8px; }
#st-cta { position: absolute; left: 6%; right: 6%; top: 19%; text-align: center; background: rgba(14,13,12,0.95); border: 4px solid #c8553d; padding: 16px; opacity: 0; }
#st-cta .big { font-family: 'Silkscreen', monospace; font-size: 54px; color: #e3d9c3; line-height: 1.1; } #st-cta .big b { color: #c8553d; font-weight: 400; }
#st-cta .sm { font-family: 'VT323', monospace; font-size: 32px; color: #e3d9c3; margin-top: 8px; }
#st-cta .url { font-family: 'Silkscreen', monospace; font-size: 24px; color: #e3d9c3; margin-top: 10px; border-top: 2px solid #524a3f; padding-top: 10px; }
`;

export async function startStormReel({ cam, life, map, soldiers, tex, anims, variant = 'storm' }) {
  const swap = variant === 'storm2';
  const script = scripts[`../../marketing/reels/${variant}.script.json`] || scripts['../../marketing/reels/storm.script.json'];
  let vo = files[`../../marketing/reels/${variant}.vo.json`];
  if (!vo) {
    let c = 0;
    vo = { lines: script.lines.map(([at, text, id]) => { const s = Math.max(at, c), d = text.length / 15 + 0.2; c = s + d + 0.25; return [s, d, text, id]; }) };
    vo.seconds = c + 2.4;
  }
  const C = cues(vo);
  const END = vo.seconds;
  const tt = Object.fromEntries(script.lines.map((l) => [l[2], C.at(l[2])]));
  const sc = await makeStormScenes(tex, anims);
  const sub = subtitles(vo);
  const fx = transitions([[tt.fear, 'whip'], [tt.jump, 'black', 0.4], [tt.nade, 'whip'], [tt.shot, 'whip'], [tt.home, 'black', 0.4], [tt.three, 'black', 0.5], [tt.storm, 'flash'], [tt.cta, 'black', 0.5]].sort((a, b) => a[0] - b[0]));
  const SFX = [[tt.jump + 0.85, 'stamp', 0], [tt.jump + 1.2, 'shoot', 0], [tt.nade + 1.15, 'drum', 0], [tt.shot + 0.3, 'shoot', 0], [tt.shot + 1.3, 'shoot', 0], [tt.storm, 'bell', 0], [tt.cta, 'drum', 0], [END - 1.3, 'end', 0]];

  document.body.classList.add('reel');
  const style = document.createElement('style'); style.textContent = CSS; document.head.appendChild(style);
  const root = document.createElement('div'); root.id = 'rd';
  root.innerHTML = `
    
    <div id="st-name" class="st-lbl">STORM<b>PLATOON</b></div>
    <div id="st-h" class="st-lbl">HEGEMONY</div><div id="st-c" class="st-lbl">CONCORD</div>
    <div id="st-rule" class="st-lbl">3 NIGHT RAIDS<small>come back alive, three times</small></div>
    <div id="st-cta"><div class="big">COMMENT<br><b>RAID</b></div><div class="sm">your soldier goes over the top tonight</div><div class="url">mudandiron.app</div></div>
    <div id="rd-big"></div><div id="rd-sub"></div>`;
  document.body.appendChild(root);
  sc.canvas.id = 'st-art'; root.prepend(sc.canvas);
  const paint = fxLayers(root);
  const $ = (s) => root.querySelector(s);
  const show = (sel, o) => { const el = $(sel); if (el) el.style.opacity = o; };

  function frame(t) {
    const f = fx(t);
    paint({ ...f, black: Math.max(f.black, t > END - 0.6 ? clamp01((t - END + 0.6) / 0.5) : 0) }, 0);
    const scn = t < tt.jump ? ['crawl', t, false, swap] : t < tt.nade ? ['trench', 'shovel', t - tt.jump, swap] : t < tt.shot ? ['trench', 'nade', t - tt.nade, swap] : t < tt.home ? ['trench', 'shot', t - tt.shot, swap] : t < tt.three ? ['home', t - tt.home, swap] : ['patches', t - tt.three];
    sc.draw(...scn);
    show('#st-art', 1);
    slam($('#st-rule'), t, tt.three + 0.2, tt.storm - 0.1, 1.2, -2);
    slam($('#st-name'), t, tt.storm + 0.05, tt.cta - 0.2, 1.4, -2);
    slam($('#st-h'), t, tt.storm + 0.5, tt.cta - 0.2, 1.2, 0);
    slam($('#st-c'), t, tt.storm + 0.8, tt.cta - 0.2, 1.2, 0);
    slam($('#st-cta'), t, tt.cta + 0.2, END - 1.3, 1.25, -2);
    const logo = t >= END - 1.3, bigEl = $('#rd-big');
    bigEl.style.opacity = logo ? Math.min(1, (t - END + 1.3) / 0.3) : 0;
    if (logo && !bigEl.dataset.on) { bigEl.dataset.on = 1; bigEl.className = 'logo'; bigEl.innerHTML = '<span>MUD <i>&amp;</i> IRON</span><span>@mudandiron · mudandiron.app</span>'; }
    const s = sub(t), subEl = $('#rd-sub');
    if (s && !logo && t >= 0.3) { subEl.style.opacity = 1; subEl.style.top = 'auto'; subEl.style.bottom = t < tt.three ? 'auto' : '17%'; if (t < tt.three) subEl.style.top = '9%'; if (subEl.dataset.text !== s) { subEl.dataset.text = s; subEl.innerHTML = `<span>${s}</span>`; } } else subEl.style.opacity = 0;
  }
  window.__reel = { seconds: END, sfx: SFX, frame, ready: true, tt };
}
