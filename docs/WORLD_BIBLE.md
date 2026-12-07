# MUD & IRON: základ světa (WORLD BIBLE), NÁVRH k odsouhlasení (7. 12. 2026)

Stav: **NÁVRH**. Nic z toho není ve hře ani v `docs/CANON.md`, dokud to uživatel neodsouhlasí. Navazuje na `docs/LORE.md`, `docs/LEADERS.md`, `docs/THIRD_POWER.md`, `docs/CANON.md`.
Texty pro hru a IG budou anglicky, jednoduchou angličtinou. Tady česky pro uživatele, anglické názvy a věty jsou k použití.
Pravidla: žádné skutečné země, osoby ani náboženské symboly; ton vážný; nepřítel není zlý, jen na druhé straně drátu; obě strany mají pravdu i křivdu.
Mapa: `docs/world/world_map.png`, znaky států `docs/world/emblems.png` (kresba v kódu, `docs/world/make_world_map.py`).

---

## 0. Co je v tomhle návrhu a co se tluče se starým (rozhodnout)

| # | Stará věc | Návrh | Proč |
|---|---|---|---|
| 1 | `LORE.md`: Hegemonie na JIHU, Concord na SEVERU | **Hegemonie na severu, Concord na jihu** | Tak je to na mapě hry (Hegemonie nahoře). Canon už radí „světové strany nepsat“; s tímto je mapa světa i fronta stejná a lore se přestane tlouct s hrou. Stačí upravit jednu větu v `LORE.md`. |
| 2 | `LORE.md`: „před sedmi lety poplatky, od té doby se zakopaly“ | Poplatky před **sedmi lety**, blokáda před **čtyřmi**, první výstřely před **třemi zimami**. Hra začíná ve **třetí zimě zákopů**. | Sedm let zákopů je moc; takhle je válka dost stará, aby měla historii, a pořád čerstvá. |
| 3 | Kharsun = bývalá kolonie Concordu, nezávislá před 2 lety (canon) | **Beze změny.** Přidáno proč: Concord stáhl z kolonie vojsko na sever, povstání vyhrálo, zbraně zůstaly u Concordu. | Vysvětluje „muži a přístav, žádné zbraně“. |
| 4 | Port Ember neutrální, obchoduje s oběma (canon) | **Beze změny**, přidáno: sídlo Kanálové komise a jediná neutrální banka. | Dává mu roli v příběhu. |

Pokud uživatel řekne „ne“ k bodu 1, mapa se jen překlopí; zbytek textu stojí.

---

## 1. Svět v jedné stránce

Svět je **hrana velké kotliny**, ve které se tři sta let potkávají dvě civilizace, které se nikdy neměly rády, ale bez sebe nepřežijí.
Na **severu** leží **Hegemonie**: hory plné uhlí a železa, továrny, železnice, disciplína. Na **jihu** leží **Concord**: úrodné roviny, přístavy, města s cechy a radami, svaz, který si všechno odhlasuje.
Mezi nimi je úzká kotlina **Blackwater Basin** a středem prochází **Blackwater Canal**, jediná vodní cesta, kterou se uhlí a ocel dostávají k moři a obilí a sůl k továrnám. Kdo drží zdymadla, drží druhému hrdlo.
Za jižním mořem leží pouštní svět, který válka teprve zasahuje: **Kharsun** (bývalá kolonie Concordu) a **Emirát Zahran**. Na severním moři je **Nordhaven Sound** s ostrovy **Skerry**. Mezi tím vším sedí neutrální obchodní město **Port Ember**.

Válka je ve **třetí zimě zákopů**. Hráč je voják jedné ze stran. Hra je deník fronty.

---

## 2. Zeměpis (viz mapa)

### 2.1 Basin a kanál (místo hry)
- **Blackwater Basin:** pás země široký ~80 km, dlouhý ~120 km, spojuje sever s jihem. Jíl, bahno, vápencové kopce, rašeliniště. Zima tvrdá, jaro bahnité.
- **Blackwater Canal:** postaven před **80 lety** jako společné dílo (viz historie). Teče od uhelných dolů **Cinderfell** (sever) přes Basin až k **Port Ember** (jižní pobřeží). 14 zdymadel. **The Locks** (zdymadla č. 6 až 9) jsou uzel, o který se bojuje: kdo je drží, řídí plavbu.
- **Kóty ve hře a jejich lore:**
  - **Verdel Ridge:** hřeben, kde stál kdysi pohraniční hrad rodu Verdel; dnes vápencové kamenolomy. Dobyl ho Concord (Den 3).
  - **Hill 304:** nemá jméno, jen výšku v metrech ze starých map. Pozorovatelna: z vrcholu je vidět na 30 km.
  - **Grey Mill:** zrušený vodní mlýn s lazaretem (hospic pro nemocné horníky).
  - **Blackwater Canal** (kóta): zdymadlo č. 7, kam dosáhne každé dělo.
  - **Bone Quarry:** lom na vápenec, ve kterém se našly kosti dávné bitvy před dvěma sty lety (proto jméno). Mina (Den 28) tam Hegemonie vyhodila Concord.
- **Sektory hry** (R-C8, Q-F17, …): označení vojenských map; písmeno = pás (F = přední linie, C = komunikační, S = podpora, T/M/N = zázemí), číslo = pořadí. Nejsou to místa ve světě, jsou to řádky v mapách štábu.

### 2.2 Hegemonie (sever)
- **Hlavní město Brenhold** (ocelárny, velitelství, parlament Hollensaal). Další: **Hollenwerk** (zbrojovka), **Rothmund** (přístav na Nordhaven Sound, loděnice, ponorky), **Cinderfell** (uhelné doly na horním konci kanálu).
- Podnebí: zima dlouhá, léto krátké a prašné od továren. Hory na severu, pláň uprostřed, na jihu se země sbíhá do Basinu.
- Zdroje: **uhlí, železo, ocel, stroje, výbušniny**. Slabina: **jídlo a moře** (chleba se dováží; přístav Rothmund zamrzá).

### 2.3 Concord (jih)
- **Hlavní město Aldermere** (sídlo „Ligy“, shromáždění delegátů měst). Další: **Fenwick** (soukeníci, plátno), **Saltmarsh** (přístav, solné pánve, loděnice), **Marlow Ford** (trh na řece).
- Podnebí: mírné, zimy mokré. Úrodné roviny, sady, pastviny, pobřeží.
- Zdroje: **obilí, vlna, sůl, ryby, lodě, kapitál**. Slabina: **zbraně a ocel** (musí kupovat; „dluh za pušky“ u Zahranu a u bank v Port Ember).

### 2.4 Daleký jih (už v canonu)
- **Kharsun** (Republic): pouštní pobřeží, přístav **Dhar Kesh** (jméno k potvrzení), datlové háje, solné pánve. Vojáci **Sand Corps**. Lidé nesli ze všeho nejvíc dluhy a mají dlouhou paměť.
- **Zahran** (Emirát): bohatá studna a přístav na východ od Kharsunu, karavanní stezky, dlouholetý obchodní partner Concordu. Nepřítel Kharsunu o vodu a přístavy.
- **Šedá zóna mezi nimi:** Pustina **Qal Ashar** (Vyprahlá pláň), sporná oáza **Umm Dahab**. (Jména nejsou skutečná, jsou vymyšlená „arabizující“ stejně jako je Hegemonie „germanizující“ a Concord „anglicizující“; žádná skutečná země ani vlajka, žádné náboženské symboly.)

### 2.5 Neutrálové
- **Port Ember:** město-stát na jižním konci kanálu. Sídlo **Kanálové komise** (spor o její pravomoc je zápalka války) a banky **Ember & Tarn**, která půjčuje oběma stranám. Starosta se jmenuje **Harbour Master Oswin Pell** (starý, nikdy nic neřekne přímo; hláška „coal does not ask who buys it“ je jeho). Vlajka: půl modrá, půl oranžová, žlutý kotouč.
- **Skerry:** ostrovy v Nordhaven Sound, **království lodí**: neutrální, plují pod vlastní vlajkou, hlídkují v Soundu, mají záruky od obou stran. Jejich lodě převážejí poštu a pomoc Červeného kříže ve hře (sbírky a balíčky).
- **Tarnholt (hory na západě, volitelné):** knížectví hodinářů a bankéřů, dává dluhy oběma stranám. Použít později jako „vlak s mírovými delegáty“.

---

## 3. Historie (jak se to stalo)

### 3.1 Dávná minulost (každý Concord/Hegemonie má vlastní verzi)
- **Před 600 lety:** království **Verran** vládne celé kotlině. Severní lordi (rudy, hory) a jižní města (obilí, moře) pod jedním králem, který nikoho nezajímal.
- **Před 300 lety:** Verran se rozpadá po „Zimě hladu“. Sever (lordi + zbrojíři) se spojí v **Hegemonii** (přesvědčení: „Řád drží linii“). Jih (města, cechy, sedláci) vytvoří **Concord** (přesvědčení: „Společně držíme“). Basin zůstane sporný: společné pohraničí, kam chodí oba.
- **Před 200 lety:** bitva v **Bone Quarry**: obě strany zjistily, že ve sporném lomu padne tolik lidí, že se nikdo nepřihlásí k vítězství. Dva dny po ní se stala první **Midwinter Quiet** (viz 6.3): dvě armády si poslaly polévku. Tradice zůstala.

### 3.2 Kanál (příčina)
- **Před 80 lety:** po dvou generacích sporů se obě strany dohodnou na **Canal Compact**: kanál si postaví společně (Hegemonie ocel a stroje, Concord práci a peníze), poplatky půl na půl, řídí ho **Canal Commission** v Port Ember (tři členové za každou stranu + neutrální předseda). Smlouva platí **na 75 let** a končí **před 7 lety**.
- **80 až 10 let zpět:** zlatý věk. Uhlí jde na jih, obilí na sever. Hegemonie roste na pětinásobek (továrny), Concord zbohatne na lodích a koloniích v daleké jižní poušti (**Kharsun**).
- **Hlavní zdroj napětí:** Hegemonie už nemůže uživit sama sebe: továrny potřebují víc obilí, než jí Concord prodá za cenu, kterou by zaplatila. Concord sleduje, že Hegemonie sedí na zbrojní průmysl a „jednou ho použije“.

### 3.3 Cesta k válce (7 let zpět až dnes)
| Kdy | Co se stalo | Hegemonie říká | Concord říká |
|---|---|---|---|
| **Před 7 lety** | Compact vypršel. Obě strany odmítají obnovit na starých podmínkách. Hegemonie zvedne poplatek za průplav o třetinu „na údržbu“. | „Měli jsme na to právo, kanál je naše práce.“ | „Zradili smlouvu a vydírají nás.“ |
| **Před 6 lety** | **Incident u zdymadla č. 6:** v noci se potopil uhelný člun, utonulo 31 zdymadlářů (oba národy). Nikdo neví proč. Každá strana obviňuje druhou. | „Concord podkopal hráz.“ | „Hegemonie vyhodila člun do povětří, aby měla záminku.“ |
| **Před 4 lety** | Concord uzavře svoje přístavy pro hegemonské lodě (**blokáda**). Hegemonie obsadí první kóty „na ochranu plavby“ (Verdel Ridge, Hill 304). | „Ochranná akce.“ | „Útok na naše hranice.“ |
| **Před 3 zimami** | Spor na kóte Verdel Ridge: první výstřely. Po třech týdnech se obě strany zakopají. Začíná **zákopová válka**. | | |
| **Před 2 lety** | Concord stáhne vojsko z jižní kolonie, Kharsun se **vzbouří a vyhraje** (zbraně ale zůstaly u Concordu). | | |
| **Letos (Den 1 = 9. 11.)** | Náš příběh začíná: **třetí zima**. Obě armády zaplnily Basin. | | |

**Proč se nedá válku prostě ukončit:**
1. **Kanál:** kdo ho nemá, nemá zimu (Hegemonie jídlo, Concord ocel).
2. **Dluhy:** oba národy mají dluhy v Port Ember; vítěz je odpustí, poražený je zaplatí.
3. **Pýcha:** po 31 mrtvých zdymadlářích žádný vůdce nechce být ten, kdo „se omluvil jako první“.
4. **Noviny:** obě země mají cenzuru; každý věří své verzi.
5. **Třetí hráči:** Kharsun a Zahran se vsadili na každou stranu; mír by je odhalil.

### 3.4 Válka od Dne 1 (to, co hráči už zažili)
Hra už vyprávěla: dobytí Verdel Ridge (Concord), Hill 304 (Hegemonie), plyn a masky (Den 23), piloti (Den 9+), Blackwater Canal, Bone Quarry (Hegemonie, mina Den 28), třetí mocnost z jihu (Den 4: Kharsun, Zahran, sestřelené letadlo). Tyto události **jsou součástí historie** a nemění se.

---

## 4. Dvě strany do hloubky

### 4.1 Hegemonie
- **Zřízení:** Rada maršálů a Průmyslová komora; nejvyšší je **Maršál Ludwig von Brandt** (podepisuje rozkazy sám). Parlament Hollensaal jen schvaluje.
- **Duch:** práce je ctnost, nedbalost je zločin. Zvony ve slévárnách odbíjejí směny. Hesla: **Order holds the line**, **the Machine**.
- **Armáda:** branná povinnost, ocelové helmy, disciplinovaný, silná na děla, chce hlášení a mapy. Ranky: private, corporal, sergeant, lieutenant, captain, colonel, marshal.
- **Víra:** **Řád Ohniště** (the Hearth): modlitba za práci, ohně v kamnech, kaplan čte jména padlých jako řádky v knize slévárny. (Žádná skutečná církev.)
- **Slang:** *the Machine* (armáda), *the Book* (seznam padlých), *cold iron* (slib), *the Clock* (rozkaz z hlavního města). „Poslouchej Hodiny“ = dělej, co ti řekli, i když je to hloupé.
- **Slabina:** dlouhé vedení; rozkaz z Brenholdu často nesedí na bláto.
- **Vztah k Concordu:** považuje je za nepořádný, líný, věčně hlasující národ.

### 4.2 Concord
- **Zřízení:** **League of Towns**: každé město pošle delegáta na sněm v Aldermere. **President Elias Hale** je volený předseda (bývalý učitel a novinář, nikdy nestřílel). Rozhoduje se hlasováním; rozkazy často vznikají diskusí.
- **Duch:** všichni dohromady jsou silnější. Hesla: **Together we hold**, **the Union**.
- **Armáda:** milice a dobrovolníci, olivové kabáty, žlutá hvězda Ligy. Silná v odhodlání a zásobování z venkova, slabá na zbraně.
- **Víra:** **Společný stůl** (the Table): jídlo je posvátné, v noci před bitvou se sdílí chléb. Kaplan = „host stolu“, čte jména padlých u společné večeře. (Žádná skutečná církev.)
- **Slang:** *the League* (stát), *the Table* (vojenská jídelna i svatá věc), *a friend at home* (člověk, který pošle balík), *the sums* (účty za pušky). „Počítat součty“ = zkoušet si, jak nás to bude stát.
- **Slabina:** málo oceli; rozhodování je pomalé; dluhy.
- **Vztah k Hegemonii:** považuje ji za stroj bez duše, který nechápe, že lidi se nedají vypnout.

### 4.3 Co mají společné (aby hráči cítili „nepřítel je člověk“)
- Zimu, bahno, vši, dopisy z domova, stejné písně pod jinými slovy.
- **Midwinter Quiet:** zimní příměří z doby po bitvě v Bone Quarry (6.3).
- Stejné neutrální přístavy, stejné banky, stejné noviny z Port Ember (ty jsou jediné, které čtou obě strany).

---

## 5. Svět mimo frontu (zdroj pro rubriku News from the world)

| Okruh | Obsah | Hlasatel |
|---|---|---|
| **Hlavní města** | Hegemonie: příděly chleba, slévárny na třetí směnu, ženy v zbrojovkách. Concord: Liga hlasuje o zimní půjčce, farmáři posílají obilí, města boty. | von Brandt (příkaz), Hale (projev) |
| **Port Ember** | Komise nezasedá, banka Ember & Tarn „drží účty“, uhlí a ocel stojí na molu. Hláška Oswina Pella. | Wray |
| **Nordhaven Sound a Skerry** | Ponorky, blokáda, mlha; lodě Skerry převážejí poštu a sbírky. | Wray |
| **Jih** | Kharsun: Sand Corps se učí střílet z pušek, které nemá. Zahran: karavany a půjčky Concordu. Dohoda o spojenectví. | oba vůdci + Wray |
| **Domácí fronta** | Cenzura pošty (škrtají „I miss you“), uprchlíci z Basinu, sbírky na boty. | Wray |
| **Technika** | Plyn, letadla, tanky, miny, polní telefon: vždy, **až** to hra spustí. | štáby |

**Pravidla psaní (z lore-check):** jednostranná propaganda u von Brandta a Halea, neutrálně Wray; žádná jména hráčů; vázat na dnešní události.

---

## 6. Obyčejný život a kultura

### 6.1 Jídlo, počasí, nemoci
- Hegemonie: „sloupkový chleba“ (černý, dlouhá trvanlivost), polévka z kořenové zeleniny, kafe z cikorky. Concord: bílý chléb, sýr, jablka, pivo „lehké“.
- Zimní nemoci: zákopová noha, kašel, plyn. Nemocnice (grey mill, dugout) jsou v lore kdysi hospice.

### 6.2 Hudba a písně
- Hegemonie: pochody a hymna slévárny **„Forge Bell“**. Concord: lidové písně a **„Give Me the Table“**.
- Písně přes drát (už byla scéna `song` v reelu Day 7) = obě strany znají stejné nápěvy.

### 6.3 Svátky (pro události v kalendáři)
- **Midwinter Quiet** (**21. až 25. 12. ve hře**, tj. brzy): od bitvy v Bone Quarry se v noci nejdelší tmy přestane střílet jednu noc. Dnes ho obě armády „respektují“, ale nikdo neví, jestli letos vydrží. **Skvělá událost na vánoční příměří (nápad z Discordu).** Návrh mechaniky: jedna noc bez dělostřelby, výměna polévky a dopisů, lze využít k příběhům (kontakt přes drát) i k rizikům (zrada).
- **Founders' Day** (Hegemonie, jaro), **Harvest Table** (Concord, podzim): prázdniny v zázemí, ve hře jen zmínka.

### 6.4 Technika a doba
- Rok neurčen, ale doba je **přechod z uhlí na elektřinu**: telegraf, polní telefon, rádio ve vývoji, letadla (jen dvouplošníky), plyn, tanky, miny, ponorky. Odpovídá hře.
- Nic z doby po tomhle období (nad rámec toho, co hra už spustila).

---

## 7. Postavy (stálé, málo)
Stávající: **Maršál Ludwig von Brandt** (Hegemonie), **President Elias Hale** (Concord), **Tomas Wray** (neutrální korespondent), plukovník **Anselm Roth** (štáb Hegemonie), rotmistr **Osk Brann**, doktorka **Mara Ellis** (Concord).
Nové (NÁVRH, jen jména a role, nic se nezapisuje):
- **Harbour Master Oswin Pell**, Port Ember: starý přístavní mistr, poslední člověk, kterému důvěřují oba národy.
- **Admirál Sorrel Haye**, Skerry: velí lodím, které nesmí nikdo zastavit.
- **Zahran: Emir Tahir al-Dahab (k zvážení jména)** a **kapitán Idris Karim** (z návrhu Kharsun, nepoužívat jako fakt, dokud neodsouhlasí).
- **Hrdinové z hráčů**: deník fronty zůstává o skutečných lidech; vůdci nikdy nepřebijí hráče.

---

## 8. Otevřená „tajemství“ (aby svět táhl dlouho)
1. **Kdo potopil člun u zdymadla č. 6?** Obě strany to svádějí na druhou. Odpověď (zatím jen pro autora): **nehoda z nedbalosti na obou stranách** (Hegemonie nechala zdymadlo bez opravy, Concord přetížil člun), nikdo se nechce přiznat. Odhalit se může, až se válka chýlí ke konci.
2. **Co stojí v Compactu?** Text smlouvy je uložen v trezoru Port Ember. Doložka 14 říká, že při sporu **rozhoduje neutrál** a že **oba musí složit zbraně na jednu noc** (Midwinter Quiet je původně právní povinnost). Obě strany tuhle doložku zamlčují.
3. **Banka Ember & Tarn** drží dluhy obou stran; kdyby válka skončila, banka by přišla o zisk. Je v zájmu banky, aby se nevyhrálo.
4. **Tomas Wray** ví víc, než říká (kdo ho platí? kam cestuje?). Nepřijde hned.
5. **Kharsun a Zahran** (spolu s letadlem): Kharsun potřebuje zbraně, Zahran peníze. Co se stane, když se Hegemonie a Zahran dohodnou za zády obou?
6. **Konec války:** žádný hráč neví; konec může být (a) příměří přes Midwinter Quiet, (b) vítězství jedné strany po Blackwater Canal, (c) nová válka na jihu, která přetáhne vojáky. Rozhodne se později a jen s uživatelem.

---

## 9. Jak to dostat do hry (po souhlasu, nic se nestaví samo)
1. **Fáze A (jen text, nulové riziko):** upravit `LORE.md` (strany světa), doplnit `CANON.md`, rozšířit rubriku News from the world o jedno téma týdně (Port Ember, Skerry, Midwinter Quiet).
2. **Fáze B (obrázky):** mapa světa jako obrázek v Gazette a na Patreonu (`world_map.png` je skica), znaky států, plakáty „Order holds the line“ a „Together we hold“; vše v pixel stylu hry (kresba v kódu nebo PixelLab arch 208×140 po náhledu).
3. **Fáze C (události):** **Midwinter Quiet** (noc bez střelby, 21. až 25. 12.), příběhy o doložce 14 a lodích Skerry.
4. **Fáze D (nová místa):** pouštní fronta (Kharsun/Zahran), jen po souhlasu.
5. **Vazby na existující mechaniku:** blokáda Port Ember = méně munice (AMMO slabší); sbírka Skerry = lepší zimní boty; banka = dluhy.

---

## 10. Co od uživatele potřebuju odsouhlasit
1. **Hegemonie na severu, Concord na jihu** (bod 0.1).
2. **Časová osa:** poplatky před 7 lety, člun před 6, blokáda před 4, výstřely před 3 zimami (bod 0.2).
3. **Základní příčina:** vypršení smlouvy o kanálu + incident u zdymadla č. 6 (31 mrtvých, nevyřešeno), s tajným pozadím „nehoda na obou stranách“.
4. **Název smlouvy `Canal Compact` a doložka 14 (neutrál rozhoduje, noc bez zbraní)**: líbí se?
5. **Midwinter Quiet** jako zimní příměří 21. až 25. 12. (mechanika až po souhlasu): chceš to?
6. **Nová jména:** Brenhold, Hollenwerk, Rothmund, Cinderfell, Aldermere, Fenwick, Saltmarsh, Dhar Kesh, Oswin Pell, Skerry. Ponechat, nebo změnit?
7. **Obrázky světa:** jen mapa a znaky v kódu (hotové jako skica), nebo i PixelLab? (před generováním ukážu mockup a cenu).
