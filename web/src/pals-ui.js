// Družstva hráčů („Pals“) na kartě vojáka, NÁVRH 19. 12. 2026: jen vývojový náhled (/?palsui=1 = zkoušení v paměti prohlížeče přes engine/pals.js, nic se neodesílá;
// /?palsui=live = skutečné odeslání do profilu). V živé hře se tlačítko nezobrazí. Stejný modul běží i v klikací ukázce pro uživatele (marketing/pals-demo).
// Pravidla a data: engine/pals.js, docs/MECHANICS.md 2026-12-19. Okno: pozvánky pro mě, hledání družstev (název, vedoucí, člen; řazení), založení, vlastní družstvo.
import { runCmd, createPals, joinPals, leavePals, kickPals, passLead, setOpen, renamePals, invitePals, declinePals, emblemPals, activeInvites, cleanEmblem, defaultEmblem, EMBLEM_MOTIFS, EMBLEM_FIELDS, PALS } from '../../engine/pals.js';

let LIVE = false; // 21. 12.: živý režim (odesílá do profilu) jen když theme.pals.enabled; ?palsui=1 = náhled v paměti
export const setPalsLive = (v) => { LIVE = !!v; };
export const palsMode = (flag) => { const q = typeof location !== 'undefined' ? new URLSearchParams(location.search) : new URLSearchParams(); return q.has('palsui') ? (q.get('palsui') === 'live' && !!import.meta.env.DEV ? 'live' : 'preview') : (flag ? 'live' : 'off'); };
const live = () => LIVE;
// barvy polí znaku (světlá, tmavá) jako ve hře (tools/pals-emblem.py, paleta Trench-24)
const FIELD_COL = { bone: ['#c4b8a0', '#a39782'], steel: ['#8a9295', '#666d70'], olive: ['#6f7148', '#52543a'], rust: ['#a85a36', '#7e3b2a'], blood: ['#7e3b2a', '#5c2a22'], dusk: ['#4b4560', '#141a2c'], sand: ['#a39782', '#857a68'], khaki: ['#8c8a5c', '#6f7148'] };
export const badgeHtml = (e, px = 44) => { const [m, f] = (cleanEmblem(e) || defaultEmblem('x')).split('-'), [lt, dk] = FIELD_COL[f]; return `<span class="pals-badge" style="width:${px}px;height:${px}px;background:linear-gradient(${lt},${dk});"><img src="/assets/pals/icons/${m}.png" alt="${m}" style="max-width:${Math.round(px * 0.72)}px;max-height:${Math.round(px * 0.72)}px"></span>`; };
const pickerHtml = (cur) => { const [cm, cf] = cur.split('-'); return `<div class="pals-pick"><div class="pals-pick-top">${badgeHtml(cur, 56)}<span class="muted">Your squad badge: pick a symbol and a colour.</span></div>` +
  `<div class="pals-grid">${EMBLEM_MOTIFS.map((m) => `<button type="button" class="pals-sym${m === cm ? ' on' : ''}" data-sym="${m}" title="${m}">${badgeHtml(`${m}-${cf}`, 34)}</button>`).join('')}</div>` +
  `<div class="pals-cols">${EMBLEM_FIELDS.map((f) => `<button type="button" class="pals-col${f === cf ? ' on' : ''}" data-col="${f}" title="${f}" style="background:linear-gradient(${FIELD_COL[f][0]},${FIELD_COL[f][1]})"></button>`).join('')}</div></div>`; };
const WHY = {
  length: 'A name needs 3 to 24 characters.', chars: 'Use letters, numbers, spaces, apostrophes and dashes.', banned: 'Pick another name.', taken: 'That name is already taken on your side.',
  already: 'That soldier is already in a squad.', nosoldier: 'Soldier not found.', nopals: 'That squad no longer exists.', faction: 'That soldier serves in the other army.', full: `That squad is full (${PALS.maxMembers}).`,
  noinvite: 'This squad is private. You need an invitation.', invited: 'Already invited.', toomany: 'Too many open invitations. Wait for answers.', notleader: 'Only the squad leader can do that.',
  notmember: 'That soldier is not in your squad.', notin: 'You are not in a squad.', format: 'Orders could not be read.', stale: 'Those orders are too old. Try again.', op: 'Unknown order.',
};
const MOVE = { // vstup do družstva prošel, ale přesun k veliteli ne
  hurt: 'Your soldier is not on the line right now, so he was not moved beside the leader. When he is back, use Move next to a friend.',
  nofriend: 'The leader has no post on the line right now, so you were not moved.', full: 'There was no free place beside the leader, so you were not moved.',
};
const reason = (r) => (r.reason === 'cooldown' ? `Wait ${r.days} more day${r.days === 1 ? '' : 's'}.` : WHY[r.reason] || 'Not possible right now.');
const CSS = `.pals-sec{margin:10px 0 4px}.pals-row{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.08)}.pals-row>span:first-child{flex:1;min-width:0}.pals-row small{display:block;opacity:.7}
.pals-row button{flex:none;padding:6px 10px}.pals-tag{display:inline-block;padding:0 6px;border:1px solid currentColor;font-size:.75em;opacity:.8;margin-left:4px}.pals-tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.pals-tools input[type=text]{flex:1;min-width:120px}
.pals-badge{display:inline-flex;align-items:center;justify-content:center;border:2px solid #0e0d0c;box-sizing:border-box;flex:none}.pals-badge img{image-rendering:pixelated;object-fit:contain;width:auto;height:auto}
.pals-seg{display:flex;gap:4px}.pals-seg button{padding:6px 9px;font-size:.85em}.pals-seg button.on{border-color:#e0a040;color:var(--ink);box-shadow:0 0 6px #e0a04088}
.pals-pick{margin:8px 0}.pals-pick-top{display:flex;align-items:center;gap:10px;margin-bottom:8px}.pals-grid{display:flex;flex-wrap:wrap;gap:3px;max-height:150px;overflow:auto;padding:2px}.pals-sym{padding:0;border:2px solid transparent;background:none;line-height:0}.pals-sym.on{border-color:#e0a040;box-shadow:0 0 6px #e0a04088}.pals-cols{display:flex;gap:6px;margin-top:8px;flex-wrap:wrap}.pals-col{width:30px;height:30px;padding:0;border:2px solid #0e0d0c}.pals-col.on{outline:2px solid #e0a040;outline-offset:1px}.pals-head{display:flex;align-items:center;gap:10px}
.pals-roster{display:flex;flex-direction:column;gap:5px;margin:8px 0}.pals-mate{display:grid;grid-template-columns:48px 1fr auto;align-items:center;gap:10px;padding:4px 8px;background:rgba(0,0,0,.28);border:2px solid var(--pc,#524a3f);min-width:0;position:relative;min-height:56px}
.pals-mate canvas{width:48px;height:48px;image-rendering:pixelated;flex:none}.pals-mate .who{display:flex;flex-direction:column;min-width:0;gap:1px}.pals-mate b{font-size:.78em;line-height:1.15;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.pals-mate small{font-size:.6em;opacity:.65;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.pals-mate .star{color:#e0a040;font-size:.8em;margin-right:4px}.pals-mate.me{border-color:#e0a040}.pals-mate.free{display:flex;justify-content:center;border-style:dashed;opacity:.45;min-height:40px}.pals-mate.free span{font-size:.7em}
.pals-mate .act{min-width:74px;min-height:30px;display:flex}.pals-mate button{font-size:.6em;padding:4px 6px;margin:0;width:100%}
.pals-sug{list-style:none;margin:0;padding:0}.pals-sug li{padding:6px 8px;cursor:pointer;background:rgba(255,255,255,.06);margin-top:2px}`;

let mock = null, mockRoster = null;
export const resetPalsMock = () => { mock = null; };
function mockState(roster, soldiers) {
  if (mock && mockRoster === roster) return mock;
  mockRoster = roster;
  const list = (roster.pals || []).map((p) => ({ ...p, members: [...p.members], invites: Object.fromEntries((p.invites || []).map((h) => [h, roster.day])), log: [...(p.log || [])], fallen: [...(p.fallen || [])], renamed: p.renamed ?? -99 }));
  const sol = soldiers.filter((x) => x.handle && x.faction != null).map((x) => ({ handle: x.handle, name: x.name, faction: x.faction, pals: list.find((p) => p.members.includes(x.handle))?.id }));
  const cool = Object.fromEntries(soldiers.filter((x) => x.handle && x.palsCool != null).map((x) => [x.handle, x.palsCool])); // lhůta po odchodu z družstva
  mock = { day: roster.day, soldiers: sol, pals: { next: 1 + list.length, list, cool } };
  return mock;
}
export const palsMockState = () => mock;

export function openPals({ s, roster, soldiers, box, esc, toast, signInAsOwner, sendPals, onChange, onClose, drawSprite, results = [], refresh = null }) {
  let st = mockState(roster, soldiers);
  if (!document.getElementById('pals-css')) { const t = document.createElement('style'); t.id = 'pals-css'; t.textContent = CSS; document.head.appendChild(t); }
  // čekající příkaz (21. 12.): přežije zavření karty i reload; fronta ho potvrdí nebo odmítne (palsRes.n === n), do té doby se ukazuje místní pohled
  // 22. 12.: příkazů může čekat víc najednou; výsledky jsou v dávce karty (`palsLog`), karta se na ně sama ptá každých 45 s
  const PK = 'palsPending', all = () => { try { const o = JSON.parse(localStorage.getItem(PK) || '[]'); return Array.isArray(o) ? o : []; } catch { return []; } };
  let wait = all().filter((x) => x.h === s.handle && x.line), answer = '';
  const save = () => { try { localStorage.setItem(PK, JSON.stringify([...all().filter((x) => x.h !== s.handle), ...wait])); } catch { /* bez úložiště */ } };
  const replay = () => { mock = null; st = mockState(roster, soldiers); for (const x of [...confirmed, ...wait]) runCmd(st, s.handle, `${x.cmd}:${roster.day}`); };
  const confirmed = [];
  const settle = (res) => { // porovná čekající příkazy s výsledky fronty; vrací, jestli se něco změnilo
    const said = [], before = wait.length;
    wait = wait.filter((x) => {
      const r = res.find((y) => y.n === x.n);
      if (r) { if (r.ok) { confirmed.push(x); said.push(MOVE[r.move] ? `You are in the squad. ${MOVE[r.move]}` : 'The front confirmed your order.'); } else said.push(`The front refused your order. ${reason(r)}`); return false; }
      if (Date.now() - x.at > 20 * 60 * 1000) { said.push('The front has not answered one of your orders. If nothing changed, send it again.'); return false; }
      return true;
    });
    if (wait.length === before) return false;
    answer = [...new Set(said)].join(' '); save(); return true;
  };
  settle(results); if (wait.length || confirmed.length) replay();
  let q = '', sort = 'members', more = 20, emb = s.faction === 0 ? 'eagle-steel' : 'star-khaki', editBadge = false;
  const render = (msg = '') => {
    st.day = roster.day;
    const me = st.soldiers.find((x) => x.handle === s.handle) || (st.soldiers.push({ handle: s.handle, name: s.name, faction: s.faction }), st.soldiers.at(-1));
    const p = me.pals ? st.pals.list.find((z) => z.id === me.pals) : null;
    const nm = (h) => esc(st.soldiers.find((x) => x.handle === h)?.name || h);
    const sideName = (f) => (f === 0 ? 'Hegemony' : 'Concord');
    let h = (onClose ? '<button type="button" id="pals-back" class="pals-backbtn">\u2039 Back to soldier</button>' : '') + '<h3>Pals</h3>';
    if (msg) h += `<p><b>${esc(msg)}</b></p>`;
    if (answer) h += `<p><b>${esc(answer)}</b></p>`;
    if (!p) {
      const inv = st.pals.list.filter((z) => z.faction === s.faction && activeInvites(z, st.day).includes(s.handle));
      if (inv.length) h += '<div class="pals-sec"><b>You are invited</b></div>' + inv.map((z) => `<div class="pals-row"><span><b>${esc(z.name)}</b><small>led by ${nm(z.leader)} \u00b7 ${z.members.length}/${PALS.maxMembers}</small></span><button data-join="${esc(z.id)}">Join</button><button data-decline="${esc(z.id)}">No</button></div>`).join('');
      h += '<div class="pals-sec"><b>Find a squad</b></div><div class="pals-tools"><input id="pals-q" type="text" maxlength="30" placeholder="Search by name, leader or member" autocomplete="off" spellcheck="false">' +
        `</div><div class="pals-seg" id="pals-sort">${[['members', 'Most members'], ['new', 'Newest'], ['az', 'A to Z']].map(([k, l]) => `<button type="button" data-sort="${k}" class="${sort === k ? 'on' : ''}">${l}</button>`).join('')}</div><div id="pals-list"></div>`;
      h += '<div class="pals-sec"><b>Start your own</b></div><p class="muted">2 to 8 players on one side. Only a name and a shared diary tie you together: no chat, no duties.</p>' +
        `<div class="friend-pick"><input id="pals-name" type="text" maxlength="${PALS.maxName}" placeholder="Squad name" autocomplete="off" spellcheck="false"></div>` +
        `<div id="pals-pickbox">${pickerHtml(emb)}</div>` + '<label class="muted"><input id="pals-priv" type="checkbox"> Private: only invited friends can join</label><br><button id="pals-create" class="role"><b>Start a squad</b></button>';
    } else {
      const lead = p.leader === s.handle, inv = activeInvites(p, st.day);
      h += `<div class="pals-head">${badgeHtml(p.emblem || defaultEmblem(p.id), 52)}<p style="margin:0"><b>${esc(p.name)}</b> <span class="pals-tag">${sideName(p.faction)}</span><span class="pals-tag">${p.open ? 'open' : 'private'}</span><br><span class="muted">${p.members.length}/${PALS.maxMembers} soldiers \u00b7 since Day ${p.created}</span></p></div>`;
      if (lead) h += editBadge ? `<div id="pals-pickbox">${pickerHtml(emb)}</div><button id="pals-badge-save">Save badge</button> <button id="pals-badge-cancel">Cancel</button>` : '<p><button id="pals-badge-edit">Change badge</button></p>';
      const pc = FIELD_COL[(cleanEmblem(p.emblem) || defaultEmblem(p.id)).split('-')[1]][1];
      const tile = (m) => `<div class="pals-mate${m === s.handle ? ' me' : ''}" style="--pc:${pc}"><canvas width="32" height="32" data-sp="${esc(m)}"></canvas><div class="who"><b>${p.leader === m ? '<span class="star" title="Squad leader">\u2605</span>' : ''}${nm(m)}</b><small>@${esc(m)}</small></div><div class="act">${lead && m !== s.handle ? `<button data-kick="${esc(m)}">Send out</button>` : ''}</div></div>`;
      h += `<div class="pals-roster">${[...p.members].sort((a, b) => (b === p.leader) - (a === p.leader)).map(tile).join('')}${(p.members.length < PALS.maxMembers ? `<div class="pals-mate free"><span>${PALS.maxMembers - p.members.length} free places</span></div>` : '')}</div>`;
      if (inv.length) h += `<p class="muted">Invited, waiting: ${inv.map(nm).join(', ')}</p>`;
      if (lead) h += '<div class="pals-sec"><b>Invite a friend</b></div><div class="friend-pick"><input id="pals-inv" type="text" maxlength="31" placeholder="@friend\u2019s Instagram name" autocomplete="off" autocapitalize="off" spellcheck="false"><ul id="pals-sug" class="pals-sug" hidden></ul></div><p id="pals-invmsg" class="muted"></p>';
      if (p.fallen?.length) h += `<div class="pals-sec"><b>Wall of the fallen</b></div><p class="muted">${p.fallen.map((f) => `${esc(f.name)} (Day ${f.day})`).join(' \u00b7 ')}</p>`;
      if (p.log?.length) h += '<div class="pals-sec"><b>Squad diary</b></div>' + p.log.slice(-8).reverse().map((l) => `<p class="muted" style="margin:2px 0">Day ${l[0]}: ${esc(l[1])}</p>`).join('');
      if (lead) h += `<div class="pals-sec"></div><div class="friend-pick"><input id="pals-rename" type="text" maxlength="${PALS.maxName}" placeholder="New name (once a week)" autocomplete="off" spellcheck="false"></div><button id="pals-rn">Rename</button> <button id="pals-toggle">${p.open ? 'Make it private' : 'Make it open'}</button> `;
      h += '<button id="pals-leave">Leave the squad</button>';
    }
    if (wait.length) h += `<p class="muted"><b>Waiting for the front.</b> ${wait.length > 1 ? `${wait.length} orders are` : 'Your order is'} sent. The front usually answers in 5 to 10 minutes and this card then shows if it was confirmed. You can close the card: the answer will be here when you come back.</p>`;
    h += '<p class="muted">' + (live() ? 'Live: orders go to the front and the map updates in 5 to 10 minutes.' : 'Preview only: nothing is sent, nothing is saved.') + '</p>';
    box.innerHTML = h; box.hidden = false;
    const g = (id) => box.querySelector('#' + id);
    if (g('pals-back')) g('pals-back').onclick = onClose;
    const done = (r, ok) => { onChange?.(); render(r.ok ? ok : reason(r)); };
    const act = (cmd, fn, ok) => async () => {
      if (live()) { // předem zkontrolovat proti skutečnému stavu a odmítnutí vysvětlit hned (žádné tiché selhání), pak odeslat
        const r = fn(); // okamžitě upravený místní pohled (družstvo je na kartě hned), front to potvrdí do ~5 min
        if (!r.ok) { render(reason(r)); return; }
        const o = await signInAsOwner(s, toast).catch(() => null); if (!o) { replay(); render(); return; }
        if (wait.length >= 11) { replay(); render('Too many orders are waiting. Let the front answer first.'); return; }
        const sent = await sendPals(o, cmd, roster.day, wait).catch(() => false);
        if (!sent) { replay(); render('Orders could not be sent. Try again.'); return; }
        wait.push({ h: s.handle, cmd, n: sent.n, line: sent.line, at: Date.now() }); save(); answer = '';
        toast('Orders sent. The front usually answers in 5 to 10 minutes.', 8000);
        watch(); render(ok); return; }
      done(fn(), ok);
    };
    // hledání: filtruje otevřená družstva vlastní strany (název, vedoucí, člen); plná družstva jsou vidět, ale nejdou vybrat
    const list = g('pals-list');
    if (list) {
      const paint = () => {
        const k = q.trim().toLowerCase();
        let rows = st.pals.list.filter((z) => z.faction === s.faction && z.open);
        if (k) rows = rows.filter((z) => z.name.toLowerCase().includes(k) || z.members.some((m) => m.toLowerCase().includes(k) || (st.soldiers.find((x) => x.handle === m)?.name || '').toLowerCase().includes(k)));
        rows.sort(sort === 'az' ? (a, b) => a.name.localeCompare(b.name) : sort === 'new' ? (a, b) => b.created - a.created : (a, b) => b.members.length - a.members.length);
        const shown = rows.slice(0, more);
        list.innerHTML = shown.length ? shown.map((z) => `<div class="pals-row"><span><b>${esc(z.name)}</b><small>${z.members.length}/${PALS.maxMembers} \u00b7 led by ${nm(z.leader)} \u00b7 since Day ${z.created}</small></span>${z.members.length >= PALS.maxMembers ? '<span class="muted">full</span>' : `<button data-join="${esc(z.id)}">Join</button>`}</div>`).join('') + (rows.length > shown.length ? `<p><button id="pals-more">Show more (${rows.length - shown.length})</button></p>` : '')
          : `<p class="muted">${k ? 'No open squad matches that.' : 'No open squads on your side yet. Start the first one below.'}</p>`;
        list.querySelectorAll('[data-join]').forEach((b) => b.addEventListener('click', act(`join|${b.dataset.join}`, () => joinPals(st, s.handle, { id: b.dataset.join }), 'You joined the squad.')));
        list.querySelector('#pals-more')?.addEventListener('click', () => { more += 20; paint(); });
      };
      paint();
      g('pals-q').value = q;
      g('pals-q').addEventListener('input', (e) => { q = e.target.value; more = 20; paint(); });
      box.querySelectorAll('[data-sort]').forEach((b) => b.addEventListener('click', () => { sort = b.dataset.sort; box.querySelectorAll('[data-sort]').forEach((x) => x.classList.toggle('on', x === b)); paint(); }));
    }
    box.querySelectorAll('[data-join]').forEach((b) => { if (!list?.contains(b)) b.addEventListener('click', act(`join|${b.dataset.join}`, () => joinPals(st, s.handle, { id: b.dataset.join }), 'You joined the squad.')); });
    box.querySelectorAll('[data-decline]').forEach((b) => b.addEventListener('click', act(`decline|${b.dataset.decline}`, () => declinePals(st, s.handle, b.dataset.decline), 'Invitation declined.')));
    g('pals-create')?.addEventListener('click', () => { const n = g('pals-name').value, pv = g('pals-priv').checked; act(`create|${n}|${pv ? 'closed' : 'open'}.${emb}`, () => createPals(st, s.handle, n, { open: !pv, emblem: emb }), 'Squad started.')(); });
    const bindPick = () => {
      const pb = g('pals-pickbox'); if (!pb) return;
      const redraw = () => { pb.innerHTML = pickerHtml(emb); bindPick(); };
      pb.querySelectorAll('[data-sym]').forEach((b) => b.addEventListener('click', () => { emb = `${b.dataset.sym}-${emb.split('-')[1]}`; redraw(); }));
      pb.querySelectorAll('[data-col]').forEach((b) => b.addEventListener('click', () => { emb = `${emb.split('-')[0]}-${b.dataset.col}`; redraw(); }));
    };
    bindPick();
    if (drawSprite) box.querySelectorAll('canvas[data-sp]').forEach((cv) => drawSprite(cv, cv.dataset.sp));
    g('pals-badge-edit')?.addEventListener('click', () => { editBadge = true; emb = p.emblem || defaultEmblem(p.id); render(); });
    g('pals-badge-cancel')?.addEventListener('click', () => { editBadge = false; render(); });
    g('pals-badge-save')?.addEventListener('click', () => { editBadge = false; act(`emblem|${emb}`, () => emblemPals(st, s.handle, emb), 'New badge.')(); });
    g('pals-leave')?.addEventListener('click', act('leave', () => leavePals(st, s.handle), 'You left the squad.'));
    box.querySelectorAll('[data-kick]').forEach((b) => b.addEventListener('click', act(`kick|${b.dataset.kick}`, () => kickPals(st, s.handle, b.dataset.kick), 'Sent out.')));
    box.querySelectorAll('[data-lead]').forEach((b) => b.addEventListener('click', act(`lead|${b.dataset.lead}`, () => passLead(st, s.handle, b.dataset.lead), 'Command passed.')));
    g('pals-toggle')?.addEventListener('click', () => { const open = !p.open; act(`open|${open ? 1 : 0}`, () => setOpen(st, s.handle, open), open ? 'The squad is open.' : 'The squad is private.')(); });
    g('pals-rn')?.addEventListener('click', () => { const n = g('pals-rename').value; act(`rename|${n}`, () => renamePals(st, s.handle, n), 'Renamed.')(); });
    // pozvánka jménem: našeptávač z vojáků vlastní strany, kteří ještě nejsou v družstvu (stejný vzor jako „Move next to a friend“)
    const inp = g('pals-inv');
    if (inp) {
      const ul = g('pals-sug'), msg = g('pals-invmsg');
      const free = (x) => x.faction === s.faction && x.handle && x.handle !== s.handle && !x.pals;
      const send = (x) => act(`invite|${x.handle}`, () => invitePals(st, s.handle, x.handle), `Invitation sent to ${x.name}.`)();
      inp.addEventListener('input', () => {
        const k = inp.value.trim().toLowerCase().replace(/^@/, ''); ul.innerHTML = ''; msg.textContent = '';
        if (k.length < 2) { ul.hidden = true; return; }
        const hits = st.soldiers.filter((x) => free(x) && x.handle.toLowerCase().includes(k)).sort((a, b) => (b.handle.toLowerCase().startsWith(k)) - (a.handle.toLowerCase().startsWith(k))).slice(0, 6);
        for (const x of hits) { const li = document.createElement('li'); li.innerHTML = `<b>@${esc(x.handle)}</b> <span class="muted">${esc(x.name)}</span>`; li.onpointerdown = (e) => { e.preventDefault(); send(x); }; ul.appendChild(li); }
        if (!hits.length) { const o = st.soldiers.find((x) => x.handle?.toLowerCase() === k); msg.textContent = !o ? 'No soldier with that name. Check the spelling.' : o.handle === s.handle ? 'That is you, soldier.' : o.faction !== s.faction ? 'That soldier serves in the other army.' : 'That soldier is already in a squad.'; }
        ul.hidden = !hits.length;
      });
    }
  };
  // dokud je karta otevřená a něco čeká, ptát se na výsledek (jen malá dávka karty, bez obnovení stránky)
  const watch = () => {
    clearInterval(box._palsWatch);
    if (!refresh || !live() || !wait.length) return;
    box._palsWatch = setInterval(async () => {
      if (box.hidden || !box.isConnected || !wait.length) { clearInterval(box._palsWatch); return; }
      const rec = await refresh().catch(() => null);
      if (box.hidden || !settle(rec?.palsLog || [])) return;
      toast(answer, 8000);
      if (!box.contains(document.activeElement) || !document.activeElement.value) { replay(); render(); }
    }, 45000);
  };
  watch();
  render();
}
