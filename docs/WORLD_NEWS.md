# NEWS FROM THE WORLD (návrh 29. 11., NIC NENÍ V KÓDU; čeká na schválení textů)

**Co to je:** krátká zpráva z hlavních měst v každých novinách (max. 1 na vydání, asi 2–3× týdně). Mluví maršál von Brandt (Hegemonie), president Hale (Concord) a neutrální korespondent Tomas Wray. Jen příběh, žádný herní účinek.
**Kde:** v Gazette krátce (1–2 věty + titulek), pro patrony delší verze (4–6 vět) jako text k Patreon postu. Dlouhou verzi generuje ruční nástroj `node tools/world-dispatch.mjs` z týchž šablon (do veřejného repa nejde nic, co by nebylo ve hře).
**Jak se vybírá téma:** podle toho, co se ten den stalo (priorita shora dolů, jedna zpráva):
1. kóta dobyta (A), 2. těžký den (B), 3. noční raid (E), 4. nemocnice/stavba z hlasování (D), 5. letadlo/pilot (F), 6. počasí (C), 7. jinak klidný den (G).
**Aby se to neopakovalo:** zpráva se skládá ze tří dílů (dateline + věta o vůdci podle události + patka), takže z ~100 vět vychází přes tisíc kombinací; každá šablona se po použití ~30 dní nevybírá (stejný mechanismus `pickVaried` jako u deníků).
**Proměnné:** `{hill}` název kóty, `{fallen}` počet padlých dne, `{weather}` počasí. Žádná jména hráčů.

## Datelines (Wray, 1 řádek navrchu)
1. From the Hegemony capital, by train.
2. From the Concord capital, by telegram.
3. From the border crossing, on foot.
4. By wire, from a station café.
5. From the quiet side of the front.
6. By letter, two days late.
7. From a third-class carriage.
8. From a hotel with no hot water.
9. From the press room, where the lamp is lit.
10. Overheard on the platform.
11. By telephone, badly.
12. From the market square.

## Patky (jedna věta na konec, volitelná)
1. Nobody asked the soldiers. Nobody ever does.
2. The war goes on. So does the soup.
3. In both capitals the clocks agree on the hour. Nothing else.
4. Prices rose in the capital. So did the mood. Not for the same people.
5. Both newspapers agreed on the headline. It was the first time.
6. A cat was seen walking through the ministry. Nobody stopped it.
7. The post office reports that letters to the front are heavier than letters from it.
8. The weather in the capital is fine. It will not last.
9. Tomorrow will be the same, only later.
10. Our correspondent was offered a medal and said he would rather have tea.

## A. Kóta dobyta (`{hill}`)
**Hegemonie vyhrála (von Brandt):**
1. Marshal von Brandt received the news of {hill} standing up. Then he sat down. That is how the staff knew he was pleased.
2. The marshal has ordered {hill} held. He did not say for how long. Nobody asked.
3. Marshal von Brandt wired the capital: "{hill} is ours. Send boots."
4. At headquarters the marshal marked {hill} on his map with a small black pin. It is the only pin he owns.
5. Marshal von Brandt thanked the men of {hill} in one word. Sources say the word was "Good."
6. The marshal has added {hill} to his list of ridges. It is the short list, the ridges he took back.
**Hegemonie prohrála (von Brandt):**
7. Marshal von Brandt lost {hill} this week. He has asked for a pencil and a map. The staff left quickly.
8. The marshal says {hill} was never important. He said so eleven times.
9. Marshal von Brandt has ordered {hill} taken back. The order is one line long.
**Concord vyhrál (Hale):**
10. President Hale told the league that {hill} proves the war can be won with patience. The league applauded for a full minute.
11. In the capital the bells rang for {hill}. President Hale asked them to stop after an hour. They did not.
12. President Hale sent a telegram to {hill}: "Well done. Please keep the telegram."
13. The president says {hill} was won by farmers, teachers and bakers. He listed their trades twice.
14. President Hale promised every soldier at {hill} a letter from him. He has started writing them by hand.
15. President Hale read the news from {hill} aloud to the council. Then he read it again, slower, for the newspapers.
**Concord prohrál (Hale):**
16. President Hale told the league that the loss of {hill} is "a temporary arrangement."
17. The president says {hill} was expected to fall. Newspapers are asking who expected it.
18. President Hale has called for calm over {hill}. He called it loudly.

## B. Těžký den (`{fallen}` padlých)
**von Brandt:**
1. The marshal read the casualty list standing. He read all of it.
2. Marshal von Brandt cancelled dinner. He gave no reason. He did not need to.
3. The marshal ordered the flags lowered, then raised, then stood very still.
4. Marshal von Brandt asked for the lists in alphabetical order, so that nobody would be skipped.
5. Marshal von Brandt walked the line after the shelling. He said nothing. The men stood straighter anyway.
**Hale:**
6. President Hale spoke for ten minutes about the fallen. The newspaper men stopped writing after the third.
7. President Hale asked every town to ring one bell for each soldier lost. Some towns ran out of bells.
8. The president gave no speech today. He sat with the lists. The league understood.
9. "I will not say the war is anything but hard," President Hale told reporters.
10. President Hale has asked the league to send blankets, not flags.
**Wray:**
11. Our correspondent was in the capital when the lists arrived. The street went quiet. It was the loudest day he has known.
12. Wray counted the black armbands on one tram. He stopped at forty.

## C. Počasí (`{weather}`)
**von Brandt:**
1. Marshal von Brandt says the weather is the enemy's problem. The weather has not been told.
2. The marshal ordered the rain to stop. It continued.
3. Fog covers the front. The marshal sent word that fog is not an excuse. The fog sent no reply.
4. Marshal von Brandt inspected the mud personally. He is reported to be displeased with it.
**Hale:**
5. President Hale says the snow falls equally on both armies. The papers called it a fair remark.
6. The president praised the rain: "It is good for the crops." The soldiers did not cheer.
7. President Hale asked every town for warm socks. The first parcels left this morning.
8. The president has asked the league to be patient with the storm. The storm is not in the league.
**Wray:**
9. Wray writes that the mud in the capital is only a street deep. At the front it is a different measurement.
10. Our correspondent says the wind in the capital smells of coal. At the front it smells of other things.

## D. Nemocnice, kryty, stavby z hlasování
**von Brandt:**
1. The marshal has approved a new hospital. He inspected it for ninety seconds and called it "acceptable." Medics say that is a medal.
2. Marshal von Brandt ordered more stretchers. The order arrived before the stretchers.
3. The marshal inspected the new dugouts. He knocked on the roof twice, then went inside.
**Hale:**
4. President Hale opened the new hospital by cutting a bandage instead of a ribbon.
5. The president thanked the nurses of the league. He promised them more beds and fewer speeches.
6. President Hale asked the league to pay for another dugout. The league paid for two. He is thinking about it.
**Wray:**
7. Wray visited the new aid post. He says the best thing there was a cup of tea and a medic who did not look up.
8. Wray asked a medic what the hospital needs. "Time," said the medic. Wray wrote it down and underlined it.

## E. Noční raid
**von Brandt:**
1. Marshal von Brandt read the raiders' report twice. Then he asked for the names of the three who came back first.
2. The marshal does not praise night raiders. He gave them extra soup.
3. Marshal von Brandt has ordered the lightning patch sewn for the raiders. The tailors were told to use good thread.
**Hale:**
4. President Hale calls the night raiders "the quiet part of a loud war." He asked that their names stay off the posters.
5. The president thanked the raiders by letter. It was short. He wrote it himself.
6. In the capital the stitchers have been told to expect more orders for the star patch.
**Wray:**
7. Wray asked a raider what it feels like to cross the wire at night. "Cold," said the raider. Wray wrote it down.
8. Our correspondent was shown a raider's boots. They were a different colour on each foot. Nobody explained.

## F. Letadlo, pilot
**von Brandt:** 1. The marshal does not trust aeroplanes. He has now asked for six. 2. Marshal von Brandt watched the aeroplane land. He saluted the pilot, not the machine.
**Hale:** 3. President Hale took a short flight. He says he will not do it again. He says it twice a day. 4. The president praised the pilots as "the only men in the war who can see all of it." They did not reply. They were busy.
**Wray:** 5. Wray was offered a flight and said he preferred to be wrong from the ground.

## G. Klidný den (náplň)
**von Brandt:** 1. Marshal von Brandt walked the line in the rain. He nodded at one soldier. That soldier is now famous. 2. The marshal has issued a new rule: boots must be dry. No further details were given. 3. A rumor says the marshal laughed once. Headquarters denies it. 4. The marshal has asked for more forms. He does not ask for more men. He says men come by themselves.
**Hale:** 5. President Hale wrote to a soldier's mother. The letter is three pages. She has asked for a fourth. 6. The league voted on renaming the war. The vote was a tie. The war kept its name. 7. President Hale ate a soldier's ration and called it fine. The soldier asked for it back. 8. President Hale gave a speech about bread. It was received warmly. The bread was received more warmly.
**Wray:** 9. Wray crossed the border by train. Both guards asked for his papers. Neither guard could read them. 10. Our correspondent reports that both capitals are sure they are winning. Each sent him a very nice letter about it. 11. Wray found a map of the war in a café. It was drawn on a napkin. Both sides agreed it was accurate. 12. A boy in the market asked Wray which side was better. Wray said he would think about it. He is still thinking.

---
## Ukázka DLOUHÉ verze pro patrony (4–6 vět; skládá se z dateline + věta A/B/… + 2 doplňky z `long` šablon)
**„The ridge and the pin“** (příklad, kóta dobyta Hegemonií):
From the Hegemony capital, by train.
Marshal von Brandt received the news of Hill 304 standing up. Then he sat down. That is how the staff knew he was pleased.
Our correspondent was in the room. The marshal marked the hill on his map with a small black pin, and then asked for another pin. There was no other pin. A major was sent to find one. He has not returned.
"Hold it," said the marshal, to nobody. A clerk wrote it down.
In the Concord capital the news arrived at lunch. President Hale put down his spoon. He said only: "We will need a longer speech."
Nobody asked the soldiers. Nobody ever does.

## Co zbývá rozhodnout
- Souhlas s texty a frekvencí (2–3× týdně, max. 1 na vydání).
- Jestli patroni dostávají dlouhou verzi každý týden (Field Post, Officers' Mess), nebo jen občas.
- Potvrdit jméno **President Elias Hale**.
- Až potom: kód (`engine/world.js`, šablony do `themes/front-ww1/world.json`, vzhled v Gazette), test 90 dní proti opakování.
