# Vůdci stran a lidé za frontou (NÁVRH, čeká na výběr tváří a souhlas, 28. 11. 2026)

Uživatel (28. 11.): vygenerovat vůdce stran jako generály, dát jim obličej a příběh a začleňovat je do příběhů. Navazuje na `docs/LORE.md`.
Portréty z PixelLabu (arch `art/cine/leaders_sheet.png`, 6 generací, zbývá ~572), rozstříhané v `art/leaders/*.png` (52×70). Ve hře zatím nejsou.

## Hegemonie (ocel + rez)
- **Maršál Ludwig von Brandt** (`vane_cap` s čepicí a medailemi, nebo `vane_bald` holohlavý s plnovousem). Starý, přísný, věří mapám víc než lidem. Rozkazy chodí z hlavního města, na bahno fronty často nesedí. Doporučení: `vane_cap`.
- **Plukovník Anselm Roth** (`roth`), náčelník štábu: mladý, chladný, brýle, píše hlášení. Mluví za Vanea, když maršál mlčí.
## Concord (oliva + žlutá hvězda)
- **Velitelka svazu Ilsa Kereth** (`kereth_bun` s drdolem, nebo `kereth_cap` s čepicí a hvězdou). Bývalá učitelka zvolená svazem, bojuje s tím, co má. Doporučení: `kereth_cap` (je vidět velitelka).
- **Rotmistr Osk Brann** (`brann`), zemědělec s plnovousem, drží zásoby a morálku. Rád vypráví o statku.
- **Doktorka Mara Ellis** (`ellis`), vrchní lékařka: unavená, s páskou červeného kříže; hlas nemocnic.
## Neutrál
- **Tomas Wray** (`wray`), korespondent: klobouk, zápisník, tužka za uchem. Píše rubriku „Dispatch from abroad“ a provází čtenáře.

## Jak je začlenit do příběhů
1. **Noviny (Gazette):** občasná věta z vůdce při velké události (dobytá kóta, nejtěžší den, nová nemocnice): „Marshal von Brandt ordered the line held. The trenches did not notice.“ / „Commander Kereth visited the field hospital and asked every medic one question: what do you need?“
2. **Day reel:** 3–4 vteřiny portrétu s citací, jen když se k tomu událost váže (portrét v rámečku jako karta, ne jako postava na mapě).
3. **Deníky vojáků:** příležitostná šablona „The marshal's order was read out at {sector}. {name} remembered only the last line.“ (jen u hráčů v přední linii).
4. **Odměny a kóty:** vítěz závodu dostane dopis od svého vůdce (Patreon i Gazette).
5. **Patreon:** „Z deníku korespondenta“ pro Field Post (Tomas Wray).

## Co zbývá rozhodnout
Která z dvojic tváří (Vane A/B, Kereth A/B), jména sekundárních postav (Roth, Brann, Ellis), jak často mají vůdci mluvit a zda mají mít herní důsledky (viz tabulka v `docs/LORE.md` bod 6).

## Druhé kolo (28. 11., podle přání uživatele)
- **Hegemonie – maršál von Brandt:** uživateli se líbil vousatý; druhý arch `art/cine/leaders_sheet2.png` (řada 1) ho dává vážnějšího a se **jizvou** (4 varianty `art/leaders/vane2_a..d.png`, jizvy dokresleny kódem, `docs/mockups/leaders_marshal_scars.png`).
- **Concord – politik, ne voják:** řada 2 archu (`art/leaders/pol_a..d.png`): drdol a brýle s hvězdovou broží, muž s vousem a šerpou olivová–žlutá, stará žena s krajkou a olivovým šálem, mladý muž v obleku. Ilsa Kereth jako bývalá učitelka zvolená svazem sedí na `pol_a`.
- Nášivky Storm Platoon: 4 návrhy na stranu, symetrické a vystředěné kódem (`tools/make-storm-patches.py`, `docs/mockups/storm_patch_variants.png`, `docs/mockups/storm/*.png`).

## Třetí kolo (29. 11.): měřítko jako sběratelské karty
- Uživatel: obrázky vůdců musí mít **stejnou velikost pixelu jako sběratelské karty**. Obojí vzniká na archu 208×140 s buňkou 52×70; karta má obraz 44×62 (`docs/mockups/cards/cut_sheet.py --inner 44x62`). Portréty vůdců proto ořezávám na **44×62**, přebarvuji do Trench-24 a pleť na `#db9b71` jako u karet. Hotové: `art/leaders/final/*.png`, srovnání `docs/mockups/leaders_vs_card_scale.png`.
- **Concord:** vybrán druhý muž zleva z druhého kola (`pol_b`): politik s brýlemi, vousem a šerpou.
- **Hegemonie:** maršál **bez jizvy, s vlasy, přísný**: osm variant `art/leaders/final/vane3_a..h.png` (arch `art/cine/leaders_sheet3.png`, styl podle `card_sheet_style.png`), přehled `docs/mockups/leaders_marshals_no_scar.png`.

## Čtvrté kolo (29. 11.)
- **Hegemonie – maršál von Brandt: vybrán `art/leaders/final/vane3_b.png`** (druhý zleva: přísný, plnovous, čepice, bez jizvy). První ořez useknul hlavu (ořezával se vršek), teď se ořezává od horního okraje postavy, takže je vidět celá hlava (44×62 jako karty).
- **Concord – politici:** 8 nových variant ve stylu karet `art/leaders/final/pol4_a..h.png` (arch `art/cine/leaders_sheet4.png`), přehled `docs/mockups/leaders_concord_politicians.png`; dřívější `pol_b` z 2. kola zůstává.

## Páté kolo (29. 11.): oba z čelního pohledu
- Uživatel: oba vůdci mají být ze stejného úhlu, nejlépe zpředu; Concord byl trochu zboku a měl menší obličej. Nový arch `art/cine/leaders_sheet5.png` (8 Concord politiků zepředu, jako pasová fotografie, velká hlava), ořezy 44×62 `art/leaders/final/pol5_a..h.png`, přehled `docs/mockups/leaders_concord_front.png`, dvojice maršál + Concord `docs/mockups/leaders_pair_front.png`.

## FINÁLE (29. 11.): vůdci stran a „News from the world“
**Vybráno uživatelem:** Hegemonie `art/leaders/final/vane.png`, Concord `art/leaders/final/kerth_hale.png` (čelní pohled, hvězdová brož přepracována kódem). Dvojice `docs/mockups/leaders_pair_final.png`. Concord vůdce je **muž, politik** (ne velitelka): jméno **President Elias Hale** (NÁVRH jména, čeká na potvrzení; Ilsa Kereth zůstává jako ženská varianta `pol5_e`).

### Lore (anglicky, pro hru a Patreon)
- **Marshal Ludwig von Brandt, Hegemony.** Old soldier of three wars. Never seen smiling. He signs every order himself and reads every casualty list before breakfast. He believes the war is won by the side that holds still the longest. Says little. Keeps a list of every ridge his army has lost, and a shorter one of those he plans to take back.
- **President Elias Hale, Concord.** A former schoolteacher and newspaper man, elected by the Concord league of towns. Wears glasses, a green-and-gold sash and a small gold star on his coat, the star of the league. Never fired a rifle. Believes that a war is a long argument, and that the side with more friends at home wins it. Writes his own speeches.
- **Tomas Wray, correspondent** (neutral): travels between both capitals and writes what he sees. Narrator of the dispatches.

### Rubrika „News from the world“ (Gazette, NÁVRH, nic v kódu)
- Krátká zpráva z hlavních měst, v každých novinách max. jedna, asi 2–3× týdně. Podepisuje Tomas Wray, mluví Vane nebo Hale (citace, rozkaz, projev).
- Začíná **jen příběhově** (žádné herní důsledky), pak případně vazba na události: dobytá kóta, nejtěžší den, nová nemocnice, vítěz závodu dostane telegram od svého vůdce.
- Vzorové zprávy: „Dispatch from abroad: Marshal von Brandt ordered the ridge held. The ridge was not asked.“ / „President Hale told the league that the war would be short. He said the same last week.“ / „Wray, our correspondent, was refused entry to both capitals on the same day. He calls it fair.“
- Patreon: oznámení hotové (`marketing/promo/patreon/post_leaders_1920x1080.jpg`, generuje `marketing/make_patreon_leaders.py`); plošné vysvětlení v Gazette až po schválení.

### Úpravy 29. 11. (večer)
- Hvězda Concordu: olivový kotouč se žlutou hvězdou (barvy Concordu). Odstraněny osamocené „špatné“ pixely v oblečení obou portrétů (`vane.png`, `kerth_hale.png`).
- Maršál přejmenován: **Ludwig von Brandt** (dřív Orsolt Vane; soubor zůstává `vane.png`).

### Titul Concordu (29. 11.): **President Elias Hale** (uživatel schválil „president“). Patreon sada 4 obrázků: `post_leaders_1920x1080.jpg` (úvod), `post_leaders_2_raid_*` (noční raid, sprity ze hry), `post_leaders_3_patch_*` (3 raidy = nášivka), `post_leaders_4_intro_*` (představení dvou vůdců); generují `marketing/make_patreon_leaders.py` a `make_patreon_leaders2.py`.
