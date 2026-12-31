# Mechaniky: co jsme domluvili (deník rozhodnutí)

Sem se zapisuje **každá domluvená změna herní mechaniky** (boj, role, ztráty, bombardování, útoky, stavby…):
co platí, proč, s jakými čísly a co je jen navržené. Nejnovější nahoře. Podrobná pravidla jsou v `docs/BATTLE.md`
a `docs/COMBAT_ROLES.md`, čísla v `themes/front-ww1/theme.json` → `battle`.

Stavy: **NASAZENO** (běží ve hře) · **SCHVÁLENO** (domluveno, zatím nepostavené) · **NÁVRH** (čeká na rozhodnutí) · **ZAMÍTNUTO**.

---


## 2026-12-31: ruční granát ve dne přes zemi nikoho nedoletí (NASAZENO, jen texty, uživatel)
- Dva texty lehkého zranění bez střelce (`hitLight`) mluvily o ručním granátu; nově „stray bullet“. Ruční granáty jen při nočním raidu a svazky na tank u zákopu; „rifle grenade“ (z pušky) zůstává. Počty raněných se nemění, staré zápisy zůstávají.

## 2026-12-31: „Enemies hit by …“ na kartě vojáka (NASAZENO, nápad hráče z Discordu, pokyn uživatele)
- Karta ukazuje, koho voják v tomto životě zasáhl, kam, kdy a jak to s ním dopadlo: killed (zabil ho), still wounded, recovered, fell later (padl jindy nebo jinou rukou). Nejnovějších 6 řádků, zbytek pod „Show all“. Značky na siluetě (i u jizev) mají stejné číslo jako řádek a nikdy se nepřekryjí; jizva = kolečko, zásah nepřítele = zaměřovač (uživatel: čtverečky splývaly).
- Ať se to neplete s vlastními ranami: jizvy mají nadpis „Scars: where X was hit“, zásahy vlastní rámeček v barvě nepřítele, siluetu nepřítele a větu „not X's own wounds“.
- `engine/struck.js`: `s.struck` se zapisuje na konci bojového tahu (palba, raid, obrana, cesta zpět), místo = stejné jako jizva zasaženého. Smrtelná rána ze staršího deníku má místo, jen když ho zápis jmenuje. Osud se počítá při exportu ze skutečného stavu. Nástupce začíná od nuly. Zásahy z tanku tu nejsou.
- Zpětně (příkaz `backfillStruck`): 7 739 zásahů u 1 616 vojáků z jizev a deníků (počítadla hits dávají 7 917). Boj a ztráty se nemění. Kontrola vazeb „zásahy na kartě střelce × zasažený“ v `engine/diary-relations.js`.
- Odpoledne opraveno: místo zásahu bere karta z jizvy zasaženého (když se upřesní později, obě karty ukážou totéž). A komentář TANK od důstojníka, pilota nebo tankisty už nedá do deníku „přihlásil se“, protože do losu nejde (našel audit).

## 2026-12-30: čitelnější papír novin (NASAZENO)
Skvrny a kolečka na papíru jsou zhruba o polovinu slabší (`web/src/paper.js`), dřív rušily text hlavně na telefonu. Jen vzhled.

## 2026-12-30: vydání s vlastní titulní stranou bez pruhu „Extra edition“ (NASAZENO)
- `theme.extra[].blocks[0].band: false` = hlavní článek vyjde nahoře jako mimořádné vydání, ale bez pruhu „Extra edition“ (uživatel: pruh má zůstat výjimkou pro Den 50). `engine/extra.js`, `engine/chronicle.js`, `web/src/ui.js`. Mimořádná vydání můžou jít den po dni, každý den právě jedno (test).
- Texty dalších dnů se do veřejného repa dávají až v den vydání těsně před 13:00 UTC.

## 2026-12-29 · Mimořádné vydání novin a mlčící vůdce (NASAZENO, zadal uživatel)
- `theme.extra` (`engine/extra.js`): vydání s vlastní titulní stranou, vyjde jednou v prvních novinách po čase `at`, vždy první; ten den se nelosuje zpráva ze světa. Blok může mít `lead`, `deck`, `pic` (soubor v `web/public/assets/`), `cap`, `by`, `who`.
- `theme.silent.hale`: zraněný prezident nemluví v losovaných zprávách ani citátech k dobytým kótám. Skončí, až uživatel určí čas `until`; chybějící citáty se pak doplní samy.
- Fotka Den 50: `marketing/make_hale_ward.py`. Bez vlivu na boj a ztráty.

## 2026-12-28 · Změna jména na Instagramu (NASAZENO)
- Příkaz `{ id, cmd: 'rename', handle: staré, to: nové }` v `data/commands.json` (`engine/rename.js`): voják, deník, stužka, hvězda, pes, družstvo, jizvy i zabití zůstanou, změní se handle všude ve stavu a v účtu na webu (Firestore `claims`). Komentáře se párují podle čísla účtu. Starý odkaz `?s=staré` vede na nové jméno. Psané texty v denících a novinách se nepřepisují.

## 2026-12-29 · Konec a návrat podpory (NASAZENO, zadal uživatel)
Příkaz `lapse` (`engine/patron-leave.js`): hvězda a rámeček zmizí, stužka War Bonds a deník zůstanou, pes uteče (zápis), rodová puška jde do zbrojnice (zápis). Vše čeká v `s.kept`, dědí se na nástupce, není veřejné. Bez psa se nová puška nelosuje.
Návrat: příkaz `dog` vrátí stejného psa a pušku jen tomu, kdo ji už měl. Zářezy z doby bez pušky se nepočítají a vzpomínky vynechají předky, kteří padli, když byla ve zbrojnici. Bez vlivu na boj.

## 2026-12-28 (noc) · VŠECHNY VAZBY MEZI ZÁPISY (NASAZENO, zadal uživatel)
Registr `engine/diary-relations.js`: každý druh textu má kontrolu proti skutečnosti, nový text bez kontroly shodí test. Skill `vazby-deniku`. Ztráty beze změny (103,4 / 97,4 padlých, 210,6 / 220,1 raněných před i po).
Opraveno ve hře:
- Kamarád nebo velitel družstva má v deníku, kdo se postavil vedle něj (dřív to měl jen ten, kdo přišel).
- Drátař zraněný na drátu už nedostává text ze zákopu.
- Kdo ležel na lůžku, nečte „nikdy neměl lůžko“; tankista, který v nemocnici nebyl, se z ní „nevrací“ (4 nové texty).
- Padlý od tanku má vždy jméno tanku. Osádka tanku má jeden součet za celý den i s nočním raidem.
- Rána se nestěhuje na bok (text o obvazu). Odveta soupeři nejdřív den po přísaze; „soupeř padl“ jen u soupeře z dřívějška.
- Denní strop smrtí (v praxi se jen výjimečně použije): zachráněný má zápis se jménem toho, kdo ho zasáhl.
Poznámka: smrti plynem se počítají do denního stropu 25 % strany, takže při velmi silném plynu může strop zachránit ostatní raněné. Mechanika neměněna.

## 2026-12-28 (večer) · REVIZE VŠECH DENÍKŮ: oba lidé píší totéž (NASAZENO, zadal uživatel)
- **Proč se to vracelo:** testy četly každý deník zvlášť (nevyplněné proměnné, slova). Nikdo neporovnal deník útočníka, oběti a medika mezi sebou a s tím, co se opravdu stalo. Hlášení se opravovala po jednom.
- **Kontrola:** engine při `ctx.facts` zapisuje skutečnost (zranění, smrt, ošetření, zničený tank) a `engine/diary-audit.js` s ní porovná deníky všech. `node tools/audit-diaries.mjs [první] [dní] [ukázek] [sample]` = kopie živého stavu, raid / plyn / drát / klid; `STRESS=1` = sestřelení piloti a zničené tanky každý den. Je i v `npm test` („deníky sedí“).
- **Před opravou** ~260 rozporů na 4 dny (~3 000 zranění), **po opravě 0**. Ztráty se nezměnily (8 dní × obě strany: 105,0 / 95,6 → 105,0 / 95,5 padlých denně).
- **Pravidla textů** (`engine/agree.js`): `agree` = text neodporuje deníku druhého (zbraň, denní doba, místo, činnost), `suit` = text sedí na okolnosti (role střelce, závažnost, kde a jak dlouho raněný leží, místo rány, plyn, příčina zničení tanku, noc).
- **Raid:** obránce ví, že trefil raidera na cestě zpět, a raider ví kdo; i odražený raider ví, kdo ho odrazil; lehce raněný nejde na nosítka; kdo padl na místě, nemá zároveň zápis o zranění.
- **Medici:** ošetření se počítá tomu, koho má raněný v deníku (dřív náhodný medik z celé fronty), medik neošetřuje sám sebe, má v deníku všechny, komu dnes poprvé pomohl; o pacientovi píše až po rozhodnutí dne (`medicPatientLost`); plyn má vlastní texty.
- **Tanky:** celá osádka i hodič se shodnou, čím byl tank zničen a kdo se dostal ven; v nočním raidu žádné „do večera“; souboj tanků mají obě osádky a tank bez osádky nestřílí; nováčka přivítají oba.
- **Piloti:** text o pádu se shoduje s novinami, zákopové příhody s piloty a tankisty se nelosují. **Nemesis:** „padl ne mou rukou“ nedostane ten, kdo ho zabil.
- **Pals a přesun:** „beside X“ jen do 70 px (27 ze 79 zápisů tvrdilo vedle, i když velitel stál dál); vyměněný soused má v deníku nové stanoviště.
- Filtr slov pro vypnuté výpravy (`\braid`) mazal i texty nočního raidu a obrany (`raidRepelled` 6 → 1), opraveno v `engine/story.js`.
- Starší zápisy v denících se nepřepisují.

## 2026-12-28 · Raid: oba deníky a jizvy se shodují (NASAZENO, hlášení hráče na Discordu)
- **Jizva nese jméno tehdejšího vojáka.** Karta brala dnešní jméno z rodu střelce, takže po jeho smrti ukazovala nástupce (41 % jizev). `scarName` v `engine/roster.js` posílá jméno sloužícího v ten den, opraví to i staré jizvy; deníky se nemění.
- **Stejná zbraň v obou denících** (`sameWeapon`, `engine/battle.js`): raider s lopatkou = oběť píše o lopatce, ne o obušku. „Bomba do krytu“ z textů bez granátu zmizela, granáty mají vlastní texty.
- **Koho raid té noci zasáhl, už nestřílí po raiderech** (dřív raněný „křičel o medika“ a pak raidera zastřelil).
- **Raider zabitý v cizím zákopu** má vlastní text (`nightRaidFellRepelled`), ne „padl cestou domů“; první souboj už nekončí odchodem, když následuje další. Počty ztrát beze změny pravidel.

## 2026-12-28 GRANÁTY V RAIDU (NASAZENO)
- **Proč:** uživatel: „ověř, že vojáci na raidu vědí, že občas házejí granáty“. Na mapě je raideři házeli, ale výsledek ani deníky s nimi nepočítaly (jen jedna věta).
- **Jak (upraveno týž den, schválil uživatel: „nemělo by být víc mrtvých?“):** 30 % raiderů (ženista 2×) hodí granát, než vpadne (`theme.battle.raid.grenade`). Je to útok NAVÍC, souboje zblízka zůstávají: 40 % trefí obránce (35 % lehce, 35 % těžce, 30 % kriticky; smrt jako v raidu), s šancí 35 % střepiny zasáhnou i dalšího do 120 px a můžou ho zabít. Odražený raider nehází.
- První verze (28. 12. odpoledne, žádný raid s ní neproběhl): granát jen nahradil první zásah zblízka, mrtvých nepřibylo.
- **Texty:** `nightRaidGrenade*` pro raidera, zasaženého i padlého; noviny „N raiders threw grenades.“ Druhý souboj téže noci má vlastní věty (`nightRaidNext*`), aby zápis nezačínal raid znovu.
- **Obránci** házejí svazky granátů na tank, který jede s raidery (DEFEND 4× častěji).
- **Simulace** (150 raiderů na stranu, 4 běhy, bez tanků): hodí jich kolem 50 za stranu; zabití v raidu 113 → 139 za noc, padlí za den 338 → 364.

## 2026-12-23 (večer) · Revize spritů a další role v příměří · SCHVÁLENO generování, NASAZENÍ ČEKÁ na náhled uživatele
- Vzor je sprite zepředu. Nová chůze (PixelLab `w2_*`, 69 animací) pro 10 rolí, starší chůze důstojníka, odstřelovače a kaplana převedena do barev herního spritu (`tools/import-roles.py`). Odstřelovač a spojka Concordu bez červeného kříže (`tools/fix-red-cross.py`).
- Příměří: 8 dalších rolí, 32 pohybů (`t2_*`), ve skupinách, u zápasů a u hrobů (kaplani); pes u zápasu.
- Procházky po zákopu nově i kuchař, spojka, spojař a ženista, najednou nejvýš 3 (dřív 2). Jen vzhled, na boj to nemá vliv.

## 2026-12-23 · Příměří: povýšení bez palby · NASAZENO
Zkouška nanečisto ukázala, že během příměří vycházela povýšení „after bringing a message through a barrage“. Ve dvou tichých dnech se proto losuje jen z povýšení, která nemluví o palbě ani o padlých (`calmStory` v `engine/ranks.js`), nášivky po padlém se nepředávají. Kdo a kdy je povýšen, se nemění.

## 2026-11-11 · Vyvážení v7: víc zásahů a padlých, silné bombardování, role škálují s počtem hráčů · NASAZENO
**Proč:** uživateli přišlo zranění a úmrtí „hrozně málo“. Dny 2–3 měly 3–4 raněné na stranu a nikoho padlého.
Hlavní brzda byla pevná denní mez 1–3 raněných na stranu, která nerostla s počtem hráčů (85+ na stranu).
Navíc podpůrné role fungovaly binárně: stačil jeden poblíž, takže pár kulometčíků dalo plné potlačení všem.

**Co platí (v7):**
| | v6 | v7 |
|---|---|---|
| denní mez nových raněných na stranu (klid) | 1–3 | **2–5 na každých 80 vojáků** (`daily.per`, roste s velikostí strany) |
| mez pod granáty | 8 | **8 na 80 vojáků** (roste s velikostí strany) |
| zásah z pozadí | 3 % | **4 %** |
| palba puškař / kulomet / ostřelovač | 1,7 / 3 / 4,5 % | **2,8 / 4,5 / 6 %** |
| ochrana nováčků (kritický zásah, zhoršení) | 5 dní | **3 dny** |
| závažnost z pozadí lehce / těžce / kriticky | 60 / 25 / 15 % | **55 / 30 / 15 %** |
| smrt kritického za noc (základ) | 8 % | **9 %** |
| bombardované úseky | 4 | **30 % úseků poraženého, aspoň 4** (`shell.share`), při 23 úsecích 7 |
| zásah v bombardovaném úseku | 50 % | **40 %** (víc úseků → celkově silnější) |

**Role podle poměru (`roles.*.covers`):** každý voják podpůrné role pokryje jen omezený počet lidí.
Účinek = plný účinek × min(1, počet role poblíž × covers / lidí poblíž).
| Role | pokryje | plný účinek |
|---|---|---|
| Kulometčík | 4 nepřátelské střelce | −45 % jejich palby |
| Spojař | 10 vlastních vojáků | −20 % zásahů z pozadí |
| Důstojník / spojka | 12 / 8 střelců | +20 % / +25 % palby |
| Kuchař | 4 lehce raněné | hojení +30 %, zhoršení −50 % |
| Kaplan | 3 kriticky raněné na nosítkách | smrt −20 % |
| Medik (beze změny) | práce 1/den | už dřív se dělila mezi raněné |
Každý další voják role tak pomůže a nikdo nemůže být nezranitelný. Ochrany se násobí a mají stropy
(potlačení max 45 % jen palby hráčů, spojař 20 %, pytle 24 %, drát 15 %, zkušenost 40 %). Denní minimum navíc
zaručí aspoň 2 raněné na stranu každý den.

**Simulace na soupisce z 11. 11.** (Hegemony 86, Concord 90; 40 běhů × 21 dní; na stranu a týden):
| Scénář | padlí Hegemony | padlí Concord | zásahy |
|---|---|---|---|
| klid, jen obvaziště | ~5,9 (má jen 6 mediků) | ~2,6 | 23–25 |
| klid, obě strany s nemocnicí | ~0,6 | ~0,3 | 24–26 |
| Concord pod granáty (týden s 3 dny bombardování) | ~4,5 | **~10,8** | Con 32 |
| Hegemony pod granáty | **~12,6** | ~1,8 | Heg 30 |
Cílová čísla (KPI) v `tools/sim-battle.mjs` posunutá: padlí za klidu 1,5–3 na 50 vojáků týdně, bombardovaná strana 12–20 za 21 dní. Všechna jsou v pásmu.
Přínos rolí ověřen (`--roles`): medik, kuchař, kulomet a spojař výrazně snižují ztráty, kaplan dál slabý.

---

## 2026-11-11 (večer) · Vyvážení v10: válka palbou hráčů · NAHRAZENO v11 a v12 (základ: palba hráčů, nasycení, triáž, smrt na místě)
Nahrazuje návrh v8 (lůžka pevná, nosítka podle mediků), který zůstává jako součást v10. **v8 samostatně: ZAMÍTNUTO**,
protože ztráty pořád byly malé („~1,5 týdně“) a palba hráčů skoro nic neznamenala.

**Zadání uživatele:** žádný „klid“ (každý střelec má šanci trefit), umírat se má mnohem víc, hlavně ve velkých číslech.
Menší strana smí umírat víc, ale ne když má víc střelců a kulometů. Lůžka pevná (nemocnice jen hlasováním), škálují medici a role.

**Co bylo špatně ve v7** (`docs/sim/2026-11-11_v7_roles_asym.txt`):
- puškař trefil 0,12× za týden (1× za ~8 týdnů), kulomet 0,25×, ostřelovač 0,27×;
- palba hráčů dělala jen ~35 % zásahů, zbytek byl zásah z pozadí s pevnou denní mezí. Složení stran tak skoro nic neměnilo;
- strana 270 proti 870 dostávala 18 zásahů denně a sama dávala 3, bez ohledu na to, kolik měla kulometů.

**Jak to řeší jinde:** u palných zbraní platí Lanchesterův zákon: ztráty strany rostou s palbou nepřítele
([Lanchester's laws](https://en.wikipedia.org/wiki/Lanchester%27s_laws)). Čistá „druhá mocnina“ ale v zákopech neplatí (cíle jsou kryté).
V praxi se používá kombinace s exponentem kolem 1,5. Klidné úseky 1. světové války: ztráty hlavně od odstřelovačů a občasného ostřelování,
smrt jednou za den nebo dva na prapor, a polovina všech mrtvých připadla na pár dní velkých akcí
([Great War Forum: quiet areas](https://www.greatwarforum.org/topic/28581-quiet-areas/), [intensity of warfare](https://www.greatwarforum.org/topic/239432-bef-1914-1918-intensity-of-warfare-concentration-of-fatalities/)).
Ve hře je to záměrně zhuštěné: denně se má něco stát.

**Návrh v10 (nové volby v kódu jsou vypnuté, dokud se nenastaví čísla):**
| | v7 | v10 |
|---|---|---|
| palba puškař / kulomet / ostřelovač za den | 2,8 / 4,5 / 6 % | **7 / 11 / 12 %** |
| kritické zásahy puškař / kulomet / ostřelovač | 12 / 5 / 25 % | **20 / 8 / 35 %** |
| **smrt na místě** po kritickém zásahu kulkou (nové, `roles.kill`) | – | **60 %, ostřelovač 80 %** (Gazette: „Shot by X“, střelec dostane `kills`) |
| nasycení palby (nové, `roles.saturation`) | – | **1**: střelec trefuje méně, když je u něj víc vlastních střelců než nepřátel na dostřel |
| potlačení kulometem | max 45 % | **max 30 %** |
| zásah z pozadí | 4 %, denní mez 2–5 na 80 | **1,5 %, bez meze** (jen pojistka 5 % strany padlých za den) |
| nosítka | 6 (+4 za nemocnici) | **+1 za každého medika** (`aidPost.stretchersPerMedic`) |
| práce medika / potřeba těžce raněného | 1 / 2 | **2 / 1** |
| triáž (nové, `care.triage`) | – | **kritický vezme lůžko nebo nosítka těžce raněnému** |
| smrt kritického za noc / riziko obvaziště / nemocnice | 9 % / 0,6 / 0,4 | **35 % / 0,8 / 0,4**, na lůžku 3 noci |
| bombardování: zásah / mez / kritické | 40 % / 8 na 80 / 20 % | **50 % / 15 na 80 / 30 %** |
| přímý zásah granátem (nové, `shell.kill`) | – | **50 % kritických zásahů granátem zabije na místě** |
Parametry pro simulaci: `--set aidPost.stretchersPerMedic=1 --set roles.medic.work=2 --set care.crit.dieBase=0.35 --set aidPost.critRisk=0.8 --set buildings.dugout.critRisk=0.4 --set care.crit.stabilizeBed=3 --set shell.kill=0.5 --set shell.severity.light=0.7 --set shell.severity.heavy=0.3 --set daily.shellMax=15 --set shell.hit=0.5 --set roles.saturation=1.5 --set roles.machinegunner.suppressMax=0.3 --set roles.kill=0.35 --set roles.sniper.kill=0.6 --set hit=0.02 --set daily.max=99 --set daily.min=1 --set care.triage=1 --set care.heavy.need=1 --set hit=0.015 --set roles.rifleman.severity.light=0.45 --set roles.rifleman.severity.heavy=0.2 --set roles.machinegunner.severity.heavy=0.08 --set roles.sniper.severity.heavy=0.35 --set roles.kill=0.6 --set roles.sniper.kill=0.8 --set roles.rifleman.fire=0.07 --set roles.machinegunner.fire=0.11 --set roles.sniper.fire=0.12 --set roles.saturation=1`

**Výsledky** (padlí na stranu DENNĚ, v závorce na 100 vojáků; `docs/sim/2026-11-11_v10_matrix.txt`, 60 dní `…_v10_long60.txt`):
| | v7 | **v10** |
|---|---|---|
| dnes (88 / 90), 1 nemocnice, klid | 0,1 | **0,47 / 0,52** (~3,5 týdně na stranu, obě strany ~7) |
| 10× (870 / 900), klid | 9–14 (spirála) | **3,8–5,4** (0,44–0,6), stabilní i po 60 dnech |
| bombardovaný den, ×1 / ×10 | 0,2 / 12 | **2,4–2,8 / 27–29** |
| poražený za 7 dní od dobytí kóty, ×1 / ×10 | 5 % / 17 % strany | **12–19 % / 14–23 %** |
| 870 proti 270, malá strana (skutečné role) | dává 3, dostává 18 | **dává 9,4, dostává 15** (0,71 / 0,21 na 100) |
| 870 proti 270, malá strana s 35 % kulometů a 13 % mediků | dává 3,6 | **dává 11, dostává 14** (padlí 0,64 na 100) |
| zásahů na puškaře / kulomet / ostřelovače za týden | 0,12 / 0,25 / 0,27 | **0,33 / 0,59 / 0,61** |
Příčiny smrti v klidu: ~85 % padne přímo zásahem kulkou, zbytek na zranění. Při bombardování rozhodují medici a nemocnice
(15 % mediků: 14 % strany za týden, 13 % mediků s kulomety: 23 %).

**Odmítnuté varianty a proč** (simulace v `docs/sim/`):
- v8/v9 (víc raněných, smrt hlavně z nedostatku péče): při 10× a 7 % mediků **spirála smrti**: ~25 padlých denně po 60 dnech,
  medici nestíhají, nosítka ucpaná (`…_v9_spiral.txt`). Proto v10 zabíjí víc přímo palbou a méně „z přetížení“.
- nasycení 1,5: malá strana dostávala 4,8× víc zásahů na hlavu a složení rolí skoro nehrálo roli. Nasycení 0,7 utlumí palbu i u stejně velkých stran.

**Otevřené otázky pro uživatele:**
1. V klidu teď skoro všechny smrti přijdou z kulek a medici s nemocnicemi rozhodují hlavně při bombardování. Chceš víc smrtí „na zranění“
   (pak víc váhy medikům a nemocnicím, ale hrozí spirála ve velkém)? Kompromis: smrt na místě 40 % místo 60 %, smrt kritického 45 %.
2. Ztráty ~0,5 na stranu denně při dnešní velikosti a ~4–5 denně při 10×: stačí, nebo víc?

---

## 2026-11-11 (noc) · v11 = v10 + víc zásahů střelců · NAHRAZENO v12 (v12 mění jen smrt na místě, smrt za noc a závažnost puškaře)
**Podnět uživatele:** puškař trefí 0,33× za týden (1× za 3 týdny), to je na válku málo; odstřelovači mají trefit víc.
**Nález:** v10 měl nominálně 7 % denně, po krytí cíle a nasycení zbylo 0,33× za týden. Zásahy jde zvednout, ale **každý zásah je zranění někoho jiného**,
takže víc zásahů znamená víc ranění i mrtvých. Řešení: víc zásahů, z nichž většina jsou **škrábnutí** (lehké zranění na 1 den), kritické a těžké zůstávají podobně časté.

**Změny proti v10:**
| | v10 | v11 |
|---|---|---|
| palba puškař / kulomet / ostřelovač za den | 7 / 11 / 12 % | **17 / 26 / 30 %** |
| závažnost puškaře lehce / těžce / kriticky | 55 / 25 / 20 % | **82 / 10 / 8 %** |
| závažnost kulometu | 70 / 22 / 8 % | **75 / 21 / 4 %** (`light .25, heavy .04`) |
| závažnost ostřelovače | 35 / 30 / 35 % | **45 / 25 / 30 %** |
| ošetření lehce raněného (potřeba práce medika / šance sám se zahojit) | 1 / 15 % | **0,4 / 40 %** (škrábnutí nežere práci mediků) |
| strop raněných pod granáty | 15 na 80 | **30 na 80** (palba hráčů se do něj počítá, jinak by bombardování zaniklo) |
Parametry pro simulaci: `--set aidPost.stretchersPerMedic=1 --set roles.medic.work=2 --set care.crit.dieBase=0.35 --set aidPost.critRisk=0.8 --set buildings.dugout.critRisk=0.4 --set care.crit.stabilizeBed=3 --set shell.kill=0.5 --set shell.severity.light=0.7 --set shell.severity.heavy=0.3 --set daily.shellMax=15 --set shell.hit=0.5 --set roles.saturation=1.5 --set roles.machinegunner.suppressMax=0.3 --set roles.kill=0.35 --set roles.sniper.kill=0.6 --set hit=0.02 --set daily.max=99 --set daily.min=1 --set care.triage=1 --set care.heavy.need=1 --set hit=0.015 --set roles.rifleman.severity.light=0.45 --set roles.rifleman.severity.heavy=0.2 --set roles.machinegunner.severity.heavy=0.08 --set roles.sniper.severity.heavy=0.35 --set roles.kill=0.6 --set roles.sniper.kill=0.8 --set roles.rifleman.fire=0.07 --set roles.machinegunner.fire=0.11 --set roles.sniper.fire=0.12 --set roles.saturation=1 --set roles.rifleman.fire=0.17 --set roles.rifleman.severity.light=0.18 --set roles.rifleman.severity.heavy=0.08 --set roles.machinegunner.fire=0.26 --set roles.machinegunner.severity.light=0.25 --set roles.machinegunner.severity.heavy=0.04 --set roles.sniper.fire=0.30 --set roles.sniper.severity.light=0.55 --set roles.sniper.severity.heavy=0.3 --set care.light.need=0.4 --set care.light.baseHeal=0.4 --set daily.shellMax=30`

**Zásahů na střelce v přední linii za týden:**
| role | v10 | **v11** |
|---|---|---|
| puškař | 0,32 | **0,85** (1 zásah za ~8 dní) |
| kulometčík | 0,58 | **1,4** |
| odstřelovač | 0,59 | **1,65** |
| při 870 proti 270: velká strana / malá strana | – | 0,42 / ~0,85 (nasycení: když je nepřátel málo, velká strana se „překáží“) |

**Padlí denně na stranu** (v závorce na 100 vojáků; `docs/sim/2026-11-11_v11_*.txt`):
| | v10 | **v11** |
|---|---|---|
| dnes (88 / 91), klid | 0,50 / 0,51 | **0,5–0,65 / 0,65–0,8** |
| 10× (880 / 910), klid, skutečné role | 4,3 / 5,8 | **5,3 / 7,6** (0,6 / 0,8) |
| strana s 3 % mediků při 10× | 4,3 | **22** (2,5 na 100): medici rozhodují; stabilní, ne spirála |
| strana s 15 % mediků při 10× | 4,8 | **5,9** |
| den bombardování, dnes / 10× | 2,4 / 27 | **2,2 / 30** |
| poražený za týden od dobytí kóty, dnes / 10× | 12–19 % / 14–23 % | **16 % / 25 %** |
| 870 proti 270, malá strana | 0,75 na 100 | **0,97 na 100** |
| raněných za den na stranu (hlavně lehce) | 4 | **8–10** (dnes) |
Rozdíl proti v10: ~15–30 % víc padlých, mnohem víc zásahů a „zranění“ (lehká jsou škrábnutí na den, každý voják je během týdne aspoň jednou škrábnutý).

**Zjištění při ladění:**
- Bez levnějšího ošetření lehkých (potřeba 1) se při 10× hráčů a 3–7 % medicích vrátila spirála smrti (400 padlých „bez nosítek“ za 28 dní):
  lehká zranění nacpala medikům práci. Proto `care.light.need 0,4`.
- Bez zvýšeného stropu pod granáty bylo bombardování jen 11 % strany za týden, protože palba hráčů vyčerpala denní strop dřív než granáty.
- Zbývá otázka z v10: smrt je v klidu hlavně od kulky (~85 %), medici a nemocnice rozhodují hlavně při bombardování a u strany s málo medici.

---

## 2026-11-11 (noc) · v12 = v11 + smrt hlavně z nedostatku míst, spojař proti granátům · NASAZENO (od ranního vydání 12. 11. 2026, 13:00 UTC; `theme.battle.balance: 12`)
**Podnět uživatele:** ve v11 většina mrtvých padla přímo kulkou (~85 %). Logičtěji: pár mrtvých, pár raněných, pár kriticky, a pak dojdou lůžka, nosítka a medici.
**Změny proti v11:**
| | v11 | v12 |
|---|---|---|
| smrt na místě po kritickém zásahu kulkou (`roles.kill`) / ostřelovač | 60 % / 80 % | **20 % / 35 %** |
| smrt kritického za noc (`care.crit.dieBase`) | 35 % | **50 %** (nosítka s plnou péčí; lůžko ×0,8 / ×0,4 v nemocnici; bez péče až +70 %) |
| závažnost puškaře lehce / těžce / kriticky | 82 / 10 / 8 % | **83 / 7 / 10 %** (víc kritických, aby se plnila lůžka) |
| spojař proti granátům (`roles.signaller.counterShell`) | vypnuto | **0,4** |
Parametry pro simulaci: `--set aidPost.stretchersPerMedic=1 --set roles.medic.work=2 --set care.crit.dieBase=0.35 --set aidPost.critRisk=0.8 --set buildings.dugout.critRisk=0.4 --set care.crit.stabilizeBed=3 --set shell.kill=0.5 --set shell.severity.light=0.7 --set shell.severity.heavy=0.3 --set daily.shellMax=15 --set shell.hit=0.5 --set roles.saturation=1.5 --set roles.machinegunner.suppressMax=0.3 --set roles.kill=0.35 --set roles.sniper.kill=0.6 --set hit=0.02 --set daily.max=99 --set daily.min=1 --set care.triage=1 --set care.heavy.need=1 --set hit=0.015 --set roles.rifleman.severity.light=0.45 --set roles.rifleman.severity.heavy=0.2 --set roles.machinegunner.severity.heavy=0.08 --set roles.sniper.severity.heavy=0.35 --set roles.kill=0.6 --set roles.sniper.kill=0.8 --set roles.rifleman.fire=0.07 --set roles.machinegunner.fire=0.11 --set roles.sniper.fire=0.12 --set roles.saturation=1 --set roles.rifleman.fire=0.17 --set roles.rifleman.severity.light=0.18 --set roles.rifleman.severity.heavy=0.08 --set roles.machinegunner.fire=0.26 --set roles.machinegunner.severity.light=0.25 --set roles.machinegunner.severity.heavy=0.04 --set roles.sniper.fire=0.30 --set roles.sniper.severity.light=0.55 --set roles.sniper.severity.heavy=0.3 --set care.light.need=0.4 --set care.light.baseHeal=0.4 --set daily.shellMax=30 --set roles.kill=0.2 --set roles.sniper.kill=0.35 --set care.crit.dieBase=0.5 --set roles.rifleman.severity.light=0.17 --set roles.rifleman.severity.heavy=0.10 --set roles.signaller.counterShell=0.4`

**Příčiny smrti** (4 běhy × 40 dní; zápis „hned kulkou / na lůžku / bez péče a nosítek“):
| Situace | hned kulkou | na lůžku + bez péče/nosítek | podíl „z nedostatku místa a péče“ |
|---|---|---|---|
| dnes (~90), skutečné role | 29–52 | 41–51 | ~50–60 % |
| dnes, 3 % mediků | 28 | 115 | **80 %** |
| 10× (~900), skutečné role | 148–235 | 292–409 | **~64 %** |
| 10× se 3 % mediků | 140 | 1 596 | **92 %** |
**v11 měla stejné celkové počty mrtvých (v12 ~ ±10 %), ale ~85 % bylo od kulky.** Střelba teď dělá raněné a kritické, umírají přeplněné obvaziště a nemocnice.
Stabilní i po 60 dnech (`docs/sim/2026-11-11_v12_long60.txt`): žádná spirála; strana se 3 % medici ztrácí ~2 % stavu denně.

**Padlí denně na stranu (v závorce na 100):** dnes 0,41–0,66 (0,46–0,71), při 10× 5,0–7,4 (0,56–0,80), strana se 3 % medici při 10× 18 (2,1).
**Bombardování** (poražená strana, za 7 dní od dobytí kóty): dnes 11–20 % (skutečné role 11 %, 30 % odstřelovačů 20 %), při 10× 16–28 %. S mediky 15 % vždy nejméně.
**Střelci:** puškař 0,40 zásahu za týden při 870 proti 270 na velké straně (nasycení), ve vyrovnaných stranách ~0,85.

---

## 2026-11-11 (noc) · Bombardování a složení stran (v11) · NASAZENO jako součást v12 (spojař proti granátům `counterShell` 0,4)
**Otázka uživatele:** záleží u bombardování na složení rolí, ne jen na počtu lidí? Testováno na VYROVNANÝCH stranách (88 / 92 a 880 / 920), poražená (bombardovaná)
strana má různé složení, vítěz skutečné role. Padlí za 7 dní od dobytí kóty (3 dny granátů + 4 dny doznívání), v11, 1 nemocnice:
| Složení bombardované strany | medici | dnes (~92) | 10× (~920) | s `counterShell=0,4` dnes / 10× |
|---|---|---|---|---|
| skutečné role (7 % mediků) | 12 | 14,7 % | 24,5 % | 11,4 % / 18,9 % |
| 15 % mediků | 14 | 16,5 % | 17,0 % | 13,2 % / 15,2 % |
| 35 % kulometů, 5 % mediků | 5 | **23,7 %** | **30,8 %** | 21,0 % / 28,5 % |
| 30 % odstřelovačů, 6 % mediků | 5 | **23,2 %** | **29,3 %** | 20,8 % / 26,9 % |
| 60 % střelců, 8 % mediků | 11 | 19,2 % | 30,1 % | 16,5 % / 29,2 % |
| 35 % kulometů + 13 % mediků | 14 | 16,8 % | 27,1 % | 13,8 % / 20,7 % |
| 55 % střelců + 13 % mediků | 16 | 17,0 % | 27,9 % | 15,0 % / 26,5 % |
**Závěr:** granáty zasahují všechny role stejně (kdo už leží raněný, se nezraňuje znovu). Rozdíl dělá, kolik je mediků, kuchařů, kaplanů a spojařů, a zda je nemocnice.
Strana s 5 % medici ztratí o 7 bodů víc než strana s 14 % (dnes), při 10× o 6–13 bodů. Kulomet ani odstřelovač bombardování nesnižují.
**Zjištěná mezera:** spojař (protipalba) dosud nepůsobil proti granátům. Přidáno **volitelně** `roles.signaller.counterShell` (vypnuto, 0): snižuje zásahy granátem v okolí spojaře podle pokrytí (jeden spojař pokryje 10 vojáků).
S hodnotou 0,4 klesnou ztráty bombardované strany o ~3 body dnes a ~5 bodů při 10× u skutečného složení. Návrh: zapnout 0,4 s v11 (rozhodnutí uživatele).
**Poznámka:** dřívější řádek „malá strana proti velké“ (870 proti 270) byl jiný test, o nerovné velikosti. Bombardování na velikosti strany nezávisí, jen na úsecích a složení.

---

## 2026-11-11 · OVER THE TOP: útok přes zákop · NÁVRH (čeká na rozhodnutí)
Jedna strana jednou za 5–6 dní vyrazí v daných úsecích do útoku. Gazette to ohlásí den předem („At dawn the Concord goes over the top at …“),
večerní reel na to může navázat.
- Útočníci v úsecích útoku: 25–30 % šance na zásah, obránci ~10 %. Ten den vyšší mez raněných (8–12 na 80 vojáků).
- Zahlcené obvaziště → padlí z nedostatku lůžek (pravidlo „zásah sám nezabíjí“ platí dál).
- Kulomety obránců snižují ztráty útočníků (podle poměru, viz `covers`), drát ženistů útok brzdí, medici zachraňují.
- Úspěšný útok dává body do závodu o kótu (např. +5).
- Slova „assault“ / „over the top“, ne „raid“ (výpravy jsou vypnuté).
- **Otevřené otázky pro uživatele:** spouštět útoky samy (střídavě, náhodně), nebo hlasováním strany? Kolik bodů do závodu?

---

- **2026-11-12 · Ochrana nováčků VYPNUTA · NASAZENO (vyvážení v13):** `theme.battle.newbieDays` 3 → 0 na pokyn uživatele. Dřív první 3 dny služby kulka nezpůsobila kritický zásah a rána se nezhoršovala (granát nováčky nešetřil už dřív).
  Teď platí stejná pravidla pro všechny od prvního dne. Důvod: každý hráč má mít stejné riziko, nováčci nejsou „nezranitelní“. Padlý má nástupce hned v téže noci (`generation` + 1, záznam v `fallen`), nástupce se počítá jako nová služba.

- **2026-11-12 · Hlasování s vlastní nabídkou pro každou stranu + nové druhy rozkazů · NASAZENO (engine), hlasování samotné NÁVRH:** `vote.options[].only` (0 = Hegemonie, 1 = Concord) určuje, kdo si možnost smí vybrat (cizí heslo → bot odpoví nabídkou té strany).
  Nové rozkazy v `engine/orders.js`: `shell` (násobek zásahů granátem), `fire` (násobek palby, číslo nebo podle role), `heal` (hojení), `stretchers` (nosítka navíc), `medics` (práce mediků navíc), `mine` (po 3 dnech vybuchne pod 3 nejlidnatějšími úseky nepřítele, `theme.battle.mine`).
  Návrh nabídky po dobytí Verdel Ridge (vliv na 3 dny z dnešního stavu, `node /tmp/opts.mjs` = simulace 40 běhů): **Hegemonie** DUGOUTS (`shell` 0,7, jen proti bombardování: o 1,8 padlého a 6 raněných méně; na mapě kryty u zálohy, `web/src/orders-fx.js`), DOCTOR (`die` 0,5 + `heal` 1,5: o 1,2 padlého méně; na mapě lékař u obvaziště), COUNTERFIRE (`guns` 0,7 = protipalba, o 30 % méně ostřelovaných úseků: o ~1,8 padlého méně; na mapě dopady za nepřátelskou linií) – STORM (palba ×1,4, `exposed` 1,5) jsme zamítli: nedávalo smysl (všichni střílí víc, ale jsou víc vidět), `exposed` zůstává v enginu;
  **Concord** SNIPERS (`fire` sniper 1,8: nepřítel +1,2 padlého), VICKERS (`fire` machinegunner 1,8: +4 raněných), MINE (nepřítel +1,6 padlého a +9 raněných jednorázově). Historické vzory: Hindenburgova linie, sanitní roty, Sturmtruppen 1918; sniperské školy 1915, Machine Gun Corps 1915, Messines 1917.

- **2026-11-12 · Hlasování o rozkazech: tři stejné volby pro všechny, stejný účinek pro obě strany, funkční kdykoli · SCHVÁLENO (pokyn uživatele):** jedno hlasování, strany počítají hlasy každá za sebe.
  DUGOUTS (`shell` 0,7 + `exposed` 0,7: méně zásahů granáty i palbou), DOCTOR (`die` 0,5 + `heal` 1,5), AMMO (`fire` 1,4: vlastní střelci střílejí o 40 % víc, tedy v průměru víc zásahů; ne přesnější). Všechny fungují vždy (i bez bombardování), na obou stranách.
  Simulace 3 dnů (padlí/ranění): Hegemonie bez voleb 7,6/55 → DUGOUTS 5,2/40, DOCTOR 6,3/55, AMMO nepříteli +9 raněných; Concord bez voleb 2,3/30 → DUGOUTS 1,9/21, DOCTOR 1,7/30, AMMO Hegemonii +1,2 padlého a +9 raněných.
  V enginu zůstávají (nepoužité): nabídka podle strany (`option.only`, `option.byFaction`) a rozkazy `guns`, `barrage`, `mine`, `medics`, `stretchers`. Zamítnuto: STORM (nedávalo smysl), dvě odlišné nabídky pro každou stranu (uživatel chce jednu společnou).

- **2026-11-12 · Držení pozic a noční výpravy (útok/obrana, opevnění) · NÁVRH (rozhodnutí uživatele: děla se NEpřehazují, držení slouží jen k určení, kdo vede):** hra nemá konec (vítězství by ji ukončilo), proto má mapa (kóty a místa údolí) majitele a „kdo vede“ se počítá z držených pozic.
  Zatím jen návrh, nic nepostaveno. Výpravy jsou stále vypnuté (`valley.enabled = false`) a zapnou se jen s výslovným souhlasem uživatele.
  Princip: každé místo má majitele a stupeň opevnění; večer strana hlasuje, kam zaútočí; druhá strana se hlásí k obraně; ráno v novinách se střetnou družstva (role, počasí, opevnění). Pozice se jen drží (žádný vliv na bombardování), počítají se body za držené pozice a dny držení.
  Otevřené: rytmus (denně / 2–3 dny), úmrtí při výpravě ano/ne, jak se vedení ukáže (horní panel, War Room), zda je „sezóna“ s resetem.

## 2026-11-12 · Vyrovnání poručíků · NASAZENO
- **Proč:** poručík (role Lieutenant, hodnost Second Lieutenant) se dá získat jen losem při narukování (váha 4 ze 100) a povýšení končí na Staff Sergeant.
  Kdo si napíše roli, poručíka nedostane, a tak měla Hegemonie 6 poručíků a Concord 1 (poručík dává vojákům kolem sebe +20 % palby a +25 % zkušeností).
- **Pravidlo (`balanceOfficer` v `engine/roster.js`, `theme.officerBalance`):** nováček strany, která má méně živých poručíků než druhá strana, je poručík.
  Když si v náborovém komentáři napíše roli („CONCORD medic“), dostane roli (přání vyhraje). Strana, která má poručíků víc, nového nedostane. Při rovnosti platí běžné losování.
  Vypíná se samo, jakmile se počty srovnají; úplně vypnout: `"officerBalance": false`. Stávajícím vojákům se role nemění.
- Odpověď bota na přání poručíka (2026-11-12): „Lieutenants aren't requested, the front chooses them.“ (dřív „jen povýšením“, což neplatilo). Povýšení na poručíka uživatel zatím nechce.

## 2026-11-12 · Podpora hry (Ko-fi): War Bonds NASAZENO, Trench Dog NÁPAD
- **Jednorázový dar = War Bonds · NASAZENO 2026-11-12:** dobrovolný, jedna stužka bez stupňů a bez počítání darů; jen čest, žádná herní výhoda.
  Stužka u jména a řádek „War Bonds kept the front running“ na kartě, v albu rodu (🎗), na obrázku „I ENLISTED“ ke sdílení (pod First Wave), zápis do deníku
  a jednou řádka „The front thanks: …“ v příštích novinách (víc dárců téhož dne v jedné řádce). Udělení: `data/commands.json` `{ "id": "support-<handle>-<datum>", "cmd": "support", "handle": "<ig>" }`
  (`grantSupport` v `engine/roster.js`, texty `theme.support`).
  Texty od 2026-11-12 večer: deník „{name} bought War Bonds for the front. The quartermaster pinned the ribbon on personally: 'The front remembers who kept it fed.'“,
  noviny „The front thanks {names}, who bought War Bonds and kept the guns fed.“, karta „War Bonds: supported the making of Mud & Iron“ (dluhopisy kupuje hráč, podpora tvůrce řečená napřímo).
  Výjimka z nedotknutelných deníků (na pokyn uživatele): u prvního dárce (v01py) se starý text přepsal příkazem `rewriteSupport`. Tlačítko „Support the front ☕“ v panelu náboru se ukáže, až bude v `theme.support.url` adresa Ko-fi.
- **NÁPAD pro měsíční předplatitele (později): Trench Dog.** Voják předplatitele má na mapě v zákopu malého pixelového psa (sedí u něj, vrtí ocasem, občas si lehne),
  na kartě „🐕 Trench Dog: kept the front running“, pes má jméno (Biscuit, Rex…) a může se objevit v deníku; nástupce ho zdědí. Psi na frontě 1. sv. války (poslové, hlídači, maskoti).
  Bez herní výhody. Nic není postavené.
- Platby přes Ko-fi (0 % z darů, jen poplatek PayPal/Stripe); server na webhook nemáme (Spark), dárce se zapisuje ručně do `data/supporters.json` podle IG jména ze zprávy.

## Dřívější rozhodnutí (shrnutí)
- **2026-11-10 · Vyvážení v6 · NASAZENO:** zásah sám nezabíjí, zabije chybějící lůžko, nosítka nebo medik; obvaziště 2 lůžka a 6 nosítek; nemocnice jen hlasováním;
  děla mlčí do první dobyté kóty; po výhře 3 dny bombardování poraženého (`docs/BATTLE.md`).
- **2026-11-10 · Výpravy (raid) · VYPNUTO** na pokyn uživatele (`theme.valley.enabled = false`).
- **2026-11-11 · Hlasování jen jedno najednou · NASAZENO.**
- **2026-11-11 · Nezvěstný (missing) není smrt · NASAZENO:** vrátí se do 4 dnů; rodokmen ukazuje skutečný stav.

---

## Provoz v12 (co sledovat první týden)
- **Nasazeno 2026-11-12 ráno** (první vydání s v12). Testy 53/53, náhled vydání zkontrolován (`node tools/preview-tick.mjs`).
- Očekávání na dnešní velikost (~90 na stranu): **0,4–0,65 padlých denně na stranu**, ~8–10 raněných denně (většina škrábnutí), bombardovaná strana za týden 11–20 % stavu.
- Sleduj `state.battle.stats` (příčiny smrti `deaths.nobed/nocare/wounds/shell/shot`): má vycházet ~60 % smrtí z nedostatku míst a péče. Pokud ne nebo je padlých víc, než chceš,
  ladí se jedním číslem v `theme.json` → `battle`: `care.crit.dieBase` (smrt za noc), `roles.kill` (smrt na místě), `roles.rifleman.fire` (palba), `shell.hit` (bombardování); při změně zvýšit `balance`.
- Simulace nanečisto: `node tools/sim-matrix.mjs --eff --causes` (velikosti × složení × nemocnice × bombardování), `node tools/sim-daily.mjs --scale 10`, `node tools/sim-battle.mjs --kpi`.

## Wiring party (2026-11-12) — POSTAVENO, čeká na první post (nápad hráče, schválil uživatel)
Noční oprava drátu dobrovolníky obou stran (`engine/wiring.js`, krok 0 v `battleTick`, `theme.battle.wiring`).
- **Otevření:** zveřejněný post ve frontě s `"wiring": true` (`ingest/publish.mjs` → `openWiring`). Přihláška = komentář s heslem **WIRE** pod tím postem (jen zdravý voják; bot odpoví). Vyhodnotí příští denní tah (13:00 UTC), pak se zavře.
- **Riziko jen z palby ze zákopu** (rozhodnutí uživatele, bez přestřelek mezi partami; čísla schválena 12. 11. večer): p = (0,06 + 0,22 × součet palby hlídek nepřítele na dostřel) × počasí (déšť 0,8, mlha 0,6, bouře 0,7, mráz 1,1, jasno 1,3) × bombardovaná strana 1,5 × ženista 0,7, nejvýš 60 %; závažnost venku bez krytí: 50 % lehkých, 30 % těžkých, 20 % kritických (`wiring.severity`). **Kdo z nepřátel jde ven, nehlídá** (když druhá strana zůstane doma, střílí víc).
- Zásah = běžné zranění (tabulka puškaře), dál péče jako jinde (nosítka, lůžka, medici); smrt jen přes běžný řetěz.
- **Oprava:** +15 % drátu (ženista +30 %, násobek zkušeností) ve vlastním úseku, nebo v nejhorším úseku strany, když je vlastní ≥ 95 %. XP 3. Po 3 nocích medaile `wire-party` („⛓ Wire Party“ na kartě). Noviny: blok „Wiring parties in no man's land“ (kolik yardů, kdo zůstal doma, kdo byl zasažen, se jmény).
- **Simulace** (`node tools/sim-wiring.mjs <H> <C> <běhů>`, 60 běhů, stav po Dni 4, Hegemonie pod bombardováním): sama Hegemonie (20) zasaženo 38 % (těžce/krit. 17 %), sám Concord (20) 36 % (17 %); 20+20 → 34 % / 31 %; 100 H + 50 C → 26 % / 12 % (z Hegemonie zůstalo na hlídce ~38); 50 H + 100 C → 14 % / 24 %. Concord venku riskuje skoro stejně jako bombardovaná Hegemonie, protože naproti má víc zbraní (Hegemonie 19 MG + 19 odstřelovačů, Concord 14 + 11). Padlí v den tahu 0, smrt přichází přes péči v dalších dnech.
- **První post:** `wiring-1` (`marketing/make_wiring.py`, `wiring_1.jpg`) 13. 11. 14:00 UTC (po Novinách Dne 5, vyhodnocení v Novinách 14. 11.), story 14:10 UTC.

## 2026-11-13: Gazette hlásí stav drátu a volá wiring party (NASAZENO)
Když má strana průměrný drát v zemi nikoho pod 50 % (`theme.battle.wiring.news.below`), ranní noviny mají zprávu „The wire is down“: kolik procent zbývá, proč
(dny bombardování z dobyté kóty, jinak déšť, rez a zbloudilé kulky), v kolika úsecích jsou díry (drát < 30 %), proč na drátu záleží (zastaví nájezd, kryje proti palbě, `wire.cover`)
a výzva k wiring party (vrtací kůly, plazení, při světlici k zemi; komentář WIRE pod rozkazem na IG). Texty v `theme.json`, kód v `engine/battle.js`.
Podklad o skutečných wiring party: Wikipedia „Wiring party“, firstworldwar.com „Wiring Parties“ (noc 21–3 h, tichý „corkscrew“ kůl místo kladiva, při světlici k zemi, bloudění cestou zpět).

## 2026-11-13: Drát na mapě podle stavu a viditelná wiring party (NASAZENO, vizuál)
Web kreslí drát každého úseku přední linie podle `battle.sides[f].wire[úsek]` (celý ≥ 0,65 / napůl potrhaný / pod 0,35 potrhaný s dírami) a u úseků,
kde se někdo přihlásil WIRE nebo byl venku minulou noc, ukazuje vojáky při práci (`roster.battle[f].party`). Mechanika boje se tím nemění, jen zobrazení.

## 2026-11-13: Silnější bombardování (NASAZENO na výslovný pokyn uživatele, od vydání Dne 5)
Uživatel: „musí umřít mnohem více Hegemonie, jsou bombardovaní a mají méně ztrát, to je blbost“. Náhled Dne 5 dával Hegemonii 2–3 padlé, Concordu 3.
Změny v `theme.json` → `battle.shell`: `hit` 0,5 → 0,65 (zasažený podíl lidí v ostřelovaném úseku), `kill` 0,5 → 0,75 (kritický zásah granátem zabije na místě),
`severity` light 0,7/heavy 0,3 → 0,75/0,4 (víc kritických: 40 % místo 30 %), nové `careCut` 0,5 (medici a nosiči se v ostřelovaném úseku dostanou k raněným jen napůl;
`engine/battle.js`, péče `g`). Simulace (20 běhů × 3 dny): Hegemonie ~6,8 / 7,2 / 4,0 padlých za den (dřív ~2,9), Concord ~1 za den; poražený má víc padlých ve 20/20 bězích.
Den 5 podle skutečného stavu: Hegemonie 7 padlých (6 přímým zásahem), Concord 3.

## 2026-11-13 (poledne): Bez umělého limitu padlých, lůžko = operace (NASAZENO na pokyn uživatele, od vydání Dne 5)
Uživatel: limit padlých (5 % strany za den) nedává smysl, hráči přibývají a padlé nahrazuje nástupce; ztráty mají dávat statistiky, ne pojistka (ale ne 80 % všech).
Uživatel: na lůžku má těžce raněný být nejvýš 2 dny; kdo přežije noc operace, je v pořádku (jinak jen čeká a hra pro něj není zajímavá).
- `battle.maxDeaths.share` 0,05 → 0,25 (jen pojistka proti chybě). Dřív se při bombardování limit naplnil a kriticky ranění nad ním „žili“ dny bez konce (63 % kritických H po 10 dnech).
- `battle.shell.share` 0,3 → 0,4 (podíl ostřelovaných úseků), `careCut` 0,5 → 0,6 a platí jen pro raněné, kteří ještě leží v ostřelovaném zákopu (nosítka jsou na obvazišti).
- Lůžko: první noc operace (kritický umírá s 0,5 × critRisk: nemocnice 20 %, obvaziště 40 %), přežije-li, je těžce raněný a za 2 dny od uložení se vrací na frontu (`w.operated`).
Simulace 20 běhů × 3 dny: Hegemonie ~9,3 / 8,0 / 1,5 padlých za den (bombardování končí Dnem 6), Concord ~1/den; za 3 dny H ~19 padlých a ~91 zranění, C ~2 a ~38.
Osud dnes raněných H (10 dní): těžce raněný padne 40 %, vrátí se 52 % (průměrně za ~5 dní), lehce raněný se vrátí 81 % za ~2 dny. Den 5 podle stavu: H 10 padlých, C 3.

## 2026-11-13: Wiring party a ranění (NASAZENO)
Přihláška WIRE: lehce raněný se přihlásit může a jde ven (chodí po zákopu); těžce a kriticky raněnému bot odpoví, že zůstává u mediků (uživatel to tak chce).
Kdo se přihlásil a do noci se těžce zranil, toho nepustí medik: v deníku má „{n} signed up for the wiring party, but the medic would not let {n} leave the aid post. The wire will wait for another night.“
(`engine/wiring.js` joinWiring, `engine/battle.js` krok 0, text jde přepsat `battle.wiring.keptBack`).

## 2026-11-13 (večer): Nezvěstný se přihláškou na wiring party vrátí (NASAZENO, uživatel nechal na mně)
- Proč: hráčka (převzatý voják, nezvěstný od Dne 3) napsala WIRE, přihláška se přijala, ale nezvěstný se na mapě nekreslí, takže u drátu nebyla. Hráč, který komentuje, je zjevně „tady“.
- Jak: `joinWiring` (engine/wiring.js) u nezvěstného → status active, zápis do deníku `theme.battle.wiring.returned` (jen se přidá), odpověď bota „… just walked back into the trench and is on the wiring party tonight“.
  Pojistka `wiringReturns` ve smyčce vrátí nezvěstné, kteří už mezi přihlášenými jsou. Zajatý (`captured`) se přihlásit nemůže (bez odpovědi; výpravy jsou vypnuté).

## 2026-11-14: Gazette u drátu: opraveno, ale ostřelování to zase zničilo (NASAZENO)
Wiring party se vyhodnocuje před ostřelováním téhož tahu, takže drát pod bombardováním může skončit níž než ráno (Den 6: 24 % → 22 % i po 577 yardech oprav).
Zpráva „The wire is down“ pak u strany pod granáty dodá: „In the night {n} volunteers crawled out and put up {yards} yards of new wire. Then the last shells came down and tore much of it apart again.
Without the wiring parties it would be down to {without}%.“ (`theme.battle.wiring.news.mendedShelled`, `engine/battle.js`). Mechanika se nemění, jen vysvětlení v novinách.

## 2026-11-14: Odměna za Hill 304 = pozorovatelna (NASAZENO na pokyn uživatele; bombardování se opakovalo)
Každá kóta má vlastní odměnu (`theme.race.objectives[].reward`, výchozí `barrage`). Hill 304: `observation` (`theme.race.observation`):
3 dny od příštího dne (uživatel: 7 dní je moc) mají **odstřelovači a kulometčíci vítěze palbu ×1,3** (simulace 3 dny: jejich zásahy 22,5 → 29,7, padlí poraženého ~+0,5).
Zůstává: bezpečnější týden pro vítěze (`winDanger`/`loseDanger`), stužka, hrdina. Bez bombardování (`activeBarrage` bere jen vítězství s `barrageTo`).
Noviny: při dobytí věta o pozorovatelně (`observation.victory`), pak každé ráno „Eyes on Hill 304“ (kolik mužů trefili odstřelovači a kulometčíci, kolik dní zbývá).
Web: falešný ocelový strom se štěrbinou (PixelLab, `web/public/assets/props/observation_tree.png`, zdroj `art/props/observation/`) mezi valem a drátem vítěze, pozorovatel (sprite odstřelovače) a telefonní drát (`web/src/observation.js`, `roster.observation`, náhled `/?obs=0`).
Historie: falešné „pozorovací stromy“ (Francouzi od 1915, Britové), dutá ocelová kopie skutečného stromu vyměněná v noci; skutečná Côte 304 u Verdunu byla klíčová kvůli výhledu.

## 2026-11-14: Konec bombardování i na mapě (NASAZENO)
Bombardování z Verdel Ridge má poslední noc v tahu Dne 6 (14. 11. 13:00 UTC). Web (`activeBarrage(..., visual)`) ho teď ukazuje jen do dne PŘED posledním tahem,
po tahu už nepadají granáty ani na mapě. Krátery po něm se „hojí“: první den po konci zůstane ~40 % (při bombardování až ~100 %), pak o 8 % méně denně, nejméně 15 % (`web/src/main.js`).

## 2026-11-14: Větší závody: cíl podle kóty (NASAZENO)
`theme.race.objectives[].need` (jinak `race.need` = 100). **Blackwater Canal = 200** (uživatel: 100 se naplní rychle, další závod má být větší).
Po dobytí se hned přepne počítadlo na webu (`roster.race` z `raceStatus`) i v novinách a Day reelu; zpráva o vítězství říká i nový cíl („the first side to bring 200 new soldiers takes it“).
Ověřeno simulací: 5 rekrutů Hegemonie → vítězství hill304 (pozorovatelna), počítadlo Blackwater Canal 0/200.

## 2026-11-14: Závod o Blackwater Canal = kdo první zabije 100 nepřátel (NASAZENO)
Uživatel: další závod nemá být o nových vojácích, ale o tom, kdo dřív zabije 100. `objectives[].type = 'kills'` (`engine/race.js` `killCounts`, `checkKillRace`):
počítají se padlí soupeře od začátku závodu (záznamy rodů `s.fallen`, den padnutí > `state.race.startDay`), vyhodnocuje se po denním boji; při shodě vyhrává ten, kdo má víc.
Hrdina = voják vítězné strany, který od začátku závodu zabil nejvíc (`s.kills` minus stav na začátku, `state.race.killsFrom`). Web, noviny („Hegemony 12/100 enemy dead“) a Day reel berou počty z `raceStatus`.
Simulace (4 losy, od vítězství na Hill 304): po 7 dnech Hegemonie 4–9 / Concord 17–54, po 14 dnech 7–15 / 21–92 → Concord vede (Hegemonii umírají ranění kvůli nedostatku mediků) a závod trvá ~2–3 týdny.

## 2026-11-14: Bez denních mezí raněných (NASAZENO na pokyn uživatele)
`battle.daily` (aspoň 1 a pod granáty nejvýš 30 raněných na 80 vojáků strany) odstraněno, ztráty dává jen náhoda. Simulace (20 běhů × 3 dny) s mezemi i bez nich vyšla stejně (H 13,3 padlých / 73 raněných, C 2,3 / 41): meze se dnes neuplatňovaly.
Nasycení palby (`roles.saturation` = 1) zůstává: když má střelec u sebe víc vlastních střelců než nepřátel na dostřel, každý trefí méně (střílí po stejných cílech).

### 2026-11-14: podpora přechází z Ko-fi na Patreon (NASAZENO, tlačítka zatím skrytá)
Ko-fi zamítlo platby (problém s účtem Stripe). War Bonds zůstávají stejné (stužka, zápis, poděkování v novinách, jen čest), mění se jen služba:
`theme.support.url` = https://www.patreon.com/cw/MudandIron, `theme.support.platform` = "Patreon" (texty na webu: „Support the front on Patreon“).
Úrovně (schváleno 14. 11.): War Bonds 3 USD, Field Post 5 USD (exkluzivní příspěvky ze zákulisí a chystané věci), Officers' Mess 10 USD (zlatá hvězda nad vojákem na mapě, vidět při každém přiblížení; příkaz `star`/`unstar`, `theme.support.star`, `grantStar` v `engine/roster.js`); stužka od 3 USD, zůstává i po zrušení. Patron pošle na Patreonu IG jméno, udělení dál ručně příkazem `support`.
Texty stránky, úrovně a uvítací zprávy: `marketing/patreon.md`; grafika `marketing/make_support.py` (patreon_cover/avatar/tier). Tlačítka na webu zapnout (`buttons: true`) až po ověření stránky.

### 2026-11-15: víc smrtí, dlouho ležící ranění umírají (NASAZENO, uživatel)
Uživatel: „musí se umírat, je blbost, že by nikoho nezastřelili k smrti; mají obrovské množství raněných, kteří tam jsou dlouho, musí být mnohem větší riziko smrti, aby bylo jasné, že potřebují nemocnici.“
- **Smrt přímo palbou:** kritický zásah kulkou zabije na místě s `roles.kill` 0,5 (dřív 0,2), odstřelovač 0,6 (dřív 0,35); nově i těžký zásah s `roles.killHeavy` 0,12.
- **Dlouho ležící těžce raněný bez lůžka** (`care.linger`): riziko smrti za noc = (0,05 + 0,07 × dní od zranění) × (1 − 0,7 × péče mediků) × 1,5 v zákopu, nejvýš 45 %. Nováčci chránění (`newbieDays`). Na lůžku se neumírá takhle (operace, viz výš).
- Simulace (30 běhů, stav 15. 11. ráno, Hegemonie 42 těžce raněných mimo lůžka, medici 42 %): padlí za den H ~3,7 / 5,1 / 4,9, Concord ~1,3 / 1,7 / 1,9 (dřív H 0,8 / 1,0 / 1,9). Nemocnice (víc lůžek) a medici riziko jasně snižují.

### 2026-11-15 (dopoledne): ještě víc smrtí, ztráty rostou s počtem hráčů (NASAZENO, uživatel: „je víc hráčů a málo smrtí“)
- Palba: puškař `fire` 0,17 → 0,25, kulomet 0,26 → 0,38, odstřelovač 0,30 → 0,45 (víc hráčů v linii = víc zásahů).
- Závažnost zásahu: puškař lehce 70 % / těžce 18 % / kriticky 12 % (dřív 83/7/10), kulomet 65/27/8.
- `roles.killHeavy` 0,12 → 0,25; `care.linger` base 0,05 → 0,08, perDay 0,07 → 0,1.
- Simulace (stav 15. 11., 426 hráčů): padlí za den H ~6 / 8 / 7, C ~3 / 3,6 / 3,7 (celkem ~9–12 denně, ~2,5 % hráčů), raněných ~35–43 denně.
- (15. 11. poledne, uživatel: „zvýšit úmrtí v zákopu bez ošetření a trochu i na nosítkách“) `care.linger` base 0,1, perDay 0,1, v zákopu bez nosítek ×3 (dřív 1,5) a už první noc, max 60 %. Simulace: padlí za den H ~9,4 / 9,2 / 7,6, C ~2,8 / 3,6 / 3,9.
  Délky pobytu (stav 15. 11.): lůžko nejvýš 2 dny (noc operace, pak zpět na frontu), nosítka průměr ~1 den, nejvýš 2 (pak se zahojí, nebo zemře), lehce ranění v zákopu do druhého dne.
- (15. 11. odpoledne, uživatel: „nestíhají → víc má umřít; pozorovatelna není znát“) pozorovatelna: palba ×1,8 (dřív ×1,3) i pro puškaře, šance zabít na místě ×2 (`race.observation.kill`, `killOf` v `engine/roster.js`); `care.linger` base 0,15, perDay 0,15.
  Simulace: padlí za den H ~11 / 11 / 9, C ~7 / 8,6 / 9,8 (celkem ~18 denně, ~4 % hráčů), raněných ~45–55 denně.
- (15. 11. odpoledne, uživatel: „leží v zákopech už ze včera, střílí se na ně, nemají drát“) `battle.hitLying`: raněný, který od včerejška leží v zákopu bez nosítek, je taky cíl palby (lehký se zhorší, těžký a kritický zemře na místě); `wire.cover` 0,15 → 0,4 (celý drát sníží zásahy o 40 %).
  Simulace: padlí za den H ~15 / 14 / 9, C ~6 / 7,8 / 9 (celkem ~21 denně).
- (15. 11. odpoledne, uživatel: „26 na nosítkách bez péče a venku by mělo být mnohem horší“) Zjištění: medici, kteří nestíhají, dávali dřív plnou péči nejvážnějším (nosítka) a lehce ranění neměli nic, takže na nosítkách se většina uzdravila. Nově `care.spread`: péče se rozdělí rovným dílem (každý dostane podíl = pokrytí), těžký se bez péče skoro nezahojí (`care.heavy.healPow` 2), `care.linger` base 0,2, perDay 0,25, care 0,85.
  Dnešní noc Hegemonie (zkouška): z 24 na nosítkách 10 padlo, 1 se zahojil, 12 zůstává; simulace padlí H ~22 / 13 / 9,5, C ~6 / 8,7 / 9,4.
- (15. 11. odpoledne, uživatel) Pozorovatelna: kulomety naproti střelce strany s pozorovatelnou nepotlačí (`unsuppressed` v `engine/roster.js`). Kulometčík Hegemonie 0,33 → 0,50 zásahu na střelce. Drát (stav): Hegemonie 22 %, Concord 77 %, Concord proto trefuje Hegemonii o ~30 % snáz (`wire.cover` 0,4). Simulace padlí H ~22 / 13 / 9, C ~7 / 10,6 / 11.
- (15. 11.) Nasycení palby vypnuto (`roles.saturation` 0, uživatel: víc střelců = větší palebná síla). Simulace padlí H ~24 / 14 / 10, C ~7 / 11 / 11,5.
- (15. 11. odpoledne, uživatel: „je to dlouhé, rychleji ozdravovat nebo zabíjet“) Těžce raněný mimo lůžko se může zahojit už po 1 noci (`care.heavy.minDays` 1) a po 2 nocích se rozhodne (`maxDays` 2): zahojí se s šancí 0,3 + 0,6 × péče mediků (Hegemonie 46 % → ~58 %, Concord 100 % → 90 %), jinak zemře. Nikdo neleží týden.
  Dnešní noc Hegemonie (zkouška): z 24 na nosítkách 12 zahojeno, 10 padlo, 1 zůstává. Simulace padlí H ~22 / 5 / 4, C ~7 / 11 / 11,5.

### 2026-11-15: návrh hlasování HOSPITAL / PILLBOXES / AMMO (NASAZENO: post 15. 11., vyhodnoceno 16. 11.: obě strany PILLBOXES, H 46:23:6, C 46:7:5)
- HOSPITAL: druhý nemocniční dugout (`build: dugout`, +4 lůžka, +4 nosítka, natrvalo).
- PILLBOXES (nápad Hegemonie z Rady fronty): betonové bunkry v přední linii, kulometčíci palba ×1,6, odstřelovači ×1,3, 5 dní; na mapě betonové bunkry před valem (`web/src/orders-fx.js`, dev `/?orders=0:PILLBOXES`).
- AMMO: palba ×1,4, 3 dny. Každá strana hlasuje zvlášť (`perFaction`). Návrh: `marketing/drafts/vote-build.draft.json`, obrázek `python marketing/make_vote.py build`.

## 2026-11-16: rozkazy z hlasování platí až od příští bitvy (NASAZENO)
Uživatel: „pevnůstky by se měly dnes jen objevit na mapě, herně by měly být až zítra, protože je teprve postavili.“
Dřív rozkaz z hlasování (`issueOrders`, `from = state.day + 1` před přechodem dne) působil už v bitvě téhož ranního vydání, ve kterém se vyhlásil výsledek.
Teď `from = state.day + 2` (`engine/roster.js`, `resolveVote`): noviny vyhlásí výsledek, web stavbu ukáže hned (bunkry, kryty, sklad; web nekontroluje `from`), účinek platí od další bitvy po celých `days` dní.
První použití: PILLBOXES 16. 11. (obě strany) → vnitřní dny 9–13 = noviny 17.–21. 11.; bunkry na mapě od 16. 11. do novin 21. 11.
Stavby (`build`, např. nemocnice) se nemění (platí hned jako dřív).

## 2026-11-16: PILLBOXES na mapě: řidší, s vlajkami stran (NASAZENO)
- Bunkry stojí v přední linii jen v otevřené části fronty, **jeden na ~800 px = 21 na stranu** (dřív 300 px = 53; uživatel: „strašně moc“), asi 1 na obrazovce (`web/src/orders-fx.js`).
- Každý bunkr má **vlající vlajku strany** (kreslená v kódu, `drawFlag`; PixelLab z cloudu nešel): Hegemonie ocelově šedá s rezavým pruhem, Concord olivová se žlutou hvězdou (barvy jako prapory v reelech). Hegemonie bunkr zepředu (průzor, záblesky kulometu), Concord zezadu (vchod). Ukázka `docs/mockups/pillbox_flags.png`.
- Na mapě hned po vyhlášení výsledku (16. 11.), účinek od další bitvy (viz výš), zmizí s novinami 21. 11.
- Pozor (řečeno uživateli): účinek je pro obě strany stejný, ale Hegemonie má víc kulometčíků a odstřelovačů (73 : 55) a do 17. 11. i pozorovatelnu na Hill 304, takže jí PILLBOXES pomůže víc.

## 2026-11-16: Vysvětlení ztrát v náhledu novin (NASAZENO, jen pro uživatele)
Uživatel chce u ztrát vždy vědět proč. `node tools/preview-tick.mjs` má sekci **„Proč (vysvětlení, jen pro tebe)“**: po stranách odkud zásahy (palba nepřítele podle rolí, granáty, pozadí), zdraví střelci obou stran, co to ovlivnilo (pozorovatelna, bombardování, rozkazy), péče (raněni před tahem, medici, pokrytí, v zákopu bez nosítek), příčiny smrti a shrnutí, kdo je na tom hůř a proč. Nepublikuje se.
Rozbor 16. 11.: Hegemonie měla po bombardování z Verdel Ridge (Den 4–5: 38 a 55 zasažených, péče mediků 40–45 %) velkou zásobu těžce raněných; pravidlo z 15. 11. „těžce raněný se do 2 nocí zahojí, nebo zemře“ ji Den 6 rozhodlo naráz (19 mrtvých bez péče). Od Dne 7 je silnější Hegemonie: bombardování skončilo, pozorovatelna, víc kulometů a odstřelovačů, vypnuté nasycení palby.

## 2026-11-16: War Bonds v novinách s @handle (NASAZENO)
`grantSupport` píše do poděkování „Jméno (@handle)“, web z toho udělá odkaz na vojáka. Výjimka z nedotknutelné kroniky na výslovný pokyn uživatele: příkaz `linkSupport { handle, day }` doplnil @vis.acquillae do už vydaného poděkování v novinách Day 7 (vnitřní den 8).

## 2026-11-16: Souboj komentářů o pevnůstky „1 comment = 1 shell“ (POSTAVENO, spustí se zveřejněním reelu `pillbox` po schválení)
Uživatel chtěl něco virálního, co lidi vyhecuje ke komentářům. `engine/shells.js`:
- Pod postem s `shells` ve frontě (`{ target: "PILLBOXES", minHours: 8, cap: 20 }`) je **každý komentář vojáka jeden granát pro jeho stranu**. Nováček napíše HEGEMONY/CONCORD, narukuje a jeho komentář se počítá taky. Bez stropu: kolik komentářů, tolik střel (uživatel 16. 11.; strop 20 na účet zrušen ještě před zveřejněním, ve videu ani popisku se nezmiňuje). Bot na granáty neodpovídá, takže ho ani série komentářů jednoho člověka nezahltí.
- **Ranní noviny** (nejdřív 8 h po otevření) sečtou: strana s víc granáty rozbije podíl bunkrů poraženého `ruined = 0,25 + 0,75 × (víc − míň) / víc` (při shodě nic). Rozkaz PILLBOXES poraženého pak střílí jen zbytkem: násobek `1 + (m − 1) × (1 − ruined)`. Žádné mrtvé navíc (sláva a pevnůstky, ne masakr).
- Noviny: „The guns answered“: kolik granátů která strana vystřelila, kolik % bunkrů padlo, nejpilnější obsluha děla (jméno + @handle).
- **Na mapě** se z podílu bunkrů poraženého stanou **ruiny** (`pillbox_ruin.png` / `pillbox_back_ruin.png`, vyrobené z herních spritů `art/props/pillbox/make_ruin.py`; utržený roh, výztuž, sutiny), bez vlajky, nestřílí, doutnají. Dev náhled `/?orders=0:PILLBOXES,1:PILLBOXES&ruin=1:0.5`.
- `theme.shells` (`base`, `newsHead`); web dostává živé počty v `roster.shells`.

## 2026-11-17: PILOT a logistika (NÁVRH, nic nenasazeno kromě vzhledu letadel)
- **Role PILOT:** extrémně vzácná, **jen jeden hráč na stranu**; hlásí se komentářem (heslo PILOT), vybere se losem/pořadím přihlášky. Letadlo nad frontou, lehké animace (vrtule, stín, kouř). Herní účinek zatím NENÍ rozhodnutý (návrhy: průzkum = přesnější palba vlastních kulometčíků, nebo přelet jako rozkaz s vlastním bonusem). Bez schválení neměnit boj.
- **Hotovo (jen vizuál, 17. 11.):** 4 sprity z PixelLabu (`art/props/plane/`, `web/public/assets/props/plane_{heg,con}_{0,1}.png`, 96×96 shora, nos vpravo; po 2 na stranu: dvouplošník a trojplošník), `web/src/planes.js` (přelety přes výřez kamery, vrtule, stín, kouř), dev náhled `/?planes=0:0,1:1`, snímky `tools/shot-planes.mjs`. Ve hře se letadlo ukáže, až `roster.pilots[f]` existuje (zatím nikdy).
- **Logistika (uživatel 17. 11.):** žádné jezdící konvoje, jen další stavba na mapě (sklad/depo) s bonusem; strana si hlasováním vybere, co logistika dá (nemocnice, opravy wire…). Podrobnosti čekají na rozhodnutí.
- **Letadlo, doplněno 17. 11. (vizuál):** dráha je pevná a nezávislá na kameře (`web/src/plane-path.js`): tam a zpět po celé otevřené frontě (16 384 px + okraje, 130 px/s, jeden směr ~2 min), takže nemizí uprostřed; test `web/src/plane-path.test.js` (součást `npm test`). Tichý zvuk motoru `sfx.plane` v `web/src/sound.js` (zapíná se tlačítkem zvuku, hlasitost a stereo podle polohy vůči kameře).
- **Sprite pilota (17. 11.):** `hegemony_pilot`, `concord_pilot` (PixelLab, 8 směrů + chůze 6 snímků S/V/Z/J, `art/sprites.json`, atlas přegenerován). Ve hře se nepoužívá, dokud role PILOT není v `theme.archetypes`.

## 2026-11-17: Role PILOT, rozepsaný návrh (NÁVRH, čeká na odsouhlasení čísel; sprity a letadla hotové)
- **Přihlášky:** komentář PILOT pod příspěvkem (okno ~24 h), kdokoli, nový i stávající voják (nový narukuje heslem strany). Los: jeden pilot na stranu, bot neodpovídá (jen uvítání nováčka). Výsledek v novinách („The front's first pilot“). Role se nemění přáním v komentáři ani převelením (jako poručík); uvolní se odchodem, smrtí nebo sestřelením.
- **Účinek (průzkum):** vlastní **puškaři** (klasičtí střelci) střílí o ~12 % víc (`battle.pilot.rifleman`), protože letecký pozorovatel vidí příkopy nepřítele. Doplňuje pozorovatelnu na kótě (ta zlepšuje kulometčíky a odstřelovače). Pilot sám na zemi nestřílí.
- **Smrt / sestřelení (historicky: průzkumné stroje létaly nízko a dostávaly palbu pušek a kulometů ze země i protiletadlové „Archie“, život pilota se počítal v týdnech):** malá denní šance, základ ~5 % (`battle.pilot.shotDown`), roste s počtem nepřátelských kulometčíků (+1 % na 10 kulometčíků), klesá s lepším počasím (déšť/bouře: pilot nelétá, 0 %, ale ani bonus). Při sestřelení 50 % smrt (normální padlý: Roll of Honour, zápis, nástupce), 50 % těžce raněný (nemocnice). Role se uvolní, otevře se nové kolo přihlášek. Na mapě zůstane zbytek stroje a kouř (kinematografický prvek).
- **Pilot nemá být kryt před ostatním:** nelétá-li (bouře), je jako běžný voják.
- **Sprity:** `hegemony_pilot`, `concord_pilot` (Concord přegenerován 17. 11. kvůli rozdílným rukávům a hlavě; oči a jednotná kůže `tools/fix-pilot-faces.py`).

## 2026-11-17 (odpoledne): PILOT postaven, čísla schválena uživatelem (NASAZENO po pushi; zatím jen v pracovní složce)
- `engine/pilots.js`, `theme.pilot`: bonus puškařů ×1,12 (`rifleman`), sestřelení 5 % denně + 1 % za každých 10 nepřátelských kulometčíků, smrt 50 % při sestřelení, jinak těžce raněný. **Letu brání jen bouře a mlha** (`grounded`; déšť je 5 z 13 dní, kdyby bránil, pilot by skoro nelétal). Role `pilot` je v `theme.archetypes` s `weight 0` a `special: true` (nelosuje se, nejde si ji přát ani převelet).
- Nábor: příspěvek ve frontě s `pilots: { minHours: 24 }` otevře `state.pilotCall`; komentář s PILOT od vojáka pod ním = přihláška (`ingest/poll-comments.mjs`, bot neodpovídá); ranní noviny po 24 h losují jednoho pilota na stranu (`resolvePilotCall`), zpráva „A pilot takes the air“. Sestřelení: zpráva „Plane down“, role se uvolní, nové kolo = nový příspěvek s `pilots`.
- Web: `roster.pilots` → letadlo nad frontou (`web/src/planes.js`); sprite pilota na zemi `<strana>_pilot`.
- Reel `pilot` (`web/src/reel-pilot.js`, `cinema-pilot.js`, `marketing/reels/pilot.script.json`, náhled `docs/mockups/pilot_reel_sheet.png`): samostatný náborový reel, ne Day reel.
- **Nasazeno 17. 11. (uživatel „hned to nasaď“):** kód v `main`, příspěvek `reel-pilot` ve frontě (publishAt 12:15 UTC, `pilots: { minHours: 24 }`), story `story-reel-pilot` 12:25 UTC. Los: noviny 18. 11. 13:00 UTC. Letadlo létá nad nepřátelskou frontou; ze země po něm ve hře létají stopovky a obláčky flaku (jen vizuál).


## 2026-11-17: Oprava: los pilotů proběhl o den dřív (NASAZENO)
Denní tah posílá čas jako číslo (`Date.now()`), `resolvePilotCall` a `resolveShells` ho převáděly přes `Date.parse` → NaN → lhůta (`minHours`) se přeskočila. Noviny 17. 11. (Day 8) proto losovaly piloty jen 43 minut po otevření náboru (měly 18. 11.).
Oprava: čas se bere jako číslo i text (test v `engine/engine.test.js`). Na pokyn uživatele příkaz `undoPilots` (`engine/pilots.js`): Dietrich „Button“ Slade (@slade_2233) a Karel Pavla (@pavla.9_) dostali zpátky roli odstřelovače, zprávy „A pilot takes the air“ smazány z novin Day 8 (výjimka z nedotknutelné kroniky), nábor obnoven s 21 přihláškami ze stavu před losem; los v novinách 18. 11. 13:00 UTC.
Dnešní bitva už proběhla s piloty (bonus puškařů ×1,12 u obou stran, žádné sestřelení); to se nevrací. Souboj o pevnůstky byl vyhodnocen správně (běžel 18 h > 8 h).

## 2026-11-17: Čestné tituly (příkaz `title`) a Propagandist of the Hegemony (NASAZENO)
Na pokyn uživatele: odměna pro hráče, kteří hru šíří. Příkaz `{ cmd: "title", handle, title, entry, newsHead, newsText }` (`grantTitle` v `engine/roster.js`): titul na kartě vojáka (★), zápis do deníku, zpráva do příštích novin s @handle. Jen čest, žádná herní výhoda.
První: Konrad Sebs (@_sebs.c_, Hegemonie, odstřelovač, First Wave), „Propagandist of the Hegemony“ za plakáty (`art/cine/sebs_poster_*.png`, ze screenshotů od uživatele) a burcování pod příspěvky (manifesty, sjednocení hlasů Hegemonie v Radě fronty, z jeho BUNKERS vzešly pevnůstky).

## 2026-11-17: Role jen při náboru (NASAZENO)
Uživatel: hráč s rolí se jen zeptal, co dělá poručík, a bot mu napsal „už jsi poručík“; navíc delší věta se zmínkou role („the medic carried me back…“) mohla hráči, který ještě nevyužil první volbu zdarma, roli potichu změnit.
Teď: roli si hráč volí **jen při náboru** (heslo strany a role v jednom komentáři, „CONCORD medic“). Kdo už vojáka má, tomu komentář roli nemění a bot mlčí. Změna role jen převelením z karty vojáka na webu. Člověku bez vojáka bot na zmínku role dál poradí, jak narukovat i s rolí (`notEnlisted`).

## 2026-11-18 Pilot: změřený účinek (NÁVRH na posílení, čeká na uživatele)
- Simulace 60 běhů (skript ve scratchpadu, stav 18. 11. ráno, los pilotů ve 13:00 UTC): bonus puškařů ×1,12 přidá straně **~0,4 zásahu denně** (Hegemonie puškaři 7,6 → 8,0, Concord 9,4 → 9,9) a **~0,05 padlého denně**. V novinách ani ve ztrátách to není poznat.
- I ×1,35 dá jen ~+1,4 zásahu a ~+0,1 padlého denně (puškaři mají malou šanci na zásah, pilot je jen násobí).
- Návrh: letadlo dělá vlastní viditelnou věc, např. **průzkum: 2–3 zásahy denně navíc** do nepřátelské linie (zpráva „Spotted from the air“ se jménem pilota), nebo **označí cíl** pro kulomety (×1,15 kulometčíkům celé strany). Bez souhlasu neměnit.

## 2026-11-18 Víc padlých: 2 výstřely denně a smrtelnější zásahy (NASAZENO, od novin 18. 11. 13:00 UTC)
- Uživatel: 9 padlých denně na ~500 hráčů je málo, cíl ~30 (klidně ke 50).
- `battle.roles.shots = 2`: každý střelec střílí 2× denně. V 1. kole všichni naráz, ve 2. kole jen ti, kdo zůstali zdraví (obě strany naráz, žádná nemá výhodu prvního výstřelu). Každý cíl dál nejvýš jeden zásah za den.
- Smrtelnost na místě: těžký zásah `killHeavy` 0,25 → **0,7**, kritický `kill` 0,5 → **0,8**, kritický od odstřelovače `sniper.kill` 0,6 → **0,9**.
- Simulace (20 běhů × 3 dny, stav 18. 11.): **~32 padlých a ~90 raněných denně** za obě strany (H ~15, C ~17); dřív ~9 / ~52. Varianta s palbou ×2 navíc dávala ~55 padlých a ~140 raněných (zamítnuto, přes strop).
- Modifikátory dál fungují (ověřeno simulací): bunkry PILLBOXES (bez rozkazů Concord ~13 padlých/den místo ~17), pilot (násobí šanci na zásah), pozorovatelna.
  **Pozor:** pozorovatelna (`race.observation`: palba ×1,8, smrtelnost ×2) je s novou smrtelností drtivá: zkusmo zapnutá dnes by Concord ztrácel ~40 padlých denně proti ~13. Před další kótou s odměnou `observation` ji zmírnit (návrh fire 0,4, kill 0,25), zatím neaktivní.
- 2026-11-18 (uživatel): pilot vylosovaný v novinách do boje té ranní bitvy NEJDE (letadlo už je ve hře a létá, ale bonus i riziko sestřelení platí až od další bitvy; `p.since + 1` v `engine/pilots.js`).

## 2026-11-18 Nábor: heslo strany s překlepem (NASAZENO)
- Uživatel: hráč napsal „concorrrrd“ (emoce) a nenarukoval. `parseComment` (`engine/roster.js`) teď po přesné shodě zkusí každé slovo: sloučí opakovaná písmena a povolí jednu chybu (záměna, vynechání, přidání, prohození sousedních písmen), první písmeno musí sedět, heslo aspoň 6 písmen.
- Projde: CONCORRRRD, HEGEMONYYY, concrod, hegemny, Hegemoney, concorde. Neprojde: concert, congrats, condor, second.

## 2026-11-18 Noviny bez seznamů jmen (NASAZENO od novin 19. 11.)
- Uživatel: v novinách jen čísla. „Casualties of the day“, „Roll call“ a „New on the line“ už nevypisují jména ani @handle padlých, raněných a nováčků (každý to najde u svého vojáka a v Roll of Honour). Příběhy („From the service records“) a zvláštní zprávy (piloti, tituly, War Bonds) jména dál mají.

## 2026-11-18 Noční raid (NASAZENO, otevírá ho post s `raid: true`)
- Uživatel: přihláška na noční raid pod postem (komentář RAID), podložená příběhem.
- Přihlásit se může jen zdravý voják (ne pilot). Vyhodnocení v příštích novinách před bojem (`engine/battle.js` krok 0b, `engine/nightraid.js`, `theme.battle.raid`).
- Raider vpadne do nepřátelského zákopu u svého úseku: šance zasáhnout obránce `0,45 + 0,3 × potrhaný drát nepřítele`, × počasí (mlha 1,25, déšť 1,1, jasno 0,85), −0,04 za každý kulomet obránců poblíž; mez 15–85 %.
  Zásah zblízka: 40 % lehký, 35 % těžký, 25 % kritický; smrt obránce kritický 85 %, těžký 60 %. **Zabití se počítají do závodu o zabití (Blackwater Canal)** a raiderovi do `kills`.
- Cesta zpět: zásah 25 % + 3 % za kulomet (max 60 %), smrt raidera kritický 60 %, těžký 35 %.
- Simulace (20 raiderů na stranu, stav 18. 11.): raideři zabijí ~4–5 a zraní ~6–7 nepřátel, sami ztratí ~2 padlé a ~4 raněné. Odznak `raider` po 3 raidech, XP 4.
- Noviny: článek „Night raid“ s počty a nejstatečnějším raiderem (jméno + @handle). Deníky: `nightRaidKill/Wound/Stabbed/Killed/Hurt/Back` (story.json; slovo „raid“ tu nevadí, výpravy jsou dál vypnuté).
- Bot odpoví na RAID (zapsán / nejdřív narukuj / raněný zůstává u mediků / pilot létá).

## 2026-11-18 Podpora se dědí v rodu (NASAZENO)
- Uživatel: stužka má zůstat vidět i po smrti vojáka. `theme.inheritMedals = ["war-bonds", "officers-star"]`: nástupce z rodu dostane stužku War Bonds a hvězdu Officers' Mess (podpora patří hráči, ne vojákovi). Ostatní medaile se dál nedědí (zůstanou u padlého v albu rodu).
- Jednorázový příkaz `inheritMedals` vrátil stužku nástupcům, kteří ji ztratili (18. 11.: Dorian „Parson“ Freddie, @0__freddie__0). `unstar` (v01py) se nedědí zpět, protože hvězda už u něj není.

## 2026-11-19 Palba roste s počtem hráčů, smrtelnější raid, bunkry natrvalo s opotřebením (NASAZENO)
- **Chyba:** střílela jen přední linie a vojáci v podpůrné (`support`) a spojovací (`comm`) linii nemohli být zasaženi (chyběli v `battle.line`). Noví hráči se řadí dozadu, takže při 1 400 hráčích bojovala asi jen třetina. Oprava: `battle.line` + `support 0,6`, `comm 0,45` (šance být zasažen), `battle.shootLines = { front: 1, support: 0,6 }` (podpůrná linie střílí se 60 % palby).
- **Raid (uživatel: má být opravdu smrtící):** až 2 souboje za noc (druhý jen po vítězném prvním), smrtelnost zblízka kritický 0,95 (dřív 0,85), těžký 0,75 (dřív 0,6); raideři ráno nestřílí (`raid.rest`).
- **Bunkry (uživatel: zůstanou, válka je opotřebovává, ženisti opravují):** `battle.pillbox`: rozkaz PILLBOXES už nevyprší, denně −6 %, pod bombardováním −10 %, každý zásah raidera do zákopu −0,4 %; každý zdravý ženista +0,4 % (nejvýš +15 % denně). Ženisti dál opravují i drát (bez wiring party). Stav = 1 − `ruined`, podle něj bonus palby a ruiny na mapě.
- Nanečisto 19. 11. (1 404 hráčů, raid 185 dobrovolníků): noviny ~113 padlých (H 54, C 59), z toho raid ~86. Bez raidu ~44 padlých denně (H 24–31, C 17–19), dřív ~36.
- **Upřesnění 19. 11. odpoledne (uživatel: linie nerozlišovat, nováčci do přední):** všechny linie střílí a jdou zasáhnout stejně (`battle.line` i `battle.shootLines` = 1 pro front/support/comm/reserve/rear). Kvůli tomu zpět na 1 výstřel denně (`roles.shots = 1`): se dvěma by padlých bylo ~110 a během 3 dnů ~200 denně. Teď stabilně **~65 padlých a ~210 raněných denně** (1 400 hráčů), medici stíhají. Nováčci jdou do přední linie (`placeSoldier`): když je v otevřené části plná, fronta se rozšíří o 2 sektory; stávající vojáci zůstávají, kde jsou.

## 2026-11-19 Závod o zabití: oprava a shoda (NASAZENO před novinami 19. 11.)
- Chyba: závod „kdo první zabije 100“ počítal jen padlé, kteří už mají nástupce; nástupci vznikají až po vyhodnocení závodu, takže se kanál vyhlásil o den později a noviny psaly „-20 more“. Teď se počítají i dnešní padlí (`killCounts` v `engine/race.js`).
- Obě strany přes 100 týž den: vyhrává ta, která zabila víc. Při přesné shodě nikdo, závod běží dál, dokud jedna nevede (uživatel 19. 11.).

## 2026-11-19 Péče mediků: víc práce na raněného (NASAZENO)
- Uživatel: medici stíhají i při velkých ztrátách. `battle.care.*.need`: lehce raněný 1 (dřív 0,4), těžce 2 (dřív 1), kriticky 3 (dřív 2); medik dál zvládne 2 body denně. Hegemonie (méně mediků) se dostane pod 100 % pokrytí dřív.
- Nanečisto na 3 dny (s bombardováním Concordu po kanálu): péče přidá ~+10 % padlých. Hlavní váha je bombardování: zasáhne 40 % úseků Concordu a s 800 vojáky to dělá 80–150 padlých denně (viz návrh níž).

## 2026-11-19 Odměna kóty „lepší logistika“ (NASAZENO), Blackwater Canal
- Uživatel: kanál nemá dávat bombardování, ale lepší logistiku. `reward: "logistics"` (`theme.race.logistics`: 3 dny, 2 výstřely denně): vítěz kóty po 3 bitvy střílí 2× denně, ostatní 1×. Hráčům se píše jen „better supplies“ (uživatel: neříkat, že střílí víc). Kanál (Hegemonie, Day 10) převeden příkazem `convertReward` (bombardování zrušeno) a text v dnešních novinách opraven příkazem `amendChronicle` (výjimka z nedotknutelné kroniky na pokyn uživatele). Logistika = jen 3 dny zásob, žádná výšina ani bezpečnější týden (`v.to` = den dobytí).

## 2026-11-19 NÁVRH na později: závod „Hold the line“ (Grey Mill zatím 300 nováčků)
- Uživatel: nápad se líbí, „někdy využijeme“; teď zůstává Grey Mill = první k 300 novým vojákům.
- Návrh: závod 3 bitvy, kótu dostane strana s menším podílem padlých (padlí / velikost armády); odměna „Bread from the mill“ (3 dny rychlejší hojení těžce raněných, méně smrtí bez péče). Varianty: „Supply run“ (komentáře FLOUR jako souboj granátů), „Mill raid“ (150 zabitých při raidech).

## 2026-11-19 · Konec „bezpečnějšího týdne“ po Hill 304 (NASAZENO)
- Uživatel: zrušit. Po Hill 304 dál běžel skrytý `raceDanger` (Hegemonie šance na zásah ×0,6, Concord ×1,25) až do vnitřního dne 13 (noviny 21. 11.); hráčům se o něm nepsalo.
- Příkaz `endSafer` `{ id_obj }` nastaví `victory.to = state.day`, takže od novin 20. 11. neplatí. Pozor: výchozí odměna nových kót (`barrage`) bezpečnější týden pořád dává (`theme.race.winDanger/loseDanger`, `days`), týká se Grey Mill.

## 2026-11-20 · Těžké dělo za Grey Mill + práce ženistů (NASAZENO v enginu, grafika na mapě se připravuje)
- **Odměna Grey Mill = jedna těžká houfnice natrvalo** (`reward: 'gun'`, `engine/gun.js`, `theme.battle.gun`, `theme.race.gun`). Žádné bombardování, žádný bezpečnější týden.
- **Palba:** každý den okno 20 vojáků nepřítele po sobě podle x (nejhustší ze 6 náhodných), zásah 0,6 × síla × linie, kritický zabije s 0,75. Síla podle stavu: ≥60 % plná, ≥30 % poloviční, jinak 15 %, 0 = zničené (střílí znovu od 50 %).
- **Opotřebení:** −4 % za den palby, −min(6 %, 0,02 % × zdraví odstřelovači+kulometčíci nepřítele), protipalba nepřátelského děla 30 % šance × 12 % × jeho síla.
- **Práce ženistů (uživatel: „ženista musí mít volnou práci“):** každý zdravý ženista má 1 jednotku práce denně; nejdřív drát ve svém úseku, zbytek (volná práce) dělo (0,4 % za jednotku, nejvýš 8 %/den) a pak bunkry (0,4 %, nejvýš 15 %). Dřív bunkry braly všechny ženisty bez ohledu na drát.
- **Simulace (4×10 dní, dnešní stav):** jen Hegemonie s dělem: ~9 zásahů a ~2–3 zabití na místě denně, stav drží ~0,9 (oprava 2–8 %/den). Obě strany s dělem: Hegemonie (potrhaný drát, málo volných ženistů) klesne za 10 dní na ~0,54, Concord drží ~0,85. Hegemonie má kvůli drátu bunkry první dny bez opravy.
- Noviny: denní zpráva „{gun} fired“ (úseky, zásahy, zabití, stav, oprava ženistů), zničení, práce na vraku. Texty v `theme.battle.gun.news`.

## 2026-11-20 · Nástupce dědí roli, kterou si vybral hráč (NASAZENO)
- Dřív nástupce padlého dostal vždy náhodnou roli; převelení i přání role z komentáře (i čekající převelení) se ztratilo. Uživatel: hráč si roli vybral, má mu zůstat.
- Teď (`heir` v `engine/soldier.js`): když předchůdce měl roli z přání (`roleWish`) nebo z převelení (`transferDay`), nástupce v ní pokračuje; čekající převelení (`pendingRole`) se splní hned (nová lhůta od dne nástupu). Poručík a pilot se nedědí. Bez volby hráče náhodná role jako dřív.
- Postižení před opravou: 24 převzatých hráčů, jejichž nástupce dostal jinou roli, než si vybrali (seznam v konverzaci 20. 11.); vrácení rolí jen se souhlasem uživatele.

## 2026-11-20 · First Thousand a dědění odznaků narukování (NASAZENO)
- Odznak **First Thousand** pro narukované 101.–1 000. (pořadí v soupisce jako First Wave), jednorázově příkazem `firstThousand`: zápis do deníku (`story.firstThousand`, 4 varianty s číslem), zpráva „The First Thousand“ do novin.
- **Dědění (uživatel):** na živého nástupce přechází podpora (War Bonds, hvězda) a odznaky narukování (First Wave, First Thousand), `theme.inheritMedals`. Vlastní zásluhy padlého (medaile kót, Raider's Cross, Medal of Valor…) zůstávají jemu; v albu rodu jsou vidět všechny generace. Příkaz `inheritMedals` vrátil First Wave rodům, kde voják padl.

## 2026-11-21 · Bone Quarry: mina pod frontou místo bombardování · NASAZENO (od výhry v závodě o Bone Quarry)
- **Proč:** uživatel nechtěl další bombardování a bezpečnější týden („chci něco zajímavějšího“). Vybral minu (historicky Messines 1917), ale „ne 3 dny, ať kopou den“.
- **Jak:** `theme.race.objectives[quarry].reward = 'mine'` → `grantMine` (`engine/mine.js`): vítěz dostane jednu minu, kopou ji až 6 jeho ženistů (jména v novinách).
  **Jeden den kopání, druhý bum** (uživatel 21. 11.): příští noviny po výhře hlásí kopání („Picks under the … line“, jména diggerů), ty další výbuch (`battle.mine.digDays = 1`, `m.at = den výhry + 2`). Žádný bezpečnější týden ani bombardování; stuha vítězné straně a titul hrdiny zůstávají jako u jiných kót.
- **Výbuch:** pod nejhustším úsekem nepřátelské **první linie** (okno 24 vojáků po sobě, nejkratší z 8 náhodných, `battle.mine.men/tries`), zásah 85 % (`hit`), závažnost jako u granátu, kritický zásah zabije na místě s 80 % (`kill`). Zpráva „The mine under the … line“ s úseky, zasaženými, zabitými a tunelovači.
- **Protiminování:** nepřátelští ženisti můžou kopání zaslechnout a tunel zavalit: 5 % + 0,1 % za každého zdravého ženistu, nejvýš 25 % (`counterBase/counterPer/counterMax`; teď ~13–15 %). Pak mina nevybuchne, diggeři přežijí, zpráva „The … heard them digging“.
- **Simulace na stavu 21. 11. (20 běhů):** vybuchla 18×, zavalena 2×; zasaženo průměrně 18 (12–22), zabito na místě 5 (2–9), další můžou zemřít na zranění.
- **Mapa** (`web/src/mine.js`, `roster.mines`): při kopání vstup do štoly v první linii vítěze (rám z trámů, rumpál, pytle s vytěženou hlínou, ženista, odlétající hlína); po výbuchu obří kráter natrvalo v nepřátelské první linii; zavalená = zasypaný vstup. Dev náhled `/?mine=0`, `/?mine=0:blown`, `/?mine=1:collapsed`.

## 2026-11-21 · Trench Dog: pes pro nejvyšší úroveň Patreonu · NASAZENO (engine a web; psa dává ruční příkaz)
- **Proč:** uživatel chce víc důvodů podpořit hru. Úrovně jsou teď 4 / 6 / 10 $. **Pes dostane Field Post (6 $) i Officers' Mess (10 $, k tomu hvězda); plemeno a jméno vždy losuje hra (200 jmen), ruční vybírání ne (uživatel: moc práce)**: střední úroveň má nejvíc lidí a dostávala jen novinky. Jen vzhled a příběhy, žádná výhoda v boji.
- **Sjednocení (21. 11.):** na mapě všichni psi sedí (ležící sprity zůstávají jen v zásobě), spodek spritu na stejné čáře, airedale a jezevčík přegenerovaní, aby barvy seděly k ležící verzi.
- **Příkazy** (`data/commands.json`): `{cmd:'dog', handle, breed?, name?}` a `{cmd:'undog', handle}` (`engine/dog.js`). Plemeno náhodně z 5 (`theme.dog.breeds`: airedale, shepherd, jackrussell, collie, dachshund), jméno náhodně ze `story.dogNames` (bez duplicit), obojí jde zadat.
- **Deník:** při příchodu zápis `dogArrive`; pak jen občas, s šancí 12 % za den ≈ jednou za týden (`theme.dog.storyChance`, uživatel: nemusí být často) příběh psa `dog` (zdravý voják) nebo `dogWard` (raněný), připojí se k dennímu zápisu. **Jen vojáci se psem** (uživatel). Nástupce psa zdědí se zápisem `dogHeir`.
- **Web:** pes sedí vedle vojáka na mapě (raněný voják → pes leží), sprity `props/dog_<plemeno>_<sit|lie>.png` z PixelLabu (10 generací); na kartě řádek „🐕 jméno, plemeno, trench dog of the House of …“ s obrázkem. Dev náhled `/?dogs=30`.

## 2026-11-22 Zima na mapě (NASAZENO)
- Pokyn uživatele: 1. týden (od 22. 11.) sněží a padá poprašek, 2. týden víc sněhu, 3. týden plná zima.
- `theme.winter` = `start` + `points` [den od začátku, pokrytí 0..1]: 0 → 0,15; 7 → 0,35; 14 → 0,6; 21 → 0,85 (mezi body plynule, datum dne = warStart + state.day; `web/src/winter.js`).
- Vzhled: `terrain.js` přebarví povrch země, pytle (jen horní hrana) a rekvizity sněhovými tóny (paleta 24–26), dno zákopů zůstává bláto, louže zamrznou; přehledová mapa taky. Šum je předpočítaný (+25 % času kreslení bloku).
- Srážky: v zimě místo deště sněží (vločky), bouře = vánice, jasno = bez sněžení (`winterFall`). Náhled: `?snow=0..1&wx=snow|blizzard`.
- Zatím jen vzhled, boj ani texty počasí se nemění (návrh do budoucna: mráz zhorší ztráty bez lůžek, zimní texty počasí).

## 2026-11-22 Život v zákopu: nové animace (NASAZENO)
- PixelLab (postup „oprava 3“, 1 generace/směr): `smoke`, `eat`, `warmhands`, `stamp`, `wave` pro puškaře Hegemonie (jih) i Concordu (sever), 10 generací.
- `web/src/life.js` `fidget`: každé 1,2–3 s až 3 viditelní vojáci (bez akce, raněný ne, ne u drátu) zahrají 2–3 opakování; v zimě hlavně zahřívání rukou a podupávání, jinak kouření a jídlo. Jen postavy, které animaci mají (puškaři).
- Atlas spritů rozšířen na 2048 px (výška 2152; při 1024 by měl 4260 a přes limit textury 4096 na části telefonů).

## 2026-11-22 Zásobovací linie (NASAZENO, jen vzhled)
- `web/src/convoy.js`: cesta (koleje) těsně za zálohami směrem k frontě (mimo těžké dělo uprostřed mezi liniemi i mimo nemocnice vzadu), po ní pořád jezdí kolona (asi 1 vozidlo na 700 px fronty, tam i zpět): nákladní auto strany (PixelLab `props/truck_heg|truck_con`) nebo povoz s koněm (`cart_horse`). Houpání, kouř z výfuku. Bez vlivu na boj. (Původně jen za zálohami a občas: uživatel auto neviděl.)

## 2026-11-22 Prostorové zvuky (NASAZENO, jen web)
- `web/src/sound.js` (syntéza Web Audio, žádné nahrávky): nové smyčky podle polohy a přiblížení (`place`: stereo podle polohy na obrazovce, oddálení = tišší a tlumenější):
  motor nákladního auta (`truck`), povoz – klapot kopyt ve čtyřtaktu a vrzání (`cart`), hlahol vojáků v zákopu jen při přiblížení (`murmur`, hlasitost podle počtu vojáků v záběru),
  výstřel těžkého děla s dlouhým duněním (`cannon`, `web/src/guns.js`). Smyčka, která se ve snímku neozve (vozidlo mimo záběr), ztichne (`tickLoops`). V zimě podkres = vítr místo deště.

## 2026-11-23 · Smysl každé role: silnější puškař a přeplnění rolí (NÁVRH, čeká na souhlas)
**Proč:** uživatel: „umírá málo hráčů a vyplatí se jen odstřelovač“. Měření (vlastní simulace, 6 běhů × 3 dny, stav 23. 11.): zabitých na 100 vojáků role za den: puškař ~3,5, kulometčík ~6,7, odstřelovač ~14 (4× víc než puškař). Padlí ~53 H : 46 C denně.
**Návrh (varianta F):**
- Puškař: šance 0,25 → 0,45; zásahy 40 % lehce / 40 % těžce / 20 % kriticky (`roles.rifleman.severity` light 0,6, heavy 0,2).
- Těžký zásah zabije na místě 0,7 → 0,4 (`roles.killHeavy`): víc lidí přežije těžce raněných, rozhodují nosítka, lůžka a medici.
- Přeplnění rolí (`roles.<role>.ideal`, engine hotový, bez hodnot v theme nic nedělá): nad ideálním podílem ve straně střílí každý další méně, účinnost = ideal / podíl. Odstřelovač 10 %, kulometčík 14 % (+ šance 0,38 → 0,45).
**Výsledek simulace F:** zabitých na 100 vojáků role za den: puškař ~7,5, kulometčík ~6, odstřelovač ~7,5–9,7 (role vyrovnané). Padlí ~78 H : 59 C denně (H má málo puškařů a nad ideálem odstřelovače 14 % i kulometčíky 14 %, proto víc ztrát; vyrovná se volbou nováčků a převelením).
Nástroj: scratchpad `rolesim.mjs` (zabití podle role střelce); oficiálně `node tools/sim-edition.mjs --set …`.

## 2026-11-23 · Medaile: plná sada 24 kusů, denní a událostní vyznamenání (NÁVRH, čeká na souhlas)
**Proč:** přání patronů (Caleb: medaile dne v novinách a na IG) + uživatel: odměňovat i nejlepšího z wiring party, raidu apod. Detail, lore, texty a pravidla: `docs/MEDALS.md`, grafika `docs/mockups/medals/`.
**Návrh:** 12 druhů × 2 strany (Hegemonie železo/stříbro „Iron Register“, Concord bronz/mosaz z nábojnic). **Jednou týdně** (uživatel 23. 11.: denně je to moc) v nedělních novinách „Sunday parade“: za stranu nejvíc zásahů, nejlepší střelec, nejlepší medik, nejlepší z wiring party, z raidů, ze souboje děl, pilot (týdenní součty). Hned jen hrdina kóty a vánoční příměří. Automaticky a tiše (karta + deník): přežité těžké zranění, 7/14/30 dní, zima.

## 2026-11-23 · Sběratelské kartičky z wiring party a raidu (NÁVRH, čeká na souhlas)
**Proč:** uživatel: malá šance najít při výpravách sběratelský předmět, který se dědí z vojáka na vojáka (pin-up kartičky ve stylu malby na letadlech).
**Návrh (aktualizace 23. 11. večer, uživatel: 1,5 % je málo):** nález **8 %** wiring party / **10 %** raid / **10 %** pilot za den letu (na 10.–12. akci má ~60 % dobrovolníků aspoň jednu), jen kdo se vrátí živý, bez stropu (26 kartiček za noc na ~2 000 hráčů není moc; strop by s růstem hry šanci tiše snižoval); vzácnost 70/25/5 %; dědí nástupce jako medaile. Zobrazení: karta vojáka (KEEPSAKES), noviny, deník, album rodu. Dokončit 24. 11. Detail a grafika `docs/CARDS.md`, `docs/mockups/cards/`.

## 2026-11-23 · Úkryty na frontě + oblast světa v účtu (NÁVRH, dev náhled `?shelters=1`)
**Proč:** uživatel: místo přeskupování podle zemí ukázat původ hráčů v úkrytech, kde spí. Země omezit na velké celky.
**Návrh:** `web/src/shelters.js`: kryt (přední linie), plechový oblouk (podpůrná), stan (zálohy), ~1 úkryt na 28 vojáků, mimo obvaziště; vchod odvrácený od nepřítele (Concord vidíme vchody, Hegemonii zezadu).
Klik = panel se jménem úkrytu, počtem, 7 oblastmi světa (praporky) a jmény. Oblast si hráč vybere v účtu (`profiles/{uid}.region`), smyčka přenese k vojákovi. Snímky `docs/mockups/shelters/`.

## 2026-11-24: Sběratelské kartičky a medaile podporovatelů (NASAZENO)
- Kartičky „Sweetheart cards“ (`docs/CARDS.md`, `engine/cards.js`, `theme.cards`): kdo se vrátí z wiring party (8 %), nočního raidu (10 %) nebo letu pilota (10 %, nejvýš 1) živý a ne těžce raněný, najde kartičku. Bez stropu. Vzácnost 70 / 25 / 5 %. Dědí se v rodu. Noviny jen číslem („N sweetheart cards were picked up in the mud.“), deník jednou větou.
- Medaile podporovatelů (pixelové, `docs/MEDALS.md`): na kartě vojáka a v rodu jen nejvyšší úroveň. Bojové medaile zatím NE (uživatel je chce později jako novinku).

## 2026-11-24 · Role podle uživatele: puškař střílí víckrát, podpůrné role mají smysl, úkoly podle rolí (NÁVRH G/G3, čeká na souhlas)
**Zadání uživatele:** puškař silnější / víc výstřelů (víc nábojů, střílí celý den), odstřelovač si hledá cíl; ŽÁDNÝ postih za přeplnění (hráči si role volí sami); poručík, kuchař, kaplan a spojař lepší; péče dražší (medici ať stíhají méně); wiring nebezpečný (výhoda ženisté), raid velmi nebezpečný (výhoda puškaři); později průzkum pro odstřelovače.
**Engine (hotovo, bez hodnot v theme nic nemění):** `roles.<role>.shots`, `roles.cook.relief` + `cook.always`, `roles.chaplain.heavy`, `roles.signaller.counterFire`, `wiring.roles.<role>.{risk,repair}`, `raid.roles.<role>.{win,hurt}`.
**Návrh G:** puškař 3 výstřely; těžký zásah zabije na místě 0,4 (dřív 0,7); poručík lead 0,35 / covers 20; kuchař relief 0,5 (lehce raněný u kuchaře potřebuje o polovinu méně práce mediků), pomáhá i ošetřovaným, covers 8; péče light 1,5 / heavy 3 / crit 4; kaplan faith 0,35, i těžce raněným, covers 6; spojař counterFire 0,25 (střelci nepřítele u spojařů trefí méně); drát: ženista riziko ×0,5, oprava ×1,5; raid: hurt 0,4, raiderKill 0,75 / 0,5, puškař win ×1,3, hurt ×0,6. **G3** = G + kulometčík 2 výstřely.
**Simulace (stav 24. 11. ráno, 8 běhů × 3 dny, padlí H : C za den):** dnes 53 : 48 · G 77 : 59 · G3 89 : 70 · G2 (puškař 2 výstřely) 60 : 51.
Zabití na 100 vojáků role za den (puškař / kulomet / odstřelovač): dnes 3,5 / 6,5 / 13 · G 6,5 / 4,5 / 9,5 · G3 6,5 / 8,5 / 10.
Samí odstřelovači (H, G3): vlastní padlí 110 místo 89, nepřítel 67 místo 70 → nevyplatí se, i bez postihu. Samí puškaři: 114 a 55. Bez podpůrných rolí (G): H 99 místo 77. Bez mediků (G): +14 / +13 padlých denně.
Drát (G): zasažen ženista 14 %, ostatní 25–39 %. Raid (G): umírá 16–26 % raiderů, puškař zabije 43 na 100 raiderů (ostatní 24–33).
**Průzkum (NÁVRH, nepostaveno):** výzva SCOUT; v noci jdou dobrovolníci do země nikoho; úspěch označí kulomety a poručíky nepřítele v úseku → příští den vlastní palba v úseku +X % a odstřelovač vždy míří na označené cíle; riziko střední, odstřelovač ×0,5 rizika a lepší výsledek.

## 2026-11-24 · G3 nasazeno (NASAZENO, první vydání 24. 11. 13:00 UTC)
Uživatel: „udělej G3, péče jako dnes“ + puškař víc smrtelný („40 lehce / 30 těžce / 20 kriticky“, nastaveno 40/40/20 = `rifleman.severity` light 0,6, heavy 0,2). **(Přepsáno 27. 11. na 55/33/12, viz níž.)**
Hodnoty: puškař 3 výstřely, kulomet 2 (potlačení dál), `killHeavy` 0,4, poručík 0,35 / 20, kuchař relief 0,5 + always + covers 8, kaplan 0,35 + heavy + covers 6, spojař counterFire 0,25, drát ženista riziko ×0,5 / oprava ×1,5, raid hurt 0,4, raiderKill 0,75 / 0,5, puškař win ×1,3 hurt ×0,6. Péče beze změny (1 / 2 / 3). Bez postihu za přeplnění.
Simulace (8 × 3 dny): padlí H 110 : C 84 za den (dřív 53 : 48), raněných ~250 : 228, pokrytí mediky 44 % / 63 %, bez péče umírá 36 : 19. Zabití na 100 vojáků role za den: puškař ~10,5, kulomet ~8, odstřelovač ~9,5. Samí odstřelovači: vlastní padlí 139 (místo 110), nepřítel 64 (místo 84) → nevyplatí se. Samí puškaři: 143 a 82.
Náhled vydání 24. 11. (`preview-tick`): H 94 padlých / 254 zasažených, C 70 / 242, medici 55 % / 75 %.
Ladění: šance a výstřely v `battle.roles`, jedno číslo; zpět na dřívější stav = smazat `rifleman.shots`, `machinegunner.shots`, vrátit `rifleman.severity` 0,3/0,12 a `killHeavy` 0,7.

## 2026-11-24 večer: dopis z domova (NASAZENO)
- Věty o dopisu: 36 různých (`theme.letters.lines`), střídají se po dnech (`(order + day) % n`). Dřív 3 věty a výběr jen podle pořadí narukování → denní odesílatel měl každý den stejnou větu (edheadl; jeho zápisy dny 12–16 přepsány příkazem fixEntry na pokyn uživatele).
- Kartička v dopise: 0,5 % na dopis, max. 1 z dopisů na vojáka (`docs/CARDS.md`).

## 2026-11-25: hlasování HOSPITAL / TANK (NÁVRH, vyjde s Day reelem Day 16)
Uživatel: „hodně raněných, dává smysl hlasování, které přidá nemocnici, ale ať je tam něco, co jim ztíží rozhodování: tank by určitě chtěli“. Každá strana volí sama, účinek od příští bitvy, 4 dny.
- **HOSPITAL:** trvale +1 nemocniční kryt (`build: dugout`: 4 lůžka, 4 nosítka), na 4 dny +20 nosítek, +80 práce mediků, úmrtnost kriticky raněných ×0,7 (`marketing/reels/front16.vote.draft.json`).
- **TANK:** na 4 dny palba všech vlastních střelců ×1,35, ale tank přitahuje palbu: zásahy na vlastní vojáky ×1,1 (`fire`, `exposed`). Hegemonie dostane **Behemoth** (těžký kosočtverečný, ocelově šedý s rezavým pruhem), Concord **Tortoise** (malý s věží, olivový se žlutou hvězdou); sprity `web/public/assets/props/tank_{heg,con}_{front,back,side}.png` z archu `art/cine/tank_sheet_a.png` (PixelLab 9 gen.).
- Na mapě zatím tank není (k doplnění, pokud TANK vyhraje). Čísla jsou odhad, neověřené simulací.

## 2026-11-26: TANK jako jednotka na mapě (NASAZENO jako výchozí varianta, čeká na potvrzení uživatele)
**Proč:** plošný TANK z hlasování (palba ×1,35, zásahy na vlastní ×1,1) byl příliš silný a skoro zadarmo. Simulace (20 běhů × 3 dny, stav 25. 11.): vlastní padlí +4 za den, nepřátelé padlí **+44** (z 88 na 131). HOSPITAL ušetří ~12 vlastních životů za den. Nemocnice by byla zbytečná.
**Nově (`theme.tank`):** tank je jeden na stranu, stojí v nejhustším úseku vlastní první linie (okno ±`r` px, engine `battle.js`, poloha `tankX` v rozkazu) a platí jen tam:
- vlastní střelci v okruhu `r` = 1 200 px (~15–17 % první linie, ~85 střelců): palba ×2,2;
- nepřítel zasahuje vlastní vojáky v okruhu ×1,8 (tank přitahuje palbu);
- jinde na frontě beze změny; 4 dny od příští bitvy.
**Simulace (20 běhů × 3 dny, za den):** základ H 93,8 : C 88,3 padlých; HOSPITAL H 81,7 (−12); TANK Hegemonie: vlastní +5, nepřátelé **+15** (raněných nepřátel +29); TANK Concord: vlastní +2, nepřátelé +16. Tank bere ~15 nepřátel za cenu 2–5 vlastních, nemocnice šetří ~12 vlastních: obě volby srovnatelně cenné.
**Vypnutí/ladění:** smazat `theme.tank` (pak platí starý plošný rozkaz) nebo změnit `r`/`fire`/`exposed`. Test: `engine/engine.test.js` „tank z hlasování“.
**Na mapě (`web/src/tank-fx.js`):** Behemoth (Hegemonie, čelní pohled) a Tortoise (Concord, zadní pohled) jezdí v cyklu ~27 s: u zákopu → VPŘED do země nikoho → pálí → COUVÁ (nikdy se neotáčí) → pálí → couvá k zákopu → pálí → dokola. Zášleh hlavně, zpětný ráz, kouř, kulometné dávky, dopady granátů v zákopu nepřítele, zvuk děla a motoru, prach a výfuk. Dev náhled `/?orders=0:TANK` (strana:heslo).
**Možné rozšíření (NÁVRH, nepostaveno):** tank se opotřebuje (4 dny = ~25 % denně), vlastní ženisté v okruhu ho opravují, nepřátelské těžké dělo (Grey Mill) ho může vyřadit (vrak na mapě); dává smysl ženistům a dělu.


## 2026-11-26: Polní nemocnice (10 lůžek) místo zemnic (NASAZENO, pokyn uživatele)
- Výsledek hlasování HOSPITAL (`build: dugout`) teď staví **Field hospital** (`theme.battle.buildings.hospital`): 10 lůžek, +8 nosítek, péče 1,6, riziko kritického 0,35; **přidá se** k obvazišti a zemnicím (lůžka a nosítka se sčítají, péče = nejlepší, riziko = nejnižší), max 1. Strana s 2 zemnicemi má tedy 28 lůžek místo 8 (26. 11.: velká nemocnice zvětšena z 10 na 20 lůžek). (Původní verze „nahradí zemnice“ zrušena na pokyn uživatele.)
- Mapování je v enginu (`upgradeBuild` v `engine/roster.js`), takže běžící hlasování se nemění. Smazáním klíče `buildings.hospital` v tématu se vrátí zemnice.
- Mapa: velká stavba vedle zemnic 312×104 px (`web/src/hospital.js`, `dugoutArt` s `beds >= 10`), 6 lůžek nahoře + 2 + 2 kolem vchodu, operační stůl, kamínka, police, střecha s křížem a plachtou barvy strany. Dev náhled `/?hospital=big`.
- Test: „polní nemocnice (10 lůžek) nahradí zemnice…“.
- **Pořadí (pokyn uživatele 26. 11.):** polní nemocnice se po výhře hlasování postaví (stojí hned po novinách, `state.pendingBuilds`, zpráva „…first patients go in tomorrow“), ale její účinek se do dnešního vyhodnocení nepočítá. Dnešní den (zranění, smrti, nemoci) se vyhodnotí ještě se starým obvazištěm a zemnicemi, stavba se dokončí až po dnešním boji (`dailyTick` po `battleTick`), lůžka platí od zítřejšího dne. Mapa ji ukáže hned po novinách.

## 2026-11-26: Grey Mill dělo stažené (NASAZENO, pokyn uživatele)
- Uživatel: dělo (odměna) bylo nespravedlivé, dnes střílí naposledy. Příkaz `endGun` (`data/commands.json`, `poll-comments.mjs`) nastaví `gun.until = state.day + 1`; dnešní tah ještě vystřelí, po něm se dělo odstraní (`dailyTick`, zpráva „The gun is withdrawn“ do příštích novin). Nové odměny typu `gun` časově omezit: návrh 10 dní (čeká na rozhodnutí).
- **Lůžka po dostavění (26. 11., uživatel: „lidé leží na zemi, v nemocnici volná lůžka“):** nemocnice se dostavěla po dnešním boji, ale ranění zůstali na nosítkách, protože obsazování lůžek běží jen v tahu. `fillBeds` (`engine/battle.js`) po dostavění přesune kritické a těžce raněné z nosítek na nová lůžka (jen místo, účinek péče od dalšího tahu); jednorázově příkaz `fillBeds`.

## 2026-11-26: Těžce ranění se řeší za 1 den, kritičtí za 2 (NASAZENO od tahu 27. 11., pokyn uživatele)
- Důvod: dva dny ležení jsou pro hráče nuda; těžce raněný se rozhodne hned při dalším tahu: **zahojí se** (`resolveHeal 0,3 + resolveCare 0,6 × péče`), **zhorší se na kritického** (40 % neúspěchů, `resolveWorsen`) nebo **zemře** (zbytek). Kritičtí zůstávají 2 dny (stabilizace, operace na lůžku).
- Lůžko: těžce raněný na lůžku odchází po 1 dni, kritický po 2 (`care.bedDays`). Medik pro lůžko dál 0 práce (léčí nemocnice: operace a lékaři v `hospital()`; viz `care.need` = 0 na lůžku).
- Simulace (4 dny, dnešní stav, 28 lůžek na stranu, 6 běhů): dříve padlí H/C 377 / 291, po 4. dni mimo lůžko (těžce+krit.) 106 / 105; nově 331 / 280, mimo lůžko 57 / 52, kritických 5 / 3 místo 7 / 4. Raní se řeší rychleji, padlých je o něco méně (každý těžký hází jednou, ne dvakrát).
- Zpět: `care.heavy.maxDays` 2, smazat `resolveWorsen`, `care.bedDays`.
- Polní nemocnice zvětšena na **20 lůžek** (grafika 360×184 px, 2 řady po 7 + 3 + 3 u vchodu); text v novinách 18. opraven příkazem `amendChronicle`.
- **Úprava (26. 11., uživatel: „medici a kaplani musí mít roli“):** podíl neúspěšných zkoušek, který se jen zhorší (místo smrti), závisí na péči: `resolveWorsen 0,2 + resolveWorsenCare 0,6 × péče mediků` (+ 0,5 × víra kaplana). Dobrá péče mění smrt na zhoršení, špatná naopak. Simulace (4 dny, 28 lůžek): padlí H/C 310 / 261, mimo lůžko 71 / 54, kritických 12 / 7 (před úpravou 331 / 280, 57 / 52, 5 / 3). Rozkaz DOCTOR (`healOf`) se v rozhodnutí zatím nepočítá.
- **Kuchař:** pomáhá jen lehce raněným (`roles.cook`): zrychluje jejich hojení (lehký se bez péče zahojí jen s `baseHeal` 0,4 za den a jinak hrozí zhoršení na těžkého); těžce raněných se netýká.
- **26. 11. (uživatel): polní nemocnice 30 lůžek** (`buildings.hospital.beds = 30`; strana se 2 zemnicemi má 38). Grafika zaplněná (2 řady po 7, střed 2 × 3 + 2 × 2 kolem operačního stolu, 3 + 3 u vchodu). **Nosítka s polomrtvými stojí ZA nemocnicí** (na protější straně než vchod, další řady dál dozadu), ne před vchodem. Text v novinách 18. opraven na „30 beds“, nová lůžka obsazuje příkaz `fillBeds`.

## 2026-11-26: Zápisy do deníků – méně opakování, křestní jména, nové scény (NASAZENO, pokyn uživatele)
- **Rozbor (23 457 zápisů, 77 937 vět):** 18 050 unikátních vět, ale pět vět o dopisu se opakovalo 480–580× (dopisů bylo jen 3 + 13 šablon), „Shot by …“ 1 700–1 900×, a celé jméno vojáka stálo v každém zápisu (23 215×, u 4 617 zápisů 2× a víc).
- **Jména:** `addEntry` (`engine/soldier.js`) ve vlastním deníku po prvním zápisu nahradí celé jméno křestním (zápis při narukování a jména jiných lidí, např. střelce, zůstávají celá). Zbývá ~10 % zápisů s celým jménem (první zápisy, ručně vložené texty).
- **Duplicity:** druhé „Shot by X (@handle).“ ve stejném denním zápisu se nepřidá.
- **Dopisy:** 81 vět místo 36 (`theme.letters.lines`), výběr podle `rngFor(id, 'letter', den)`, ne podle pořadí (dřív sousedé četli totéž).
- **Nové šablony (173)** v `themes/front-ww1/story.json`: boj (`bulletLight/Heavy/Crit`, `hitLight/Heavy/Crit`, `shellLight/Heavy/Crit`, `killedShot/Shell`), zranění (`wounded`, `worsened`, `stabilized`), nemocnice (`admitted`, `stretcher`, `wardBed/Light/Stretcher/Trench/Missing`, `patched`, `patchedStretcher`, `recovered`, `diedInBed`, `diedNoBed`). Staré se nemažou, systém `pickVaried` upřednostní ty, které voják ještě neměl.
- **Další dávka textů (26. 11. odpoledne, uživatel: „hodně nových, ale musí dávat smysl“):** +189 denních zápisů (`daily`): 12 na každou roli (puškař, medik, kuchař, spojař, ženista, kurýr, odstřelovač, kulometčík, poručík, kaplan), 30 obecných, 15 pro první linii, 12 pro podporu, 12 pro zálohu; +8 delších příběhových linek (`arcs`: boty, kotě, mapa vesnice, kvásek, květiny na pytlích, hodinky, hvězdy, hra o poštu), +20 příběhů dvojic (`comrade`), +9 setkání s nepřítelem (`enemy`), +6 povýšení. Celkem v dnešní sérii ~410 nových šablon. Texty jsou jednoduchou angličtinou, bez slov o počasí v obecných šablonách.

## 2026-11-27 · Méně zásahů, víc lehkých (NASAZENO, balance 14, první vydání 28. 11. 13:00 UTC)
- **Proč (uživatel 27. 11.):** 18,5 % armády bylo raněných (441 z 2 383), z toho ~250 těžce nebo kriticky, nosítka plná; 60 % zásahů těžkých a kritických proti ~35 % ve skutečné válce; zasaženo bylo ~20 % armády denně.
- **Změna:** puškař `fire` 0,25 → 0,18 (zásahy puškařů −28 %, celkem ~−13 %); závažnost puškaře 55 % lehce / 33 % těžce / 12 % kriticky (dřív 40/40/20); `roles.killHeavy` 0,4 → 0,55 (padlých nesmí být míň).
- **Simulace (20 běhů × 3 dny na stavu 27. 11.):** dnes padlí H 230 / C 208, zasažení H 770 / C 721. Nově odhad ~230 padlých a ~600–650 zasažených, víc lehkých, míň těžkých na nosítkách.
- **Skutečná válka (odhad):** zranění ~65 % lehce / 27 % těžce / 8 % kriticky; raněných na 1 padlého ~2:1 (u nás 3,4:1).
- **Ověřit po novinách 28. 11.:** počet na nosítkách, padlí (nemají klesnout pod ~60 za stranu a den), poměr lehkých.

## 2026-11-27 · Kontrola nových textů (NASAZENO)
- Projito všech 474 textů z 26. 11.: opraveno 14 vět se špatným zájmenem (osoba, o které věta mluví, není voják; např. „showed {him}“ u nováčka, „{his} chest“ u pacienta, „{bs} would swap“), 4 věty o několika dnech na nosítkách (těžce raněný se teď rozhodne za den) a 1 nelogická věta v dopisech. Text t007 (šperk „shapes… posts“) smazán na pokyn uživatele (hodnocení ✗).

## 2026-11-28 · STORM PLATOON (Stormtroopers): elitní četa za 3 noční raidy (NÁVRH, čeká na souhlas)
- **Podnět:** hráč napsal, že by chtěl z ženistů sestavit malou experimentální četu: výcvik v granátech a bajonetech, šokové útoky a raidy (28. 11.). Uživatel: líbí se, **četu nedostane jen tak někdo**, získá ji **konkrétní voják po 3 nočních raidech**, ne přihláškou; vizuálně nášivka čety pro obě strany; zpráva pro Patreon (sneak peek).
- **Pravidlo (návrh):** hra už počítá `s.raids` (engine/battle.js) a po 3 raidech dává medaili `raider`. Storm Platoon by byla **navazující čestná příslušnost** téhož vojáka: titul „Stormtrooper“ + nášivka na jeho kartě a v albu rodu; **osobní, na nástupce se nepřenáší** (nástupce si ji musí zasloužit sám, odznak „Stormtrooper of the House“ v albu rodu zůstává jako historie).
- **Účinek (návrh, mírný):** v dalších nočních raidech +10 % šance vyhrát souboj (granáty u ženisty, bajonet u puškaře), vyšší riziko na cestě zpět; zabití se počítají do závodu o kótu. Žádný vlastní sprite, jen nášivka (karta, album, noviny).
- **Nášivka:** pixelový štít 24×28, Hegemonie ocel + rez, Concord oliva + zlatá hvězda, uprostřed granát a zkřížené bajonety (`docs/mockups/storm_patch.png`, `storm_patch_hegemony.png`, `storm_patch_concord.png`). Historický vzor: jednotky Stoßtruppen z roku 1917 (granáty, bajonety, příkopové kyje), ve skutečnosti nosily i rukávové odznaky; naši nášivku jsme vymysleli bez kopírování skutečných odznaků.
- **Stav dat (28. 11.):** 240 vojáků má 1 raid, 29 má 2 (z toho 6 ženistů), nikdo ještě 3. První členové budou po příštím nočním raidu.
- **Sneak peek pro Patreon:** `marketing/promo/patreon/post_storm_1920x1080.jpg` (`marketing/make_patreon_storm.py`).

### 2026-11-29: Storm Platoon, nášivky vybrány (NÁVRH, v kódu nic)
Uživatel vybral motivy **Hegemonie C** (blesk) a **Concord D** (hvězda), oba v tvaru natočeného čtverce (diamant). Hotové: `docs/mockups/storm/hegemony_e.png`, `concord_e.png`, náhled `docs/mockups/storm_patches_final.png` (`tools/make-storm-patches.py`).

### 2026-11-29: Letadlo střílí (NASAZENO), žebříčky zabití a smrtí (NASAZENO)
- **Pilot střílí** (`theme.battle.roles.pilot`: fire 0,4, 3 výstřely denně, zásahy 40 % lehce / 25 % těžce / 35 % kriticky). Jen v letové dny (ne bouře a mlha) a od druhého dne po losu; dosud měl `fire: 0` a jen zvyšoval palbu puškařů o 12 % (`pilotFire`). Simulace: ~0,3 zásahu na letový den na pilota (puškař ~0,12). Texty `shotHit_pilot`.
- Zabití se čtou zpětně z příčin smrti (`cause.by`), takže HOUSE KILLS platí od začátku války (1 382 zastřelených k 29. 11.). Do 29. 11. byly zabití jen součtem `s.kills` žijících (970). Role bez zabití: jen pilot (do dneška).

## 2026-11-30: PLYNOVÝ ÚTOK – hlasování o masce (NÁVRH, kód hotový, spí do prvního postu s `gas: true`)
**Zadání (uživatel 30. 11.):** hlasování, aby si hráči dali masku; video ráno, aby měli hodně času; kdo masku nenapíše, může být otráven (těžce nebo kriticky raněn); po vydání videa je na frontě vidět plyn na obou stranách a výstraha, aby si hráči dali masku na IG.
**Pravidla (`engine/gas.js`, `theme.battle.gas`, `engine/battle.js` krok 0c):** post s `gas: true` otevře poplach (`state.gas.open`). Komentář s heslem **MASK** (i „MASKS“, „maaask“) = maska nasazena; voják musí existovat (nováček „CONCORD MASK“ narukuje rovnou s maskou); bot odpoví „MASK ON…“ (`ingest/poll-comments.mjs`). V příštím denním tahu (13:00 UTC) přejde přes `cover` 45 % úseků každé strany oblak: voják v oblaku **bez masky** se otráví s pravděpodobností `exposure` 0,5 (těžce 45 %, kriticky 35 %, lehce 20 %), **s maskou** jen `leak` 3 % (lehce, „netěsná maska“). Piloti ve vzduchu a ležící na lůžku v týlu plyn nezasáhne. Zápisy do deníku (`gasLight/gasHeavy/gasCrit/gasLeak/gasMasked`), zpráva „Gas!“ v novinách (`kind: gas`, počty po stranách).
**Čísla (simulace 30. 11., 2 467 vojáků, `battleTick` 3 dny):** bez plynu ~110 padlých/den. Při 5 % masek: ~500 otrávených (po stranách ~240–255), padlí v den útoku +100, raněných +250. Při 15 %: padlí +80, 40 %: padlí +28. Čím víc hráčů masku napíše, tím míň ztrát.
**Web:** `roster.gas.open` zapne zelenožlutý oblak přes mapu (`web/src/main.js`, dev náhled `/?gas=1`) a blikající výstrahu „GAS ALERT“ (`#gas-alert` v `web/index.html`).
**Video:** `web/src/reel-gas.js` + `marketing/reels/gas.script.json` (~25 s, dobový poplach: gong z nábojnice a hluboký roh (`gas_gong`, `gas_horn` v `marketing/reel_audio.py`), maska z PixelLabu `art/cine/gas_mask_portrait.png`). Publikace dopoledne (ať mají hráči čas), položka ve frontě s `gas: true`. Stav: video čeká na schválení.

## 2026-12-01: ZPRÁVA ZE SVĚTA K PLYNU (NASAZENO, pro noviny 1. 12. 13:00 UTC a 2. 12.)
`engine/world.js`: když běží plynový poplach (`state.gas.open`), zpráva ze světa je téma **gasWarning** (reportér Tomas Wray): obě strany dostaly stejné varování ve stejnou noc (přeběhlík u Concordu, zajatý ženista u Hegemonie), oba štáby mu uvěřily a **letadla obou stran shodila nad vlastními zákopy bedny s maskami** a varování; Hale: „Every man gets a mask“, von Brandt: „A man without a mask is a man I will have to bury“; seržanti počítají masky, hráči hlásí masku komentářem MASK. Po vyhodnocení útoku (zpráva „Gas!“) je téma **gasAfter** (reakce Hegemonie / Concordu / Wraye). Historicky: varování přeběhlíka před Ypres 1915 existovalo, ale nebylo bráno vážně; letecké shazování zásob je z konce války. Pouze texty (`themes/front-ww1/story.json` → `world.topics.gasWarning/gasAfter`).

## 2026-12-03 · Třetí mocnost z jihu (Kharsun): vrak v zemi nikoho · NÁVRH (čeká na souhlas)
Podrobně `docs/THIRD_POWER.md`. Letadlo třetí mocnosti spadne do země nikoho, dvě noci závodu hlídek (`PATROL`, vzor raid), zvláštní noviny jen pro vítěznou stranu, druhá strana „nevíme nic“; vítěz získá spojence a později pouštní frontu s převelením, poražený protinabídku ze Zahranu. V kódu nic.

### 2026-12-03: vrak Kharsunu NASAZEN jako jednorázová událost (zkrácená verze, pokyn uživatele)
Bez závodu o vrak: v novinách 3. 12. 13:00 UTC je celá zpráva pro všechny (5 článků, `engine/third.js`, `theme.third.at`), na mapě kouřící vrak v zemi nikoho (`web/src/wreck.js`, `roster.third`). Dohoda: Kharsun se připojí k Hegemonii, Zahran ke Concordu; maršál přijme později, Concord začne jednat se Zahranem (další zprávy). Zvláštní noviny jen pro vítěze a závod PATROL zůstávají v návrhu (`docs/THIRD_POWER.md`).

## 2026-12-04: Rozmanitost zápisů (uživatel: „aby měl každý pocit unikátních zápisů“) — NASAZENO
- Měření na živém stavu (Day 20–25): uvnitř jednoho vojáka se opakuje jen ~0,5 % vět (dopisy mají 81 vět), ale **mezi vojáky** se nejvíc opakovaly šablony nástupce (`heir` 13× ~100 použití) a smrt plynem (`killedGas` 5×, ~110 použití), které jsou jednorázové a vidí je každý voják.
- Přidáno: `heir` 13 → 45, `killedGas` 5 → 19, `gasLight`/`gasHeavy`/`gasMasked` 5 → 13. Oprava: v dopisech se `{He}` (velké) nenahradilo (`engine/roster.js`).
- Zbývá (záměrně beze změny): „Shot by … (@handle)“ a „X was badly wounded/grazed“ jsou faktické řádky. Další kandidáti na rozšíření podle měření: rozmanitost vět o zranění a o zásahu (`shotHit`), pokud uživatel dál vidí opakování.

## 2026-12-04 · Přihláška tlačítkem na kartě (NASAZENO)
- **Proč:** Instagram některým hráčům skrývá komentáře (jesus.gr9, peter_moodster__moodie), takže RAID/WIRE/MASK nezabere. Hráč nemá chyba, hra komentář nevidí.
- **Jak:** `roster.signups` = otevřené výzvy `{ RAID|WIRE|MASK: den otevření }` (`engine/roster.js`). Na kartě vlastního (převzatého) vojáka se pro každou otevřenou výzvu ukáže tlačítko; klik zapíše do `profiles/{uid}.signup = "RAID:26"` (pravidla `firestore.rules`, regex `^(RAID|WIRE|MASK):[0-9]{1,5}$`). Smyčka (`ingest/poll-comments.mjs`, synchronizace profilů) přijme jen shodu s právě otevřenou výzvou téhož dne a zavolá `joinRaid/joinWiring/joinGas` (stejná pravidla jako komentář: raněný na raid nejde, těžce raněný na drát nejde). Odpověď se nepíše (není komentář), web ukáže „You're on the list“.
- Komentáře fungují dál; tlačítko je záloha pro skryté komentáře.

## 2026-12-04 · Medaile za čas na frontě days14 / days30 / days60 (NASAZENO)
- Uživatel: hráči nechápou, že hodiny u odznaku rodu jsou medaile; má být jako ostatní medaile. Teď je to **osobní medaile** v `s.medals` (`awardServiceMedals`, `engine/house.js`): kdo je na frontě 14 / 30 / 60 dní v kuse (od narukování nynějšího vojáka, `state.day − enlisted + 1`), dostane `days14` / `days30` / `days60`. Nástupce nedědí (začíná od 1. dne). Odznak rodu (album) zůstává beze změny.
- Na kartě řádek „⏳ Two Weeks in the Mud: survived 14 days at the front in a row“ (jen nejvyšší), v albu rodu mezi medailemi. Do žebříčku vyznamenání (`decorated`, `houseHonours`) se nepočítá. Pixelová grafika medaile zatím není (jen ikona ⏳).
- **Pořadí a okrajové případy (4. 12.):** v `dailyTick` je pořadí `state.day++` → boj a smrti → nástupci (`heir`) → `awardHouseBadges` → `awardServiceMedals`. Medaile se tedy počítá až po vyhodnocení smrtí téhož tahu: 14. den = `state.day − enlisted + 1 ≥ 14` (den narukování je 1. den, stejně jako v žebříčku „longest“); kdo v tom tahu padl, má už nástupce od 1. dne (nebo status padlý) a medaili nedostane; žádné „13 dní a pak umřel“ se nepočítá jako 14. Test v `engine/engine.test.js`.

## 2026-12-04 · Zabití dřívějších generací (NASAZENO jednorázovým příkazem `backfillKills`)
- Karta generace v House ukazuje zabití (`kills`). Životy padlé před zavedením počítání (29. 11.) pole neměly (1 729 ze 3 093).
- Příkaz `backfillKills` je dopočítá z příčin smrti ostatních vojáků (`cause.by` + den smrti): zabití se přiřadí generaci zabijáka, která v ten den žila. Existující hodnoty se nemění. Při kontrole na záznamech, které pole mají, vyšlo shodně 95 % (1 302 z 1 364), takže jde o dobrý odhad, ne o přesné číslo.

## 2026-12-05 · Pauza mezi závody · NASAZENO
- **Proč:** uživatel nechce, aby se po výhře hned otevřel další závod („ať to není pořád dokola“).
- **Jak:** po výhře `state.race.startAt` = den výbuchu miny (`mine.at`), u jiných odměn `day + theme.race.pauseDays` (výchozí 2). Do té doby `raceStatus.paused`, žádné počítání ani výhra; pak se počítadlo vynuluje a závod běží. Web ukazuje „the front rests“.
- **5. 12. (uživatel): žádný náhled dalšího závodu.** Web po výhře nic nezobrazuje (ani v horním panelu, ani ve Válečné místnosti), zpráva v novinách o dalším závodu odpadla. Kóta `orchard` má `hold: true`: závod neběží, dokud se nevymyslí a flag se nesmaže. Do té doby se po Bone Quarry nic neotevře.

## 2026-12-05 · Zkušenosti: 8 úrovní a proužky na mapě · NASAZENO
- Úrovně: Recruit 0 · Private 20 (×1,04) · Seasoned 50 (×1,10) · Veteran 110 (×1,18) · Hardened 200 (×1,28) · Elite 350 (×1,40) · Legend 600 (×1,50) · Marshal's Own 1000 (×1,60). Průměrný bonus fronty zůstává ~×1,04 (dřív ×1,057). XP patří vojákovi, ne rodu (nástupce začíná od 0).
- **Na mapě se zkušenosti NEZOBRAZUJÍ** (uživatel 5. 12.), jen na kartě vojáka a v deníku (řádek „Experience“). Proužky na rukávu byly zkoušené a vyřazené.

## 2026-12-05 · DIG: ženisti obou stran kopou a brání minu · NASAZENO (engine, komentáře, post s `dig: true`)
- **Zadání uživatele:** kopáči obou stran můžou dát DIG, Hegemonie musí mít velkou výhodu, Concord malou šanci minu zastavit; výbuch při 50 přihlášených klidně přes 40 mužů; mina vybuchne za 2 dny (bez odkladu). Bez Firestore (komentáře pod videem, jako RAID).
- **Jak:** post s `dig: true` (`ingest/publish.mjs` → `openDig`) otevře přihlášky u právě kopané miny. Komentář DIG od ženisty: strana, která minu vyhrála = kopač navíc, druhá strana = zpětný tunel / odposlech. Jiné role bot odmítne („only sappers dig“).
- **Výbuch:** okno = 16 + 2 × (6 základních + přihlášení navíc) vojáků, **bez stropu** (kráter na mapě roste s √(n/24), max ×2,4). Šance zavalení = 5 % + 0,1 % za každého zdravého nepřátelského ženistu + 2 % za každého DIG-ženistu soupeře − 0,4 % za každého DIG-ženistu vítěze, nejvýš 35 %, nejméně 0.
- Zdroj čísel: `theme.battle.mine.dig`. Test v `engine.test.js` (DIG). Video `reel-dig` zatím není (scénář čeká na schválení).

## 2026-12-05: noviny po dobytí kóty s minou (NASAZENO, pokyn uživatele)
- Zpráva o dobytí kóty s odměnou MINA **neříká nic o dalším závodu**, když je další kóta `hold` (Orchard); rubrika „The race for …“ se při pauze závodu nezobrazuje (`st.paused`).
- Zprávy o minách **nejmenují kopáče** (hlásí se komentářem DIG, počet určuje, jak velký bude výbuch). Zpráva „Picks under the … line“ se v den dobytí nevydává (shodovala se s hlavní zprávou); první den ji dostane až další vydání, výbuch je v novinách po zítřejších (`at = won + 2`).
- Pravidlo uživatele: texty novin vždy ověřit proti skutečnému stavu hry (kdy mina opravdu vybuchne, co se opravdu dá hlásit) a proti dřívějším pokynům, než vyjdou.

## 2026-12-05: značka dolu na mapě a deník raidera (NASAZENO, pokyn uživatele)
- Směrovka u okraje obrazovky a odznak na oddálené mapě ukazují **na důl (krumpáč, „MINE“)** místo nemocnic (`hospital-nav.js`, `kind: 'mine'`, jen dokud se kope). Nemocnice značku nemají.
- Raider, který v zákopu nikoho nezasáhl a pak byl raněn nebo padl, dostane do deníku i zápis o tom, co se stalo uvnitř (`nightRaidInside`, 5 šablon). Dřív deník řekl jen „šel dovnitř a ven, pak ho zasáhli“ (hlášení hráče).

## 2026-12-05: další závody nebudou o nových vojácích (ROZHODNUTÍ uživatele, návrh čeká)
- Dosavadní závody o kóty (300 nových vojáků, u Blackwater Canal 100 zabití) **končí**. Další závody půjdou jiným směrem; nový návrh je na uživateli (Orchard zůstává `hold`, nic se nezobrazuje).
- Veřejně lze říct jen, že se směr mění; žádné podrobnosti ani termín slíbit nelze (zatím nic nevymyšleno).

## 2026-12-06: zasloužené přezdívky a přehřátí kulometu (NASAZENO, pokyn uživatele)
- **Přezdívka za čin (vzácná):** jen voják, který žádnou nemá (náhodná z narukování zůstává). Nejvýš `battle.nick.perDay` = 2 za den v celé hře. Šance podle činu (`battle.nick.chance`): odstřelovač zabil na místě (0,15), kulometčík kritický zásah (0,04), raider 2 zabití za noc (0,25), medik ošetřil 25. raněného (0,5). Přezdívka se vybere z `battle.nick.pools[kind]`, jméno `s.name` se přepočítá (starší zápisy zůstávají se starým jménem). Nástupce ji nezdědí.
- **Zápis do deníku** (`nickEarned_<kind>`, typ události `nick`); noviny ho berou do „From the service records“ (`PRIORITY.nick = 7`, vysoká).
- **Přehřátí kulometu** (`overheat_machinegunner`, 5 vět, `battle.nick.overheat` = 0,1 na zásah kulometčíka): jen příběh, boj se nemění.
- Důvod: hráči na Discordu (`#ideas`), „přezdívky za skutky“ (👆3), „kulomety se občas přehřejí“.

## 2026-12-06: Mina Bone Quarry kope 2 dny (oprava posunu o den)
**NASAZENO.** Kód vybuchl už v novinách 6. 12. (`m.at = 28`), ale vydané noviny 5. 12. i reel DIG slibují „dva dny kopání, výbuch v novinách po zítřejších“ (7. 12.) a uživatel to tak čekal. Oprava: `battle.mine.digDays` 1 → 2 (nové miny: výhra, den kopání, další den kopání, pak výbuch) a jednorázový příkaz `mineAt {mine, at}` (`data/commands.json`) posunul existující minu `quarry` na den 29. Dnešní noviny (6. 12.) tedy ohlásí kopání, výbuch a případné zavalení přijde 7. 12.

## 2026-12-06: Zprávy ze světa k mině (NASAZENO)
Témata `mineDigging` (dnes: maršál podpoří kopání, president věří svým posluchačům, Wray neutrálně), `mineBlown` (výbuch) a `mineCollapsed` (zavalení: maršál hledá zrádce, president děkuje posluchačům) v `story.world.topics`, tři díly jako u `kharsun` (`multi`). Spouští je zpráva `kind: 'mine'` s polem `mine` (`engine/world.js`), mají přednost před ostatními tématy.

## 2026-12-06: Tunel na mapě roste od výhry do výbuchu a živě (NASAZENO)
`web/src/mine.js`: délka tunelu = čas od novin s výhrou (`won + 1`) do novin s výbuchem (`at`), plynule po hodinách (0 % → 92 % vzdálenosti k nepřátelské linii), přepočet každou minutu i při otevřené hře. Dřív se počítalo od `won` a jen při načtení.

## 2026-12-07 Kruhový kráter miny a přesun přeživších (NASAZENO, uživatel: „dnes po rollu už musí být kráter a přesuny“)
- **Kráter je kruh** (`theme.battle.mine.crater`): střed = střed nejhustšího okna první linie, posunutý o 44 % cesty k záloze (aby pokryl všechny čtyři řady: přední, podpora, spoje, záloha), poloměr 420 px (24 m) + 3 px za kopáče vítěze (max 620). Zasahuje všechny řady, střílí stejně všichni.
- **Jádro** (≤ poloměr): zásah 95 %, z toho 80 % smrt na místě (`coreHit`, `coreKill`). **Prstenec** (do 1,6× poloměru): zásah 55 % (`ringHit`) běžnou závažností. Cíl uživatele ~60 mrtvých; nanečisto (stav 7. 12.): 80 zasažených, ~49–57 zabito na místě, Concord celkem ~110 padlých za den (zbytek běžný boj).
- **Přesun:** zničená místa v kráteru zanikají (nikdo tam nenarukuje, `placeSoldier`), přeživší se v `relocateFromCraters` (roster.js, volá `ingest/daily-tick.mjs` po denním tahu) přesunou na nejbližší volné místo mimo kráter na libovolné řadě (v praxi spoje a záloha; přední linie je kolem plná). Zápis do deníku „The mine tore up the ground under your place in the trench. The sergeant moved you to a new post.“ Sektor se v textech nemění.
- **Web:** kráter se kreslí ve středu a s poloměrem ze serveru (`blown.crater`), terén a stanoviště uvnitř zanikají (`web/src/mine.js`).
- **Návrh (NENÍ postaveno):** změna místa u kamaráda: karta „Move next to a friend“, nejbližší volné místo vedle něj, stejná řada, jednou za 3 dny, XP a role zůstanou. Tlačítko „do přední linie“ (víc zabití i rizika) taky jen návrh.

### 2026-12-07 Deníkové zápisy obětí miny (NASAZENO)
Zasažení minou dostávají vlastní texty: `mineLight/mineHeavy/mineCrit` (raněný v zóně zásahu) a `killedMine` (zabit na místě; `wound.mine`) místo textů o granátu. Dnešní výbuch (Day 28) už proběhl se starými texty; staré zápisy se nepřepisují bez výslovného pokynu uživatele.

## 2026-12-07: Změna místa u kamaráda „Move next to a friend“ (NASAZENO, pokyn uživatele; nápad z Discordu #ideas)
- Karta vlastního vojáka (jen převzatý, živý): tlačítko **Move next to a friend**, hráč napíše IG jméno kamaráda (stejná strana, živý). Web zapíše do profilu `moveTo: "handle:den"` (Firestore pravidla: nové pole `moveTo`, **je nutné je znovu vložit v konzoli**), smyčka (`ingest/poll-comments.mjs`, ~5 min) zavolá `moveToFriend` (`engine/roster.js`): nejbližší volné místo vedle kamaráda (stejná řada má přednost, jinak o 400 px dál), v otevřených sektorech, mimo kráter.
- **Když je u kamaráda plno** (volné místo dál než 160 px): voják si prohodí místo s nejbližším vojákem **bez účtu** (hráč s účtem se bez ptaní nepřesouvá); prohozený dostane zápis do deníku.
- Jednou za **3 dny** (`MOVE_COOLDOWN`), role, XP a medaile zůstávají, zápis do deníku „You asked the sergeant to move you next to …“. Žádost platí jen v den odeslání nebo další den. Cizí strana, mrtvý kamarád nebo neexistující jméno: tiše se nic nestane (log smyčky `👥`).
- Zatím NENÍ: tlačítko „do přední linie“ (víc zabití i rizika), potvrzení kamarádem.

### 2026-12-07 Tlačítka na kartě: oprava a pravidlo „žádné tiché selhání“ (NASAZENO)
- **Chyba:** web porovnával `s.status` s textem (`'active'`, `'fallen'`), ale v `roster.json` je to číslo (0 na linii, 1 raněn, 2 nezvěstný, 3 zajat, 4 padl). „Move next to a friend“ se proto nikomu neukázalo; u RAID/WIRE/MASK/dopisu se kontrola „padlý“ nikdy neuplatnila a pole `s.wounded` v rosteru neexistuje (varování pro raněné u RAID tak nešlo). Opraveno na číselné porovnání.
- **Přihlášky RAID/WIRE/MASK/PILOT z webu:** když je server odmítne (raněný, pilot, zajatý, mrtvý, výzva už zavřená), voják dostane zápis do deníku s důvodem; dřív se to jen zalogovalo. Jeden zápis na žádost (`signupSeen`).
- **Změna místa u kamaráda:** každé odmítnutí má zápis do deníku s důvodem (`moveToFriend`), jedna žádost = jedno vyřízení (`moveSeen`).

- **Oprava (uživatel 7. 12.):** odmítnutí nepatří do deníku. Web ho řeší předem (našeptávač jen živí vojáci stejné strany, kontrola raněného a lhůty přes `rec.nextMove`, `localStorage` proti dvojímu odeslání) a po odeslání řekne, že to trvá až 10 minut. Deník dostane jen skutečný přesun („You asked the sergeant to put you beside {jméno}, and the sergeant made room…“), bez IG jmen. Přihlášky RAID/WIRE/MASK do deníku nic nepíšou, web varuje předem.

## 2026-12-09: nosič mluví s pacientem, přezdívka za přežití, War Room bez vypnutého závodu (NASAZENO, pokyn uživatele)
- **Rozhovor nosiče s pacientem** (Discord `#ideas`, 👆5): nosič, který ten den ošetřil raněného a nemá jinou událost, dostane s šancí `battle.care.patientStory` (výchozí 0,7) zápis s krátkým rozhovorem s jedním konkrétním pacientem (`medicPatientLight/Heavy/Crit`, 8 vět na stupeň, odkaz @pacient). Nanečisto na stavu Day 30: 148 z 356 nosičů. Boj se nemění.
- **Přezdívka za přežití kritického zranění** (`battle.nick.chance.survivor` 0,08, jména Lucky, Iron, Lazarus, Second Life, Tough, Cat; `nickEarned_survivor`): kandidát je, kdo se vrátí na linii po kritickém zranění (`wasCrit` nebo `lastCrit` do 6 dnů). Platí dál strop `perDay` = 2 přezdívky denně v celé hře.
- **War Room:** při vypnutém závodě (`hold`, `paused`) se už neukazují stojící pruhy 0/300, jen „Ground taken“ s dobytými kótami (hráč na Discordu 8. 12. hlásil, že závod se nehýbe).

## 2026-12-09: piloti zůstávají piloty až do smrti (NASAZENO, pokyn uživatele, varianta A)
- **Problém (Day 28–30):** pilot Hegemonie Dorian „Owl“ Eurotrashhhh padl Day 28 v ZÁKOPU (kulka v S-S14), místo pilota pak dva dny „držel“ jeho nástupce se stejným IG jménem (bez letadla, bez zprávy). Nový pilot Valentin Luvr byl hned v den losu škrábnut v zákopu. Sestřelený Nils Koalaman (Concord) přežil, ale hra mu vzala roli pilota a nechala ho jako raněného nosiče na nosítkách v zákopu. Piloti neměli v deníku nic pilotského.
- **Nová pravidla:** (1) Pilot je na letišti: v zákopu ho nezasáhne kulka, granát, dělo, raid ani mina (plyn už dřív); nejde na raid. Jediné riziko je sestřelení (`theme.pilot.shotDown` 0,05 + 0,01 za 10 nepřátelských kulometčíků, smrt `deathShare` 0,5). (2) **Pilot nikdy nemění roli.** Kdo pád přežije, leží těžce raněný na lůžku v nemocnici, nelétá (žádný bonus puškařům, žádné riziko) a po uzdravení létá dál; místo zůstává jeho. (3) Místo drží konkrétní voják (`state.pilots[f] = { handle, id, gen, since, variant }`), padlý pilot ho uvolní (`clearDeadPilots`) a nový se losuje z nováčků (`autoPilot`). (4) **Deník jen pilotní:** `pilotChosen` (los), `pilotTraining` (první den), `pilotFlight` (18), `pilotGrounded` (bouře, mlha; 10), `pilotWard` (nemocnice), `pilotCrash`, `pilotKilled`, `pilotBack` (návrat po uzdravení); střelba z letadla jen `shotHit_pilot`.
- **Příkaz `restorePilot` `{ handle, since? }`** (`data/commands.json`): vrátí pilotovi místo, které mu vzala stará pravidla. 9. 12. použit pro Nilse Koalamana (pilot Concordu od Day 21).
- Nanečisto na stavu Day 30 (6 tahů): piloti v zákopu nezraněni, Koalaman se po uzdravení vrátil k letadlu, sestřelený Luvr dostal pilotní zápis o smrti a místo se uvolnilo.

## 2026-12-09: denní rozkazy (postoje) na kartě vojáka (ENGINE NASAZEN, pravidla nasadil workflow deploy-rules, tlačítka ZAPNUTA 9. 12.; schváleno uživatelem)
- Jen převzatý voják, jen majitel (přihlášený), ne pilot. Rozkaz platí **až do přepnutí** (žádné denní klikání), nic nestojí. Dopis domů zůstává zvlášť jako denní klik a dá se kombinovat.
- **AIM:** střelba ×1,30, puškař / kulometčík / ostřelovač ×1,45 (`theme.battle.stance.aim.fire` 0,3 × `naturalMult` 1,5).
- **DIG IN:** šance být zasažen ×0,65 (`digin.hit` 0,35).
- **HELP:** ne-medik +1 práce na obvazišti; medik ×1,5.
- **MEND:** +0,08 drátu denně v sektoru (= jeden ženista); ženista ×1,5.
- **DRILL:** +2 XP denně.
- Kód `engine/stance.js` (`stanceOn`, `stanceMult`, `helpWork`, `mendRepair`, `drillXp`), háčky v `engine/battle.js` a `engine/roster.js`. Web zapisuje `profiles.stance` (AIM/DIGIN/HELP/MEND/DRILL/NONE), `ingest/poll-comments.mjs` ho do ~5 min nastaví na `s.stance`. Ikony 16×16 `tools/make-stance-icons.py` → `web/public/assets/ui/stance_*.png`, záložka **Orders** na kartě (`web/src/ui.js`, jen majitel, `roster.stances`).
- **Zapnuto:** `theme.stanceButtons = true` (9. 12., po úspěšném `deploy-rules`).
- **Simulace** (`tools/sim-edition.mjs --stances`, 15 běhů × 3 dny, postoj mají jen převzatí ≈ 46 % živých): bez postojů padlí H 206 / C 189; všichni AIM 241 / 232 (+19 %); všichni DIG IN 178 / 167 (−13 %); mix (aim 0,35, digin 0,25, help 0,1, mend 0,1, drill 0,2) 208 / 196 (+2 %). Strany reagují stejně.

## 2026-12-09 Noční raid: zápis do deníku vždy (NASAZENO)
- Hráč na Discordu (#bugs): po raidu v deníku nebylo nic, jen počítadlo raidů stouplo. Příčina: raider, který nikoho nezasáhl a vrátil se bez zranění, dostal zápis `nightRaidBack` jen s pravděpodobností 50 %.
- Teď ho dostane vždy (`engine/battle.js`), `nightRaidBack` má 8 variant (+4). Starší deníky se nepřepisují.

## 2026-12-09 Psí příběhy častěji (NASAZENO)
- Uživatel: častěji, ale jen s novými příběhy. `theme.dog.storyChance` 0,12 → 0,3 (~2× týdně), `story.dog` 30 → 60 (vtipné, dojemné, válečné), `dogWard` 6 → 12.

## 2026-12-09 Plachty nad raněnými na nosítkách (NASAZENO, jen vzhled)
- Hráč na Discordu (#ideas): ranění, kteří čekají na lůžko, „vypadají, že jim je zima“. Nad každou řadou nosítek za nemocnicí je polní stan (`tarpArt` v `web/src/hospital.js`), ve vrstvě střech: při přiblížení zmizí stejně jako střecha nemocnice.

## 2026-12-09 Spojař: přirozený rozkaz MEND (NASAZENO, uživatel)
- Základ (beze změny): každý spojař kryje až `roles.signaller.covers` = 10 vojáků v dosahu; podle pokrytí jim ubere zásahy z pozadí o `counter` 20 %, granáty a těžké dělo o `counterShell` 40 % a nepřátelským střelcům v okolí ubere přesnost o `counterFire` 25 %. Víc spojařů = větší pokrytí, strop 100 %.
- MEND u spojaře: místo drátu opravuje telefonní linku k dělům, počítá se jako `stance.mend.signaller` = 1,5 spojaře (kryje 15 mužů místo 10). Účinek se nesčítá nad strop.
- Web: na kartě pod rolí je popis, co role dělá; v Orders u Mend vysvětlení pro spojaře. 8 nových denních zápisů spojaře o navádění děl.

## 2026-12-09 Podpůrné role střílejí (NASAZENO, uživatel)
- Dotaz z Discordu: runner nikdy nikoho netrefí, dává mu AIM něco? Dřív `battle.roles.default.fire` 0,004 (1 výstřel denně), AIM ×1,3 = prakticky nic.
- Nově `default.fire` **0,10** (1 výstřel denně, stejný vzorec i závažnost jako puškař, takže může i zabít) pro runnera, ženistu, spojaře a kuchaře. **Kaplan a medik nestřílí** (`fire: 0` u role): beze zbraně (medik pod červeným křížem).
- Simulace (10 běhů × 3 dny, stav Day 30): padlí obě strany 406 → 425 (+4,6 %), ranění 1 401 → 1 465 (+4,6 %). Varianta 0,18 by dala +17 %.
- Deník: vlastní věty při zásahu `shotHit_runner`, `shotHit_sapper`, `shotHit_signaller`, `shotHit_cook` (po 4).

## 2026-12-10 · Nášivka útočné čety (Storm patch) za 3 přežité raidy (NASAZENO, uživatel)
- Kdo **přežije** třetí noční raid (`theme.battle.raid.badgeAt = 3`, padlý na raidu ji nedostane), dostane medaili `raider` = **Storm patch**. Osobní, nedědí se (nástupce začíná s `raids: 0`).
- Zápis do deníku (`stormPatch`), v novinách blok „Storm patches for the raiders“ jen s počty po stranách (jména v denících).
- Jednorázová první dodávka (`state.stormPatches`): všichni živí, kdo už medaili měli (52 vojáků), dostanou zápis `stormPatchMail` a noviny to ohlásí.
- Web: na kartě řádek s obrázkem nášivky strany (`assets/medals/storm-hegemony.png`, `storm-concord.png`, motivy z 29. 11.), v albu rodu „✠ Storm patch“. Titul Stormtrooper a nášivka na spritu na mapě zatím ne (NÁVRH Storm Platoon trvá).

## 2026-12-10 · Procházky po zákopu: poručík, kaplan, odstřelovač (NASAZENO, jen web, uživatel)
- Čistě vizuální (`web/src/life.js` `startStroll`/`strollStep`): engine, poloha ani boj se nemění.
- Chodí vojákův VLASTNÍ sprite (žádný dvojník): odejde po vlastním zákopu, postojí a vrátí se přesně na své místo. Poručík 3–6 políček, odstřelovač 2–4 (mění stanoviště), kaplan 3–7 nebo k nejbližšímu raněnému své strany (do 8 políček) a postojí u něj déle.
- Najednou nejvýš 2, pokus každých 6–14 s, jen v záběru; kdo vyjde ze záběru, je hned zpět. Nechodí raněný, vybraný (otevřená karta), voják se psem, u hnízda ani u drátu.
- Klepnutí funguje i za chůze (`life.strollers` v `pickAt`, chodící má přednost), značka a hvězda Officers' Mess jdou s ním.
- V reelech (`?reel=`) a v tichém režimu vypnuto (nikdo se ve scéně neobjeví ani nezmizí).

## 2026-12-10: krátery u zákopů se už nekreslí useknuté (NASAZENO)
- Hlášeno na Discordu: kráter blízko zákopu byl přes val z pytlů useknutý (kráter je ve spodní vrstvě terénu, pytle v horní).
- `settleCraters(map)` ve `web/src/terrain.js`: každý kráter (z mapy i z bombardování) se posune svisle na nejbližší místo, kde nezasahuje do zákopu, krytu ani valu, nejdřív směrem do země nikoho (nejvýš 6 dlaždic); jinak se nekreslí. Jen vzhled, engine se nemění.

## 2026-12-10: děla rovně a animace výstřelu děl a tanků (NASAZENO, jen vzhled)
- Děla byla nakreslená šikmo (3/4), do pohledu hry nesedla. Nová: Hegemonie zepředu (ústí k divákovi), Concord zezadu (lafeta k divákovi, hlaveň na sever).
- Výstřel děla i tanku přehraje 9 snímků z PixelLabu (záblesk, ráz, kouř); tank za jízdy točí pásy. Engine se nemění.

## 2026-12-11: jednostranný plyn „z rozbité země“, MASK proti VALVE (NÁVRH, čeká na souhlas se zveřejněním)
- Uživatel 11. 12.: plyn jen ze strany Concordu, menší, politicky obhajitelný (Hale: válce zakopané dávno, mina Hegemonie u Bone Quarry je poškodila, vítr se otočil). Wray to v novinách neutrálně rozebere.
- Položka fronty `gas: { from: 1, cover: 0.10, perValve: 0.0005, maxCover: 0.25 }`: oblak jen nad stranou `1 - from`. Hegemonie komentuje MASK (maska jako dřív), Concord komentuje VALVE (ženisté u válců): každý VALVE rozšíří oblak o 0,05 % úseků, nejvýš 25 %. Concord s MASK dostane odpověď „your side is upwind… VALVE“, Hegemonie s VALVE „comment MASK“. Nábor „CONCORD VALVE“ / „HEGEMONY MASK“.
- Simulace (stav Den 32, 350 masek Hegemonie): 0 ventilů ~70 padlých, 150 ~120, 300 ~170; 200 masek a 300 ventilů ~200 (Den 24 oboustranně 561).
- Kód: `engine/gas.js` (`gasWord`, `gasCover`, `joinGas(…, word)`), `engine/battle.js` krok 0c (`from`, text novin s počtem ženistů a zasažených úseků), `engine/world.js` téma `gasReturned` (maršál, Hale, Wray), odpovědi `ingest/poll-comments.mjs`, výstraha na webu `web/src/main.js`. Post `marketing/make_gas2.py` → `marketing/promo/gas_2.jpg`. Zveřejnit až PO novinách (13:20 UTC), jinak by vyšla zpráva gasWarning o varování obou stran.

## 2026-12-11: hodnosti podle zásluh (NASAZENO, uživatel: „ať něco dělá, ale jen malé bonusy“)
- Dřív: náhodné povýšení ~1,5 % denně až do Staff Sergeant, bez účinku ve hře. Teď `engine/ranks.js`, `theme.battle.ranks` (staré losování se s ním vypíná).
- **Místa:** četa (~30 mužů, `s.unit`) má 3 Lance Corporaly, 3 Corporaly, 1 Sergeanta; rota 1 Staff Sergeanta. Četa má 3 družstva (`s.squad`).
- **Povýšení:** volné místo dostane nejzkušenější voják o stupeň níž (XP + 5 × raidy + 2 × drát), musí mít XP aspoň 20 / 50 / 110 / 200 a 3 dny na frontě, být na linii a nezraněný. Nejvýš jedno povýšení za četu a den. Když místo uvolnil padlý, deník: „took the stripes of {fallen}“ (`promotionStripes`). Nikomu se hodnost nebere.
- **Polní patent:** četa bez poručíka, Sergeant+ s XP ≥ 350 → Second Lieutenant (role officer), nejvýš 1 za den (`commission`).
- **Bonusy (malé):** velitel družstva (Lance Corporal / Corporal) na nohou: palba družstva ×1,02; sergeant čety na nohou: ×1,01 navíc; sergeant v raidu: šance raiderů jeho strany ×1,05, riziko cesty zpět ×0,95; sergeant na drátě: riziko party ×0,95. Simulace 10 dní: padlých celkem +2 % (obě strany stejně).
- **Noviny:** jen číslo („Field promotions: N soldiers…“). **Karta:** „1st Platoon, 1st Company · leads the 2nd Squad“.
- Rozběh: první dny ~90 povýšení denně (zaplňují se místa), pak hlavně náhrada padlých.

## 2026-12-12 Jednostranný noční útok RAID × DEFEND (NÁVRH, čeká na souhlas uživatele)
- **Nápad (uživatel 12. 12.):** na raid jde jedna strana, druhá brání (komentář DEFEND). Souboj se poměří; obránce má výhodu, útočník víc zabíjí. V deníku obránců nejsou zápisy z raidu, ale odražení útoku.
- **Varianta, ne náhrada:** dnešní raid (`raid: true`, obě strany útočí do zákopu protivníka) zůstává. Nový post `raid: { attacker: <0|1> }` + `defend` (klíčové slovo DEFEND pro druhou stranu).
- **Návrh pravidel (čísla zatím jen návrh, ladit simulací jako u plynu):** šance, že útočník zasáhne = dnešní (`base + perGap·drát`, počasí, kulomety) × (1 − 0,35 · min(1, obránců/útočníků)); šance, že obránce odrazí/zasáhne útočníka v zákopě = 0,55 (výhoda domácího zákopu); smrtelnost zblízka u útočníka jako dnes (kritický 0,95, těžký 0,75), u obránce nižší (kritický 0,7, těžký 0,5). Obránce bez přihlášky se chová jako dnes (náhodný cíl).
- **Deník (nové šablony, 6+ variant každá):** `raidRepelled` (obránce odrazil útočníka), `raidHeldWounded` (zraněn při obraně), `raidHeldFell` (padl při obraně), `raidHeldQuiet` (celou noc čekal, útok nepřišel k jeho úseku), útočníkům dál `nightRaid*`.
- **Noviny:** „Night assault“: kolik útočníků šlo, kolik odraženo, ztráty obou stran, kolik obránců se přihlásilo.
- **Rozsah práce:** `engine/nightraid.js` + krok 0b v `engine/battle.js`, `ingest/poll-comments.mjs` (DEFEND a odpovědi bota), `ingest/publish.mjs`, nové šablony, test a simulace (20×), post a story. Čeká na schválení čísel a na to, zda se obrany účastní jen přihlášení.

### 2026-12-12 RAID × DEFEND: NASAZENO (kód hotový, čeká na příspěvek)
- Položka fronty s `raid: {attacker: 0|1}` otevře jednostranný raid. Útočí jen ta strana, druhá RAID dostane odpověď „comment DEFEND“.
- Obránci jsou zasaženi automaticky jako dřív (náhodní obránci poblíž raidera). Dobrovolníci s komentářem DEFEND (`theme.battle.raid.defend`: keyword, repel 0,5, hit 0,5, kill 0,6, killHeavy 0,35, xp 3) mají navíc šanci raidera odrazit a zranit/zabít; kdo se nedostane k boji, dostane tichý zápis `raidHeldQuiet`.
- Deník: `raidRepelled`, `raidRepelledKill`, `nightRaidRepelled`, `nightRaidRepelledHit`, `raidHeldQuiet`. Noviny přidají větu o počtu obránců a odražených raiderech. Zabití obránce se počítá do závodu (`by`).
- Test: `engine.test.js` „noční raid jednostranný“.
- **12. 12. doplněk (uživatel): brání všichni.** Obránce bez komentáře odrazí raidera se šancí `defend.base` 0,2, DEFEND ji zvedne na `repel` 0,5. Útočník v jednostranném raidu má `defend.attack` +25 % k šanci vyhrát souboj (nejde jen na smrt). Zkouška 25 raiderů: padli 3, zraněno 3, odraženo 11; obránci 10 padlých, 11 zraněných.

### 2026-12-12 Hřbitov po stranách (NÁVRH, čeká na souhlas s PixelLabem)
- Žádost uživatele (Discord #ideas, 💎7): samostatné okno hřbitova pro každou stranu; každý rod má své políčko (plot) s hroby všech generací (`soldier.fallen[]`, rod = `family`). Hrob ukazuje jméno, den, hodnost, příčinu a nahlédnutí do deníku.
- Stupně hrobu: voják = dřevěný kříž nebo prostý kámen (4 varianty na stranu), poddůstojník/důstojník = honosnější kámen (4 na stranu), nejlepší (nejvyšší hodnost, kóta, první vlna + zásluhy; kritéria určit s uživatelem) = hrobka (2 na stranu). Bojové medaile se nezveřejňují, stupeň se řídí hodností, službou a čestnými tituly.
- Návštěva hrobu („pay respects“): jen kosmetika (svíčka, květ, počet na hrobě), ŽÁDNÁ šance přežít (zamítnuto uživatelem: mrtvý už nepřežije).
- PixelLab (úsporně): 4 archy ≈ 22 generací: A 96×64 (8× 24×32, 5 gen.) hřbitov Hegemonie, B totéž Concord, C 128×80 (8× 32×40, 6 gen.) honosné kameny obou stran, D 192×128 (4× 96×64, 6 gen.) hrobky 2+2. Zůstatek 181 gen. Pixel-perfect v cílové velikosti, bez zmenšování.
- Zdroj dat: `soldier.fallen[]` není ve veřejném rosteru; okno potřebuje malou dávku (shard) rodů se jmény, hodností a dny, bez příčin a jmen zabijáků hráčů.
- **12. 12. IMPLEMENTOVÁNO, VYPNUTO (`theme.cemetery.enabled=false`, dev náhled `/?cemetery=0|1`):** `engine/cemetery.js` (stupeň hrobu podle hodnosti a XP v den smrti: kámen rank≥1 nebo XP≥40, honosný rank≥3 nebo XP≥90, hrobka rank≥6 nebo XP≥140; dnes zhruba 70 % kříž, 22 % kámen, 8 % honosný, 1 % hrobka), `tools/lib.mjs` píše `web/public/data/cemetery.json` (~240 kB), okno `openCemetery` v `web/src/house.js` (karta rodu → tlačítko Cemetery), ohrada každého hráče roste o řadu po 3 hrobech, hrobka zabírá 2 místa. Sprity `web/public/assets/graves/`. Zapnout se souhlasem uživatele.

## 2026-12-12 Hřbitov NA MAPĚ (IMPLEMENTOVÁNO, VYPNUTO)
Místo seznamu: ohrádka (plot) pro každý rod přímo na mapě, `initMapCemetery` v `web/src/graves.js`, data z `cemetery.json`. Hegemonie pás na severu za nemocnicemi (y ~14–270), Concord na jihu (y ~2645–2800). Plot se rezervuje po krocích 2/4/8/12 hrobů (rozšíří se až při přetečení), hroby podle stupně (kříž, kámen, honosný kámen, hrobka), klik na plot otevře rod. Zapnutí: `theme.cemetery.enabled`, dev `/?mapcem=1`. Dnes ~2077 ohrádek na ~25 800 px šířky (víc než otevřená šířka mapy); okno-seznam z `house.js` zůstává jako záloha.

**Upřesnění 12. 12.: hřbitov je SAMOSTATNÁ mapa mimo herní mapu** (pokyn uživatele). `web/src/cemetery-map.js`: celoobrazovkové plátno s vlastním Pixi, záložky Hegemony/Concord, ohrádka s jmenovkou pro každý rod, tah/kolečko/dva prsty = posun a zoom, hledání rodu (jméno nebo @handle; i v poli Find a tlačítkem „Graves on the map“ na kartě rodu) přeletí na ohrádku a zvýrazní ji. Z herní mapy se hřbitov odstranil. Vypnuto (`theme.cemetery.enabled`), dev `/?mapcem=1`.

**12. 12. HŘBITOV NASAZEN (zapnuto `theme.cemetery.enabled = true`, uživatel chtěl vidět ve hře).** Tlačítko „Graves“ ve spodní liště, ruiny kostela uprostřed (`props/map_church.png`), temnější noční atmosféra (CSS tón + vinětace), stromy `props/tree.png`. Pozemek rodu vzniká prvním hrobem a roste bez limitu (kroky 2/4/8/12 hrobů, pak po 4; okolní pozemky se při růstu posunou, rozložení se počítá z dat při každém otevření). Klik na hrob = karta rodu otevřená přímo na tom vojákovi (příčina smrti, poslední slova, celý deník), najetí myší ukáže jméno, hodnost a den pádu. Žádná herní výhoda.

**12. 12. SVÍČKA NA HŘBITOVĚ (NASAZENO, jen úcta, bez vlivu na hru).** Svíčky jsou ve výchozím stavu zhasnuté. Majitel rodu na hřbitově klepne na svíčku u svých hrobů (přihlášený jako majitel, stejně jako dopis): `candleDay` do `profiles/{uid}` (`firestore.rules`, `sendCandle` v `web/src/claim.js`), smyčka (`ingest/poll-comments.mjs`) nastaví `s.candle = state.day`, `engine/cemetery.js` dá rodu `l: 1` a svíčky se zapálí všem návštěvníkům do dalšího vydání ve 13:00 UTC. Jedna svíčka na rod a den. **12. 12. (uživatel: „5 % ochrana, ať mají motivaci“): −5 % zásahů všeho druhu na další noc** (`theme.battle.candle.cut`, `engine/roster.js` `letterOf`, násobí se s dopisem −15 %; test v `engine.test.js`). NASAZENO. Do deníku zatím nic nezapisuje (nový text čeká na souhlas uživatele).

**12. 12. Hřbitov: optimalizace.** Hroby, strom a kostel jsou v jednom atlasu `web/public/assets/graves/atlas.png` + `atlas.json` (`python tools/make-grave-atlas.py`, po změně hrobů spustit a commitnout; workflow `atlas` ho nehlídá), jmenovky jsou `BitmapText` (sdílená textura) a pozemky se kreslí až když jsou vidět (`refresh()` v `web/src/cemetery-map.js`).

**12. 12. Hřbitov se aktualizuje sám:** `cemetery.json` se přepisuje při každém běhu smyčky (`writePublic`), tedy hned po denním tahu ve 13:00 UTC přibudou nové hroby a pozemky. Otevřená stránka si data po 5 minutách při dalším otevření hřbitova stáhne znovu a pozemky se přestaví.

**12. 12. Týl (`web/src/rear.js`, stále jen skrytý náhled `/?rear=1`):** opraveno měřítko beden a sudů (kreslené v kódu 12×9 px bedna, 9×14 px sud, protože PixelLab verze byly ~1,7× větší než podle 1 px = 5,8 cm), park tanků je ve výchozím stavu zapnutý (vypnout `&notankpark`), a přehledový podklad (`paintOverview`) teď kryje i pás týlu, takže při oddálení není nad a pod mapou tmavá díra, ale sníh/bahno jako na mapě.

**12. 12. Týl: park tanků jen u Hegemonie** (uživatel): tři tanky stojí v týlu Hegemonie, mechanici u nich pracují; Concord park zatím nemá. Zimní pozadí (`#c9d3d9`) je i mimo mapu a přehledový podklad kryje pás týlu.

**12. 12. TÝL NASAZEN (`theme.rear.enabled = true`, uživatel: „nasaď, ať je to vidět reálně“).**

## 2026-12-13 · Lhůta převelení nezačíná u nástupce (NASAZENO)
- Převelení se provádí při každém běhu smyčky (~5 min), ne až při tahu; čekání je jen 7denní lhůta od posledního skutečného převelení z karty.
- Nově: role zděděná nástupcem (`transferDay` = den nástupu) lhůtu NEZAČÍNÁ (`coolFrom` v `engine/roster.js`); nástupce se může převelit hned. Důvod: edheadl (kaplan) po smrti předchůdce čekal 7 dní a byl zmatený. Web (`nextTransfer`) počítá stejně.

## 2026-12-13: Kdo koho ošetřil je v deníku raněného (NASAZENO, nápad z Discordu #ideas)
Když medik/nosič poprvé ošetří raněného (péče > 0), raněný dostane jednou za zranění zápis „{medik} ... ošetřil ránu“ (`treatedByLight/Heavy/Crit` v `story.json`, `s.wound.savedBy`, `engine/battle.js`). Medik už měl zápis s pacientem (`medicPatient*`). Důvod: osobní vděčnost, hráči nevěděli, kdo je zachránil.

## 2026-12-14: zpráva ze světa „Dig in“ (generálové volají k opevnění)
- **Stav:** NASAZENO (téma `digIn` v `themes/front-ww1/story.json` `world.topics`, příkaz `worldTopic` v `data/commands.json`, vyjde v novinách 15. 12. 13:00 UTC, jednou).
- **Proč (uživatel):** po příjezdu tanků Hegemonie a děl Concordu volají obě strany k opevnění; maršál: drát a pytle před dalšími stroji (Hollenwerk, železnice), Hale lehce vystrašený slibuje tanky „po vodě“ (konvoje z Valenu), Wray jen počítá. Žádná nová mechanika, jen příběh; mechanika je existující výzva WIRE (post `wiring: true` po novinách).
- **Bible:** Hegemonie = těžké stroje a železnice (Hollenwerk), Concord = slabý těžký průmysl, dovoz přes Nordhaven Sound. Bez čísel a data příjezdu tanků Concordu.

## 2026-12-14 Převelení z karty: potvrzení před odesláním (NASAZENO)
Hráči (andrea.valbo) si spletli výběr role: po prvním kliknutí se převelení provedlo za ~6 minut (medic → rifleman, role „Stretcher Bearer“ = medic), pak platila lhůta 7 dní. Karta teď ukáže aktuální roli, po kliknutí na novou roli vyžádá potvrzení („Move X from A to B? … 7 days“, Yes / No) a po odeslání řekne, kdy se role změní a že do zápisu v deníku se nemění. Lhůta (7 dní od převelení, `TRANSFER_COOLDOWN`) se nemění. Komentář s rolí od už narukovaného hráče bot dál mlčí (pravidlo 17. 11.); NÁVRH: krátká odpověď „use your card“ čeká na souhlas.

## 2026-12-15 Tanky: posádky, cesty na frontě a zničení (NÁVRH, čeká na souhlas uživatele; zahrnuje nápady z Discordu #ideas)
- **Stav:** jen NÁVRH + vývojový náhled tras (`web/src/tank-routes.js`, `/?rear=1&tankroutes=1&notankpark`, na živém webu se nespustí, větev `claude/focused-johnson-7j3anu`). Nic z mechaniky není v enginu. Čísla níže jsou vstup do ladění, ne hotové hodnoty (hodnoty se pak berou z `theme.json`).
- **Tanky jsou vzácné jako piloti.** Hegemonie 3 těžké (Eisenwurm, posádka dle bible kap. 6), Concord 3 lehké (Alder-L, posádka 2; kolik kusů a kdy se objeví Concordu, záleží na kánonu „tanky po vodě“, `docs/CANON.md` 2026-12-14). Discord: „omezit na 2 na stranu“ → počet je parametr (`theme.tank.perSide`).
- **Nábor posádky = los jako u pilotů.** Post „TANK CREW“ otevřený 24 h; komentář `<STRANA> TANK` (nový hráč narukuje + je v losu; „<STRANA> TANK medic“ narukuje jako medik a roli tankisty dostane jen při výhře), veterán napíše jen `TANK` a je v losu; poručíci se nelosují; jeden hráč = jeden los. Vyhodnocení v ranních novinách, počet vylosovaných = volná místa (noviny: „Out of N who stepped forward, M will ride“). Role tankisty se nedá přát v komentáři ani převelet (jako pilot). Podmínka z Discordu (tři padlí vojáci v rodu nebo X dní na frontě) je volitelný filtr místo „veteráni jen náhradníci“; rozhodne uživatel.
- **Náhrada mrtvého tankisty:** 1. nevylosovaní z posledního losu, 2. veteráni z náhradnického seznamu strany, 3. nejnovější nováček strany (jako `autoPilot`). Posádka sdílí zásluhy (zásahy tanku se počítají celé posádce; Discord).
- **Stav tanku 0–100 %, ztráty:** porucha (těžký ~20 % za výjezd, lehký ~10 %), uvíznutí (počasí, bláto, příkop), zásah polními děly, nepřátelští sapéři/granáty/protitankové pušky; vrak při 0 %. Oprava v parku (mechanici); Discord: role mechanik/údržbář (91F) jako zázemí tanků a letadel (nápad, neschváleno).
- **Účinek v sektoru (~15 % šířky fronty):** rozjetý drát, potlačený kulomet, kosa mezi pěchotou (těžký ~+15 padlých nepřátel denně, lehký ~+8), přitahuje palbu. Nová akce nepřítele STOP THE TANK (sapéři mají výhodu), Discord: protitankové postavení.
- **Pohyb na mapě (náhled):** tank jede po 3 trasách z parku v týlu přes vlastní linie po prkenných přejezdech, v zemi nikoho zastaví a střílí, otočí se a vrací zádí k nepříteli; otáčí se po 8 směrech (Hegemonie) / 4 (Concord). Rychlost ~0,02 px/ms (těžký tank, dříve 0,034 bylo příliš rychlé), cyklus 3–4 min, fáze se počítá z času, takže všichni vidí totéž. Zásobovací auta a povozy (`convoy.js`) tank pustí: plynule zpomalí, počkají a po průjezdu se rozjedou.
- **Deník (k napsání po schválení, s kontrolou světové bible):** život u tanku, boj v tanku, zranění, smrt, nový člen posádky; Discord: smrt „rozdrcen pojízdným tankem“ (vlastní tank při přejezdu, jen jako vzácný příběh).
- **Nápady z Discordu, které se dotýkají vozidel a můžeme je zohlednit:** crew (řidič, střelec, velitel; při 2členné posádce Concordu řidič + velitel-střelec), pancéřová auta/traktory před tanky (Concord, nápad k časové ose), mechanik/údržba, protitankové postavení, tank/letadlo dává straně bonus v událostech („kdo má víc, vyhrává útok“), sapéři a drát (společné s tanky), minometčík (jiný nápad, ale stejné vlákno).
- **Čeká na rozhodnutí:** počet míst v tancích Concordu (6 míst málo → více lehkých tanků?), veteráni v losu (menší šance) nebo jen náhradníci, filtr „tři padlí/dny na frontě“, kdy se tanky objeví Concordu, zda se tank může zničit natrvalo.
- **#general (15. 12.):** hráči Concordu čekají na tanky a chtějí se hlásit za řidiče („now I just need the Concord to get tanks“), hráči oceňují těžké Mk1; podle autora se mechanika tanků ve hře ještě neděje, jen video na Patreonu. Z toho: tank je pro komunitu hlavní očekávaná novinka, nábor posádky má být jasný a spravedlivý (los).

### 2026-12-15 (upřesnění uživatele k tankům, NÁVRH, nic v enginu)
**Rozhodnuto uživatelem:** Hegemonie 3 těžké tanky (24 míst), **Concord 5 lehkých (10 míst)**, Concord o něco horší. Zápisy do deníku mají všichni členové posádky a texty se liší podle strany (Hegemonie = život osmi lidí v oceli, Concord = dva lidé a kopance do zad). Zpočátku **vyšší ztráty** (tanky působí šok). Přibudou **nové zápisy obyčejným vojákům** s tanky (i v běžný den, i při nočním přepadu), ale jen když je tank ve hře aktivní (ne zničený). Tank může zabít vojáka i přes den.

**Vyvážení Concord × Hegemonie (první odhad, doladí se v `tools/sim-edition.mjs`):**
| | Hegemonie (Eisenwurm) | Concord (Alder-L) |
|---|---|---|
| kusů / míst | 3 / 24 | 5 / 10 |
| účinek za den v sektoru (jen přídavek ke stávajícím ztrátám) | ~+14 padlých nepřátel | ~+5 padlých nepřátel (5 kusů dá dohromady ~25, Hegemonie ~42) |
| porucha za výjezd | ~15 % | ~8 % (jednodušší stroj) |
| uvíznutí (bláto, příkop, počasí) | ~10 % (těžký) | ~4 % |
| zničení nepřítelem na cestě | ~4 % (pancíř, ale velký cíl) | ~7 % (tenký bok) |
| ztráta posádky při zásahu | každý ze 8: 20 % padl / 45 % raněn / 35 % vyvázl | každý ze 2: 35 % padl / 40 % raněn / 25 % vyvázl |
| oprava | 2 dny | 1 den |
**Šok z nové zbraně:** první 3 dny od příjezdu je účinek ×1,6, pak klesá do ×1,0 do 8. dne (nepřítel se učí: protitankové postavení, sapéři). Platí pro obě strany zvlášť od data příjezdu.

**Komu počítat smrt (doporučení):** osobní zásahy (`kills`) dostane ten, kdo střílel: u Eisenwurmu přední střelec (kulomet) a dva střelci ze sponsonů (57mm), u Alder-L velitel/střelec; po zásahu losem mezi střelci podle zbraně. Ostatní (řidič, nabíječi, mechanik) mají v deníku „posádka zničila N“, ale kills si nepřičítají; tank sám má počet zásahů za posádku. Spravedlivé, protože stejně se kreditují puškaři a kulometčíci, a kdo jen vozí/nabíjí, dostane zásluhu v deníku, ne číslo.

**Nová příčina smrti `tank` (obyčejní vojáci):**
1. **Padl pod palbou tanku** (přes den, cíl v sektoru trasy): vstup do `fallen`, `by` = střelec. Stejně jako `shot`, ale texty o oceli a dělu.
2. **Přejet při nočním přepadu** (zem nikoho, tank na trase): příčina `tank`, jen nepřátelské straně.
3. **Vlastní tank při přejezdu**: velmi vzácně (≤0,1 % za přejezd vojáka u prkenného přejezdu), jen lehké zranění nebo příběh „stiskl se ke zdi“, ne smrt (návrh; uživatel rozhodne, zda smrt vůbec).
4. **Zápisy bez smrti** (nová jedinečnost): viděl tank přejet most, zem se třásla, nepřítel utíkal před ocelí, vrak v zemi nikoho; pro druhou stranu zápisy strachu z tanku.
**Podmínka aktivity (nutná, aby deníky dávaly smysl):** stav tanku `ready` (výjezd ten den) / `repair` (v parku) / `wreck` (zničený). Zápisy 1, 2 a „viděl tank jet“ jen při `ready` a jen pro vojáky v sektoru trasy; při `wreck` místo toho zápisy o vraku (kouří, stojí v zemi nikoho, noční hlídka u vraku); při `repair` zápisy o dílně a kladivech. Zničený tank zůstane jako vrak několik dní, pak se odtáhne; nový kus (nebo žádný) přijde až po rozhodnutí.
**Zápisy posádky (kategorie, texty až po schválení s kontrolou bible):** `tankCrewLife_<role>` (život u tanku: horko ~45 °C u mechanika, výpary, hluk, jídlo, spaní pod pásem), `tankCombat_<role>` (boj podle role: nabíjí, řídí, střílí ze sponsonu, kopanec do zad), `tankHit` (zásah/střepiny), `tankWound`, `tankDeath`, `tankNewCrew`, `tankWreck`. Hegemonie 8 rolí (velitel, řidič, přední střelec, 2× sponson, 2× nabíječ, mechanik), Concord 2 role (řidič, velitel/střelec).
**Náhrada:** viz výše (nevylosovaní → veteráni → nejnovější nováček), noviny napíšou jméno.
**Čeká na rozhodnutí uživatele:** (1) potvrdit kredit střelcům; (2) smí vlastní tank vojáka zabít (zatím jen zranit); (3) délka vraku v zemi nikoho; (4) jména tanků (každý kus má jméno, objevuje se v zápisech); (5) kdy se tanky objeví Concordu (kánon „po vodě“).

### 2026-12-15 (upřesnění uživatele 2, NÁVRH)
- **Koření, ne téma deníků:** zápisy o tancích jsou vzácné doplnění. Každý voják v sektoru NEdostane stejný zápis. Strop: svědecký zápis nejvýš ~6 % vojáků v sektoru trasy jednoho aktivního tanku za den (~40 zápisů celkem denně na ~3 000 vojáků, soft cap 2 % všech), jeden voják nejvýš 1 zápis o tanku za 5 dní, šablony se střídají (`pickVaried`). Povinné zápisy jen pro posádku a pro ty, koho tank zabil. Zápisy o vraku taky jen výběr (několik vojáků u vraku/noční hlídka), ne celý sektor.
- **Střelec podle místa v tanku (Hegemonie):** velitel (řídí, nestřílí, „posádka zničila N“), řidič, přední střelec (kulomet Cinder-M08 v čele; pěchota na blízko ~40 % zásahů), levý a pravý sponson (57mm; po ~30 %, ničí i kulometná hnízda), nabíječ 1 a 2 (po boku sponsonů, bez kills, ale v deníku „nabíjel, kdy střílel…“), mechanik (motor uprostřed, 45 °C, bez kills). Concord: velitel/střelec (kills), řidič (kopance do zad).
- **Tabulky:** zásahy z tanku se NEpočítají do osobního `kills` (ani do žebříčků, přezdívek a medailí, které čtou `kills`); mají samostatné pole `tankKills` a vlastní tabulku „Armour“ (Tank crews). Hlavní tabulka zásahů zůstane pro pěchotu.
- **Příčina smrti `tank`:** nepřátelský voják pod palbou tanku (hlavně kulomet/57mm), přejetý při přepadu nebo v drátě (historicky doloženo, tanky rozdrtily obránce a hnízda; nepřátelé častěji), vlastní tank vzácně a hlavně lehké zranění (≤0,05 % za přejezd poblíž prkenného přejezdu), smrt jen výjimečně.
- **Jak těžko se zničí:** šance zničení za výjezd roste s opotřebením: těžký 3 % + 0,6 % za každý den služby (den 1 ~3,6 %, den 10 ~9 %, den 20 ~15 %; očekávaná životnost ~12–14 dní), lehký 5 % + 1 %/den (~8 dní). Prvé 2 dny od příjezdu se tank nezničí. Tvrdý strop 25 dní těžký / 15 dní lehký: stažen na generálku (zmizí na pár dní, pak se vrátí nebo ho nahradí nový kus). Zničený tank zůstane v zemi nikoho jako vrak 4 dny (Hegemonie).
- **Přidání ztrát:** tank nesmí zvednout denní ztráty o víc než ~20 %; část jeho zásahů nahrazuje stávající (v sektoru klesá šance puškařů), část je navíc. Ladí `tools/sim-edition.mjs`.
- **Jména:** typy z bible (Eisenwurm H-IV, Alder-L V-2); jednotlivé kusy čísly (např. „Eisenwurm 2“), vlastní jména kusů jen po schválení uživatele.
- **Concord:** funkčně zatím NE. Nejdřív sprity (8 směrů jako Hegemonie, jízda, střelba, vrak), Concordské trasy a směry otáčení, pak nasazení jako u Hegemonie.
- **Vrak:** potřebuje vlastní sprite (dnešní vrak v `tank-wrecks.js` je jen ztmavený a ohořelý sprit tanku); návrh: PixelLab úprava z hotového bočního/šikmého pohledu Eisenwurmu (zaražený pás, sklon, začouzené plechy), nejdřív náhled.
- **Dramatické zápisy bez mechaniky** (uživatel): voják se kryje v zákopu pod palbou, zpoza zad se vynoří tank, pálí na nepřátelský úsek, pak ticho. Počítají se do stropu výše.

## 2026-12-15 Tanky: integrita, svazek granátů, simulace a engine (NÁVRH, VYPNUTO příznakem `theme.tanks.enabled`)
**Stav:** `engine/tank.js` + hooky v `engine/battle.js` jsou na větvi `claude/focused-johnson-7j3anu`, nic v `main`, příznak `enabled: false` (živá hra se nemění). `npm test` 100/100.
**Rozhodnutí uživatele (15. 12.):** tanky se nestahují; těžký Eisenwurm má první 2 dny ochranu před zničením (wear se počítá), lehký Alder ne; zničený tank nahradí další po JEDNOM dni výpadku (`replaceDays: 1`); těžký má žít kolem týdne, lehký 4–5 dní; při blízkém výpadu tank škodí víc; svazek granátů smí házet puškař, sapér (bonus), spojař, posel, důstojník (nižší váha), kulometčík výjimečně; kuchař, kaplan, medik ne; kdo zasadí poslední zásah, dostane skrytý achievement `tankFelled` (medaile **Wormbreaker** = Concord zničí Eisenwurm, **Alder Felled** = Hegemonie zničí Alder; zveřejnit až s bojovými medailemi); tank proti tanku vzácně (4 % za výjezd).
**Svazek granátů** (nová zbraň mimo bibli, uživatel ji v diskusi přijal): jeden hod tank nezničí, ubere integritu (těžký 12–18 ze 100, lehký 12–18 z 60; sapér ×1,5 a šance 50 % místo 35 %). Dělostřelectvo (15 %/den), zapadnutí v močálu a tank proti tanku zbytek. Při integritě <40 % 8 % šance výbuchu munice. Noční oprava +10 / +5, opotřebení snižuje maximum o 2 % / 3 % za den.
**Denní výjezd:** 80 % dní blízký výpad (hody, přejetí 8 % obětí, víc zabitých), 20 % palba z dálky. Zabití pěšáci na tank: těžký 4 (blízký) / 1,5 (dálka), lehký 3 / 1; raněných 1,2× tolik; vlastní nehoda 10 % za tankoden (15 % smrt).
**Zápisy:** hod, zásah, zničení (jen hodiči), svědci (≤ 6 % úseku, max. 6 na tank, 1 zápis o tanku na vojáka za 5 dní), zabití tankem / přejetí / vlastní tank, zranění tankem. Texty `themes/front-ww1/story.json` (killedTank, killedCrush, killedOwnTank, tankHit*, tankThrow*, tankFelled, tankWitness*, tankOwnHurt). Posádky (osm rolí Eisenwurmu, dvě Alderu) a život v tanku zatím NEJSOU, čeká na los TANK komentářem (jako piloti) a lore-check.
**Simulace:** `node tools/sim-tank.mjs fleet` (flotila na 365 dní) a `node tools/sim-edition.mjs --runs N --days D --set tanks.enabled=true` (skutečný engine na stavu dne 36). Přírůstek ztrát soupeře od tanku je cílově ≤ 20 %; první běh (kill 5/2) dal +25 %, po úpravě viz výsledky v tomto souboru níž.
**Výsledek simulace engine (4 běhy × 20 dní, stav Den 36, aktivní jen 3 Eisenwurm Hegemonie):** Concord ztrácí o ~21 % víc padlých než bez tanků (109 místo ~90 za den; přímo od tanku ~10 zabitých a ~11 raněných denně, zbytek jsou ranění, kteří později zemřou), Hegemonie o ~5 % méně. Zničených tanků 5,3 za 20 dní (3 tanky, výpadek 1 den). Hody 2,2 na tank a den, zásahy 0,8. Zbývá: posádky a los TANK komentářem, vykreslení z `state.tanks` na webu, sprite vraku, Concord.
**Kontrola 15. 12. (po revizi kódu, nastavení: těžký 5/2 zabitých, lehký 4/1,5, ranění 1,2×, svědci max. 3 na tank a stranu):**
- Opravy: vlastní nehoda brala vojáka z chybného seznamu (skoro nikdy nenastala); souboj tanků i bez nepřátelského tanku; hodiči po zničení tanku neměli zápis (`tankThrowAssist`); zásluha bez posledního hodu měla text „poslední svazek“ (`tankFelledShare`); smrt tankem nad denním stropem smrtí neměla zápis; jeden voják mohl být hodičem u jednoho tanku a obětí druhého (`touched`); ranění jen když někdo padl; příčina smrti `tank` na webu (`web/src/house.js`), sim nástroje počítají `deaths.tank`; vraky se ořezávají na 30.
- Testy: 2 nové v `engine/engine.test.js` (vypnuto = nic, ochrana 2 dny, náhrada po 1 dni, souboj jen s aktivním nepřítelem, 20 dní obou stran bez nevyplněných proměnných a bez hodiče-oběti). `npm test` 102/102.
- Audit deníků `node tools/audit-tanks.mjs --days 15 --both`: 0 problémů, 398 smrtí tankem, každá se zápisem; zápisy o tanku 2–4 % živých vojáků denně, svědci 8–23 denně.
- Ztráty (`sim-edition`, 4 × 20 dní, Den 36): jen Eisenwurm Hegemonie → Concord 111 padlých/den místo ~90 (+23 %), Hegemonie beze změny; obě strany (3 Eisenwurm + 5 Alder) → Hegemonie 102 (+21 %), Concord 103 (+14 %), poražený má víc padlých jen ve 2/4 bězích; zničených tanků 21,8 za 20 dní (Alder ~1 denně).

## 2026-12-16 Tanky: těžký × lehký, posádky, revize celé hry (NÁVRH, VYPNUTO `theme.tanks.enabled = false`, jen větev `claude/focused-johnson-7j3anu`)
**Pokyn uživatele (16. 12.):** těžký a lehký tank musí být jasně odlišné; Eisenwurm je dražší, víc zabíjí, opravy a náhrada trvají déle; Alder se opravuje rychleji, ale dělá menší ztráty; tank má žít déle; zkontrolovat deníky, tabulky a celý kód.
**Čísla (`theme.tanks.kinds`):**
| | Eisenwurm (Hegemonie, 3 ks, 8 mužů) | Alder (Concord, 5 ks, 2 muži) |
|---|---|---|
| integrita / ochrana | 100 / první 2 dny se nezničí | 70 / bez ochrany |
| blízký výpad | 70 % dní (pomalý) | 90 % dní (rychlý) |
| zabitých za výjezd blízko / z dálky | 6 / 2,5 | 2,6 / 1,0, ale přednostně kulometčíci a odstřelovači (60 %) |
| drát | rozdrtí 25 % drátu úseku | nic |
| hod svazkem: šance / škoda | 40 % / 8–13 (silný pancíř) | 30 % / 12–18 (tenký bok) |
| dělostřelectvo / bahno | 15 % / 6 % | 10 % / 1 % |
| noční oprava / opotřebení | +5 / −2 % maxima | +10 / −2 % maxima |
| náhrada po zničení | 2 dny výpadku | 1 den výpadku |
| model `sim-tank` (medián života) | ~8 dní | ~7 dní |
**Proč „Alder padá každý den“:** jeden Alder žije v průměru ~7 dní, ale jezdí jich 5 najednou, takže celá flotila ztratí zhruba jeden tank za 1–2 dny. Nepadá jen granátem: zničení skládá několik zásahů (svazky granátů, dělostřelectvo, tank proti tanku, opotřebení, výbuch munice pod 40 %).
**Posádky (`engine/tank.js` `fillCrews`):** Eisenwurm 8 míst (velitel, řidič, přední střelec, 2 boční střelci, 2 nabíječi, mechanik), Alder 2 (řidič, velitel ve věži). Los komentářem TANK pod náborovým postem (`queue.json` položka s `tanks`, `state.tankCall`, lhůta 24 h, noví hráči mají přednost), zbytek do zálohy `state.tankReserve`, jinak čerství nováčci (první generace, posledních 2 dní). Tankista: `archetype: 'tanker'`, nestřílí z pušky, nechodí na drát, raid, do miny, nezasáhne ho dělo ani plyn, nedá se převelet, nemá postoje. **Den výběru se jen učí** (zápis `tankerChosen`), do boje jde až další den. Zásluhy podle místa (`tankKills`: Eisenwurm přední 40 %, boky 30 + 30 %, přejetí řidiči; Alder velitel). Při zničení tanku: zabit 25 % / 35 % (těžký / lehký), těžce raněn 35 %, zbytek vyskočí; bez tanku čeká v parku (`tankCrewWait`), nový tank přebírá stejnou posádku.
**Tabulky:** nový žebříček **ARMOUR** (`boards.json` `armour`, jen když jsou tanky zapnuté; web ho ukáže v COMBAT jen s daty), oddělený od KILLS. Zásluhy (`tankKills`, `tankFelled`, místo v tanku) se po smrti uloží do historie rodu (`lifeRecord`). Závod o zabití nepočítá smrt od vlastního tanku (`cause.own`).
**Noviny:** zpráva o zničení tanku + jedno denní shrnutí za stranu („N Hegemony tanks went out today. X Concord soldiers were killed (Y run over) and Z wounded. The Concord threw K bundles of grenades at the tanks, and H hit.“).
**Grafika:** šikmé pohledy Concord tanku `tank_con_dir1/3/5/7.png` (PixelLab `rotate_image` z pohledu zepředu a zezadu, 1 generace, `art/cine/tank_con_rot8/`), oba tanky se v náhledu tras otáčejí po 8 směrech. Sprity tankistů `hegemony_tanker_*`, `concord_tanker_*` v atlasu (z `art/cine/tankist_hege|cone_*`).
**Opravy z revize 16. 12.:** tankista mohl jít na drát, kam se přihlásil před výběrem; kopat minu (DIG); hned v den výběru střílet z tanku; zásluhy a achievement se po smrti ztrácely; pilot i tankista měli na kartě tlačítko převelení, které engine odmítne (tiché selhání).
**Simulace (`sim-edition`, 4 × 20 dní, stav Den 36, obě strany):** bez tanků ~84 (H) / ~90 (C) padlých denně; s tanky Hegemonie 94,7, Concord 104,7. Od tanku přímo: Concord ztrácí 13,4 zabitých denně (Eisenwurmy), Hegemonie 10,8 (Aldery), přejetí ~0,8 denně; zničeno 14,8 tanků za 20 dní (8 tanků). **Audit deníků** (`node tools/audit-tanks.mjs --days 15 --both`): 0 problémů, každá smrt tankem má zápis, žádný hodič není obětí, tankisté nemají zápisy ze zákopu. `npm test` 103/103.
**Denní strop smrtí** (`battle.maxDeaths`, 25 % strany za den): jen pojistka proti chybě v kódu, v běžném dni se ho nic nedotkne (~100 padlých z ~1400); doporučení nechat.
**Zbývá (čeká na uživatele):** vykreslení skutečných tanků ze `state.tanks` na mapě (trasa podle `t.trail`), sprite vraku (PixelLab, nejdřív náhled), post náboru TANK do fronty, zveřejnění medailí, zapnutí příznaku.

### 2026-12-16 (doplněk) Skutečná poloha tanků, nájezdové uzly, audit hry a texty
- **Nájezdové uzly (`theme.tanks.laneStep` 3200):** fronta je rozdělená na pruhy po 3200 px; tank vyjíždí jen středem pruhu (x = (k + 0,5) · 3200), tedy jen po přejezdech z prken, které na mapě jsou. Při současné frontě je to 8 uzlů na stranu (3 přejezdy na pruh: záloha, podpora, první linie = 24 na stranu; na obrazovce je vidět nejvýš jeden). Volba uzlu je vážená počtem nepřátel v dosahu (`radius` 600), dva tanky jedné strany nejedou stejným uzlem, včerejší uzel se nebere, když je jiný volný (`engine/tank.js` `pickLane`, `laneXs`; `t.lane`, `t.outDay`, `t.trail`).
- **Web:** soupiska veřejně nese `tanks` (`lane`, `day`, `st`); `web/src/tank-routes.js` (živý režim) kreslí jen tanky, které dnes vyjely, přesně na jejich uzlu; vraky leží v zemi nikoho u nepřítele (`x` vraku = uzel), opálená zem a dým. Bez zapnutého příznaku se nic neukazuje.
- **Den výběru:** tankista vybraný dnes se jen učí (zápis `tankerChosen`), do boje jde zítra; tank s celou novou posádkou zůstane v parku.
- **Noviny:** denní souhrn po stranách („N … tanks went out today …“) počítá jen tanky, které dnes vyjely.
- **Opravy z auditu celé hry (i mimo tanky):** tankista a pilot nejdou s drátaři ani kopat minu; pilot/tankista při `switchFaction` dostane zpět předchozí roli; komentář s přáním role u pilota/tankisty je zamčený s odpovědí („pilots keep their wings“, „Tank crews are not transferred“) místo tiché změny; závod o kóty nepočítá padlé vlastním tankem; War Room ukazoval u hlasování po stranách „0 NaN%“; dva handlery `fixEntry` běžely na každý příkaz; britská slova a jedno pevné zájmeno v šablonách; obrana proti raidu zmiňovala „president“ i u Hegemonie (teď „the warning had come down the line“).
- **Texty (16. 12.):** +190 šablon. Tanky 77 → 205 (každé místo v posádce 8–9 variant), piloti 61 → 80, psi 81 → 90, miny 18 → 24, drátaři 5 → 9, výstřely rolí 65 → 77, raidy 63 → 71. Lehký tank: 2 muži, řidič na dně, velitel ve věži kope do ramen, ostruha, tenké boky, žlutá hvězda, motor ze zámoří; těžký: 8 mužů, horko, dva komíny, boční děla, přední kulomet, zapadá v bahně (vše podle `WORLD_BIBLE.md` §6).
- **Nástroj:** `node tools/audit-state.mjs [--days N] [--tanks]` = simulace dní na aktuálním stavu a kontrola deníků, kroniky, slotů, postelí a posádek (0 problémů na 10–12 dnech s tanky i bez).

### 2026-12-16 (doplněk 2) Nábor tankistů: los bez zálohy, rozhodnutí uživatele
- **Los končí v prvních ranních novinách po lhůtě (`minHours`, pro post 16. 12. 18:30 UTC dát 12).** Přihlášky = komentář s TANK pod náborovým postem (nový hráč narukuje stranou z komentáře: `TANK HEGEMONY` / `TANK CONCORD`; existující voják se přihlásí za svou stranu). Jedna přihláška na osobu.
- **Přihlášený** dostane do deníku jen zápis `tankApplied` („čeká na rozhodnutí štábu“), roli nemění. **Vybraný** (los, noví hráči dřív): role tankisty, zápis `tankerChosen` a jede týž den. **Nevybraný nedostane nic**, zůstává v původní roli. **Žádná záloha** (`tankReserve` zrušena) a žádné automatické doplňování z nováčků (`autoCrew`, `recruitDays` zrušeny); uvolněná místa zůstanou prázdná do dalšího náboru.
- Tank bez posádky stojí v tankovém parku. Míst je 24 (Hegemonie, 3 × 8) a 10 (Concord, 5 × 2).
- V novinách se při zničení tanku jména posádky neuvádějí (jen název tanku); text reelu nesmí slibovat jméno v Gazette.

### 2026-12-16 (doplněk 3) Čekárna tankistů: žádost z karty, doplnění jen po smrti (NASAZENO v enginu, tlačítko VYPNUTÉ `tanks.wishButton`)
- **Rozhodnutí uživatele:** jeden seznam pro komentář TANK i tlačítko na kartě „Request a tank seat“ (`s.tankWish` = den žádosti). Voják zůstává ve své roli, nic se nepřevádí.
- **Místo se uvolní jen smrtí tankisty** (tankista nemůže být nezvěstný ani zajatý; raněný si místo drží). Tankisté jsou v pancíři: palba z úseku, dělo, mina, raid ani nezvěstnost se jich netýkají; raní je jen zničení tanku (`crewFate`).
- **První los** (komentáře po `minHours`): přihlášky z komentářů + čekárna, noví hráči dřív. Potom `state.tankDrawn` a každé ráno: volné místo → los z čekárny téže strany (jen aktivní, nezraněný, ne důstojník/pilot/tankista). Vybraný: role tankisty + `tankerChosen`, žádost zaniká; ostatní čekají dál. Dokud běží nábor (nebo před prvním losem), z čekárny se nedoplňuje.
- **Žádost dědí nástupce z rodu**, `switchFaction` ji ruší, tankista se zpět převelet nedá.
- **Web:** tlačítko jen pro majitele živého vojáka (ne důstojník, pilot, tankista), text vysvětlí vše hned; zápis `profiles.tankWish = "ON:den" | "OFF:den"` (pravidla Firestore), smyčka ho vyřídí jednou (`tankWishSeen`); do deníku nic. Soupiska: `tankWish` ve shardu, `roster.tankWishOn` podle `theme.tanks.wishButton`.
- **Drát a tanky (16. 12., uživatel schválil):** Eisenwurm při blízkém výpadu sníží drát ve svém úseku o 0,6 a v obou sousedních o 0,2 (`kinds.heavy.wireCut`, `wireSide`; dřív 0,25 jen ve vlastním), Alder o 0,15 jen ve svém (`kinds.light.wireCut`; dřív nic). Opravují drátaři.
- **Rámečky patronů (16. 12., kód hotový, čeká na schválení vzhledu):** portrét na kartě vojáka v rámečku podle úrovně Patreonu (`field` = Field Post železo/stříbro, `mess` = Officers' Mess olivová/zlatá) a délky podpory (`tier` 1–4 = 1/3/6/12 měsíců; `web/src/patron-frame.js`, návrh `marketing/make_frames_mock.py`). **Uživatel 16. 12.: společná řada pro všechny patrony bez ohledu na úroveň Patreonu** (1 železo, 2 železo s rzí, 3 zlato s hvězdami, 4 zlato s vavřínem). Zapisuje uživatel ručně příkazem `{ id, cmd: "frame", handle, tier }` (tier 0 = sundat) při prodloužení platby; přechází na nástupce. Náhled v dev: `/?ui=1&frame=3`. **Stav 24. 12.: rámeček zatím nikdo nemá (žádný příkaz `frame` nebyl zadán). Uživatel: neslibovat a nerozdávat, dokud nebudou patroni z Patreonu spárovaní s IG jmény (kdo dál platí).** **NASAZENO 28. 12. (schválil uživatel): zase dvě řady podle úrovně**, `{ id, cmd: "frame", handle, kind: "field"|"mess", tier }`; Field Post železo, Officers' Mess olivová se zlatem. Rámeček za 1 měsíc dostane patron po 2. platbě. Prvních 18 patronů. War Bonds rámeček nemá (dřevěný je jen návrh). Náhled v dev: `/?s=<handle>&frame=mess:1`.
- **Rámeček War Bonds (29. 12., NASAZENO, pokyn uživatele):** dřevěný rámeček s hřebíky, `kind: "bonds"`, zatím jen stupeň 1 (`drawWoodFrame` ve `web/src/patron-frame.js`). Jen pro jména, která uživatel napíše.

### 2026-12-17 Tanky na mapě: počet odpovídá hře (NASAZENO)
Uživatel: na mapě bylo víc tanků, než jich je. Příčina: stojící tanky v depu (`rear.js`, 3 Eisenwurmy a 5 Alderů) se kreslily navíc k jezdícím (`tank-routes.js`). Teď každý živý tank vyjíždí z místa svého stojícího kusu (`rearInfo.tankSprites`, podle `slot`), ten se po celý den skryje a tank se po akci vrací na totéž místo (mechanici u něj už nejsou dvakrát). Zničený tank z depa zmizí. Tank bez posádky (bez uzlu dnes) zůstává stát v depu.
Noviny Dne 38: nesmyslný blok o letadle přepsán příkazem `rewriteWorld` na téma `tanksReady` (Hale/Brandt/Wray, povzbuzení mužů); nová věta Halea o ceně letadla z `planeDown` odstraněna.
Dovětky (`kickers`) ve zprávách ze světa 17. 12. (uživatel): jen u zpráv Wraye, vůdci (Brandt, Hale) dovětek nedostávají; 7 nejasných dovětků smazáno (zbývá 9).


## 2026-12-17: klik na tank a přesun k příteli
- NASAZENO: klepnutí na tank na mapě (jedoucí i stojící v depu) otevře panel s posádkou (místa, jména, odkazy na karty vojáků, integrita). `engine/tank.js` `tanksPublic` má `crew: [{pos, h}]`, `web/src/tank-routes.js` `pick`, `web/src/ui.js` `openTank`.
- OPRAVA: „Move next to a friend“ (`engine/roster.js` `moveToFriendRaw`): nejbližší volné místo se bere jen do 40 px, dál se zkouší výměna s přilehlým vojákem (dřív až 160 px, hráč pak nestál vedle přítele, i když tam bylo místo).
- OPRAVA (Discord #bugs 16. 12.): zápisy medika o pacientovi (`medicPatientLight/Heavy`) už nejmenují část těla (ruka, rameno, ucho, noha), protože zranění vojáka má vlastní nezávislý text a hráč pak viděl „obvazuje mi ruku“ u díry ve tváři. Starší zápisy se nemění.
- Zabití se počítá jen, když zásah zabije na místě (`outright: shot`); smrt později v nemocnici/na nosítkách (`wounds`, `nocare`) střelci zabití nepřidá. Pokus o zápis `shotDied` jsem 17. 12. vrátil (nikdy by se nespustil).
- NEZMĚNĚNO / nepotvrzeno: zvuk „lopat“ u drátu Concordu (zvuk je jen syntetický `murmur`, `cart`, `truck`, žádný zvuk lopaty; bez poslechu nelze určit), krátery přes pytle (opraveno 10. 12., `settleCraters`), dlouho „vacant“ (nikdo není raněný déle než pár dní, jde o neobsazená místa).

## 2026-12-17 Místo zranění a jizvy na kartě (NASAZENO, nápad uživatele z Discordu #bugs)
- `engine/parts.js`: každé zranění má `wound.part` (head, cheek, neck, shoulder, chest, side, arm, hand, leg, foot). Text zásahu místo obvykle jmenuje, proto se místo čte z textu (`ev` v `battle.js`, `partSet`); když ho nejmenuje, je náhodné (rng podle vojáka a dne). Navazující texty (medik `medicPatient*`, ošetřen `treatedBy*`, `worsened`, `patched`) berou `{part}` z `wound.part`. Po uzdravení `wound` zmizí, takže se místo dál nepropisuje.
- `s.marks` = trvalé jizvy této generace `{p, d, k (shot/shell/raid/tank/mine/other), v (závažnost), by}`, max 14, nástupce začíná prázdný. Shard karty má `marks: [[místo, den, druh, závažnost, kdo]]`.
- Karta vojáka (`web/src/scars.js`): silueta s barevnými tečkami a seznam „místo · den · druh · kým“ (jméno střelce, u tanku jeho název).
- Starší zápisy se nemění; zranění, která už běží, dostanou místo až při prvním navazujícím textu a bez jizvy v siluetě.
- Příkaz `backfillMarks` (17. 12., jednorázově): jizvy se doplní ze zápisů „Shot by …“ tohoto života (`recFrom`), místo z textu zásahu, jen střelné zásahy (ostatní zdroje ve starých zápisech značku nemají). Vojákům, kteří už jizvy mají, se nic nemění.

## 2026-12-17 Nemesis a týdenní přehled v Gazette (NASAZENO)
- **Nemesis** (`theme.battle.nemesis` = `assign 0.3`, `boost 3`, `reach 0.12`; `engine/battle.js`): kdo je kulkou zraněn těžce nebo kriticky, dostane s šancí 30 % střelce za soupeře (`s.nemesis`, jen jeden naráz, zápis `nemesisSworn`). Když má soupeř na dostřel, jeho zásah má váhu ×3; mimo dostřel ho voják zaměří s šancí 12 % za výstřel (jinak by se nikdy nepotkali). Zásah soupeře = odveta (`nemesisRevenge`, `s.revenges`, nemesis zmizí); padne-li soupeř, vlákno končí (`nemesisGone`). Karta: řádek „Nemesis“ v sekci Scars (shard `nemesis`, `revenges`). V simulaci ~22 % vojáků má nemesis.
- **Týdenní přehled** (`engine/chronicle.js` `weeklyBlocks`): každý 7. zobrazený den (Day 42, 49 …) dva bloky v Gazette: „The week by role“ (počty rolí po stranách, role s nejmenším podílem proti druhé straně, ranění a nosiči) a „Best on the line“ (nejvíc zásahů, ošetřených, zabití, nočních raidů; čísla této generace, ne za týden).

## 2026-12-17: Bojové medaile za zranění a zabití — NASAZENO
- Přání z Discordu (#ideas-board, 8 reakcí) a souhlas uživatele s prahy. `engine/house.js` `awardCombatMedals` (volá denní tah v `engine/roster.js`), definice `theme.combatMedals`.
- Zranění (`woundsTaken` v tomto životě): bronz 2, stříbro 5, zlato 10 (Wound Clasp / Wound Stripe). Zabití (`kills`): bronz 3, stříbro 6, zlato 10 (Marksman's Cross / Star). Do `s.medals` jde jen nejvyšší stupeň každého druhu (`wound-N`, `kill-N`).
- Jen čest, žádný vliv na boj. Nástupce začíná od nuly (nedědí). Při prvním tahu dostanou medaile zpětně všichni, kdo prahy už splňují. Žádný zápis do deníku.
- Karta: řádek Medals (`web/src/keepsakes.js` `combatMedals`), obrázky `web/public/assets/medals/combat/` z `docs/mockups/medals/combat.py`. Týdenní soutěžní medaile z `docs/MEDALS.md` zůstávají nepostavené.
- Karta: jméno střelce v seznamu Scars a nemesis je klikací odkaz na jeho kartu (`web/src/scars.js`, `ui.js`).

## 2026-12-18 Místo zranění u starších zranění (NASAZENO)
- Bug z Discordu #bugs: zápis „kulka škrábla helmu a vzala kus skalpu“ a o den později „zranění na ruce se zahojilo“ (nerdyguy2407). Příčina: zranění vzniklá před zavedením míst (17. 12.) měla `wound.part` jen z losu (`pickPart`), bez `partSet`.
- Oprava (`engine/battle.js` `partOf`): dokud není `partSet`, přečte se místo z deníkového zápisu dne zranění (`partFromText`), uloží se do `wound.part` a opraví i jizvu (`marks`) téhož dne. Pak ho berou medik, ošetření, zhoršení i uzdravení. Zápisy, které už vyšly, se nepřepisují (deníky jsou nedotknutelné).
- Test: `místo zranění: starší zranění s losovaným místem bere místo z deníkového zápisu zásahu`.
- **Doplněk 18. 12. (na výslovný pokyn uživatele, výjimka z nedotknutelných deníků):** příkaz `fixWoundParts` (`engine/roster.js`, dry run `node tools/fix-wound-parts.mjs`) opravil místa zranění ve starých zápisech: 324 zápisů u 316 vojáků a 25 jizev. Mění se jen jedno slovo ve větách šablon s `{part}` v zápisech po zásahu (nejvýš 8 dní), pravé místo je z věty zásahu; věty medika o cizím pacientovi (`medicPatient*`) a zásah bez jmenovaného místa se nemění. Příkaz proběhl 18. 12. (`fix-wound-parts-1218`).
- **Nadpisy zpráv ze světa (18. 12.):** nadpis a text šablon se dřív losovaly nezávisle („Where the machine guns sleep“ nad textem o očích armády). `pickHead` (`engine/world.js`) bere nadpis s nejvíc společnými slovy s textem, jinak neutrální podle mluvčího. Už vydaný nadpis dne 40 opraven příkazem `fixHead` na „The army's eyes“.

## 2026-12-18: Družstva (Pals), NÁVRH, nic v živé hře
Hráči v jedné straně se spojí do družstev 2–8 (pole `s.pals`, ne `s.squad`, ten už je strukturální četa). Zatím hotový jen vizuál: odznak 29×33 px hry nad skupinou vojáků vedle sebe (nad helmami, mezera 4 px, nikdy přes obličeje), při plném počtu vlajka na stožáru. Ikony `art/cine/emblems_map` (52 motivů, `tools/pals-emblem.py`: 8 polí × 7 variant Trench-24, jen platné kombinace). Dev náhled `/?palsdemo=1` (`web/src/pals-fx.js`, jen `import.meta.env.DEV`); vypnuto v `?reel=` a s `?pals=0`. Čeká na souhlas: stavba mechaniky (základ, deník, zeď padlých, sdílecí karta, bonus +3 % při ≥3 vedle sebe).

## 2026-12-19: Družstva (Pals), základ v enginu (SPÍ, nic hráči nevidí)
**Stav:** `engine/pals.js` hotový a otestovaný (`npm test`), ale bez tlačítek na webu a bez pravidel Firestore: nikdo družstvo zatím vytvořit nemůže (jen ruční příkaz `{ cmd: "pals", op, handle, … }` v `data/commands.json` k zkoušce; kód pozvánky se nikam nevypisuje).
**Data:** `state.pals = { next, list: [{ id, name, faction, open, hash?, leader, members[handle], created, renamed, log[[den,text]], fallen[{name,handle,day}] }], cool{handle:den} }`, na vojákovi `s.pals` (id). Do `roster.json` jde jen `pals` na vojákovi a pole družstev bez kódu a hashe (`publicPals`).
**Pravidla:** 1–8 členů, jedna strana, 1 hráč = 1 družstvo; název 3–24 znaků (písmena, číslice, mezera, apostrof, pomlčka), filtr vulgarit, unikátní v rámci strany; otevřené (vstup z veřejného seznamu) nebo zavřené (kód 10 znaků, ve stavu jen sha256 `id:kód`); po odchodu nebo vyhození 3 dny čekání na vstup; přejmenování nejdřív po 7 dnech; velitel: vyhodit, předat velení, přepnout režim (zavření = nový kód); velitel odejde → velení na dalšího člena, prázdné družstvo zanikne; změna strany (`switchFaction`) = odchod bez čekání; padlý člen se zapíše na Zeď padlých a do deníku družstva, nástupce rodu `pals` dědí (`heir`).
**Chybí (další kroky):** web (karta vojáka, okno vytvoření a vstupu, seznam otevřených), pravidla Firestore a příkazy z profilu (`palsCmd`), převod velení po 14 dnech nečinnosti, deník a mikropříběhy, sdílecí karta, bonus +3 % u ≥3 členů vedle sebe (`battle.js` + simulace), ocenění, nášivky. Poznámka: kód pozvánky v profilu `profiles/{uid}` a odpověď hráči píše web, ne deník.

**2026-12-19 (později, PŘEPRACOVÁNO na pozvánku jménem): web a smyčka, pořád SPÍ.** Žádné kódy ani soukromé odpovědi. (1) Pozvánka jménem: vedoucí napíše IG jméno (našeptávač z vojáků vlastní strany bez družstva), pozvaný ji uvidí v okně Pals („You are invited“: Join / No), platí 7 dní, max 8 otevřených; soukromé družstvo přijme jen pozvaného; po vstupu se ostatní pozvánky hráče zruší. (2) Hledání: seznam otevřených družstev vlastní strany, filtr (název, vedoucí, člen), řazení (nejvíc členů / nejnovější / A–Z), x/8, plná jsou označena. (3) `web/src/pals-ui.js`: JEN dev (`/?palsui=1` v paměti, `?palsui=live` skutečné odeslání); v živé hře se tlačítko nezobrazí. (4) `engine/pals.js` `runCmd` `op|arg|arg:den` (create, join, invite, decline, leave, kick, lead, open, rename), platí den nebo včerejšek. (5) `ingest/poll-comments.mjs` čte z profilu jen `palsCmd` (ve veřejném stavu jen otisk `s.palsSeen`), nic nezapisuje zpět. (6) `firestore.rules`: do `hasOnly` přidáno jen `palsCmd` (regex na tvar příkazu).
**Před nasazením hráčům je nutné:** pravidla Firestore (`firestore.rules` `profiles`): do `hasOnly` přidat `palsCmd` (regex `^[a-z]{3,6}(\|[A-Za-z0-9 '\-.]{0,40}){0,2}:[0-9]{1,5}$`), `palsReply`, `palsInvite` (smyčka je zapisuje přes admin, ale hasOnly platí na celý dokument při zápisu hráče); web: číst `palsReply`/`palsInvite` z profilu (kód pozvánky musí vedoucí vidět i později, ne jen hned po vytvoření), zapnout tlačítko příznakem v `theme.json`; ověřit běh `deploy-rules`. Teprve potom nechat hráče zkoušet.


## 2026-12-19: vzdálenost výstřelu ve zprávách střelce (NASAZENO)
- `shotHit` šablony „took the shot at … yards“ a „wrote the range … yards“ mají proměnnou `{range}` (`shotRange` v `engine/battle.js`): ostřelovač 250–800 yardů (historické maximum účelné palby puškou ~800), ostatní role 100–400. Dřív pevných „400“ a „380“. Starší zápisy v deníkách se nepřepisují.

## 2026-12-20: zimní závod o zásoby, sdílecí karta (PŘIPRAVENO, VYPNUTO)
- Sdílecí karta (`web/src/share.js`, `winterOn(theme)`) zůstává původní (medaile, statistiky, stužky), mění se jen spodní výzva: rudý pruh „WINTER SUPPLY · NEW SOLDIER = 1 CRATE“, „BECOME A SOLDIER TOO“, „COMMENT CONCORD OR HEGEMONY ON @mudandiron“ (@mudandiron písmem VT323, ve Silkscreenu vypadá @ jako jiný znak). Zapíná `theme.winterSupply.enabled` (výchozí false, `until` 25. 12. 00:00 UTC), v DEV náhled `?winter=1`. Po konci se sama vrací původní karta.
- Zbytek závodu (počítadlo beden, bonus na přežití na týden, achievement, zápis na Štědrý den, texty v novinách) zatím NENÍ postaven; čeká na pokyn uživatele.

## 2026-12-20: zimní závod o zásoby, engine (PŘIPRAVENO, NESPUŠTĚNO; spouští jen příkaz winterStart)
- **Průběh:** příkaz `{ id, cmd: "winterStart", end: "2026-12-24" }` v `data/commands.json` zapíše `state.winter` (základ = počty vojáků po stranách). Bedny strany = noví vojáci od startu (nástupci padlých se nepočítají, stejně jako u závodu o kóty). Bez příkazu je `engine/winter.js` nečinný, stávající závod o kóty se nemění. Přesné hodnoty z `theme.winterSupply` (`need` 100, `days` 7, `cut`).
- **Noviny:** do konce denní řádek „The parcel wagons“ s počty beden (routine). Rozkazy maršála a presidenta a Wrayův článek jsou téma `winterSupply` (`story.world.topics`, multi); vydá se příkazem `worldTopic` (v textech žádný Instagram; Barrowport a Weybridge vynechány, balíky z Oakhavenu, Reedbrooku, Larkspuru, Bramwellu a nádraží Aldermere podle `CITIES.md`).
- **Konec (tah 24. 12. po 12:00 UTC):** zpráva „The parcel wagons are full“, každý živý voják dostane zápis o balíčku (3 varianty na stranu, deníky se jen přidávají), vítěz (víc beden) medaili `winter-supply` (obrázek `assets/medals/winter-heg|con.png`, štítek Winter na kartě) a větu o stužce v zápisu. Remíza = bez medaile.
- **Bonus na přežití (7 dní od dalšího dne):** riziko smrti raněného za noc × (1 − cut × naplnění vozů strany), kritický cut 0,30, těžký 0,20 (20. 12. zvýšeno na pokyn uživatele, hráčům se číslo neukazuje); naplnění = min(1, bedny / 100). Napojeno na `dieOf` v `engine/roster.js` (`winterDie`).
- **Web:** počítadlo „Winter Supply“ v panelu deníku (bedny po stranách + návod) a výzva na sdílecí kartě, jen dokud `roster.winter` běží (po konci se sama vrací původní karta).

## 2026-12-20: oprava sdílecí karty s výzvou Winter Supply
Chyba: s výzvou je tabulka statistik nižší (`bottom = H − 330`), u vojáků s delším textem nad ní (pes, dlouhý název jednotky) vyšla políčka jen ~76 px a hodnota (font 52 px) se u spodního okraje useknula. Oprava v `web/src/share.js`: velikost i svislá poloha hodnoty se řídí výškou políčka (`min(52, rh − 44)`). Bez výzvy se karta nemění.

## 2026-12-21: Pals, znak družstva, řazení tlačítky, tečka u pozvánky (pořád SPÍ, jen DEV náhled)
Znak družstva = motiv (53 ikon `web/public/assets/pals/icons`) + barva pole (8); ukládá se jako `emblem: "motiv-barva"` (`engine/pals.js` `cleanEmblem`, `defaultEmblem`, `emblemPals`). Hráč ho vybírá při založení v okně Pals (mřížka symbolů + barevné čtverečky + náhled), velitel ho může změnit tlačítkem „Change badge“ (příkaz `emblem|motiv-barva`; při založení `create|Název|closed.motiv-barva`, regex pravidel Firestore se nemění). Řazení při hledání družstev jsou tlačítka ve stylu hry (ne rozbalovací seznam). Tečka u tlačítka Pals na kartě se ukáže, když na vojáka čeká pozvánka (`roster.pals[].invites`). Bonus za družstvo se hráčům nikde nezobrazuje ani nepíše. Odznak na mapě ještě používá ukázkové obrázky.

### 2026-12-21: Pals, karta družstva se sprity a přesun k veliteli (DORMANT, DEV `?palsui=1`)
- Karta družstva ukazuje členy jako dlaždice: sprite vojáka (role, pohled zepředu), jméno, @handle, hvězda u velitele, prázdná místa čárkovaně. Velitel má u ostatních „Send out“ / „Give command“.
- Kdo vstoupí do družstva (`join`), se hned přesune vedle velitele (`moveToPals` v `engine/roster.js`, bez 3denní lhůty a bez `moveDay`), do deníku zápis „You joined your squad…“. Zapojeno v `ingest/poll-comments.mjs` (ruční `pals` i `palsCmd`). Bonus za družstvo není postavený a hráčům se nikdy neukazuje.

### 2026-12-21: Pals ZAPNUTO (`theme.pals.enabled = true`), NASAZENO
- Tlačítko Pals v horní řadě karty (House, Pals, Share) vidí jen přihlášený majitel živého vojáka; panel se otevře pod řadou. `?palsui=1` = náhled v paměti pro kohokoli (nic se neodesílá).
- Žádost se před odesláním zkontroluje proti skutečnému soupisu (`roster.pals`) a odmítnutí se vysvětlí hned; teprve pak `palsCmd` do profilu, smyčka ho vyřídí do ~5 min (`ingest/poll-comments.mjs`). Pravidla Firestore s `palsCmd` jsou nasazená od 19. 12.
- Pozvánka: velitel soukromého družstva zadá jméno, pozvaný vidí zlatou tečku u Pals a v panelu Join / No; platnost 7 dní. Vstup = přesun k veliteli. Bonus družstva NENÍ postavený a hráčům se nikdy neukazuje. Vypnutí: `pals.enabled = false`.

### 2026-12-20: Ošetření v deníku jen od medika poblíž (NASAZENO, Discord #bugs)
- Hráči hlásili, že jim obvazuje ruku medik z druhého konce mapy (zápis o pacientovi a „treatedBy“ v deníku raněného). Osobní zápisy (`medicPatient*`, `treatedBy*`) teď píše jen medik do `roles.range × 2` (x) od raněného; péče, XP a počty ošetřených se počítají jako dřív. Bez medika poblíž se zápis vynechá.

## 2026-12-21: Rodová puška (NÁVRH, nic nepostaveno, pokyn uživatele)
- **Komu:** jen patroni Field Post a Officers' Mess (poznají se podle příkazů `support` + `dog`; War Bonds, tedy jen stužka, ji nedostává).
- **Podmínka:** v rodu (`family`, stejný handle) padlo 5 předchůdců. Pátý padlý zbraň ještě nedává, dostane ji až 6. voják rodu (`generation ≥ 6`). Počítají se padlí v rodu, ne generace po sobě.
- **Zápis:** při nástupu 6. vojáka jednou zápis do deníku: ostatní vojáci mu předali pušku po jeho předkovi (5. padlý); do novin jen čísla, žádné jméno.
- **Zbraň:** vždy PUŠKA pro všechny role (role se mění, zbraň patří rodu). Unikátní kombinace losuje hra podle rodu (dřevo pažby, kování, opotřebení; vzor `engine/dog.js`). Dědí se na nástupce. Přestup k druhé straně (`switchFaction`) nemáme, ale zbraň by zůstala.
- **Vývoj:** kills se kreslí jako zářezy na pažbě (v kódu, ne sprity), úrovně vzhledu: čistá → zářezy → mosazný pásek (~10 kills) → kování a rytina (~30 kills). Přesné hranice upřesnit při stavbě.
- **Web:** box „Family weapon“ v kartě vojáka, jen pro majitele patrona s odemčenou zbraní (jako box Pals); obrázek zbraně, kolikátá v rodu, počet kills.
- **BONUS K AIM: ŽÁDNÝ (rozhodnutí uživatele 21. 12.); jen vzhled a příběh.** Později jen se simulací a souhlasem.
- **Grafika:** náhled `marketing/mock/family_weapon_mock.py` (hrubá kresba v kódu, jen pro koncept); finální sprity v PixelLabu po archech (8 kusů za 6 generací), až po souhlasu s náhledem.
- Rodová puška (2026-12-21): sprity bez bodáku (bodák se nasazuje jen v útoku, uživatel 21. 12.); hotové sprity `art/weapons/` (heg_*, con_*), zdrojové archy `art/cine/rifle_heg_e.png`, `rifle_con_f.png`.
- **Rodová puška, kills jako odkaz (uživatel 21. 12.):** při předání zbraně (6. voják) se do ní přepíšou kills 5. padlého (`weapon.base` = kills toho, po kom se zbraň dědí, `fallen[4].kills`). Při každém dalším úmrtí v rodu se kills padlého připočtou (`base += prev.kills`). Zobrazený počet = `base` + kills živého vojáka. Zbraň tak nese historii rodu, nástupce na ní zářezy předka už má.
- **Kapacita zářezů na pažbě (naměřeno 21. 12. na spritech z PixelLabu):** tally po pěti (4 svislé + šikmá) ve dvou řádcích: Hegemonie ~25–30, Concord ~20 zářezů; hustší tally (1 px rozestup, 3 řádky) odhadem ~45–50. Nad kapacitu: mosazný pásek a číslo „+N“ v boxu karty. Dnes má nejvíc kills voják 12 (rod 12), takže kapacita stačí.
- **Sprity (hotové, PixelLab, bez ručních úprav):** Hegemonie `art/weapons/heg_*` (dlouhá puška, 246 px), Concord `art/weapons/con_*` (lehká puška se zásobníkem, 192 px = 78 % Hegemonie); archy `art/cine/rifle_heg_e.png`, `rifle_con_g.png`; střih `tools/cut-rifles.py`.

### 2026-12-21: Rodová puška, engine a karta POSTAVENÉ, VYPNUTÉ (`theme.weapon.enabled = false`)
- `engine/weapon.js`: `dueWeapon` (patron se psem, `fallen.length ≥ needFallen` 5, ještě nemá), `inheritWeapon` (kills padlého se připočtou do `weapon.base`), `weaponKills`. Varianta pažby (0–3) se losuje podle handle rodu (stálá, náhodná), `since`, `base` = kills 5. padlého a pozdějších. Bez bonusu k boji.
- `soldier.js heir()`: puška se zdědí, nově ji dostane 6. voják patrona se psem (deník `story.weaponGift`, 5 šablon); `dog.js grantDog`: patron, kterému už zemřelo 5, ji dostane hned po udělení psa. `roster.js`: `weapon: { variant, since, kills }`.
- Web: `web/src/weapon-art.js` (sprite `web/public/assets/weapons/*` + zářezy tally po pěti v kódu, ~30 zářezů se vejde u obou stran), řádek „Family rifle“ v rodinné části karty (vidí ho všichni, jako psa), zapíná `theme.weapon.enabled`. Test v `engine.test.js` (116 testů).
- Zapnout až se souhlasem uživatele: `theme.weapon.enabled = true`.

### 2026-12-21 (změna, uživatel): rodová puška se losuje při smrti, ne napevno u 5. padlého
- **Pravidlo:** patron se psem (Field Post / Officers' Mess), kterému v rodu zemřelo aspoň 5 vojáků, má při KAŽDÉ další smrti předka šanci 20 % (`theme.weapon.chance`), že nástupce dostane pušku po něm. Kdo ji nedostane, zkouší znovu při další smrti. Losuje se stálým rng podle handle a generace (`engine/weapon.js dueWeapon`).
- **Zpětně nic:** žádný patron nedostane pušku hned po zapnutí. Teprve při příští smrti (po tahu) se zjistí, jestli ji dostal. `grantDog` pušku už nedává.
- Kills padlého, po kterém puška přešla, se přepíšou do `weapon.base`; další předci je přidávají (`inheritWeapon`).
- **Zářezy (web/src/weapon-art.js):** tally po pěti sleduje sklon pažby (posun podél osy pažby, čárky lehce nakloněné), kreslí se jen tam, kde se skupina celá vejde do spritu; kapacita 20–25 zářezů podle pažby. Nad kapacitu se kreslí jen to, co se vejde.

## 2026-12-21 Vánoční výzdoba zákopů (ZAPNUTO 21. 12., `theme.xmas.enabled=true`)
Stromky (1 na 50 vojáků strany, jen na sněhu těsně za zákopem), svíčky/lucerny rozhozené zvlášť cik cak, věnec a girlanda u krytů DUGOUTS; svíčky blikají teplým světlem. Náhled na živém webu `/?xmas=1`. Zapnout na Štědrý den.

## 2026-12-21 Pals: žádná čekací lhůta po odchodu z družstva (NASAZENO)
Uživatel: hráči mají přecházet mezi družstvy kdykoli. `PALS.cooldownDays` 3 → 0 (`engine/pals.js`); web už lhůtu zná z `palsCool` (po této změně se nikdy neposílá). Důvod: kyrie_eleisson nemohla založit družstvo hodinu po odchodu a web to tiše potvrdil.

## 2026-12-21 Audit tichých selhání (web → fronta)
Příčina chyby kyrie_eleisson: web ověřuje akce vlastní kopií stavu (`mockState` v `web/src/pals-ui.js`), která nebyla úplná (chyběla lhůta po odchodu `cool`, u přejmenování `renamed` bylo -99), takže předem „potvrdil“ příkaz, který smyčka odmítla bez zprávy. Opraveno: `renamed` je ve veřejných datech, smyčka u každého příkazu družstva ukládá výsledek (`s.palsRes`, v rosteru), web ho ukáže hráči („Your last order was refused: …“). Pravidlo: každá akce z webu s odmítnutím musí mít buď úplnou kontrolu na webu, nebo vrácený výsledek z fronty.
Zbývá (nahlášeno uživateli): žádost o roli `p.role` se zpracuje při každém běhu smyčky znovu (bez otisku `*Seen`), `tankWish` a `stance` nevracejí výsledek na web.

## 2026-12-21 Převelení: lhůta 3 dny (NASAZENO)
Uživatel: 7 dní bylo moc. `TRANSFER_COOLDOWN` 7 → 3 (`engine/roster.js`), texty na kartě (`web/src/ui.js`) „3 days“. Žádost o roli z profilu se teď vyřídí jednou na zápis profilu (`s.roleSeen`, `ingest/poll-comments.mjs`), ne při každém běhu smyčky.

## 2026-12-21: Místo zranění, rozpoznání slov (Discord #bugs) — NASAZENO
`engine/parts.js` `WORDS` nepoznalo „forearm“, „shin“, „heel“, „collarbone“, „palm“, „knuckles“ ani množná čísla („hands“, „legs“, „feet“, „arms“). Text zásahu pak místo nenašel, `wound.part` se vylosoval a navazující zápisy a uzdravení se rozešly (hráč: „střelen do nohy, deník píše předloktí“; „škrábnutí hlavy, zahojila se ruka“). Regexy rozšířeny o tato slova a nepovinné množné číslo, `neck|throat` opraveno (chybělo seskupení). Starší zranění se nepřepisují. Otevřené z Discordu: „Move next to a friend“ nedá hráče těsně vedle, i když je místo; zápis o setkání se vojákem „13 zákopových ohybů“ daleko; ošetření medikem z W-F3 daleko od zraněného; Pals: vytvoření družstva po 6–7 min nic neudělalo, hráč přidán do cizího družstva a po reloadu zpět (část vyřešena zrušením limitů 21. 12., ověřit).

## 2026-12-21: Pals, opakovaný stejný příkaz se tiše zahazoval (Discord #bugs) — NASAZENO
Smyčka vyřizuje příkaz `palsCmd` jednou podle otisku jeho textu (`s.palsSeen`), proto druhý stejný pokus („create|Název“, „join|id“ po odchodu) vypadl bez odpovědi („zkusil jsem to dvakrát a nic“). Web teď k příkazu posílá `palsN` (čas), otisk = text + `palsN`; příkazy bez `palsN` mají otisk jako dřív, takže se uložené staré příkazy znovu nespustí. Pravidla Firestore povolují pole `palsN` (celé číslo). Ověřit: po nasazení pravidel (`deploy-rules` success) a webu vytvořit družstvo, odejít a vytvořit totéž znovu.

## 2026-12-21: Pals, web si pamatuje čekající příkaz a ukáže odpověď fronty — NASAZENO
Hráč dřív po odeslání viděl jen místní náhled, který po zavření karty zmizel („přidá mě do družstva, kde nejsem, po reloadu zpět“). Teď: `sendPals` vrací číslo příkazu `n`, smyčka ho zapíše do `palsRes.n`, web si čekající příkaz uloží (`localStorage palsPending`, 20 min) a po otevření karty znovu ukáže místní pohled, dokud fronta neodpoví. Odpověď: „The front confirmed your order.“ nebo „The front refused your order. <důvod>“; bez odpovědi po 20 min: výzva zkusit znovu.

## 2026-12-22: Vánoční příměří (uživatel: 24.–25. 12., dva dny) — NASAZENO (zapnuto, běží `state.day` 46–47 = 24. 12. 13:00 UTC až 26. 12. 13:00 UTC)
- `engine/truce.js`: `theme.truce = { enabled, days: [od, do] }` jsou hodnoty `state.day`, kdy příměří běží (web kreslí zápasy); tah, který příměří uzavírá, má číslo o 1 vyšší (`silentTick`). Během něj `battleTick` nic nestřílí: žádný zásah, bombardování, děla, mina, tank, plyn, raid ani drát (přihlášky se odloží na první den po příměří); pilotní vzlety a souboj komentářů (granáty) se také vynechávají. Zotavení a péče o raněné běží dál. Testy 116/0.
- Sprity: první sada (start `walk_east_0`, z boku) ZAHOZENA 22. 12. odpoledne, nahrazena sadou z předního pohledu (níž).
- Zbývá: texty deníku (24./25.), zprávy v novinách (generálové proti bratříčkování, Wray neutrálně), kresba zápasů na mapě (`web/src/truce-fx.js`: skupiny z přední linie vyjdou do země nikoho, míč s fyzikou, stání/kouření/ukazování/smích), Day reel 44/45, zapnutí příznaku.
- 22. 12. doplněno: texty deníku (`theme.truce.lines`: eve / day / back, každý zdravý voják 1 zápis, bez zájmen, bez jmen nepřítele), noviny (`theme.truce.news`: Wray neutrálně, Brandt zakazuje bratříčkování, Hale vyzývá držet linii a tvrdí, že Hegemonie využila ticho; každý po svém), mapa `web/src/truce-fx.js` (zápasy s fyzikou míče, kroužky s mluvením, smíchem, ukazováním, dárky a oslavou). (Původní věta „0 padlých během příměří“ byla mylná: 3 + 2 starší ranění zemřeli; opraveno níž.)
- **Revize 22. 12. (uživatel):**
  - Sprity `rest, talk, laugh, point, smoking, cheer, kick, jog, mug, music, hat` + důstojník `whistle`: start ze schváleného předního pohledu bez pušky (`hegemony@grenade_south_7`, Concord z `tr_rest`), 29 generací. Směr east/west = strana gesta, tělo je vždy zepředu. Míč ani kouř nejsou ve spritu.
  - Mapa po dnech (`stage`): od 24. 12. 13:00 UTC zápasy, lucerny, řeč, kouření, harmonika; od 25. 12. 13:00 UTC zápasy, společný pohřeb, důstojníci. Skupiny se vyhýbají drátěným překážkám (`wireFx.hogs`). Náhled `/?truce=1`, `/?truce=2`.
  - Během příměří není nikdo zasažen ani nově raněn. **Na starší rány a v nemocnici se umírá normálně** (uživatel 22. 12.; nanečisto 3 a 2 mrtví). Proto Wray píše „nobody new was hit“, ne „žádná jména“.
  - **Zápasy oba dny** (od 24. 12. 13:00 UTC), pohřeb a důstojníci od 25. 12. (uživatel).
  - **Zpěv v zákopech** (`SONGS` v `web/src/truce-fx.js`, `sing` v `sound.js`, animace `sing` = 2 generace): strany se střídají, Hegemonie hornická z Kaltmarku (20 s), Concord lodnická z Fenwicku (22 s), mezi nimi 2,5 s ticha; první začíná zákop, na který se hráč dívá. Zpívají skuteční vojáci první linie (pěšák, kulometčík, ženista, spojař), nad nimi noty. Melodie i slova vlastní, slova v novinách 25. 12. („What they sang“). Slyšet jen se zapnutým zvukem.
  - **Harmonika** (`HARP`, `harp` v `sound.js`): vlastní písnička 21 s s akordy, hraje, když je její skupina v záběru; sbor a hovor pak mlčí.
  - **Fotbalisté blikali** (uživatel 22. 12.): stav se měnil po snímcích (272 změn animace a 132 otočení na hráče za minutu). Teď drží cíl, stav i směr (45 a 0,5). Každý nový pohyb postav potřebuje hysterezi a změřit počet změn stavu.
  - **Ticho zbraní na mapě:** pušky, granáty, světlice, děla, tanky (stojí v depu), bunkry, týlové baterie, obzor i palba po letadlech. Ověřeno: 40 s bez jediného výstřelu, bez příměří 33.
  - Písaři a Brandtova hrozba jsou jen příběh, bez herního účinku (uživatel).
  - Barvy sady Concordu převedené na olivovou schváleného vojáka (`tools/fix-concord-olive.py`).
  - Noviny: fáze `before` (24. 12.), `eve` (25. 12.), `day` (26. 12.), `back` (27. 12.), titulky `theme.truce.titles`; v těchto vydáních se nelosuje „News from the world“ (vůdci už mluví).
  - Sazba novin (`web/src/ui.js`, `style.css`): článek nad 420 znaků má vlastní dva sloupce přes celou šířku, čte se zleva doprava; kratší se smí zalomit (dřív `break-inside: avoid` přesunul celý článek vpravo). Číslo na začátku nemá iniciálu.

### 2026-12-22: Rodová puška, kontrola před zapnutím (stále VYPNUTÁ)
- 8 z 9 patronů, kteří by ji mohli dostat při příští smrti, má vojáka bez kills: puška by přišla s 0 zářezy a deník by mluvil o zářezech. `heir()` teď u pušky s `base` 0 vybírá jen šablony bez „mark/notch“; karta píše „No marks on the stock yet.“; ze šablony `weaponHeir` zmizelo „last week“ (nemusela to být pravda).
- Ověřeno na kopii živého stavu (smrt 5 patronů, šance 100 %) a na kartě v prohlížeči na velikosti mobilu.
- **ZAPNUTO 22. 12.** (`theme.weapon.enabled = true`, uživatel: „patroni teď mají tuto možnost“). První losování při smrtích v novinách 23. 12. Návrh postů: `marketing/drafts/family-rifle.md`.

## 2026-12-22: Společné příhody v deníku jen se sousedem (NASAZENO, Discord #bugs)
`comrade` v `engine/roster.js` bral ve 30 % kohokoli z celé fronty, jinak kohokoli ze sektoru, a druhému se příhoda nezapsala, když už ten den zápis měl. Nově jen voják do 160 px (`MATE_RANGE`), nepřítel do 320 px naproti (`FOE_RANGE`), a jen kdo dnes ještě zápis nemá. Měření na jednom vydání: největší vzdálenost 16 498 → 160 px, zapsáno oběma 42 ze 133 → 107 ze 107. S družstvy to nesouvisí. Starší zápisy se nemění.

## 2026-12-22: Tichá selhání žádostí z webu, 2. kolo (NASAZENO)
- **Odpověď fronty u družstev se nikdy neukázala:** `palsRes` je v dávce karty, web ho hledal v rosteru (chyba opravy z 21. 12.). Teď `palsLog` (posledních 12 výsledků) z dávky; otevřená karta se ptá každých 45 s.
- **Dva příkazy družstva během 5 minut:** v profilu bylo místo na jeden, první se ztratil. Teď fronta `palsQ` („číslo#příkaz:den“, max 12).
- **Zápis během zpracování smyčky** se ztratil (`profilesSyncedAt` = čas po zpracování). Teď se čte s překryvem 3 min.
- **Přesun k příteli:** výsledek `moveRes`, karta ukáže důvod odmítnutí a hned dovolí nový pokus (dřív 2 dny „rozkaz čeká“). Vstup do družstva bez přesunu k veliteli karta vysvětlí.
- **Přihláška RAID/WIRE/MASK:** odmítnutí `signupRes` (dřív karta tvrdila, že je na seznamu).
- **Role:** stará žádost se opakovala při každé změně profilu (dopis, postoj). Teď číslo `roleN`. Raněnému karta říká, že převelení čeká na návrat.
- **Nástupce** dědí značky vyřízených žádostí (dřív se u něj mohly provést znovu).
- **Tank:** tlačítko „✕ Cancel tank request“ (dřív „Tank seat requested ✓“).
- Pravidlo: výsledek žádosti patří do dávky karty (`records/N.json`) a web ho musí číst odtud; po opravě vždy ověřit v prohlížeči, že se odpověď ukáže.

## 2026-12-22: Rodová puška při KAŽDÉ smrti (NASAZENO, oprava pro uživatele)
`theme.weapon.needFallen` 5 → 1: patron se psem má při každé smrti svého vojáka, už od první, šanci 20 %, že nástupce dostane jeho pušku. Podmínka 5 padlých byla omyl (starší zápisy výše neplatí). Kdo pušku má, dědí ji dál vždy. Dvě šablony deníku upravené (nemluví o více předcích). Nikdo ji zatím nedostal, první losování v novinách 23. 12.

## 2026-12-22: Rodová puška, vzpomínky na předky (NASAZENO, nápad uživatele)
Živý držitel pušky má každý den šanci 15 % (`theme.weapon.memoryChance`, asi jednou týdně) na zápis, ve kterém si s puškou vzpomene na předka (`weaponStories` v `engine/weapon.js`, 21 šablon `weaponMemory*` ve `story.json`: obecné, zářezy předka, den jeho smrti, dva předci, raněný). Vzpomíná jen na toho, kdo pušku opravdu nosil (`weapon.from`); jméno, den i počet zářezů jsou z historie rodu. Ne v den převzetí.

## 2026-12-23 · Příměří: CHRISTMAS = voják vyleze ze zákopu (NASAZENO, zapne ho reel-christmas 23. 12. večer; uživatel: přihlášky už den předem, vojáci vylezou po 24. 12. 13:00 UTC, počet už v novinách 24. 12.; raněný je na listině a vyleze, až ho medici pustí)
- Uživatel: ven mají vyjít jen vojáci těch, kdo to napíšou do komentáře, jako u wiring party. Položka fronty s `"truceCall": true` otevře výzvu (`engine/truce.js`, `state.truceCall`), platí po celé příměří a projeví se do dalšího kola smyčky, nečeká na noviny.
- Heslo CHRISTMAS pod tím postem kdekoli v komentáři, jinde jen v komentáři do 3 slov. Nováček píše „CONCORD CHRISTMAS“: narukuje a jde ven rovnou. Raněný nemůže (bot to napíše), nezvěstný se vrátí.
- Mapa: přihlášení nahradí bezejmenné postavy, další dostanou vlastní skupinky poblíž svého zákopu (zkoušeno s 480). Klepnutí otevře kartu, hvězda i pes jdou s nimi, jejich místo v zákopu je prázdné. Dev náhled `/?truce=1&truceout=500`.
- Bez rizika a bez výhody: jen zápis v deníku (`theme.truce.out.lines`) a počet za strany v novinách (`theme.truce.out.news`).

## 2026-12-23 večer · Příměří začíná už 23. 12. 21:00 UTC (NASAZENO, pokyn uživatele: vojáci mají vylézat hned po přihlášce)
- `theme.truce.days` [45, 47], `from` 2026-12-23T21:00Z; konec beze změny 26. 12. 13:00 UTC. Tah 24. 12. je už bez boje (nikdo nepadne za noc 23./24. 12.).
- Vydání: 24. 12. Wray a lucerny (eve), 25. 12. zákazy obou štábů (nová fáze mid, dřívější before), 26. 12. zápas a popření (day), 27. 12. návrat do boje (back).

## 2026-12-24 · Příměří: nové písně a hroby po celou dobu (NASAZENO, uživatel)
- Písně (`web/src/truce-music.js`): místo temné mollové písně Hegemonie dvě vlastní melodie v dur, valčík na slova z novin; sbor, kytara, zvonky, dozvuk. Složí se jednou v prohlížeči, nic se nestahuje. Žádná koleda.
- Mapa: společný pohřeb, zápasy, harmonika i lucerny jsou vidět po celé příměří (dřív hroby až od 24. 12. 13:00 UTC a harmonika jen do té doby).

## 2026-12-24 · Příměří: lepší deníky pro ty, kdo vyšli ven (NASAZENO, uživatel)
- `truceDiary` (engine/truce.js), texty `theme.truce.out.diary` (eve/mid/day/back). Kdo napsal CHRISTMAS a je zdravý, má zápis o 3 částech: cesta ven, setkání se skutečným hráčem z druhé strany (jméno, domov, řemeslo z jeho karty), další činnost. Ostatní mají dál jednu větu.
- Dvojice (`state.truceCall.pairs`) má v deníku tutéž scénu a drží celé příměří; poslední den loučení, 27. 12. krátká vzpomínka (jen kdo ten den nebyl v boji). Když je na jedné straně víc lidí, má přebytečný voják scénu jen ve svém deníku.
- Noviny 24. 12.: střelba přestala večer 23. 12.; odpoledne se střílelo vedle (vydání nemá žádné zásahy); pohřbívání začalo ráno 24. 12. a pokračuje do 26. 12.

## 2026-12-24 · Oprava: tlačítko „Request a tank seat / Cancel tank request“ (NASAZENO)
- Od 17. 12. nedělalo nic (žádost ani zrušení): `ui.js` měl dvě funkce `openTank` a druhá první přepsala. Nově `openTankWish`; test hlídá duplicitní jména funkcí ve `web/src`. Komentář TANK fungoval celou dobu.

## 2026-12-27 · Noční raid je vidět na mapě (NASAZENO, projeví se s příštím postem `raid: true`)
- **Podnět uživatele:** „chtěl bych, aby bylo vizuálně vidět, že jsou venku“ (jako wiring party a příměří).
- Kdo se přihlásí (komentář RAID nebo tlačítko na kartě), do ~5 minut zmizí ze zákopu a je venku přímo před NEPŘÁTELSKÝM zákopem (první řada už za jeho drátem), až do vyhodnocení v novinách. Skutečný voják hráče: hledání, klepnutí i karta ho najdou venku, stav na kartě „Out at the enemy trench tonight (night raid)“. Pes čeká na stanovišti.
- **Úprava téhož dne odpoledne (uživatel: „jak se plazí, je nudné“): přestřelka.** Přískok k nepříteli, 2–3 výstřely vstoje (záblesk, stopovka, zvuk), přeběh, další výstřely nebo asi v každém osmém kole granát před nepřátelský násep, zpátky a zalehnout; obránci zákopu střílejí zpátky, nikdo tam neumírá.
- Mezi tím u země čelem k nepříteli (ne z boku, uživatel): Hegemonie se plazí `crawl_south`, Concord `creep_north` (nový sprite zezadu; starý `crawl_north` je pohled shora); pod světlicí všichni v okolí 4 s leží bez hnutí. Vyhýbají se překážkám, vodě, vrakům. Místo je dané pořadím přihlášek, takže další přihlášky nikoho neposunou.
- Jen vzhled: pravidla raidu, šance ani ztráty se nemění. `engine/nightraid.js` `raidOut`, `roster.raidOut`, `web/src/raid-fx.js`, dev náhled `/?raidout=0:250,1:250`.

## 2026-12-27 · Oprava: svíčka v rodu šla „zapálit“ znovu (NASAZENO)
- Hráč na Discordu (#bugs): po zavření a novém otevření rodu tlačítko znovu nabízelo zapálení svíčky. Účinek (5 %) se nikdy nesčítal, šlo jen o zobrazení. Tlačítko teď do dalších novin ukazuje „Candle burning“ a je neaktivní (`web/src/house.js`, `isLit` v `cemetery-map.js`).

## 2026-12-27 · Přesun ke kamarádovi: pravdivý zápis, když je vedle plno (NASAZENO)
- Kontrola 50 přesunů od Day 42: 24 stojí do 40 px od kamaráda; u dalších bylo okolí plné hráčů s účtem (ty hra bez ptaní nepřesouvá), a tak dostali nejbližší místo dál. Deník přesto psal „beside“. Nad 70 px teď píše, že místa vedle byla plná a voják dostal nejbližší možné. Pravidla přesunu se nemění.

## 2026-12-28 – Rodiny: příbuzní na sebe navazují (pro nové nástupce)
- **Bylo:** vztah nástupce se losoval náhodně z 5 slov (každé 20 %), bez ohledu na předchozí. Z 2 455 rodů s nástupcem mělo 68 tři a víc otců v řetězu, 101 rodů dvakrát stejné křestní jméno. Tři texty nástupce měly vztah obráceně („I am Felix's father“ místo „son“).
- **Teď** (`engine/family.js`): bratr 30, starší bratr 30, bratranec 26, strýc 9, otec 5 (váhy); nejvýš 6 bratrů v řadě, o generaci dolů (otec → syn nebo strýc → synovec) nejvýš 1× za rod; chlapecké povolání (…boy, apprentice, student) nemůže být otec. Křestní jméno se v rodu neopakuje. Texty používají `{kin}` = kým je nástupce pro padlého.
- **Kreslený rodokmen NASAZEN podruhé (28. 12. odpoledne):** první verze (s domyšlenými příbuznými) mátla („dva otcové“) a byla zahozena. Nová (`web/src/family-tree.js`, výpočet `familyTree` v `engine/family.js`) nikoho nevymýšlí: řady podle generací vůči DNEŠNÍMU vojákovi, u každého kým mu byl (otec, strýc, bratranec, prastrýc…). Otec i děd vyjdou nejvýš jednou (test projde všech 7 776 kombinací). Tři a víc generací výš (jen staré rody) = „elder kin“. Obrázek je klikací a dá se sdílet. Karty mají vždy stejnou velikost, nejvýš 3 vedle sebe, žádná osamocená na konci, tři a víc generací výš je jedna skupina „The Elders“ (`treeLayout`, test hlídá všechny délky rodu do 21).

## 2026-12-28 – Tank na nočním raidu (NASAZENO, pokyn uživatele)
- **Kdo:** velitel tanku napíše pod raid TANK nebo RAID, nebo stiskne tlačítko na kartě. Jeden tank za stranu (kdo dřív). Ostatním z osádky bot odpoví, ať to napíše velitel. U jednostranného raidu jen útočící strana.
- **Co dělá (upraveno týž den po ověření, uživatel: „raid se chová jinak než fronta a navíc je to tank“):** jede k uzlu, kde jde nejvíc raiderů, a platí pro něj pravidla fronty (`tankDay`): potrhá drát, střílí, obránci na něj házejí svazky granátů, může shořet a osádka má svůj osud (padlí, ranění, vrak na mapě, zápis tomu, kdo ho zastavil). Tma mění jen násobky `theme.tanks.raid`: palba ×0,6, hod ×0,8, dělo ×0,5. Bez souboje tanků, bez nehody s vlastními a bez svědků. Kdo napsal DEFEND, hází 4× pravděpodobněji.
- **Krytí:** jen raideři do 600 px od tanku (zhruba 13 ze 150): šance vyhrát ×1,2, zásah na cestě zpět ×0,6. Když tank shoří, cestu zpět už nekryje. Druhý den nevyjede.
- První verze (nasazená jen 28. 12. odpoledne, žádný raid s ní neproběhl): tank nešel zničit a kryl do 1 600 px.
- **Simulace** (`node tools/sim-raid-tank.mjs`, přihlášky skutečnými komentáři, 8 běhů obou stran + 3 a 3 jednostranné): zabití raiderů Hegemonie 62 → 65, Concord 60 → 61; nevrátilo se 17,5 → 17,3 a 16,8 → 16,2; padlí za den beze změny. Z 22 výjezdů shořely 3 tanky. Plně opravený tank (4 000 výpadů): noc zabije 3,6 / 1,5 (den 4,9 / 2,4) a shoří v 1,2 % / 3,4 % (den 1,5 % / 6,5 %) (Eisenwurm / Alder).
- **Kde je vidět:** na mapě u nepřátelského drátu mezi raidery (`roster.raidTanks`, dev `/?raidout=0:160,1:140&raidtanks=1`), deník osádky a krytých raiderů, noviny. Čísla `theme.tanks.raid`.

## 2026-12-28 – Tanky: příběhy osádky a karta (NASAZENO, první zápisy v novinách 29. 12.)
Hráči (Discord 23. a 28. 12.) i uživatel: v tanku je nuda, zápisy se opakují a nikdo neví, s kým jede. **Boj, ztráty ani zásluhy se nemění** (texty mají vlastní generátor náhody).
- **Příhody dvojic** (`tankTogetherH` 16, `tankTogetherL` 12): dva z jedné osádky mají ve stejný den tutéž příhodu, každý ze svého pohledu, s odkazem na druhého. Eisenwurm 1 dvojice denně, Alder 50 % dnů. V jednom tanku se neopakují, dokud nedojdou (`t.told`).
- **Co se opravdu stalo:** granát (a kdo ho hodil), dělo, bahno, souboj tanků, součet zabitých za celý tank (`tankCrewTotal`, i pro nabíječe a mechanika), každý 5. výjezd, opotřebený pancíř (< 35 %). Nejvýš jedna taková věta za zápisem.
- **Zničení:** přeživší mají v deníku jména těch, kdo zůstali uvnitř, a kdo hodil poslední svazek. Nováčka v osádce někdo jménem přivítá (`tankerMeet`).
- **Karta tankisty:** místo a tank, výjezdy, zabití celé osádky, stav pancíře, odkazy na spolubojovníky, „Tank kills“. Totéž shrnutí v okně tanku. Zabití tanku se počítá od nuly s každým novým tankem (dřív se přenášelo; u tanků z doby před 28. 12., které už jsou náhradní, se neukazuje).

## 2026-12-28 · Nápady z Discordu: karta vojáka (NASAZENO, bez vlivu na boj)
- **Družstvo hráčů (Pals) na kartě:** každý vidí znak, název a jestli je voják velitel nebo člen (#ideas-board „squad leaders show they lead squads“).
- **Muži velitele:** Lance Corporal a Corporal mají na kartě rozbalovací seznam svého družstva, Sergeant velitele družstev čety (`menOf` v `engine/ranks.js`, pole `men` ve shardu).
- **Výstřely a zásahy:** `s.shots`, `s.shotHits`, `s.shotsFrom` se počítají od novin Day 49; nástupce začíná od nuly. Starší výstřely se nedopočítávají, karta proto píše, od kterého dne se počítá.
- **Pamětní karta padlého** (sdílení z House): medaile, zabití, zranění, ošetření / raidy té generace.

## 2026-12-28 · Raid: kdo je venku, není zároveň doma (NASAZENO, oprava chyby)
Když vyrazí obě strany, engine počítal raidery i jako obránce vlastního zákopu: voják padl „na hlídce“ a zároveň v cizím zákopu (16–20 deníků za noc při 283 raiderech). Nově `away` v `engine/battle.js` raidery z obránců vynechá. Ztráty se nemění (3 běhy: před 161/152, 135/170, 145/152; po 156/152, 143/179, 149/147).

## 2026-12-28 · „I don't want to raid“ není přihláška (NASAZENO, pokyn uživatele, Discord)
- Dřív stačilo v komentáři slovo RAID, takže se přihlásil i ten, kdo psal, že nechce, nebo se jen ptal na příští raid. Nově `engine/refuse.js` (`refusal`): odmítnutí („don't want to“, „no raid for me“, „not going“, „raid? no thanks“) ani otázka („when is the next raid?“) voják nepřihlásí. „Can't wait to raid“, „don't want to miss the raid“ a „RAID, I don't care if I die“ přihláška jsou.
- Kdo už na seznamu je a napíše, že nechce, je z něj odebrán (`leaveRaid`) a bot mu to potvrdí. Stejné rozpoznání platí i pro WIRE a DEFEND (tam jen nepřihlásí).
