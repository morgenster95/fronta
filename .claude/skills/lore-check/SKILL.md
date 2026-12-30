---
name: lore-check
description: Hlídá koherenci lore a příběhů MUD & IRON. Použij VŽDY před psaním nebo úpravou čehokoli, co vypráví svět, postavy nebo děj: zprávy ze světa, noviny, příběhy a deníky, scénář nebo hlas videa (Day reel, Front News, reel), post nebo popisek na Instagram, Patreon text, Discord texty, nový stát/postava/událost, kritika „dává to smysl?“. Zkontroluje, co už bylo napsáno a rozhodnuto (docs/CANON.md + noviny), a zastaví protichůdné nebo zamotané věci dřív, než vyjdou.
---

# lore-check: neprotiřečit si

Uživatel to chce jako stálé pravidlo (4. 12.): **nikdy nedělat věci protichůdně, hlídat co kdo má, co jsme psali a co kdo komu slíbil.**

## TVRDÁ BRÁNA (13. 12., uživatel: „dal jsem ti instrukce, že bible musí být ověřená“; chyba: text novin Day 34 dal Port Ember konvoje místo spojenců)
Dokud není hotová tahle brána, **nesmí se text zapsat do souboru, commitnout ani nabídnout uživateli**. Není to „projít očima“, je to zápis:
1. **Otevři `docs/canon/WORLD_BIBLE.md` (Read, ne z paměti)** a rozlož text na jednotlivá TVRZENÍ (kdo, co, odkud, kým, kudy, čí spojenec).
2. **Napiš tabulku přímo do odpovědi uživateli PŘED úpravou souboru:** `věta/tvrzení | citace z bible (sekce) | sedí / nesedí`. Žádný řádek „sedí“ bez citace. Souhrn „sedí s bible“ bez tabulky je zakázaný.
3. **Tvrdá fakta (ověř vždy):**
   - Zbraně a děla Concordu: nákup ve **Valenu** (zámořská zbrojovka); ocel **z Port Ember**; Port Ember je neutrální burza a přístav, **není dopravce ani spojenec** (nikdy „konvoje z Port Ember“, jen „ocel koupená / přes Port Ember“).
   - **Zahran** = spojenec a dlužník Concordu; dává **přístav a lodě**, kterými zásoby plují; Concord mu posílá zbraně a půjčky. **Kharsun** = spojenec Hegemonie (přístav Dhar Kesh, muži Sand Corps; pušky a instruktory dává Hegemonie).
   - Hegemonie = ocel, uhlí, těžké stroje, dělostřelectvo, továrny (Brenhold, Cinderfell, Hollenwerk), východní stepi (Korsk) = obilí; zásoby po železnici.
   - Hale mluví k „the league“, Brandt k vojákům a číslům; Wray je neutrální a nikdy nehodnotí.
   - Žádné letopočty, kalendářní data, světové strany domovských zemí; válka trvá dny.
4. **Zakázané vyprávěcí zkraty:** vymyšlený dodavatel, dopravce nebo spojenec, který v bibli není; citáty, které by ve válce nikdo neřekl (vtipné, sentimentální, „přátelé a my navzájem“): vůdce mluví tvrdě, věcně a stručně.
5. **Až po tabulce** edituj soubor. Po commitu spusť `npm test` (je v něm hlídač `lore guard`, ten ale tabulku NENAHRADÍ).

## Postup (vždy, i u „drobné“ věty)
0. **Nejdřív `docs/canon/WORLD_BIBLE.md` (včetně přílohy Města a přístavy = `CITIES.md`)** = světová bible uživatele, nejvyšší zdroj pravdy (7. 12.). Co se jí tluče, je chyba; kontroluj jména, strany světa, příčiny války, zásobování (Korsk, Valen, Port Ember), Kharsun a Zahran. Žádné letopočty a kalendářní data („in 1916“, „on 3 March“): svět nemá kalendářní roky. Relativní údaje z dějin jsou v pořádku tak, jak je uvádí bible (Kharsun nezávislý 2 roky před válkou, kanál před 80–15 lety); válka sama trvá dny (Den 1 = začátek), nikdy roky ani „třetí zima“ (uživatel 9. 12.).
0. **Světová bible (pravidlo uživatele 8. 12.): u KAŽDÉHO scénáře videa, popisku nebo zprávy o dějinách světa čti `docs/canon/WORLD_BIBLE.md` (finální bible uživatele z 9. 12., platí vždy) a porovnej text VĚTU PO VĚTĚ**: příčiny války (ztráta Kharsunu, celní válka, noc zavřených stavidel), kdo co udělal a proč, žádné letopočty ani kalendářní data, relativní údaje jen podle bible. Do zprávy uživateli napiš, kterou větu jsi s kterou částí bible porovnal. Dokud to není hotové, neříkej, že je text v pořádku.
1. **Přečti `docs/CANON.md`** (výtah platných faktů, vůdců, třetí mocnosti, otevřených vláken, deník rozhodnutí).
2. **Zjisti, co už o tématu padlo**: `node tools/lore-grep.mjs <slova…>` (noviny/kronika, zprávy ze světa, oznámení, `docs/LORE.md`, `LEADERS.md`, `WORLD_NEWS.md`, `THIRD_POWER.md`, `MECHANICS.md`). Hledej všechna jména a místa, která tvůj text zmiňuje (stát, přístav, vůdce, událost).
3. **Napiš text** a pak ho projdi kontrolním seznamem níž.
4. **Konflikt nebo díra:** neřeš ji potichu. Řekni uživateli v jedné větě, co se tluče (a kde je to napsáno), a navrhni jedno řešení.
5. **Po vydání / schválení** přidej řádek do „Deníku rozhodnutí“ v `docs/CANON.md`, případně nové „Otevřené vlákno“, a commitni to spolu se změnou.

## Kontrolní seznam
- **Kdo co má**: kdo vlastní přístav, zbraně, vojáky, kolonii; kdo je čí spojenec a nepřítel (Kharsun ↔ Hegemonie, Zahran ↔ Concord). Žádná strana nemá, co už má druhá, bez vysvětlení.
- **Kdo mluví a jak**: maršál von Brandt a President Hale jsou propagandisté své strany. Každý popisuje událost **jednostranně ve svůj prospěch** a obviňuje druhou stranu; nikdy se neshodnou. Wray je neutrální a nikdy neříká, kdo má pravdu.
- **Jména a role**: Concord vede **Elias Hale** (ne Kereth). Žádná jména hráčů ve zprávách ze světa. Jména ze starých návrhů (Idris Karim, Ilsa Kereth) nepoužívat jako hotová fakta.
- **Čas a pořadí**: nový text navazuje na to, co se stalo včera; nic nepřeskakuje (letadlo spadlo 3. 12. → reakce 4. 12. → další dny). Žádné „yesterday“ v krocích příběhových linek.
- **Co v kódu opravdu je**: nepopisuj mechaniku, která není nasazená (např. Storm Platoon) jako fungující. Slib ve videu nebo na IG musí hra splnit.
- **Čísla**: den = zobrazené číslo (`state.day − 1`). Čísla z novin berou z `state.chronicle`, ne z hlavy.
- **Tón a pravidla**: žádné skutečné země/osoby, vážný tón, jednoduchá angličtina, žádná britská slova, na IG nejvýš 5 hashtagů a žádné @označení hráčů (viz `CLAUDE.md`).
- **Zeměpis**: nepiš světové strany obou domovských zemí (lore a mapa se rozcházejí, viz CANON). Jih = Kharsun, Zahran.
- **Nesplněné sliby**: otevřená vlákna v CANON musí dostat pokračování nebo uzavření; nezačínej nové vlákno, dokud nejsou staré uzavřené nebo vědomě odložené.
- **Opakování**: stejná zápletka dvakrát stejnými slovy ne; použij jiný úhel (viz `pickVaried`).

## Kdo píše noviny (uživatel 30. 12.)
Noviny píšou různé redakce a mají zpravodaje všude. Wray je jen jeden z nich. Neřeš, kdo je zrovna v kterém městě.

## Texty deníku
Nový nebo změněný text deníku, novin nebo karty: načti i skill `vazby-deniku` (kontrola proti druhým lidem a skutečnosti).

## Co NEDĚLAT
- Neměň platná rozhodnutí z CANON bez výslovného pokynu uživatele; dej mu návrh a počkej.
- Nehádej ze starých návrhů (`docs/THIRD_POWER.md` obsahuje i věci, které se nenasadily: závod o vrak, vyslanec, zvláštní noviny jen pro vítěze).
- Nepiš do `docs/CANON.md` nic, co uživatel neschválil nebo co není ve hře.
