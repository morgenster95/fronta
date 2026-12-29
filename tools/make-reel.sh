#!/usr/bin/env bash
# Celý reel jedním příkazem (lokálně i v GitHub Actions, workflow „reel“):
#   bash tools/make-reel.sh <scénář> [crf=29]
# 1) data webu ze state.json  2) voiceover (jen když má scénář text v marketing/story_vo.py)
# 3) vývojový server + natočení (tools/record-reel.mjs)  4) zvuk (marketing/reel_audio.py)
# 5) zmenšení pro Instagram → marketing/promo/reel_<scénář>.mp4
# REEL_GPU=1 (tools/render-local.sh na PC s NVIDIA): natáčení přes GPU + screencast + NVENC (tools/record-reel.mjs); v Actions se nemění
set -euo pipefail
NAME="${1:?scénář, např. raid}"
CRF="${2:-29}"
[[ "$NAME" =~ ^(news|film) ]] && CRF="${2:-20}"   # Front News na YouTube: vyšší kvalita (YouTube si video stejně překóduje)
cd "$(dirname "$0")/.."
PY="${PYTHON:-python3}"; command -v "$PY" >/dev/null || PY=python

T0=$SECONDS; lap() { echo "⏱ $1: $((SECONDS - T0)) s"; T0=$SECONDS; }
npm run -s data:build
[ "$NAME" = "ridge" ] && node tools/ridge-reel.mjs   # podklady z aktuálního stavu (vítěz, hrdina, hlas hráče, počty)
[ "$NAME" = "counting" ] && node tools/counting-data.mjs   # počty stran a věty hlasu z aktuálního stavu
[ "$NAME" = "rip" ] && node tools/rip-data.mjs   # padlí posledního tahu
if [[ "$NAME" =~ ^day[0-9]+$ ]] && [ "$NAME" != "day1" ]; then node tools/day-reel.mjs; [ -f "marketing/reels/$NAME.script.json" ] || { echo "stav hry je v jiném dni než $NAME"; exit 1; }; fi   # denní reel z aktuálního stavu
if grep -q "\"$NAME\": (" marketing/story_vo.py || [ -f "marketing/reels/$NAME.script.json" ]; then "$PY" marketing/story_vo.py "$NAME"; fi
lap "data + hlas"

REEL=1 npx vite --port 5187 --strictPort >/tmp/reel-vite.log 2>&1 &
VITE=$!
trap 'kill $VITE 2>/dev/null || true' EXIT
for i in $(seq 60); do curl -sf http://localhost:5187/ >/dev/null && break; sleep 1; done
node tools/record-reel.mjs "$NAME"
kill $VITE 2>/dev/null || true
lap "natočení"

"$PY" marketing/reel_audio.py "$NAME"
lap "zvuk"
mkdir -p marketing/promo
# i lokálně libx264 (9. 12.: na i9 trvá ~8 s, NVENC by byl stejně rychlý, ale při stejné kvalitě 2× větší soubor)
ffmpeg -y -loglevel error -i "marketing/reels/${NAME}_sound.mp4" -c:v libx264 -crf "$CRF" -preset slow -pix_fmt yuv420p \
  -c:a aac -b:a 160k -movflags +faststart "marketing/promo/reel_${NAME}.mp4"
lap "zmenšení pro IG"
ls -la "marketing/promo/reel_${NAME}.mp4"
