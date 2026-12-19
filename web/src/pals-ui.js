// Družstva hráčů („Pals“) na kartě vojáka, NÁVRH 19. 12. 2026: jen vývojový náhled (/?palsui=1 = zkoušení v paměti prohlížeče přes engine/pals.js, nic se neodesílá;
// /?palsui=live = skutečné odeslání do profilu, to zatím pravidla Firestore nepovolí). V živé hře se tlačítko nezobrazí.
// Pravidla a data: engine/pals.js, docs/MECHANICS.md 2026-12-19.
import { createPals, joinPals, leavePals, kickPals, passLead, setOpen, renamePals, PALS } from '../../engine/pals.js';

export const palsUiOn = () => !!import.meta.env.DEV && new URLSearchParams(location.search).has('palsui');
const live = () => new URLSearchParams(location.search).get('palsui') === 'live';
const WHY = {
  length: 'A name needs 3 to 24 characters.', chars: 'Use letters, numbers, spaces, apostrophes and dashes.', banned: 'Pick another name.', taken: 'That name is already taken on your side.',
  already: 'You are already in a squad.', nosoldier: 'Soldier not found.', nopals: 'That squad no longer exists.', faction: 'That squad is on the other side.', full: `That squad is full (${PALS.maxMembers}).`,
  code: 'That invite code does not match.', notleader: 'Only the squad leader can do that.', notmember: 'That soldier is not in your squad.', notin: 'You are not in a squad.',
  format: 'Orders could not be read.', stale: 'Those orders are too old. Try again.', op: 'Unknown order.',
};
const reason = (r) => (r.reason === 'cooldown' ? `Wait ${r.days} more day${r.days === 1 ? '' : 's'}.` : WHY[r.reason] || 'Not possible right now.');

// Zkoušení v paměti: stav sestavený z rosteru a z toho, co se v tomto okně udělalo (pole družstev na vojácích web nemá, drží se tady)
let mock = null;
function mockState(roster, soldiers) {
  if (mock) return mock;
  const list = (roster.pals || []).map((p) => ({ ...p, members: [...p.members], log: [...(p.log || [])], fallen: [...(p.fallen || [])], renamed: -99 }));
  const sol = soldiers.filter((x) => x.handle && x.faction != null).map((x) => ({ handle: x.handle, name: x.name, faction: x.faction, pals: list.find((p) => p.members.includes(x.handle))?.id }));
  mock = { day: roster.day, soldiers: sol, pals: { next: 1 + list.length, list, cool: {} } };
  return mock;
}

export function openPals({ s, roster, soldiers, box, esc, toast, signInAsOwner, sendPals }) {
  const st = mockState(roster, soldiers);
  const render = (msg = '') => {
    const me = st.soldiers.find((x) => x.handle === s.handle) || (st.soldiers.push({ handle: s.handle, name: s.name, faction: s.faction }), st.soldiers.at(-1));
    const p = me.pals ? st.pals.list.find((q) => q.id === me.pals) : null;
    const nm = (h) => esc(st.soldiers.find((x) => x.handle === h)?.name || h);
    let h = '<h3>Pals</h3>';
    if (msg) h += `<p><b>${esc(msg)}</b></p>`;
    if (!p) {
      h += '<p class="muted">A squad is 2 to 8 players on the same side. Only the name and a shared diary tie you together. No chat, no rules to follow.</p>' +
        `<div class="friend-pick"><input id="pals-name" type="text" maxlength="${PALS.maxName}" placeholder="Squad name" autocomplete="off" spellcheck="false"></div>` +
        '<label class="muted"><input id="pals-priv" type="checkbox"> Private (join by invite code only)</label><br><button id="pals-create" class="role"><b>Start a squad</b></button>' +
        '<p class="muted">Or join one:</p><ul class="pals-open">';
      const open = st.pals.list.filter((q) => q.faction === s.faction && q.open && q.members.length < PALS.maxMembers);
      h += open.length ? open.map((q) => `<li><b>${esc(q.name)}</b> <span class="muted">${q.members.length}/${PALS.maxMembers}</span> <button data-join="${esc(q.id)}">Join</button></li>`).join('') : '<li class="muted">No open squads on your side yet.</li>';
      h += '</ul><div class="friend-pick"><input id="pals-code" type="text" maxlength="14" placeholder="Invite code (P1-ABCDE12345)" autocomplete="off" spellcheck="false"></div><button id="pals-joincode" class="role"><b>Join with a code</b></button>';
    } else {
      const lead = p.leader === s.handle;
      h += `<p><b>${esc(p.name)}</b> <span class="muted">${p.members.length}/${PALS.maxMembers} \u00b7 ${p.open ? 'open' : 'private'}${p.open || !lead ? '' : ' \u00b7 invite code is shown to you only'}</span></p><ul class="pals-members">`;
      h += p.members.map((m) => `<li>${p.leader === m ? '\u2605 ' : ''}${nm(m)}${lead && m !== s.handle ? ` <button data-kick="${esc(m)}">Send out</button> <button data-lead="${esc(m)}">Give command</button>` : ''}</li>`).join('') + '</ul>';
      if (p.fallen?.length) h += `<p class="muted">Wall of the fallen: ${p.fallen.map((f) => `${esc(f.name)}`).join(', ')}</p>`;
      if (p.log?.length) h += '<p class="muted">Diary</p><ul class="pals-log">' + p.log.slice(-8).reverse().map((l) => `<li class="muted">${esc(l[1])}</li>`).join('') + '</ul>';
      if (lead) h += `<div class="friend-pick"><input id="pals-rename" type="text" maxlength="${PALS.maxName}" placeholder="New name (once a week)" autocomplete="off" spellcheck="false"></div><button id="pals-rn">Rename</button> <button id="pals-toggle">${p.open ? 'Make it private' : 'Make it open'}</button>`;
      h += ' <button id="pals-leave">Leave the squad</button>';
    }
    h += '<p class="muted">' + (live() ? 'Live mode: orders go to the front.' : 'Preview only: nothing is sent, nothing is saved.') + '</p>';
    box.innerHTML = h; box.hidden = false;
    const done = (r, ok) => { if (!r.ok) { render(reason(r)); return; } render(ok); if (r.invite) box.insertAdjacentHTML('afterbegin', `<p><b>Invite code: ${esc(r.invite)}</b><br><span class="muted">Only you see it. Share it with the friends you want.</span></p>`); };
    const act = (cmd, fn, ok) => async () => { if (live()) { const o = await signInAsOwner(s, toast).catch(() => null); if (!o) return; const sent = await sendPals(o, cmd, roster.day).catch(() => false); render(sent ? 'Orders sent. The front reads them every 5 minutes.' : 'Orders could not be sent.'); return; } done(fn(), ok); };
    const g = (id) => box.querySelector('#' + id);
    st.day = roster.day;
    g('pals-create')?.addEventListener('click', () => { const n = g('pals-name').value, pv = g('pals-priv').checked; act(`create|${n}|${pv ? 'closed' : 'open'}`, () => createPals(st, s.handle, n, { open: !pv }), 'Squad started.')(); });
    box.querySelectorAll('[data-join]').forEach((b) => b.addEventListener('click', () => act(`join|${b.dataset.join}|`, () => joinPals(st, s.handle, { id: b.dataset.join }), 'You joined the squad.')()));
    g('pals-joincode')?.addEventListener('click', () => { const c = g('pals-code').value; act(`join|invite|${c.toUpperCase()}`, () => joinPals(st, s.handle, { code: c }), 'You joined the squad.')(); });
    g('pals-leave')?.addEventListener('click', act('leave', () => leavePals(st, s.handle), 'You left the squad.'));
    box.querySelectorAll('[data-kick]').forEach((b) => b.addEventListener('click', act(`kick|${b.dataset.kick}`, () => kickPals(st, s.handle, b.dataset.kick), 'Sent out.')));
    box.querySelectorAll('[data-lead]').forEach((b) => b.addEventListener('click', act(`lead|${b.dataset.lead}`, () => passLead(st, s.handle, b.dataset.lead), 'Command passed.')));
    g('pals-toggle')?.addEventListener('click', () => { const open = !p.open; act(`open|${open ? 1 : 0}`, () => setOpen(st, s.handle, open), open ? 'The squad is open.' : 'The squad is private.')(); });
    g('pals-rn')?.addEventListener('click', () => { const n = g('pals-rename').value; act(`rename|${n}`, () => renamePals(st, s.handle, n), 'Renamed.')(); });
  };
  render();
}
