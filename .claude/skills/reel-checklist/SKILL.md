---
name: reel-checklist
description: Kontrolní seznam pro KAŽDÉ video, reel, Day reel, story nebo post pro MUD & IRON od nápadu po zařazení do fronty. Použij VŽDY, když se dělá, renderuje, kontroluje, posílá nebo zařazuje video či příspěvek na Instagram/Patreon. Hlídá čísla, lore, pravidla uživatele a povinné navazující kroky (story, Patreon, scenes-used), aby se na nic nezapomnělo.
---

# reel-checklist: nic nezapomenout (uživatel 9. 12.: „nechci chyby“)

Podrobné postupy a rozpory v pravidlech: `docs/PROCESSES.md` (nejdřív přečti). Tenhle seznam je jeho zkrácená video verze.

Projdi VŽDY po řadě. Pravidla jsou v CLAUDE.md (Pravidla, Reely z cloudu), tohle je pořadí a odškrtávání. Ve zprávě uživateli stručně napiš, co je ověřeno.

## 1. Před psaním
- Lore: spusť skill `lore-check` (krok 0: světová bible `docs/canon/WORLD_BIBLE.md`, věta po větě, časové údaje jen podle bible). Uživateli napiš, co s čím sedí.
- Číslo dne: Day reel ukazuje včerejší den podle kalendáře (Den 1 = 9. 11.), ve zprávách vždy zobrazené číslo (`state.day − 1`).
- Day reel dneška je KRÁTKÝ a jen podstatné z novin (kolik padlo, ne „přibylo N lidí“), vzor `web/src/reel-front29.js`. Dlouhý jen když je co vyprávět (vzor `front14`).
- Data z novin (`state.chronicle`) do `marketing/reels/front<N>.data.json`; čísla neber z hlavy.
- Filmové scény nové (`marketing/reels/scenes-used.json`), hlas `en-GB-RyanNeural`, titulek jen `dayTitle()`, „MUD AND IRON“ (žádné „&“).

## 2. Před renderem (náhled vždy dřív)
- Náhled lokálně (`REEL=1 npx vite --port 5187 --strictPort`, puppeteer snímky). U nového generování v PixelLabu a u dlouhého renderu nejdřív ukázat uživateli.
- **Čísla:** každé číslo v obraze = hlas = titulky = popisek = data. Kontroluj KONCOVOU hodnotu po dopočítání, ne snímek uprostřed animace.
- **Náklad na postavě (uživatel 1. 1., Day 53):** nekreslit v kódu pytel ani jinou věc na rameno či hlavu chodící postavy (vypadá to jako klobouk a postava to nedrží). Náklad veze povoz, nebo leží na zemi dál od postav.
- **Počítadla (1. 1., Day 53):** konečné číslo musí stát na obraze aspoň 1 s. Skutečný hlas bývá kratší než odhad v náhledu, proto počítání spouštěj hned na začátku věty (do ~1 s dopočítat) a po renderu zkontroluj snímky po 0,5 s, že je konečná hodnota čitelná.
- Texty: nic useknutého ani zalomeného do tří řádků (podtitulek, výzvy), titulky mimo bezpečné pásy IG (nahoře 14 %, dole 20 %), čitelný a dost jasný záběr.
- Scény: snímek po 0,5 s; nikdo se neobjeví ani nezmizí, nikdo nestojí zkamenělý, žádní duchové (`alpha < 1`), směr střelby a plazení (Hegemonie sever, Concord jih; val k nepříteli), měřítko rekvizit 1:1.
- Představovaný voják celý vidět (reflektor), raněný jen kartou.
- Výzvy RAID / WIRE / hlasování: čas zveřejnění až PO novinách (13:00 UTC), jinak běží jen pár minut.

- **Náhled vždy ve velikosti natáčení: viewport 540×960, deviceScaleFactor 1** (jako `tools/record-reel.mjs`), pak teprve zvětšit. 23. 12. byl náhled 1080×1920: texty a zoom mapy vyšly v hotovém videu dvakrát větší a cedulky zakryly nadpisy.
- U náhledu posílaného uživateli ověř délku (`ffprobe`), 23. 12. odešel useknutý na 6 s.

## 3. Render
- `marketing/reels/render.json` `{"name":"front<N>","v":n}` na `main` (postup přes `tmpmain`, viz předchozí praxe), workflow `reel`. Naplánuj kontrolu (`send_later`).
- Po renderu stáhni z Release `media` (REST `gh api`), kontaktní list **včetně koncových snímků každé sekce**, ověř čísla proti hlasu a datům, duchy, titulek DAY N, závěr MUD AND IRON. Teprve pak `SendUserFile` uživateli.

## 4. Po schválení (výslovném) – nic nevynechat
1. `queue.json`: položka reelu (`publishAt` UTC; CET = UTC+1). Popisek anglicky, **max 5 hashtagů, žádné @označení hráčů**, uvádí počet hráčů na frontě (u Day reelu).
2. **Story ke každému příspěvku:** `node tools/story-for.mjs <id> --video` (reel do 60 s; delší: `--still snimek.png --title "DAY N"`). Čas = příspěvek + 10 min.
3. **Patreon ke každému videu:** thumbnail 1920×1080 (`marketing/make_patreon_thumb.py`) + text postu anglicky (příběhy dne, čísla, „Behind the scenes“ pro Field Post, poděkování patronům, „Play free: mudandiron.app“). Thumbnail přes `SendUserFile`, text do zprávy.
4. Scény zapsat do `marketing/reels/scenes-used.json`.
5. Nic nepublikovat na IG bez výslovného souhlasu (schválení příspěvku platí i pro jeho story).
6. Video z Release se nemaže, dokud čeká i story.

## 5. Když se objeví nová chyba
Hned ji zapiš jako pravidlo do CLAUDE.md a doplň sem příslušný bod, ať se neopakuje.
