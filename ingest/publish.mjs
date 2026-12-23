// Publikování na Instagram (Content Publishing API, systémový token): fronta příspěvků v marketing/queue.json.
// Soubory leží v marketing/promo/ a po pushi je workflow media.yml vystaví na GitHub Pages (zdarma, mimo Firebase Hosting):
// https://morgenster95.github.io/fronta/<soubor>. Odtud si je Instagram stáhne.
//
// Použití: node ingest/publish.mjs <id> [<id> …]   zveřejní dané položky hned
//          node ingest/publish.mjs --due           zveřejní položky, jejichž publishAt už nastal (pro smyčku),
//                                                  a položky s `trigger`, jejichž událost ve hře nastala (ingest/triggers.mjs)
// Když soubor ještě není na GitHub Pages (workflow media ještě neproběhl), položka počká a zkusí se v dalším kole.
// Proměnné: IG_ACCESS_TOKEN, IG_USER_ID, MEDIA_URL (výchozí https://assets.mudandiron.app = GitHub Pages za Cloudflare, od 19. 11.), DRY_RUN=1
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { ROOT, loadTheme, loadState, saveState } from '../tools/lib.mjs';
import { openWiring, wiringMedia } from '../engine/wiring.js';
import { openTruceCall, truceMedia } from '../engine/truce.js';
import { openRaid, raidMedia } from '../engine/nightraid.js';
import { openDig } from '../engine/mine.js';
import { openGas, gasMedia } from '../engine/gas.js';
import { fireTriggers, openItemVote } from './triggers.mjs';
import { openShells } from '../engine/shells.js';
import { openPilotCall } from '../engine/pilots.js';
import { openTankCall } from '../engine/tank.js';

const API = `https://${process.env.IG_API_HOST || 'graph.facebook.com'}/${process.env.IG_API_VERSION || 'v23.0'}`;
const TOKEN = process.env.IG_ACCESS_TOKEN;
const USER = process.env.IG_USER_ID;
const QUEUE = path.join(ROOT, 'marketing', 'queue.json');
// Soubory pro Instagram: marketing/promo/ → GitHub Pages (workflow media.yml), Firebase Hosting je nenosí.
const MEDIA = process.env.MEDIA_URL || 'https://assets.mudandiron.app'; // GitHub Pages pod vlastní doménou přes Cloudflare (web neprozradí repo)

// je soubor opravdu na webu? (Instagram by jinak zveřejnění odmítl)
async function live(item) {
  for (const f of item.files) {
    const r = await fetch(`${MEDIA}/${f}`, { method: 'HEAD' }).catch(() => null);
    if (!r || !r.ok) return false;
    // je tam opravdu TAHLE verze? (po novém renderu může na Pages ještě ležet stará: nasazení trvá nebo selhalo)
    const local = path.join(ROOT, 'marketing', 'promo', f);
    const len = Number(r.headers.get('content-length'));
    if (len && fs.existsSync(local) && fs.statSync(local).size !== len) {
      console.log(`… ${f}: na GitHub Pages je jiná verze (${len} B, v repu ${fs.statSync(local).size} B)`);
      return false;
    }
  }
  return true;
}

async function call(method, p, params = {}) {
  const u = new URL(`${API}/${p}`);
  for (const [k, v] of Object.entries({ ...params, access_token: TOKEN })) u.searchParams.set(k, v);
  const r = await fetch(u, { method });
  const j = await r.json();
  if (j.error) throw new Error(`${method} ${p}: ${j.error.message}`);
  return j;
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// kontejner se musí zpracovat (videa trvají desítky sekund)
async function waitReady(id) {
  for (let i = 0; i < 60; i++) {
    const s = await call('GET', id, { fields: 'status_code,status' });
    if (s.status_code === 'FINISHED') return;
    if (s.status_code === 'ERROR' || s.status_code === 'EXPIRED') throw new Error(`kontejner ${id}: ${s.status_code} ${s.status || ''}`);
    await sleep(5000);
  }
  throw new Error(`kontejner ${id}: zpracování trvá příliš dlouho`);
}

async function publish(item) {
  const url = (f) => `${MEDIA}/${f}`;
  let creation;
  if (item.type === 'reel') {
    // testovací reel (IG „trial reels“, 18. 11.): ukáže se nejdřív jen neodběratelům; item.trial = 'MANUAL' (povýšit ručně v aplikaci) nebo 'SS_PERFORMANCE' (IG sám podle výkonu)
    const trial = item.trial ? { trial_params: JSON.stringify({ graduation_strategy: item.trial === true ? 'MANUAL' : item.trial }) } : {};
    creation = (await call('POST', `${USER}/media`, { media_type: 'REELS', video_url: url(item.files[0]), caption: item.caption, ...(item.trial ? {} : { share_to_feed: 'true' }), ...trial })).id;
  } else if (item.type === 'image') {
    creation = (await call('POST', `${USER}/media`, { image_url: url(item.files[0]), caption: item.caption })).id;
  } else if (item.type === 'carousel') {
    const children = [];
    // item.tags = { "<soubor>": [{ username, x, y }] } → označení lidí na snímku (x, y 0–1); když je IG odmítne
    // (soukromý nebo neexistující účet), snímek se nahraje bez označení (@zmínky v popisku zůstávají)
    for (const f of item.files) {
      const base = { image_url: url(f), is_carousel_item: 'true' };
      const tags = item.tags?.[f];
      let id = null;
      if (tags?.length) {
        try { id = (await call('POST', `${USER}/media`, { ...base, user_tags: JSON.stringify(tags) })).id; } catch (e) { console.warn(`! ${f}: označení odmítnuto (${e.message}), bez označení`); }
      }
      if (id) {
        try { await waitReady(id); } catch (e) { console.warn(`! ${f}: snímek s označením neprošel (${e.message}), bez označení`); id = null; }
      }
      if (!id) { id = (await call('POST', `${USER}/media`, base)).id; await waitReady(id); }
      children.push(id);
    }
    creation = (await call('POST', `${USER}/media`, { media_type: 'CAROUSEL', children: children.join(','), caption: item.caption })).id;
  } else if (item.type === 'story') {
    // příběh (24 h): video max 60 s, bez popisku; .mp4 = video, jinak obrázek
    const f = item.files[0];
    const media = /\.mp4$/i.test(f) ? { video_url: url(f) } : { image_url: url(f) };
    creation = (await call('POST', `${USER}/media`, { media_type: 'STORIES', ...media })).id;
  } else throw new Error(`neznámý typ ${item.type}`);
  await waitReady(creation);
  const media = await call('POST', `${USER}/media_publish`, { creation_id: creation });
  const info = await call('GET', media.id, { fields: 'permalink' }).catch(() => ({}));
  return { id: media.id, permalink: info.permalink, at: new Date().toISOString() };
}

// Videa nejsou v gitu, leží v GitHub Release „media“ (workflow reel a media). Hodinu po zveřejnění se video z Release smaže
// (Instagram už má vlastní kopii; kdo chce video mít, stáhne si ho před publikací z GitHub Pages). Starší video, které ještě leží v repu, se smaže i odtud.
function dropPublishedVideos(q) {
  let changed = false;
  for (const item of q.items) {
    if (!item.published?.at || Date.now() - Date.parse(item.published.at) < 3600e3) continue;
    for (const f of item.files || []) {
      const local = path.join(ROOT, 'marketing', 'promo', f);
      if (!/\.mp4$/i.test(f)) continue;
      if (q.items.some((o) => !o.published && (o.files || []).includes(f))) continue; // stejné video ještě čeká (story z reelu): nemazat
      if (fs.existsSync(local)) { fs.unlinkSync(local); console.log(`🧹 ${f}: zveřejněno, smazáno z repa`); }
      if (process.env.GH_TOKEN && !item.mediaDropped?.includes(f)) {
        try { execFileSync('gh', ['release', 'delete-asset', 'media', f, '-y'], { stdio: 'ignore' }); console.log(`🧹 ${f}: zveřejněno, smazáno z Release media`); } catch { /* už tam není */ }
        item.mediaDropped = [...(item.mediaDropped || []), f];
        changed = true;
      }
    }
  }
  return changed;
}

function publishedLog() {
  const f = process.env.PUBLISHED_LOG;
  if (!f || !fs.existsSync(f)) return [];
  return fs.readFileSync(f, 'utf8').split(/\r?\n/).filter(Boolean).map((l) => JSON.parse(l));
}

async function main() {
  const q = JSON.parse(fs.readFileSync(QUEUE, 'utf8'));
  const args = process.argv.slice(2);
  if (!TOKEN || !USER) throw new Error('Chybí IG_ACCESS_TOKEN nebo IG_USER_ID');
  const now = Date.now();
  const { theme } = loadTheme();
  const state = loadState(theme);
  const fired = args[0] === '--due' ? fireTriggers(q, state, theme) : [];
  for (const i of fired) console.log(`★ ${i.id}: událost nastala (${theme.factions[i.fired.faction].name}, @${i.fired.hero})`);
  if (fired.length && !process.env.DRY_RUN) fs.writeFileSync(QUEUE, JSON.stringify(q, null, 2));
  // odložená hlasování (post vyšel, když ještě běželo jiné): otevřít, jakmile je volno; lhůta minHours běží od otevření
  if (args[0] === '--due' && !process.env.DRY_RUN) {
    for (const item of q.items.filter((i) => i.votePending && i.published?.id)) {
      const st = loadState(theme);
      if ((st.events || []).some((e) => e.mediaId === item.published.id)) { delete item.votePending; fs.writeFileSync(QUEUE, JSON.stringify(q, null, 2)); continue; }
      if (openItemVote(st, item, new Date().toISOString()) !== 'open') continue;
      saveState(st);
      fs.writeFileSync(QUEUE, JSON.stringify(q, null, 2));
      console.log(`☑ ${item.id}: odložené hlasování otevřeno`);
    }
  }
  const todo = args[0] === '--due'
    ? [...q.items.filter((i) => !i.published && !i.trigger && i.publishAt && Date.parse(i.publishAt) <= now), ...fired]
    : args.map((id) => q.items.find((i) => i.id === id)).filter(Boolean);
  if (args[0] === '--due' && !process.env.DRY_RUN && dropPublishedVideos(q)) fs.writeFileSync(QUEUE, JSON.stringify(q, null, 2));
  if (!todo.length) return console.log('nic ke zveřejnění');
  for (const item of todo) {
    if (item.published) { console.log(`= ${item.id}: už zveřejněno ${item.published.permalink || ''}`); continue; }
    if (item.trigger && !item.fired) { console.log(`… ${item.id}: čeká na událost ve hře`); continue; }
    if (process.env.DRY_RUN) { console.log(`(dry) ${item.id}: ${item.type} ${item.files.join(', ')}\n${item.caption}`); continue; }
    // kolo smyčky se může opakovat: co už jednou vyšlo, nesmí vyjít podruhé
    const done = publishedLog().find((x) => x.id === item.id);
    if (done) {
      item.published = done.published;
      console.log(`= ${item.id}: už zveřejněno v tomto běhu`);
      fs.writeFileSync(QUEUE, JSON.stringify(q, null, 2));
      // kolo se opakovalo (stav z origin/main): hlasování otevřít znovu, jen pokud ještě neběží
      const st = loadState(theme);
      if (item.wiring && !wiringMedia(st, item.published.id) && !(st.wiring?.nights || []).some((n) => n.media === item.published.id)) { openWiring(st, item.published.id, st.day); saveState(st); }
      if (item.truceCall && !truceMedia(st, item.published.id)) { openTruceCall(st, item.published.id, st.day); saveState(st); }
      if (item.raid && !raidMedia(st, item.published.id) && !(st.raid?.nights || []).some((n) => n.media === item.published.id)) { openRaid(st, item.published.id, st.day, typeof item.raid === 'object' ? item.raid : null); saveState(st); }
      if (item.gas && !gasMedia(st, item.published.id) && !(st.gas?.nights || []).some((n) => n.media === item.published.id)) { openGas(st, item.published.id, st.day, item.published.at, item.gas); saveState(st); }
      if (item.shells && !st.shells && !(st.chronicle || []).some((c) => (c.blocks || []).some((b) => b.kind === 'shells')) ) { openShells(st, { ...item.shells, mediaId: item.published.id, openedAt: item.published.at }); saveState(st); }
      if (item.vote && st.vote?.mediaId !== item.published.id && !(st.events || []).some((e) => e.mediaId === item.published.id)) {
        if (openItemVote(st, item) === 'open') saveState(st);
        fs.writeFileSync(QUEUE, JSON.stringify(q, null, 2));
      }
      continue;
    }
    if (!(await live(item))) {
      if (args[0] === '--due') { console.log(`… ${item.id}: soubor ještě není na GitHub Pages, zkusí se v dalším kole`); continue; }
      throw new Error(`${item.id}: soubor není na ${MEDIA} (je v marketing/promo a proběhl workflow media?)`);
    }
    if ((item.fails || 0) >= 6) { console.log(`✖ ${item.id}: po 6 neúspěšných pokusech se nezkouší (oprav položku a smaž fails/lastError): ${item.lastError}`); continue; }
    console.log(`→ ${item.id} (${item.type}) …`);
    // chyba jedné položky (např. video do story delší než 60 s) nesmí zablokovat zbytek fronty; zapíše se do položky (22. 11.)
    try {
      item.published = await publish(item);
    } catch (e) {
      item.fails = (item.fails || 0) + 1;
      item.lastError = `${new Date().toISOString()} ${String(e.message || e).slice(0, 300)}`;
      fs.writeFileSync(QUEUE, JSON.stringify(q, null, 2));
      console.error(`✖ ${item.id}: ${item.lastError} (pokus ${item.fails}/6)`);
      process.exitCode = 1;
      continue;
    }
    delete item.fails; delete item.lastError;
    if (process.env.PUBLISHED_LOG) fs.appendFileSync(process.env.PUBLISHED_LOG, `${JSON.stringify({ id: item.id, published: item.published })}\n`);
    console.log(`✓ ${item.id}: ${item.published.permalink}`);
    fs.writeFileSync(QUEUE, JSON.stringify(q, null, 2));
    // wiring party pod tímto postem: přihlášky (WIRE) se sbírají do příštího denního tahu
    if (item.wiring) {
      const st = loadState(theme);
      if (!wiringMedia(st, item.published.id)) { openWiring(st, item.published.id, st.day); saveState(st); }
      console.log(`⛓ ${item.id}: wiring party otevřena (heslo ${theme.battle?.wiring?.keyword || 'WIRE'})`);
    }
    // příměří (engine/truce.js): komentář CHRISTMAS pod tímto postem = voják vyleze ze zákopu, platí po celé příměří
    if (item.truceCall) {
      const st = loadState(theme);
      if (!truceMedia(st, item.published.id)) { openTruceCall(st, item.published.id, st.day); saveState(st); }
      console.log(`🕯 ${item.id}: výzva příměří otevřena (heslo ${theme.truce?.keyword || 'CHRISTMAS'})`);
    }
    // noční raid pod tímto postem (engine/nightraid.js): přihlášky RAID do příštího denního tahu
    if (item.raid) {
      const st = loadState(theme);
      if (!raidMedia(st, item.published.id)) { openRaid(st, item.published.id, st.day, typeof item.raid === 'object' ? item.raid : null); saveState(st); }
      console.log(`🗡 ${item.id}: noční raid otevřen (heslo ${theme.battle?.raid?.keyword || 'RAID'})`);
    }
    // kopání miny (engine/mine.js): komentáře DIG pod tímto postem = ženisti se hlásí ke kopání / k zastavení tunelu
    if (item.dig) {
      const st = loadState(theme);
      if (openDig(st, item.published.id)) saveState(st);
      console.log(`⛏ ${item.id}: kopání miny otevřeno (heslo ${theme.battle?.mine?.dig?.keyword || 'DIG'})`);
    }
    // plynový poplach (engine/gas.js): komentáře MASK pod tímto postem = nasazená maska, oblak přejde v příštích novinách
    if (item.gas) {
      const st = loadState(theme);
      if (!gasMedia(st, item.published.id)) { openGas(st, item.published.id, st.day, item.published.at || new Date().toISOString(), item.gas); saveState(st); }
      console.log(`☣ ${item.id}: plynový poplach otevřen (heslo ${theme.battle?.gas?.keyword || 'MASK'})`);
    }
    // nábor pilotů (engine/pilots.js): komentáře PILOT pod tímto postem jsou přihlášky, losuje se v ranních novinách
    if (item.pilots) {
      const st = loadState(theme);
      openPilotCall(st, { ...item.pilots, mediaId: item.published.id, openedAt: item.published.at || new Date().toISOString() });
      saveState(st);
      console.log(`✈ ${item.id}: nábor pilotů otevřen`);
    }
    // nábor tankistů (engine/tank.js, NÁVRH): komentáře TANK pod tímto postem jsou přihlášky, losuje se v ranních novinách
    if (item.tanks) {
      const st = loadState(theme);
      openTankCall(st, { ...item.tanks, mediaId: item.published.id, openedAt: item.published.at || new Date().toISOString() });
      saveState(st);
      console.log(`▣ ${item.id}: nábor tankistů otevřen`);
    }
    // souboj komentářů (granáty) pod tímto postem: počítá se do ranních novin (engine/shells.js)
    if (item.shells) {
      const st = loadState(theme);
      openShells(st, { ...item.shells, mediaId: item.published.id, openedAt: item.published.at || new Date().toISOString() });
      saveState(st);
      console.log(`💥 ${item.id}: souboj komentářů otevřen (cíl ${item.shells.target || 'PILLBOXES'})`);
    }
    // hlasování pod tímto postem (stav se načte znovu: mezitím ho nic jiného neměnilo, ale ať se nepřepíše starší kopií)
    if (item.vote) {
      const st = loadState(theme);
      if (openItemVote(st, item) === 'open') {
        saveState(st);
        console.log(`☑ ${item.id}: hlasování otevřeno (${item.vote.options.map((o) => o.kw).join(' / ')}${item.vote.perFaction ? ', po frakcích' : ''})`);
      } else console.log(`… ${item.id}: běží hlasování „${st.vote.question}“, nové se otevře po jeho vyhodnocení`);
      fs.writeFileSync(QUEUE, JSON.stringify(q, null, 2));
    }
  }
}

main().catch((e) => {
  console.error(e.message);
  process.exit(1);
});
