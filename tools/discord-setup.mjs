// Jednorázové nastavení Discord serveru MUD & IRON (4. 12. 2026). Spouští uživatel u sebe, token nikdy nepatří do repa ani do chatu.
//   DISCORD_TOKEN=<token bota> GUILD_ID=<id serveru> node tools/discord-setup.mjs [--dry]
// Vytvoří role, kategorie, kanály s popisky a oprávněními a pošle úvodní zprávy (pravidla, jak hrát). Bez --dry zapisuje; spusť jen na PRÁZDNÉM novém serveru.
const TOKEN = process.env.DISCORD_TOKEN, GUILD = process.env.GUILD_ID, DRY = process.argv.includes('--dry');
if (!DRY && (!TOKEN || !GUILD)) { console.error('Chybí DISCORD_TOKEN nebo GUILD_ID'); process.exit(1); }
const api = async (method, path, body) => {
  if (DRY) { console.log(method, path, body?.name || ''); return { id: `dry-${Math.random().toString(36).slice(2, 7)}` }; }
  for (;;) {
    const r = await fetch(`https://discord.com/api/v10${path}`, { method, headers: { Authorization: `Bot ${TOKEN}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
    if (r.status === 429) { const j = await r.json(); await new Promise((s) => setTimeout(s, (j.retry_after || 1) * 1000 + 100)); continue; }
    if (!r.ok) throw new Error(`${method} ${path} ${r.status} ${await r.text()}`);
    return r.status === 204 ? {} : r.json();
  }
};
const P = { VIEW: 1n << 10n, SEND: 1n << 11n, HISTORY: 1n << 16n, REACT: 1n << 6n, CONNECT: 1n << 20n, SPEAK: 1n << 21n };
const ROLES = [ // [jméno, barva, zvýraznit v seznamu]
  ['Command', 0xd98f3f, true], ["Officers' Mess", 0xc9c26a, true], ['Field Post', 0x8a9295, true], ['War Bonds', 0xa33b2b, true],
  ['Storm Platoon', 0xc8553d, true], ['Hegemony', 0x666d70, true], ['Concord', 0x6f7148, true], ['Recruit', 0x524a3f, false],
];
const RULES = `**THE RULES OF THE FRONT**
1. Be decent. It is a game, the enemy is a uniform, not a person. No hate, no harassment.
2. Keep it friendly across the lines. Banter is welcome, insults are not.
3. No spoilers from the other side's trench channel, and no spying with alt accounts.
4. No spam, ads or links to other servers.
5. Spoiler-free news: the daily Gazette is posted at 13:00 UTC. Please do not leak results early.
6. Supporters (Patreon) get flair, never an advantage in the war.
7. Staff decisions are final. Questions? Ask in #ask-command.`;
const HOWTO = `**HOW TO PLAY**
Mud and Iron is a war played in Instagram comments. Comment HEGEMONY or CONCORD under any post at @mudandiron and you are a soldier.
Your soldier lives on the front: https://mudandiron.app
Every day at 13:00 UTC the Trench Gazette reports who fell, who was wounded and who held the line.
Comment RAID under a raid post to go over the top at night. Come back alive three times and you may join the Storm Platoon.
You pick your side (Hegemony or Concord) when you join. It opens your own trench channels. You can change the choice any time under **Channels & Roles** at the top of the channel list.`;
const FAQ = `**FAQ**
**How do I join?** Comment HEGEMONY or CONCORD under any post at @mudandiron. Your soldier appears on the map at https://mudandiron.app
**Can I pick a role?** Yes. Add it to your comment, for example "CONCORD medic" or "HEGEMONY sniper". The first choice is free.
**Can I use my soldier's name here?** Yes. Right-click the server name, choose Edit Server Profile, and set your Server Nickname to your soldier's name or Instagram handle. Then everyone can find you on the front and here. Nobody can do it for you, it is your own choice.\n**What are hills?** Both sides race for hills. The side that recruits 300 new soldiers first takes it and wins a reward. Some hills are won by kills instead.
**What happens when my soldier dies?** The story goes on. A new recruit takes the place and continues the family diary.
**What is the Gazette?** The daily report at 13:00 UTC: who fell, who was wounded, who held the line.
**Can I change sides?** Ask in #ask-command. Role changes are done on your soldier card on the website.
**Does paying help me win?** No. Supporters get ribbons, stars and a trench dog. Never a battle advantage.`;
const ROLES_GUIDE = `**ROLES ON THE FRONT**
Rifleman: the backbone. Fires 3 shots a day.
Machine gunner: pins the enemy down, great at holding a line.
Sniper: rare and deadly, picks off key targets.
Medic: keeps the wounded alive. Without medics, the beds and stretchers fill up fast.
Sapper: mends and cuts wire, wins fights at the wire.
Signaller: calls counter-fire on enemy shooters and shells.
Runner: carries orders and letters between trenches.
Lieutenant: leads a squad. Cannot be requested, the front chooses them.
Cook: eases the load on medics with lightly wounded men.
Chaplain: comforts the wounded, even the badly hurt.`;
const MSG = {
  general: 'Welcome to the mess. Say hello: which side, which role, and the best (or worst) thing that happened to your soldier so far?',
  'raid-reports': 'Night raids are the most dangerous thing on the front. Comment RAID under a raid post, then come back here and tell us how it went. Survivors only, ghosts are welcome too.',
  'soldier-stories': 'Share your soldier diary entries here: the funny ones, the sad ones, the last stands. Screenshots from https://mudandiron.app are perfect.',
  'posters-and-art': 'Propaganda posters, fan art and screenshots from the front. Winners of poster contests may be shown in our videos.',
  ideas: 'One idea per message, short and concrete. Best ideas get votes and sometimes get built. Add a thumbs-up to the ones you like.',
  bugs: 'Found a bug? Tell us: what you did, what happened, what you expected, and a screenshot. Mention your handle if it is about your soldier.',
  'ask-command': 'Questions about the game, your soldier, side changes or this server. Command reads everything.',
  'hegemony-trench': 'Hegemony only. Steel and rust. Plan the next push, share news, keep spirits high.',
  'concord-trench': 'Concord only. Olive and gold. Hold the line, share news, keep spirits high.',
  'trench-gazette': 'The daily Gazette lands here at 13:00 UTC. Talk about it in #general.',
};
const CATS = [
  { name: 'START HERE', ch: [
    ['welcome', 'text', 'Welcome to the front. Read the rules, pick your side.', { readonly: true, msg: 'Welcome, recruit. This is the official Discord of **MUD & IRON**, the war in the comments.\nPlay: https://mudandiron.app  |  Instagram: @mudandiron\nRead #rules and #how-to-play. Your side (Hegemony or Concord) opens your own trench channels. You can change it any time under **Channels & Roles** at the top of the channel list.' }],
    ['rules', 'text', 'The rules of the front.', { readonly: true, msg: RULES }],
    ['how-to-play', 'text', 'How the war works in 5 lines.', { readonly: true, msg: HOWTO }],
    ['faq', 'text', 'Quick answers: roles, hills, wounded, how to change side.', { readonly: true, msg: FAQ }],
    ['roles-guide', 'text', 'Every role on the front and what it does.', { readonly: true, msg: ROLES_GUIDE }],
    ['announcements', 'text', 'News from Command: updates, new features, events.', { readonly: true }],
    ['links', 'text', 'Game, Instagram, Patreon. Everything official.', { readonly: true, msg: 'Game: https://mudandiron.app\nInstagram: @mudandiron\nSupport the war (Patreon): https://www.patreon.com/cw/MudandIron' }],
  ] },
  { name: 'THE FRONT', ch: [
    ['trench-gazette', 'text', 'Daily Gazette headlines at 13:00 UTC. Reactions only, talk in #general.', { readonly: true }],
    ['general', 'text', 'Talk with every soldier of both sides.'],
    ['raid-reports', 'text', 'Back from a night raid? Tell the story. Storm Platoon candidates welcome.'],
    ['soldier-stories', 'text', 'Share your soldier\'s diary, funniest deaths, heroic last stands.'],
    ['posters-and-art', 'text', 'Propaganda posters, fan art, screenshots of the front.'],
  ] },
  { name: 'HEGEMONY TRENCH', side: 'Hegemony', ch: [['hegemony-trench', 'text', 'Hegemony only. Plan the next push. Steel and rust.'], ['hegemony-orders', 'text', 'Which vote or raid should Hegemony back? Argue here.']] },
  { name: 'CONCORD TRENCH', side: 'Concord', ch: [['concord-trench', 'text', 'Concord only. Hold the line. Olive and gold.'], ['concord-orders', 'text', 'Which vote or raid should Concord back? Argue here.']] },
  { name: 'COMMAND POST', ch: [
    ['ideas', 'text', 'Suggest features, roles, mechanics. Best ideas get built.'],
    ['bugs', 'text', 'Something broken on the map or in the Gazette? Report it here.'],
    ['ask-command', 'text', 'Questions for Command. We read everything.'],
  ] },
  { name: 'VOICE', ch: [['Mess Hall', 'voice'], ['Hegemony Dugout', 'voice', null, { side: 'Hegemony' }], ['Concord Dugout', 'voice', null, { side: 'Concord' }]] },
];
const SUPPORTERS = null; // supporter kanály a role jsou zatím skryté (4. 12.), vrátit až bude Patreon integrace dořešená
// samostatný režim: jen vytvoří trvalou pozvánku do #welcome a vypíše ji (INVITE=1)
const invite = async () => {
  const chs = await api('GET', `/guilds/${GUILD}/channels`), w = chs.find((c) => c.type === 0 && c.name === 'welcome');
  const inv = await api('POST', `/channels/${w.id}/invites`, { max_age: 0, max_uses: 0, unique: false });
  console.log(`POZVANKA https://discord.gg/${inv.code}`);
};
const main = async () => {
  const guild = DRY ? { id: 'G' } : await api('GET', `/guilds/${GUILD}`);
  const everyone = guild.id;
  // lze spustit znovu: co už existuje (podle jména), se nevytváří podruhé
  const haveRoles = DRY ? [] : await api('GET', `/guilds/${GUILD}/roles`), haveCh = DRY ? [] : await api('GET', `/guilds/${GUILD}/channels`);
  const role = {};
  for (const [name, color, hoist] of ROLES) role[name] = (haveRoles.find((r) => r.name === name) || await api('POST', `/guilds/${GUILD}/roles`, { name, color, hoist, mentionable: name === 'Storm Platoon' })).id;
  const deny = (id) => ({ id, type: 0, allow: '0', deny: String(P.VIEW) });
  const allow = (id, extra = 0n) => ({ id, type: 0, allow: String(P.VIEW | P.HISTORY | extra), deny: '0' });
  const readonly = [{ id: everyone, type: 0, allow: String(P.VIEW | P.HISTORY | P.REACT), deny: String(P.SEND) }];
  for (const c of CATS) {
    let ow = [];
    if (c.side) ow = [deny(everyone), allow(role[c.side], P.SEND), allow(role.Command, P.SEND)];
    const cat = haveCh.find((x) => x.type === 4 && x.name.toLowerCase() === c.name.toLowerCase()) || await api('POST', `/guilds/${GUILD}/channels`, { name: c.name, type: 4, permission_overwrites: ow });
    for (const [name, kind, topic, opt = {}] of c.ch) {
      let pow = undefined;
      if (opt.readonly) pow = readonly;
      if (opt.roles) pow = [deny(everyone), ...opt.roles.map((r) => allow(role[r], P.SEND))];
      if (opt.side) pow = [deny(everyone), allow(role[opt.side], P.CONNECT | P.SPEAK), allow(role.Command, P.CONNECT | P.SPEAK)];
      if (MSG[name] && !opt.msg) opt.msg = MSG[name];
      const slug = kind === 'voice' ? name : name.toLowerCase();
      const old = haveCh.find((x) => x.parent_id === cat.id && x.name.toLowerCase().replace(/ /g, '-') === slug.replace(/ /g, '-').toLowerCase());
      const ch = old || await api('POST', `/guilds/${GUILD}/channels`, { name, type: kind === 'voice' ? 2 : 0, parent_id: cat.id, topic: kind === 'voice' ? undefined : topic, permission_overwrites: pow });
      if (opt.msg && !DRY) { const had = await api('GET', `/channels/${ch.id}/messages?limit=20`); if (had.length) { const mine = had.filter((m) => m.type === 0 && m.author?.bot).pop(); if (mine && mine.content !== opt.msg) await api('PATCH', `/channels/${ch.id}/messages/${mine.id}`, { content: opt.msg }); continue; } }
      if (opt.msg) { const m = await api('POST', `/channels/${ch.id}/messages`, { content: opt.msg }); if (!DRY) await api('PUT', `/channels/${ch.id}/pins/${m.id}`).catch(() => {}); }
    }
  }
  // supporter kategorie a role zatím skryté: kategorie jen pro Command, role se nezobrazují v seznamu
  if (!DRY) {
    for (const x of haveCh.filter((c) => c.type === 4 && c.name.toLowerCase() === 'supporters')) await api('PATCH', `/channels/${x.id}`, { permission_overwrites: [{ id: everyone, type: 0, allow: '0', deny: String(P.VIEW) }, { id: role.Command, type: 0, allow: String(P.VIEW), deny: '0' }] });
    for (const n of ['Officers\' Mess', 'Field Post', 'War Bonds', 'Storm Platoon']) await api('PATCH', `/guilds/${GUILD}/roles/${role[n]}`, { hoist: false });
    // ikona bota = ikona hry
    try { const fs = await import('node:fs'); const b64 = fs.readFileSync(new URL('../marketing/promo/discord_icon_512.png', import.meta.url)).toString('base64'); await api('PATCH', '/users/@me', { avatar: `data:image/png;base64,${b64}` }); console.log('Ikona bota nastavena.'); } catch (e) { console.log('Ikona bota se nenastavila:', e.message); }
  }
  console.log('Hotovo. Ručně: zapni Community + Onboarding (výběr strany přidělí roli Hegemony/Concord), roli Recruit dej všem při vstupu, Command přiřaď sobě.');
};
const checkOnboarding = async () => {
  const roles = await api('GET', `/guilds/${GUILD}/roles`), chs = await api('GET', `/guilds/${GUILD}/channels`);
  const rn = (id) => roles.find((r) => r.id === id)?.name || id, cn = (id) => chs.find((c) => c.id === id)?.name || id;
  const g = await api('GET', `/guilds/${GUILD}`), o = await api('GET', `/guilds/${GUILD}/onboarding`);
  console.log('features:', (g.features || []).join(','));
  console.log('onboarding enabled:', o.enabled, 'mode:', o.mode);
  console.log('default channels:', (o.default_channel_ids || []).map(cn).join(', '));
  for (const p of o.prompts || []) {
    console.log(`PROMPT "${p.title}" single=${p.single_select} required=${p.required} inOnboarding=${p.in_onboarding}`);
    for (const x of p.options) console.log(`  - "${x.title}" emoji=${x.emoji?.name || x.emoji_name || '-'} roles=[${(x.role_ids || []).map(rn)}] channels=[${(x.channel_ids || []).map(cn)}]`);
  }
  for (const c of chs) console.log(`CH type=${c.type} parent=${c.parent_id ? cn(c.parent_id) : '-'} name=${c.name} topic=${(c.topic || '').slice(0, 80)}`);
  const need = ['Hegemony', 'Concord'].map((n) => roles.find((r) => r.name === n)?.id);
  for (const c of chs.filter((c) => /trench|orders|announcements|general/.test(c.name))) console.log('channel', c.name, 'overwrites:', (c.permission_overwrites || []).map((w) => `${rn(w.id)} allow=${w.allow} deny=${w.deny}`).join(' | '));
};
const clean = async () => {
  const chs = await api('GET', `/guilds/${GUILD}/channels`), del = [];
  const junkCats = chs.filter((c) => c.type === 4 && ['Textové kanály', 'Hlasové kanály'].includes(c.name));
  for (const c of chs.filter((c) => junkCats.some((k) => k.id === c.parent_id))) {
    if (c.type === 0) { const m = await api('GET', `/channels/${c.id}/messages?limit=5`); if (m.some((x) => x.type === 0 && !x.author?.bot)) { console.log('SKIP (má zprávy)', c.name); continue; } }
    del.push(c);
  }
  for (const c of junkCats) if (!chs.some((x) => x.parent_id === c.id && !del.includes(x))) del.push(c);
  const voice = chs.filter((c) => c.type === 2 && c.parent_id === chs.find((k) => k.type === 4 && k.name === 'VOICE')?.id);
  const seen = new Set();
  for (const v of voice.sort((a, b) => a.id.localeCompare(b.id))) { if (seen.has(v.name)) del.push(v); else seen.add(v.name); }
  for (const c of del) { await api('DELETE', `/channels/${c.id}`); console.log('deleted', c.name); }
};
const staff = async () => {
  const roles = await api('GET', `/guilds/${GUILD}/roles`), chs = await api('GET', `/guilds/${GUILD}/channels`), g = await api('GET', `/guilds/${GUILD}`);
  const cmd = roles.find((r) => r.name === 'Command').id, VIEW = String(P.VIEW), SEND = String(P.SEND | P.HISTORY);
  const ow = [{ id: g.id, type: 0, allow: '0', deny: VIEW }, { id: cmd, type: 0, allow: String(P.VIEW | P.SEND | P.HISTORY), deny: '0' }];
  let cat = chs.find((c) => c.type === 4 && c.name === 'COMMAND ONLY');
  if (!cat) cat = await api('POST', `/guilds/${GUILD}/channels`, { name: 'COMMAND ONLY', type: 4, permission_overwrites: ow });
  let ch = chs.find((c) => c.parent_id === cat.id && c.name === 'staff-room');
  if (!ch) ch = await api('POST', `/guilds/${GUILD}/channels`, { name: 'staff-room', type: 0, parent_id: cat.id, topic: 'Command only. Official Discord notices and staff talk.', permission_overwrites: ow });
  await api('PATCH', `/guilds/${GUILD}`, { public_updates_channel_id: ch.id });
  console.log('updates channel -> staff-room');
  const an = chs.find((c) => c.type === 0 && c.name === 'announcements');
  for (const m of await api('GET', `/channels/${an.id}/messages?limit=50`)) if (/official Discord announcements for admins/.test(m.content)) { await api('DELETE', `/channels/${an.id}/messages/${m.id}`); console.log('deleted', m.id); }
};
(process.env.CLEAN ? clean() : process.env.STAFF ? staff() : process.env.CHECK ? checkOnboarding() : process.env.INVITE ? invite() : main()).catch((e) => { console.error(e.message); process.exit(1); });
