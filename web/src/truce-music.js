// Písně příměří (24. 12. 2026, uživatel: „ta temná se mi nelíbí, zkus vánočnější“): dvě vlastní melodie v dur, valčík 3/4, na slova z novin (theme.truce.news.eve „What they sang“).
// Celá píseň se složí jednou do paměti (OfflineAudioContext), takže se netrhá a nezatěžuje hru: sbor (tři hlasy, měkké broukání), kytara, zvonky a dozvuk. Žádné nahrávky, nic se nestahuje.
// Noty = [půltóny od G, doby]; chords = akord na takt; první INTRO takty hraje jen kytara a zvonky.
const INTRO = 2;
const I = [0, 4, 7], IV = [5, 9, 12], V = [7, 11, 14], VI = [9, 12, 16];
const TUNES = [
  // Hegemonie, hornická z Kaltmarku: „Down goes the cage and down goes the light…“
  { beat: 0.47, base: 196, low: true, chords: [I, I, IV, V, I, IV, V, I, I, IV, I, V, I, IV, V, I],
    notes: [[0, 1], [0, 1], [2, 1], [4, 2], [2, 1], [0, 1], [-3, 1], [0, 1], [2, 3], [4, 1], [4, 1], [2, 1], [0, 1], [-3, 1], [0, 1], [2, 2], [-1, 1], [0, 3],
      [4, 1], [5, 1], [7, 1], [9, 1], [7, 1], [5, 1], [4, 1], [2, 1], [4, 1], [2, 3], [0, 1], [2, 1], [4, 1], [5, 1], [5, 1], [4, 1], [2, 2], [-1, 1], [0, 3]] },
  // Concord, lodnická z Fenwicku: „Low water, slow water, a lamp on the bow…“
  { beat: 0.43, base: 196, low: false, chords: [I, IV, I, V, I, IV, V, I, VI, I, IV, V, IV, I, V, I],
    notes: [[7, 1], [4, 1], [7, 1], [12, 1], [9, 1], [9, 0.5], [7, 0.5], [7, 1], [5, 1], [4, 1], [2, 2], [2, 1], [4, 1], [5, 1], [7, 1], [9, 1], [7, 1], [5, 1], [4, 1], [4, 0.5], [2, 1], [2, 0.5], [0, 3],
      [12, 1], [9, 1], [12, 1], [11, 1], [7, 1], [7, 1], [9, 1], [9, 1], [7, 1], [7, 2], [7, 1], [12, 1], [9, 1], [7, 1], [4, 1], [7, 1], [4, 0.5], [4, 0.5], [2, 1], [5, 1], [2, 1], [0, 3]] },
];
// časy tónů pro animaci pusy a not (n: null = nezpívá se)
export const SONGS = TUNES.map((s) => { const at = [{ n: null, t: 0, d: INTRO * 3 * s.beat }]; let b = INTRO * 3; for (const [n, d] of s.notes) { at.push({ n, t: b * s.beat, d: d * s.beat }); b += d; } return { at, start: INTRO * 3 * s.beat, len: b * s.beat + 0.6 }; });
export const TAIL = 2.5;

const hz = (s, n) => s.base * 2 ** (n / 12);
const Ctx = () => window.OfflineAudioContext || window.webkitOfflineAudioContext;

function pluck(rate, freq, dur) { // struna kytary (Karplus–Strong): krátký šum, který se v ozvěně sám uhlazuje
  const n = Math.floor(rate * dur), d = new Float32Array(n), p = Math.max(2, Math.round(rate / freq - 0.5)); let prev = 0;
  for (let i = 0; i < p; i++) { prev = prev * 0.55 + (Math.random() * 2 - 1) * 0.45; d[i] = prev; }
  for (let i = p + 1; i < n; i++) d[i] = 0.4975 * (d[i - p] + d[i - p - 1]);
  for (let i = 0; i < Math.min(n, rate * 0.05); i++) d[n - 1 - i] *= i / (rate * 0.05);
  return d;
}

export async function renderSong(f) {
  const s = TUNES[f], total = SONGS[f].len + TAIL, rate = 32000, C = Ctx(), c = new C(2, Math.ceil(total * rate), rate);
  const dry = c.createGain(), wet = c.createGain(), rev = c.createConvolver(), bus = c.createGain();
  const ir = c.createBuffer(2, rate * 2.2, rate); for (let ch = 0; ch < 2; ch++) { const d = ir.getChannelData(ch); let lp = 0; for (let i = 0; i < d.length; i++) { lp += ((Math.random() * 2 - 1) - lp) * 0.35; d[i] = lp * Math.exp(-3.1 * i / rate); } }
  rev.buffer = ir; dry.gain.value = 0.8; wet.gain.value = 0.5; bus.connect(dry).connect(c.destination); bus.connect(rev).connect(wet).connect(c.destination);
  const side = (v) => { const p = c.createStereoPanner?.(); if (!p) return bus; p.pan.value = v; p.connect(bus); return p; };

  // sbor: každý part zpívá několik mužů, každý trochu jinak naladěný a opožděný; tlumená pila = „ú/ó“, chvění až na dlouhém tónu
  const choir = c.createBiquadFilter(); choir.type = 'lowpass'; choir.frequency.value = s.low ? 900 : 1150; choir.Q.value = 0.4;
  const warm = c.createBiquadFilter(); warm.type = 'peaking'; warm.frequency.value = s.low ? 380 : 470; warm.Q.value = 0.8; warm.gain.value = 5; choir.connect(warm).connect(bus);
  const man = (freq, t, d, g, k) => {
    const o = c.createOscillator(), e = c.createGain(), v = c.createOscillator(), vg = c.createGain(), late = 0.012 * k, a = 0.11, end = t + d;
    o.type = k % 2 ? 'triangle' : 'sawtooth'; o.detune.value = [-6, 5, 1, -3, 8][k % 5]; o.frequency.setValueAtTime(freq * 0.988, t + late); o.frequency.linearRampToValueAtTime(freq, t + late + 0.09);
    v.frequency.value = 4.7 + 0.25 * k; vg.gain.setValueAtTime(0, t); vg.gain.linearRampToValueAtTime(freq * 0.0045, t + Math.max(0.5, d * 0.7)); v.connect(vg).connect(o.frequency);
    e.gain.setValueAtTime(0, t + late); e.gain.linearRampToValueAtTime(g * (k % 2 ? 1.7 : 1), t + late + a); e.gain.setTargetAtTime(g * (k % 2 ? 1.35 : 0.8), t + late + a, 0.3); e.gain.setTargetAtTime(0, end - 0.04, 0.07);
    o.connect(e).connect(choir); o.start(t + late); v.start(t); o.stop(end + 0.5); v.stop(end + 0.5);
  };
  let b = 0;
  for (const [n, d] of s.notes) {
    const t = (INTRO * 3 + b) * s.beat, dur = d * s.beat, ch = s.chords[Math.min(15, Math.floor(b / 3))];
    for (let k = 0; k < 3; k++) man(hz(s, n), t, dur, 0.1, k);
    const all = ch.flatMap((x) => [x - 24, x - 12, x]).sort((p, q) => q - p), under = all.find((x) => x <= n - 3); // druhý hlas: nejbližší tón akordu pod melodií
    for (let k = 0; k < 2; k++) man(hz(s, under), t, dur, 0.055, k + 2);
    b += d;
  }
  const bars = [...Array(INTRO).fill(I), ...s.chords];
  bars.forEach((ch, i) => {
    const t = i * 3 * s.beat, root = ch[0] > 5 ? ch[0] - 24 : ch[0] - 12, last = i === bars.length - 1;
    if (i >= INTRO) for (let k = 0; k < 2; k++) man(hz(s, root), t, 3 * s.beat, s.low ? 0.075 : 0.045, k + 1); // bas drží celý takt
    // kytara: basová struna a rozložený akord po osminách
    const arp = [root, ch[0], ch[1], ch[2], ch[1], ch[0]].map((x, j) => (j && x > 7 ? x - 12 : x)); if (last) arp.length = 4;
    arp.forEach((n, j) => { const q = c.createBufferSource(), g = c.createGain(), d = pluck(rate, hz(s, n), 1.5), buf = c.createBuffer(1, d.length, rate); buf.getChannelData(0).set(d); q.buffer = buf; g.gain.value = j ? 0.3 : 0.45; q.connect(g).connect(side(-0.25)); q.start(t + j * s.beat / 2 + Math.random() * 0.008); });
    // zvonky: cinknutí na první dobu a na třetí, v předehře celý rozklad
    const bells = i < INTRO ? [[0, ch[0] + 24], [1, ch[1] + 24], [2, ch[2] + 24]] : i % 2 ? [[0, ch[2] % 12 + 24]] : [[0, ch[1] % 12 + 24], [2, ch[0] % 12 + 24]];
    for (const [q, n] of bells) for (const [m, a, dec] of [[1, 0.075, 0.55], [2.76, 0.022, 0.22], [5.4, 0.009, 0.1]]) {
      const o = c.createOscillator(), g = c.createGain(), at = t + q * s.beat; o.frequency.value = hz(s, n) * m; g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(a, at + 0.004); g.gain.setTargetAtTime(0, at + 0.004, dec); o.connect(g).connect(side(0.3)); o.start(at); o.stop(at + 3);
    }
  });
  const buf = await c.startRendering(); let max = 0; for (let ch = 0; ch < 2; ch++) for (const x of buf.getChannelData(ch)) max = Math.max(max, Math.abs(x));
  for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < d.length; i++) d[i] *= 0.9 / max; }
  return buf;
}
