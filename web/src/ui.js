// DOM vrstva: počty, hledání @handle, karta vojáka se služebním záznamem, panel „Enlist“, sdílení.
import { drawWeapon } from './weapon-art.js';
import { drawTierFrame, FRAME_M, FRAME_MONTHS } from './patron-frame.js';
import { shardOf } from '../../engine/roster.js';
import { palsMode, setPalsLive, openPals, badgeHtml } from './pals-ui.js';
import { startClaim, sendPals, sendTransfer, sendMove, sendTankWish, sendLetter, sendSignup, sendStance, signInAsOwner, myAccount, signOutHere, signInHere, warmAuth } from './claim.js';
import { shareCard } from './share.js';
import { paperTexture, tornClip } from './paper.js';
import { initValley } from './valley.js';
import { initHouse } from './house.js';
import { initCemeteryMap } from './cemetery-map.js';
import { dayLabel, dayNo } from './day.js';
import { renderCampaign } from './campaign.js';
import { BASE } from './assets.js';
import { scarsHtml, struckHtml } from './scars.js';
import { cardRows, wireKeepsakes } from './keepsakes.js';

const $ = (id) => document.getElementById(id);
const STATUS = ['On the line', 'Wounded', 'Missing in action', 'Prisoner of war', 'Fallen'];
const ORD = ['', '1st', '2nd', '3rd', '4th', '5th', '6th', '7th', '8th', '9th', '10th'];
const shardCache = new Map();
const oldCache = new Map(); // starší zápisy (records-old), načtou se až na kliknutí

// Den 0 = mobilizace (nábor před začátkem války)


export function initUI({ theme, roster, soldiers, tex, onSelect, onZoom, season }) {
  const [A, B] = theme.factions;
  function ui2Head() {
    $('title').textContent = theme.title.replace(/\s*&\s*/, ' AND ').toUpperCase();
    $('day').textContent = (dayLabel(roster.day) + (season ? ` · ${season}` : '')).toUpperCase();
    const ne = $('next-ed');
    ne.hidden = false;
    const tick = () => { const m = Math.max(0, Math.round((nextEdition() - Date.now()) / 60000)); ne.textContent = `Next edition in ${Math.floor(m / 60)}h ${String(m % 60).padStart(2, '0')}m`; };
    tick(); setInterval(tick, 30000);
    if (document.body.classList.contains('ui2m')) {
      // skutečná výška hlavičky (výřez displeje, zalomený název, lišta IG prohlížeče): okna končí pod ní, křížek je vždy vidět
      const hud = $('hud'), setH = () => document.documentElement.style.setProperty('--hud', `${Math.ceil(hud.getBoundingClientRect().bottom)}px`);
      setH(); new ResizeObserver(setH).observe(hud, { box: 'border-box' }); addEventListener('resize', setH);
      return;
    }
    // prázdná karta, dokud hráč nikoho nevybere
    $('card').hidden = false;
    $('card').classList.add('empty');
    $('card-empty').hidden = false;
  }
  // ui2: ◀ ▶ přepíná mezi sousedy na stejné linii a straně (podle polohy na mapě)
  let navList = [], navIdx = -1, navKeep = false;
  function navTo(s) {
    if (!/\bui2m?\b/.test(document.body.className) || !s.slot) return;
    const keep = navList.indexOf(s);
    if (keep >= 0 && navKeep) { navIdx = keep; navKeep = false; $('card-nav-lb').textContent = `${navIdx + 1} of ${navList.length} · ${theme.lines[s.slot.line] ?? ''}`; return; }
    navList = soldiers.filter((o) => o.faction === s.faction && o.slot && o.slot.line === s.slot.line && Math.abs(o.slot.y - s.slot.y) < 40).sort((a, b) => a.slot.x - b.slot.x);
    navIdx = navList.indexOf(s);
    $('card-nav').hidden = navIdx < 0;
    $('card-nav-lb').textContent = `${navIdx + 1} of ${navList.length} · ${theme.lines[s.slot.line] ?? ''}`;
  }
  const step = (d) => { if (navList.length) navKeep = true, openSoldier(navList[(navIdx + d + navList.length) % navList.length]); };
  // ui2m (telefon): tlačítko Find ukáže hledání nad spodní navigací; klepnutí na hlavičku karty ji rozbalí/sbalí
  if (document.body.classList.contains('ui2m')) {
    $('find-btn').hidden = false;
    $('find-btn').onclick = () => { closeAll(); document.body.classList.toggle('finding'); if (document.body.classList.contains('finding')) $('search-input').focus(); };
    $('search-input').addEventListener('blur', () => setTimeout(() => document.body.classList.remove('finding'), 200));
    document.querySelector('#card .card-head').addEventListener('click', (e) => { if (!e.target.closest('a')) $('card').classList.toggle('full'); });
  }
  $('card-prev').onclick = () => step(-1);
  $('card-next').onclick = () => step(1);
  // ampersand ve Silkscreenu vypadá jako €, proto ho sázíme písmem VT323
  $('title').innerHTML = esc(theme.title).replace('&amp;', '<span class="amp">&amp;</span>');
  document.title = theme.title;
  $('day').textContent = dayLabel(roster.day);
  const n = [0, 1].map((f) => soldiers.filter((s) => s.faction === f && !s.vacant).length);
  const vacantCount = soldiers.filter((s) => s.vacant).length;
  $('total').textContent = `${(n[0] + n[1]).toLocaleString('en')} enlisted` + (vacantCount ? ` · ${vacantCount} posts waiting` : '');
  $('split-a').style.flex = n[0] || 1;
  $('split-b').style.flex = n[1] || 1;
  $('split-a').style.background = A.color;
  $('split-b').style.background = B.color;
  $('lab-a').textContent = `${A.name.replace('The ', '')} ${n[0].toLocaleString('en')}`;
  $('lab-b').textContent = `${B.name.replace('The ', '')} ${n[1].toLocaleString('en')}`;

  // padlí: přetahovaný pruh ve barvách stran (kdo má méně padlých, vede)
  const fl = roster.fallen;
  if (fl && fl[0] + fl[1] > 0) {
    $('fallen').hidden = false;
    $('fallen-total').textContent = (fl[0] + fl[1]).toLocaleString('en');
    $('split-fa').style.flex = fl[0] || 0.0001;
    $('split-fb').style.flex = fl[1] || 0.0001;
    $('split-fa').style.background = A.color;
    $('split-fb').style.background = B.color;
    $('lab-fa').textContent = `${A.name.replace('The ', '')} ${fl[0].toLocaleString('en')}`;
    $('lab-fb').textContent = `${B.name.replace('The ', '')} ${fl[1].toLocaleString('en')}`;
  }

  // hlasování (starší „Dispatch“ o výsledku minulého hlasování a stavbách se v panelu už neukazuje: jen aktuální věci, deník fronty a závod)
  if (roster.vote) {
    $('dispatch').hidden = false;
    // na telefonu sbalené do jednoho řádku, klepnutím se rozbalí
    $('dispatch-more').textContent = `▸ The front decides · ${roster.vote.votes} votes`;
    if (innerWidth < 600) $('dispatch').classList.add('collapsed');
    $('dispatch').onclick = () => $('dispatch').classList.toggle('collapsed');
    if (roster.vote) {
      const v = roster.vote;
      $('vote').hidden = false;
      $('vote').innerHTML = `<span class="d">The front decides</span>${esc(v.question)}<br>` +
        v.options.map((o) => `<span class="kw" title="${esc(o.label)}">${esc(o.kw)}</span>`).join('') +
        `<span class="muted"> ${v.perFaction ? 'comment under our latest post · each side votes for itself' : "comment under today's reel"} · ${v.votes} votes</span>`;
    }
  }

  // závod frakcí o kótu (motivace pozvat další)
  const race = roster.race;
  const raceBars = (r) => [0, 1].map((f) => {
    const fac = theme.factions[f];
    return `<div class="race-row"><span>${esc(fac.name.replace('The ', ''))}</span><span class="bar"><i style="width:${Math.min(100, (r.counts[f] / r.need) * 100)}%;background:${fac.color}"></i></span><span class="muted">${r.counts[f]}/${r.need}</span></div>`;
  }).join('');
  if (race && !race.paused) {
    $('dispatch').hidden = false;
    const el = document.createElement('div');
    el.className = 'unlock';
    el.innerHTML = `<span class="d">The race for ${esc(race.name)}</span>${raceBars(race)}`;
    el.onclick = (ev) => { ev.stopPropagation(); show('warroom'); };
    $('dispatch').appendChild(el);
  }

  // zimní závod o zásoby (engine/winter.js, jen když běží): bedny po stranách + návod; sdílecí karta dostane výzvu (web/src/share.js winterOn)
  if (roster.winter) theme.winterSupply = { ...theme.winterSupply, enabled: !roster.winter.done };
  if (roster.winter && !roster.winter.done) {
    $('dispatch').hidden = false;
    const w = roster.winter, el = document.createElement('div');
    el.className = 'unlock';
    el.innerHTML = `<span class="d">Winter Supply: fill the wagons</span>${raceBars({ counts: w.crates, need: w.need })}` +
      `<span class="muted">Every new soldier on your side = 1 crate. Bring friends: share your card and tag ${esc(theme.instagram)}. The wagons close on Christmas Eve.</span>`;
    $('dispatch').appendChild(el);
  }

  $('zoom-in').onclick = () => onZoom(1.5);
  $('zoom-out').onclick = () => onZoom(1 / 1.5);

  // panel náboru
  const ig = theme.instagram.replace('@', '');
  $('ig-link').href = `https://instagram.com/${ig}`;
  $('ig-link').textContent = theme.instagram;
  if (theme.discord?.url) { $('discord').hidden = false; $('discord-link').href = theme.discord.url; }
  // dobrovolná podpora (Patreon, theme.support.platform): tlačítko jen když je v tématu adresa
  if (theme.support?.url && theme.support.buttons !== false) { // support.buttons: false = tlačítka Support dočasně skrytá (stužky dárců zůstávají)
    $('support').hidden = false;
    // stálé tlačítko u lupy: na mobilu jen ikona, na počítači i text
    $('support-fab').hidden = false;
    $('support-fab').href = theme.support.url;
    $('support-link').href = theme.support.url;
    $('support-note').textContent = `Optional, if you want to help. Join on ${theme.support.platform || 'our page'} and send us your Instagram handle there: your soldier gets the ${theme.support.name} ribbon. Honour only, never an advantage.`;
    if (theme.support.platform) $('support-link').textContent = `Support the front on ${theme.support.platform}`;
  }
  $('enlist-factions').innerHTML = '';
  for (const f of theme.factions) {
    const b = document.createElement('span');
    b.className = 'kw';
    b.style.borderColor = f.color;
    b.textContent = f.keyword;
    b.title = 'Copy';
    b.onclick = () => copy(f.keyword, `${f.keyword} copied. Paste it as a comment.`);
    $('enlist-factions').appendChild(b);
  }
  const lore = theme.lore || {};
  $('lore-tagline').textContent = lore.tagline || '';
  $('lore-short').textContent = lore.short || '';
  $('side-a').innerHTML = `<b style="color:${A.color}">${esc(A.name)}</b>${esc(lore.hegemony || A.motto)}`;
  $('side-b').innerHTML = `<b style="color:${B.color}">${esc(B.name)}</b>${esc(lore.concord || B.motto)}`;
  $('enlist-btn').onclick = () => show('enlist');

  // War Room: aktuální rozhodnutí, odemykání, historie rozhodnutí
  $('wr-day').textContent = `${dayNo(roster.day) > 0 ? `Day ${dayNo(roster.day)} of the war` : 'Mobilization'} · ${(n[0] + n[1]).toLocaleString('en')} soldiers on the line`;
  if (roster.vote) {
    $('wr-vote').innerHTML = `<p>${esc(roster.vote.question)}</p>` +
      roster.vote.options.map((o) => `<div class="vote-opt"><span class="kw">${esc(o.kw)}</span><span>${esc(o.label)}</span></div>`).join('') +
      `<p class="muted">${roster.vote.note ? esc(roster.vote.note) : `Comment one word under today's reel on ${esc(theme.instagram)}.`} One vote per account, your last comment counts. ${roster.vote.votes} votes so far.</p>`;
  } else {
    $('wr-vote').innerHTML = `<p class="muted">No open decision right now. The next one comes with the next reel on ${esc(theme.instagram)}.</p>`;
  }
  const hist = (roster.victories || []).length ? `<ol class="history">${roster.victories.map((v) => `<li><span class="d">${dayLabel(v.day)} · ${esc(theme.factions[v.faction].name.replace('The ', ''))}</span>took ${esc(v.name)} · deciding rifle: @${esc(v.hero)}</li>`).join('')}</ol>` : '';
  $('wr-race-h').textContent = race?.paused ? 'Ground taken' : 'The race';
  $('wr-unlocks').innerHTML = race?.paused ? (hist || '<p class="muted">—</p>') // závod vypnutý (kóta hold, 9. 12.: hráč viděl stojící pruhy 0/300): jen historie dobytých kót
    : race
    ? `<p>${race.type === 'kills' ? `The first side to kill <b>${race.need}</b> enemy soldiers takes <b>${esc(race.name)}</b>.` : `The first side to bring <b>${race.need}</b> new soldiers to the front takes <b>${esc(race.name)}</b>.`} ${esc(race.reward || '')}</p>${raceBars(race)}` +
      `<p class="muted">Every friend who comments ${theme.factions.map((x) => `<b>${esc(x.keyword)}</b>`).join(' or ')} on ${esc(theme.instagram)} counts. After the battle, a new race begins.</p>` +
      ((roster.victories || []).length ? `<ol class="history">${roster.victories.map((v) => `<li><span class="d">${dayLabel(v.day)} · ${esc(theme.factions[v.faction].name.replace('The ', ''))}</span>took ${esc(v.name)} · deciding rifle: @${esc(v.hero)}</li>`).join('')}</ol>` : '')
    : '<p class="muted">—</p>';
  $('wr-history').innerHTML = (roster.history || []).map((e) => {
    const pct = (c) => { const tot = Object.values(c || {}).reduce((a, b) => a + b, 0) || 1; return Object.entries(c || {}).map(([k, v]) => `${esc(k)} ${Math.round((v / tot) * 100)}%`).join(' · '); };
    // 16. 12.: hlasování po stranách má počty jako pole [Hegemonie, Concord] (dřív se zobrazilo „0 NaN%“)
    const res = Array.isArray(e.counts) ? e.counts.map((c, f) => `${esc(theme.factions[f]?.name.replace('The ', '') || '')}: ${pct(c)}`).join(' | ') : pct(e.counts);
    return `<li><span class="d">${dayLabel(e.day)} · ${esc(e.winner)}</span>${esc(e.question)}<br><span class="muted">${res}</span><br>${esc(e.text || '')}</li>`;
  }).join('') || '<li class="muted">The war has just begun. The first decision is yours.</li>';
  $('warroom-btn').onclick = () => show('warroom');
  // mapa tažení: kdo drží které kóty, o co se bojuje teď (web/src/campaign.js)
  $('map-btn').onclick = () => { renderCampaign($('campaign-body'), roster, theme, esc); show('campaign'); };

  // Deník fronty: ruční zápisy + kronika dne; @handle → karta vojáka
  const byHandle = new Map(soldiers.filter((s) => s.handle).map((s) => [s.handle, s]));
  let diaryLoaded = null;
  const WEATHER = { rain: '🌧', fog: '🌫', frost: '❄', clear: '☀', storm: '⛈', wind: '💨' };
  const linkify = (html) =>
    html.replace(/@([a-z0-9._]+[a-z0-9_])/gi, (m, h) => (byHandle.has(h.toLowerCase()) ? `<a href="?s=${h}" data-h="${h.toLowerCase()}">@${h}</a>` : m));
  const para = (t) => String(t).split(/\n\n+/).map((p) => `<p>${linkify(esc(p))}</p>`).join('');
  // příští vydání novin (pevná hodina UTC) v místním čase čtenáře
  const H = theme.schedule?.editionUtc ?? 0;
  function nextEdition() {
    // přesný čas ze stavu hry (dnešní vydání už mohlo vyjít); jinak nejbližší H:00 UTC
    if (roster.nextEdition && Date.parse(roster.nextEdition) > Date.now()) return new Date(roster.nextEdition);
    const n = new Date();
    const t = new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate(), H));
    if (t <= n) t.setUTCDate(t.getUTCDate() + 1);
    return t;
  }
  if (/\bui2m?\b/.test(document.body.className)) ui2Head();
  function editionTime() {
    return nextEdition().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' });
  }
  async function openDiary() {
    show('diary');
    const hrs = Math.max(1, Math.round((nextEdition() - Date.now()) / 3600e3));
    const when = nextEdition().toDateString() === new Date().toDateString() ? 'today' : 'tomorrow';
    $('diary-next').textContent = `Next edition ${when} at ${editionTime()} your time (in ${hrs} h). Every day at ${H}:00 UTC.`;
    diaryLoaded ??= fetch('/data/diary.json', { cache: 'no-cache' }).then((r) => r.json()).catch(() => null);
    const d = await diaryLoaded;
    const list = $('diary-list');
    if (!d?.entries?.length) {
      list.innerHTML = `<p class="muted">The diary is still blank. The first edition is printed at ${editionTime()}.</p>`;
      return;
    }
    const WNAME = { rain: 'Rain', fog: 'Fog', frost: 'Frost', clear: 'Clear', storm: 'Storm', wind: 'Wind' };
    list.innerHTML = d.entries.map((e, i) => {
      const seed = e.day * 2 + (e.kind === 'note' ? 1 : 0);
      const mast = `<header class="mast">
          <div class="mast-top"><span>${dayLabel(e.day)}</span><span>${e.weather ? `${WEATHER[e.weather] || ''} ${WNAME[e.weather] || esc(e.weather)}` : 'Special edition'}</span><span>Price: one cigarette</span></div>
          <div class="mast-name">The Trench Gazette</div>
          <div class="mast-sub">${e.kind === 'note' ? `Dispatch from ${esc(e.by || 'Field HQ')}` : 'Printed in a dugout behind Verdel Ridge · by field telegraph'}</div>
        </header>`;
      const front = e.blocks?.filter((b) => b.kind === 'extra') || []; const headline = front.length ? (front.some((b) => b.band === false) ? '' : '<div class="xband">Extra edition</div>') : `<h4 class="headline">${esc(e.title || '')}</h4>`;
      // jeden článek; dlouhý (feature) dostane vlastní dvousloupcovou sazbu přes celou šířku, ať se čte z levého sloupce do pravého (uživatel 22. 12.)
      const paras = (t) => String(t || '').split('\n\n').map((x) => `<p${/^\d/.test(x) ? ' class="num"' : ''}>${linkify(esc(x)).replace(/\n/g, '<br>')}</p>`).join(''); // číslo na začátku bez iniciály („80“ se jinak trhalo na „8 0“)
      const art = (b) => {
        const pic = b.who ? `<img class="wpic" src="${BASE}/assets/leaders/${b.who}.png" alt="" width="44" height="62">` : '';
        const inner = b.items ? `<ul>${b.items.map((x) => `<li>${linkify(esc(x))}</li>`).join('')}</ul>` : paras(b.text);
        const by = b.by ? `<i class="wby">${esc(b.by)}</i>` : '';
        if (b.kind === 'extra') return `<section class="art xart${b.lead ? ' xlead' : ''}"><h5>${esc(b.h)}</h5>${b.deck ? `<b class="xdeck">${esc(b.deck)}</b>` : ''}${by}${b.pic ? `<figure class="xpic"><img src="${BASE}/assets/${esc(b.pic)}" alt="${esc(b.cap || '')}"><figcaption>${esc(b.cap || '')}</figcaption></figure>` : ''}<div class="flow">${pic}${inner}</div></section>`;
        if (b.kind === 'world') return `<section class="art world"><h5>News from the world</h5><b class="wh">${esc(b.h)}</b><div class="flow">${pic}${inner}${by}</div></section>`;
        return `<section class="art${b.h === 'Roll call' || b.kind === 'expedition-call' ? ' notice' : ''}">${b.h ? `<h5>${esc(b.h)}</h5>` : ''}${b.kind === 'truce' ? by : ''}<div class="flow">${pic}${inner}</div></section>`;
      };
      const isLong = (b) => (b.text || '').length > 420;
      const runs = []; // krátké zprávy za sebou sdílejí sloupce, dlouhá stojí samostatně
      const extra = (e.blocks || []).filter((b) => b.kind === 'extra'); // 29. 12.: mimořádné vydání má vlastní titulní stranu nad ostatními zprávami
      for (const b of (e.blocks || []).filter((x) => x.kind !== 'extra')) { if (isLong(b)) runs.push({ long: b }); else if (runs.at(-1)?.short) runs.at(-1).short.push(b); else runs.push({ short: [b] }); }
      const body = e.kind === 'note'
        ? `<div class="cols">${para(e.text)}</div>`
        : (extra.length ? `<div class="extra">${extra.filter((b) => b.lead).map(art).join('')}<div class="xcols">${extra.filter((b) => !b.lead).map(art).join('')}</div></div>` : '') + runs.map((r) => (r.long ? `<div class="feature">${art(r.long)}</div>` : `<div class="cols">${r.short.map(art).join('')}</div>`)).join('');
      const style = `background-image:url(${paperTexture(seed)});clip-path:${tornClip(seed)};--tilt:${i % 2 ? 0.5 : -0.4}deg`;
      return `<div class="paper-wrap"><article class="paper ${e.kind}" style="${style}">${mast}${headline}${body}</article></div>`;
    }).join('');
    list.onclick = (ev) => {
      const a = ev.target.closest('a[data-h]');
      if (!a) return;
      ev.preventDefault();
      const s = byHandle.get(a.dataset.h);
      if (s) openSoldier(s);
    };
  }
  $('diary-btn').onclick = openDiary;
  if (roster.diary) {
    // upoutávka na poslední zápis v horním panelu
    $('dispatch').hidden = false;
    const el = document.createElement('div');
    el.className = 'diary-teaser';
    el.innerHTML = `<span class="d">Front Diary · ${dayLabel(roster.diary.day)}</span>${esc(roster.diary.title)} <span class="muted">· read</span>`;
    el.onclick = (ev) => { ev.stopPropagation(); openDiary(); };
    $('dispatch').prepend(el);
    // sbalený řádek ukazuje nejnovější: dnešní Deník fronty má přednost před starší zprávou (hlasování má přednost vždy)
    if (!roster.vote) $('dispatch-more').textContent = `▸ Front Diary · ${dayLabel(roster.diary.day)}`;
  }
  // Údolí a výpravy; upoutávka na otevřenou výpravu v horním panelu
  const valley = initValley({ theme, roster, soldiers, openSoldier: (s) => openSoldier(s), toast: (m) => toast(m), show: (id) => show(id) });
  if (roster.valley?.open) {
    $('dispatch').hidden = false;
    const el = document.createElement('div');
    el.className = 'diary-teaser';
    el.innerHTML = `<span class="d">Volunteers wanted</span>Night raid on ${esc(roster.valley.open.name)} · comment ${esc(roster.valley.open.keyword)} <span class="muted">· map</span>`;
    el.onclick = (ev) => { ev.stopPropagation(); valley.open(); };
    $('dispatch').prepend(el);
    if (!roster.vote) $('dispatch-more').textContent = `▸ Volunteers wanted · ${roster.valley.open.keyword}`;
  }
  // na telefonu je horní panel vždy sbalený do jednoho řádku, klepnutím se rozbalí
  // tlačítko × panel sbalí (klepnutí na sbalený panel ho zase rozbalí)
  $('dispatch-close').onclick = (e) => { e.stopPropagation(); $('dispatch').classList.add('collapsed'); };
  if (!$('dispatch').hidden && !$('dispatch').onclick) {
    if (!$('dispatch-more').textContent) $('dispatch-more').textContent = '▸ News from the front';
    if (innerWidth < 600) $('dispatch').classList.add('collapsed');
    $('dispatch').onclick = () => $('dispatch').classList.toggle('collapsed');
  }
  if (new URLSearchParams(location.search).has('diary')) setTimeout(openDiary, 600);
  document.querySelectorAll('[data-close]').forEach((b) => (b.onclick = () => closeAll()));

  // hledání
  const index = soldiers.map((s) => s.handle || '');
  const input = $('search-input');
  const list = $('suggest');
  let hits = [];
  let cursor = -1;
  input.addEventListener('input', () => {
    const q = input.value.trim().toLowerCase().replace(/^@/, '');
    if (q.length < 2) return hide();
    hits = [];
    for (let i = 0; i < index.length && hits.length < 8; i++) if (index[i].startsWith(q)) hits.push(soldiers[i]);
    for (let i = 0; i < index.length && hits.length < 8; i++) if (!index[i].startsWith(q) && index[i].includes(q)) hits.push(soldiers[i]);
    cursor = -1;
    list.innerHTML = '';
    for (const s of hits) {
      const li = document.createElement('li');
      li.innerHTML = `<span>@${esc(s.handle)}</span><span class="muted">${esc(theme.factions[s.faction].name.replace('The ', ''))}</span>`;
      li.onpointerdown = (e) => { e.preventDefault(); choose(s); };
      list.appendChild(li);
    }
    for (const fh of (window.__mudGraves?.search(q) || [])) { const li = document.createElement('li'); li.innerHTML = `<span>🪦 Graves of ${esc(fh.f || fh.h)}</span><span class="muted">${fh.n} · ${esc(theme.factions[fh.side].name.replace('The ', ''))}</span>`; li.onpointerdown = (e) => { e.preventDefault(); hide(); input.blur(); closeAll(); window.__mudGraves.open(fh.h); }; list.appendChild(li); }
    if (!hits.length && !list.children.length) list.innerHTML = '<li class="muted">No such soldier. Not enlisted yet?</li>';
    list.hidden = false;
  });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      cursor = (cursor + (e.key === 'ArrowDown' ? 1 : -1) + hits.length) % hits.length;
      [...list.children].forEach((li, i) => li.classList.toggle('on', i === cursor));
      e.preventDefault();
    }
  });
  $('search').addEventListener('submit', (e) => {
    e.preventDefault();
    if (hits.length) choose(hits[Math.max(0, cursor)]);
  });
  input.addEventListener('blur', () => setTimeout(hide, 150));
  function hide() { list.hidden = true; }
  function choose(s) {
    input.value = `@${s.handle}`;
    hide();
    input.blur();
    openSoldier(s);
  }

  // karta vojáka
  async function openSoldier(s, fly = true) {
    onSelect(s, fly);
    $('card').classList.remove('empty', 'full');
    $('card-empty').hidden = true;
    navTo(s);
    const f = theme.factions[s.faction];
    if (s.vacant) {
      $('card-rank').textContent = 'Nobody yet';
      $('card-name').textContent = 'Unclaimed post';
      $('card-handle').textContent = '';
      $('card-faction').innerHTML = `<span style="color:${f.color}">■</span> ${esc(f.name)}`;
      $('card-role').textContent = s.archetype?.name ?? '';
      $('card-unit').textContent = '—';
      $('card-sector').textContent = `${s.slot.label || ''} · ${theme.lines[s.slot.line] ?? ''}`;
      $('card-status').textContent = 'Waiting for a name';
      $('card-enlisted').textContent = '—';
      $('card-family').innerHTML = '';
      $('card-kit').innerHTML = '';
      $('card-record').innerHTML = `<li>This rifle has no name yet. Comment <b>${esc(f.keyword)}</b> under our pinned reel on ${esc(theme.instagram)} and the next free post on the ${esc(f.name.replace('The ', ''))} line is yours.</li>`;
      drawPortrait(s);
      $('card-share').onclick = () => show('enlist');
      $('card-house').hidden = true;
      $('card-share').textContent = 'How to enlist';
      $('card-claim').hidden = true;
      $('card-transfer').hidden = true;
      $('card-move').hidden = true;
      $('card-tank').hidden = true;
      $('card-transfer-box').hidden = true;
      $('card-transfer-box').innerHTML = '';
      $('card-account').hidden = true;
      $('card-name').dataset.handle = '';
      setCardTab('soldier');
      $('card-tabs').hidden = true;
      placeActions(false);
      show('card');
      return;
    }
    $('card-share').textContent = 'Share';
    $('card-rank').textContent = theme.ranks[s.rank];
    $('card-name').textContent = s.name;
    if (theme.support?.star && s.medals?.includes(theme.support.star.medal)) $('card-name').insertAdjacentHTML('beforeend', ` <span title="${esc(theme.support.star.name)}" style="color:#e8b84a">★</span>`);
    if (theme.support && s.medals?.includes(theme.support.medal)) $('card-name').insertAdjacentHTML('beforeend', ` <span class="ribbon" title="${esc(theme.support.name)}"></span>`);
    $('card-handle').textContent = `@${s.handle}`;
    $('card-handle').href = `https://instagram.com/${encodeURIComponent(s.handle)}`;
    $('card-faction').innerHTML = `<span style="color:${f.color}">■</span> ${esc(f.name)}`;
    $('card-role').textContent = s.archetype?.name ?? '';
    { const d = (theme.archetypes || []).find((x) => x.id === s.archetype?.id)?.desc; if (d && s.archetype?.id !== 'officer') $('card-role').insertAdjacentHTML('beforeend', `<span class="role-desc">${esc(d)}</span>`); } // co role dělá (9. 12.: hráči se ptali, k čemu je spojař)
    $('card-status').textContent = s.onWire?.truce ? 'Out between the trenches. Nobody is shooting.' : s.onWire?.raid ? 'Out at the enemy trench tonight (night raid)' : s.onWire ? 'Out on the wire tonight (wiring party)' : STATUS[s.status] ?? '';
    $('card-unit').textContent = '…';
    $('card-sector').textContent = '…';
    $('card-enlisted').textContent = '…';
    $('card-family').innerHTML = '';
    $('card-scars').innerHTML = '';
    $('card-kit').innerHTML = '';
    $('card-record').innerHTML = '<li class="muted">Fetching papers…</li>';
    drawPortrait(s);
    $('card-share').onclick = () => share(s);
    $('card-house').hidden = false;
    $('card-house').onclick = () => house.openHouse(s.handle);
    $('card-claim').hidden = s.claimed;
    $('card-claim').onpointerdown = warmAuth;
    $('card-claim').onclick = () => startClaim(s, theme, toast);
    // převelení: jen převzatý voják, ne důstojník
    $('card-transfer').hidden = true;
    $('card-move').hidden = true;
    $('card-tank').hidden = true;
    $('card-pals').hidden = true;
    $('card-squad').hidden = $('card-squad-t').hidden = true; $('card-squad').innerHTML = '';
    $('card-pals-box').hidden = true; $('card-pals-box').innerHTML = '';
    $('card-transfer-box').hidden = true;
    $('card-transfer-box').innerHTML = '';
    $('card-account').hidden = true;
    $('card-name').dataset.handle = s.handle;
    setCardTab('soldier');
    $('card-tabs').hidden = true;
    renderAccount(s);
    show('card');
    const rec = await loadRecord(s.handle);
    if (!rec) return;
    $('card-transfer').onclick = () => openTransfer(s, rec);
    $('card-move').onclick = () => openMove(s, rec);
    $('card-tank').onclick = () => openTankWish(s, rec);
    $('card-pals').onclick = () => { if (!$('card-pals-box').hidden) { closePals(); return; } $('card-pals').classList.add('on'); openPals({ s, roster, soldiers, box: $('card-pals-box'), onClose: closePals, esc, toast, signInAsOwner, sendPals, results: rec.palsLog || [], refresh: () => freshRecord(s.handle), drawSprite: (cv, handle) => { const so = soldiers.find((x) => x.handle === handle); if (!so) return; const t = (so.tex ?? tex[theme.factions[so.faction].sprite])?.south; const f = t?.frame, src = t?.source?.resource; if (!src || !f) return; const c = cv.getContext('2d', { willReadFrequently: true }); c.imageSmoothingEnabled = false; c.clearRect(0, 0, 32, 32); c.drawImage(src, f.x, f.y, f.width, f.height, t.trim?.x ?? 0, t.trim?.y ?? 0, f.width, f.height); const d = c.getImageData(0, 0, 32, 32).data; let x0 = 32, x1 = -1, y1 = -1; for (let y = 0; y < 32; y++) for (let x = 0; x < 32; x++) if (d[(y * 32 + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y > y1) y1 = y; } if (y1 < 0) return; const im = c.getImageData(0, 0, 32, 32); c.clearRect(0, 0, 32, 32); c.putImageData(im, Math.round(16 - (x0 + x1) / 2), 30 - y1); } }); };
    drawPortrait(s, rec.frame); // rámeček patrona je ve shardu (načte se s kartou)
    $('card-tank').textContent = tankWished(s, rec) ? '\u2715 Cancel tank request' : 'Request a tank seat';
    $('card-unit').textContent = rec.lead ? `${rec.unit} · ${rec.lead}` : rec.unit; // 11. 12.: „leads the 2nd Squad“
    { // 28. 12. (Discord): družstvo hráčů se znakem a rolí na kartě každého, u velitelů seznam jejich mužů
      const pq = theme.pals?.enabled && s.status !== 4 ? (roster.pals || []).find((z) => (z.members || []).includes(s.handle)) : null, D = $('card-squad'), men = (rec.men || []).map((h) => byHandle.get(h)).filter(Boolean);
      const ST = ['', 'wounded', 'missing', 'captured'];
      D.innerHTML = (pq ? `<span class="squad-pals">${badgeHtml(pq.emblem, 28)}<span><b>${esc(pq.name)}</b> \u00b7 ${pq.leader === s.handle ? 'Pals leader' : 'Pals member'}</span></span>` : '') +
        (men.length ? `<details class="squad-men"><summary>${s.rank === 3 ? 'Squad leaders under this sergeant' : s.rank === 2 ? 'Soldiers under this corporal' : 'Soldiers in the same platoon squad'} (${men.length})</summary>${men.map((o) => `<a href="?s=${encodeURIComponent(o.handle)}" data-h="${esc(o.handle)}">${esc(o.name)}</a>${o.status ? ` <span class="muted">${ST[o.status] || ''}</span>` : ''}`).join('<br>')}</details>` : '');
      D.hidden = $('card-squad-t').hidden = !D.innerHTML;
      for (const a of D.querySelectorAll('a[data-h]')) a.onclick = (e) => { e.preventDefault(); const o = byHandle.get(a.dataset.h); if (o) openSoldier(o); };
    }
    $('card-sector').textContent = `${rec.sector} · ${theme.lines[rec.line] ?? rec.line}`;
    $('card-enlisted').textContent = dayLabel(rec.enlisted);
    const fam = [];
    if (s.generation > 1) fam.push(`<b>${ORD[s.generation] || s.generation + 'th'}</b> of the House of ${esc(rec.family)} at the front.`);
    for (const p of rec.fallen || []) fam.push(`✝ ${esc(p.name)}, fell on ${dayLabel(p.day)}`);
    if (rec.background) fam.unshift(`<span class="bg">${esc(rec.background)}</span>`);
    if (s.medals?.includes('wire-party')) fam.unshift(`<span class="medal">\u26d3 Wire Party</span> ${rec.wiring || 3} nights mending the wire`);
    if (s.medals?.includes('first-wave')) fam.unshift('<span class="medal">🎖 First Wave</span> one of the first 100 to enlist');
    else if (s.medals?.includes('first-thousand')) fam.unshift('<span class="medal">🎖 First Thousand</span> one of the first 1,000 to enlist');
    const star = theme.support?.star;
    if (star && s.medals?.includes(star.medal)) fam.unshift(`<span class="medal" style="color:#e8b84a">★ ${esc(star.name)}</span> ${esc(star.line)}`);
    if (theme.support && s.medals?.includes(theme.support.medal)) fam.unshift(`<span class="ribbon sm"></span> <span class="medal">${esc(theme.support.name)}</span> ${esc(theme.support.line)}`);
    { // medaile za čas na frontě (days14/30/60): na kartě jen nejvyšší; osobní medaile jako ostatní (uživatel 4. 12.)
      const top = ['days60', 'days30', 'days14'].find((id) => s.medals?.includes(id));
      const def = top && theme.house?.badges?.find((b) => b.id === top);
      if (def) fam.unshift(`<span class="medal">🎖 ${esc(def.name)}</span> survived ${def.days} days at the front in a row`);
    }
    if (s.medals?.includes('raiders-cross')) fam.unshift(`<span class="medal">✠ Raider's Cross</span> ${rec.raids || 3} night raids`);
    else if (s.medals?.includes('raider')) fam.unshift(`<span class="dog-line"><img class="storm-patch" src="${BASE}/assets/medals/storm-${s.faction === 0 ? 'hegemony' : 'concord'}.png" alt="" width="50" height="54"><span><span class="medal">Storm patch</span> came back from ${rec.raids || 3} night raids</span></span>`);
    else if (rec.raids) fam.push(`Night raids: ${rec.raids}`);
    if (rec.level && theme.battle?.xp?.levels) {
      const L = theme.battle.xp.levels, i = L.findIndex((l) => l.name === rec.level), nx = L[i + 1];
      const cur = L[i]?.xp ?? 0, frac = nx ? Math.max(0, Math.min(1, ((rec.xp || 0) - cur) / (nx.xp - cur))) : 1;
      fam.push(`\u2605 Experience: <b>${esc(rec.level)}</b> \u00b7 ${rec.xp || 0} XP${nx ? ` (next: ${esc(nx.name)} at ${nx.xp})` : ' (top rank)'}<canvas class="xpbar" width="92" height="9" data-f="${frac}"></canvas>`);
    }
    { // 28. 12.: tankista vidí na kartě svůj tank, spolubojovníky z osádky (odkazy na jejich karty) a zabití z tanku
      const t = (roster.tanks?.tanks || []).find((x) => (x.crew || []).some((c) => c?.h === s.handle));
      if (t && s.status !== 4) {
        const me = t.crew.find((c) => c?.h === s.handle);
        const mates = t.crew.filter((c) => c?.h && c.h !== s.handle).map((c) => { const m = byHandle.get(c.h); return m ? `${SEAT[c.pos] || c.pos}: <a href="?s=${esc(c.h)}" data-h="${esc(c.h)}">${esc(m.name || '@' + c.h)}</a>` : ''; }).filter(Boolean);
        fam.push(`<span class="medal">${SEAT[me.pos] || me.pos} of ${esc(t.name)}</span> ${esc(tankLine(t))}${mates.length ? `<br><span class="muted">Crew</span> ${mates.join(' \u00b7 ')}` : ''}`);
      }
    }
    if (rec.tankKills > 0) fam.push(`\u2316 Tank kills: <b>${rec.tankKills}</b> (enemy soldiers killed from inside a tank, same count as the ARMOUR board)`);
    if (rec.kills > 0) fam.push(`\u2316 Kills: <b>${rec.kills}</b> (enemy soldiers shot in this life, same count as the KILLS board)`);
    if (rec.shots) fam.push(`Shots fired: <b>${rec.shots[0]}</b> \u00b7 on target: <b>${rec.shots[1]}</b> (counted from ${dayLabel(Math.max(rec.shots[2], rec.enlisted))})`);
    for (const m of s.medals || []) {
      if (m.startsWith('hero:')) {
        const v = (roster.victories || []).find((x) => x.id === m.slice(5));
        fam.unshift(`<span class="medal">🏅 Medal of Valor</span> decided the battle for ${esc(v?.name ?? 'the ridge')}${v ? `, ${dayLabel(v.day)}` : ''}`);
        continue;
      }
      if (!m.startsWith('obj:')) continue;
      const v = (roster.victories || []).find((x) => x.id === m.slice(4));
      fam.unshift(`<span class="medal">🎖 ${esc(v?.name ?? 'Battle')}</span> fought on the winning side${v ? `, ${dayLabel(v.day)}` : ''}`);
    }
    for (const title of rec.titles || []) fam.unshift(`<span class="title">★ ${esc(title)}</span>`);
    // Trench Dog (nejvyšší úroveň podpory): pes rodu s obrázkem plemene
    if (rec.dog) {
      const br = theme.dog?.breeds?.find((b) => b.id === rec.dog.breed);
      fam.unshift(`<span class="dog-line"><img src="${BASE}/assets/props/dog_${esc(rec.dog.breed)}_sit.png" alt="" width="64" height="64"><span><span class="medal">🐕 ${esc(rec.dog.name)}</span> ${esc(br?.name || 'dog')}, trench dog of the House of ${esc(rec.family)}</span></span>`);
    }
    // rodová puška (engine/weapon.js, jen když je zapnutá a rod ji má): sprite + zářezy kills
    if (theme.weapon?.enabled && rec.weapon) {
      fam.unshift(`<span class="dog-line weapon-line"><canvas class="weapon-cv" width="246" height="42"></canvas><span><span class="medal">Family rifle</span> handed down in the House of ${esc(rec.family)}. ${rec.weapon.kills ? `<b>${rec.weapon.kills}</b> ${rec.weapon.kills === 1 ? 'mark' : 'marks'} on the stock.` : 'No marks on the stock yet.'}</span></span>`);
    }
    $('card-scars').innerHTML = scarsHtml(rec.marks, { esc, dayLabel, nameOf: (h) => byHandle.get(h)?.name, has: (h) => byHandle.has(h), nemesis: rec.nemesis, revenges: rec.revenges, first: rec.struck?.length ? s.name.split(' ')[0] : '' })
      + struckHtml(rec.struck, { esc, dayLabel, has: (h) => byHandle.has(h), first: s.name.split(' ')[0], side: 1 - s.faction, sideName: theme.factions[1 - s.faction].name.replace(/^The /, ''), color: theme.factions[1 - s.faction].color }); // 31. 12.: koho zasáhl
    for (const a of $('card-scars').querySelectorAll('a[data-h]')) a.onclick = (e) => { e.preventDefault(); const sd = byHandle.get(a.dataset.h); if (sd) openSoldier(sd); };
    $('card-family').innerHTML = fam.join('<br>');
    for (const a of $('card-family').querySelectorAll('a[data-h]')) a.onclick = (e) => { e.preventDefault(); const sd = byHandle.get(a.dataset.h); if (sd) openSoldier(sd); };
    for (const c of $('card-family').querySelectorAll('canvas.xpbar')) drawXpBar(c, Number(c.dataset.f));
    for (const c of $('card-family').querySelectorAll('canvas.weapon-cv')) if (rec.weapon) drawWeapon(c, s.faction, rec.weapon.variant, rec.weapon.kills).catch(() => {});
    $('card-kit').innerHTML = cardRows(theme, rec, s.handle, s.faction); // medaile podpory a kartičky (web/src/keepsakes.js)
    wireKeepsakes($('card-kit'), theme, { ...rec, faction: s.faction }, toast);
    // zápisy téhož dne (starší záznamy z úvodu, smrt a příchod nástupce) se ukážou pod jedním nadpisem dne
    const li = (list) => {
      const days = [];
      for (const [d, t] of list) {
        const g = days.at(-1);
        if (g && g.d === d) g.t.push(t);
        else days.push({ d, t: [t] });
      }
      return days.reverse().map(({ d, t }) => `<li><span class="d">${dayLabel(d)}</span>${t.map((x) => esc(x)).join('<br>')}</li>`).join('');
    };
    // karta ukáže poslední 3 zápisy; „Show more“ odkryje dalších (už načtených) a nakonec starší (stáhnou se až teď)
    const FIRST = 3;
    const wireOlder = () => {
      if (!rec.older) return;
      $('card-older').onclick = async (e) => {
        e.target.disabled = true;
        const old = await loadOlder(s.handle);
        if ($('card-name').dataset.handle !== s.handle) return; // mezitím jiná karta
        e.target.closest('li').outerHTML = li(old);
      };
    };
    const hidden = Math.max(0, rec.record.length - FIRST);
    if (hidden || rec.older) {
      $('card-record').innerHTML = li(rec.record.slice(-FIRST)) + `<li class="older"><button type="button" id="card-more">Show ${hidden + (rec.older || 0)} more entries</button></li>`;
      $('card-more').onclick = () => {
        if ($('card-name').dataset.handle !== s.handle) return;
        $('card-record').innerHTML = li(rec.record) + (rec.older ? `<li class="older"><button type="button" id="card-older">Show ${rec.older} older entries</button></li>` : '');
        wireOlder();
      };
    } else {
      $('card-record').innerHTML = li(rec.record);
    }
  }

  // Lišta zkušeností (9. 12., varianta A schválená uživatelem): kovový rám s nýty, zlatá výplň po dílcích 10 %, 92×9 herních px.
  function drawXpBar(c, f) {
    const g = c.getContext('2d'), w = 92, h = 9, R = (x, y, ww, hh, col) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); };
    g.clearRect(0, 0, w, h);
    R(0, 0, w, h, '#0e0d0c'); R(1, 1, w - 2, h - 2, '#666d70'); R(1, 1, w - 2, 1, '#a8aeb0'); R(1, h - 2, w - 2, 1, '#404446');
    R(3, 2, w - 6, h - 4, '#0e0d0c'); R(4, 3, w - 8, h - 6, '#2b2722');
    const fx = Math.round((w - 8) * f);
    if (fx > 0) { R(4, 3, fx, h - 6, '#e0a040'); R(4, 3, fx, 1, '#face78'); R(4, h - 4, fx, 1, '#a86a28'); }
    for (let x = 14; x < w - 5; x += 10) R(x, 3, 1, h - 6, '#0e0d0c');
    R(1, 4, 1, 1, '#a8aeb0'); R(w - 2, 4, 1, 1, '#a8aeb0');
  }

  // Záložky karty (9. 12.): Soldier | Orders; Orders jen pro přihlášeného majitele živého vojáka.
  let cardTab = 'soldier';
  function closePals() { $('card-pals-box').hidden = true; $('card-pals-box').innerHTML = ''; $('card-pals').classList.remove('on'); setCardTab(cardTab); }
  function setCardTab(t) {
    cardTab = t;
    const pals = !$('card-pals-box').hidden; // Pals je samostatný pohled: když je otevřený, ostatní části karty se schovají (24. 12.: nestackovat pod sebe)
    $('card-main').hidden = pals || t !== 'soldier';
    $('card-orders').hidden = pals || t !== 'orders';
    for (const b of $('card-tabs').querySelectorAll('button')) b.classList.toggle('on', b.dataset.tab === t);
  }
  // Orders = všechno, co majitel se svým vojákem dělá (9. 12., uživatel): rozkaz, dopis, House, Share, převelení, přesun.
  // Cizí voják: tlačítka zůstávají pod kartou.
  const actionsEl = document.querySelector('#card .actions');
  function placeActions(inOrders) {
    const els = [actionsEl, $('card-transfer-box'), $('card-account')];
    if (inOrders) $('card-orders').append(...els);
    else $('card-main').after(...els);
  }
  $('card-tabs').onclick = (e) => { const t = e.target.closest('button')?.dataset.tab; if (!t) return; $('card-pals-box').hidden = true; $('card-pals-box').innerHTML = ''; $('card-pals').classList.remove('on'); setCardTab(t); };
  const STANCES = [
    ['AIM', 'aim', 'Aim', 'Fires more and hits more often. Riflemen, machine gunners and snipers gain the most.'],
    ['DIGIN', 'digin', 'Dig in', 'Stays low behind the sandbags. Much harder to hit.'],
    ['HELP', 'help', 'Help', 'Carries the wounded to the aid post. Medics treat even more.'],
    ['MEND', 'mend', 'Mend', 'Fixes the barbed wire in his sector. Sappers fix even more. Signallers fix the phone line to the guns instead and protect more men around them.'],
    ['DRILL', 'drill', 'Drill', 'Trains between shifts. +2 XP every day.'],
  ];
  function renderStances(s, rec, owner) {
    const box = $('card-stances');
    // čerstvě odeslaný rozkaz (do 15 min, smyčka ho ještě nemusela zapsat) má přednost před stavem ze shardu
    let cur = rec?.stance ? rec.stance.toUpperCase() : 'NONE';
    try { const [v, t] = (localStorage.getItem(`stance:${s.handle}`) || '').split('|'); if (v && Date.now() - Number(t) < 15 * 60000) cur = v; } catch { /* bez úložiště */ }
    const info = () => {
      const st = STANCES.find((x) => x[0] === cur);
      $('card-stance-info').innerHTML = st ? `<b>${st[2]}.</b> ${st[3]}` : 'No standing order. Pick one: it works every night until you change it.';
    };
    const draw = () => {
      box.innerHTML = STANCES.map(([id, ic, label]) => `<button type="button" data-st="${id}" class="${cur === id ? 'on' : ''}" title="${label}"><img src="${BASE}/assets/ui/stance_${ic}.png" alt="" width="32" height="32"><span>${label}</span></button>`).join('');
      info();
    };
    draw();
    box.onclick = async (e) => {
      const b = e.target.closest('button[data-st]');
      if (!b) return;
      const want = b.dataset.st === cur ? 'NONE' : b.dataset.st; // druhé kliknutí rozkaz zruší
      const prev = cur;
      cur = want; draw();
      const o = owner || await signInAsOwner(s, toast).catch(() => null);
      const ok = o && await sendStance(o, want).catch(() => false);
      if (!ok) { cur = prev; draw(); toast('The order could not be sent. Try again.'); return; }
      try { localStorage.setItem(`stance:${s.handle}`, `${want}|${Date.now()}`); } catch { /* bez úložiště */ }
      toast(want === 'NONE' ? 'Order cleared. Your soldier goes back to normal duty.' : `Order received: ${STANCES.find((x) => x[0] === want)[2]}. It reaches your soldier within about 10 minutes and stays until you change it.`);
    };
  }

  // Řádek účtu pod kartou + co smí přihlášený dělat. Převelení jen když s jistotou víme, že voják je můj.
  async function renderAccount(s) {
    const a = await myAccount();
    if ($('card-name').dataset.handle !== s.handle) return; // mezitím otevřená jiná karta
    const h = a?.handle;
    if (h) house.setMe(h); // přihlášený hráč: jeho rod (pamětní listina „My house“, žebříčky „You“)
    $('card-transfer').hidden = !(s.claimed && s.archetype?.id !== 'officer' && !s.archetype?.special && h && h === s.handle); // 16. 12.: pilot a tankista se převelet nedají (engine requestTransfer), tlačítko by tiše selhalo
    $('card-move').hidden = !(s.claimed && s.status !== 4 && h && h === s.handle);
    const pm = palsMode(theme.pals?.enabled); setPalsLive(pm === 'live'); // 21. 12.: družstva: náhled ?palsui=1, ostře jen s theme.pals.enabled a jen majitel
    $('card-pals').hidden = !(pm !== 'off' && s.status !== 4 && (pm !== 'live' || (s.claimed && h && h === s.handle)));
    $('card-pals').innerHTML = 'Pals' + (!s.pals && (roster.pals || []).some((z) => z.faction === s.faction && (z.invites || []).includes(s.handle)) ? '<span class="pals-dot" title="You have an invitation"></span>' : ''); // tečka: čeká pozvánka do družstva
    $('card-tank').hidden = !(roster.tankWishOn && s.claimed && s.status !== 4 && h && h === s.handle && !['officer', 'pilot', 'tanker'].includes(s.archetype?.id)); // 16. 12.: čekárna tankistů (jen žádost, voják zůstává ve své roli) // status je číslo (4 = padl): dřív porovnání s textem tlačítko skrylo vždy
    // dopis domů: jen majitel, jednou za den (denně znovu; kdo ho neodešle, buff nemá)
    const L = $('card-letter'), mine = !!(h && h === s.handle && s.status !== 4); // status je číslo: 0 na linii, 1 raněn, 2 nezvěstný, 3 zajat, 4 padl
    L.hidden = !mine;
    // záložka Orders (9. 12.): jen majitel, jen živý voják mimo piloty, jen když jsou nasazená pravidla (roster.stances)
    const ordersOk = mine && roster.stances && s.archetype?.id !== 'pilot' && s.archetype?.id !== 'tanker'; // tankista je v tanku (postoje se ho netýkají, engine/stance.js)
    $('card-tabs').hidden = !ordersOk;
    if (ordersOk) {
      $('card-orders-letter').appendChild(L); // dopis je denní rozkaz: patří do záložky Orders
      placeActions(true);
      loadRecord(s.handle).then((rec) => { if ($('card-name').dataset.handle === s.handle) renderStances(s, rec, null); }).catch(() => {});
    } else {
      placeActions(false);
      if (L.parentElement !== $('card-signups').parentElement) $('card-signups').before(L);
    }
    if (mine) {
      // jeden dopis na noc: odeslaný dnes (den vydání) platí v příštím tahu; další jde poslat po ranním vydání ve 13:00 UTC
      let sent = a?.letterDay === roster.day;
      try { sent ||= localStorage.getItem(`letter:${s.handle}`) === String(roster.day); } catch { /* bez úložiště */ }
      const nextIn = () => {
        const now = new Date(), t = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 13, 0));
        if (t <= now) t.setUTCDate(t.getUTCDate() + 1);
        const m = Math.max(1, Math.round((t - now) / 60000));
        return m >= 60 ? `${Math.floor(m / 60)} h ${m % 60} min` : `${m} min`;
      };
      const show = () => {
        L.disabled = false; // i po odeslání jde kliknout: řekne, kdy půjde poslat další
        L.classList.toggle('sent', sent);
        L.textContent = sent ? `\u2709 Letter sent · next in ${nextIn()}` : '\u2709 Send a letter (15% safer tonight)';
      };
      show();
      L.onclick = async () => {
        if (sent) {
          toast(`You already sent a letter today. It reaches your soldier tonight. You can send the next one after the morning edition at 13:00 UTC, in ${nextIn()}.`);
          show();
          return;
        }
        L.disabled = true;
        L.textContent = '\u2709 Sending\u2026';
        const owner = await signInAsOwner(s, toast).catch(() => null);
        if (!owner) { show(); return; }
        const ok = await sendLetter(owner, roster.day).catch(() => false);
        if (!ok) { toast('The letter could not be sent. Try again.'); show(); return; }
        try { localStorage.setItem(`letter:${s.handle}`, String(roster.day)); } catch { /* bez úložiště */ }
        sent = true;
        show();
        toast(`Letter sent. Your soldier is 15% less likely to be hurt tonight. Next letter after the 13:00 UTC edition, in ${nextIn()}.`);
      };
    }
    // přihláška tlačítkem (4. 12.): RAID / WIRE / MASK, jen dokud je výzva otevřená; majitel kliknutím zapíše přihlášku, smyčka ji do ~5 minut přijme
    const SU = $('card-signups'), open = Object.entries(roster.signups || {});
    SU.hidden = !(mine && open.length);
    SU.innerHTML = '';
    if (mine && open.length) {
      const LBL = { RAID: ['\u{1F5E1} Sign up for tonight\u2019s raid', 'raid'], WIRE: ['\u26d3 Join tonight\u2019s wiring party', 'wiring party'], MASK: ['\u{1F637} Put on your gas mask', 'gas mask'], PILOT: ['\u2708 Apply to be your side\u2019s pilot', 'pilot draw'] };
      if (s.archetype?.id === 'tanker') LBL.RAID = ['\u{1F5E1} Take your tank on tonight\u2019s raid', 'raid'];
      for (const [kind, day] of open) {
        if (s.archetype?.id === 'tanker' && (kind !== 'RAID' || s.tank?.pos !== 'commander')) continue; // tankista nejde na drát ani pěšky; tank vede jen velitel
        const key = `signup:${kind}:${day}:${s.handle}`;
        let done = false;
        try { done = localStorage.getItem(key) === '1'; } catch { /* bez úložiště */ }
        if ((roster.signed?.[kind] || []).includes(s.handle)) done = true; // stav ze serveru (jiné zařízení, komentář)
        const hurt = kind === 'RAID' && s.status !== 0; // ostatní kontroly (těžce raněný na drát) udělá smyčka stejně jako u komentáře
        const b = document.createElement('button');
        b.className = 'primary';
        const label = () => { b.textContent = done ? `\u2713 You\u2019re on the list (${LBL[kind][1]}). The front confirms in a few minutes.` : LBL[kind][0]; };
        label();
        b.onclick = async () => {
          if (done) { toast('Your name is on the list. The front confirms it within a few minutes. You can check the Trench Gazette at 13:00 UTC.'); return; }
          if (hurt) { toast(s.status === 1 ? 'Wounded soldiers stay with the medics. Get well first, soldier.' : 'Only soldiers on the line can go on a raid.'); return; }
          b.disabled = true; b.textContent = 'Sending\u2026';
          const owner = await signInAsOwner(s, toast).catch(() => null);
          if (!owner) { b.disabled = false; label(); return; }
          const ok = await sendSignup(owner, kind, day).catch(() => false);
          b.disabled = false;
          if (!ok) { toast('That could not be sent. Try again.'); label(); return; }
          done = true;
          try { localStorage.setItem(key, '1'); } catch { /* bez úložiště */ }
          label();
          toast('Signed up. Your name reaches the sergeant within a few minutes. Results in the Trench Gazette at 13:00 UTC.');
        };
        SU.appendChild(b);
        loadRecord(s.handle).then((rec) => { // 22. 12.: smyčka přihlášku odmítla → karta to řekne, netvrdí dál, že je na seznamu
          if (rec?.signupRes?.k !== `${kind}:${day}` || (roster.signed?.[kind] || []).includes(s.handle)) return;
          done = false; label(); try { localStorage.removeItem(key); } catch { /* bez úložiště */ }
          const p = document.createElement('p'); p.className = 'muted';
          p.textContent = `Your sign-up was refused. ${{ wounded: 'Wounded soldiers stay with the medics.', captured: 'Your soldier is a prisoner.', pilot: 'Pilots and tank crews do not go.', tankTaken: 'Another tank of your side is already going tonight.', tankCrew: 'Only the commander can take the tank on a raid.', tankDown: 'Your tank is not ready to roll tonight.', defendSide: 'The other side attacks tonight.' }[rec.signupRes.r] || 'This call is not for your side.'}`;
          b.after(p);
        }).catch(() => {});
      }
    }
    // kdo už vojáka má (nebo na něj čeká), nemá u cizích karet nabízené převzetí
    $('card-claim').hidden = s.claimed || !!h || !!(a?.pending && a.pending !== s.handle);
    const box = $('card-account');
    if (!a) {
      // nepřihlášen: u převzatého vojáka nabídnout přihlášení majiteli
      box.hidden = !s.claimed;
      if (!s.claimed) return;
      box.innerHTML = 'Your soldier? <a href="#" id="card-signin">Sign in</a> to manage it.';
      $('card-signin').onpointerdown = warmAuth; // stáhnout Firebase už při stisku, ať prohlížeč nezablokuje okno přihlášení
      $('card-signin').onclick = async (e) => {
        e.preventDefault();
        if (await signInHere(s, toast).catch(() => false)) renderAccount(s);
      };
      return;
    }
    const who = h ? `your soldier: <a href="?s=${encodeURIComponent(h)}">@${esc(h)}</a>`
      : a.pending ? `claim of <a href="?s=${encodeURIComponent(a.pending)}">@${esc(a.pending)}</a> waiting for your Instagram comment`
      : 'no soldier claimed yet';
    box.innerHTML = `Signed in as ${esc(a.email)} · ${who} · <a href="#" id="card-signout">Sign out</a>`;
    box.hidden = false;
    $('card-signout').onclick = async (e) => {
      e.preventDefault();
      await signOutHere().catch(() => {});
      toast('Signed out');
      renderAccount(s);
    };
  }

  // výběr nového povolání (zápis do Firestore, smyčka ho provede do pár minut)
  async function openTransfer(s, rec) {
    const box = $('card-transfer-box');
    if (!box.hidden) { box.hidden = true; return; }
    // výběr ukázat jen majiteli vojáka (přihlášení + kontrola převzetí)
    const owner = await signInAsOwner(s, toast).catch(() => null);
    if (!owner || $('card-name').dataset.handle !== s.handle) return; // mezitím otevřená jiná karta
    const wait = rec.nextTransfer != null && rec.nextTransfer > roster.day ? rec.nextTransfer - roster.day : 0;
    const days = (n) => `${n} day${n > 1 ? 's' : ''}`;
    const roleList = theme.archetypes.filter((a) => a.id !== 'officer' && !a.special);
    const cur = roleList.find((a) => a.id === s.archetype?.id);
    const when = (n) => (s.status !== 0 ? 'when your soldier is back on the line' : n ? `in ${days(n)}` : 'within minutes'); // raněný se převelí až po návratu
    const asked = rec.pendingRole && roleList.find((a) => a.id === rec.pendingRole);
    const pick = () => {
      box.innerHTML = '<h3>Request a transfer</h3>' +
        `<p class="muted">Now serving as <b>${esc(cur?.name || 'rifleman')}</b>. ` +
        (wait ? `Your last transfer was recent, so a new one goes through ${when(wait)}.`
              : `Choose a new role. You will confirm it before anything is sent. After a transfer you cannot change again for 3 days.`) + '</p>' +
        (asked ? `<p><b>Waiting:</b> your transfer to ${esc(asked.name)} goes through ${when(wait)}. Picking another role replaces it.</p>` : '') +
        roleList.map((a) =>
          `<button class="role${a.id === s.archetype?.id ? ' on' : ''}" data-role="${a.id}"><b>${esc(a.name)}</b><span>${esc(a.desc || '')}</span></button>`).join('');
    };
    pick();
    box.hidden = false;
    box.onclick = async (ev) => {
      const c = ev.target.closest('button[data-act]');
      if (c && c.dataset.act === 'back') { pick(); return; }
      if (c && c.dataset.act === 'go') {
        const role = c.dataset.role, nm = esc(c.dataset.name);
        box.querySelectorAll('button').forEach((x) => (x.disabled = true));
        const ok = await sendTransfer(owner, role).catch(() => { toast('Orders could not be sent. Try again.'); return false; });
        if (!ok) { box.querySelectorAll('button').forEach((x) => (x.disabled = false)); return; }
        box.innerHTML = `<p><b>Orders sent.</b> ${esc(s.name)} moves to <b>${nm}</b> ${when(wait)}. Your role does not change until the transfer shows in your diary. After it, you cannot change again for 3 days.</p>`;
        toast('Transfer requested');
        return;
      }
      const b = ev.target.closest('button[data-role]');
      if (!b || b.classList.contains('on')) return;
      const nm = b.querySelector('b').textContent;
      box.innerHTML = `<h3>Confirm transfer</h3><p>Move <b>${esc(s.name)}</b> from <b>${esc(cur?.name || 'rifleman')}</b> to <b>${esc(nm)}</b>?</p>` +
        `<p class="muted">It happens ${when(wait)}. After that you cannot change role again for 3 days, so choose carefully.</p>` +
        `<button class="role" data-act="go" data-role="${esc(b.dataset.role)}" data-name="${esc(nm)}"><b>Yes, transfer me to ${esc(nm)}</b></button>` +
        `<button class="role" data-act="back"><b>No, go back</b></button>`;
    };
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // čekárna tankistů (16. 12.): žádost zůstává, dokud se neuvolní místo v tanku (padlý tankista) a los ji nevybere; web vysvětlí vše hned, do deníku nic
  const tankLocal = (s) => { try { return localStorage.getItem(`tank:${s.handle}`); } catch { return null; } };
  const tankWished = (s, rec) => { const [on, , at] = (tankLocal(s) || '').split(':'); return at && Date.now() - Number(at) < 15 * 60e3 ? on === 'ON' : rec?.tankWish != null; }; // 22. 12.: místní volba platí jen 15 min, pak rozhoduje skutečný stav z fronty
  async function openTankWish(s, rec) {
    const box = $('card-transfer-box');
    const on = tankWished(s, rec);
    const owner = await signInAsOwner(s, toast).catch(() => null);
    if (!owner || $('card-name').dataset.handle !== s.handle) return;
    box.innerHTML = on
      ? `<h3>You are on the tank list</h3><p class="muted">${rec?.tankWish != null ? `Since Day ${dayNo(rec.tankWish)}. ` : ''}You keep your post and role. When a tank crewman on your side falls, the staff draws his replacement from this list at the morning edition. If you fall first, the next soldier of your family keeps the request.</p><button id="tank-go" class="primary">Cancel my tank request</button>`
      : '<h3>Request a tank seat</h3><p class="muted">Your name goes on your side\u2019s tank list. You keep your post and your role for now. A seat opens only when a tank crewman falls. Then the staff draws a new crewman from the list at the morning edition. If you are drawn, you leave the trench for the tank and stay in the crew: tank crews are never transferred back. If you fall first, the next soldier of your family keeps the request.</p><button id="tank-go" class="primary">Put me on the tank list</button>';
    box.hidden = false;
    $('tank-go').onclick = async () => {
      $('tank-go').disabled = true;
      const ok = await sendTankWish(owner, !on, roster.day).catch(() => false);
      if (!ok) { $('tank-go').disabled = false; toast('Orders could not be sent. Try again.'); return; }
      try { localStorage.setItem(`tank:${s.handle}`, `${on ? 'OFF' : 'ON'}:${roster.day}:${Date.now()}`); } catch { /* bez úložiště */ }
      $('card-tank').textContent = on ? 'Request a tank seat' : '\u2715 Cancel tank request';
      box.innerHTML = on ? '<p><b>Request canceled.</b> You stay where you are. The front reads orders every 5 minutes.</p>'
        : '<p><b>Request received.</b> The front reads orders every 5 minutes. Your role does not change now. Nothing goes in your diary unless you are picked for a tank.</p>';
      toast(on ? 'Taken off the tank list' : 'On the tank list');
    };
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // změna místa u kamaráda (7. 12.): majitel napíše handle kamaráda ze stejné strany; smyčka ho do ~5 minut přesune na nejbližší volné místo vedle něj (jednou za 3 dny)
  const MOVE_WHY = { hurt: 'Your soldier was not on the line.', notfound: 'No soldier with that name.', self: 'That is your own soldier.', side: 'That soldier serves in the other army.', nofriend: 'Your friend has no post on the line right now.', cooldown: 'One move every 3 days.', full: 'There is no free place beside your friend.', late: 'The order came too late.' };
  async function openMove(s, rec) {
    const box = $('card-transfer-box');
    const say = (m) => { box.innerHTML = `<p>${m}</p>`; box.hidden = false; box.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); };
    if (s.status !== 0) return say(s.status === 1 ? 'Wounded soldiers stay with the medics. Ask again when you are back on the line.' : 'Only a soldier on the line can be moved.');
    if (rec?.nextMove != null && rec.nextMove > roster.day) return say(`You moved recently. The sergeant allows one move every 3 days. You can ask again on Day ${dayNo(rec.nextMove)}.`);
    let sent = null, why = ''; try { sent = JSON.parse(localStorage.getItem(`move:${s.handle}`)); } catch { /* bez úložiště */ }
    if (sent?.n) { // 22. 12.: výsledek poslední žádosti (dřív karta po odmítnutí dva dny tvrdila, že rozkaz čeká)
      const res = (await freshRecord(s.handle).catch(() => rec))?.moveRes;
      if (res?.n === sent.n) { if (res.ok) return say('Done. The sergeant moved you. Reload the page to see your new post.'); why = `Your last order was refused. ${MOVE_WHY[res.reason] || 'It was not possible.'}`; }
      else if (Date.now() - sent.n > 20 * 60e3) why = 'The front has not answered your last order. You can send it again.';
    }
    if (sent?.n && !why) return say('Your orders are already with the sergeant. The front reads orders every 5 minutes, then the map updates. Check your diary in a few minutes.');
    const owner = await signInAsOwner(s, toast).catch(() => null);
    if (!owner || $('card-name').dataset.handle !== s.handle) return;
    box.innerHTML = '<h3>Move next to a friend</h3><p class="muted">Start typing your friend\u2019s Instagram name and pick them from the list. They must serve on your side and still be alive. Your sergeant finds the nearest free place beside them. One move per 3 days. Your role and rank stay.</p>' + (why ? `<p><b>${why}</b></p>` : '') +
      '<div class="friend-pick"><input id="move-friend" type="text" maxlength="31" placeholder="@friend\u2019s name" autocomplete="off" autocapitalize="off" spellcheck="false"><ul id="move-suggest" hidden></ul></div><p id="move-msg" class="muted"></p><button id="move-go" class="primary" disabled>Send orders</button>';
    box.hidden = false;
    const inp = $('move-friend'), ul = $('move-suggest'), msg = $('move-msg'), go = $('move-go');
    let picked = null;
    const same = (x) => x.faction === s.faction && x.handle && x.slot && x.handle !== s.handle && x.status !== 4;
    const pick = (x) => { picked = x; inp.value = `@${x.handle}`; ul.hidden = true; go.disabled = false; msg.textContent = `${x.name} \u00b7 ${x.sector || 'on the line'}`; };
    inp.addEventListener('input', () => {
      picked = null; go.disabled = true;
      const q = inp.value.trim().toLowerCase().replace(/^@/, '');
      ul.innerHTML = ''; msg.textContent = '';
      if (q.length < 2) { ul.hidden = true; return; }
      const hits = [];
      for (const x of soldiers) if (hits.length < 8 && same(x) && x.handle.toLowerCase().startsWith(q)) hits.push(x);
      for (const x of soldiers) if (hits.length < 8 && same(x) && !x.handle.toLowerCase().startsWith(q) && x.handle.toLowerCase().includes(q)) hits.push(x);
      for (const x of hits) { const li = document.createElement('li'); li.innerHTML = `<span>@${esc(x.handle)}</span><span class="muted">${esc(x.name)}</span>`; li.onpointerdown = (e) => { e.preventDefault(); pick(x); }; ul.appendChild(li); }
      if (!hits.length) {
        const other = soldiers.find((x) => x.handle?.toLowerCase() === q);
        msg.textContent = !other ? 'No soldier with that name on your side. Check the spelling and pick from the list.'
          : other.handle === s.handle ? 'That is you, soldier.'
          : other.faction !== s.faction ? 'That soldier serves in the other army. Pick someone from your own side.'
          : 'That soldier has fallen. Pick someone who is alive.';
      }
      ul.hidden = !hits.length;
    });
    go.onclick = async () => {
      if (!picked) { msg.textContent = 'Pick your friend from the list first.'; return; }
      go.disabled = true;
      const ok = await sendMove(owner, picked.handle.toLowerCase(), roster.day).catch(() => false);
      if (ok) { try { localStorage.setItem(`move:${s.handle}`, JSON.stringify({ n: ok })); } catch { /* bez úložiště */ } box.innerHTML = `<p><b>Orders received. Nothing moves yet.</b> The front reads orders every 5 minutes and the map updates a few minutes after that, so allow up to 10 minutes. When it is done, your diary on this card says you moved beside ${esc(picked.name)}. Close and reopen your card in about 10 minutes.</p>`; toast('Orders received. Allow up to 10 minutes.'); }
      else { go.disabled = false; toast('Orders could not be sent. Try again.'); }
    };
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // portrét na kartě; patron má kolem něj rámeček podle úrovně a délky podpory (16. 12., web/src/patron-frame.js)
  function drawPortrait(s, frame = null) {
    const cv = $('card-portrait');
    const dev = new URLSearchParams(location.search).get('frame'); // náhled: ?frame=field:3 / mess:4
    if (dev && import.meta.env.DEV) { const [k, t] = dev.split(':'); frame = { k, t: Number(t) || 1 }; }
    const fr = frame && frame.t >= 1 ? frame : null;
    const S = fr ? 32 + 2 * FRAME_M : 32, o = fr ? FRAME_M : 0;
    if (cv.width !== S) { cv.width = S; cv.height = S; }
    cv.classList.toggle('framed', !!fr);
    cv.title = fr ? `Patron of the front: ${FRAME_MONTHS[Math.min(4, fr.t) - 1]}+ month${fr.t > 1 ? 's' : ''} of support` : '';
    const c = cv.getContext('2d');
    c.clearRect(0, 0, S, S);
    if (fr) { drawTierFrame(c, fr, S, S); c.fillStyle = '#2b2722'; c.fillRect(o, o, 32, 32); }
    const t = (s.tex ?? tex[theme.factions[s.faction].sprite]).south;
    const src = t.source.resource;
    if (src) c.drawImage(src, o, o);
  }

  async function loadOlder(handle) {
    const k = shardOf(handle, roster.shards);
    if (!oldCache.has(k)) oldCache.set(k, fetch(`/data/records-old/${k}.json`).then((r) => r.json()).catch(() => ({})));
    return (await oldCache.get(k))[handle] || [];
  }

  async function loadRecord(handle) {
    const k = shardOf(handle, roster.shards);
    if (!shardCache.has(k)) shardCache.set(k, fetch(`/data/records/${k}.json`).then((r) => r.json()));
    try {
      const hit = (await shardCache.get(k))[handle];
      if (hit) return hit;
      // dávka ze starší verze dat (po nasazení do minuty): načíst znovu bez mezipaměti
      const fresh = await fetch(`/data/records/${k}.json`, { cache: 'no-cache' }).then((r) => r.json());
      shardCache.set(k, Promise.resolve(fresh));
      return fresh[handle] ?? null;
    } catch {
      return null;
    }
  }

  // výsledek žádosti: dávka karty znovu ze serveru (bez mezipaměti)
  async function freshRecord(handle) {
    const k = shardOf(handle, roster.shards), d = await fetch(`/data/records/${k}.json`, { cache: 'no-cache' }).then((r) => r.json());
    if (d[handle]) shardCache.set(k, Promise.resolve(d));
    return d[handle] ?? null;
  }

  async function share(s) {
    const url = `${location.origin}/?s=${encodeURIComponent(s.handle)}`;
    const text = `I enlisted in ${theme.title}. ${theme.ranks[s.rank]} ${s.name}, holding the line. Find me: ${url}`;
    const rec = await loadRecord(s.handle).catch(() => null);
    try {
      // obrázek pro Instagram story (1080×1920); na mobilu systémová nabídka sdílení, jinak stažení
      const blob = await shareCard({ s, rec, theme, tex: s.tex ?? tex[theme.factions[s.faction].sprite] });
      const file = new File([blob], `mud-and-iron-${s.handle}.png`, { type: 'image/png' });
      if (navigator.canShare?.({ files: [file] })) {
        await navigator.share({ files: [file], title: theme.title, text });
        return;
      }
      // prohlížeč uvnitř Instagramu/Facebooku neumí sdílet soubory → obrázek přes celou obrazovku s návodem
      if (/Instagram|FBAN|FBAV|FB_IAB/i.test(navigator.userAgent) || /iPhone|iPad|Android/i.test(navigator.userAgent)) {
        showShareOverlay(URL.createObjectURL(blob), url);
        return;
      }
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = file.name;
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      copy(url, 'Story image saved. Link copied too.');
    } catch (e) {
      if (e?.name === 'AbortError') return;
      if (navigator.share) navigator.share({ title: theme.title, text, url }).catch(() => {});
      else copy(url, 'Link copied');
    }
  }

  // ui2 (pevný sloupec s kartou na počítači): karta zůstává vidět i pod ostatními panely
  const ui2 = () => document.body.classList.contains('ui2');
  function show(id) {
    for (const el of document.querySelectorAll('.sheet')) el.hidden = el.id !== id && !(ui2() && el.id === 'card');
    document.body.classList.add('card-open');
  }
  // 17. 12.: klepnutí na tank ukáže jeho posádku (místa podle theme.tanks.crew, voják = odkaz na jeho kartu)
  const SEAT = { commander: 'Commander', driver: 'Driver', frontGunner: 'Front gunner', leftGunner: 'Left gunner', rightGunner: 'Right gunner', loader: 'Loader', loader2: 'Loader', mechanic: 'Mechanic' };
  function tankLine(t) { // stav tanku jednou větou: výjezdy, zabití celé osádky, stav pancíře
    const st = t.st === 'wreck' ? 'knocked out, a new tank is on the way' : t.st === 'wait' ? 'waiting in the tank park' : `steel at ${t.hp}%`;
    return [t.trips ? `${t.trips} ${t.trips === 1 ? 'trip' : 'trips'} to the front` : '', t.kills ? `${t.kills} killed by the whole crew` : '', st].filter(Boolean).join(' \u00b7 ');
  }
  function openTank(t) {
    const f = theme.factions[t.f];
    const rows = (t.crew || []).map((c, i) => {
      const pos = c?.pos || (t.kind === 'heavy' ? ['commander', 'driver', 'frontGunner', 'leftGunner', 'rightGunner', 'loader', 'loader2', 'mechanic'] : ['driver', 'commander'])[i];
      const sd = c?.h ? byHandle.get(c.h) : null;
      const who = sd ? `<a href="#" data-h="${esc(sd.handle)}">${esc(sd.name || '@' + sd.handle)}</a> <span class="muted">@${esc(sd.handle)}</span>` : c?.h ? `<span class="muted">@${esc(c.h)}</span>` : c ? '<span class="muted">a soldier without a name</span>' : '<span class="muted">empty seat</span>';
      return `<li><b>${SEAT[pos] || pos}</b> ${who}</li>`;
    }).join('');
    $('tank-body').innerHTML = `<h3 style="margin:0 0 4px">${esc(t.name)}</h3><div class="muted" style="margin-bottom:8px">${esc(f.name)} · ${esc(tankLine(t))}</div><ul class="tank-crew" style="list-style:none;padding:0;margin:0;display:grid;gap:6px">${rows}</ul><p class="muted" style="margin-top:10px">Tank seats open when a crewman falls. Ask for one on your soldier card.</p>`;
    for (const a of $('tank-body').querySelectorAll('a[data-h]')) a.onclick = (e) => { e.preventDefault(); const sd = byHandle.get(a.dataset.h); if (sd) openSoldier(sd); };
    show('tankcard');
  }

  function closeAll() {
    for (const el of document.querySelectorAll('.sheet')) el.hidden = !(ui2() && el.id === 'card');
    document.body.classList.remove('card-open');
  }
  function copy(text, msg) {
    navigator.clipboard?.writeText(text).then(() => toast(msg), () => toast(text));
  }
  let tt;
  function toast(msg, ms = 2600) {
    const el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(tt);
    tt = setTimeout(() => (el.hidden = true), ms);
  }

  // rod, oznámení o smrti, pamětní listina, žebříčky (web/src/house.js)
  const house = initHouse({ theme, roster, soldiers, show, loadRecord, loadOlder, toast, openSoldier, esc });
  window.__mudHouse = (h, gen) => house.openHouse(h, gen);
  window.__mudGraves = initCemeteryMap({ theme, openHouse: (h, gen) => window.__mudHouse(h, gen), esc, toast, getSoldier: (h) => soldiers.find((x) => x.handle === h) });
  input.addEventListener('focus', () => window.__mudGraves?.ensure());
  if (window.__mudGraves) { $('cem-btn').hidden = false; $('cem-btn').onclick = () => { closeAll(); window.__mudGraves.open(); }; }
  $('boards-btn').onclick = () => house.openBoards();
  {
    const q = new URLSearchParams(location.search);
    const h = q.get('s')?.toLowerCase().replace(/^@/, '');
    if (h && (q.has('fell') || q.has('house'))) house.setMe(h); // odkaz od bota / sdílený rod: tohle je „můj“ rod
    // až po načtení mapy (jinak by je překryl nápis „Digging trenches…“)
    const ready = (fn, t = 0) => (!$('loading')?.classList.contains('done') && t < 120 ? setTimeout(() => ready(fn, t + 1), 250) : setTimeout(fn, 400));
    if (h && q.has('house')) ready(() => house.openHouse(h));
    else if (h) ready(() => house.checkDeath(h, q.has('fell')));
    if (q.has('cemetery')) ready(() => house.openCemetery(Number(q.get('cemetery')) === 1 ? 1 : 0, h || null)); // odkaz na hřbitov strany (?cemetery=0|1[&s=handle])
  }

  return { openSoldier, openTank, closeAll, toast, house };
}

function showShareOverlay(src, url) {
  document.getElementById('share-overlay')?.remove();
  const o = document.createElement('div');
  o.id = 'share-overlay';
  o.innerHTML = `<button class="close" aria-label="Close">×</button>
    <img src="${src}" alt="Your Mud & Iron soldier card">
    <p><b>Press and hold the image → Save to Photos</b>, then post it to your Instagram Story and tag @mudandiron.</p>
    <p class="muted">Tip: open this page in Safari or Chrome (••• → Open in browser) to share it to your Story in one tap.</p>`;
  o.querySelector('.close').onclick = () => { o.remove(); URL.revokeObjectURL(src); };
  document.body.appendChild(o);
  navigator.clipboard?.writeText(url).catch(() => {});
}

function esc(s) {
  return String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
