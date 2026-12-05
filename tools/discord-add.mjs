// Přidá nové kanály na existující Discord (jen co chybí, nic nemaže ani neposílá znovu staré zprávy).
//   DISCORD_TOKEN, GUILD_ID node tools/discord-add.mjs
const T = process.env.DISCORD_TOKEN, G = process.env.GUILD_ID;
if (!T || !G) { console.error('Chybí DISCORD_TOKEN nebo GUILD_ID'); process.exit(1); }
const api = async (m, p, b) => { const r = await fetch(`https://discord.com/api/v10${p}`, { method: m, headers: { Authorization: `Bot ${T}`, 'Content-Type': 'application/json' }, body: b ? JSON.stringify(b) : undefined }); if (!r.ok) throw new Error(`${m} ${p} ${r.status} ${await r.text()}`); return r.status === 204 ? {} : r.json(); };
const NEW = [
  { name: 'larp-and-roleplay', cat: 'THE FRONT', topic: 'In character only. Write as your soldier: letters, orders, trench talk. The war is real here.', msg: '**LARP AND ROLEPLAY**\nStay in character. You are a soldier of the Hegemony or Concord. Write letters home, give orders, tell stories from the trench. Keep it decent: no real-world politics, no hate.\nTip: set your server nickname to your soldier\'s name.' },
  { name: 'ai-art', cat: 'THE FRONT', topic: 'AI-made art, clearly labelled. Hand-made art goes to #posters-and-art.', msg: '**AI ART**\nPost AI-generated art here and say so in the message. Hand-made art, photos and screenshots go to #posters-and-art so nothing gets buried.' },
];
const chs = await api('GET', `/guilds/${G}/channels`);
for (const n of NEW) {
  if (chs.find((c) => c.type === 0 && c.name === n.name)) { console.log('už existuje:', n.name); continue; }
  const cat = chs.find((c) => c.type === 4 && c.name.toLowerCase() === n.cat.toLowerCase());
  const ch = await api('POST', `/guilds/${G}/channels`, { name: n.name, type: 0, parent_id: cat?.id, topic: n.topic });
  const m = await api('POST', `/channels/${ch.id}/messages`, { content: n.msg });
  await api('PUT', `/channels/${ch.id}/pins/${m.id}`).catch(() => {});
  console.log('vytvořen:', n.name);
}
