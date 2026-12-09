// Zkontroluje ikonu bota a když chybí (nebo FORCE=1), nahraje znovu marketing/promo/discord_icon_512.png. Nic jiného nemění.
//   DISCORD_TOKEN node tools/discord-avatar.mjs
import fs from 'node:fs';
const T = process.env.DISCORD_TOKEN;
if (!T) { console.error('Chybí DISCORD_TOKEN'); process.exit(1); }
const api = async (m, p, body) => {
  const r = await fetch(`https://discord.com/api/v10${p}`, { method: m, headers: { Authorization: `Bot ${T}`, 'Content-Type': 'application/json' }, body: body ? JSON.stringify(body) : undefined });
  const t = await r.text();
  if (!r.ok) throw new Error(`${m} ${p} ${r.status} ${t.slice(0, 300)}`);
  return t ? JSON.parse(t) : null;
};
const me = await api('GET', '/users/@me');
console.log('bot:', me.username, '| ikona:', me.avatar ? 'ANO' : 'CHYBÍ');
if (!me.avatar || process.env.FORCE === '1') {
  const b64 = fs.readFileSync(new URL('../marketing/promo/discord_icon_512.png', import.meta.url)).toString('base64');
  const r = await api('PATCH', '/users/@me', { avatar: `data:image/png;base64,${b64}` });
  console.log('ikona nahrána:', r.avatar ? 'ANO' : 'NE');
}
