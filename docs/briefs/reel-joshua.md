# Zadání: reel `joshua` – „THE JOSHUA BROTHERS“ (LARP, 9. 12. 2026)

Render **lokálně** (`bash tools/render-local.sh joshua`), ne workflow `reel` v cloudu (pokyn uživatele 9. 12.).
Před prací načti skilly `reel-checklist`, `mud-iron-art`, `lore-check` a `docs/PROCESSES.md` kap. 7.
**Postup: scénář → náhled (snímky po 0,5 s, kontaktní list) uživateli → teprve po souhlasu render.**

## 1. O co jde
Příběh, který si hráči sami píšou v Discordu (#larp-and-roleplay) a který hra opravdu odehrála:
tři bratři Joshuové, kaplani Hegemonie na stejném místě **M-F12**, a odstřelovač Walter Ice se psem Pickle.
Video kombinuje skutečné zápisy ze hry (deník rodu `joshua_b314`, `iron__from__ice_`) a krátké citace z deníků hráčů.
Bůh, modlitba i Vánoce v textu ZŮSTÁVAJÍ (uživatel 9. 12.: válečná tematika, konkrétního boha neřešíme a dál to nerozebíráme).

## 2. Ověřená fakta (state-records na main, 9. 12.; den = ZOBRAZENÝ den, tj. zápis `e[0] − 1`)
| Zobr. den | Hra (deník) | Deník hráče (Discord) |
|---|---|---|
| 17 | Leopold Joshua, **pekař z Dunmarrow**, poslán do M-F12 zaplnit mezeru. | |
| 24 | Kulka mu prošla rukávem, „He kept the sleeve.“ | |
| 25 | **Leopold padl:** střelen do ramene, pušku držel, dokud mu ji nosiči nevypáčili, sedl si ke stěně zákopu „as if to rest, and did not get up“ (střelil Gideon Zonkerz, Concord). | |
| 25 | Přijíždí **Pavel**: „The sergeant says he has his older brother's eyes.“ | |
| 26 | Pavel obchází zákopy, mluví s Walterem (ten ho prosí, ať se postará o jeho psa, Pavel odmítne, jde na raid taky). | Pavel, Field Journal Day 26 |
| 26 v noci | **Raid:** Pavel umlčí hlídku lopatou, v zákopu Concordu udeří kyjem, vrátí se se sáčkem sušenek a sweetheart kartou. Pak drží hlídku na M-F12, když přijde noční raid Concordu: **ráno ho najdou u dveří krytu** (zabil Otto „Mole“ Tavinnotgavi). | |
| 26 v noci | **Walter** se dostal do zákopu Concordu a zpět, kulomet kropil zemi nikoho, poslední metry se plazil. Pickle u něj. | Walterův dopis Day 26 („Pickles is still by my side…“) |
| 26 | Přijíždí **Jakub** z nákladního auta, fotka „gone soft at the edges“, lístek od rodiny: **„look after Pavel Joshua's post.“** | |
| 27 | Jakub jde večer s lucernou podél linie, muži kývají, někteří skloní hlavu. | Jakubův deník Day 28 („Two days since I arrived“) |
| 28 | Walter požádal seržanta, aby ho dal vedle Jakuba: **na M-F12 stojí vedle sebe** (sloty 2339 a 2340). | |
| 29 | Oba lehce raněni (Jakub škrábnutí přes žebra, Walterovi kulka strhla kus kůže z hlavy). | |
| 30 | Oba zpět na M-F12. „Pickle barked at a flare and then looked very proud of itself.“ | |

Pickle = **kolie** (`dog.breed: collie`, Walter píše „border collie“, sedí). Walter je odstřelovač (sniper), 3rd Platoon, 1st Company; Joshuové 2nd Platoon, 10th Company. Všichni Hegemonie = **SEVER**.

## 3. Souhlas autorů (PŘED zveřejněním, ne před výrobou)
V #larp-and-roleplay se zeptat autorů (Joshua = `joshua_b314`, Walter Ice = `iron__from__ice_`), jestli smíme jejich deníky použít ve videu a citovat je. Text zprávy (anglicky, s patičkou bota):
> We loved the Joshua brothers' journals and Walter's letter so much that we made a short film of their story, using what the game recorded and a few lines from your journals. May we post it on Instagram and credit you as the authors?

Bez souhlasu obou nepublikovat. V popisku na IG jednou kredit autorů (výjimka z pravidla o označování: autor použitého díla).

## 4. Hlas (`marketing/reels/joshua.script.json`, en-GB-RyanNeural, ~65 s)
Formát jako `front29.script.json` (`seconds`, `auto`, `drums`, `lines: [start, text, cue]`). Krátké věty, jednoduchá angličtina.
| cue | věta |
|---|---|
| `title` | Three brothers. One post. |
| `leo` | Leopold Joshua was a baker. He held the line at M-F12 for eight days. |
| `leofall` | On Day 25 a bullet found him. He sat down against the trench wall, as if to rest… and did not get up. |
| `pavel` | That same day his brother Pavel arrived. The sergeant said he had Leopold's eyes. |
| `walter` | That night Pavel met a sniper, Walter Ice. Walter asked him to look after his dog. Pavel could not promise. He was going over too. |
| `pray` | He wrote: "May Walter return to his dog. May the Lord watch over us all." |
| `raid` | Pavel came back from the raid. Then the Concord came for M-F12. |
| `dawn` | They found him at dawn, by the dugout door. |
| `pickle` | Walter crawled home through the wire, to Pickle. |
| `jakub` | The next truck brought the third brother, Jakub. The note from home said only: look after Pavel's post. |
| `service` | "Not through vengeance," he wrote, "but through service." |
| `side` | Now Walter stands beside him. Both were hit. Both came back. |
| `end` | Iron endures. Faith endures. |
| `cta` | Their story is written by real players. Enlist free at mudandiron.app. |

Kontrola po napsání: žádné letopočty ani data („Day 25“ je v pořádku, „Christmas“ jen pokud ho dáme do textu, teď není potřeba), žádná britská slova, čísla dnů = tabulka výš.

## 5. Scény (`web/src/reel-joshua.js` + `web/src/cinema-joshua.js`), ~65 s, 1080×1920
Střídat (A) kreslené scény v kódu (plátno 90×160 ×12, vzor `cinema-d17.js`, paleta Trench-24, dithering, sprity a rekvizity 1:1) a (B) scény na mapě hry přes `makeFight().puppet/prop` (`web/src/fight-fx.js`, vzor `reel-front17.js`, `reel-front14.js`). Všechny scény NOVÉ (`marketing/reels/scenes-used.json`).

1. **Titulek (0–4 s, B):** Jakub na svém místě M-F12 (slot 2340) pod reflektorem (`window.__reelPost`), Walter vedle něj (2339), Pickle u Waltera, sněžení. Psací stroj ve stylu `dayTitle()` (Silkscreen, krémová + zlatá), text **„THE JOSHUA BROTHERS“**, podtitulek „A story our players wrote“, svisle uprostřed na tmavém pruhu; jmenovky POD vojáky.
2. **Leopold (4–13 s, B):** stejné místo M-F12, den. Herec Leopold (kaplan Hegemonie) stojí u valu OD ZAČÁTKU záběru (skutečný voják na slotu schovaný). Výstřel z jihu (Concord fire = sever), `fall`, pak póza sedu u stěny/`die`; nosiči (2 medici) přijdou, vezmou pušku. Nikdo nestojí nad mrtvým. Animace ze hry: `fire`, `fall`, `die`, `kneel`, `bandage`, `walk`, `crawl`, `idle`, `salute` (manifest `web/public/assets/soldiers/manifest.json`). Jmenovka „LEOPOLD JOSHUA · BAKER“.
3. **Pavel přijíždí (13–18 s, B):** nákladní auto v zázemí (kolona `__front.convoy` nebo profilové auto z `props/*_anim.png`, jede DO STRANY, z profilu), Pavel seskočí a jde (walk) do zákopu; seržant (důstojník) se otočí. Titulek „PAVEL JOSHUA“.
4. **Rozhovor s Walterem (18–27 s, A):** noc v zákopu, lucerna, val z pytlů NAHOŘE/jižně od vojáků je k nepříteli (Hegemonie stojí nad valem, kouká na jih), Walter s puškou na zádech, Pickle (`web/src/cine-dogs.js`, plemeno `collie`) sedí u nohy, Pavel s modlitební knížkou (malá rekvizita kreslená v kódu, ~2×3 px). Oba se hýbou (idle, gesta), nikdo zkamenělý. Pak detail deníku při svíčce: rukou psaný řádek „May Walter return to his dog.“ (pixelový text, bez „&“).
5. **Raid (27–36 s, B):** noc, světlice. Raideři Hegemonie se plazí ze severu NA JIH (hlava a zbraň k Concordu) v zemi nikoho; Pavel udeří lopatou hlídku (úder lopatkou: `art/cine/anim/shovel_hegemony_*.png` přes `fight-fx.js`, plazení animace `crawl`), pak zpět. Kontrola směru plazení po 0,5 s!
6. **Svítání (36–40 s, A nebo B):** šedé ráno, dveře krytu, Pavel leží sám (`corpse_*`), lucerna zhasíná, sníh. Žádný nepřítel v záběru.
7. **Walter a Pickle (40–45 s, B):** Walter se plazí posledních pár metrů přes drát na sever do svého zákopu, Pickle mu vyběhne naproti (běh psa), Walter si sedne s obvazem.
8. **Jakub přijíždí (45–52 s, A):** zadní část nákladního auta (pohled odpovídá pohybu: auto odjíždí OD kamery → zezadu, nebo stojí z profilu), Jakub drží fotku a lístek; detail lístku na papíře „look after Pavel Joshua's post“.
9. **Jakub s lucernou (52–57 s, B):** večer, jde podél linie M-F12 s lucernou, sousední vojáci (skuteční hráči) kývnou, jeden sklopí hlavu.
10. **Spolu (57–62 s, B):** Walter a Jakub vedle sebe na M-F12, obvazy (raněné ukazovat jen kartou, pokud by byli ve stavu raněn; v den renderu oba na linii, zkontrolovat stav!), světlice, Pickle zaštěká (malá bublina „!“ nebo skok), Walter mu drží tlamu. Text „IRON ENDURES. FAITH ENDURES.“
11. **Závěr (62–66 s):** „MUD AND IRON“ (nikdy „&“), „Their story is written by real players“, „Enlist free · mudandiron.app“.

Titulky vypravěče dole kolem 69 % výšky (bezpečné pásy IG 14 % / 20 %), v kresbách s postavami dole nahoru.

## 6. Zvuk
`marketing/reel_audio.py`: přidat větev `elif name == "joshua":` → `lament(dur) * 1.3 + drone(dur) * 0.4 + rain(dur) * 0.3`, bubny jen u `raid` a `cta` (vzor `zaza`); výstřel u `leofall`, štěk psa jen pokud je zvuk k dispozici (jinak nic).

## 7. Registrace a soubory
- `web/src/reel.js`: `if (name === 'joshua') return import('./reel-joshua.js')…` (vzor `front29`).
- `marketing/reels/joshua.script.json` (hlas), `marketing/reels/joshua.data.json` (jména, sloty 2339/2340, sektor M-F12, Pickle, dny z tabulky; čísla ověřit z živého `state.json` těsně před renderem).
- Glob scénáře nesmí sledovat `*.sfx.json` ani `_frames_*` (pojistka proti reloadu).

## 8. Kontroly před renderem (náhled `REEL=1 npx vite --port 5187 --strictPort`, `/?reel=joshua`)
- snímky po 0,5 s a kontaktní list uživateli; nikdo se nevynoří ani nezmizí, nikdo nestojí zkamenělý, žádní duchové (alpha < 1);
- Hegemonie na SEVERU: val jižně od vojáků, plazení raiderů na JIH, výstřel na Leopolda z JIHU (Concord fire = sever);
- měřítko 1:1 (voják 19×30 px, rekvizity podle tabulky v CLAUDE.md), okna/dveře dokreslené;
- texty nejsou useknuté, žádné „&“, jména sedí s hrou (Leopold, Pavel, Jakub Joshua, Walter Ice, Pickle);
- každé číslo dne v obraze = hlas = tabulka §2.
Po souhlasu: `bash tools/render-local.sh joshua` → kontaktní list hotového videa (fps 1/3 + koncové snímky scén) → poslat uživateli.

## 9. Po schválení
1. Souhlas autorů (§3) → `marketing/queue.json` (čas UTC, ne těsně před novinami), popisek:
   > Three brothers. One post. Leopold, Pavel and Jakub Joshua held M-F12 one after another, and a sniper named Walter Ice stood beside the last of them with his dog Pickle. Every word of this story happened in the game, and our players wrote the journals. ✍️ Journals by @joshua_b314 and @iron__from__ice_ · Enlist free: link in bio
   > #ww1 #pixelart #indiegame #roleplay #mudandiron
   (max 5 hashtagů; kredit autorů jen jednou, jiné hráče neoznačovat)
2. Story: video do 60 s → `node tools/story-for.mjs joshua --video`, jinak `--still <čistý snímek> --title "THE JOSHUA BROTHERS"`.
3. Patreon: thumbnail 1920×1080 (`make_patreon_thumb.py`, scéna 2 nebo 10) + text.
4. Scény do `marketing/reels/scenes-used.json`; zápis do `docs/CANON.md` (deník rozhodnutí: LARP film Joshua).
5. Nic na IG bez výslovného souhlasu uživatele.
