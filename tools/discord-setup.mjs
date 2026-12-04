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
Pick your side in **Channels & Roles** (top of the channel list) to get your trench.`;
const CATS = [
  { name: 'START HERE', ch: [
    ['welcome', 'text', 'Welcome to the front. Read the rules, pick your side.', { readonly: true, msg: 'Welcome, recruit. This is the official Discord of **MUD & IRON**, the war in the comments.\nPlay: https://mudandiron.app  |  Instagram: @mudandiron\nPick your side under **Channels & Roles**, then read #rules and #how-to-play.' }],
    ['rules', 'text', 'The rules of the front.', { readonly: true, msg: RULES }],
    ['how-to-play', 'text', 'How the war works in 5 lines.', { readonly: true, msg: HOWTO }],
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
  { name: 'SUPPORTERS', ch: [
    ['war-bonds-lounge', 'text', 'For all supporters (War Bonds and up). Thank you.', { roles: ['War Bonds', 'Field Post', "Officers' Mess", 'Command'] }],
    ['field-post', 'text', 'Behind the scenes and early peeks for Field Post and up.', { roles: ['Field Post', "Officers' Mess", 'Command'] }],
    ['officers-mess', 'text', 'The Officers\' Mess. Vote on future features here.', { roles: ["Officers' Mess", 'Command'] }],
  ] },
  { name: 'VOICE', ch: [['Mess Hall', 'voice'], ['Hegemony Dugout', 'voice', null, { side: 'Hegemony' }], ['Concord Dugout', 'voice', null, { side: 'Concord' }]] },
];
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
      const slug = kind === 'voice' ? name : name.toLowerCase();
      const old = haveCh.find((x) => x.parent_id === cat.id && x.name.toLowerCase() === slug.replace(/ /g, '-').toLowerCase());
      const ch = old || await api('POST', `/guilds/${GUILD}/channels`, { name, type: kind === 'voice' ? 2 : 0, parent_id: cat.id, topic: kind === 'voice' ? undefined : topic, permission_overwrites: pow });
      if (opt.msg && !DRY) { const had = await api('GET', `/channels/${ch.id}/messages?limit=1`); if (had.length) continue; }
      if (opt.msg) await api('POST', `/channels/${ch.id}/messages`, { content: opt.msg });
    }
  }
  console.log('Hotovo. Ručně: zapni Community + Onboarding (výběr strany přidělí roli Hegemony/Concord), roli Recruit dej všem při vstupu, Command přiřaď sobě.');
};
main().catch((e) => { console.error(e.message); process.exit(1); });
