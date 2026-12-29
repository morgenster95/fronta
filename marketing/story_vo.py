"""Voiceover k příběhovému promo videu (reel „story“): Microsoft Edge TTS (zdarma, bez klíče) → WAV + časy vět.

Každá věta má pevný začátek v sekundách (stejné časy používá scénář ve web/src/reel.js → záběry sedí na hlas).
Skript ověří, že se věta vejde před začátek další, a uloží marketing/reels/story.vo.json (začátek, délka, text).
Použití: python marketing/story_vo.py [scénář=story|day1] [hlas]
Výstup: marketing/reels/_<scénář>_vo.wav a <scénář>.vo.json.
"""
import asyncio
import json
import os
import subprocess
import sys
import wave

import edge_tts
import numpy as np

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REELS = os.path.join(ROOT, "marketing", "reels")
TMP = os.path.join(REELS, "_vo")
NAME = sys.argv[1] if len(sys.argv) > 1 else "story"
# profil vypravěče podle scénáře: (hlas, rychlost, výška); reel „ridge“ má energičtější hlas
PROFILES = {"film50": ("en-GB-RyanNeural", "-3%", "-4Hz"), "newshist": ("en-GB-ThomasNeural", "-6%", "-2Hz"), "trialD": ("en-GB-RyanNeural", "+14%", "+0Hz"), "ridge": ("en-US-GuyNeural", "+12%", "+0Hz"), "front23": ("en-US-ChristopherNeural", "-10%", "-2Hz"), "war20": ("en-US-ChristopherNeural", "+6%", "+0Hz")}  # war20: náborový reel, modernější americký hlas (uživatel 30. 11.)
PROFILE = PROFILES.get(NAME) or (("en-GB-RyanNeural", "+0%", "-3Hz") if NAME.startswith("news") else None)  # Front News: klidný hlas hlasatele
VOICE = sys.argv[2] if len(sys.argv) > 2 else (PROFILE[0] if PROFILE else "en-GB-RyanNeural")
SR = 44100

# [začátek s, text]; časy drží krok se scénářem „story“ v reel.js
LINES = [
    [2.6, "Six winters. One valley of mud."],
    [6.4, "The Great War ended everywhere else. Here... it never did."],
    [11.6, "On one side, the Hegemony. Field grey, and iron discipline."],
    [17.0, "On the other, the Concord. Free men in khaki, who only want to go home."],
    [23.2, "And between them, a front full of empty posts. Rifles with no names."],
    [29.2, "That's where you come in."],
    [31.2, "Comment your side under our pinned reel, and a soldier takes the line. With your name on it. For good."],
    [39.4, "Rifleman. Sniper. Stretcher bearer. Every soldier gets a trade, a rank, and a service record, written one day at a time."],
    [51.0, "Every midnight, the front turns. Men are wounded. Men are promoted. Some don't come back."],
    [60.2, "But no name dies out. When a soldier falls, the next of the family picks up the rifle."],
    [67.0, "And every day, you decide what happens next. Hold the line, or go over the top. Vote in the comments."],
    [76.0, "Five hundred claimed soldiers, and the big guns wake up."],
    [80.2, "The first hundred recruits wear the First Wave medal. Forever."],
    [85.6, "Find yourself on the front. Link in bio."],
    [89.8, "Comment Concord... or Hegemony."],
    [92.6, "Your front needs you."],
]
SECONDS = 97

# Den 1: co se stalo, závod o Verdel Ridge, Trench Gazette (scénář web/src/reel-day1.js)
SCRIPTS = {
    "tankcall": ([
        [0.4, "Thirty-four soldiers will get a tank."],
        [2.9, "Twenty-four seats for the Hegemony. Ten for the Concord."],
        [6.6, "Comment tank and your side. I will draw the crews."],
        [10.7, "If your tank burns, your diary writes it down."],
        [14.4, "Everyone else stays in the trench."],
        [16.9, "Comment tank and your side."],
    ], 20),
    "story": (LINES, SECONDS),
    "day1": ([
        [1.2, "Day one."],
        [3.0, "Yesterday they were strangers on Instagram. Tonight, thirty-two of them stand in the mud of Verdel Ridge."],
        [11.0, "Eighteen for the Hegemony. Fourteen for the Concord."],
        [15.2, "The only machine gun on the ridge belongs to Masis."],
        [18.6, "The Concord brought a sapper, and a cook. Never underestimate the cook."],
        [24.2, "And now, the first real fight. The race for Verdel Ridge."],
        [29.2, "The first side to bring one hundred soldiers to the front takes the heights."],
        [33.4, "Three days of artillery on the enemy. A safer week for everyone on the winning side."],
        [39.0, "And the soldier who tips the balance becomes a hero."],
        [42.6, "Every morning, the Trench Gazette prints what happened on the line."],
        [46.4, "The weather. The new arrivals. Who was hurt, and who came home."],
        [52.8, "If your name is in it, you were there."],
        [55.6, "Every friend you bring is one more rifle."],
        [58.2, "Comment Concord... or Hegemony."],
        [60.6, "Link in bio."],
    ], 64),
}
# denní reely (tools/day-reel.mjs) mají věty v marketing/reels/<scénář>.script.json
if NAME not in SCRIPTS and os.path.exists(os.path.join(REELS, f"{NAME}.script.json")):
    _sc = json.load(open(os.path.join(REELS, f"{NAME}.script.json")))
    SCRIPTS[NAME] = (_sc["lines"], _sc["seconds"], _sc.get("auto", False))
LINES, SECONDS, *_auto = SCRIPTS[NAME]
# auto: věta začne hned po předchozí (nejdřív ve svém čase), žádná hluchá místa; délka videa podle hlasu
AUTO = bool(_auto and _auto[0])
RATE = PROFILE[1] if PROFILE else ("+4%" if AUTO else "-6%")  # denní a novinkové reely svižněji
PITCH = PROFILE[2] if PROFILE else "-6Hz"
GAP, TAIL = 0.25, 3.2




async def speak(text, path):
    # pomalejší a hlubší vypravěč (denní a novinkové reely svižněji, viz RATE ze .script.json)
    await edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH).save(path)


def to_wav(src, dst):
    # oříznout ticho na začátku/konci, mono 44,1 kHz
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-af",
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
                    "-ac", "1", "-ar", str(SR), dst], check=True)
    with wave.open(dst) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768


def main():
    os.makedirs(TMP, exist_ok=True)
    track = np.zeros(int((SECONDS + (60 if AUTO else 0)) * SR), np.float32)
    meta = []
    ok = True
    cursor = 0.0
    for i, line in enumerate(LINES):
        at, text = line[0], line[1]
        lid = line[2] if len(line) > 2 else None
        if text.startswith("~"):  # „~6.5“ = ticho 6,5 s (scéna bez vypravěče, např. dialog vojáků v obraze)
            x = np.zeros(int(float(text[1:]) * SR), np.float32)
        else:
            mp3 = os.path.join(TMP, f"{NAME}{i:02d}.mp3")
            asyncio.run(speak(text, mp3))
            x = to_wav(mp3, os.path.join(TMP, f"{NAME}{i:02d}.wav"))
        dur = len(x) / SR
        if AUTO:
            at = round(max(at, cursor), 2)
            cursor = at + dur + GAP
            flag = ""
        else:
            nxt = LINES[i + 1][0] if i + 1 < len(LINES) else SECONDS - 1
            flag = "" if at + dur + 0.25 <= nxt else f"  !!! přetéká o {at + dur + 0.25 - nxt:.2f} s"
        ok = ok and not flag
        print(f"{at:6.1f}  {dur:5.2f} s  {text}{flag}")
        s = int(at * SR)
        track[s:s + len(x)] += x[: len(track) - s]
        meta.append([at, round(dur, 2), text] + ([lid] if lid else []))
    seconds = round(cursor + TAIL, 1) if AUTO else SECONDS
    track = track[: int(seconds * SR)]
    with wave.open(os.path.join(REELS, f"_{NAME}_vo.wav"), "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(track, -1, 1) * 32767).astype(np.int16).tobytes())
    json.dump({"seconds": seconds, "voice": VOICE, "lines": meta}, open(os.path.join(REELS, f"{NAME}.vo.json"), "w"), indent=1)
    print("OK" if ok else "NĚKTERÉ VĚTY PŘETÉKAJÍ")


if __name__ == "__main__":
    main()
