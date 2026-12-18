// Přečte kanál (výchozí #ideas) a vypíše jen text zpráv a počet reakcí, BEZ autorů (log Actions je veřejný).
//   DISCORD_TOKEN, GUILD_ID, CHANNEL=ideas node tools/discord-read.mjs
const T = process.env.DISCORD_TOKEN, G = process.env.GUILD_ID, NAME = process.env.CHANNEL || 'ideas';
if (!T || !G) { console.error('Chybí DISCORD_TOKEN nebo GUILD_ID'); process.exit(1); }
const api = async (p) => { for (let i = 0; i < 8; i++) { const r = await fetch(`https://discord.com/api/v10${p}`, { headers: { Authorization: `Bot ${T}` } }); if (r.status === 429) { const j = await r.json().catch(() => ({})); await new Promise((ok) => setTimeout(ok, ((j.retry_after || 1) + 0.3) * 1000)); continue; } if (!r.ok) throw new Error(`${p} ${r.status} ${await r.text()}`); return r.json(); } throw new Error(`${p}: příliš mnoho 429`); }; // 15. 12.: 429 = počkat a zkusit znovu (čtení kanálu #general padalo)
const ch = (await api(`/guilds/${G}/channels`)).filter((c) => c.name === NAME || c.name.includes(NAME));
if (!ch.length) console.log('vsechny kanaly:', (await api(`/guilds/${G}/channels`)).map((c) => `${c.name}(${c.type})`).join(', '));
console.log('kanaly:', ch.map((c) => `${c.name}(${c.type})`).join(', '));
for (const c of ch.filter((c) => c.type === 0 || c.type === 15)) {
  let before = '', n = 0;
  const targets = c.type === 15 ? (await api(`/guilds/${G}/threads/active`)).threads.filter((t) => t.parent_id === c.id) : [c];
  for (const t of targets) for (;;) {
    const ms = await api(`/channels/${t.id}/messages?limit=100${before ? `&before=${before}` : ''}`);
    if (!ms.length) break;
    for (const m of ms) { if (m.author?.bot) continue; n++; const rx = (m.reactions || []).map((r) => `${r.emoji.name}${r.count}`).join(' '); console.log(`--- [${m.timestamp.slice(0, 10)}] ${rx}\n${m.content || '(prázdné: chybí Message Content intent?)'}`); }
    before = ms.at(-1).id; if (ms.length < 100) break;
  }
  console.log(`# ${c.name}: ${n} zpráv`);
}
