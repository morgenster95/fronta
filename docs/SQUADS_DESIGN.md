# Družstva hráčů („Pals“): rozbor návrhu uživatele (18. 12. 2026), NÁVRH, nic není postavené

Vstup: podrobný návrh družstev od uživatele (velikost 2–8, jedna strana, kód/otevřené, velitel, deník, Zeď padlých, sdílená karta, malý bonus, ocenění, nášivky, žebříčky). Rozbor proti tomu, co hra opravdu má. Zpětná vazba hráčů: `docs/SQUADS_FEEDBACK.md`.

## Co hra má a co ne (omezení, která návrh určují)
- **Hráč zadává jen přes web (profil ve Firestore, pravidla povolují jen vyjmenovaná pole) a komentáře na IG.** Žádné Cloud Functions (Spark). Vše vyřizuje smyčka každých ~5 min a výsledek je veřejný JSON. Vzor: `moveTo`, `signup`, `stance`, `tankWish` (`firestore.rules`, `ingest/poll-comments.mjs`). Odpověď hráči píše WEB, ne deník.
- **Neexistuje „denní tah“ ani „výběr sektoru“.** Voják jedná sám. Hráč má jen: postoj `stance` (AIM, DIGIN, HELP, MEND, DRILL), dopis, přihlášku RAID/WIRE/MASK/PILOT, hlasování, přesun k příteli. „Aktivní hráč“ se proto musí definovat (např. dopis, postoj nebo přihláška za posledních 7 dní; `profile.updatedAt` smyčka čte).
- **Slovo „squad“ je ve hře už obsazené:** pole `s.squad`, `s.squadOf` a text na kartě „leads the 3rd Squad“ jsou ŠTRUKTURÁLNÍ družstva podle hodnosti (`engine/ranks.js`). Hráčská družstva proto jiný název i pole: navrhuji **„Pals“** (WW1 „pals“ = přátelé, co narukovali spolu; sedí i k „Krvavé dani“) a pole `s.pals`.
- **Repo a `data/state.json` jsou veřejné:** kód pozvánky nesmí být v nich v čitelné podobě. Do stavu jen hash; kód vidí vedoucí v privátním profilu (`profiles/{uid}`, čte jen majitel, smyčka do něj může zapsat).
- **Noviny nesou jen čísla** (pravidlo uživatele): zmínka družstva v novinách je výjimka, potřebuje souhlas.
- Soustava přesunu k příteli už je hotová (7. 12., oprava 17. 12.); družstva na ni navazují (členové se mohou posadit k sobě).
- Dědění: nástupce rodu (`heir`) přebírá stejný `handle`, proto lze členství přenést automaticky (jako medaile).
- Žebříčky už existují (`boards.json`: KILLS, smrti, …); týdenní přehled rolí v Gazette je od Day 42.

## Návrh po částech: co sedí, co upravit, co vyřadit
| Část návrhu | Verdikt | Poznámka |
|---|---|---|
| 2–8 členů, jedna strana, 1 hráč = 1 družstvo, solo plnohodnotné | SEDÍ | `s.pals` na vojáku, kontrola při vstupu; změna strany (`switchFaction`) = automatický odchod |
| Název 3–24 znaků, filtr, unikátní v rámci strany | UPRAVIT | pravidla Firestore pohlídají jen znaky a délku; vulgarity a unikátnost smyčka (seznam zakázaných slov). Alternativa bez moderace: název složený z výběru slov |
| Uzavřené (kód) / otevřené (seznam) | UPRAVIT | kód jen jako hash ve stavu, vedoucí ho vidí v soukromém profilu |
| Velitel: odebrat člena, přepnout režim, předat velení, přejmenovat s cooldownem | SEDÍ | příkazy přes `palsCmd` v profilu (vzor `moveTo`), jedna žádost = jedno vyřízení |
| Velení přechází po 14 dnech nečinnosti | SEDÍ | smyčka |
| Karanténa po přestupu 3–7 dní | UPRAVIT | stačí cooldown 3 dny na vstup/odchod (jako přesun k příteli); karanténa v žebříčku jen pokud bude žebříček družstev |
| Neaktivní po 7 dnech | UPRAVIT | „aktivní“ definovat podle dopisu, postoje, přihlášky (viz výš) |
| Smrt postavy ≠ konec v družstvu | SEDÍ | nástupce zdědí `pals` |
| Žádný chat | SEDÍ | jediný text je název |
| Deník družstva (automatický) | SEDÍ, M | jako chronika fronty: událostí z enginu (vstup, odchod, smrt člena, milníky) |
| Mikropříběhy s kamarády | UPRAVIT, M | spouštěče „stejný sektor / stejná aktivita“ nahradit tím, co hra má: spolu na stejném úseku zákopu (hned vedle sebe), společný postoj, zranění a smrt člena, nástupce. Šablony do `story.json` v jednoduché US angličtině, kontrola s bibli |
| Zeď padlých | SEDÍ | seznam padlých, kteří měli `pals`; data už máme (rod, `lifeRecord`) |
| Sdílená karta (obrázek) | SEDÍ | vzor `web/src/share.js` `shareCard` |
| Bonus +2 / +3 % | ZJEDNODUŠIT | jeden bonus a fixní strop: **+3 % bezpečí, když jsou ≥3 členové v témže úseku zákopu** (podpoří chtěné „stát vedle sebe“). Do `battle.js` jako malý činitel, nutná simulace (`sim-edition`) a zápis do `MECHANICS.md` |
| Ocenění: Krvavá daň, Černý týden, Dlouhá zeď, Poslední na nohou, Bez ztrát 7/14, Veteráni fronty, Stále zpátky, Plný stav | SEDÍ | vše z dat, která máme (padlí po dnech, dny služby) |
| Ocenění „Jeden povel“, „Tři dny v jednom směru“, „Plná sestava / Nezastavitelná směna“, „Všichni na jedné hromádce“ | UPRAVIT | „povel“ = společný postoj nebo společná přihláška RAID/WIRE; „plná účast 7/14 dní“ vyřadit, dokud není definice aktivity |
| Zmínky v novinách | OTEVŘENÉ | max 1 řádek; je to výjimka z pravidla „jen čísla“, potřebuje souhlas |
| Nášivka: tvar × motiv × barvy | SEDÍ, M | skládá se v kódu z vrstev; motivy 12–24 pixelových ikon (PixelLab arch 6 generací za 8 kusů nebo kreslené v kódu; náhled a souhlas předem) |
| Žebříčky 1–4 | ZJEDNODUŠIT | „výkon“ (útoky, obrany, kopání, zásobování) a „nasazení tahů“ nemají data. Začít jedním týdenním pořadím **Vytrvalost** (přežité mužodny, min. 3 aktivní) a archivem rekordů; další až s daty |
| Žádný žebříček měst | SEDÍ | |

## Velikost práce (hrubě; M = jedno sezení, L = víc)
1. **Základ (L):** datový model `state.pals` + `s.pals`, příkazy v profilu (založit, vstoupit kódem nebo ze seznamu, odejít, vyhodit, předat velení, režim otevřené/zavřené), pravidla Firestore, `engine/pals.js`, dědění, odchod při změně strany, web (karta vojáka: řádek družstva, okno vytvoření a vstupu, seznam otevřených), nášivka, testy, `MECHANICS.md`.
2. **Deník + Zeď padlých + sdílená karta (M).**
3. **Mikropříběhy (M):** nové šablony a jejich kontrola (bible, angličtina).
4. **Bonus +3 % (M):** `battle.js`, simulace, vyvážení.
5. **Ocenění + týdenní pořadí + zmínka v novinách (M).**
6. **Motivy nášivek (M, náklad PixelLab po souhlasu).**
Rizika: moderace názvů (veřejné repo i web), vyváženost bonusu, zahlcení novin, velikost `state.json` (zanedbatelná).

## Doporučený postup
Nejdřív 1 + 2 (základ, deník, Zeď padlých, sdílení): žádný zásah do boje, hotové čety, na které hráči čekají. Pak 3, potom 4 po simulaci, nakonec 5 a 6. Každý stupeň se dá nasadit samostatně.
