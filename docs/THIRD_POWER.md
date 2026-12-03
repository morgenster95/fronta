# Třetí mocnost z jihu: vrak v zemi nikoho (NÁVRH 2026-12-03, nic není v kódu)

Zadání uživatele (3. 12.): nápad „vrak v zemi nikoho“ rozšířit tak, aby šlo o **letadlo třetí mocnosti z jihu / pouště („Afrika“)**, které letělo k jedné straně nabídnout spojenectví, ale podmínkou je pomoc proti další mocnosti. Boj o vrak vyhraje jedna strana: **zvláštní noviny jen pro ty, kdo se k vraku dostali**, druhá strana v novinách „bohužel nevíme nic“. Později nová fronta s převelením hráčů, písečné sprity (ve stylu Afrikakorps, ale fiktivně), další národy.
Pravidla lore (`docs/LORE.md`): žádné skutečné země ani osoby, vážný tón, nikdo není „zlý“, nepřítel je jen na druhé straně drátu. Pouštní jednotka se jmenuje fiktivně, ne „Afrikakorps“.

## 1. Lore: odkud se vzali
**Zasazení do hotového světa.** V `docs/LORE.md` (zprávy ze světa, č. 9) je už semínko: „Far to the south, a colony asks for independence from Concord. The newspapers there are closed. The news came in a sailor's pocket.“ Z té kolonie se stane třetí mocnost.

- **Kharsun** (návrh názvu, jde změnit): bývalá jižní kolonie **Concordu** (změna 3. 12.). Před dvěma lety se osvobodila v pouštní válce proti svým pánům a od té doby je v **trvalém sporu o vodu a přístav** se sousedem. Vojáci se jmenují **Sand Corps** (Pouštní sbor), barvy: písková, okrová a zelená olivová s rudým kotoučem slunce (symbol slunce, žádná skutečná vlajka ani náboženský znak).
- **Emirát Zahran** (návrh): jejich soused na východě, bohatý (přístav a studny), vojensky silnější, dlouhodobý nepřítel Kharsunu. Zahran je „další mocnost“, kterou má být odstraněna.
- **Proč jim jde o Blackwater Basin:** Kharsun nemá zbraně ani dělostřelectvo. Zahran je dlouholetý obchodní partner Concordu a má od něj půjčku na pušky a Concord s ním obchoduje přes Port Ember (už v lore). Kharsun si proto vybral **Hegemonii** (nepřítel jeho bývalého pána Concordu): nabízí věrnost, vojáky a přístav na jihu **výměnou za to, že Hegemonie pomůže zničit Zahran** (oslabit jeho zásoby v Basinu, a tím i dodávky Concordu).
- **Letadlo:** dvouplošník Sand Corps (písková barva, rudé slunce), pilotem **kapitán Idris Karim** (jméno k potvrzení), pasažérem **vyslanec s dopisem pro maršála von Brandta**. Letěl na sever přes frontu v bouři, protože po zemi a po moři se nedá.

## 2. Příběh po částech (kapitoly)
1. **Teaser (2–3 dny předem, „News from the world“, Tomas Wray):** „Wray reports unrest in the south. A harbour at the edge of the desert has closed. Nobody will say why.“ Další den: „A plane was seen over the sea, flying north. It carried no flag.“ Hráči čtou stopy, ve komentářích spekulují.
2. **Pád (reel + post, heslo `PATROL`):** nad frontou v noci zaburácí cizí motor, hoří, pád do země nikoho. Na mapě **vrak s ohněm, světlice a kouř** (ve středu pásu mezi zákopy), kolem kráter. Ráno obě strany vědí jen: „Something fell. Nobody knows whose.“
3. **Dvě noci závodu o vrak:** přihlášky `PATROL`; noční hlídky se plazí z obou zákopů (animace plazení ze hry, `crawl`) k vraku; po cestě drát, kulomety, výměna střel. Vyhodnocení v novinách (viz mechanika).
4. **Rozuzlení (jen pro vítěze, viz sekce 3):** vyslanec je nalezen, dopis přečten, strana dostane nového spojence.
5. **Dlouhá linie:** vítěz později otevírá **pouštní frontu** (sekce 5). Poražená strana dostane protinabídku od rivala (viz vyrovnání).

## 3. Noviny: každá strana jinak (jádro nápadu)
Tři různé texty stejného dne. Každá strana vidí v Gazette JEN svůj. (Technicky: zpráva dostane `only: <frakce>` a web i Gazette ji ukáže jen vojákům té strany; nepřihlášený návštěvník vidí „neutrální“ verzi.)

**Neutrální / poražená strana (všichni, co se k vraku nedostali):**
> „A plane fell in no man's land two nights ago. The wreck burned until dawn. Patrols from both sides crawled out to it. Who reached it first, and what they found, is not known to us. Our correspondent was told to leave it alone.“

**Hegemonie vyhrála (jen pro Hegemonii, zvláštní vydání):**
> „SPECIAL, FOR HEGEMONY SOLDIERS ONLY. The envoy of a southern republic was brought alive from the wreck by our patrol. He carried a letter for the Marshal. The republic of Kharsun offers its corps and its southern harbour. In return it asks for one thing: help against the Emirate of Zahran, the quiet friend of our enemy. The Marshal has not yet answered. The patrol that reached the plane first is named below.“

**Concord vyhrál (jen pro Concord):**
> „SPECIAL, FOR CONCORD SOLDIERS ONLY. Our patrol reached the wreck before the Hegemony. The envoy of Kharsun lived. He did not carry a letter for us. He carried one for the Marshal. President Hale read it twice and said: 'Then we shall write a better one.' Concord now holds the envoy, the letter, and the choice.“

**Princip vyrovnání (aby poražený neprohrál navždy):** vítěz závodu má Kharsun jako spojence (vyslanec dopis nese, ať ho má kdokoli; vítěz ho „vlastní“). Poražená strana po pár dnech dostane **protivyslance ze Zahranu** (druhý, menší příběh: vlak, ne letadlo), takže se pouštní fronta otevírá s oběma mocnostmi, každá s jednou stranou.

## 4. Mechanika závodu o vrak (využívá, co už je v enginu)
- **Přihlášky:** komentář `PATROL` pod postem (vzor `RAID`, `engine/battle.js` noční raid). Voják jde v noci do země nikoho, nestřílí z linie (`s.onWire`/`crawl` jako wiring party).
- **Výsledek noci:** součet síly hlídek strany (puškař útok, ženista drát a překážky, medik +ztráty snižuje, odstřelovač kryje, kulometčík potlačuje nepřátelskou hlídku), proti náhodě. Vrak má 2 noci: 1. noc dojít, 2. noc vynést vyslance. **Vyhrává strana, která uspěje první** (nebo víc bodů za dvě noci).
- **Ztráty:** stejné jako raid (vyšší riziko, mrtví se počítají do rekordů). Dva dny nebezpečí.
- **Hrdina:** voják, který přidal poslední rozhodující bod (jako u kóty), dostane titul „Found the envoy“ a **kartičku** (sweetheart-card styl): „sand-colored coin, a letter seal“ (návrh). Dědí se v rodu.
- **Velké důsledky:** výsledek se uloží do `state.victories`-podobného bloku `state.third` (strana, hrdina, den).

## 5. Pozdější rozšíření (až bude schváleno)
- **Pouštní fronta:** druhá mapa (písek, duny, oáza, studny, karavanní stezka), hráč si může převelením přejít na Kharsun nebo Zahran (jiné sprity, jiná výbava: lehká přilba s látkou, plášť, velbloud jako povoz, pouštní kulomet). Nové sprity Sand Corps v PixelLabu až po schválení náhledu.
- **Další národy:** stejný model „vyslanec přiletí / přijede“ opakovaně (hory, ostrovy), každý s vlastním příběhem a mapou.
- **Mapa světa:** malá mapa s letadlem a vlaky, kam se pošle „Dispatch from abroad“ (grafika k novinám).

## 6. Grafika (vždy náhled před generováním, pravidlo 29. 11.)
- Letadlo Sand Corps na mapě: nový sprite (vrak, křídlo, kouř), PixelLab, měřítko podle `plane_*` (96×96).
- Pilot, vyslanec: dva sprity zepředu (čelem ke kameře), paleta Trench-24 s pískem.
- Vrak: oheň, kouř a světlice kreslené v kódu (jako výbuchy a bunkry), kráter, rozbité křídlo jako rekvizita.
- Scény reelu: noc, plazení hlídek přes drát (na mapě), vyslanec v lazaretu, dopis při svíčce (kreslená scéna), všechny nové (viz `scenes-used.json`).

## 7. Co od uživatele potřebuju odsouhlasit
1. Názvy: **Kharsun** (třetí mocnost), **Emirát Zahran** (její protivník), **Sand Corps**, pilot **Idris Karim**. Změnit?
2. Komu vyslanec letí: Hegemonii (jak jsi řekl). Concord pak vyhraje „pokud se k vraku dostane první“, a tím ho unese.
3. Poražená strana dostane protinabídku ze Zahranu (vyrovnání), nebo má smůlu?
4. Zvláštní noviny jen pro vítěze: dělat to technicky přes `only: frakce` (web + Gazette)?
5. Pořadí: teaser v novinách 2–3 dny, pak pád a závod. Začít teaserem hned?
