# Vůdci stran a lidé za frontou (NÁVRH, čeká na výběr tváří a souhlas, 28. 11. 2026)

Uživatel (28. 11.): vygenerovat vůdce stran jako generály, dát jim obličej a příběh a začleňovat je do příběhů. Navazuje na `docs/LORE.md`.
Portréty z PixelLabu (arch `art/cine/leaders_sheet.png`, 6 generací, zbývá ~572), rozstříhané v `art/leaders/*.png` (52×70). Ve hře zatím nejsou.

## Hegemonie (ocel + rez)
- **Maršál Orsolt Vane** (`vane_cap` s čepicí a medailemi, nebo `vane_bald` holohlavý s plnovousem). Starý, přísný, věří mapám víc než lidem. Rozkazy chodí z hlavního města, na bahno fronty často nesedí. Doporučení: `vane_cap`.
- **Plukovník Anselm Roth** (`roth`), náčelník štábu: mladý, chladný, brýle, píše hlášení. Mluví za Vanea, když maršál mlčí.
## Concord (oliva + žlutá hvězda)
- **Velitelka svazu Ilsa Kereth** (`kereth_bun` s drdolem, nebo `kereth_cap` s čepicí a hvězdou). Bývalá učitelka zvolená svazem, bojuje s tím, co má. Doporučení: `kereth_cap` (je vidět velitelka).
- **Rotmistr Osk Brann** (`brann`), zemědělec s plnovousem, drží zásoby a morálku. Rád vypráví o statku.
- **Doktorka Mara Ellis** (`ellis`), vrchní lékařka: unavená, s páskou červeného kříže; hlas nemocnic.
## Neutrál
- **Tomas Wray** (`wray`), korespondent: klobouk, zápisník, tužka za uchem. Píše rubriku „Dispatch from abroad“ a provází čtenáře.

## Jak je začlenit do příběhů
1. **Noviny (Gazette):** občasná věta z vůdce při velké události (dobytá kóta, nejtěžší den, nová nemocnice): „Marshal Vane ordered the line held. The trenches did not notice.“ / „Commander Kereth visited the field hospital and asked every medic one question: what do you need?“
2. **Day reel:** 3–4 vteřiny portrétu s citací, jen když se k tomu událost váže (portrét v rámečku jako karta, ne jako postava na mapě).
3. **Deníky vojáků:** příležitostná šablona „The marshal's order was read out at {sector}. {name} remembered only the last line.“ (jen u hráčů v přední linii).
4. **Odměny a kóty:** vítěz závodu dostane dopis od svého vůdce (Patreon i Gazette).
5. **Patreon:** „Z deníku korespondenta“ pro Field Post (Tomas Wray).

## Co zbývá rozhodnout
Která z dvojic tváří (Vane A/B, Kereth A/B), jména sekundárních postav (Roth, Brann, Ellis), jak často mají vůdci mluvit a zda mají mít herní důsledky (viz tabulka v `docs/LORE.md` bod 6).

## Druhé kolo (28. 11., podle přání uživatele)
- **Hegemonie – maršál Vane:** uživateli se líbil vousatý; druhý arch `art/cine/leaders_sheet2.png` (řada 1) ho dává vážnějšího a se **jizvou** (4 varianty `art/leaders/vane2_a..d.png`, jizvy dokresleny kódem, `docs/mockups/leaders_marshal_scars.png`).
- **Concord – politik, ne voják:** řada 2 archu (`art/leaders/pol_a..d.png`): drdol a brýle s hvězdovou broží, muž s vousem a šerpou olivová–žlutá, stará žena s krajkou a olivovým šálem, mladý muž v obleku. Ilsa Kereth jako bývalá učitelka zvolená svazem sedí na `pol_a`.
- Nášivky Storm Platoon: 4 návrhy na stranu, symetrické a vystředěné kódem (`tools/make-storm-patches.py`, `docs/mockups/storm_patch_variants.png`, `docs/mockups/storm/*.png`).
