// Vytvoří fórum #ideas-board (typ 15) ve stejné kategorii a se stejnými oprávněními jako #ideas. Starý #ideas se nemaže (Discord neumí změnit text kanál na fórum).
//   DISCORD_TOKEN, GUILD_ID node tools/discord-forum.mjs
const T = process.env.DISCORD_TOKEN, G = process.env.GUILD_ID;
if (!T || !G) { console.error('Chybí DISCORD_TOKEN nebo GUILD_ID'); process.exit(1); }
const api = async (m, p, b) => { const r = await fetch(`https://discord.com/api/v10${p}`, { method: m, headers: { Authorization: `Bot ${T}`, 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); if (!r.ok) throw new Error(`${m} ${p} ${r.status} ${await r.text()}`); return r.json(); };
const chs = await api('GET', `/guilds/${G}/channels`);
if (chs.some((c) => c.name === 'ideas-board')) { console.log('ideas-board už existuje'); process.exit(0); }
const old = chs.find((c) => c.name === 'ideas' && c.type === 0);
if (!old) { console.error('#ideas nenalezen'); process.exit(1); }
const f = await api('POST', `/guilds/${G}/channels`, {
  name: 'ideas-board', type: 15, parent_id: old.parent_id, position: old.position + 1,
  topic: 'One post per idea. Short title, then what and why. Upvote the ones you like with a reaction. Search before you post. Best ideas get built.',
  permission_overwrites: old.permission_overwrites, default_reaction_emoji: { emoji_id: null, emoji_name: '👍' }, default_sort_order: 1,
});
console.log('vytvořeno: ideas-board (forum)');
