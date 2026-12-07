// Přečte VŠECHNY textové kanály a vlákna (bez autorů, @zmínky odstraněny) a uloží do souboru out/discord-scan.txt (artefakt běhu, ne do logu).
//   DISCORD_TOKEN, GUILD_ID node tools/discord-scan.mjs
import fs from 'node:fs';
const T = process.env.DISCORD_TOKEN, G = process.env.GUILD_ID, MAX = Number(process.env.MAX || 400);
if (!T || !G) { console.error('Chybí DISCORD_TOKEN nebo GUILD_ID'); process.exit(1); }
const api = async (p) => { for (let i = 0; i < 4; i++) { const r = await fetch(`https://discord.com/api/v10${p}`, { headers: { Authorization: `Bot ${T}` } }); if (r.status === 429) { await new Promise((s) => setTimeout(s, 1500)); continue; } if (!r.ok) return null; return r.json(); } return null; };
const clean = (s) => (s || '').replace(/<@[!&]?\d+>/g, '@někdo').replace(/@[\w.]{3,}/g, '@někdo');
const chs = (await api(`/guilds/${G}/channels`)) || [];
const act = (await api(`/guilds/${G}/threads/active`))?.threads || [];
const targets = [...chs.filter((c) => [0, 5, 15, 16].includes(c.type) && c.type !== 15 && c.type !== 16).map((c) => ({ id: c.id, name: c.name })), ...act.map((t) => ({ id: t.id, name: `vlákno:${t.name}` }))];
let out = '';
for (const t of targets) {
  let before = '', n = 0, buf = [];
  while (n < MAX) {
    const ms = await api(`/channels/${t.id}/messages?limit=100${before ? `&before=${before}` : ''}`);
    if (!ms || !ms.length) break;
    for (const m of ms) { if (m.author?.bot) continue; n++; const rx = (m.reactions || []).map((r) => `${r.emoji.name}${r.count}`).join(' '); buf.push(`[${m.timestamp.slice(0, 10)}] ${rx} ${clean(m.content) || '(příloha)'}`); }
    before = ms.at(-1).id; if (ms.length < 100) break;
  }
  out += `\n##### #${t.name} (${n})\n${buf.reverse().join('\n')}\n`;
}
fs.mkdirSync('out', { recursive: true }); fs.writeFileSync('out/discord-scan.txt', out);
console.log(`kanálů: ${targets.length}`, targets.map((t) => t.name).join(', '));
