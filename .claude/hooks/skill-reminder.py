#!/usr/bin/env python3
"""UserPromptSubmit hook: když zpráva uživatele mluví o videu, grafice nebo textu o světě, připomene načíst skill (tabulka v CLAUDE.md)."""
import json, re, sys
try:
    p = (json.load(sys.stdin).get("prompt") or "").lower()
except Exception:
    sys.exit(0)
need = []
if re.search(r"video|reel|story|stories|post|popisek|patreon|render|fronta|queue|publik|vydej|vydáš|instagram|\big\b|day \d|thumbnail", p):
    need.append("reel-checklist")
if re.search(r"obr[aá]z|grafik|sprite|sprit|pixellab|scén|scen|mapa|mapu|kresl|ilustr|post|reel|video|thumbnail", p):
    need.append("mud-iron-art")
if re.search(r"lore|bible|svět|svet|příběh|pribeh|noviny|gazette|vůdc|vudc|brandt|hale|wray|concord|hegemon|popisek|hlas|voiceover|text|day reel|reel|video|patreon", p):
    need.append("lore-check")
if need:
    print("Připomínka (CLAUDE.md, tabulka SKILLY): před prací načti skill(y) " + ", ".join(dict.fromkeys(need)) + " a drž postup z docs/PROCESSES.md. Načti jen ty, které se úkolu opravdu týkají.")
