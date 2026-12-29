# PixelLab log

## test01 (8. 11. 2026) — ověření stylu a měřítka
| Soubor | Nástroj | Parametry | ID | Cena |
|---|---|---|---|---|
| test01/mood_front_256x144.png | create_image_pro_flash | 256×144, palette Trench 24 | job 196acf97-c41e-4875-9dee-1708b528f38c | 9 |
| test01/tank_mk4_128x64.png | create_object_pro_flash | 1 směr, low top-down → vyšel ZEPŘEDU (nepoužít) | obj 185dd52b-fb03-4630-b8be-8c658c89ec48 | 6 |
| test01/tank_mk4_side_128x64.png | create_image_pro_flash | 128×64, side, palette | job 872ab3e8-164c-47f8-8e87-c870b45e804c | 6 |
| test01/tiles_trench_16.png (+.json) | create_topdown_tileset | standard, 16 px, transition 0.75 | 2a97b310-5f9e-4947-a574-b6784225d50e | 1 |
| test01/concord_rifleman_*.png | create_character | v3, 48 px → postava 46 px (moc velká) | dc00974b-4e0d-4687-ac77-1dc2603b6c5e | 2 |
| test01/hegemony_rifleman_*.png | create_character | v3, 48 px → moc olivová | 7598bede-908f-4947-b657-795461c13dd7 | 2 |
| test01/concord_rifleman32_*.png | create_character | v3, 32 px → postava 30 px ✔ měřítko | 9b6313c1-ce86-4b7f-9cc2-103b0270f907 | 2 |
| test01/hegemony_rifleman32_*.png | create_character | v3, 32 px, šedomodrá, bez zelené ✔ | 5fdac8d0-652c-42ce-bb73-0f69f9284751 | 2 |
| fixed/concord_rifleman32_north.png, _east.png | ruční oprava | díra v pažbě (21,24); předpažbí pušky x=12 y11–20 | — | 0 |

## test02 (8. 11. 2026) — Hegemony podle stylu Concordu
| Soubor | Nástroj | Parametry | ID | Cena |
|---|---|---|---|---|
| test02/heg_front_41a74172….png | create_image_pro_flash | 32×32, style_image = concord south, seed 11 → šedý ✔, ale výška 28 px | job 41a74172-351c-4ce9-93a1-bf600eb46e48 | 5 |
| test02/heg_front_4c660e65….png | create_image_pro_flash | seed 23 → přilba jako klobouk ✗ | job 4c660e65-5be6-4c6b-a338-59f81e2b6f1b | 5 |
| test02/heg_ref_*.png | create_character | v3 + reference_image (rotace kandidáta 1) → jednotné úhly ✔, výška 28 px | d88102ec-91fe-4aab-85db-4efd2f93b24d | 1 |

## test03–04 (8. 11. 2026) — finální střelec Hegemony, archetypy, rekvizity
Postup: `create_image_pro_flash` 32×32 se `style_image` = jih střelce frakce (5 gen) → QA → `create_character` v3 + reference (1 gen, 8 směrů).
| Soubor | Výsledek | ID (job / postava) | Cena |
|---|---|---|---|
| test03/heg_front_af2c1efe.png → hegemony (hra) | ✔ 30 px, šedomodrá | job af2c1efe… / char 2ee9db43-cb50-4e01-b3d3-1d34ea29cdf4 | 5+1 |
| test03/heg_front_44408cff.png | rezerva | job 44408cff… | 5 |
| test04/concord_medic | ✔ | char 1c2e3717-6107-4501-90a0-f12a33ff6432 | 5+1 |
| test04/concord_officer | ✔ (čepice 31 px) | char dc3ddbe4-b5a4-4de5-b05d-fd89d36197cb | 5+1 |
| test04/concord_machinegunner | ✗ 32 px → v2 ✔ (kulomet v rukou) | char f7a54b6c-d1b8-4ed1-b634-2074bcb72938 | 10+1 |
| test04/hegemony_medic | ✔ | char d2f80eb4-eedd-4552-8bdd-1934d6548f2a | 5+1 |
| test04/hegemony_machinegunner | ✔ | char 3a323a11-d6a9-42dc-a66f-7e8d9ce0102b | 5+1 |
| test04/hegemony_officer | ✗ divná čepice → v2 ✔ (ručně smazán 1 px) | char 950bb8f7-6aa9-4f47-9fe7-58bae4f1f330 | 10+1 |
| test04/prop_grave, prop_tree | ✔ | jobs d2b6f771…, 3a74feef… | 10 |
| test04/prop_crates | ✗ vypadá jako kameny | job 9ff21a60… | 5 |
| test04/prop_wire | ~ moc tmavé | job c5e9d5d5… | 5 |

## test05–06 (8. 11. 2026) — zbylé archetypy + nový střelec Concordu
Postup stejný (pro_flash čelní snímek se style_image → sprite_fix --baseline → v3 rotace). Všech 20 spritů (10 typů × 2 frakce) v `art/sprites.json`.
| Typ | Poznámka | Cena |
|---|---|---|
| concord/hegemony: sapper, runner, signaller, cook | ✔ (pata srovnána posunem ±1 px) | 12×5 + rotace |
| hegemony: chaplain, sniper | ✔ | |
| concord chaplain, sniper | 1. pokus 28 px → v2 ✔ (sniper převzal červenou pásku ze stylové předlohy) | +10 |
| hegemony cook | naběračka 1 px od ruky (QA hlásí ostrov, ponecháno) | |
| concord (střelec) v2 | khaki Brodie místo šedomodré přilby, char 950a1f6d-d64b-488b-a833-e5571cc9bb26 | 10+1 |

## test07 + tank (8. 11. 2026)
| Soubor | Výsledek | ID | Cena |
|---|---|---|---|
| test07/idle_{s,n}_0..3.png | template `breathing-idle` na střelci Concordu: 32 px, pata sedí, ale šablona trochu mění pušku; přínos malý (kód už „dýchá“ o 1 px) → hromadně nepouštěno | anim group 87bfd432-8c1e-43ab-9423-4c84331798f7 | 2 |
| tank/tank_*.png | `create_object_pro_flash` 8 směrů 128×128: ✗ není kosočtverečný Mk IV a je moc vysoký (bok 69 px ≈ 4 m, má být ~40 px). Jen koncept. Lepší měřítko má test01/tank_mk4_side_128x64.png | obj 64fbab78-875b-43dd-b256-1920479aeba2 | 8 |

## Život na frontě (8. 11. 2026)
| Co | Nástroj | ID | Cena |
|---|---|---|---|
| craters/crater_{s,m,water,huge}.png → web/public/assets/props | create_image_pro_flash, paleta | viz jobs | 4×5 |
| animace střelce: idle (jih/sever), walk (4 směry), fire (v3, 9 snímků, plátno 44 px!), fall (jih) — obě frakce | animate_character | skupiny v get_character | ~18 |
| animace zdravotníka: walk 4 směry, obě frakce | animate_character template walking-6-frames | | 8 |
| VFX: shell-blast, shell-small (ground_blast přebarvený na Trench 24), smoke-small | vfx_workbench (zdarma) | efekty b15c6b50…, 6d830951…, 93a69adb… | 0 |
Pozor: v3 animace zvětšují plátno (32 → 44 px, symetricky) → engine kotví patu výpočtem (life.js setTex).
| animace fire (v3, 9 snímků, 44 px): concord_sniper/machinegunner (sever), hegemony_sniper/machinegunner (jih) | animate_character | | 4 |
| šikmý výstřel (v3 fire): hegemony + hegemony_sniper (jihovýchod), concord + concord_sniper (severovýchod); druhá strana zrcadlením | animate_character | | 4 |
| kulometčík přikrčený (template crouching) concord sever, hegemony jih | animate_character | | 2 |
| kulomet na trojnožce 8 směrů 48 px a 32 px | create_object_pro_flash | eb10f400…, a0c85dcb… | 12 | ✗ moc velký / vypadá jako kanon |
| mg2/mg_se.png, mg_ne.png (32×20, nízký Maxim na saních) → props/mg_*.png (+ zrcadlené) | create_image_pro_flash | 8413a3fe…, 04a46879… | 10 | ✔ |

## Přesná střelba (9. 11. 2026)
Šikmé/boční v3 animace střelby nahrazeny ručně řízenou sekvencí ze snímku zamíření (klid → zamíření → 1 snímek výstřelu se zábleskem
na změřeném ústí + ráz 1 px → zpět). Kulometná hnízda dočasně vypnuta.
| Soubor | Nástroj | ID | Cena |
|---|---|---|---|
| aim/heg_aim_v1.png → soldiers/aim_hegemony_south.png (míří přímo na diváka, ústí 0/−20) | create_image_pro_flash + style_image | f7c8e749… | 5 |
| aim/con_aim_v1.png → soldiers/aim_concord_north.png (zezadu, hlaveň nahoru, ústí +3/−26, pata srovnána) | create_image_pro_flash + style_image | c174cdfa… | 5 |

## Vlna 1 animací pro videa a hru (13. 11. 2026, docs/SPRITE_PLAN.md)
Postavy concord_rifleman_v2 (950a1f6d…) a hegemony_rifleman_v2 (2ee9db43…). Import `tools/import-anim.py` (plátno 64, chodidla na řádku 46, paleta Trench 24), západ zrcadlením.
| Animace (manifest) | Režim | Směry | Poznámka |
|---|---|---|---|
| crawl | v3 / pixminimax (start = ležící póza) | V, Z, S, J | z boku jemný cyklus (pohyb dopředu dělá engine), z výšky viditelné lokty a nohy |
| prone (k zemi) | v3 (bok), skeleton-v3 lie_down (S, J) | V, Z, S, J | |
| run | skeleton-v3 run + ruce s puškou na prsou | V, Z, S, J | |
| duck (krčení pod palbou) | skeleton-v3 cover | V, Z, S, J | |
| die (pád dozadu) | skeleton-v3 fall_back | V, Z, S | jih = stará `fall` |
| grenade | skeleton-v3 throw | V, Z, S, J | |
| work (klečet, zatloukat kůl) | skeleton-v3 kneel_work | V, Z, S, J | |
| salute | skeleton-v3 salute | V, Z, J | |
| kneel (u hrobu) | skeleton-v3 kneel | V, Z, S | |
Cena: ~380 generací (z toho ~230 duplikáty kvůli chybě v mé frontě: opakovaný pokus odesílal znovu celou animaci; opraveno odesíláním po směrech). Zbývá 1 618 generací do 13. 12.
Paleta Trench 24 se předává jako `palette` (skeleton-v3, v3), šablony (template) paletu nepřijmou a přemalují pušku → nepoužívat pro vojáky s puškou.

## Vlna 2 (13. 11. 2026): ranění a role, přes tools/pixellab.py (bez duplikátů)
| Animace | Postavy | Směry | Režim | Výsledek |
|---|---|---|---|---|
| limp (kulhání) | puškař C/H | V, Z, S, J | v3 | ✔ |
| bandage (obvazovat) | medik C/H | V, Z, J | v3 | ✔ |
| fire-side (střelba z boku) | kulometčík, odstřelovač C/H | V, Z | v3 | ✔ |
| sit-wounded (sednout si raněný, drží ruku) | puškař C/H | V, Z | skeleton-v3 sit | ✔ (v3 první pokus jen stál) |
| lying-wounded (leží a dýchá) | puškař C/H | V, Z, S | pixminimax ze snímku pádu | ✔ jemný pohyb |
| carry, stretcher, wounded-sit (v3) | | | v3 | ✘ na 32 px nekreslí druhou postavu ani nosítka: nosítka a nesení skládat ve hře ze dvou spritů |
Cena dávky: 30 + 10 generací.

## Recenze 2 (13. 11. 2026): přegenerování zamítnutých, přes tools/pixellab.py
| Animace | Postava | Směr | Režim | Výsledek |
|---|---|---|---|---|
| idle (dýchání) | concord | S, J | skeleton-v3 idle | ✔ |
| duck | concord J; hegemony S, J | | skeleton-v3 cover | ✔ |
| prone (k zemi) | concord J, hegemony J | | pixminimax z rotace | ✔ (skeleton lie_down dělal „T-pózu“ ✘) |
| crawl | concord S, J (shora, bez pušky); hegemony V/Z | | pixminimax ze startovní ležící pózy | ✔ (v3/skeleton ✘) |
| work | concord S | | pixminimax z klečící pózy | ✔ (skeleton kneel_work a v3 ✘) |
| run, walk | hegemony S (run, walk), J (walk) | | skeleton-v3 / v3 | ✔ |
| grenade | hegemony J | | skeleton-v3 throw | ✔ |
| crouch | concord_machinegunner S | | skeleton-v3 crouch | ✔ |
| fire-side | concord_sniper V/Z | | skeleton-v3 shoot | ✔ |
| fire, fire-prone | hegemony_machinegunner J, V/Z | | skeleton-v3 shoot, v3 (snímky 4–8) | ✔ |
Ručně: `concord_machinegunner` fire-side → **fire-prone** (je to střelba vleže), `hegemony_machinegunner` fire-side nahrazeno fire-prone; barvy: import (`tools/import-anim.py`, `RECOLOR`) vrací Concordu teplou olivovou původních spritů a Hegemonii světlou kůži (dřív paleta dělala zelenou a oranžovou); hegemony fire jihovýchod bez pušky trčící za ramenem.
Cena: ~52 generací (1 neúspěšné odeslání při restartu se ověřilo přes get_character, duplikát nevznikl).

## Oprava 3 (13. 11. 2026): VÝCHOZÍ POSTUP, uživatel: „pohyby lepší než v 1 a 2, opravdu kvalitní“
pixminimax, `custom_start_frame` = schválený herní snímek (ořez 48×48), krátký popis pohybu + `subject_description`, 8 snímků, 1 generace/směr.
Příkaz: `python tools/pixellab.py pm <postava> <název> <směr> <snímek> "<pohyb>" "<kdo>"`. Příklady, které prošly:
- hegemony duck jih: start `hegemony@grenade_south_0.png` (bez pušky), „crouches low under shellfire, both hands pressed on top of the helmet, then slowly looks up“
- hegemony run/duck/grenade sever: start `hegemony@walk_north_0.png` (puška na zádech), „running away from the viewer, arms pumping, rifle stays slung on the back the whole time“
- hegemony work jih: start `hegemony@grenade_south_0.png`, „kneels down on one knee and hammers a wooden stake into the ground with a mallet, repeated“
- plazení zepředu: start ze snímku lehnutí (`*@prone_south_8.png`), „crawling on the belly toward the viewer, left and right elbows pulling forward in turn, both arms always visible“
- odstřelovač z boku: start `concord_sniper_east.png` (statická herní póza), „raises the rifle to the shoulder, aims to the right and fires one shot with recoil, then lowers it“
- kulometčík: start `hegemony_machinegunner@crouch_south_0.png`, „fires the machine gun held in both hands at the hip toward the viewer, the gun shakes with rapid recoil“
| pillbox/pillbox_0.png (48×32, betonový bunkr, style hedgehog) | create_image_pro_flash | d42e4cc4… | 5 | ✗ neurčitý tvar |
| pillbox/pillbox_1.png → props/pillbox.png (zepředu, průzor s hlavní) | create_image_pro_flash, paleta | 8abded37… | 5 | ✔ (15. 11., hlasování PILLBOXES) |
| pillbox/pillbox_back.png → props/pillbox_back.png (zezadu, vchod se schody; Concord) | create_image_pro_flash + style pillbox_1 | 535be0cf… | 5 | ✔ |

## Letadla a pilot (17. 11. 2026)
| Co | Nástroj | ID | Cena |
|---|---|---|---|
| plane_{heg,con}_{0,1} 96×96 shora (heg trojplošník/dvouplošník, con dvouplošník/trojplošník) → web/public/assets/props/plane_*.png | create_image_pro_flash, paleta | 24f3bd57…, 1ffb96ff…, 39cc06ae…, 29cac09b… | 4×5 |
| pilot hegemony/concord 32×32 (kožená přilba, brýle, šála) | create_image_pro_flash + style_image jihu vojáka strany, seed 5 | 1354989d…, 6c991391… | 2×5 |
| pilot 8 směrů (v3 + reference) | create_character | e0358802… (heg), d739f8c6… (con) | 2×1 |
| pilot chůze walking-6-frames (V, J, S; Z zrcadlem) | animate_character | skupiny v postavách | 6×1 |


## Pozadí filmových scén (17. 11. 2026, cloud, prostředí `fronta` s klíčem PixelLab)
| Co | Nástroj | Job | Cena |
|---|---|---|---|
| art/cine/cine_tea.png 180×256 (obsah 148×256): úsvit, plecháček čaje, křížek, knížka na pytlích | create_image_pro_flash, paleta Trench-24 (`tools/pixellab.py img`) | be795ef5… | 9 |
| art/cine/cine_rifle.png 180×256: zákop za svítání, puška a brašna s křížem na valu, vlevo volné místo pro sprite | create_image_pro_flash, paleta Trench-24 | 362f4f5d… | 9 |
Použití: `web/src/cinema-day8.js` (pára, mlha, výstřel a herní sprite vojáka v kódu). Obrázky leží mimo web/public, do videa se načtou jen při natáčení.

## Sprity vůdců (29. 11. 2026, cloud)
| Co | Nástroj | ID | Cena |
|---|---|---|---|
| leader_vane_32, leader_hale_32 (`art/cine/`, 32×32, styl jihu vojáka strany) | create_image_pro_flash (`tools/pixellab.py img`) | viz ledger | 2×5 |
| postavy Leader vane / hale, 8 směrů (v3 + reference) | create_character | f60d04e3-2c6c-4f90-bc21-130e54fd8bf1 (maršál), 51653ac8-3b1b-432a-9c78-a650cc98eba8 (president) | 2×1 |
Stažení: `https://api.pixellab.ai/mcp/characters/<id>/download` (ZIP, host backblaze je v cloudu zablokovaný). Barvy opraveny kódem (fialová → ocelová, oranžová šerpa → olivová/žlutá), uloženo jako `web/public/assets/soldiers/leader_vane_*.png`, `leader_hale_*.png`, klíče `leader_vane`, `leader_hale` v manifestu. Zatím se ve hře nepoužívají (animace chůze zatím nejsou).

## Chůze poručíka, odstřelovače a kaplana (10. 12. 2026, uživatel)
`pm` (pixminimax ze schváleného herního spritu, 8+1 snímků), směry východ, sever a jih, západ zrcadlením (`import-anim.py --canvas 64 --mirror west`).
Poručík Hegemonie jen sever a jih (východ a západ měl z 20. 11.). Celkem 17 generací (339 → 322). Chodidla na řádku 47 plátna 64 jako stávající chůze, výška 30–33 px.
Kontrolní GIF `marketing/mockups/walk_new_roles.gif`. Ve hře zatím chodí jen zdravotníci (`life.js sendMedic`); animace jsou v `manifest.json` připravené.

## Děla rovně a animace výstřelu a jízdy (10. 12. 2026, uživatel: „dělo nesedí, jak je natočené do mapy“)
| Co | Nástroj | Cena |
|---|---|---|
| gun_heg_front (64×48, moc široké, nepoužito), gun_heg_front3 (44×36 → props/gun_heg.png, Hegemonie přesně zepředu) | create_image_pro_flash + style | 5 + 5 |
| gun_heg_front2 (omylem odesláno s popisem „x“, nepoužito; chyba, zbytečných 5 generací) | create_image_pro_flash | 5 |
| gun_con_back (64×48 → props/gun_con.png, Concord přesně zezadu, lafeta k divákovi) | create_image_pro_flash + style | 5 |
| výstřel děla obou stran (64×64), tank Hegemonie zepředu výstřel a jízda (64×80), Concord zezadu výstřel a jízda (64×72), tank z boku: Hegemonie jízda a výstřel (128×64), Concord jízda (96×64) | animate_image, 8 + 1 snímků (`tools/pixellab.py aimg`) | 9 × 1 |
Snímky `art/anim/<název>/`, pás do hry `python tools/prop-anim.py <název> [--dust]` (paleta Trench-24, `--dust` = světlé jiskry jízdy na prach) → `web/public/assets/props/<název>.png`.
Ve hře: `web/src/guns.js` (výstřel děla), `web/src/tank-fx.js` (výstřel a jízda tanku). Boční pohledy tanků jsou zásoba.

## Arzenál do zásoby (10. 12. 2026, uživatel: „volné generace, za 3 dny se resetují“)
Statické (`art/cine/ars_*.png`, create_image_pro_flash, plátno = skutečná velikost, 1 px = 5,8 cm):
těžká houfnice Hegemonie zepředu 52×44 a Concordu zezadu 64×56; protiletadlové dělo Hegemonie zepředu a Concordu zezadu 48×56;
obrněné auto 92×44, sanitka 84×44 a štábní auto 72×36 pro obě strany (čistý profil, jedou doprava, zrcadlit);
železniční dělo Hegemonie 256×80 (bible: „železniční děla“ jsou estetika Hegemonie); pozorovací balon pro obě strany 48×64; minomet Hegemonie zepředu 24×32;
arch drobností 96×64 (minomet Concordu zezadu, světlomety obou stran, polní telefon, bedny; buňky 1 a 5 vyšly prázdné).
VYŘAZENO: arch `ars_sheet_weapons` 208×140 (minomet a světlomety 2–3× větší než skutečnost, protiletadlová děla šikmo, na bednách značka podobná hákovému kříži: NIKDY nepoužít).
Animace (`art/anim/ars_*`, animate_image, 1 generace za kus): výstřel houfnic, protiletadlových děl a minometu, jízda obrněných aut, sanitek a štábních aut, houpání balonů.
Drobnosti: `ars_aa_heg_fire` snímek 3 a `tank_heg_side_fire` snímek 2 sahají na okraj plátna (záblesk, kouř), před nasazením ořezat nebo zvětšit plátno.
Přehled: `marketing/mockups/arsenal.gif`. Celkem dnes ~95 generací (279 → 181, část spotřeboval jiný projekt na stejném účtu).

## Opravy arzenálu (13. 12. 2026, uživatel označil „need fix“)
Statické (create_image_pro_flash, 5 gen.): `ars_armoredcar_con_v2`, `ars_staffcar_con_v2`, `ars_staffcar_heg_v2` (příčina 3 kol: v promptu byl „spare wheel on the side“; nově „EXACTLY TWO wheels, no spare wheel“, hlava vojáka u Hegemonie), `ars_howitzer_heg_v2` (zahozeno: hlaveň nahoru) a `ars_howitzer_heg_v3` (shora, hlaveň dolů k divákovi).
Animace (animate_image, 1 gen.): `ars_armoredcar_con_drive_v2`, `ars_staffcar_con_drive_v2`, `ars_staffcar_heg_drive_v2`, `ars_ambulance_con_drive_v2` (pevná karoserie a střecha), `ars_railgun_heg_fire` (nové), `ars_howitzer_heg_fire_v3`. Celkem 26 generací. Čeká na schválení (kontrolní stránka, kolekce `reviews`).

## 2026-12-13 · Obrněné auto Hegemonie v4 (WW1 styl, 2 kola, nýty, šikmé pláty)
- `art/cine/ars_armoredcar_heg_v4.png` (96×48, 5 gen.), animace `art/anim/ars_armoredcar_heg_drive_v4` (1 gen.). V3 zamítnuto uživatelem („není pěkné“). Zatím jen na skladě, ne ve hře.

## 2026-12-13 · Boční tank Hegemonie v2 (herní měřítko, 72×40)
- `art/cine/tank_heg_side_v2.png` (5 gen.), animace jízdy `art/anim/tank_heg_side_drive_v2` (1 gen.), pás `web/public/assets/props/tank_heg_side_drive_v2.png` (9×120×68). Starý bokorys (117×54) byl proti čelnímu tanku (67 px) obrovský. Použito v reelu front34 (úvod).

## 2026-12-13 · Čelní tank Hegemonie v2 (poklop, střílny, hlaveň)
- `art/cine/tank_heg_front_v2.png` (48×68, 5 gen.), `art/anim/tank_heg_front_drive_v2` + `_fire_v2` (po 1 gen.). Nahrazuje herní `tank_heg_front*.png` (jízda: střílny v 8 snímcích dosazeny ze snímku 0 kvůli modrým artefaktům). Kotva animací [0.5, 0.5] (tank-fx.js, reel-front34).

## 2026-12-13 · Čelní tank Hegemonie: návrhy v3a/v3b (56×96, 10 gen.)
- `art/cine/tank_heg_front_v3a.png` (šikmý, křivý), `_v3b.png` (symetrický, doporučen). Čeká na výběr uživatele; do hry zatím nenasazeno. Dosavadní v2 (48×68) bylo uživatelem zamítnuto pro úhel a proporce.

## 2026-12-13 · Čelní tank Hegemonie v4/v5 (48×68, 10 gen.)
- `art/cine/tank_heg_front_v4.png` (hlučný, „obličej“, zamítnuto), `_v5.png` (doporučen: čistý, symetrický, poklop, sponsony, hlaveň; styl = původní herní tank). Čeká na schválení; animace jízdy/výstřelu (2 gen.) až potom.

## 2026-12-13 · Čelní tank Hegemonie v6 (z v2, 5 gen.)
- `art/cine/tank_heg_front_v6.png` (48×68): vychází z v2 (úhel schválen uživatelem), střílny a hlaveň níže, symetrie opravena. Animace zatím nejsou.

## 2026-12-13 · Čelní tank Hegemonie v7 (z v2, rovný spodek, 5 gen.)
- `art/cine/tank_heg_front_v7.png` (48×68): v2 s rovnými boky a pásy až dolů (nezužuje se). Čeká na schválení, animace jízdy/výstřelu až potom (2 gen.).

## 2026-12-13 · Čelní tank Hegemonie ve hře = v7 + nové animace (8 gen. celkem s boční zkouškou)
- Ve hře `tank_heg_front*.png` = v7 (rovný spodek) a animace jízdy/výstřelu `art/anim/tank_heg_front_{drive,fire}_v7` (po 1 gen.). Boční tank zůstává `tank_heg_side_v2` (zavřený poklop); `tank_heg_side_v3` (5 gen.) dopadl hůř (artefakty u poklopu), nepoužito.

## 2026-12-13: test 64x80 (Hegemonie puskar zepredu), art/cine/test_heg_rifle_64.png, 5 gen
Bez animace, jen ukazka velikosti. Omylem s --bg (pozadi zakopu v obraze), postava je cca 58 px vysoka.

## 2026-12-14 · Lehký tank Concordu (FT-17) a tankisti
- Statické (img, 5 gen. každý): `tank_con_light_a` (zezadu, 40×48), `_b` (Whippet, zamítnuto), `tank_con_light_front_a`, `tank_con_light_side_a` (64×48); styl = hegemonský tank. Animace (aimg, po 1 gen.): jízda zezadu/zepředu/z boku (`tank_con_light_drive_b`, `_front_drive_a`, `_side_drive_a`), výstřel z PixelLabu se zamítl (tank se při něm měnil), proto je výstřel kreslený kódem (`tools/light-tank.py`: zpětný ráz + záblesk + kouř). První pokusy `_a` (jízda a výstřel zezadu) zahozeny.
- Ve hře: `tank_con_{back,front,side}[_drive|_fire].png` (generuje `tools/light-tank.py`), `web/src/tank-fx.js` (plátno 64×64, 40×48).
- Tankisti (img 32×32 se stylem kuchaře + create_character v3 s referencí, 8 směrů): `art/cine/tankist_{heg,con}_<směr>.png`, 6 gen. + 2 × 1. Zatím jen sprity, ne ve hře.

## 2026-12-18 · Znaky družstev (Pals), arch A (6 gen., NÁVRH, nenasazeno)
- `art/cine/emblem_sheet_a.png` (208×140, img, 6 gen.): 8 motivů (rýče, drát, vrána, vlk, kanec, můra s lucernou, podkova, ozubené kolo), rozřezáno do `art/cine/emblems/<název>.png` (~37×40 px). Kvalita na kartě dobrá. Zmenšené na 7–9 px pro mapu se rozmazávají: pro mapu vygenerovat zvlášť malý arch (cíl 24×24 na ikonu, arch 96×48 = 5 gen.). Mockup nasazení: nic ve hře, jen návrh.
- 2026-12-18: `art/cine/emblem_sheet_map_{a,b,c,d}.png` (128×64, img, 6 gen. každý = 24 gen.): 32 motivů ikon družstev pro mapu (rýče, drát, vrána, vlk, kanec, podkova, kolo, pušky; orel, sova, medvěd, liška, jelen, býk, lev, had; kotva, klíč, zvon, lucerna, lebka, dýka, meč, kladivo; hvězda, koruna, věž, slunce, měsíc, blesk, plamen). Rozřezáno `tools/cut-icons.py` do `art/cine/emblems_map/` (most vyřazen). Odznaky a vlajky skládá `tools/pals-emblem.py` (8 barev pole × 6 ramp Trench-24 + automatická kontrola kontrastu, ikona vždy na středu). Nic ve hře.
- 2026-12-18: arch e, f, g (6 gen. každý, +18): 22 dalších motivů (tank, letadlo, helma, polnice, dalekohled, bajonet; kůň, buldok, kohout, jestřáb, kočka, beran, vosa, netopýr; dub, hora, mlýn, snop, kovadlina, krumpáč, kormidlo, kompas). Arch e vyšel jen se 6 (kanón a granát chybí). Celkem 52 motivů v art/cine/emblems_map. Tmavé modré pole nahrazeno světlejším 'dusk'.
- 2026-12-18: sun, star, wire (PixelLab je nakreslil vadně) předělány v kódu: tools/pals-draw-icons.py. Platné kombinace barev: tools/pals-emblem.py combos(name) (kontrast + splývání + min. 3 odstíny).
- 2026-12-22 knife_hand_a (128×128, 4 varianty nože s rukou, 6 generací): použita vpravo nahoře, art/cine/knife_hand.png (tools/knife-hand.py), reel familyrifle

## 2026-12-23 · Revize chůze a příměří pro další role (101 generací, `pm`, 9 snímků)
- `t2_<role>_a|b` (32) a `w2_<role>` (69) v postavách řadových vojáků 2ee9db43… (Hegemonie) a 950a1f6d… (Concord); import `python tools/import-roles.py <h/ c/> <starší postavy>`. Zahozené snímky: kouř a uhlík u důstojníka a odstřelovače, konec chůze zdravotníka Hegemonie vpravo a kuchaře Concordu (blikající hrnec).

## 2026-12-27: plazení Concordu zezadu (`creep_north`), 1 generace
- `crawl_prone_v6` north (pixminimax, 1 gen.): NEPOUŽITO, ve hře působí jako malý stojící panáček s velkými botami.
- Použitá verze vznikla bez generace: snímky `hegemony@crawl_south` převedené do barev Concordu, místo obličeje záda, helma ze spritu `concord@fire_north_0`. Výsledek `concord@creep_north_0…7`. ZAMÍTNUTO uživatelem 27. 12.
- 3. verze (uživatel: „udělat znovu a lépe vygenerovat“, pozor na měřítko): arch póz `art/cine/concord_prone_back_sheet.png` (6 gen.), `crawl_back_v7` (1 gen., příliš velký, nepoužito), `crawl_back_v8` (1 gen.) z předlohy složené z helmy a zad `concord@fire_north_0` rovnou v cílové velikosti (tělo 21 px, stojící voják 29 px) = `concord@creep_north_0…7`. SCHVÁLENO a nasazeno 27. 12.

## 2026-12-29: filmové video „Day 50“ na šířku (`film50`)
- Archy `art/cine/n50_*.png`: sněm, domy a obchody Aldermere, loď a přístav, civilisté (zezadu, zepředu, z boku), střelec, Hale, stráže, rekvizity, 7 detailů (zbraň, listy, kabát, město, Dornstein, Hale, telefon). Styl podle předloh ze hry.
- Animace `art/anim/n50_*` (32, pixminimax, po 1 generaci). Střih `tools/n50-cut.py`, pásy pro video `tools/n50-pack.py` → `art/cine/film50/`.
- Ceny a zadání v `ledger.jsonl`. Animace přidávaly nad hlavy světlé obláčky, čistí je `n50-pack.py`.
- Uživatel 29. 12.: lidé z archů `n50_*` jsou větší a detailnější než hra (38–43 px) → NEPOUŽITO. Nahrazeno herními sprity přebarvenými na civil (`art/cine/n50g/`) a 21 animacemi `art/anim/g50_*` (po 1 generaci). `g50_guardaim` nepoužito (míří do nebe), míření stráže je z herního odstřelovače.
