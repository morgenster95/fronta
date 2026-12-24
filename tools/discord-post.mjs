// Zveřejní zprávu do kanálu podle data/discord-post.json = { channel, text }. Jednou: po odeslání zapíše `sent` do souboru.
//   DISCORD_TOKEN, GUILD_ID node tools/discord-post.mjs
import fs from 'node:fs';
const T = process.env.DISCORD_TOKEN, G = process.env.GUILD_ID;
if (!T || !G) { console.error('Chybí DISCORD_TOKEN nebo GUILD_ID'); process.exit(1); }
const api = async (m, p, b) => { const r = await fetch(`https://discord.com/api/v10${p}`, { method: m, headers: { Authorization: `Bot ${T}`, 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); if (!r.ok) throw new Error(`${m} ${p} ${r.status} ${await r.text()}`); return r.status === 204 ? null : r.json(); };
const f = 'data/discord-post.json', job = JSON.parse(fs.readFileSync(f, 'utf8'));
if (job.sent) { console.log('už odesláno'); process.exit(0); }
const ch = (await api('GET', `/guilds/${G}/channels`)).find((c) => c.type === 0 && c.name === job.channel);
if (!ch) { console.error('kanál nenalezen:', job.channel); process.exit(1); }
const texts = job.texts || [job.text];
if (job.image) { // obrázek (cesta v repu) k první zprávě
  const fd = new FormData(); fd.append('payload_json', JSON.stringify({ content: texts.shift(), allowed_mentions: { parse: [] } }));
  fd.append('files[0]', new Blob([fs.readFileSync(job.image)], { type: 'image/png' }), job.image.split('/').pop());
  const r = await fetch(`https://discord.com/api/v10/channels/${ch.id}/messages`, { method: 'POST', headers: { Authorization: `Bot ${T}` }, body: fd }); if (!r.ok) throw new Error(`${r.status} ${await r.text()}`);
}
for (const text of texts) await api('POST', `/channels/${ch.id}/messages`, { content: text, allowed_mentions: { parse: [] } });
job.sent = new Date().toISOString(); fs.writeFileSync(f, JSON.stringify(job, null, 1));
console.log('odesláno do', job.channel);
