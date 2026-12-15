// Role „Developer“ pro vlastníka serveru (uživatel 15. 12.): vytvoří roli (pokud chybí), zlatá #d98f3f, zobrazená zvlášť (hoist),
// zkusí ikonu 🛠 (funguje jen na serveru s boostem úrovně 2) a přidělí ji vlastníkovi serveru (owner_id z /guilds/{id}).
// Do logu (veřejný) nevypisuje žádná ID. Bot potřebuje oprávnění Manage Roles a jeho role musí být v seznamu nad rolí Developer.
//   DISCORD_TOKEN, GUILD_ID [ROLE_NAME=Developer] node tools/discord-role.mjs
const T = process.env.DISCORD_TOKEN, G = process.env.GUILD_ID, NAME = process.env.ROLE_NAME || 'Developer';
if (!T || !G) { console.error('Chybí DISCORD_TOKEN nebo GUILD_ID'); process.exit(1); }
const api = async (p, method = 'GET', body) => {
  const r = await fetch(`https://discord.com/api/v10${p}`, { method, headers: { Authorization: `Bot ${T}`, 'Content-Type': 'application/json', 'X-Audit-Log-Reason': 'Developer role for the server owner' }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) { const t = await r.text(); throw new Error(`${method} ${p.replace(/\d{6,}/g, '…')} ${r.status} ${t.slice(0, 200)}`); }
  return r.status === 204 ? null : r.json();
};
const guild = await api(`/guilds/${G}`);
let role = (await api(`/guilds/${G}/roles`)).find((r) => r.name === NAME);
if (!role) {
  try { role = await api(`/guilds/${G}/roles`, 'POST', { name: NAME, color: 0xd98f3f, hoist: true, mentionable: false, unicode_emoji: '🛠️' }); console.log('role vytvořena i s ikonou 🛠️'); }
  catch (e) { role = await api(`/guilds/${G}/roles`, 'POST', { name: NAME, color: 0xd98f3f, hoist: true, mentionable: false }); console.log('role vytvořena (ikona jen se serverovým boostem 2, bez ní)'); }
} else console.log('role už existuje');
await api(`/guilds/${G}/members/${guild.owner_id}/roles/${role.id}`, 'PUT');
console.log(`role „${NAME}“ přidělena vlastníkovi serveru`);
