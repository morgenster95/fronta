"""Zvuk k promo videím: temný hudební podklad + bubny + déšť + dunění děl a výstřely načasované podle scénáře.

Vše je syntetizované v kódu (žádné cizí nahrávky → žádná autorská práva). Výstup: marketing/reels/<název>_sound.mp4
Použití: python marketing/reel_audio.py [teaser enlist sides howto story day1]
"""
import json
import os
import subprocess
import sys
import wave

import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REELS = os.path.join(ROOT, "marketing", "reels")
SR = 44100
rng = np.random.default_rng(7)


def lowpass(x, cutoff):
    a = np.exp(-2 * np.pi * cutoff / SR)
    y = np.empty_like(x)
    acc = 0.0
    for i in range(len(x)):  # jednopólový filtr; pro pár desítek sekund dost rychlé
        acc = (1 - a) * x[i] + a * acc
        y[i] = acc
    return y


def lowpass_fast(x, cutoff, passes=2):
    # rychlá aproximace dolní propusti klouzavým průměrem (pro šum)
    n = max(1, int(SR / cutoff / 2))
    k = np.ones(n) / n
    for _ in range(passes):
        x = np.convolve(x, k, mode="same")
    return x


def env(n, attack, decay):
    t = np.arange(n) / SR
    e = np.minimum(1, t / max(attack, 1e-4)) * np.exp(-t / decay)
    return e


def add(buf, sig, at):
    i = int(at * SR)
    if i >= len(buf):
        return
    j = min(len(buf), i + len(sig))
    buf[i:j] += sig[: j - i]


def drone(dur):
    t = np.arange(int(dur * SR)) / SR
    # d moll: D2, A2, D3, F3 s pomalým „dýcháním“ a lehkým rozladěním
    out = np.zeros_like(t)
    for f, a in ((73.42, 0.5), (110.0, 0.32), (146.83, 0.22), (174.61, 0.14), (73.8, 0.25)):
        lfo = 0.6 + 0.4 * np.sin(2 * np.pi * (0.05 + f / 4000) * t + f)
        out += a * lfo * (np.sin(2 * np.pi * f * t) + 0.25 * np.sin(4 * np.pi * f * t))
    # pomalé zesilování k závěru
    out *= 0.55 + 0.45 * (t / dur)
    return out * 0.18


def lament(dur):
    """tesklivá dobová melodie (d moll, pomalý chorál): housle s vibratem nad harmoniem, lehký dozvuk kostela; vše syntetizované"""
    n = int(dur * SR)
    out = np.zeros(n)
    hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
    # akordy (MIDI, 4 doby) a melodie [tón, doby]; 8 taktů, rozprostřeno na délku videa
    chords = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [45, 52, 57, 61], [50, 57, 62, 65], [43, 55, 58, 62], [45, 52, 57, 61], [50, 57, 62, 66 - 1]]
    mel = [[69, 2], [65, 1], [64, 1], [62, 2], [65, 1], [70, 1], [69, 3], [67, 1], [64, 2], [69, 1], [67, 1],
           [65, 2], [64, 1], [62, 1], [67, 2], [70, 1], [69, 1], [64, 2], [61, 2], [62, 4]]
    beat = dur / 32.5
    def tone(f, d, harm, attack, vib=0.0, bright=1.0):
        m = int((d + 0.6) * SR)
        t = np.arange(m) / SR
        ph = 2 * np.pi * f * (t + vib * np.clip(t - 0.35, 0, None) / (2 * np.pi * 5.3) * np.sin(2 * np.pi * 5.3 * t))
        sig = sum((bright / k) ** 1.2 * np.sin(k * ph) for k in range(1, harm + 1))
        e = np.minimum(1, t / attack) * np.where(t < d, 1, np.exp(-(t - d) / 0.25))
        return sig * e
    for i, ch in enumerate(chords):
        for m in ch:
            add(out, tone(hz(m), beat * 4, 5, 0.5) * (0.09 if m > 47 else 0.12), i * beat * 4)
    t0 = 0.0
    for m, d in mel:
        add(out, tone(hz(m), beat * d * 0.97, 8, 0.18, vib=0.006, bright=0.8) * 0.16, t0)
        t0 += beat * d
    out = lowpass_fast(out, 3200, 1)
    wet = np.zeros(n)
    for d, g in ((0.061, 0.45), (0.113, 0.36), (0.173, 0.3), (0.251, 0.24), (0.347, 0.18), (0.479, 0.12), (0.653, 0.08)):
        k = int(d * SR)
        wet[k:] += out[:-k] * g
    return (out + lowpass_fast(wet, 1800, 1)) * 0.9


def rain(dur):
    n = int(dur * SR)
    noise = rng.standard_normal(n)
    hi = noise - lowpass_fast(noise, 900)
    hiss = lowpass_fast(hi, 6000, 1)
    drops = np.zeros(n)
    for at in rng.uniform(0, dur, int(dur * 25)):
        d = rng.standard_normal(int(0.01 * SR)) * env(int(0.01 * SR), 0.0005, 0.002)
        add(drops, d * rng.uniform(0.2, 0.6), at)
    return hiss * 0.05 + drops * 0.05


def drum(strength=1.0):
    n = int(0.9 * SR)
    t = np.arange(n) / SR
    f = 62 * np.exp(-t * 4) + 38  # klesající tón jako tympán/taiko
    body = np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, 0.28)
    click = lowpass_fast(rng.standard_normal(n), 2500, 1) * env(n, 0.0005, 0.015)
    return (body * 0.9 + click * 0.3) * strength


def tank_engine(dur):
    """Motor a hrkání pásů tanku: nízký chod s pulzem a drnčení článků."""
    n = int(dur * SR)
    t = np.arange(n) / SR
    pulse = 0.55 + 0.45 * np.sin(2 * np.pi * 9 * t) ** 2
    motor = (np.sin(2 * np.pi * 46 * t) + 0.6 * np.sin(2 * np.pi * 92 * t + 1) + 0.3 * np.sin(2 * np.pi * 138 * t)) * pulse
    rumble = lowpass_fast(rng.standard_normal(n), 220, 3) * 7
    clank = lowpass_fast(rng.standard_normal(n), 2200, 1) * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t) ** 8) * 0.35
    fade = np.minimum(1, np.minimum(t / 0.8, (dur - t) / 0.8))
    return (motor * 0.55 + rumble * 0.5 + clank) * fade * 0.55


def boom(big=False):
    n = int((3.2 if big else 2.2) * SR)
    t = np.arange(n) / SR
    rumble = lowpass_fast(rng.standard_normal(n), 120 if big else 160, 3) * 9
    sub = np.sin(2 * np.pi * (34 + 20 * np.exp(-t * 3)) * t)
    crack = (rng.standard_normal(n) - lowpass_fast(rng.standard_normal(n), 1500, 1)) * env(n, 0.001, 0.05)
    e = env(n, 0.004, 0.9 if big else 0.6)
    return (rumble * e + sub * e * 0.8 + crack * 0.4) * (0.9 if big else 0.6)


def rifle(distance=1.0):
    n = int(1.2 * SR)
    noise = rng.standard_normal(n)
    crack = (noise - lowpass_fast(noise, 2000, 1)) * env(n, 0.0003, 0.012)
    thump = lowpass_fast(noise, 300, 2) * env(n, 0.001, 0.06) * 3
    s = crack * 0.7 + thump
    # ozvěna v zákopu
    for d, g in ((0.09, 0.35), (0.21, 0.2), (0.37, 0.12)):
        k = int(d * SR)
        s[k:] += s[:-k] * g
    return lowpass_fast(s, 9000 / max(1, distance), 1) * (0.5 / distance)


def pistol():
    """Revolver zblízka (film50, 29. 12.): dlouhý ostrý třesk, tlaková vlna a ozvěna mezi domy; rifle() byl vedle tepu srdce skoro neslyšný."""
    n = int(1.8 * SR); w = rng.standard_normal(n)
    s = w * env(n, 0.0003, 0.035) * 1.1 + lowpass_fast(w, 1800, 1) * env(n, 0.0005, 0.11) * 1.6 + lowpass_fast(w, 220, 2) * env(n, 0.001, 0.12) * 4
    dry = s.copy()
    for d, g in ((0.11, 0.3), (0.23, 0.22), (0.41, 0.14), (0.66, 0.08)):
        k = int(d * SR); s[k:] += lowpass_fast(dry, 2600, 1)[:-k] * g
    return np.tanh(s * 1.5) * 0.95


def master(x):
    x = np.tanh(x * 1.4) / np.tanh(1.4)  # měkké omezení
    x = x / (np.max(np.abs(x)) + 1e-9) * 0.8
    n = len(x)
    fade = int(0.6 * SR)
    x[:fade] *= np.linspace(0, 1, fade)
    x[-fade:] *= np.linspace(1, 0, fade)
    return x


def build(name):
    meta = json.load(open(os.path.join(REELS, f"{name}.events.json")))
    dur = meta["seconds"]
    n = int(dur * SR)
    mix = np.zeros(n)
    mix += drone(dur)
    mix += rain(dur)
    # bubny: 70 BPM, od druhé třetiny hustší, silný úder při závěrečné výzvě (cta)
    beat = 60 / 70
    cta = next((c[0] for c in meta["captions"] if c[2] == "cta"), dur * 0.8)
    t = 1.0
    while t < dur - 0.5:
        strength = 0.35 + 0.65 * min(1, t / (dur * 0.7))
        add(mix, drum(strength), t)
        if t > dur * 0.45:
            add(mix, drum(strength * 0.5), t + beat / 2)
        t += beat
    add(mix, drum(1.5), cta)
    add(mix, boom(True) * 0.6, cta)
    # události ze scénáře: granát hned, výstřel ~0,6 s po povelu (voják nejdřív zamíří)
    for ev in meta["events"]:
        at, kind = ev[0], ev[1]
        big = len(ev) > 3 and ev[3]
        if kind == "shell":
            add(mix, boom(bool(big)), at)
        elif kind == "shoot":
            add(mix, rifle(1.0), at + 0.62)
    # vzdálená ojedinělá palba v pozadí
    for at in rng.uniform(0.5, dur - 1, int(dur * 0.8)):
        add(mix, rifle(rng.uniform(3, 6)), at)
    mix = master(mix)
    stereo = np.stack([mix, np.roll(mix, int(0.012 * SR)) * 0.96], axis=1)
    wav = os.path.join(REELS, f"_{name}.wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((stereo * 32767).astype(np.int16).tobytes())
    out = os.path.join(REELS, f"{name}_sound.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(REELS, f"{name}.mp4"), "-i", wav,
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", out], check=True)
    os.remove(wav)
    print("hotovo:", out)


# --- příběhový reel s voiceoverem (story.sfx.json z nahrávání, _story_vo.wav z story_vo.py) ---

def typewriter(dur):
    out = np.zeros(int(dur * SR) + SR // 2)
    t = 0.0
    while t < dur:
        n = int(0.03 * SR)
        k = rng.standard_normal(n) * env(n, 0.0003, 0.004)
        add(out, (k - lowpass_fast(k, 1800, 1)) * rng.uniform(0.25, 0.45), t)
        t += rng.uniform(0.05, 0.11)
    return out


def bell():
    # vzdálený zvon o půlnoci: neharmonické alikvoty, dlouhý dozvuk
    n = int(5 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for f, a, d in ((196, 1, 3.5), (392 * 1.002, 0.5, 2.5), (466, 0.35, 2), (588, 0.25, 1.4), (784 * 1.01, 0.15, 1)):
        out += a * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
    return out * env(n, 0.003, 10) * 0.35


def stamp():
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    body = np.sin(2 * np.pi * (90 * np.exp(-t * 12) + 50) * t) * env(n, 0.001, 0.08)
    slap = lowpass_fast(rng.standard_normal(n), 1200, 1) * env(n, 0.0005, 0.02)
    return body * 0.9 + slap * 0.6


def whistle():
    # píšťalka důstojníka: „nad okraj!“ (kulička uvnitř = rychlý trylek)
    n = int(1.6 * SR)
    t = np.arange(n) / SR
    trill = 1 + 0.5 * (np.sin(2 * np.pi * 34 * t) > 0)
    tone = np.sin(2 * np.pi * (2750 + 60 * np.sin(2 * np.pi * 34 * t)) * t) * trill
    e = np.minimum(1, t / 0.03) * np.clip((1.5 - t) / 0.15, 0, 1)
    breath = (rng.standard_normal(n) - lowpass_fast(rng.standard_normal(n), 2500, 1)) * 0.08
    return (tone * 0.18 + breath) * e


def chime():
    n = int(2.5 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for at, f in ((0, 880), (0.12, 1318.5)):
        k = int(at * SR)
        tt = t[: n - k]
        out[k:] += (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(2 * np.pi * f * 2.01 * tt)) * np.exp(-tt / 0.7)
    return out * 0.12


def reveal():
    # nadechnutí + tlumený úder: stanoviště dostalo jméno
    n = int(1.4 * SR)
    t = np.arange(n) / SR
    swell = lowpass_fast(rng.standard_normal(n), 900, 2) * np.clip(t / 0.5, 0, 1) * np.exp(-np.maximum(0, t - 0.5) / 0.15) * 1.5
    hit = np.zeros(n)
    hit[int(0.5 * SR):] = drum(0.8)[: n - int(0.5 * SR)]
    return swell + hit


def counter(dur):
    out = np.zeros(int(dur * SR) + SR // 4)
    t, gap = 0.0, 0.12
    while t < dur:
        n = int(0.012 * SR)
        add(out, np.sin(2 * np.pi * 1900 * np.arange(n) / SR) * env(n, 0.0003, 0.003) * 0.25, t)
        t += gap
        gap = max(0.035, gap * 0.93)  # zrychluje se k pětistovce
    return out


# bubny podle scénáře: (začátek, tiché úseky, od kdy dvojitý úder)
DRUMS = {"tankcall": (0.2, [], 19.6), "story": (11.6, [(50.4, 53.5), (59.8, 63.4)], 63.4), "day1": (11.0, [(41.6, 45.0), (52.4, 55.2)], 55.2)}


def drums_of(name):
    """bubny: pevné u ručních scénářů, u denních/novinkových reelů ze <scénář>.script.json;
    časy tam můžou být id vět (auto časování podle hlasu), převedou se přes <scénář>.vo.json"""
    if name in DRUMS:
        return DRUMS[name]
    p = os.path.join(REELS, f"{name}.script.json")
    if not os.path.exists(p):
        return None
    start, quiet, double = json.load(open(p))["drums"]
    vp = os.path.join(REELS, f"{name}.vo.json")
    cue = {l[3]: l[0] for l in json.load(open(vp))["lines"] if len(l) > 3} if os.path.exists(vp) else {}
    at = lambda v: cue.get(v, 0) if isinstance(v, str) else v
    return at(start), [(at(a), at(b)) for a, b in quiet], at(double)



# --- filmová válečná hudba pro reel „ridge“ (c moll, pochodové 96 bpm): smyčcové ostinato, žestě, tympány, malý bubínek,
#     v klidných místech sólové housle; síla se mění podle scén (dialog = ticho před bouří, děla = plná síla). Vše syntetizované. ---
def saw(f, n, spread=(0.0, 0.0045, -0.0045)):
    t = np.arange(n) / SR
    out = np.zeros(n)
    for d in spread:
        out += 2 * ((f * (1 + d) * t) % 1.0) - 1
    return out / len(spread)


def swell(freqs, dur, peak, cutoff=900, attack=0.55):
    n = int(dur * SR)
    sig = sum(saw(f, n) for f in freqs) / len(freqs)
    t = np.arange(n) / SR
    e = np.minimum(1, t / attack) ** 2 * np.minimum(1, (dur - t) / (dur * 0.45))
    return lowpass_fast(sig, cutoff, 2) * e * peak


def violin(f, dur, vol=0.2):
    n = int(dur * SR)
    t = np.arange(n) / SR
    vib = 1 + 0.006 * np.sin(2 * np.pi * 5.2 * t) * np.minimum(1, t / 0.5)
    ph = 2 * np.pi * np.cumsum(f * vib) / SR
    s = np.sin(ph) + 0.45 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph) + 0.12 * np.sin(4 * ph)
    return s * np.minimum(1, t / 0.22) * np.minimum(1, (dur - t) / 0.5) * vol


def epic_score(dur, cue):
    n = int(dur * SR)
    out = np.zeros(n)
    beat = 60 / 96
    bar = 4 * beat
    pts = [(0, 0.5), (cue.get("won", 6), 0.75), (cue.get("hero", 10), 0.9), (cue.get("safe", 15), 0.7), (cue.get("talk", 20), 0.28),
           (cue.get("guns", 25) - 0.1, 0.45), (cue.get("guns", 25), 1.0), (cue.get("voice", 38) - 0.2, 0.9), (cue.get("voice", 38), 0.3),
           (cue.get("army", 48), 0.7), (cue.get("cta", 54), 1.0), (dur, 0.7)]
    inten = lambda t: float(np.interp(t, [p[0] for p in pts], [p[1] for p in pts]))
    prog = [(65.41, (1, 1.189, 1.5, 2)), (51.91, (1, 1.26, 1.5, 2)), (58.27, (1, 1.26, 1.5, 2)), (49.0, (1, 1.189, 1.5, 2))]
    for b in range(int(dur / bar) + 1):
        t0 = b * bar
        root, ch = prog[b % 4]
        I = inten(t0 + bar / 2)
        # podklad žestí a smyčců (dlouhé tóny)
        pad = sum(saw(root * 2 * m, int((bar + 0.9) * SR)) for m in ch) / len(ch)
        e = env(len(pad), 0.5, 3.0) ** 0.6 * np.minimum(1, (bar + 0.9 - np.arange(len(pad)) / SR) / 0.9)
        add(out, lowpass_fast(pad, 500 + 900 * I, 2) * e * (0.1 + 0.13 * I), t0)
        add(out, saw(root, int((bar + 0.4) * SR)) * env(int((bar + 0.4) * SR), 0.15, 2.5) * (0.08 + 0.14 * I), t0)  # hluboký bas
        if I > 0.4:  # osminové staccato smyčců
            for k in range(8):
                f = root * 2 * (1.5 if k in (2, 5) else 2 if k == 7 else 1)
                s = lowpass_fast(saw(f, int(0.22 * SR)), 1400, 1) * env(int(0.22 * SR), 0.004, 0.09)
                add(out, s * (0.08 + 0.16 * I) * (1.35 if k % 4 == 0 else 1), t0 + k * beat / 2)
        if I > 0.55:  # tympány na 1 a 3, synkopa a malý bubínek na 2 a 4
            add(out, drum(0.55 + 0.7 * I), t0)
            add(out, drum(0.4 + 0.5 * I), t0 + 2 * beat)
            if I > 0.8:
                add(out, drum(0.45), t0 + 2.5 * beat)
            for q in (1, 3):
                sn = (rng.standard_normal(int(0.2 * SR)) - lowpass_fast(rng.standard_normal(int(0.2 * SR)), 2500, 1)) * env(int(0.2 * SR), 0.001, 0.05)
                add(out, sn * 0.22 * I, t0 + q * beat)
    # nástupy: žestě a úder při klíčových místech, nárůst před děly
    for key, mult, pk in (("won", 1.0, 0.5), ("hero", 1.5, 0.45), ("guns", 1.0, 0.8), ("cta", 1.0, 0.8)):
        if key in cue:
            add(out, swell([65.41 * mult, 98.0 * mult, 130.81 * mult, 155.56 * mult], 3.2, pk), cue[key] - 0.2)
            add(out, drum(1.5), cue[key])
    if "guns" in cue:
        ns = int(2.2 * SR)
        r = rng.standard_normal(ns)
        add(out, (r - lowpass_fast(r, 800, 1)) * np.linspace(0, 1, ns) ** 2 * 0.35, cue["guns"] - 2.2)
    # klidný díl s hlasem hráče: sólové housle
    if "quote" in cue:
        q0 = cue["quote"]
        for f, d, o in ((392.0, 1.7, 0), (311.13, 1.2, 1.6), (349.23, 1.4, 2.7), (293.66, 2.4, 4.0)):
            add(out, violin(f, d, 0.22), q0 + 0.2 + o)
    # dozvuk
    wet = np.zeros(n)
    for d, g in ((0.11, 0.3), (0.23, 0.22), (0.41, 0.16), (0.67, 0.1)):
        k = int(d * SR)
        wet[k:] += out[:-k] * g
    return out + lowpass_fast(wet, 3500, 1)


# --- bojová hudba „assault“ (18. 11., uživatel: hudba se opakuje, chce něco válečného): d moll, 132 bpm, rychlé žesťové ostinato,
#     vojenský bubínek (šestnáctinové víření), tympány na dobách, smyčcové tremolo, údery v klíčových místech (cue). Bez klidné melodie. ---
def snare(strength=1.0):
    n = int(0.18 * SR)
    nz = rng.standard_normal(n)
    band = lowpass_fast(nz, 5200, 1) - lowpass_fast(nz, 900, 1)
    t = np.arange(n) / SR
    tone = np.sin(2 * np.pi * 185 * t) * env(n, 0.0005, 0.03)
    return (band * env(n, 0.0005, 0.05) * 0.9 + tone * 0.35) * strength


def siren(dur, t0=0.0, t1=None, vol=0.16):
    """Jemná siréna (30. 11., gas): pomalu stoupá a klesá 340 až 520 Hz, tichá, měkký náběh a doznění (jako vzdálená vlečná siréna)."""
    t1 = dur if t1 is None else t1
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 430 + 90 * np.sin(2 * np.pi * t / 3.2 - 1.2)
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.35 * np.sin(2 * ph) + 0.12 * np.sin(3 * ph)
    e = np.clip((t - t0) / 1.4, 0, 1) * np.clip((t1 - t) / 1.6, 0, 1)
    return lowpass_fast(tone * e * vol, 1500)


def gas_gong():
    """Gong z prázdné dělostřelecké nábojnice (dobový plynový poplach): kovové neharmonické alikvoty, krátký úder, střední dozvuk."""
    n = int(3.2 * SR)
    t = np.arange(n) / SR
    out = np.zeros(n)
    for f, a_, d in ((310, 1, 1.5), (518 * 1.013, 0.7, 1.0), (741, 0.5, 0.7), (1090 * 1.02, 0.3, 0.45), (1480, 0.18, 0.3)):
        out += a_ * np.sin(2 * np.pi * f * t) * np.exp(-t / d)
    return out * env(n, 0.002, 12) * 0.34


def gas_horn(dur, t0=0.0, t1=None, vol=0.12):
    """Hluboké táhlé troubení v dálce (dobový polní roh), tiché, měkký náběh a doznění."""
    t1 = dur if t1 is None else t1
    n = int(dur * SR)
    t = np.arange(n) / SR
    f = 98 + 4 * np.sin(2 * np.pi * t / 5.0)
    ph = 2 * np.pi * np.cumsum(f) / SR
    tone = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.25 * np.sin(3 * ph)
    e = np.clip((t - t0) / 1.8, 0, 1) * np.clip((t1 - t) / 1.8, 0, 1)
    return lowpass_fast(tone * e * vol, 700)


def war_score(dur, cue, hits=()):
    n = int(dur * SR)
    out = np.zeros(n)
    beat = 60 / 132
    hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
    prog = [38, 38, 41, 36, 38, 34, 36, 33]  # basové tóny po taktech: D D F C D Bb C A
    bars = int(dur / (beat * 4)) + 1
    for b in range(bars):
        root = prog[b % len(prog)]
        t0 = b * beat * 4
        grow = min(1.0, 0.45 + 0.55 * b / max(1, bars - 2))
        # žesťové ostinato (osminy: 1 1 5 1 b3 1 5 4) – saw přes dolní propust, akcent na dobu
        pat = [0, 0, 7, 0, 3, 0, 7, 5]
        for i, iv in enumerate(pat):
            f = hz(root + 12 + iv)
            m = int(beat / 2 * 0.92 * SR)
            note = lowpass_fast(saw(f, m), 1400 + 600 * grow, 1) * env(m, 0.004, 0.12)
            add(out, note * (0.16 if i % 2 == 0 else 0.11) * grow, t0 + i * beat / 2)
        # nízký žesťový akord celý takt
        add(out, swell([hz(root), hz(root + 7), hz(root + 12)], beat * 4, 0.10 * grow, cutoff=700, attack=0.08), t0)
        # tympány na 1 a 3, bubínek: šestnáctiny s akcenty, víření před každým čtvrtým taktem
        add(out, drum(0.9 * grow), t0)
        add(out, drum(0.6 * grow), t0 + beat * 2)
        for k in range(16):
            acc = 1.0 if k % 4 == 0 else 0.45
            if (b % 4 == 3 and k >= 8) or k % 2 == 0 or k in (3, 11):
                add(out, snare(acc * 0.55 * grow), t0 + k * beat / 4)
        # smyčcové tremolo v druhé půlce (napětí)
        if b >= bars // 3:
            m = int(beat * 4 * SR)
            tt = np.arange(m) / SR
            trem = (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * 12 * tt)))
            add(out, lowpass_fast(saw(hz(root + 24 + 3), m), 2600, 1) * trem * env(m, 0.05, 2.5) * 0.05 * grow, t0)
    # údery v klíčových místech
    for at in [cue.get(k) for k in hits] + [0.0]:
        if at is None:
            continue
        add(out, boom(True) * 0.5, at)
        add(out, swell([hz(38), hz(45), hz(50), hz(53)], 1.6, 0.22, cutoff=1500, attack=0.02), at)
    return lowpass_fast(out, 6000, 1) * 1.1


def pluck(f, dur=0.45, vol=0.12):
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    return s * np.exp(-t * 7.5) * np.minimum(1, t / 0.004) * vol


def recruit_score(dur, cue):
    """akviziční reel: lehká moderní hudba do pozadí (a moll, 104 bpm): měkký pad, brnkání, tichá basa a hi-hat; síla roste, údery na začátku a u výzvy"""
    n = int(dur * SR); out = np.zeros(n)
    beat = 60 / 104; hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
    prog = [(57, (0, 3, 7)), (53, (0, 4, 7)), (48, (0, 4, 7)), (55, (0, 4, 7))]  # Am F C G
    inten = lambda t: float(np.interp(t, [0, cue.get("side", 4.6), cue.get("raid", 13.4), cue.get("heir", 18.4), cue.get("cta", 29.6), dur], [0.55, 0.8, 1.0, 0.85, 1.0, 0.6]))
    for b in range(int(dur / (beat * 4)) + 1):
        t0 = b * beat * 4; root, ch = prog[b % 4]; g = inten(t0)
        add(out, swell([hz(root + i) for i in ch] + [hz(root + 12)], beat * 4, 0.075 * g, cutoff=900, attack=0.5), t0)
        add(out, np.sin(2 * np.pi * hz(root - 12) * np.arange(int(beat * 3.8 * SR)) / SR) * env(int(beat * 3.8 * SR), 0.02, 2.0) * 0.16 * g, t0)
        for i in range(8):  # brnkání osmin po akordu
            add(out, pluck(hz(root + 12 + ch[[0, 1, 2, 1, 2, 1, 0, 2][i] % 3] + (12 if i % 4 == 3 else 0)), 0.4, 0.09 * g), t0 + i * beat / 2)
        for k in range(4):  # tichý kopák na doby, hi-hat na „a“
            add(out, drum(0.35 * g), t0 + k * beat)
            add(out, snare(0.18 * g), t0 + k * beat + beat / 2)
    for k in ("hook", "cta"):
        if k in cue:
            add(out, boom(False) * 0.35, cue[k])
    return lowpass_fast(out, 5500, 1)


def bell_tone(f, dur=1.6, vol=0.12):
    """celesta / hrací strojek: sinus s nepravidelnými svrchními tóny, rychlý nástup, dlouhá dozvuk"""
    n = int(dur * SR); t = np.arange(n) / SR
    s = np.sin(2 * np.pi * f * t) + 0.5 * np.sin(2 * np.pi * f * 2.76 * t) * np.exp(-t * 6) + 0.25 * np.sin(2 * np.pi * f * 5.4 * t) * np.exp(-t * 11) + 0.3 * np.sin(4 * np.pi * f * t) * np.exp(-t * 3)
    return s * np.exp(-t * 2.4) * np.minimum(1, t / 0.003) * vol


def sleigh(vol=0.05):
    """rolnička: krátký zvonivý šum s několika vysokými rezonancemi"""
    n = int(0.28 * SR); t = np.arange(n) / SR
    r = rng.standard_normal(n); r = r - lowpass_fast(r, 3500, 1)
    ring = sum(np.sin(2 * np.pi * f * t) for f in (4200, 5300, 6100, 7400)) / 4
    return (r * 0.5 + ring) * np.exp(-t * 16) * np.minimum(1, t / 0.002) * vol


def winter_score(dur, cue, hits=()):
    """zimní a lehce dramatická vánoční hudba (d moll, 80 bpm): měkký sborový pad, hrací strojek s vlastní melodií, rolničky, tympány; síla roste k výzvě"""
    n = int(dur * SR); out = np.zeros(n)
    beat = 60 / 80; bar = 4 * beat; hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
    prog = [(38, (0, 7, 12, 15)), (34, (0, 7, 12, 14)), (31, (0, 7, 12, 15)), (33, (0, 7, 12, 16))]  # Dm Bb Gm A
    mel = [[(0, 81, 2), (2, 79, 1), (3, 77, 1)], [(0, 77, 2), (2, 74, 2)], [(0, 79, 2), (2, 77, 1), (3, 74, 1)], [(0, 73, 2), (2, 76, 2)]]
    keys = [(0, 0.55), (cue.get("tag", 3), 0.45), (cue.get("crate", 6), 0.5), (cue.get("story", 10), 0.7), (cue.get("fam", 15), 0.6), (cue.get("deadline", 18), 0.8), (cue.get("bonus", 20), 0.85), (cue.get("cta", 23), 1.0), (dur, 0.8)]
    inten = lambda t: float(np.interp(t, [k[0] for k in keys], [k[1] for k in keys]))
    for b in range(int(dur / bar) + 1):
        t0 = b * bar; root, ch = prog[b % 4]; I = inten(t0 + bar / 2)
        add(out, swell([hz(root + 12 + i) for i in ch], bar + 0.8, 0.10 + 0.07 * I, cutoff=780 + 500 * I, attack=0.9), t0)
        add(out, np.sin(2 * np.pi * hz(root) * np.arange(int(bar * SR)) / SR) * env(int(bar * SR), 0.05, 2.6) * (0.14 + 0.08 * I), t0)
        for i in range(8):  # arpeggio hracího strojku po akordu
            add(out, bell_tone(hz(root + 24 + ch[[0, 1, 2, 3, 2, 1, 2, 3][i]]), 1.2, 0.05 + 0.04 * I), t0 + i * beat / 2)
        for k, m, d in mel[b % 4]:  # melodie nad tím
            add(out, bell_tone(hz(m), 2.2, 0.15 + 0.05 * I), t0 + k * beat)
        for k in range(8):  # rolničky na osminy, hustší s intenzitou
            if k % 2 == 1 or I > 0.75:
                add(out, sleigh(0.025 + 0.04 * I), t0 + k * beat / 2)
        if I > 0.5:  # tympány na 1 a 3
            add(out, drum(0.35 + 0.65 * I), t0)
            if I > 0.7:
                add(out, drum(0.3 + 0.4 * I), t0 + 2 * beat)
        if b % 4 == 3 and I > 0.6:  # tichý smyčcový nástup před novou frází
            add(out, swell([hz(root + 19), hz(root + 24)], beat * 2, 0.06 * I, cutoff=1800, attack=0.6), t0 + 2 * beat)
    for k, pk in (("story", 0.35), ("deadline", 0.4), ("bonus", 0.4), ("cta", 0.6)):  # údery v klíčových místech
        if k in cue:
            add(out, boom(False) * pk, cue[k]); add(out, swell([hz(38), hz(45), hz(50), hz(53)], 2.0, 0.16 * pk / 0.4, cutoff=1300, attack=0.05), cue[k])
    wet = np.zeros(n)
    for d, g in ((0.09, 0.32), (0.19, 0.26), (0.33, 0.2), (0.53, 0.14), (0.8, 0.09)):
        k = int(d * SR); wet[k:] += out[:-k] * g
    return lowpass_fast(out + lowpass_fast(wet, 5000, 1), 9000, 1) * 1.15


def drama_score(dur, cue, shot):
    """Dramatická filmová hudba (Dry Socks, 28. 12.): napětí → teplé smyčce příměří → tep a stoupající tremolo → výstřel a TICHO → žal → plný nástup k výzvě. d moll."""
    n = int(dur * SR)
    out = np.zeros(n)
    hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
    chord = lambda ms, t0, d, pk, cut=1100, at=0.6: add(out, swell([hz(m) for m in ms], d, pk, cutoff=cut, attack=at), t0)
    def heart(t0, t1, b0, b1, v):  # tep srdce, zrychluje
        t = t0
        while t < t1:
            k = (t - t0) / max(0.1, t1 - t0); add(out, drum(v * (0.6 + 0.6 * k)), t); add(out, drum(v * 0.45 * (0.6 + 0.6 * k)), t + 0.2); t += b0 + (b1 - b0) * k
    def trem(ms, t0, t1, v0, v1):  # smyčcové tremolo, zesiluje
        m = int((t1 - t0) * SR); tt = np.arange(m) / SR
        s = lowpass_fast(sum(saw(hz(q), m) for q in ms) / len(ms), 2600, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * tt)) * np.linspace(v0, v1, m) * np.minimum(1, (t1 - t0 - tt) / 0.03)
        add(out, s, t0)
    def riser(t0, t1, v):
        m = int((t1 - t0) * SR); r = rng.standard_normal(m); add(out, (r - lowpass_fast(r, 900, 1)) * np.linspace(0, 1, m) ** 3 * v, t0)
    back, mug, grave, wave_, helm, name_, heir, real, cta = (cue[k] for k in ("back", "mug", "grave", "wave", "helmet", "name", "heir", "real", "cta"))
    # 1) háček: hluboký úder, tep, napjaté smyčce
    add(out, boom(True) * 0.7, 0.05); chord([38, 45, 50, 53], 0.05, back + 0.4, 0.5, 900, 0.05); heart(0.7, back - 0.4, 0.95, 0.7, 0.8); trem([62, 65, 69], 0.3, back - 0.15, 0.05, 0.22)
    # 2) příměří: housle nad pomalými akordy, sílí až k hrobu
    prog = [[50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 58, 62], [46, 53, 58, 62], [45, 52, 57, 61]]
    bars = max(7, round((helm - 0.4 - back) / 3.2)); bar = (helm - 0.4 - back) / bars
    mel = [[69, 65], [70, 69], [72, 69], [67, 64], [70, 67], [74, 70], [73, 69]]
    for b in range(bars):
        t0 = back + b * bar; k = b / bars; ch = prog[b % 7] if b < bars - 1 else prog[6]; g = 0.85 + 0.4 * k
        chord([ch[0] - 12] + ch, t0 - 0.2, bar + 1.3, 0.62 * g, 1000 + 900 * k, 0.7)
        for q, m in enumerate(mel[b % 7]):
            add(out, violin(hz(m), bar * 0.5 + 0.55, 0.17 * g), t0 + q * bar * 0.5)
            if k > 0.45: add(out, violin(hz(m + 12), bar * 0.5 + 0.5, 0.07 * g), t0 + q * bar * 0.5)
        if k > 0.6: add(out, drum(0.7), t0)
    # 3) helma v zaměřovači: tep, tremolo a šum stoupají přímo do výstřelu
    end = shot - 0.02
    add(out, boom(True) * 0.6, helm); chord([26, 38, 45, 51], helm - 0.1, end - helm + 0.1, 0.75, 1300, 1.2); heart(helm + 0.2, end - 0.1, 0.8, 0.36, 1.2)
    trem([62, 63, 69], helm, end, 0.06, 0.42); trem([74, 75], helm + (end - helm) * 0.5, end, 0.03, 0.28); riser(helm, end, 0.5)
    i = int(shot * SR); out[i:] = 0  # výstřel: hudba utne
    # 4) po výstřelu ticho, pak jen housle a hluboký akord; s nástupcem se vrací síla
    add(out, boom(True) * 0.5, name_); chord([38, 45, 50], name_, heir - name_ + 1.2, 0.5, 800, 0.3)
    add(out, violin(hz(74), heir - name_ + 0.5, 0.24), name_ + 0.15)
    step = (cta - heir) / 3
    for q, (ch, m) in enumerate((([34, 46, 53, 58, 62], 70), ([31, 43, 55, 58, 62], 67), ([33, 45, 52, 57, 61], 73))):
        chord(ch, heir + q * step - 0.1, step + 0.9, 0.6 + 0.2 * q, 1200 + 500 * q, 0.5); add(out, violin(hz(m), step + 0.4, 0.2 + 0.04 * q), heir + q * step)
    heart(real, cta - 0.2, 0.7, 0.42, 1.0); riser(cta - 2.0, cta - 0.02, 0.45)
    # 5) výzva: plné žestě, tympány a bubínek
    beat = 60 / 100; b = 0
    add(out, boom(True) * 0.9, cta); add(out, drum(1.6), cta)
    while cta + b * beat < dur - 0.5:
        t0 = cta + b * beat; root = [38, 34, 41, 36][(b // 4) % 4]
        if b % 4 == 0: chord([root, root + 12, root + 19, root + 24, root + (27 if root in (38,) else 28)], t0, beat * 4 + 0.7, 0.95, 2000, 0.05); add(out, violin(hz([74, 77, 81, 79][(b // 4) % 4]), beat * 4 + 0.3, 0.2), t0)
        add(out, drum(1.25 if b % 2 == 0 else 0.7), t0)
        for k in range(4): add(out, snare(0.5 if k == 0 and b % 2 else 0.22), t0 + k * beat / 4)
        for k in range(2):
            m = int(beat / 2 * 0.9 * SR); add(out, lowpass_fast(saw(hz(root + 12 + (7 if k else 0)), m), 1700, 1) * env(m, 0.004, 0.12) * 0.24, t0 + k * beat / 2)
        b += 1
    wet = np.zeros(n)
    for d, g in ((0.09, 0.28), (0.19, 0.22), (0.33, 0.17), (0.55, 0.11), (0.8, 0.07)):
        k = int(d * SR); wet[k:] += out[:-k] * g
    wet[i:i + int(0.6 * SR)] *= 0.35
    return lowpass_fast(out, 6500, 1) + lowpass_fast(wet, 2600, 1)


def film_score(dur, cue, shot, short=False, pier=0, inquiry=False, locks=False, envoy=False, barrow=False):
    """Filmová hudba videa „Day 50“ na šířku (29. 12.): válka → vzpomínka na příměří (housle) → děla → klidné město → tep a tremolo do výstřelu → utne se → honička → žal → zákop → závěr. d moll."""
    n = int(dur * SR); out = np.zeros(n); hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
    chord = lambda ms, t0, d, pk, cut=1100, at=0.6: add(out, swell([hz(m) for m in ms], d, pk, cutoff=cut, attack=min(at, d * 0.4)), t0)
    def heart(t0, t1, b0, b1, v):
        t = t0
        while t < t1:
            k = (t - t0) / max(0.1, t1 - t0); add(out, drum(v * (0.6 + 0.6 * k)), t); add(out, drum(v * 0.45 * (0.6 + 0.6 * k)), t + 0.2); t += b0 + (b1 - b0) * k
    def trem(ms, t0, t1, v0, v1):
        m = int((t1 - t0) * SR); tt = np.arange(m) / SR
        add(out, lowpass_fast(sum(saw(hz(q), m) for q in ms) / len(ms), 2600, 1) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * tt)) * np.linspace(v0, v1, m) * np.minimum(1, (t1 - t0 - tt) / 0.03) * np.minimum(1, tt / 0.3), t0)
    def riser(t0, t1, v):
        m = int((t1 - t0) * SR); r = rng.standard_normal(m); add(out, (r - lowpass_fast(r, 900, 1)) * np.linspace(0, 1, m) ** 3 * v, t0)
    def theme(t0, t1, prog, mel, v, bar=3.3, cut=1100):  # pomalé akordy a housle, takty vyplní přesně úsek
        bars = max(1, round((t1 - t0) / bar)); b_ = (t1 - t0) / bars
        for b in range(bars):
            ch = prog[b % len(prog)]; chord([ch[0] - 12] + ch, t0 + b * b_ - 0.15, b_ + 1.1, 0.6 * v, cut, 0.7)
            for q, m in enumerate(mel[b % len(mel)]):
                if m: add(out, violin(hz(m), b_ / len(mel[b % len(mel)]) + 0.5, 0.17 * v), t0 + b * b_ + q * b_ / len(mel[b % len(mel)]))
    def march(t0, t1, v, bpm=100, roots=(38, 34, 41, 36)):
        beat = 60 / bpm; b = 0
        while t0 + b * beat < t1 - 0.2:
            t = t0 + b * beat; r = roots[(b // 4) % len(roots)]
            if b % 4 == 0: chord([r, r + 12, r + 19, r + 24, r + (27 if r in (38, 33) else 28)], t, beat * 4 + 0.6, 0.8 * v, 1800, 0.06)
            add(out, drum((1.2 if b % 2 == 0 else 0.6) * v), t)
            for k in range(4): add(out, snare((0.42 if k == 0 and b % 2 else 0.18) * v), t + k * beat / 4)
            for k in range(2):
                m = int(beat / 2 * 0.9 * SR); add(out, lowpass_fast(saw(hz(r + 12 + (7 if k else 0)), m), 1600, 1) * env(m, 0.004, 0.12) * 0.22 * v, t + k * beat / 2)
            b += 1
    c = cue
    if barrow:  # Day reel Day 54 (2. 1.): zima v přístavu, pušky, šedá loď, zavřená brána, Hale, loď vyplouvá, dílna, vrak, ticho za padlé, otázka
        i = j = n
        add(out, boom(True) * 0.6, 0.15); chord([26, 38, 45, 50, 53], 0.1, c["rifles"] + 0.4, 0.6, 950, 0.4); theme(c["barrow"], c["rifles"], [[38, 50, 53, 57], [34, 46, 53, 58]], [[69, 70], [67, 65]], 0.65, 2.5, 950)
        march(c["rifles"] - 0.1, c["shore"] - 0.2, 0.7, 92, (38, 34)); chord([38, 50, 54, 57], c["shore"], c["gate"] - c["shore"] + 0.3, 0.55, 900); heart(c["shore"], c["ward"] - 0.3, 1.2, 0.8, 0.6); trem([62, 63], c["shore"] + 1, c["ward"] - 0.1, 0.02, 0.22); chord([39, 51, 55, 58], c["gate"], c["ward"] - c["gate"] + 0.2, 0.55, 800)
        theme(c["ward"], c["open"], [[38, 50, 53, 57], [31, 43, 55, 58]], [[74, 72], [70, 69]], 0.75, 3.3, 900); march(c["open"] - 0.1, c["hall"] - 0.1, 0.95, 104, (41, 36)); march(c["hall"] - 0.1, c["wreck"] - 0.2, 0.9, 88, (38, 38))
        add(out, boom(True) * 0.7, c["wreck"]); chord([26, 33, 38, 45], c["wreck"], c["today"] - c["wreck"] + 0.4, 0.65, 600, 0.3); trem([62, 63], c["wreck"] + 0.3, c["today"], 0.02, 0.12)
        theme(c["today"], c["who"] - 0.1, [[38, 50, 53, 57], [34, 46, 53, 58]], [[74, 72], [70, 69]], 0.9, 1.8); chord([33, 45, 51, 57], c["who"], c["cta"] - c["who"], 0.55, 900); riser(c["who"], c["cta"], 0.4); march(c["cta"], dur - 0.9, 1.1, 104)
    elif envoy:  # Day reel Day 53 (1. 1.): vyslanec z Dhar Kesh – chladný úřad, teplo přístavu, odjezd posádky, pochod, prázdné stojany, otázka, studna, ticho u Lock No. 7
        i = j = n
        add(out, boom(True) * 0.6, 0.15); chord([26, 38, 45, 50, 53], 0.1, c["envoy"] + 0.4, 0.6, 1000, 0.3); heart(c["envoy"], c["colony"] - 0.2, 1.4, 1.2, 0.45); chord([34, 46, 53, 57], c["envoy"], c["colony"] - c["envoy"] + 0.3, 0.5, 900)
        theme(c["colony"], c["revolt"] - 0.1, [[38, 50, 54, 57], [39, 51, 55, 58], [38, 50, 54, 57]], [[69, 70], [74, 73], [70, 69]], 0.8, 2.0, 1400)
        march(c["revolt"] - 0.1, c["march"] - 0.1, 0.75, 104, (38, 39, 38, 36)); march(c["march"] - 0.1, c["rifles"] - 0.1, 0.95, 92, (38, 38, 39, 38)); theme(c["march"], c["rifles"], [[38, 50, 54, 57], [39, 51, 55, 58]], [[74, 75], [73, 74]], 0.6, 2.4)
        chord([31, 43, 50, 55], c["rifles"], c["note"] - c["rifles"] + 0.3, 0.5, 700); add(out, violin(hz(70), 2.6, 0.13), c["rifles"] + 0.5)
        chord([33, 45, 51, 57], c["note"], c["well"] - c["note"] + 0.2, 0.55, 800); heart(c["note"], c["well"] - 0.2, 1.0, 0.75, 0.6); trem([62, 63], c["note"] + 1, c["well"], 0.03, 0.26)
        theme(c["well"], c["cold"], [[38, 50, 54, 57], [39, 51, 55, 58]], [[69, 70], [73, 74]], 0.8, 2.3, 1200); chord([26, 33, 38, 45], c["cold"], c["lock"] - c["cold"] + 0.4, 0.7, 600, 0.5); trem([62, 63], c["cold"], c["lock"], 0.02, 0.16)
        chord([38, 45, 50, 53], c["lock"], c["today"] - c["lock"] + 0.5, 0.4, 600); add(out, violin(hz(74), 3.0, 0.12), c["lock"] + 0.4)
        theme(c["today"], c["who"] - 0.1, [[38, 50, 53, 57], [34, 46, 53, 58]], [[74, 72], [70, 69]], 0.9, 2.2); chord([33, 45, 51, 57], c["who"], c["cta"] - c["who"], 0.55, 900); riser(c["who"], c["cta"], 0.4); march(c["cta"], dur - 0.9, 1.1, 104)
    elif locks:  # Day reel Day 52 (31. 12.): žal u hrobu, teplo kanálu, mýto a děla (tep), prázdný stůl, hlasování, vrata, výbuch mostu (shot), dnešek, otázka
        i = j = n
        add(out, boom(True) * 0.6, 0.15); theme(0.2, c["canal"], [[38, 50, 53, 57], [34, 46, 53, 58], [31, 43, 55, 58]], [[0, 69], [70, 69], [67, 0]], 0.75, 2.8, 900)
        theme(c["canal"], c["toll"], [[41, 53, 57, 60], [48, 55, 60, 64], [46, 53, 58, 62]], [[72, 77], [76, 72], [74, 0]], 0.85, 2.1, 1400)
        heart(c["toll"], c["table"] - 0.2, 1.3, 0.9, 0.6); chord([38, 45, 50, 53], c["toll"], c["guns"] - c["toll"] + 0.4, 0.6, 900); chord([26, 33, 38, 45, 51], c["guns"], c["table"] - c["guns"] + 0.3, 0.7, 700, 0.8); trem([62, 63], c["toll"] + 1, c["table"], 0.02, 0.22)
        chord([31, 43, 50, 55], c["table"], c["vote"] - c["table"] + 0.4, 0.5, 800); add(out, violin(hz(74), 2.8, 0.14), c["table"] + 0.6)
        chord([34, 46, 53, 58], c["vote"], c["gates"] - c["vote"] + 0.4, 0.55, 900); trem([62, 65, 69], c["vote"], c["gates"], 0.03, 0.26); heart(c["vote"], c["gates"], 1.0, 0.7, 0.6)
        chord([33, 45, 52, 57], c["gates"], c["bridge"] - c["gates"] + 0.2, 0.7, 1000); riser(c["gates"], c["bridge"], 0.4); march(c["bridge"], shot - 0.25, 1.0, 112)
        add(out, boom(True) * 0.9, shot); chord([26, 33, 38], shot + 0.3, c["today"] - shot + 0.8, 0.6, 480, 0.4)
        theme(c["today"], c["who"] - 0.1, [[38, 50, 53, 57], [34, 46, 53, 58]], [[74, 72], [70, 69]], 0.9, 2.6)
        chord([33, 45, 51, 57], c["who"], c["cta"] - c["who"], 0.55, 900); riser(c["who"], c["cta"], 0.4); march(c["cta"], dur - 0.9, 1.1, 104)
    elif inquiry:  # Day reel Day 51 (30. 12.): vyšetřování – tep, tiché tremolo, housle u jména, studená loď, otázka
        i = j = n  # žádné místo, kde se hudba utne
        add(out, boom(True) * 0.6, 0.15); chord([26, 38, 45, 50, 53], 0.1, c["coat"] + 0.4, 0.65, 1000, 0.3)
        heart(c["coat"], c["door"] - 0.3, 1.5, 1.05, 0.5); theme(c["coat"], c["boots"], [[38, 50, 53, 57], [34, 46, 53, 58], [31, 43, 50, 58]], [[0, 69], [70, 0], [67, 69]], 0.6, 3.6, 800)
        chord([38, 45, 51, 56], c["boots"], c["knot"] - c["boots"] + 0.5, 0.5, 800); trem([62, 63], c["boots"], c["door"], 0.03, 0.2); chord([34, 46, 53, 57], c["knot"], c["door"] - c["knot"] + 0.4, 0.55, 900); add(out, violin(hz(74), 3.4, 0.13), c["knot"] + 0.6)
        chord([31, 43, 50, 55], c["door"], c["name"] - c["door"] + 0.2, 0.5, 800); trem([62, 67, 69], c["door"] + 1.5, c["name"], 0.03, 0.34); riser(c["door"] + 2, c["name"], 0.35)
        add(out, boom(True) * 0.55, c["name"]); chord([26, 38, 45, 50, 53, 57], c["name"], c["boat"] - c["name"] + 0.6, 0.8, 1300, 0.1); add(out, violin(hz(77), 2.8, 0.17), c["name"] + 0.4)
        theme(c["boat"], c["booms"], [[41, 53, 57, 60], [38, 50, 53, 57]], [[72, 69], [70, 69]], 0.7, 3.2); march(c["booms"], c["ship"] - 0.2, 0.7, 84)
        chord([26, 33, 38, 45], c["ship"], c["who"] - c["ship"] + 0.4, 0.7, 520, 1.0); trem([62, 63, 69], c["ship"] + 1, c["who"], 0.02, 0.26); heart(c["ship"] + 0.4, c["cta"] - 0.4, 1.4, 0.9, 0.6)
        chord([33, 45, 51, 57], c["who"], c["cta"] - c["who"], 0.6, 900); riser(c["who"], c["cta"], 0.45); march(c["cta"], dur - 0.9, 1.1, 104)
    elif short:  # Day reel Day 50 na výšku (front50)
        e = shot - 0.02
        add(out, boom(True) * 0.7, 0.15); chord([26, 38, 45, 50, 53], 0.1, c["hale"] + 0.4, 0.7, 1200, 0.2)
        theme(c["hale"] - 0.2, c["man"], [[46, 53, 58, 62], [41, 53, 57, 60], [43, 55, 58, 62], [45, 52, 57, 61]], [[70, 69], [72, 69], [70, 67], [73, 0]], 0.8, 2.5)
        heart(c["man"], e, 0.95, 0.4, 1.05); chord([26, 38, 45, 51], c["man"], e - c["man"], 0.7, 1200, 1.5); trem([62, 63, 69], c["man"] + 1, e, 0.04, 0.42); trem([74, 75], c["shot"], e, 0.05, 0.3); riser(c["shot"], e, 0.5)
        q = int((shot - 0.32) * SR); i = int(shot * SR); out[q:i] *= np.linspace(1, 0.05, i - q) ** 1.5; out[i:] = 0
        chord([26, 33, 38], shot + 0.8, c["hit"] - shot + 0.6, 0.45, 420, 0.8); theme(c["hit"], c["run"] - 0.2, [[38, 50, 53, 57], [34, 46, 53, 58]], [[74, 0], [70, 69]], 0.85, 2.7)
        march(c["run"] - 0.15, pier, 1.05, 138, (38, 38, 34, 33)); j = int((pier + 0.02) * SR); out[j:] = 0
        chord([38, 45, 51], c["coat"], c["alive"] - c["coat"], 0.5, 700); trem([62, 63], c["coat"], c["alive"] - 0.2, 0.04, 0.16); add(out, violin(hz(69), 3.0, 0.14), c["coat"] + 0.3)
        heart(c["alive"], c["answer"], 1.5, 1.5, 0.4); chord([38, 45, 50, 53], c["alive"], c["answer"] - c["alive"], 0.45, 700); add(out, violin(hz(74), 2.4, 0.12), c["wait"])
        chord([46, 53, 58, 62, 65], c["answer"], c["again"] - c["answer"] + 0.3, 0.6, 1100, 1.0); add(out, violin(hz(77), 2.6, 0.16), c["answer"] + 1.4)
        march(c["again"], c["who"] - 0.1, 1.0, 104); trem([62, 63, 69], c["who"], c["cta"], 0.05, 0.32); riser(c["who"], c["cta"], 0.4); march(c["cta"], dur - 0.9, 1.15, 104)
    else:
        march(0.1, c["sing"] - 0.4, 0.75, 92)
        theme(c["sing"] - 0.2, c["list"], [[41, 53, 57, 60], [48, 55, 60, 64], [46, 53, 58, 62], [41, 53, 57, 60], [43, 55, 58, 62], [48, 55, 60, 64]], [[72, 69], [67, 72], [70, 74], [72, 69], [70, 67], [67, 0]], 0.95)
        chord([38, 45, 50, 53], c["list"], c["guns"] - c["list"], 0.55, 800); trem([62, 65], c["list"] + 2, c["guns"] - 0.1, 0.03, 0.2)
        march(c["guns"], c["title"] - 0.1, 1.0, 108)
        add(out, boom(True) * 0.8, c["title"]); chord([26, 38, 45, 50, 57], c["title"], 3.4, 0.8, 1400, 0.1)
        # město: klidné, trochu smutné
        theme(c["city"], c["hollis"] - 0.2, [[50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [48, 55, 60, 64], [43, 55, 58, 62], [46, 53, 58, 62], [45, 52, 57, 61]], [[69, 65], [70, 69], [72, 69], [67, 64], [70, 67], [74, 70], [73, 0]], 0.8, 3.4)
        chord([38, 45, 50, 53], c["hollis"] - 0.2, c["read"] - c["hollis"] + 0.6, 0.55, 850); add(out, violin(hz(74), 3.6, 0.13), c["hollis"] + 1.5); add(out, violin(hz(70), 3.2, 0.13), c["hollis"] + 5)
        # čtení jmen: skoro ticho, tep; pak napětí do výstřelu
        heart(c["read"], c["man"], 1.3, 1.1, 0.5); chord([26, 38, 45], c["read"], c["man"] - c["read"] + 0.8, 0.4, 500)
        e = shot - 0.02
        heart(c["man"], e, 0.95, 0.4, 1.05); chord([26, 38, 45, 51], c["man"], e - c["man"], 0.7, 1200, 1.5); trem([62, 63, 69], c["man"] + 1, e, 0.04, 0.42); trem([74, 75], c["shot"], e, 0.05, 0.3); riser(c["shot"], e, 0.5)
        q = int((shot - 0.32) * SR); i = int(shot * SR); out[q:i] *= np.linspace(1, 0.05, i - q) ** 1.5; out[i:] = 0  # nádech ticha, pak rána
        # po výstřelu jen hluboký tón, pak žal
        add(out, boom(True) * 0.6, shot + 0.62); chord([26, 33, 38], shot + 0.8, c["hit"] - shot + 0.6, 0.45, 420, 0.8)
        theme(c["hit"], c["run"] - 0.2, [[38, 50, 53, 57], [34, 46, 53, 58]], [[74, 0], [70, 69]], 0.85, 3.2)
        march(c["run"] - 0.15, c["pier"] + 0.15, 1.05, 138, (38, 38, 34, 33)); riser(c["run"] + 1, c["pier"] + 0.15, 0.35)
        j = int((c["pier"] + 0.17) * SR); out[j:] = 0
        chord([26, 38, 45], c["pier"] + 0.4, c["coat"] - c["pier"], 0.45, 500, 0.8); add(out, violin(hz(69), 3.0, 0.14), c["noname"] - 0.2)
        trem([62, 63], c["coat"], c["rumor"], 0.04, 0.14); chord([38, 45, 51], c["coat"], c["rumor"] - c["coat"] + 0.6, 0.45, 700); chord([34, 46, 50, 53], c["rumor"], c["p5"] - c["rumor"] + 0.6, 0.45, 800)
        # listy na schodech a čtení do konce: hlavní téma videa
        theme(c["pages"] - 0.4, c["marshal"] - 0.3, [[50, 57, 62, 65], [46, 53, 58, 62], [41, 53, 57, 60], [45, 52, 57, 61]], [[77, 74], [74, 70], [72, 69], [73, 69]], 1.15, 2.6, 1400)
        march(c["marshal"] - 0.15, c["p7"], 0.55, 80, (33, 33, 34, 38))
        # fronta: mlčení, otázka přes drát
        chord([38, 45, 50, 53], c["phone"], c["alive"] - c["phone"] + 0.5, 0.5, 700); add(out, violin(hz(69), 3.4, 0.13), c["helmets"]); add(out, violin(hz(65), 3.0, 0.12), c["helmets"] + 2.6)
        heart(c["alive"], c["answer"], 1.5, 1.5, 0.4); add(out, violin(hz(74), 2.6, 0.12), c["p8"])
        chord([46, 53, 58, 62, 65], c["answer"], c["again"] - c["answer"] + 0.5, 0.6, 1100, 1.0); add(out, violin(hz(77), 3.0, 0.16), c["answer"] + 1.6)
        march(c["again"], c["fallen"], 1.0, 100); theme(c["fallen"], c["who"] - 0.2, [[38, 50, 53, 57], [34, 46, 53, 58], [31, 43, 55, 58], [33, 45, 52, 57]], [[74, 72], [70, 69], [67, 70], [69, 0]], 1.0, 2.6)
        trem([62, 63, 69], c["who"], c["cta"], 0.05, 0.3); riser(c["who"], c["cta"], 0.4); add(out, boom(True) * 0.9, c["cta"]); march(c["cta"], dur - 1.2, 1.15, 100)
    wet = np.zeros(n)
    for d, g in ((0.09, 0.28), (0.19, 0.22), (0.33, 0.17), (0.55, 0.11), (0.8, 0.07)):
        k = int(d * SR); wet[k:] += out[:-k] * g
    for q in (i, j): wet[q:q + int(0.6 * SR)] *= 0.35
    return lowpass_fast(out, 6500, 1) + lowpass_fast(wet, 2600, 1)


def build_story(name="story"):
    meta = json.load(open(os.path.join(REELS, f"{name}.sfx.json")))
    start, quiet_parts, double = drums_of(name)
    dur = meta["seconds"]
    n = int(dur * SR)
    vo = json.load(open(os.path.join(REELS, f"{name}.vo.json"))) if os.path.exists(os.path.join(REELS, f"{name}.vo.json")) else {"lines": []}
    cue = {l[3]: l[0] for l in vo["lines"] if len(l) > 3}
    if name in ("ridge", "hill304"):  # vítězství na kótě: slavnostní hudba
        music = epic_score(dur, cue) * 1.5 + rain(dur) * 0.25
    elif name == "film50":
        music = film_score(dur, cue, next(a for a, k, _ in meta["sfx"] if k == "shot")) * 1.1
    elif name == "front50":  # Day reel Day 50 na výšku: zkrácená hudba film50 (4. výstřel značky = rány v přístavu)
        sh = [a for a, k, _ in meta["sfx"] if k == "shot"]; music = film_score(dur, cue, sh[0], True, sh[2]) * 1.1
    elif name == "front51":  # Day reel Day 51: vyšetřování
        music = film_score(dur, cue, 0, inquiry=True) * 1.1
    elif name == "front52":  # Day reel Day 52: jak se zavřel kanál (výbuch mostu = značka shell)
        music = film_score(dur, cue, next(a for a, k, _ in meta["sfx"] if k == "shell"), locks=True) * 1.1
    elif name == "front53":  # Day reel Day 53: vyslanec z Dhar Kesh
        music = film_score(dur, cue, 0, envoy=True) * 1.1
    elif name == "front54":  # Day reel Day 54: pušky v Barrowportu
        music = film_score(dur, cue, 0, barrow=True) * 1.1
    elif name.startswith("news"):  # Front News (YouTube): úvodní znělka + tlumená pochodová hudba pod hlasem hlasatele
        music = war_score(dur, cue, hits=("cold", "ident", "shots", "storm", "race", "out")) * 0.55 + drone(dur) * 0.5 + rain(dur) * 0.15
    elif name in ("growth",):  # akviziční: timelapse fronty Day 1 → Day 11 (stoupající válečná hudba)
        music = war_score(dur, cue, hits=("hook", "grow", "boom", "now", "cta")) * 1.2 + rain(dur) * 0.1
    elif name in ("lone",):  # akviziční: jeden muž proti dělům (bojová hudba)
        music = war_score(dur, cue, hits=("hook", "him", "team", "result", "moral", "cta")) * 1.2 + rain(dur) * 0.15
    elif name in ("roll",):  # akviziční: dlouhý seznam jmen, rytmická válečná hudba
        music = war_score(dur, cue, hits=("hook", "count", "pause", "cta")) * 1.1 + rain(dur) * 0.15
    elif name == "counting":  # Counting Reel (uživatel 28. 12.: vítr s kroky byl hrozný): naše válečná hudba, která roste s armádou, úder s každým počtem
        music = war_score(dur, cue, hits=("squad", "platoon", "company", "total", "cta")) * 0.95
    elif name in ("familyrifle", "front44", "christmas"):  # filmový reel o rodové pušce: tichý lament a dron, bez válečných bubnů
        music = lament(dur) * 1.15 + drone(dur) * 0.45 + rain(dur) * 0.03
    elif name in ("drysocks",):  # uživatel 28. 12.: „nějakou dramatickou hudbu“
        music = drama_score(dur, cue, next(a for a, k, _ in meta["sfx"] if k == "shoot")) * 1.15
    elif name in ("trucetrial",):  # příměří: veselá písnička ze hry (truce-music.js, marketing/audio/truce_song.mp3), nastoupí, až utichnou výstřely
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", os.path.join(ROOT, "marketing", "audio", "truce_song.mp3"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        song = np.frombuffer(raw, dtype=np.float32).astype(float); song = song / np.abs(song).max() * 0.42
        music = drone(dur) * 0.12; at = max(0.0, cue["stop"] - 0.2); i0 = int(at * SR); seg = song[: max(0, len(music) - i0)]; music[i0:i0 + len(seg)] += seg
    elif name in ("front45",):  # vánoční Day reel: písnička ze hry od lucern do setkání mediků, tichý lament u hrobů, písnička znovu u poděkování
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", os.path.join(ROOT, "marketing", "audio", "truce_song.mp3"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        song = np.frombuffer(raw, dtype=np.float32).astype(float); song = song / np.abs(song).max() * 0.5
        music = drone(dur) * 0.12
        def _part(src, t0, t1, fi, fo):
            n = min(int((t1 - t0) * SR), len(src), len(music) - int(t0 * SR)); seg = src[:n].copy(); a, b = min(int(fi * SR), n), min(int(fo * SR), n)
            seg[:a] *= np.linspace(0, 1, a); seg[n - b:] *= np.linspace(1, 0, b); music[int(t0 * SR):int(t0 * SR) + n] += seg
        _part(song, cue["ball"] - 0.4, cue["rites"] + 0.3, 0.3, 2.0)
        _part(lament(dur) * 0.38, cue["rites"] - 0.6, cue["thanks"] + 0.4, 1.5, 1.2)
        _part(song, cue["thanks"] - 0.2, dur, 0.4, 0.8)
    elif name in ("front46",):  # Day reel Day 46: ranní ticho, písnička ze hry u kuchařů, praskání ohně a tichý lament při rozhovoru, písnička na konci
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", os.path.join(ROOT, "marketing", "audio", "truce_song.mp3"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        song = np.frombuffer(raw, dtype=np.float32).astype(float); song = song / np.abs(song).max() * 0.46
        music = drone(dur) * 0.1
        def _part(src, t0, t1, fi, fo):
            n = min(int((t1 - t0) * SR), len(src), len(music) - int(t0 * SR)); seg = src[:n].copy(); a, b = min(int(fi * SR), n), min(int(fo * SR), n)
            seg[:a] *= np.linspace(0, 1, a); seg[n - b:] *= np.linspace(1, 0, b); music[int(t0 * SR):int(t0 * SR) + n] += seg
        def _fire(sec):
            r = np.random.default_rng(46); x = np.convolve(r.normal(0, 1, int(sec * SR)), np.ones(60) / 60, "same") * 0.05
            for at in r.uniform(0, sec - 0.05, int(sec * 9)):
                i = int(at * SR); m = int(r.uniform(0.002, 0.012) * SR); x[i:i + m] += r.normal(0, 1, m) * np.exp(-np.linspace(0, 6, m)) * r.uniform(0.04, 0.2)
            return x
        _part(song, cue["up"] - 0.2, cue["ask"] - 0.4, 0.6, 2.4)
        _part(_fire(cue["army"] - cue["ask"] + 1.5), cue["ask"] - 0.9, cue["army"] + 0.1, 0.6, 0.6)
        _part(lament(dur) * 0.3, cue["ask"] - 0.6, cue["army"] + 0.6, 1.6, 1.4)
        _part(song, cue["army"] - 0.1, dur, 0.8, 0.8)
    elif name in ("front47",):  # Day reel Day 47: písnička ze hry u posledního zápasu, od Edmunda a Waltera tichý lament, dvě vzdálené píšťalky
        raw = subprocess.run(["ffmpeg", "-loglevel", "error", "-i", os.path.join(ROOT, "marketing", "audio", "truce_song.mp3"), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"], capture_output=True, check=True).stdout
        song = np.frombuffer(raw, dtype=np.float32).astype(float); song = song / np.abs(song).max() * 0.46
        music = drone(dur) * 0.1
        def _part(src, t0, t1, fi, fo):
            n = min(int((t1 - t0) * SR), len(src), len(music) - int(t0 * SR)); seg = src[:n].copy(); a, b = min(int(fi * SR), n), min(int(fo * SR), n)
            seg[:a] *= np.linspace(0, 1, a); seg[n - b:] *= np.linspace(1, 0, b); music[int(t0 * SR):int(t0 * SR) + n] += seg
        def _whistle(sec=0.75):
            t = np.arange(int(sec * SR)) / SR; f = 2350 + 45 * np.sign(np.sin(2 * np.pi * 27 * t)); x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.25 * np.random.default_rng(47).normal(0, 1, len(t)) * 0.4
            return x * np.minimum(1, t / 0.04) * np.minimum(1, (sec - t) / 0.2) * 0.07
        _part(song, cue["match"] - 0.5, cue["pair"] + 0.2, 0.5, 2.0)
        _part(lament(dur) * 0.34, cue["pair"] - 0.8, dur, 1.6, 1.0)
        for at in (cue["whistle"] + 0.1, cue["whistle"] + 0.45):
            i = int(at * SR); w = _whistle() * (1.0 if at < cue["whistle"] + 0.2 else 0.6); music[i:i + len(w)] += w
    elif name in ("zaza",):  # akviziční: tíživý příběh rodu (lament), na konci bubny
        music = lament(dur) * 1.3 + drone(dur) * 0.4 + rain(dur) * 0.4
    elif name in ("wire2",):  # výzva WIRE před zimou: tichá noc, pak bubny u stavu drátu a výzvy
        music = war_score(dur, cue, hits=("state", "cta")) * 0.9 + rain(dur) * 0.3
    elif name in ("front49",):  # Day reel Day 49: bubny u raidu a tanku, dron pod tabákem
        music = war_score(dur, cue, hits=("day", "raid", "fallen", "tank", "cta")) * 0.85 + drone(dur) * 0.45
    elif name in ("front48",):  # Day reel Day 48 + výzva RAID: dron, bubny u padlých, jmen, výzvy a světlice
        music = war_score(dur, cue, hits=("shell", "fallen", "names", "cta", "end")) * 0.85 + drone(dur) * 0.45
    elif name in ("storm", "storm2"):  # výzva RAID + Storm Platoon: tichá noc, bubny při výpadu a při jménu čety
        music = war_score(dur, cue, hits=("hook", "jump", "storm", "cta")) * 0.9 + drone(dur) * 0.4 + rain(dur) * 0.05
    elif name in ("raiddef", "front33"):  # RAID x DEFEND: tichá noc, roh a dron, gong při plynu, bubny při raidu a výzvách
        music = gas_horn(dur, 0.0, dur - 0.5, 0.05) + drone(dur) * 0.5 + war_score(dur, cue, hits=("day", "hook", "go", "ready", "call", "def")) * 0.85 + rain(dur) * 0.05
        if "gas" in cue:
            add(music, gas_gong(), cue["gas"])
    elif name in ("recruit",):  # akviziční reel: lehká pochodová hudba do pozadí pod hlasem, údery jen na začátku a u výzvy
        music = recruit_score(dur, cue) * 0.7 + rain(dur) * 0.03
    elif name in ("front26", "front27", "front28"):  # Day reel Day 26: dobytí lomu, tunel a raid: bubny na zlomech, dron, dopad u výzvy
        music = war_score(dur, cue, hits=("day", "plan", "raid", "cta")) * 0.85 + drone(dur) * 0.45 + rain(dur) * 0.05
    elif name in ("front25",):  # Day reel Day 25: Mess Hall (teplo), pak jih (napětí): lament + dron, bubny na výzvě
        music = lament(dur) * 0.6 + drone(dur) * 0.5 + war_score(dur, cue, hits=("south", "thanks", "cta")) * 0.7 + rain(dur) * 0.04
        for _k in ("count",):
            if _k in cue:
                add(music, bell(), cue[_k])
    elif name in ("front24",):  # Day reel Day 24: letadlo z jihu: tíživý dron, válečné bubny na zlomech, gong při dopadu
        music = war_score(dur, cue, hits=("day", "crash", "letter", "new", "cta")) * 0.8 + drone(dur) * 0.5 + rain(dur) * 0.05
        for _k in ("crash", "count"):
            if _k in cue:
                add(music, gas_gong(), cue[_k])
    elif name in ("front23",):  # Day reel Day 23: smutný den po plynu: lament, tichý roh a dron, bez bubnů, zvon u čísla padlých
        music = lament(dur) * 1.1 + gas_horn(dur, 0.0, dur - 0.5, 0.08) + drone(dur) * 0.5 + rain(dur) * 0.05
        for _k in ("count",):
            if _k in cue:
                add(music, bell(), cue[_k])
                add(music, gas_gong(), cue[_k] + 0.2)
    elif name in ("front22",):  # Day reel Day 22: gong z nábojnice při varování, roh pod hlasem, bubny na výzvě
        music = siren(dur, 1.0, dur - 0.8, 0.10) + gas_horn(dur, 0.0, dur - 0.5, 0.07) + drone(dur) * 0.5 + war_score(dur, cue, hits=("day", "drop", "cloud", "fell", "cta")) * 0.9 + rain(dur) * 0.08
        for _k in ("tele", "cloud", "count"):
            if _k in cue:
                add(music, gas_gong(), cue[_k])
    elif name in ("gas", "doom"):  # plynový poplach: gong z nábojnice a hluboký polní roh pod hlasem, temný dron, bubny jen na výzvě
        music = gas_horn(dur, 0.0, dur - 0.5) + drone(dur) * 0.55 + rain(dur) * 0.08 + war_score(dur, cue, hits=("cta", "pick")) * 0.55
        for _k in ("hook", "mask", "friends", "this", "died", "lived"):  # gong z nábojnice na začátku, u masky a u výzvy „tell your friends“
            if _k in cue:
                add(music, gas_gong(), cue[_k])
    elif name in ("share1",):  # výzva Winter Supply: zimní vánoční hudba bez válečných bubnů, údery u zlomů
        music = winter_score(dur, cue) * 0.6 + rain(dur) * 0.02
    elif name in ("front21",):  # Day reel Day 21: nový pilot Nils Koalaman, křídlo z tabule, závod
        music = war_score(dur, cue, hits=("day", "lot", "wing", "fell", "race", "cta")) * 1.0 + rain(dur) * 0.1
    elif name in ("war20",):  # náborový reel Day 1 → Day 20: výbuchy v hooku, bubny na střizích montáže, výzva
        music = war_score(dur, cue, hits=("hook", "comment", "harder", "m3", "m8", "crash", "cta")) * 1.05 + rain(dur) * 0.1
    elif name in ("front20",):  # Day reel Day 20: poslední let pilota Nilse
        music = war_score(dur, cue, hits=("day", "lot", "fall", "thanks", "fell", "cta")) * 1.0 + rain(dur) * 0.15
    elif name in ("front19",):  # Day reel Day 19: Silas a kolie Maggie, raid, dopisy, patroni
        music = war_score(dur, cue, hits=("day", "raid", "dog", "thanks", "fell", "cta")) * 1.0 + rain(dur) * 0.1
    elif name in ("leaders",):  # reel o vůdcích: ticho před bubny u jmen vůdců a výzvy
        music = war_score(dur, cue, hits=("title", "heg", "con", "gaz", "cta")) * 0.95 + rain(dur) * 0.1
    elif name in ("house",):  # příběhový reel rodu Acquillae: rod Acquillae, pět padlých na jednom stanovišti, komentář, pes
        music = war_score(dur, cue, hits=("day", "five", "comment", "dog", "fell", "cta")) * 1.0 + rain(dur) * 0.1
    elif name in ("front18",):  # Day reel Day 18: příběh pastýře Karla Hiera, nemocnice, závod, výzva
        music = war_score(dur, cue, hits=("day", "gap", "raid", "bonds", "fell", "cta")) * 1.0 + rain(dur) * 0.1
    elif name in ("front17",):  # Day reel Day 17: příběh nejdéle žijícího hráče, střelba, výzva
        music = war_score(dur, cue, hits=("day", "fell", "hero", "duel", "cta")) * 1.0 + rain(dur) * 0.15
    elif name in ("front16",):  # Day reel Day 16: kartičky, raid v dešti, nejkrvavější den, hlasování
        music = war_score(dur, cue, hits=("day", "wings", "raid", "cost", "vote", "cta")) * 1.05 + rain(dur) * 0.45
    elif name in ("cards",):  # virální reel o kartičkách: napětí, odhalení karet, bubny ke konci
        music = war_score(dur, cue, hits=("hook", "raid2", "wire", "letter", "wings", "cta")) * 0.95 + rain(dur) * 0.2
    elif name in ("front15",):  # Day reel Day 15: bouře, pak dramatická výzva k nočnímu raidu
        music = war_score(dur, cue, hits=("day", "fell", "hero", "joined", "raid", "over", "cta")) * 1.1 + rain(dur) * 0.45
    elif name in ("front14",):  # Day reel Day 14: noc drátařů, hrdinové dne
        music = war_score(dur, cue, hits=("day", "fell", "hero", "joined", "cta")) * 1.05 + rain(dur) * 0.2
    elif name in ("front13",):  # Day reel Day 13: první sníh, drát a výzva WIRE
        music = war_score(dur, cue, hits=("day", "fell", "wire", "joined", "cta")) * 1.05 + rain(dur) * 0.2
    elif name in ("front12",):  # Day reel Day 12: psi (klid), pak dělo a válka
        music = war_score(dur, cue, hits=("day", "gun", "fell", "race", "joined", "cta")) * 1.1 + rain(dur) * 0.25
    elif name in ("tankcall",):  # nábor tankistů: krátká rychlá bojová hudba, bez hlasu
        music = war_score(dur, cue, hits=()) * 1.3 + rain(dur) * 0.08
    elif name in ("trialD",):  # akviziční trial D: rychlá bojová hudba, výrazné údery
        music = war_score(dur, cue, hits=("hook", "spawn", "real", "raid", "wire", "south", "news", "cta")) * 1.25 + rain(dur) * 0.1
    elif name in ("dig",):  # reel o kopání miny: napětí, údery u zlomů
        music = war_score(dur, cue, hits=("quarry", "plan", "counter", "call", "cta")) * 1.15 + rain(dur) * 0.1
    elif name in ("trialC",):  # akviziční trial: rychlá bojová hudba
        music = war_score(dur, cue, hits=("hook", "real", "gun", "dogs", "mine", "cta")) * 1.2 + rain(dur) * 0.1
    elif name in ("dogs", "patrons"):  # novinka Trench Dogs: jemná, teplá hudba (tklivá melodie + rain), bez válečných bubnů
        music = lament(dur) * 1.1 + drone(dur) * 0.3 + rain(dur) * 0.35
    elif name in ("front11",):  # nemocnice a nemoci (tíživé), pak mlýn, dělo a 1 000 Concordu
        music = war_score(dur, cue, hits=("open", "sick", "mill", "gun", "big", "army", "cta")) * 1.1 + rain(dur) * 0.3
    elif name in ("front10",):  # bojová a hrdinská hudba (raid + 1 000 na frontě)
        music = war_score(dur, cue, hits=("open", "raid", "canal", "big", "army", "cta")) * 1.3 + rain(dur) * 0.15
    elif name in ("front9",):  # bojová hudba (raid)
        music = war_score(dur, cue, hits=("deadly", "raid", "cta")) * 1.3 + rain(dur) * 0.2
    else:
        music = (lament(dur) * 1.3 + drone(dur) * 0.35 + rain(dur) * 0.7) if name in ("barrage", "rip", "wire", "night6", "front6", "front7", "front8", "bonds") else drone(dur) * 1.1 + rain(dur)
    fx = np.zeros(n)
    beat = 60 / 70
    # bubny: od Hegemonie, ztichnou před půlnocí a po dědicovi se rozjedou ke konci
    t = start
    while t < dur - 3 and name not in ("film50", "front50", "front51", "front52", "front53", "front54", "counting", "drysocks", "ridge", "hill304", "recruit", "raiddef", "front33", "front9", "front10", "front11", "roll", "lone", "growth", "dogs", "patrons", "trialC", "trialD", "share1", "front12", "front13", "front14", "front15", "cards", "front16", "front17", "front18", "front19", "front20", "war20", "front21", "gas", "doom", "front22", "front23", "front24", "front25", "front26", "front27", "storm", "storm2", "house", "leaders", "wire2") and not name.startswith("news"):  # ridge má bubny přímo v hudbě (epic_score)
        quiet = any(a < t < b for a, b in quiet_parts)
        if not quiet:
            strength = 0.3 + 0.7 * min(1, (t - start) / (dur - start - 10))
            dk = 0.4 if name in ("barrage", "rip", "night6", "front6", "front7", "front8", "front9", "bonds") else 1  # u tesklivé hudby jen tlumený pohřební buben
            add(music, drum(strength) * dk, t)
            if t > double and name not in ("barrage", "rip", "night6", "front6", "front7", "front8"):
                add(music, drum(strength * 0.5), t + beat / 2)
        t += beat
    for at, kind, arg in meta["sfx"]:
        if kind == "shell":
            add(fx, boom(bool(arg)), at)
        elif kind == "boomv":  # výbuch v obraze, hlasitost podle scénáře
            add(fx, boom(arg > 0.45) * arg, at)
        elif kind == "shoot":
            add(fx, rifle(1.0), at)
        elif kind == "shot":  # výstřel zblízka
            add(fx, pistol() * 1.5, at)
        elif kind == "type":
            add(fx, typewriter(arg), at)
        elif kind == "bell":
            add(fx, bell(), at)
        elif kind == "tank":
            add(fx, tank_engine(arg), at)
        elif kind == "stamp":
            add(fx, stamp(), at)
        elif kind == "whistle":
            add(fx, whistle(), at)
        elif kind == "tick":
            add(fx, counter(arg), at)
        elif kind == "medal":
            add(fx, chime(), at)
        elif kind == "reveal":
            add(fx, reveal(), at - 0.5)
        elif kind == "barrage":
            for k in np.arange(0, arg, 0.28):
                add(fx, boom(rng.random() < 0.4) * rng.uniform(0.5, 0.9), at + k + rng.uniform(0, 0.12))
        elif kind == "drum":
            add(fx, drum(1.6), at)
            add(fx, boom(True) * 0.5, at)
        elif kind == "end":
            add(fx, drum(1.8), at)
            add(fx, boom(True) * 0.7, at)
    for at in [] if name in ("drysocks", "counting", "film50", "front50", "front51", "front52", "front53", "front54") else rng.uniform(4, dur - 2, int(dur * (0.25 if name in ("barrage", "ridge") else 0.7))):
        add(fx, rifle(rng.uniform(3, 6)), at)
    # hlas: lehké teplo + krátká ozvěna zákopu
    vp = os.path.join(REELS, f"_{name}_vo.wav")
    if os.path.exists(vp):
        with wave.open(vp) as w:
            voice = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
    else:  # reel bez hlasu (např. tankcall): jen hudba a efekty
        voice = np.zeros(n)
    voice = np.pad(voice, (0, max(0, n - len(voice))))[:n]
    wet = np.zeros(n)
    for d, g in ((0.043, 0.16), (0.089, 0.1), (0.15, 0.06)):
        k = int(d * SR)
        wet[k:] += voice[:-k] * g
    voice = voice + lowpass_fast(wet, 2500, 1)
    voice = np.tanh(voice * 2.2) / np.tanh(2.2)
    # ducking: hudba a efekty ustoupí, když vypravěč mluví
    level = lowpass_fast(np.abs(voice), 4, 2)
    duck = 1 - 0.6 * np.clip(level / (np.percentile(level[level > 1e-4], 60) + 1e-9), 0, 1) if (level > 1e-4).any() else np.ones(n)
    bed = (music * 0.75 + fx * 0.85) * duck
    fade = int(1.0 * SR)
    bed[-fade:] *= np.linspace(1, 0, fade)
    bed = np.tanh(bed * 1.3) / np.tanh(1.3)
    mix = bed * (0.55 if voice.any() else 1.0) + voice * 0.95
    mix = mix / (np.max(np.abs(mix)) + 1e-9) * 0.89
    stereo = np.stack([mix, np.roll(mix, int(0.008 * SR)) * 0.97], axis=1)
    wav = os.path.join(REELS, f"_{name}.wav")
    with wave.open(wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((stereo * 32767).astype(np.int16).tobytes())
    out = os.path.join(REELS, f"{name}_sound.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", os.path.join(REELS, f"{name}.mp4"), "-i", wav,
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-shortest", out], check=True)
    print("hotovo:", out)


if __name__ == "__main__":
    for nm in sys.argv[1:] or ["teaser", "enlist", "sides", "howto"]:
        build_story(nm) if drums_of(nm) else build(nm)
