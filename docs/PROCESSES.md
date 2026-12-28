# PROCESSES: jak se co dělá a jak se to kontroluje (revize 9. 12. 2026)

**Tohle je jediný zdroj „jak postupovat“.** CLAUDE.md = trvalá pravidla, pojmy, stav hry a tabulka skillů; historie je v `docs/HISTORY_CLAUDE.md`. Při rozporu platí tenhle soubor a poté nejnovější pokyn uživatele. Každý postup má: kdy, kroky, kontrolu, co poslat uživateli.

## 0. Zlatá pravidla (platí vždy)
1. **Nic na Instagram bez výslovného souhlasu uživatele** (reel, story, post). Schválení příspěvku platí i pro jeho story. „Dej to tam, publikuji“ = zařadit do fronty, ne publikovat hned.
2. **Když pravidlo říká, co dělat, udělej to bez ptaní** (story, Patreon thumbnail + text). Ptát se jen na skutečné rozhodnutí uživatele (čas, obsah, peníze).
3. **Číslo = z dat, ne z hlavy.** Fakta z `state.chronicle` / `state.json` / novin. Při pochybnosti znovu načíst, ne tipovat. Uživateli vždy ZOBRAZENÉ číslo dne (`state.day − 1`).
4. **Svět = světová bible.** Text o dějinách, příčinách války, stranách, vůdcích, místech: `lore-check` (bible `docs/canon/WORLD_BIBLE.md`, věta po větě, časové údaje jen podle bible) a uživateli napsat, co s čím sedí.
5. **Před renderem a před generováním v PixelLabu náhled** (kontaktní list / mockup). Výjimka jen když uživatel výslovně řekne „renderuj“ nebo „generuj“ po ukázce.
6. **Nic nehlásit jako chybu, dokud to není ověřené.** Příklad 8. 12.: snímky uprostřed počítání čísel jsem označil za chyby. Kontrolovat koncový stav.
7. **Čas:** uživatel mluví v CET (UTC+1). „10 ráno“ = 09:00 UTC. Noviny (Roll call) 13:00 UTC = 14:00 CET. V odpovědi vždy uvést oba časy.
8. **Chyba uživatele nebo moje = hned pravidlo** do tohoto souboru (a CLAUDE.md jen odkaz).
10. **VŠE OVĚŘIT V ŽIVÉM ZDROJI, NIKDY Z PAMĚTI (uživatel 9. 12.: „jak mi můžeš dát starou informaci, musíš vše ověřovat“).** Hodnoty mechanik (šance, výstřely, závažnost, trvání rozkazů a bunkrů), stav hry a počty vždy čti přímo z `themes/front-ww1/theme.json`, `data/state.json`, kódu `engine/` a posledních novin, ne z CLAUDE.md, MECHANICS.md ani shrnutí (bývají zastaralé: 9. 12. jsem podle CLAUDE.md uvedl puškaře 40/40/20, ve hře je od 27. 11. 55/33/12 a `fire` 0,18; a že PILLBOXES platí ještě 2 dny, přitom bunkry jsou trvalé s opotřebením). Ve zprávě uveď, odkud číslo je (soubor/klíč). Když narazíš na zastaralý údaj v dokumentaci, hned ho oprav.
11. **SVĚTOVÁ BIBLE = TVRDÁ BRÁNA (uživatel 13. 12.).** Každý text o světě (noviny, zprávy ze světa, popisek, video, Discord, Patreon, příběhy) projde skillem `lore-check`, sekce „TVRDÁ BRÁNA“: nejdřív otevřít `docs/canon/WORLD_BIBLE.md`, pak do odpovědi napsat tabulku tvrzení s citací z bible, teprve potom editovat soubor. Chyba 13. 12.: Hale „konvoje z Port Ember“ (Port Ember je neutrální burza, zbraně jdou z Valenu a loděmi Zahranu) a trapný citát; slíbil jsem kontrolu věta po větě a neprovedl ji. Test `lore guard` v `engine/engine.test.js` hlídá jen nejhrubší věci (letopočty, světové strany, Port Ember jako dopravce), tabulku nenahrazuje.
9. **Odpovědi uživateli česky, stručně, bez omlouvání; texty ve hře/videu/IG anglicky** (jednoduchá US angličtina, žádné britské výrazy).

## 1. Git a nasazení
- Dev větev sezení: `claude/keen-feynman-35erj7`. `main` nasazuje smyčka (každých ~5 min). `data/state.json` a `data/state-records` ručně neupravovat (jen příkazy v `data/commands.json`).
- Změna pro `main` (render.json, queue.json, kód): `git fetch origin main` → `git checkout -B tmpmain origin/main` → `git checkout <dev> -- <soubory>` nebo úprava → commit → `git push origin tmpmain:main` (max 3 pokusy s `git pull --rebase`) → zpět na dev. Do `main` pouze to, co uživatel zadal nebo schválil.
- Před commitem kódu `npm test`. Commity končí řádky `Co-Authored-By` a `Claude-Session` podle systémové připomínky.
- **ROZPOR:** CLAUDE.md říká „commity do main“, systém říká „vyvíjej na dev větvi“. Praxe: práce na dev větvi, na `main` jen výslovně zadané věci (render, fronta, pravidla). Pokud auto-mód push na `main` zamítne, zeptat se uživatele, neobcházet.

## 2. Day reel (denní video)
**Kdy:** po ranních novinách (13:00 UTC). Číslo dne = včerejší den podle kalendáře (Den 1 = 9. 11.), `reelDay()`.
**Druh:** krátký (~30 s, vzor `reel-front29.js`) když se toho moc nedělo; plný (vzor `reel-front14.js`, 60–70 s, příběhy hráčů, nové filmové scény) když je co vyprávět. Uživatel (8. 12.): krátký, jen kolik padlo, ne „přibylo N lidí“.
1. **Podklady:** `state.chronicle` posledních novin → `marketing/reels/front<N>.data.json` (padlí, zasažení, nemocnice, počty na frontě, výzva).
2. **Lore:** skript `front<N>.script.json` projít `lore-check`. Hlas vždy `en-GB-RyanNeural` (žádný vlastní profil).
3. **Scénář** `web/src/reel-front<N>.js` + registrace v `web/src/reel.js`; titulek jen `dayTitle()`, „MUD AND IRON“ (žádné „&“); hudba `war_score`.
4. **Náhled lokálně** (`REEL=1 npx vite --port 5187 --strictPort`, puppeteer `window.__reel.frame(t)`), snímky na konci KAŽDÉ sekce.
5. **Kontrola před renderem** (seznam v kap. 7).
6. **Render:** `render.json` `{"name":"front<N>","v":n}` na `main` → workflow `reel` (10–20 min) → naplánovat kontrolu (`send_later`).
   **Lokálně na PC uživatele (RTX 4080, od 9. 12.):** `.\tools\render-local.ps1 front<N>` (Git Bash: `bash tools/render-local.sh`; nejdřív sám udělá `git pull`) = totéž co workflow `reel` (hlas, natočení, zvuk, IG verze → Release `media` → workflow `media`), jen JSON podklady necommituje do `main`. Natáčení přes GPU + CDP screencast + NVENC; front29 (31 s) ~1,5–3 min celkem místo ~10 min. `--no-upload` = jen soubor `marketing/promo/reel_<name>.mp4`.
7. **Po renderu:** stáhnout z Release `media` (REST `gh api`), kontaktní list + koncové snímky, ověřit čísla = hlas = data, duchové, DAY N, závěr → `SendUserFile` uživateli.
8. **Po schválení** (kap. 3): fronta + story + Patreon.

## 3. Zařazení do fronty (po výslovném schválení)
Všechno níže se dělá VŽDY dohromady, bez ptaní:
1. Položka v `marketing/queue.json` (`publishAt` v UTC). Výzvy RAID/WIRE/hlasování až PO novinách (≥ 13:20 UTC).
2. **Story:** `node tools/story-for.mjs <id> --video` (reel ≤ 60 s); delší video: `--still snimek.png --title "DAY N"`. Čas = příspěvek + 10 min.
3. **Popisek IG:** anglicky, max 5 hashtagů, žádná @označení hráčů (výjimka: autor použitého díla), u Day reelu počet hráčů na frontě.
4. **Patreon:** thumbnail **1920×1080** (`marketing/make_patreon_thumb.py`, skript už dává 1920×1080; starý údaj 1500×900 v CLAUDE.md je zastaralý) přes `SendUserFile` + text postu anglicky v odpovědi (příběhy dne, čísla, „Behind the scenes“ pro Field Post, poděkování patronům, „Play free: mudandiron.app“).
5. `marketing/reels/scenes-used.json` (nové filmové scény).
6. Video z Release se nemaže, dokud čeká i story.
7. Uživateli shrnout: co je ve frontě, přesný čas CET + UTC.

## 4. Noviny a náhled ztrát (před 13:00 UTC)
`node tools/preview-tick.mjs` (vydání + sekce „Proč“) a `node tools/sim-edition.mjs` ukázat uživateli. U ztrát vždy vysvětlit příčiny. Po novinách ověřit Gazette a očekávané efekty (viz CLAUDE.md „Čeká na ověření“, které je zastaralé: projít a zavřít).

## 5. Podporovatelé (Patreon)
Uživatel pošle jméno/handle. Najít vojáka (`tools/find-supporter.mjs` při Google účtu; e-mail ani UID nikdy nezapisovat). Příkazy do `data/commands.json`: War Bonds `support`; Field Post `support`+`dog`; Officers' Mess `support`+`star`+`dog`. Konec podpory `lapse` (stužka a deník zůstanou, hvězda zmizí, pes a puška do archivu), návrat stejnými příkazy jako nový patron, `dog` archiv vrátí. Výjimky: v01py bez hvězdy. Zapsat do `docs/PATRONS.md` (seznam patronů, přesunutý z CLAUDE.md). Ověřit v `state.commandsDone`, že smyčka příkazy provedla. Poděkování vyjde v nejbližších novinách samo. **Pravidlo uživatele 28. 12.:** `lapse` (konec předplatného) ani rámeček (`frame`) NIKDY z vlastního úsudku, jen pro jména, která uživatel výslovně napíše. Chybějící platba ani jméno mimo seznam není důvod.

## 6. Grafika, PixelLab, scény
- Skill `mud-iron-art` (styl, paleta Trench-24, mřížky). PixelLab jen přes `tools/pixellab.py` (kontrola duplicit, ledger), malé obrázky v archu 208×140 za 6 generací, před větší dávkou odhad ceny a zůstatek. Náhled před generováním.
- Strany: Hegemonie sever (val na jih od vojáků), Concord jih (val na sever, vojáci pod ním). Plazení/střelba proti nepříteli (Hegemonie dolů, Concord nahoru). Měřítko rekvizit 1:1 (voják 19×30 px = 1,75 m).
- Vozidla ve správném úhlu k pohybu. Nikdo ve scéně nestojí zkamenělý, nikdo se neobjeví/nezmizí ze zničehonic, žádní duchové (`alpha < 1`).
- Za oknem/dveřmi vždy dokreslené prostředí. Filmové scény nikdy nepoužít podruhé.

## 7. Kontrolní seznam před renderem / odesláním videa
1. Čísla v obraze = hlas = titulky = popisek = data (KONCOVÁ hodnota po dopočítání).
2. Titulek DAY N a číslo dne správně; závěr MUD AND IRON.
3. Žádný useknutý nebo na 3 řádky zalomený text; texty v bezpečných pásech IG (nahoře 14 %, dole 20 %); záběr čitelný (jas).
4. Lore věta po větě proti bibli; časové údaje jen podle bible; jednoduchá angličtina.
5. Scény po 0,5 s: logika pohybu, směry, nikdo nezkamenělý, žádní duchové, představovaný voják celý vidět.
6. Čas zveřejnění vhodný (RAID/WIRE/hlasování po novinách).
7. V odpovědi uživateli uvést, co bylo ověřeno a co ne.

## 8. Změny hry (kód, mechaniky, web)
- Mechaniku zapsat do `docs/MECHANICS.md` (datum, stav NASAZENO/SCHVÁLENO/NÁVRH, čísla, proč). Neměnit potichu, bez souhlasu neladit čísla.
- Web: tlačítka ověřit v prohlížeči na živých datech (`status` je číslo!). Cokoli, co web zapisuje do Firestore: upravit `firestore.rules` a HNED uživateli napsat, ať je vloží ručně, a poslat soubor.
- Velké soubory do `web/public/` počítají do limitu přenosu Firebase (měsíční, hosting na Blaze od 23. 11.; „jen zdarma“ platí pro nové služby, ne pro stávající Blaze).
- Sprity vojáků: `python tools/make-atlas.py`, `npm test`.

- **Všechny vazby mezi zápisy (28. 12., uživatel):** při každé změně nebo novince postupuj podle skillu `vazby-deniku` (registr `engine/diary-relations.js`, běhy obyčejný, `STRESS=1`, `WAR=1`, `WAR=2`).
- **Texty boje (28. 12.):** po každé změně boje, raidu, tanků, mediků, pilotů nebo jejich textů spustit `node tools/audit-diaries.mjs 0 3` a `STRESS=1 node tools/audit-diaries.mjs 1 3` (musí být `rozporu: 0`) a přečíst pár dvojic (`… 0 2 2 sample`). Nový typ události = nové pravidlo v `engine/diary-audit.js`. Číst jeden deník nestačí, vždy oba.

## 9. Úklid CLAUDE.md (hotovo 9. 12.)
- Historie sezení (sekce s datem v nadpisu, starý „Stav a plán“, boj v12, škálování) přesunuta do `docs/HISTORY_CLAUDE.md`, seznam patronů do `docs/PATRONS.md`.
- Opraveny rozpory: Patreon thumbnail **1920×1080**; „jen zdarma“ = nové placené služby jen se souhlasem (hosting už je na Blaze); práce na dev větvi, na `main` jen zadané věci (kap. 1).
- CLAUDE.md má nahoře tabulku skillů a stručný aktuální stav hry. Stav hry aktualizovat při každé větší změně (nasazení, rozhodnutí uživatele).

## 10. Skills
- `lore-check` (lore, bible), `mud-iron-art` (grafika), `reel-checklist` (video od nápadu po frontu; odkazuje sem). Tabulka „kdy který načíst“ je nahoře v CLAUDE.md; hook `.claude/hooks/skill-reminder.py` při zprávě uživatele o videu/grafice/textu připomene načtení.
- Když chybí pravidlo, které se opakovaně porušuje: nejdřív sem, pak do skillu.

## Plazení (15. 12.)
`concord@crawl_north` je hlavou dolů; pro plazení na sever použij `flipY`. Při každém plazení zkontroluj snímky po 0,5 s: ruce a helma míří ve směru pohybu.


## PixelLab: tank (nebo jiná rekvizita) v 8 směrech (15. 12., schválil uživatel, „zapamatuj si to“)
Postup, který dal sladěných 8 pohledů tanku Hegemonie za 2 generace (`art/cine/tank_heg_rot8/`, pořadí south, south-east, east, north-east, north, north-west, west, south-west):
1. Schválené hlavní pohledy (zepředu v7, zezadu v8) vlož na plátno 112×112 (průhledné, uprostřed, bez úpravy velikosti).
2. `rotate_image` (`image_base64`, `direction` = směr vloženého pohledu, `view` = „low top-down“, `direction_images` jen s protějškem, např. `north`, `description`). Nástroj vrátí vložené směry beze změny a ostatní dokreslí ve stejném stylu. Cena 2 generace pro 112×112.
3. **Boční pohled NEVKLÁDAT, když má sedět k šikmým:** vložený plochý bok (v9) se vrátil beze změny a styl nesedí k šikmým; bez něj si ho PixelLab dokreslil sám a sedí. Platí i pro jiné pohledy: vkládat jen to, co je opravdu hotové a schválené, a ostatní nechat dokreslit.
4. Oprava detailu (např. poklop mimo střed): `inpaint_image_pro_flash` s obdélníkovou maskou těsně kolem detailu (6 gen. na 112×112), maska musí zahrnout i místo, kde detail býval (jinak zůstane starý a přibude druhý). `edit_image_pixen` NEPOUŽÍVAT, přemalovává celý sprite a mění styl. Zrcadlová dvojice (NE/NW) se pak dělá zrcadlením opraveného snímku.
5. Výsledek stahuj z `https://api.pixellab.ai/mcp/images/<job>/download?index=<0-7>`; čekat na dokončení (`status: completed`), nic neposílat dvakrát.
- **Nové animace vojáků (uživatel 22. 12.):** start vždy ze schváleného PŘEDNÍHO pohledu (`*_south`, bez pušky `hegemony@grenade_south_7`), nikdy z `walk_east`. V zadání pro PixelLab nepsat „ball“ ani „no ball“. Každý snímek porovnat se schváleným spritem vedle sebe, než jde do hry.
