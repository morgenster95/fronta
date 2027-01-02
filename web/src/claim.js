// Převzetí vojáka: přihlášení Googlem → kód ENLIST-XXXX → hráč ho napíše jako komentář na IG → ingest spáruje.
// Firebase se načte až při kliknutí (nezatěžuje první načtení mapy). Konfigurace v web/src/firebase-config.js.
import { firebaseConfig, claimEnabled } from './firebase-config.js';

const IN_APP = /Instagram|FBAN|FBAV|FB_IAB|Line\/|Twitter/i;

// Firebase se stahuje až při kliknutí; než se stáhne, prohlížeč už nemusí brát okno přihlášení jako reakci na klik a zablokuje ho
// (dřív: „Sign-in failed“ při prvním kliknutí, na druhé fungovalo). Proto: stažení začne už při stisku (warmAuth na pointerdown)
// a zablokované okno nahradí přesměrování na Google (authDomain = doména webu, takže funguje všude) s návratem na kartu.
export function warmAuth() {
  if (!claimEnabled || !firebaseConfig.apiKey) return;
  import('firebase/app').catch(() => {});
  import('firebase/auth').catch(() => {});
}

// Návod místo hlášky (2. 1.): v prohlížeči uvnitř Instagramu hráči brali zkopírovaný odkaz za kód a psali ho do komentáře.
const BTN = 'display:block;width:100%;min-height:46px;margin-top:10px;font:inherit;font-weight:bold;cursor:pointer;border:2px solid #d9a441;';
const step = (n, h) => `<div style="display:flex;gap:12px;align-items:flex-start;margin:14px 0"><b style="flex:none;width:30px;height:30px;line-height:30px;text-align:center;background:#d9a441;color:#1b1611">${n}</b><div style="line-height:1.45">${h}</div></div>`;
// okno přes celou stránku: nadpis, text, tlačítko na zkopírování (value) a zavření
function guideWindow({ title, body, value, copyLabel, doneLabel }) {
  document.getElementById('claim-guide')?.remove();
  const d = document.createElement('div');
  d.id = 'claim-guide';
  d.setAttribute('role', 'dialog');
  d.setAttribute('aria-modal', 'true');
  d.setAttribute('aria-label', title);
  d.style.cssText = 'position:fixed;inset:0;z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px;background:rgba(12,10,8,.86)';
  d.innerHTML = `<div style="max-width:400px;width:100%;max-height:100%;overflow:auto;box-sizing:border-box;padding:20px;background:#1b1611;color:#eadfc4;border:3px solid #d9a441;font-size:16px">
    <div style="font-size:21px;font-weight:bold;color:#d9a441;line-height:1.25">${title}</div>${body}
    <button type="button" data-copy style="${BTN}background:#d9a441;color:#1b1611">${copyLabel}</button>
    <button type="button" data-close style="${BTN}background:none;color:#eadfc4">Close</button></div>`;
  const copy = d.querySelector('[data-copy]');
  const copied = () => { copy.textContent = doneLabel; };
  copy.onclick = async () => {
    try { await navigator.clipboard.writeText(value); copied(); } catch { // starší prohlížeče v aplikacích: text ukázat a označit
      let f = d.querySelector('input');
      if (!f) { f = document.createElement('input'); f.readOnly = true; f.value = value; f.style.cssText = 'width:100%;box-sizing:border-box;margin-top:10px;padding:10px;font:inherit;background:#2b2722;color:#eadfc4;border:2px solid #6b5d45'; copy.before(f); }
      f.focus(); f.select(); f.setSelectionRange(0, value.length);
      if (document.execCommand?.('copy')) copied(); else copy.textContent = 'Hold the text above to copy it';
    }
  };
  d.querySelector('[data-close]').onclick = () => d.remove();
  d.onclick = (e) => { if (e.target === d) d.remove(); };
  document.body.append(d);
}
function showOpenInBrowser(link, param) {
  const claim = param === 'claim', name = /iPhone|iPad|iPod/.test(navigator.userAgent) ? 'Safari' : 'Chrome';
  guideWindow({
    title: claim ? 'You do not have your code yet' : 'Open this page in your browser',
    body: `<p style="margin:10px 0 0;line-height:1.45">Google sign-in does not work inside this app.</p>
    ${step(1, `Tap <b>•••</b> at the top and choose <b>Open in browser</b>. Or copy the link below and paste it into <b>${name}</b>.`)}
    ${step(2, claim ? 'Tap <b>This is me: claim</b> there and sign in with Google. You get a code like <b style="white-space:nowrap">ENLIST-AB12</b>.' : 'Sign in there with Google and go on.')}
    ${claim ? step(3, 'Comment that code on Instagram. <b>Do not comment the link.</b>') : ''}`,
    value: link, copyLabel: 'Copy link', doneLabel: `Link copied. Paste it into ${name}`,
  });
}

// Přihlášení Googlem (sdílené pro převzetí i převelení). Vrací { app, user } nebo null.
async function signIn(soldier, toast, param = 'claim') {
  const back = soldier ? `${location.origin}/?s=${encodeURIComponent(soldier.handle)}&${param}=1` : `${location.origin}/?${param}=1`;
  if (!claimEnabled || !firebaseConfig.apiKey) {
    toast('Claiming opens soon. Your soldier is safe in the trench.');
    return null;
  }
  // Google přihlášení v prohlížeči uvnitř Instagramu nefunguje (disallowed_useragent)
  if (IN_APP.test(navigator.userAgent)) {
    showOpenInBrowser(back, param);
    return null;
  }
  const { initializeApp, getApps } = await import('firebase/app');
  const { getAuth, GoogleAuthProvider, signInWithPopup, signInWithRedirect, getRedirectResult } = await import('firebase/auth');
  const app = getApps()[0] || initializeApp(firebaseConfig);
  const auth = getAuth(app);
  const provider = new GoogleAuthProvider();
  let user = auth.currentUser;
  if (!user) {
    const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
    try {
      // v PWA na ploše iPhonu popup nejde → redirect (authDomain musí být doména, na které web běží!)
      if (standalone) {
        await signInWithRedirect(auth, provider);
        return null;
      }
      user = (await signInWithPopup(auth, provider)).user;
    } catch (e) {
      if (e?.code === 'auth/popup-blocked' || e?.code === 'auth/cancelled-popup-request') {
        try { localStorage.setItem('mi.auth', '1'); } catch {}
        history.replaceState(null, '', back); // po návratu z Google pokračuje stejná akce na kartě (?claim=1 / ?account=1)
        await signInWithRedirect(auth, provider);
        return null;
      }
      const r = await getRedirectResult(auth).catch(() => null);
      user = r?.user;
      if (!user) {
        toast('Sign-in failed. Try again.');
        return null;
      }
    }
  }
  try { localStorage.setItem('mi.auth', '1'); } catch {} // příště se při otevření karty zjistí, čí voják je můj
  mine = { known: false };
  return { app, user };
}

// Přihlášený účet na tomhle zařízení: { email, handle, pending } nebo undefined (nepřihlášen / nevíme).
// handle = převzatý voják (null = žádný), pending = voják čekající na kód z Instagramu.
// Firebase se načte jen tomu, kdo se na tomhle zařízení někdy přihlásil.
let mine = { known: false };
export async function myAccount() {
  if (import.meta.env.DEV) { const as = new URLSearchParams(location.search).get('as'); if (as) return { handle: as, email: 'dev' }; } // jen dev server: náhled karty majitele (?as=handle)
  if (mine.known) return mine.account;
  let flag = null;
  try { flag = localStorage.getItem('mi.auth'); } catch {}
  if (!flag || !claimEnabled || !firebaseConfig.apiKey) return undefined;
  try {
    const { initializeApp, getApps } = await import('firebase/app');
    const { getAuth } = await import('firebase/auth');
    const app = getApps()[0] || initializeApp(firebaseConfig);
    const auth = getAuth(app);
    await auth.authStateReady();
    const user = auth.currentUser;
    if (!user) {
      try { localStorage.removeItem('mi.auth'); } catch {}
      mine = { known: true, account: undefined };
      return undefined;
    }
    const { getFirestore, doc, getDoc } = await import('firebase/firestore');
    const c = await getDoc(doc(getFirestore(app), 'claims', user.uid));
    const d = c.exists() ? c.data() : null;
    // dopis domů: den posledního odeslaného dopisu z profilu (platí na všech zařízeních)
    const pr = d?.status === 'done' ? await getDoc(doc(getFirestore(app), 'profiles', user.uid)).catch(() => null) : null;
    const account = { email: user.email || 'Google account', handle: d?.status === 'done' ? d.handle : null, pending: d?.status === 'pending' ? d.handle : null, letterDay: pr?.exists() ? pr.data().letterDay ?? null : null };
    mine = { known: true, account };
    return account;
  } catch (e) {
    console.warn('account check failed', e);
    return undefined;
  }
}

// Jen přihlášení (bez převzetí): true = přihlášen; v PWA na iPhonu odejde na redirect a vrátí se na kartu
export async function signInHere(soldier, toast) {
  return !!(await signIn(soldier, toast, 'account'));
}

export async function signOutHere() {
  const { getApps } = await import('firebase/app');
  const { getAuth, signOut } = await import('firebase/auth');
  const app = getApps()[0];
  if (app) await signOut(getAuth(app));
  try { localStorage.removeItem('mi.auth'); } catch {}
  mine = { known: true, account: undefined };
}

export async function startClaim(soldier, theme, toast) {
  const s = await signIn(soldier, toast, 'claim');
  if (!s) return;
  const { getFirestore, doc, getDoc, setDoc, serverTimestamp } = await import('firebase/firestore');
  const ref = doc(getFirestore(s.app), 'claims', s.user.uid);
  // jeden účet = jeden voják; opakované kliknutí ukáže stejný kód (nový by ten opsaný zneplatnil)
  const prev = await getDoc(ref).then((d) => (d.exists() ? d.data() : null)).catch(() => null);
  if (prev?.status === 'done') {
    toast(prev.handle === soldier.handle ? 'This soldier is already yours.' : `You already own @${prev.handle}. One soldier per account.`);
    return;
  }
  if (prev?.status === 'pending' && prev.handle === soldier.handle && /^ENLIST-[A-Z0-9]{4}$/.test(prev.code || '')) {
    showCode(prev.code, theme, toast);
    return;
  }
  const code = `ENLIST-${randomCode()}`;
  await setDoc(ref, {
    handle: soldier.handle,
    code,
    uid: s.user.uid,
    status: 'pending',
    createdAt: serverTimestamp(),
  });
  showCode(code, theme, toast);
}

// Patří voják přihlášenému hráči? Hráč smí číst jen svůj dokument claims/{uid} (pravidla Firestore).
// Vrací { app, user } majitele, nebo null (a hráči vysvětlí proč).
export async function signInAsOwner(soldier, toast) {
  const s = await signIn(soldier, toast, 'transfer');
  if (!s) return null;
  const { getFirestore, doc, getDoc } = await import('firebase/firestore');
  const c = await getDoc(doc(getFirestore(s.app), 'claims', s.user.uid)).catch(() => null);
  const d = c?.exists() ? c.data() : null;
  if (!d || d.handle !== soldier.handle || d.status !== 'done') {
    toast(`Only the soldier's owner can request a transfer. ${d?.status === 'done' ? `Your soldier is @${d.handle}.` : ''}`.trim());
    return null;
  }
  return s;
}

// Převelení: zapíše přání do profilu majitele; smyčka ho provede u jeho vojáka.
export async function sendTransfer(owner, role) {
  const { getFirestore, doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  await setDoc(doc(getFirestore(owner.app), 'profiles', owner.user.uid), { role, roleN: Date.now(), updatedAt: serverTimestamp() }, { merge: true });
  return true;
}

// Změna místa u kamaráda (7. 12.): zapíše „handle:den“ do profilu majitele; smyčka vojáka přesune na nejbližší volné místo vedle kamaráda (jednou za 3 dny).
export async function sendMove(owner, friend, day) { // vrací číslo žádosti; smyčka ho vrátí v moveRes.n
  const n = Date.now();
  const { getFirestore, doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  await setDoc(doc(getFirestore(owner.app), 'profiles', owner.user.uid), { moveTo: `${friend}:${day}`, moveN: n, updatedAt: serverTimestamp() }, { merge: true });
  return n;
}

// Žádost o místo v tanku (16. 12.): „ON:den“ / „OFF:den“ do profilu majitele; smyčka vojáka zapíše do čekárny tankistů (engine/tank.js wishTank).
export async function sendTankWish(owner, on, day) {
  const { getFirestore, doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  await setDoc(doc(getFirestore(owner.app), 'profiles', owner.user.uid), { tankWish: `${on ? 'ON' : 'OFF'}:${day}`, updatedAt: serverTimestamp() }, { merge: true });
  return true;
}

// Dopis domů (retence): zapíše den války do profilu majitele; smyčka ho přijme jen pro právě běžící den a voják má další noc o 15 % menší riziko zranění.
// Jeden zápis na hráče a den (~100–1000 zápisů denně, limit Firestore Spark je 20 000).
export async function sendLetter(owner, day) {
  const { getFirestore, doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  await setDoc(doc(getFirestore(owner.app), 'profiles', owner.user.uid), { letterDay: day, updatedAt: serverTimestamp() }, { merge: true });
  if (mine.account) mine.account.letterDay = day;
  return true;
}

// Denní postoj (9. 12.): AIM / DIGIN / HELP / MEND / DRILL / NONE do profilu majitele; smyčka ho do ~5 min nastaví vojákovi a platí až do přepnutí.
export async function sendStance(owner, stance) {
  const { getFirestore, doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  await setDoc(doc(getFirestore(owner.app), 'profiles', owner.user.uid), { stance, updatedAt: serverTimestamp() }, { merge: true });
  return true;
}

// Přihláška tlačítkem (RAID / WIRE / MASK): zapíše „DRUH:den“ do profilu majitele; smyčka ji přijme jen pro právě otevřenou výzvu téhož dne (stejně jako komentář).
export async function sendSignup(owner, kind, day) {
  const { getFirestore, doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  await setDoc(doc(getFirestore(owner.app), 'profiles', owner.user.uid), { signup: `${kind}:${day}`, updatedAt: serverTimestamp() }, { merge: true });
  return true;
}

// Převzatý voják přihlášeného hráče (pro výpravy z mapy údolí): { app, user, handle } nebo null
export async function signInClaimed(toast) {
  const s = await signIn(null, toast, 'valley');
  if (!s) return null;
  const { getFirestore, doc, getDoc } = await import('firebase/firestore');
  const c = await getDoc(doc(getFirestore(s.app), 'claims', s.user.uid)).catch(() => null);
  const d = c?.exists() ? c.data() : null;
  if (!d || d.status !== 'done') {
    toast('Only claimed soldiers can volunteer here. Claim yours on your soldier card, or comment the keyword on Instagram.');
    return null;
  }
  return { ...s, handle: d.handle };
}

// Přihláška na výpravu: zapíše id výpravy do profilu; smyčka ji do pár minut zařadí (pokud je místo).
export async function sendVolunteer(owner, expeditionId) {
  const { getFirestore, doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  await setDoc(doc(getFirestore(owner.app), 'profiles', owner.user.uid), { volunteer: expeditionId, updatedAt: serverTimestamp() }, { merge: true });
  return true;
}

function randomCode() {
  const abc = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const a = crypto.getRandomValues(new Uint8Array(4));
  return [...a].map((n) => abc[n % abc.length]).join('');
}

export function showCode(code, theme, toast) {
  navigator.clipboard?.writeText(code).catch(() => {});
  const box = document.getElementById('card-family');
  box.innerHTML = `<b>Your claim code: ${code}</b><br>Comment it under any ${theme.instagram} post. Within minutes the soldier is yours.`;
  guideWindow({ // 2. 1.: kód velkým písmem (dřív jen drobně nahoře na kartě, tlačítko je dole a hráč ho přehlédl)
    title: 'Your claim code',
    body: `<div style="margin:14px 0 4px;padding:12px;text-align:center;font-size:30px;font-weight:bold;letter-spacing:1px;user-select:all;background:#2b2722;border:2px dashed #d9a441">${code}</div>
    ${step(1, 'Copy the code.')}${step(2, `Comment it under any <b>${theme.instagram}</b> post, from your own Instagram account.`)}${step(3, 'Wait a few minutes. Then the soldier is yours.')}`,
    value: code, copyLabel: 'Copy code', doneLabel: 'Code copied. Paste it as a comment',
  });
}

// Svíčka na hřbitově (12. 12.): jen úcta, žádná herní výhoda; zapíše den války do profilu, smyčka ji do ~5 minut zapálí na hřbitově do dalšího vydání (13:00 UTC).
export async function sendCandle(owner, day) {
  const { getFirestore, doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  await setDoc(doc(getFirestore(owner.app), 'profiles', owner.user.uid), { candleDay: day, updatedAt: serverTimestamp() }, { merge: true });
  return true;
}

// Družstva hráčů (19. 12., Pals): „op|…:den“ do profilu majitele (smyčka ho vyřídí jednou, engine/pals.js runCmd). Pravidla Firestore pole palsCmd zatím NEPOVOLUJÍ (spí do nasazení).
export async function sendPals(owner, cmd, day, waiting = []) { // waiting = dosud nepotvrzené příkazy [{ n, line }], posílají se znovu spolu s novým, aby se žádný neztratil
  const { getFirestore, doc, setDoc, serverTimestamp } = await import('firebase/firestore');
  const n = Math.max(Date.now(), 1 + Math.max(0, ...waiting.map((x) => x.n))), line = `${n}#${cmd}:${day}`; // číslo příkazu: smyčka ho vrátí v palsLog, web podle něj pozná odpověď
  await setDoc(doc(getFirestore(owner.app), 'profiles', owner.user.uid), { palsQ: [...waiting.map((x) => x.line), line].slice(-12), updatedAt: serverTimestamp() }, { merge: true });
  return { n, line };
}
