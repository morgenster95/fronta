# Historie z CLAUDE.md (přesunuto 9. 12. 2026)

Starší deník sezení, předávky a stav podle dnů. Nic se nemaže; trvalá pravidla zůstala v CLAUDE.md a postupy v `docs/PROCESSES.md`. Pokud je tu něco v rozporu s CLAUDE.md, platí CLAUDE.md.

## 29. 11.: VŮDCI STRAN HOTOVÍ (návrh textů, nic v kódu)
Hegemonie maršál Ludwig von Brandt (`art/leaders/final/vane.png`), Concord **muž, politik, President Elias Hale** (`kerth_hale.png`, jméno čeká na potvrzení). Lore a plán rubriky „News from the world“ v `docs/LEADERS.md` (Finále). Patreon obrázek `marketing/promo/patreon/post_leaders_1920x1080.jpg`.

## 28. 11.: STORM PLATOON (NÁVRH, čeká na souhlas) A VŮDCI STRAN
- **Storm Platoon (`docs/MECHANICS.md` 2026-11-28):** elitní četa za **3 noční raidy** konkrétního vojáka (ne přihláškou, nepřenáší se na nástupce), nášivky pro obě strany `docs/mockups/storm_patch*.png`, sneak peek `marketing/promo/patreon/post_storm_1920x1080.jpg`. Nic z toho zatím není v kódu.
- **Vůdci stran (uživatel 28. 11.):** vygenerovat obličeje, příběhy a začlenit je do příběhů (lore `docs/LORE.md`, vůdci `docs/LEADERS.md`, portréty `art/leaders/`). Maršál Ludwig von Brandt (Hegemonie), velitelka Ilsa Kereth (Concord), korespondent Tomas Wray (neutrální).

## 24. 11.: ROLE G3 (NASAZENO, od novin 24. 11.)
- Puškař 3 výstřely (40/40/20 lehce/těžce/kriticky), kulomet 2 (dál potlačuje), těžký zásah zabije na místě 0,4; silnější poručík, kuchař (ulehčí medikům u lehce raněných), kaplan (i těžce ranění), spojař (protipalba na střelce). Drát: výhoda ženista, raid: velmi nebezpečný, výhoda puškař. Bez postihu za přeplnění, péče beze změny. Odhad ~190 padlých denně za obě strany (dřív ~100). Detail `docs/MECHANICS.md` 2026-11-24. Nápad čeká: průzkum SCOUT pro odstřelovače, lehce raněný střílí napůl.

## 24. 11.: KARTIČKY A MEDAILE PODPOROVATELŮ (NASAZENO)
- **Sweetheart cards** (`docs/CARDS.md`, `engine/cards.js`, `web/src/keepsakes.js`): nález po drátu / raidu / letu, dědí se, v rodu police 8 kartiček (chybějící rubem), na kartě vojáka řádek jen když nějakou má. V den nasazení je nikdo nemá (neběží akce).
- **Medaile podporovatelů** (pixel, varianta A z `docs/mockups/medals/support/`): jen nejvyšší úroveň; v01py má medaili Officers' Mess (nechce jen hvězdu nad hlavou, `theme.support.messNoStar`, jediná výjimka). Trench Dog spona nebude.
- **Bojové medaile (`docs/MEDALS.md`) NEZVEŘEJŇOVAT**, uživatel je drží na později jako novinku.

## 19. 11. VEČER: VLASTNÍ DOMÉNA mudandiron.app (NASAZENO)
- Hra běží na **https://mudandiron.app** (Firebase Hosting, web `mudandiron`; Cloudflare DNS: A `@` 199.36.158.100 + TXT `hosting-site=mudandiron`, oba **DNS only**). `mudandiron.web.app` přesměrovává (skript v `web/index.html`, zachová `?s=handle`). `authDomain: 'mudandiron.app'`, doména v Firebase Auth i v OAuth klientovi (uživatel 19. 11.).
- Přihlášení hráčů: jen se jednou znovu přihlásí stejným Google účtem (nároky jsou ve Firestore podle uid), žádné nové ověření.
- Zrcadlo obrázků a média pro IG: **https://assets.mudandiron.app** (CNAME na GitHub Pages, **Proxied**, SSL Full strict) → web ani DNS neprozradí GitHub/repo. `tools/asset-base.sh`, `ingest/publish.mjs`. Kontrola: workflow `check-assets` (ruční).
- Front News videa (`reel_news*`) jen v Release `media`, z Pages je `media.yml` maže. Mazání stažených videí z Release: commit `marketing/reels/delete.json` `{"files":[...],"v":n}` → workflow `media-clean` (sezení samo assety mazat nesmí, 403). Front News 1–4 smazány 20. 11. (uživatel má staženo). Cloudflare jako hosting zamítnut (Pages 500 buildů/měs., R2 chce kartu), plán `docs/CLOUDFLARE.md` jen pro případ potřeby. **Hosting přepnut na Blaze 23. 11.** (uživatel; rozpočet 5 $, přenos nad 360 MB/den za ~0,15 $/GB; úložiště drží „Keep 2 releases“). Ochrana proti botům zatím žádná; do budoucna (uživatel 23. 11.): rozpočet + upozornění v Cloud Billing, případně Cloud Function, která při překročení rozpočtu odpojí fakturaci, nebo Cloudflare proxy před webem.
- **Bone Quarry (od 21. 11.): odměna MINA** (`engine/mine.js`, `web/src/mine.js`): den po výhře noviny hlásí kopání, druhý den výbuch pod nejhustší první linií nepřítele, kráter natrvalo; protiminování ~13–15 %. Bombardování ani bezpečnější týden uživatel nechce. Detaily `docs/MECHANICS.md`.
- Grey Mill odměna: návrh +50 % práce mediků + hojení ×2 na 3 dny (simulace: samotné hojení nepomáhá, pokrytí mediky teď ~61 % H / ~72 % C); čeká na potvrzení.

## 18. 11. (cloud): VÍC PADLÝCH, TESTOVACÍ REELY
- **Noviny od 19. 11. jen čísla** (ztráty, Roll call, nováčci bez jmen a @handle; příběhy a zvláštní zprávy jména mají).
- **Noční raid (NASAZENO):** post s `raid: true` otevře přihlášky RAID, vyhodnotí příští noviny, zabití se počítají do závodu o Blackwater Canal (`docs/MECHANICS.md`). Day reel Day 9 `reel-front9` (51 s, výzva RAID) ZVEŘEJNĚN 18. 11. 15:59 UTC (https://www.instagram.com/reel/Df44fdCAGM2/), story s videem 16:08 UTC; raid otevřen, **ověřit po novinách 19. 11.** článek „Night raid“, zabití v závodě, deníky raiderů. Bojová hudba `war_score` v `marketing/reel_audio.py` (uživatel chtěl změnu hudby).
- **Cinematiky (pravidlo uživatele 18. 11.):** žádné detailní obrázky pozadí z PixelLabu se sprity uvnitř (nesedí měřítko). Boj točit **přímo na mapě hry** (`web/src/fight-fx.js`: herci ze sprity hry ve vlastní vrstvě) nebo kreslit v kódu v rozlišení hry se sprity ze hry. Z PixelLabu jen sprity/animace ve stejném měřítku (lopatka `art/cine/anim/shovel_*`).
- **Boj od novin 18. 11.:** ~~střelec střílí 2× denně~~ (**od 19. 11. zase 1× denně**, `battle.roles.shots = 1`; 2× jen strana s odměnou „lepší zásoby“ z kóty, Hegemonie po Blackwater Canal v novinách 20.–22. 11.), smrtelnost těžký 0,7 / kritický 0,8 / odstřelovač 0,9 → ~32 padlých a ~90 raněných denně (dřív ~9 / ~52). Detaily a varování k pozorovatelně v `docs/MECHANICS.md`. Ověřit po novinách 18. 11., že čísla sedí, a ukázat uživateli „Proč“.
- **Letadlo** dnes skoro nic nedělá (+0,05 padlého/den); návrh 3–4 vlastní zásahy denně čeká na souhlas.
- **Testovací reely** `reel-trialA` („I let 500 strangers fight a war in my comments“) a `reel-trialB` (skutečný padlý @c10ud_b3rry3.0, zastřelen @jimmysparrow17) jsou hotové (`web/src/reel-trial.js`, Release `media`); **vydává je uživatel sám ručně jako trial reel** (do fronty je nedávat). `ingest/publish.mjs` umí `item.trial` (`trial_params`), zatím neověřeno naostro.

## 17. 11. DEN (cloud/terminál): CO VZNIKLO A CO PATŘÍ DO DAY REELU (Day 8 vychází z novin 17. 11. 13:00 UTC; zapsáno na pokyn uživatele)
- **Patroni do Day reelu Day 8:** Edmund Mcnamara (@zidane_mcnamara) a **Walter „Ghost“ Wizzerd (@flying_wizzerd, Concord, kulometčík, Officers' Mess, hvězda od 17. 11.)**; oba v novinách 17. 11. ve zprávě „The front thanks…“. Ve videu @handle smí, v IG popisku ne.
- **Souboj o bunkry dopadl (noviny 17. 11.):** Hegemonie 340 : Concord 299 granátů, rozbito ~34 % bunkrů Concordu (zprávě „The guns answered“, nejpilnější obsluha Otto Tyner). Jeden účet Concordu (autistic_monkey3) dal 152 granátů. Nanečisto: dnes padlí Hegemonie ~3,8, Concord ~14 (téměř všichni střelbou); vysvětlení ztrát je v `preview-tick`.
- **PILOT (NOVÉ, `docs/MECHANICS.md` 2026-11-17):** náborový reel `reel-pilot` (`web/src/reel-pilot.js`, samostatné video, NENÍ Day reel) vyšel **17. 11. ~12:15 UTC**, story ~12:25 UTC. Přihlášky = komentář PILOT pod ním, **los jednoho pilota na stranu v novinách 18. 11. 13:00 UTC** (po 24 h). Pilot: bonus puškařů ×1,12, sestřelení 5 % denně (+1 % za 10 nepřátelských kulometčíků), 50 % smrt / jinak těžce raněný, bouře a mlha drží na zemi. Letadlo nad NEPŘÁTELSKOU frontou (`web/src/planes.js`), s pilotem v kabině, flak a stopovky ze země.
  **Do Day reelu po losu (Day 9 = 18. 11.):** představit nové piloty (jména, strana, záběr jejich letadla nad frontou přes `window.__front.planeFx`; reel `pilot` ukazuje, jak na to), zmínit bonus. Příběh sestřelení je v novinách „Plane down“. `tools/day-reel.mjs` o pilotech zatím NEVÍ: přidat část „Pilots“ (podklady: `state.pilots`, zpráva `kind: 'pilot'` v `state.news`), jen když pilot existuje.
- **Sprity pilotů (`hegemony_pilot`, `concord_pilot`) a letadla** (`web/public/assets/props/plane_{heg,con}_{0,1}[_pilot].png`) jsou z PixelLabu (zbývá ~1 340 generací). Obličeje pilotů sjednocuje `tools/fix-pilot-faces.py` po každém novém importu.
- **Zvuk motoru letadla** je v `web/src/sound.js` (`sfx.plane`), velmi tichý, jen se zapnutým zvukem.
- **Čeká:** Concord letadlo je v zákopech málo kontrastní; ověřit po novinách 17. 11. 13:00 UTC, že smyčka běží s novým kódem a po 18. 11. 13:00 UTC, že los dal piloty (`state.pilots`, zpráva „A pilot takes the air“, `roster.pilots`).

## NA 17. 11. (pokyn uživatele 17. 11. v noci): PATRON VE VIDEU
- **Day reel Day 8 (17. 11.) MUSÍ obsahovat poděkování podporovateli Edmundu Mcnamarovi (@zidane_mcnamara, Concord, puškař, Patreon Officers' Mess = hvězda + War Bonds).**
  Cíl: motivovat další k podpoře. Záběr na jeho vojáka ve hře (hvězda nad hlavou, stužka), jméno + @handle ve videu (ve videu označení smí, v IG popisku ne), věta ve voiceoveru (např. „Edmund Mcnamara bought War Bonds and joined the Officers' Mess. The front does not forget its friends.“) a krátká výzva, jak podpořit (Support na webu / Patreon).
  `tools/day-reel.mjs` ani `web/src/reel-daily.js` zatím žádnou část o podporovatelích NEMAJÍ: přidat obecnou část „War Bonds“ (podklady z `state.news` kind `thanks` posledních novin + vojáci s `officers-star`), zobrazit jen když je komu děkovat. Hvězdu ukázat jen u toho, kdo ji má (v01py ji nechce).
  Před výrobou připomenout uživateli; ve video kontrole ověřit jméno, hvězdu a číslo dne.

## SEZENÍ 2026-11-16 DOPOLEDNE (cloud, předávka do terminálu): ZAČNI TADY
**Čísla dne:** 16. 11. = Day 7 (ranní noviny 13:00 UTC). Uživateli vždy zobrazené číslo (`state.day − 1`).
- **Hlasování HOSPITAL / PILLBOXES / AMMO** (`vote-build`, otevřeno 15. 11. 9:33 UTC) se vyhodnotí v novinách 16. 11. 13:00 UTC. Stav v 11:45 UTC: Hegemonie PILLBOXES 46 / HOSPITAL 23 / AMMO 6, Concord PILLBOXES 46 / HOSPITAL 7 / AMMO 5.
  Nanečisto (`preview-tick --save-state`) obě strany PILLBOXES → `state.orders` from 9 to 13 (×1,6 kulomet, ×1,3 odstřelovač, 5 bitev 17.–21. 11.; na mapě od 16. 11.).
  **Ověřit po novinách:** Gazette má výsledek, `state.orders` obsahuje PILLBOXES pro 0 i 1, na webu stojí bunkry s vlajkami.
- **Bunkry PILLBOXES na mapě (NASAZENO 16. 11.):** `web/src/orders-fx.js`, jeden na ~800 px otevřené fronty = **21 na stranu** (dřív 300 px = 53, uživatel: moc), asi 1 na obrazovce. Každý má **vlající vlajku strany** (`drawFlag`, kreslená v kódu): Hegemonie ocelově šedá s rezavým pruhem, Concord olivová se žlutou hvězdou (barvy jako prapory v reelech). Hegemonie bunkr zepředu (průzor, záblesky), Concord zezadu (vchod). Ukázka `docs/mockups/pillbox_flags.png`, dev náhled `/?orders=0:PILLBOXES,1:PILLBOXES`.
- **PixelLab z cloudového sezení nejde** (proxy 403, klíč je síťové tajemství jen v prostředí, kde se generovalo dřív). Pro generování spritů pracuj z terminálu / toho prostředí.
- **Varování pro uživatele (vyřčeno):** PILLBOXES je pro obě strany stejný, ale Hegemonie má víc kulometčíků a odstřelovačů (42+31 = 73 proti 33+22 = 55) a k tomu pozorovatelnu na Hill 304 (ještě 16. a 17. 11.). Concord může mít v dalších dnech velké ztráty; sim-edition (před PILLBOXES): padlí za 3 dny H 15 : C 31. Uživatel zatím nic neměnil.
- **Uživatel chce u ztrát VŽDY vysvětlení příčin** (co je způsobilo, proč má strana víc raněných). Zdroje: `state.battle.stats` (po dnech: `hits.shell/bg/fire[role]`, `sev`, `deaths.nocare/nobed/wounds/shell/shot`, `cover` = péče mediků, `trench` = raněných bez nosítek), raněni po stranách (`s.wound.sev/place/day/shell`), role po stranách, rozkazy, pozorovatelna, bombardování.
  Rozbor 16. 11.: raněných 71 (H 43: 22 lehce, 17 těžce na nosítkách, 4 na lůžku; C 28: 19 / 5 / 4). Hegemonie trpěla bombardováním od Concordu (Verdel Ridge) Den 4–5 (38 a 55 zasažených, péče mediků jen 40–45 %), Den 6 zemřelo **19 Hegemonie bez péče**: pravidlo z 15. 11. „těžce raněný se do 2 nocí zahojí, nebo zemře“ (zahojení 0,3 + 0,6 × péče) rozhodlo naráz celou zásobu raněných po granátech. Teď je Hegemonie silnější: bombardování skončilo, pozorovatelna, víc kulometů a odstřelovačů, vypnuté nasycení palby.
  **HOTOVO 16. 11.:** `node tools/preview-tick.mjs` vypisuje sekci **„Proč (vysvětlení, jen pro tebe)“**: po stranách odkud zásahy (palba nepřítele podle rolí, granáty, pozadí), počty zdravých střelců obou stran, co to ovlivnilo (pozorovatelna, bombardování, rozkazy z hlasování), péče (raněni před tahem, medici, pokrytí, v zákopu bez nosítek), jak padli (příčiny), a shrnutí, kdo je na tom hůř a proč. Náhled je jen pro uživatele (nepublikuje se); před každými novinami mu ho ukaž i s touto sekcí.
  **Od 16. 11. rozkaz z hlasování platí až od PŘÍŠTÍ bitvy** (uživatel: dnes se teprve postaví, na mapě je vidět hned; `from = state.day + 2` v `resolveVote`, `docs/MECHANICS.md`). PILLBOXES: vnitřní dny 9–13 = účinek v novinách 17.–21. 11., bunkry na mapě od 16. 11. do novin 21. 11.
- **Day reel Day 7 (`reel-front7`) ZVEŘEJNĚN 16. 11. 13:50 UTC** (https://www.instagram.com/reel/DfzgE2QgGh0/), story `story-reel-front7` 13:54 UTC. Uživatel: „video je úžasné“. Nové filmové scény `web/src/cinema-stories.js` (song = píseň přes drát, chess = šachy poštou, initials = iniciály ve zdi) + příběhy skutečných vojáků s bublinami ve hře (`web/src/reel-front7.js`, hlas `marketing/reels/front7.script.json`). **Uživatel chce v Day reelech hlavně příběhy vojáků a pořád nové scény** (staré se moc opakovaly); povinné části zůstávají (ztráty s příčinami, závod, shrnutí fronty, počty hráčů).
- **War Bonds v novinách s @handle** (16. 11.): `grantSupport` píše „Jméno (@handle)“, ať jde na dárce kliknout. Výjimka (pokyn uživatele): příkaz `linkSupport` doplnil @vis.acquillae do už vydaného poděkování v novinách Day 7.
- **Videa:** mazání z Release po zveřejnění zůstává (místo); uživatel si originály stáhne z IG. Nápad: široké 16:9 video na YouTube (zatím jen nápad).
- **Rozmanitost textů (16. 11. odpoledne, terminál):** simulace 90 dní ukázala, že běžné denní zápisy vydrží (opakování ~1 %), ale bojové texty měly 3–5 šablon (`shotHit` se vojákovi opakoval v 71 %). Přidáno ~220 šablon: `shotHit` 25 + nové `shotHit_machinegunner/_sniper/_rifleman` (přimíchají se k obecným, `engine/battle.js`), `bullet*`, `patched*`, smrti, granáty, lazaret, `ward*`, `comrade` 40, `enemy` 30, počasí 10 vět + 10 titulků na typ, rubrika o drátu má varianty (`theme.battle.wiring.news.h/why/call` můžou být pole).
  Bojové události nesou `tpl` → noviny už nedají stejnou historku dvakrát do jednoho vydání. Výsledek: opakování u vojáka za 90 dní 28 % → 2 %, nejčastější šablona za den 11–14× → 3–6×. Kontrola: skript ve scratchpadu (kopie enginu s logem `pickVaried`); při dalším rozšiřování drž pravidla textů níž.
- **Kontrola velikosti webu (16. 11. odpoledne, 467 vojáků):** nové texty web nezvětšily (`story.json` web nestahuje, `theme.json` +0,4 KB). Nová návštěva stáhne z Firebase ~170 KB (JS 121 KB, CSS 5 KB, data ~37 KB: roster 12, theme 11, diary 7, boards 3, honour 2, manifest 3), obrázky jdou ze zrcadla na Pages (atlas 0,5 MB, ověřeno živě) → limit 360 MB/den vydrží **~2 100 nových návštěv denně**.
  Růst: `state.json` 487 KB (+~70 KB/den), zápisy `state-records` +~110 KB/den (128 souborů), `diary.json` roste ~1 KB gz za vydání; repo na GitHubu 412 MB (z toho ~110 MB stará videa), +~3 MB/den. Výpadky od 11. 11. žádné (issues zavřené). Skutečný přenos ověřit v Firebase Console → Hosting → Usage. **Konzole 16. 11.: limit přenosu je teď MĚSÍČNÍ, 10 GB/měsíc (ne 360 MB/den), úložiště 10 GB.** Listopad: přenos 1,2 GB (11,6 %, hra běží od 8. 11. → ~150 MB/den), úložiště 380 MB (3,7 %).
  Na zbytek listopadu zbývá 8,8 GB (~630 MB/den), takže listopad je v klidu. Riziko je prosinec při růstu: 10 GB/měsíc ≈ 330 MB/den ≈ ~2 000 nových návštěv denně v průměru za celý měsíc; po vyčerpání web nejspíš nejede do konce měsíce. Stav kontrolovat ~1× týdně, při >50 % do poloviny měsíce začít s přesunem na Cloudflare Pages.
  Rizika: virální příspěvek (>2 000 nových návštěv za den) a dlouhodobě `diary.json` (celá kronika v jednom souboru; při ~100 vydáních ~100 KB gz, pak stránkovat jako records).
- **Souboj komentářů o pevnůstky (16. 11.):** reel `reel-pillbox` („THE GUNS ARE YOURS“, 38 s, scény `web/src/cinema-pillbox.js`: velitelství, děla, přímý zásah a ruina) vychází **16. 11. 19:00 UTC** (schváleno), story 19:10 UTC. Zveřejněním se otevře `state.shells` (`engine/shells.js`): každý komentář vojáka = 1 granát pro jeho stranu, **bez stropu**, bot na granáty neodpovídá (jen uvítání nováčka). **Noviny 17. 11. 13:00 UTC** sečtou a vítěz rozbije podíl bunkrů poraženého (ruiny na mapě, nižší bonus PILLBOXES); zpráva „The guns answered“ s nejpilnější obsluhou děla.
  **Ověřit:** po 19:00 UTC v logu smyčky „💥 souboj komentářů otevřen“ a průběžně „💥 granáty: …“; po novinách 17. 11. zpráva v Gazette, `orders[].ruined` u poraženého, ruiny na webu.
- Drobnost: `sim-edition` vypisuje „bombardování Concord do Dne undefined“ (Hill 304 dává pozorovatelnu, ne bombardování); jen popisek.

## ČEKÁ NA OVĚŘENÍ A ROZHODNUTÍ (stav 2026-11-11 večer; na začátku relace to uživateli stručně připomeň)
1. **Převod stavu po částech** (`data/state-records/`, `SPLIT_STATE=1` v `front-loop.yml`): proběhne při příštím restartu smyčky (nejpozději ~21:00 UTC 11. 11.; čekající starší běh jsem zrušil).
   **Ověřit:** v `main` je složka `data/state-records` (128 souborů), `data/state.json` je menší, počty zápisů sedí (`recN`), smyčka běží dál, web se nasazuje a karta ukazuje 3 zápisy + „Show more“.
   Když ne: `node --input-type=module -e` načti stav (`loadState`), případně smyčku restartuj (`gh workflow run front-loop`). Chybí-li zápisy, načtení spadne (pojistka), nic se neztratí.
2. **Zápis každému každý den:** nasazeno až po vydání Dne 3, proto mají vojáci (např. Edmund „Hollow“ Biwott, ~60 dalších) mezery ve Dni 2–3. **Ověřit po vydání Dne 4 (12. 11. 13:00 UTC),** že každý živý voják má zápis ze Dne 4 a právě jeden.
   **Uživatel se ptal, jestli mezery ze Dne 2–3 doplnit zpětně** (krátký denní zápis z běžných šablon vložit na správné místo; starší zápisy se nepřepisují). Čeká na odpověď, bez souhlasu nedělat (deníky „se negenerují znovu“).
3. **Hlavička „Dispatch · Day 2“** v horním panelu: starý zápis hlasování z Dne 3 je uložený pod dnem 2; oprava platí pro nová hlasování, po dalším výsledku se číslo srovná.
4. **Doména** (Cloudflare) a škálování: viz sekce níže. **`letters-1`** a **`reel-sides`** čekají na čas od uživatele.
5. **Boj v12** (od vydání Dne 4): zeptat se, jak se chová (padlí, raněni, bombardování).

## ROZDĚLANÉ 2026-11-13 (předávka pro další sezení): drát, wiring party, animace
- **Drát ve hře podle stavu (NASAZENO, k doladění):** `web/src/wire.js` kreslí v zemi nikoho rekvizity z PixelLabu (`web/public/assets/props/wire_*`, `hedgehog_*`, `screw_picket_*`, `wire_coil_*`; zdroj ve větší velikosti `art/props/wire/`) podle `roster.battle[f].wireBy` (úsek → 0..1: ≥0,65 celý, 0,35–0,65 napůl potrhaný, <0,35 potrhaný s dírami). Terén pak drát nekreslí čarami (`images.noWire` v `terrain.js`).
  **Wiring party:** `roster.battle[f].party` (úsek → [handle] přihlášených WIRE na příští noc, `wiringParty` v `engine/battle.js`) → SKUTEČNÍ vojáci se ve hře přesunou ze zákopu k drátu svého úseku (`placeVolunteers` ve `web/src/wire.js`, před vytvořením spritů, takže karta i výběr je najdou tam; karta: „Out on the wire tonight“), klečí a zatloukají kůl (`work`) nebo se plazí (`crawl`), nestřílí (`s.onWire` v `life.js`). Náhled: `/?party=0:6,1:4&wire=0:0.1` (jen dev). Těžce raněnému bot na WIRE odpoví, že zůstává u mediků (uživatel to tak chce). Ukázky: `docs/mockups/wire_*.png`.
  **Doladit:** velikost/hustota drátu (`STEP` ve wire.js), ježci jen občas, noc a světlice (zatím jen v ukázce), medici obvazující raněné v zákopu (`bandage` + `lying-wounded`), krčení při bombardování (`duck`). Uživatel chce, aby po náboru WIRE bylo vidět opravování a aby drát a ježci byli pěkní.
- **Animace:** 3. kontrola čeká na uživatele (https://claude.ai/artifact/TTYykLEtUtDxBPnxatFGT1, kolekce `reviews`); předchozí kola: N4uhhXezxy4tKNCW4gQ7WU, Nh5Z5aipwuWyiAqdCqUXyq. Import `tools/import-anim.py` převádí barvy a kůži stran (`RECOLOR`, `SKIN`). Nejlépe funguje pixminimax se startovním snímkem ze schválené herní pózy (styl drží). PixelLab zůstatek ~1 445 generací.
- **Gazette:** nová zpráva „The wire is down“ s výzvou WIRE (`theme.battle.wiring.news`). Post `wiring-1` ZRUŠEN (uživatel); výzva WIRE je jen v reelu `reel-wire` (13. 11. 18:00 UTC = 19:00 CET, `wiring: true`, story 18:10 UTC, scénář `web/src/reel-wire.js` + `cinema-wire.js`), přihlášky vyhodnotí noviny 14. 11.
- **Bombardování (čeká na rozhodnutí):** Den 5 vyšel 2 padlí Hegemonie : 3 Concord (los; průměr ze simulace 2,9 : 1,1). Návrhy: B `battle.shell.kill` 0,5 → 0,75 (~3,7 padlých H/den), C k tomu `battle.shell.hit` 0,5 → 0,65 (~4,7/den). Zkusit: `node tools/sim-edition.mjs --set battle.shell.kill=0.75`. Bez souhlasu neměnit.

## SEZENÍ 2026-11-12 VEČER (Ko-fi, videa mimo git, poručíci): hotovo, nápady a čeká na rozhodnutí
**Hotovo:**
- **Day reel Dne 2** zveřejněn 2026-11-10 17:59 UTC (https://www.instagram.com/reel/Dfkf3GQEy_X/). Titulky denních reelů posunuty pod horní lištu IG (`#rd-sub` top 15,5 %), karta hlasování menší a níž.
  Denní reel má od Dne 3 vždy počty hráčů: celkem + přejezd kamery po první linii každé strany s jejím číslem (`armyH`/`armyC`, kamera jen po skutečných hráčích).
- **Ko-fi + War Bonds** (viz Pojmy). Text pro formulář platební služby (popis „firmy“: bezplatná hra, dobrovolné dary přes Ko-fi, kosmetická stužka) uživatel vyplnil.
- **Videa mimo git** (viz Pravidla): 3 nezveřejněná videa (`reel_claim`, `reel_howto`, `reel_sides`) jsou v Release `media`, z gitu vyřazena 2026-11-12.
- **Vyrovnání poručíků** (`theme.officerBalance`, `docs/MECHANICS.md`): stav byl Hegemonie 7 : Concord 1. Nováček bez přání role ze strany s méně poručíky je poručík, strana s víc žádného nedostane, při rovnosti losování;
  vypne se samo po srovnání. Povyšování na poručíka uživatel NECHCE. Odpověď bota na přání poručíka: „Lieutenants aren't requested, soldier. The front chooses them.“
- **Nové pravidlo IG:** v popiscích žádné @označení hráčů (viz Pravidla).
- **Rychlejší web:** sprity vojáků v jednom atlasu (na 4G 8,2 s → 1,9 s), atlas se po změně spritů přegeneruje sám (workflow `atlas`, viz Pravidla). Výbuchy ani krátery se nehromadí (ověřeno).
**Nápady (nestavět bez souhlasu):**
- **Trench Dog** pro měsíční předplatitele (Ko-fi membership).
- **Video o skrytých hříčkách v textech** (uživatele to baví, chce je vysvětlit ve videu): „One good turn“ (přísloví *one good turn deserves another*, tužka), „the early birds“ (First Wave, ranní ptáče),
  „Don't let the mud have it“, „Hold.“ (rozkaz o jednom slově), „Water costs enough already.“ (kbelík nad nepřátelským valem), „Soup“ (kbelík s vodou), „cabbage“ (lupa), „nothing to report“ + půl stránky o mýdle,
  krysa jménem Major, jídelní lístek „Bread, in the Army Manner“ → „The Usual“, „No lodgers“ (cedulka v krytu). Vše v `themes/front-ww1/story.json`. Hříčky a přísloví NEODSTRAŇOVAT (uživatel je chce).
- **Riziko výpadku (přehled 2026-11-12):** web, data i Firestore mají velkou rezervu (286 hráčů); rizika: virální nápor na Firebase Hosting (~1 700 nových návštěv/den), chybí omezení rychlosti odpovědí na IG,
  úložiště Firebase Hosting 10 GB (uživatel si má v konzoli nastavit, ať drží ~20 posledních verzí webu). Git repo nejde „zvětšit“, ale už není potřeba (videa v Release, data malá).
**Čeká na rozhodnutí uživatele:**
- **Vyčištění historie gitu od starých videí** (stovky MB; sama se nikdy nesmaže): přepis historie `git filter-repo` + force push. Postup: po ranních novinách vypnout smyčku a počkat, záloha, přepsat, nahrát, zapnout, ověřit;
  ostatní sezení a kopie repa pak znovu naklonovat. Riziko malé, přínos malý; uživatel zvažuje, doporučeno udělat v klidné chvíli (nebo spolu s přechodem na doménu).
- Post `support-kofi` (kdy, jestli vůbec), `reel-claim`, `reel-sides`, `reel-howto`, `letters-1`: čas zveřejnění od uživatele.

 na tisíce hráčů (domluveno 2026-11-11, řešit příště)
**Na začátku relace uživateli napiš, že tohle čeká, a zeptej se, jak postupovat.** Detaily čísel: `docs/SCALING.md`.
- **Doménu uživatel koupil u Cloudflare** (název zatím neznám, zeptat se). Doporučení: **krok 1** = doménu připojit k **Firebase Hostingu** (Cloudflare jen jako DNS, záznamy v režimu „DNS only“, šedý obláček), změnit `authDomain` ve `web/src/firebase-config.js`,
  uživatel v Firebase Auth přidá doménu a v Google Cloud OAuth `https://<doména>/__/auth/handler`, přepsat GitHub proměnnou `SITE_URL` (odkazy v odpovědích bota) a odkaz v biu, stará `mudandiron.web.app` přesměrovat na novou (skript v `index.html`, `firebase.json` neumí host).
  Komentáře a tvorba vojáků na doméně nezávisí (IG API + GitHub Actions + git); závisí na ní jen Google přihlášení („This is me“).
- **Krok 2 (před ~1 000 hráči)**: kód hry na Cloudflare Pages (jen při změně kódu, limit zdarma 500 sestavení měsíčně), veřejná data v Cloudflare R2 (zdarma 10 GB, bez poplatku za přenos), přihlášení buď přes Supabase Auth (funguje na jakékoli doméně),
  nebo Firebase s proxy `/__/auth/` (nepodporováno, nejistý). Nejdřív **testovací nasazení** vedle ostrého webu (např. `test.<doména>`), přepnout až po ověření přihlášení. Uživatel musí v Cloudflare vytvořit projekt Pages a vložit klíč do GitHubu jako Secret.
- **Krok 3 (před ~4 000 hráči)**: zápisy a stav mimo git (`state.json` roste ~0,3–0,9 KB na vojáka a den; GitHub odmítne soubor nad 100 MB), případně Supabase Postgres. Přidat **omezení rychlosti odpovědí na komentáře** (IG limity neznámé, kód žádné nemá).
- **Kdy začne zlobit** (odhad z měření): Firebase limit 360 MB/den při ~1 500–3 000 hráčích, `state.json` > 15 MB při ~4 000 (za ~10 dní), > 100 MB při ~10 000 (za ~12 dní). Hra samotná zvládá 10 000 (načtení ~2 s).
- Hotovo dnes: zrcadlo obrázků na GitHub Pages (`web/src/assets.js`, `tools/asset-base.sh`, `media.yml`), nasazování jen při změně obsahu (`dist_hash` v `tools/loop.sh`), hlídání dostupnosti v `watchdog.yml`.
- Pravidlo „jen zdarma“ platí; placené věci (Cloudflare Pages Pro ~20 USD/měs., Supabase Pro) jen s výslovným souhlasem. Uživatel zvažoval i Vercel + Supabase (jako thaloriaworld.com); závěr: Vercel Hobby je jen nekomerční a Supabase zdarma má 5 GB přenosu měsíčně, takže na servírování dat se nehodí.

## Boj v12 nasazen (2026-11-11, první vydání 12. 11. 13:00 UTC)
Přepracování boje na **v12** (palba hráčů jako hlavní zdroj ztrát, škrábnutí + kritické, nasycení palby, smrt hlavně z nedostatku lůžek, nosítek a mediků,
silné bombardování se smrtí přímým zásahem, spojař proti granátům) je **nasazeno**. Důvody, čísla, simulace a zamítnuté varianty: `docs/MECHANICS.md`, `docs/sim/`.
**Na začátku relace to uživateli stručně připomeň a zeptej se, jak se v12 chová ve hře** (padlí, raněni, bombardování po dobytí kóty); ladění jedním číslem v `theme.json` → `battle` (viz „Provoz v12“ v `docs/MECHANICS.md`).
Čeká na uživatele: útok OVER THE TOP (návrh v `docs/MECHANICS.md`).


## Stav a plán (stav k 8. 12., přesunuto z CLAUDE.md)
- **Day reel Dne 4** (`reel-day4`, 77 s): schválen a zařazen 13. 11. ve 12:06 UTC („nasaď hned“), story `story-reel-day4` (dopisová scéna) 12:16 UTC. Čísla v popisku: 45 zasažených, 6 padlých, Hill 304 H 74 : C 48, 74 dopisů, včera +104 (H +65, C +39), na frontě 316 (H 168, C 148).
- Den 1 války = 2026-11-09; každé ranní vydání (denní tah, Gazette, výsledky) je ve 13:00 UTC, večerní reel nebo post ve 23:00 UTC.
- **Závody o nábor: vždy 300 nových hráčů** (pokyn uživatele 21. 11.: „100 je málo, zapamatuj si to“; `theme.race.need = 300`, Grey Mill i Bone Quarry 300). Nové kóty s typem nábor dávej taky na 300.
- **Závod o kóty:** kdo první naverbuje 100 vojáků, dobude kótu (Verdel Ridge dobyl Concord Den 3, teď Hill 304…, `theme.race.objectives`). **Odměna podle kóty** (`reward`): Verdel Ridge = dělostřelectvo,
  3 dny bombardování poraženého; **Hill 304 = pozorovatelna** (3 dny přesnější odstřelovači a kulometčíci vítěze, 5 stromů na mapě, ranní hlášení „Eyes on Hill 304“; uživatel nechtěl opakované bombardování, `docs/MECHANICS.md`).
  **Blackwater Canal: vyhrává, kdo první zabije 100 nepřátel** (`type: 'kills'`, ne noví vojáci). Reel o vítězství Hegemonie na Hill 304 (`web/src/reel-hill304.js`, útok na továrnu na kopci) čeká na schválení; vyjde přes frontu s `trigger: {race: 'hill304'}`. Do první dobyté kóty děla mlčí a texty o ostřelování se nepoužijí (`battle.gunsWords`).
- **Výpravy jsou VYPNUTÉ** (`theme.valley.enabled = false`, od 2026-11-10 na pokyn uživatele): výzva CHURCH z Dne 2 zrušena. Zapnout až s výslovným souhlasem uživatele.
  Dokud jsou vypnuté, příběhy se slovy `theme.valley.words` („raid“) se nepoužijí; stejně tak místa kót, o které se ještě nebojuje (`storyFor` v `engine/roster.js`).
- **Hlasování o stavbách** (post `vote-build-d2`, zveřejněn 2026-11-10 12:46 UTC, HOSPITAL / SANDBAGS po frakcích): vyhodnocení ve vydání Dne 3 (2026-11-11 13:00 UTC).
- **Fronta 2026-11-12:** `reel-ridge` (shrnutí Dne 3: vítěz Concord, hrdina s medailí, dialog, bombardování, hlas hráče, počty) vychází **12. 11. 10:00 UTC (11:00 CZ)**, `letters-1` posunut na **17:00 UTC**, `reel-howto` 23:00 UTC, `poster-concord` 13. 11. 23:00 UTC; `reel-sides` a `poster-hegemony` bez termínu. Post **FRONT COUNCIL** (`council-ridge`, nápady do komentářů, vyhrává nejvíc lajků, `node tools/council.mjs`) a `story-council` vyšly 11. 11. 22:19/22:29 UTC; hlasování FORTIFY/HOSPITAL zrušeno (`data/cancel-vote.json`).
- **Fronta po 12. 11. 15:00 UTC (rozhodnutí uživatele):** dnes už vychází jen `reel-rip` (18:00 UTC); `reel-howto` odloženo (bez termínu), plakáty `poster-hegemony`/`poster-concord` vyřazeny z fronty; `vote-orders-d4` (DUGOUTS/DOCTOR/AMMO) bez termínu, na pořadu je nejdřív vyhodnocení Rady fronty (`node tools/council.mjs`, lajky: Hegemonie BUNKERS 16, Concord ‚hold the ridge, MG a snipers‘ 10) po novinách 13. 11.
  Čeká na uživatele: vyhodnocení Rady fronty (navrženo 13. 11. po Gazette), nabídka dalšího hlasování, čas pro `reel-sides`.
  Z dřívějška: uživatel ověří kartu přihlášeného hráče (tlačítko „Request a transfer“ jen u vlastního vojáka).
- **Přání rolí z komentářů** (od 2026-11-09): komentář, který zmíní právě jednu roli („CONCORD medic“, „MG“), dá roli hned. Zdarma je jen první volba,
  další změny přes převelení na kartě. Lieutenant jen povýšením. Aliasy rolí: `theme.archetypes[].aliases`.
- **Odpovědi pod komentáři** (od 2026-11-09): ingest čte i odpovědi (HEGEMONY v odpovědi pod cizím komentářem narukuje). Komentáře našeho účtu
  se přeskakují, jinak by bot narukoval sám sebe. Bot odpovídá do vlákna nadřazeného komentáře. Podrobnosti: `docs/STATUS.md`, „Doplněno večer 9. 11.“.
- **Post při výhře závodu + hlasování frakcí** (od 2026-11-09): položka `victory-ridge` ve frontě má `trigger: {race: "ridge"}` a dvě varianty
  (karusel `marketing/promo/victory_ridge_<frakce>_1/2.jpg`, kreslí `marketing/make_victory.py`). Smyčka ji zveřejní do ~5 min od dobytí kóty
  (`ingest/triggers.mjs`, doplní jméno hrdiny bez zavináče, počty, další kótu) a pod postem otevře hlasování `perFaction`: každá strana volí sama za sebe,
  hlas se páruje s vojákem podle IG ID (frakci psát netřeba), bez vojáka se nepočítá (bot poradí narukovat). Teď je v položce FORTIFY (`build: sandbags`) /
  HOSPITAL (`build: dugout`); nabídka se má změnit. Možnost může stavět (`build`) nebo vydat dočasný rozkaz (`danger`, `recover`, `days`; `engine/orders.js`).
  Vyhodnotí ranní vydání, nejdřív 8 h po otevření (`minHours`).
  Pro další kóty: nová položka s `trigger.race` = id kóty (`theme.race.objectives`) a grafika `python marketing/make_victory.py <id> "<Název>" "<Další>"`.
  1. snímek kreslí `marketing/victory_scene.py` (kopec s praporem, v popředí sprity ze zákopů ve hře, pytle stejného vzoru jako ve hře).
- **Denní boj, medici, nemocnice, drát** (`docs/BATTLE.md`, `engine/battle.js`, vyvážení v12 od 12. 11., `docs/MECHANICS.md`): ~60 % smrtí způsobí chybějící lůžko, nosítka nebo medik, zbytek smrt na místě (kulka 20 %, odstřelovač 35 %, přímý zásah granátem 50 % kritických).
  Potřeba práce mediků: lehce raněný 1, těžce a kriticky raněný 2, na lůžku 0. Obvaziště má 2 lůžka a 6 nosítek; nemocnice (dugout, jen hlasováním) 4 lůžka
  a dalších 4 nosítka za každou. Bombardování po výhře v závodě: 30 % úseků poraženého (aspoň 4) denně, 3 dny, zásah 50 %. Palba hráčů: puškař 17 %, kulomet 26 %, odstřelovač 30 % denně (~0,85 / 1,4 / 1,65 zásahu za týden), nasycení `roles.saturation`. Denní mez: aspoň 1 raněný na 80 vojáků, pod granáty nejvýš 30 na 80. Nosítka +1 za medika, medik práce 2. Denní meze raněných odstraněny 14. 11. (jen náhoda).
  Podpůrné role působí podle poměru (`roles.*.covers`), každý voják role má smysl a nikdo není nezranitelný.
  Role a čísla `docs/COMBAT_ROLES.md`. Převzatí hráči nejsou chránění. Nanečisto: `node tools/sim-battle.mjs --kpi`, náhled vydání `node tools/preview-tick.mjs`.
- **Hlasování je vždy jen jedno** (od 2026-11-11): post s `vote`, který vyjde při běžícím hlasování, ho nepřepíše; počká (`votePending` ve frontě)
  a otevře se po vyhodnocení (`ingest/triggers.mjs`, `ingest/publish.mjs`). Hlasy napsané dřív se dopočítají (`lateVote`), heslo platí i v jednotném čísle.
- **Hlasy fronty** (od 2026-11-10): komentáře se 6+ slovy pod hlasováním a pod posty s `voices: true` se ukládají do `data/voices.json`
  (výběr nejlepších do reelu, vždy ke schválení uživatelem). **Dopisový post „Letters from the front“** (`letters-1`, `marketing/make_letters.py`, obrázek `letters_1.jpg` 1080×1350) je od 2026-11-11 večer znovu ve frontě **bez termínu** (uživatel ho chce mít připravený). Zveřejnit až s časem od uživatele (`publishAt`).
- **Nemocnice na mapě** (od 2026-11-10): postavená nemocnice = velký dugout za zálohami (`dugoutArt` v `web/src/hospital.js`), jen když je ve stavu hry
  (`state.battle.sides[f].built.dugout`, staví jen vyhodnocené hlasování). Bombardování poraženého je na webu vidět už v den dobytí kóty.
- **Publikace hlídá verzi souboru** (od 2026-11-11): položka vyjde, až je soubor na GitHub Pages (u obrázků v repu i stejné velikosti; videa v repu nejsou, leží v Release `media`).
- **Další na řadě (domluvený návrh, zatím nepostavený):** změny terénu,
  hlášení se jmény skutečných hráčů. Výměna zajatců jako společná událost.

- 2026-12-15: předávka sezení 14.–15. 12. → `docs/HANDOFF_2026-12-15.md` (Day 35, tank Alder-L, tankisti, bible sloučena, potvrzení převelení, andrea.valbo a lancegribko).

- 2026-12-15 (večer): doplněk předávky v `docs/HANDOFF_2026-12-15.md` (reely wiremachines a front36, dig scéna, zvuk tanku, flipY).

- 2026-12-18: předávka sezení 17.–18. 12. → `docs/HANDOFF_2026-12-17.md` (klik na tank, jizvy a nemesis, týdenní přehled v Gazette, bojové medaile, sdílecí karta, nápady z #ideas-board).
