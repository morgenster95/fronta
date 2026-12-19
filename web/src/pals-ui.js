// Družstva hráčů („Pals“) na kartě vojáka, NÁVRH 19. 12. 2026: jen vývojový náhled (/?palsui=1 = zkoušení v paměti prohlížeče přes engine/pals.js, nic se neodesílá;
// /?palsui=live = skutečné odeslání do profilu). V živé hře se tlačítko nezobrazí. Stejný modul běží i v klikací ukázce pro uživatele (marketing/pals-demo).
// Pravidla a data: engine/pals.js, docs/MECHANICS.md 2026-12-19. Okno: pozvánky pro mě, hledání družstev (název, vedoucí, člen; řazení), založení, vlastní družstvo.
import { createPals, joinPals, leavePals, kickPals, passLead, setOpen, renamePals, invitePals, declinePals, activeInvites, PALS } from '../../engine/pals.js';

export const palsUiOn = () => !!import.meta.env.DEV && new URLSearchParams(location.search).has('palsui');
const live = () => typeof location !== 'undefined' && new URLSearchParams(location.search).get('palsui') === 'live';
const WHY = {
  length: 'A name needs 3 to 24 characters.', chars: 'Use letters, numbers, spaces, apostrophes and dashes.', banned: 'Pick another name.', taken: 'That name is already taken on your side.',
  already: 'That soldier is already in a squad.', nosoldier: 'Soldier not found.', nopals: 'That squad no longer exists.', faction: 'That soldier serves in the other army.', full: `That squad is full (${PALS.maxMembers}).`,
  noinvite: 'This squad is private. You need an invitation.', invited: 'Already invited.', toomany: 'Too many open invitations. Wait for answers.', notleader: 'Only the squad leader can do that.',
  notmember: 'That soldier is not in your squad.', notin: 'You are not in a squad.', format: 'Orders could not be read.', stale: 'Those orders are too old. Try again.', op: 'Unknown order.',
};
const reason = (r) => (r.reason === 'cooldown' ? `Wait ${r.days} more day${r.days === 1 ? '' : 's'}.` : WHY[r.reason] || 'Not possible right now.');
const CSS = `.pals-sec{margin:10px 0 4px}.pals-row{display:flex;align-items:center;gap:8px;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.08)}.pals-row>span:first-child{flex:1;min-width:0}.pals-row small{display:block;opacity:.7}
.pals-row button{flex:none;padding:6px 10px}.pals-tag{display:inline-block;padding:0 6px;border:1px solid currentColor;font-size:.75em;opacity:.8;margin-left:4px}.pals-tools{display:flex;gap:8px;flex-wrap:wrap;align-items:center}.pals-tools input[type=text]{flex:1;min-width:120px}
.pals-sug{list-style:none;margin:0;padding:0}.pals-sug li{padding:6px 8px;cursor:pointer;background:rgba(255,255,255,.06);margin-top:2px}`;

let mock = null;
export const resetPalsMock = () => { mock = null; };
function mockState(roster, soldiers) {
  if (mock) return mock;
  const list = (roster.pals || []).map((p) => ({ ...p, members: [...p.members], invites: Object.fromEntries((p.invites || []).map((h) => [h, roster.day])), log: [...(p.log || [])], fallen: [...(p.fallen || [])], renamed: -99 }));
  const sol = soldiers.filter((x) => x.handle && x.faction != null).map((x) => ({ handle: x.handle, name: x.name, faction: x.faction, pals: list.find((p) => p.members.includes(x.handle))?.id }));
  mock = { day: roster.day, soldiers: sol, pals: { next: 1 + list.length, list, cool: {} } };
  return mock;
}
export const palsMockState = () => mock;

export function openPals({ s, roster, soldiers, box, esc, toast, signInAsOwner, sendPals, onChange }) {
  const st = mockState(roster, soldiers);
  if (!document.getElementById('pals-css')) { const t = document.createElement('style'); t.id = 'pals-css'; t.textContent = CSS; document.head.appendChild(t); }
  let q = '', sort = 'members', more = 20;
  const render = (msg = '') => {
    st.day = roster.day;
    const me = st.soldiers.find((x) => x.handle === s.handle) || (st.soldiers.push({ handle: s.handle, name: s.name, faction: s.faction }), st.soldiers.at(-1));
    const p = me.pals ? st.pals.list.find((z) => z.id === me.pals) : null;
    const nm = (h) => esc(st.soldiers.find((x) => x.handle === h)?.name || h);
    const sideName = (f) => (f === 0 ? 'Hegemony' : 'Concord');
    let h = '<h3>Pals</h3>';
    if (msg) h += `<p><b>${esc(msg)}</b></p>`;
    if (!p) {
      const inv = st.pals.list.filter((z) => z.faction === s.faction && activeInvites(z, st.day).includes(s.handle));
      if (inv.length) h += '<div class="pals-sec"><b>You are invited</b></div>' + inv.map((z) => `<div class="pals-row"><span><b>${esc(z.name)}</b><small>led by ${nm(z.leader)} \u00b7 ${z.members.length}/${PALS.maxMembers}</small></span><button data-join="${esc(z.id)}">Join</button><button data-decline="${esc(z.id)}">No</button></div>`).join('');
      h += '<div class="pals-sec"><b>Find a squad</b></div><div class="pals-tools"><input id="pals-q" type="text" maxlength="30" placeholder="Search by name, leader or member" autocomplete="off" spellcheck="false">' +
        `<select id="pals-sort"><option value="members"${sort === 'members' ? ' selected' : ''}>Most members</option><option value="new"${sort === 'new' ? ' selected' : ''}>Newest</option><option value="az"${sort === 'az' ? ' selected' : ''}>A to Z</option></select></div><div id="pals-list"></div>`;
      h += '<div class="pals-sec"><b>Start your own</b></div><p class="muted">2 to 8 players on one side. Only a name and a shared diary tie you together: no chat, no duties.</p>' +
        `<div class="friend-pick"><input id="pals-name" type="text" maxlength="${PALS.maxName}" placeholder="Squad name" autocomplete="off" spellcheck="false"></div>` +
        '<label class="muted"><input id="pals-priv" type="checkbox"> Private: only invited friends can join</label><br><button id="pals-create" class="role"><b>Start a squad</b></button>';
    } else {
      const lead = p.leader === s.handle, inv = activeInvites(p, st.day);
      h += `<p><b>${esc(p.name)}</b> <span class="pals-tag">${sideName(p.faction)}</span><span class="pals-tag">${p.open ? 'open' : 'private'}</span><br><span class="muted">${p.members.length}/${PALS.maxMembers} soldiers \u00b7 since Day ${p.created}</span></p>`;
      h += p.members.map((m) => `<div class="pals-row"><span>${p.leader === m ? '\u2605 ' : ''}${nm(m)}${m === s.handle ? ' <small>you</small>' : ''}</span>${lead && m !== s.handle ? `<button data-kick="${esc(m)}">Send out</button><button data-lead="${esc(m)}">Give command</button>` : ''}</div>`).join('');
      if (inv.length) h += `<p class="muted">Invited, waiting: ${inv.map(nm).join(', ')}</p>`;
      if (lead) h += '<div class="pals-sec"><b>Invite a friend</b></div><div class="friend-pick"><input id="pals-inv" type="text" maxlength="31" placeholder="@friend\u2019s Instagram name" autocomplete="off" autocapitalize="off" spellcheck="false"><ul id="pals-sug" class="pals-sug" hidden></ul></div><p id="pals-invmsg" class="muted"></p>';
      if (p.fallen?.length) h += `<div class="pals-sec"><b>Wall of the fallen</b></div><p class="muted">${p.fallen.map((f) => `${esc(f.name)} (Day ${f.day})`).join(' \u00b7 ')}</p>`;
      if (p.log?.length) h += '<div class="pals-sec"><b>Squad diary</b></div>' + p.log.slice(-8).reverse().map((l) => `<p class="muted" style="margin:2px 0">Day ${l[0]}: ${esc(l[1])}</p>`).join('');
      if (lead) h += `<div class="pals-sec"></div><div class="friend-pick"><input id="pals-rename" type="text" maxlength="${PALS.maxName}" placeholder="New name (once a week)" autocomplete="off" spellcheck="false"></div><button id="pals-rn">Rename</button> <button id="pals-toggle">${p.open ? 'Make it private' : 'Make it open'}</button> `;
      h += '<button id="pals-leave">Leave the squad</button>';
    }
    h += '<p class="muted">' + (live() ? 'Live: orders go to the front and the map updates in about 5 minutes.' : 'Preview only: nothing is sent, nothing is saved.') + '</p>';
    box.innerHTML = h; box.hidden = false;
    const g = (id) => box.querySelector('#' + id);
    const done = (r, ok) => { onChange?.(); render(r.ok ? ok : reason(r)); };
    const act = (cmd, fn, ok) => async () => {
      if (live()) { const o = await signInAsOwner(s, toast).catch(() => null); if (!o) return; const sent = await sendPals(o, cmd, roster.day).catch(() => false); render(sent ? 'Orders sent. The front reads them every 5 minutes.' : 'Orders could not be sent.'); return; }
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
      g('pals-sort').addEventListener('change', (e) => { sort = e.target.value; paint(); });
    }
    box.querySelectorAll('[data-join]').forEach((b) => { if (!list?.contains(b)) b.addEventListener('click', act(`join|${b.dataset.join}`, () => joinPals(st, s.handle, { id: b.dataset.join }), 'You joined the squad.')); });
    box.querySelectorAll('[data-decline]').forEach((b) => b.addEventListener('click', act(`decline|${b.dataset.decline}`, () => declinePals(st, s.handle, b.dataset.decline), 'Invitation declined.')));
    g('pals-create')?.addEventListener('click', () => { const n = g('pals-name').value, pv = g('pals-priv').checked; act(`create|${n}|${pv ? 'closed' : 'open'}`, () => createPals(st, s.handle, n, { open: !pv }), 'Squad started.')(); });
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
  render();
}
