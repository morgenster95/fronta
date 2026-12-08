# Historické video „How the war began“ (NÁVRH, 8. 12. 2026, čeká na schválení)

Podklad: `docs/canon/WORLD_BIBLE_user.md` (PDF uživatele). Bez roků a dat. Délka cíl ~70 s, hlas `en-GB-RyanNeural` (pravidlo 2. 12.), hudba `war_score`.
Pixelová mapa: `art/world/world_px.png` (270×420, generuje `marketing/make_world_px.py`, kresba v kódu, paleta Trench-24). Popisky a značky dělá video (Silkscreen), mapa je bez textu.
Pravidla: mapa a scény v kódu (žádné malby z PixelLabu), PixelLab jen malé ikony v archu; sprity vojáků ze hry; před renderem náhled a souhlas.

## Hlas (anglicky, lore-check proti PDF)
1. "Before the war, there were two worlds."
2. "In the north, the Hegemony. Mountains, coal and iron. A land that learned that winter kills those who do not build."
3. "In the south, the Concord. Rich fields and free ports. Towns that joined hands to stay safe."
4. "Between them lay a swamp nobody wanted. Then came steam and steel. North and south dug one canal together."
5. "Coal went south. Grain went north. Both lands grew rich."
6. "The northern cities grew too big to feed themselves. The south closed its steel works, because northern steel was cheap. Each needed the other, and forgot it."
7. "Then the south lost its colony, Kharsun. The Concord brought its guns home, and borrowed money to pay for the loss."
8. "Debts raised the toll on the canal. The Concord bought steel from the west. The north felt a hand on its throat."
9. "One night, the League voted to close the locks for thirty days."
10. "The Marshal did not talk. He sent his divisions through the fog."
11. "The Concord blew the bridges and broke the dikes. The water rose. The guns sank. Both armies dug in where they stood."
12. "That was the first night. Now even the far south is choosing a side. Pick yours. Hold the line."

## Scény (12, jedna věta = jeden záběr; kamera po mapě, mapa ×4 celá / ×8 detail)
1. Celá mapa, voda se vlní, titulek HOW THE WAR BEGAN.
2. Hory Hegemonie, kouř ze komínů, jmenovky HEGEMONY, BRENHOLD.
3. Pole a přístavy Concordu, jmenovky CONCORD, ALDERMERE.
4. Basin zůstane prázdný, pak se kreslí kanál po pixelech shora dolů.
5. Po kanálu plují čluny (uhlí dolů, obilí nahoru), vlak v zázemí; šipky COAL / GRAIN.
6. Brenhold a Hollenwerk bobtnají (víc čtverečků a komínů), STEEL WORKS v Concordu zhasnou.
7. Kharsun: rudá vlajka vybledne, vojáci Concordu odplují zpět; dluhy (zlaté mince Zahran, Port Ember).
8. Cena poplatku roste (číslo), loď z Valenu míří k Concordu, ponorka v Nordhaven Sound; v Hegemonii zavřená pěst.
9. Noc: tmavá mapa, zdymadla zavřená červeně, hlasování Ligy (sál, pár sprity v kódu).
10. Hegemonie sprity (armáda) vstupují mlhou do Basinu, mosty vybuchují (kódem kreslené záblesky).
11. Voda zaplaví nížinu, na obou stranách vzniká linie zákopů (skutečný záběr hry, Blackwater Basin na mapě), čas „first night“.
12. Mapa jihu, Kharsun a Zahran rozsvítí své barvy; výzva „comment HEGEMONY or CONCORD“.

## Potřebné PixelLab ikony (jeden arch 8 kusů, 6 generací, zbývá 450): ŘEKNI, ZDA SPUSTIT
Pixelové ikony na mapu (zhruba 12–16 px): parník s uhlím, obilní člun, nákladní loď, ponorka, lokomotiva, komín továrny s kouřem, zdymadlo, mina/důl. Pokud nechceš PixelLab, nakreslím je v kódu.

## Postup po souhlasu
1. (volitelně) arch ikon v PixelLabu, `fit-props` na velikost.
2. Scénář `web/src/reel-history.js` + `cinema-history.js`, registrace v `reel.js`, hlas `marketing/reels/history.script.json`, hudba.
3. Náhled snímků po 0,5 s, kontaktní list, až po souhlasu render, video uživateli. Publikace jen se souhlasem (navrhuji dnes ~17:50 UTC).
