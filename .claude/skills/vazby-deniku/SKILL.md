---
name: vazby-deniku
description: Kontrola VŠECH vazeb mezi zápisy v MUD AND IRON (deník × deník, deník × karta, noviny, Pals, tank, medik, pilot, padlí, nástupci). Použij VŽDY, když se přidává nebo mění text deníku, role, mechanika boje, raid, tank, pilot, medik, Pals, kamarádi, pes, puška, soupeř, medaile, noviny nebo karta vojáka, a při hlášení hráče „reports don't line up“.
---

# vazby-deniku: všechno, co hra o jedné události napíše, musí sedět

Uživatel 28. 12.: „udělej úplně všechny vazby … a budeš je do budoucna vždy kontrolovat, když třeba přidáme nové.“

## Kdy
Před každým commitem, který mění `engine/` (boj, tanky, piloti, medici, Pals, přesuny, nástupci) nebo `story.json`, a u každého hlášení hráče, že deníky nesedí.

## Postup
1. **Napiš si, koho se událost týká:** kdo to udělal, komu, kdo to viděl (osádka, družstvo, kamarád, medik), a kde všude se o ní píše (deníky, karta, jizva, padlí, nástupce, zeď a deník Pals, noviny, medaile).
2. **Nový klíč v `story.json`** přidej do `RELATIONS` v `engine/diary-relations.js` se skutečnou kontrolou (ne `() => null`). Pevná věta mimo šablony patří do `FIXED`. Bez toho spadne `npm test` nebo kontrola hlásí „věta bez původu“.
3. **Nová dvojice lidí nebo míst** (např. nová role × medik): kontrola do `auditPairs` (`engine/diary-audit.js`), veřejná data do `auditPublic`. Skutečnost ber z `ctx.facts`, ne z textu.
4. **Nová mechanika** se musí v `tools/audit-diaries.mjs` opravdu odehrát (přihlášky, poplach, dělo…). Kontrola, která nic nevidí, je k ničemu: 28. 12. plyn, děla a mina v simulaci vůbec neběžely a „0 rozporů“ nic neznamenalo.
5. **Spusť souběžně** (každý pod minutu) a všude musí být `rozporu: 0`:
   - `PAIRS=1 node tools/audit-diaries.mjs 1 3` (raid a běžné dny)
   - `STRESS=1 PAIRS=1 node tools/audit-diaries.mjs 2 3` (tanky se ničí, piloti padají)
   - `WAR=1 PAIRS=1 node tools/audit-diaries.mjs 0 3` (plyn, děla, mina, závod o kótu)
   - `WAR=2 PAIRS=1 node tools/audit-diaries.mjs 2 3` (navíc denní strop smrtí)
   Ve výpisu `✓ vazba: počet` musí mít tvoje nová vazba nenulový počet.
6. **Ověř, že kontrola není slepá:** v dočasné kopii ji schválně rozbij (prohoď lidi ve `facts`) a podívej se, že hlásí chybu.
7. **Přečti očima** pár dvojic: `node tools/audit-diaries.mjs 0 1 2 sample`.
8. `npm test`, zápis do `docs/MECHANICS.md`. Ztráty se opravou textů nesmí změnit.

## Co se kontroluje
- útočník × zasažený (puška, kulomet, odstřelovač, letadlo, raid, granát, cesta zpět, odražený raid): jméno, zbraň, místo, denní doba, závažnost
- medik × každý druh zranění (kulka, raid, tank, osádka tanku, plyn, dělo, mina), obě strany; místo rány, lůžko, nosítka
- tank × zasažený, vlastní voják, osádka, součet zabitých za den i noc, zničení, nový tankista, návrat do tanku
- pilot × počasí, sestřelení, nemocnice, návrat
- padlý × příčina, střelec, karta, nástupce, Roll of Honour, zeď a deník Pals, rodová puška, počítadlo zabití
- Pals × členové, příchody, velení, nástupce; kamarád × kdo stojí vedle něj
- drát, plyn a masky, raid a obrana × kdo se přihlásil; soupeř × kdo ho opravdu zranil
- povýšení, nášivky, přezdívky, pes, dopisy; noviny × skutečná čísla; veřejná karta × stav; každá věta × její původ

## Pravidla
- Staré zápisy se nepřepisují. Oprava platí od příštích novin.
- Nález nejdřív roztřiď: chyba hry, nebo chyba kontroly. Kontrolu neoslabuj, dokud nevíš proč.
