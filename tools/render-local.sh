#!/usr/bin/env bash
# Reel lokálně na vlastním PC s grafickou kartou NVIDIA místo workflow „reel“ na GitHubu (od 9. 12. 2026):
#   bash tools/render-local.sh <scénář> [crf=29] [--no-upload] [--cpu] [--no-pull]   (nejdřív sám udělá git pull)
#   (z PowerShellu: .\tools\render-local.ps1 <scénář> …)
# Dělá totéž co workflow reel: tools/make-reel.sh (data, hlas edge-tts, natočení v headless Chrome, zvuk, zmenšení pro IG)
# → marketing/promo/reel_<scénář>.mp4 → GitHub Release „media“ (--clobber) → workflow media nasadí na GitHub Pages
# (https://assets.mudandiron.app/reel_<scénář>.mp4). Natáčení: Chrome na GPU (ANGLE/D3D11), snímání přes CDP screencast,
# mezivýsledek NVENC; IG verze libx264 jako v cloudu. front29 (31 s videa): ~75 s celkem místo ~10 min v Actions.
# Podklady marketing/reels/<scénář>.*.json zůstanou jen v tomhle klonu (workflow je commituje do main; tady ne,
# do main jen se souhlasem uživatele, docs/PROCESSES.md). Nic nepublikuje na Instagram.
# Potřebuje: Node, Python s edge-tts + numpy (`python`, ne zástupce `python3` z Microsoft Store), ffmpeg s h264_nvenc,
# Chrome, přihlášené gh. Před renderem platí pravidla náhledu a kontroly (docs/PROCESSES.md kap. 7).
set -euo pipefail
NAME=""; CRF=""; UPLOAD=1; GPU=1; PULL=1
for a in "$@"; do
  case "$a" in
    --no-upload) UPLOAD=0 ;;
    --cpu) GPU=0 ;;
    --no-pull) PULL=0 ;;
    *) if [ -z "$NAME" ]; then NAME="$a"; else CRF="$a"; fi ;;
  esac
done
[ -n "$NAME" ] || { echo "použití: bash tools/render-local.sh <scénář> [crf] [--no-upload] [--cpu] [--no-pull]"; exit 1; }
cd "$(dirname "$0")/.."

# nejdřív čerstvý stav z GitHubu: scénáře, hlas a data mohl mezitím přidat Claude z mobilu nebo smyčka (loop)
if [ "$PULL" = 1 ] && git rev-parse --git-dir >/dev/null 2>&1; then
  echo "↓ git pull ($(git branch --show-current))"
  git pull -q --rebase --autostash || { echo "git pull se nepovedl (konflikt?), vyřeš ho, nebo spusť s --no-pull"; exit 1; }
fi

# python3 na Windows bývá jen zástupce z Microsoft Store → vždy skutečný python
if [ -z "${PYTHON:-}" ]; then
  for p in python python3; do "$p" -c "import edge_tts, numpy" 2>/dev/null && { PYTHON="$p"; break; }; done
  [ -n "${PYTHON:-}" ] || { echo "chybí Python s edge-tts a numpy (pip install edge-tts numpy)"; exit 1; }
fi
export PYTHON
if [ "$GPU" = 1 ] && ! ffmpeg -hide_banner -encoders 2>/dev/null | grep -q h264_nvenc; then echo "ffmpeg neumí h264_nvenc, jedu na CPU"; GPU=0; fi
export REEL_GPU="$GPU"
[ -d node_modules/puppeteer-core ] || npm ci --no-audit --no-fund

# port 5187 musí být volný; na Windows `kill` z bashe nezabije node.exe pod npx → uklidit podle portu
free_port() {
  if command -v powershell >/dev/null; then
    powershell -NoProfile -Command "Get-NetTCPConnection -LocalPort 5187 -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id \$_.OwningProcess -Force -ErrorAction SilentlyContinue }" || true
  fi
}
free_port
trap free_port EXIT

START=$SECONDS
echo "▶ $NAME (GPU=$GPU, python=$PYTHON)"
bash tools/make-reel.sh "$NAME" ${CRF:+"$CRF"}
F="marketing/promo/reel_${NAME}.mp4"
echo "⏱ výroba celkem: $((SECONDS - START)) s"
ffprobe -v error -show_entries format=duration,size -show_entries stream=codec_name,width,height -of compact "$F" || true

if [ "$UPLOAD" = 1 ]; then
  T=$SECONDS
  gh release view media >/dev/null 2>&1 || gh release create media --title media --notes 'Videa pro Instagram (reely, stories). Nejsou v gitu.'
  gh release upload media "$F" --clobber
  gh workflow run media.yml --ref main   # nasazení na GitHub Pages jako ve workflow reel
  echo "⏱ nahrání: $((SECONDS - T)) s"
  echo "Video (za pár minut, až doběhne workflow media): https://assets.mudandiron.app/reel_${NAME}.mp4"
fi
echo "⏱ celkem: $((SECONDS - START)) s"
