// Odpoví (jako vlákno-odpověď) na zprávy v kanálu podle úryvku textu. Vstup: data/discord-replies.json = [{ channel, match, text }].
// Jedna odpověď na zprávu: když bot už na zprávu odpověděl, přeskočí. Autoři se do logu nevypisují (log Actions je veřejný).
//   DISCORD_TOKEN, GUILD_ID node tools/discord-reply.mjs
import fs from 'node:fs';
const T = process.env.DISCORD_TOKEN, G = process.env.GUILD_ID;
if (!T || !G) { console.error('Chybí DISCORD_TOKEN nebo GUILD_ID'); process.exit(1); }
const api = async (m, p, b) => { const r = await fetch(`https://discord.com/api/v10${p}`, { method: m, headers: { Authorization: `Bot ${T}`, 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); if (!r.ok) throw new Error(`${m} ${p} ${r.status} ${await r.text()}`); return r.status === 204 ? null : r.json(); };
const me = await api('GET', '/users/@me');
const chs = await api('GET', `/guilds/${G}/channels`);
const threads = (await api('GET', `/guilds/${G}/threads/active`)).threads || [];
const list = JSON.parse(fs.readFileSync('data/discord-replies.json', 'utf8'));
for (const it of list) {
  const ch = it.thread ? threads.find((c) => c.name === it.thread) : chs.find((c) => c.type === 0 && c.name === it.channel); // 31. 12.: i vlákna (fóra)
  if (!ch) { console.log('kanál nenalezen:', it.thread || it.channel); continue; }
  const ms = await api('GET', `/channels/${ch.id}/messages?limit=100`);
  const m = ms.find((x) => !x.author?.bot && x.content.includes(it.match));
  if (!m) { console.log('zpráva nenalezena:', it.match); continue; }
  if (ms.some((x) => x.author?.id === me.id && x.message_reference?.message_id === m.id && x.content === it.text)) { console.log('už odpovězeno:', it.match); continue; } // 18. 12.: kontrola podle textu, aby šlo k téže zprávě přidat dovětek (dřív stačila jakákoli odpověď bota)
  await api('POST', `/channels/${ch.id}/messages`, { content: it.text, message_reference: { message_id: m.id, fail_if_not_exists: false }, allowed_mentions: { replied_user: true } });
  console.log('odpovězeno:', it.match);
}
