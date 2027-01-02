// Režim natáčení promo videí: /?reel=<scénář>&vacant=700 (jen vývojový server).
// Čas běží po snímcích (window.__reel.frame), takže nahrávání (tools/record-reel.mjs) je plynulé a přesné.
// Scénář = dráha kamery, titulky a události (výstřely, granáty, dávky) v sekundách.

const SCRIPTS = {
  // 1) upoutávka: atmosféra a výzva k naverbování
  teaser: ({ hx, hy, cx, cy, mid }) => ({
    seconds: 22,
    camera: [
      [0, hx - 200, mid, 1.5],
      [6, hx - 60, hy - 10, 3.0],
      [11, hx + 80, hy - 10, 3.4],
      [15, cx + 40, cy - 14, 3.4],
      [22, cx + 200, mid, 1.5],
    ],
    captions: [
      [0.5, 3.6, 'THE GREAT WAR ENDED.', 'big'],
      [3.8, 7, 'HERE, IT NEVER DID.', 'big'],
      [7.5, 11, 'EVERY FOLLOWER\nIS A SOLDIER.', 'big'],
      [11.3, 14.8, 'EVERY DAY\nTHE FRONT DECIDES.', 'big'],
      [15.2, 18.5, 'PICK A SIDE.', 'big'],
      [18.6, 22, 'COMMENT\nCONCORD  or  HEGEMONY\n@mudandiron', 'cta'],
    ],
    events: [
      [2.2, 'shell', 0], [5.5, 'shell', 1], [8.2, 'shoot', 0], [9.4, 'shoot', 0], [10.1, 'shell', 0, true],
      [12.0, 'shoot', 0], [12.6, 'shoot', 0], [13.3, 'shoot', 0], [16.0, 'shoot', 1], [16.8, 'shoot', 1],
      [17.4, 'shell', 1, true], [19.5, 'shell', 0], [20.6, 'shell', 1],
    ],
  }),
  // 2) vyber si stranu: Hegemonie zepředu, přes zemi nikoho, Concord zezadu
  sides: ({ hx, hy, cx, cy, mid }) => ({
    seconds: 18,
    camera: [
      [0, hx, hy - 10, 3.6],
      [6, hx + 60, hy - 6, 3.6],
      [9, (hx + cx) / 2, mid, 2.0],
      [12, cx - 40, cy - 14, 3.6],
      [18, cx + 40, cy - 14, 3.6],
    ],
    captions: [
      [0.4, 5.6, 'THE HEGEMONY\nIRON ENDURES.', 'heg'],
      [6.2, 8.8, 'BETWEEN THEM:\nSIX WINTERS OF MUD.', 'big'],
      [9.2, 14.2, 'THE CONCORD\nTOGETHER, OR NOT AT ALL.', 'con'],
      [14.6, 18, 'WHICH SIDE\nARE YOU ON?\nCOMMENT BELOW', 'cta'],
    ],
    events: [
      [1.2, 'shoot', 0], [2.4, 'shoot', 0], [3.1, 'shoot', 0], [4.5, 'shoot', 0], [7.2, 'shell', 0], [8.4, 'shell', 1],
      [10.5, 'shoot', 1], [11.6, 'shoot', 1], [12.8, 'shoot', 1], [13.7, 'shell', 1, true], [16.0, 'shoot', 1],
    ],
  }),
  // 4) nábor: prázdná stanoviště čekají na jména
  enlist: ({ hx, hy, cx, cy, mid }) => ({
    seconds: 18,
    camera: [
      [0, cx - 60, cy - 14, 4.6],
      [5, cx + 20, cy - 14, 4.6],
      [9, cx + 60, mid, 1.6],
      [13, hx + 40, hy - 10, 3.8],
      [18, hx - 40, hy - 10, 3.8],
    ],
    captions: [
      [0.4, 4.4, 'THIS RIFLE\nHAS NO NAME YET.', 'big'],
      [4.6, 8.6, 'THE FRONT NEEDS\nEVERY HAND.', 'big'],
      [9.0, 12.6, 'YOUR FRONT\nNEEDS YOU.', 'big'],
      [13.0, 18, 'ENLIST NOW\nCOMMENT\nCONCORD or HEGEMONY\n@mudandiron', 'cta'],
    ],
    events: [[2.0, 'shoot', 1], [3.2, 'shoot', 1], [6.4, 'shell', 1], [10.4, 'shell', 0, true], [14.0, 'shoot', 0], [15.2, 'shoot', 0], [16.6, 'shoot', 0]],
  }),
  // 3) jak se přidat: vyber stranu, napiš komentář, najdi se na frontě
  howto: ({ hx, hy, cx, cy, mid }) => ({
    seconds: 16,
    camera: [
      [0, cx - 120, mid + 60, 2.2],
      [5, cx - 30, cy - 14, 3.2],
      [10, cx, cy - 14, 4.4],
      [16, cx + 30, cy - 14, 4.4],
    ],
    captions: [
      [0.3, 3.8, '1. FOLLOW\n@mudandiron', 'big'],
      [4.0, 8.2, '2. COMMENT YOUR SIDE\nUNDER THE PINNED REEL\nCONCORD / HEGEMONY', 'big'],
      [8.4, 12.6, '3. YOUR SOLDIER\nTAKES A POST\nON THE FRONT', 'big'],
      [12.8, 16, 'FIND YOURSELF\nLINK IN BIO', 'cta'],
    ],
    events: [[2.0, 'shell', 1], [6.0, 'shoot', 1], [7.0, 'shoot', 1], [11.0, 'shoot', 1], [13.5, 'shell', 1]],
    select: 9.0, // otevře kartu volného stanoviště uprostřed záběru
  }),
};

const ease = (t) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export function startReel({ name, app, cam, life, map, theme, soldiers, ui, tick, tex, anims, select, hospitals }) {
  if (name === 'cine') {
    // samostatné filmové záběry (cinema-race.js): náhled a natáčení tools/render-cine.mjs
    return import('./reel-cine.js').then(({ startCineReel }) => startCineReel({ tex, anims }));
  }
  if (name === 'news') {
    // novinky na frontě: palba, role, XP, obvaziště, hlasování, rod, žebříčky (reel-news.js)
    return import('./reel-news.js').then(async ({ startNewsReel }) => {
      await startNewsReel({ cam, life, map, theme, soldiers, tex, anims, hospitals });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'barrage') {
    // noční bombardování + závod o kótu: kdo ji dobude, dostane dělostřelectvo (reel-barrage.js)
    return import('./reel-barrage.js').then(async ({ startBarrageReel }) => {
      await startBarrageReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front6') {
    // Day reel Day 6 (15. 11.): příběhy fronty s bublinami rozhovorů, ztráty s příčinami, kanál, hlasování (reel-front6.js)
    return import('./reel-front6.js').then(async ({ startFrontReel }) => {
      await startFrontReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'hook') {
    // krátký náborový reel pro nové publikum (~14 s, smyčka): komentář se stane vojákem, fronta, boj, výběr strany (reel-hook.js)
    return import('./reel-hook.js').then(async ({ startHookReel }) => {
      await startHookReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'tankcall') {
    // nábor tankistů 16. 12.: 13 s, bez hlasu, 34 míst (reel-tankcall.js)
    return import('./reel-tankcall.js').then(async ({ startTankCallReel }) => {
      await startTankCallReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'trialD') {
    // akviziční trial reel „I gave 2,500 strangers a gun“ (reel-trialD.js)
    return import('./reel-trialD.js').then(async ({ startTrialDReel }) => {
      await startTrialDReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'trialC') {
    // trial reel „I let 2,000 strangers…“ s aktuálními čísly, dělem a psy (reel-trialc.js)
    return import('./reel-trialc.js').then(async ({ startTrialCReel }) => {
      await startTrialCReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'trialA' || name === 'trialB') {
    // testovací reely pro neodběratele (A/B háček, ~16 s, smyčka): reel-trial.js
    return import('./reel-trial.js').then(async ({ startTrialReel }) => {
      await startTrialReel({ cam, life, map, theme, soldiers, tex, anims }, name.slice(-1));
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'sebs') {
    // krátký reel o propagandistovi Konradu Sebsovi (@_sebs.c_): jeho plakáty, voják, slova, bunkry, titul, výzva kreslit (reel-sebs.js)
    return import('./reel-sebs.js').then(async ({ startSebsReel }) => {
      await startSebsReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'thousand') {
    // náborový reel 1,000+ (19. 11.): počítadlo, bubliny komentářů, přehlídka otáčejících se rolí, výzva (reel-thousand.js)
    return import('./reel-thousand.js').then(async ({ startThousandReel }) => {
      await startThousandReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (/^news(6|7|8|9|10)$/.test(name)) {
    // Front News, epizody Day 6–10 (obecný scénář řízený konfigurací, reel-newsgen.js)
    const N = +name.slice(4);
    const mods = import.meta.glob('../../marketing/reels/news{6,7,8,9,10}.{script,data,cfg}.json', { eager: true, import: 'default' });
    const vos = import.meta.glob('../../marketing/reels/news{6,7,8,9,10}.vo.json', { eager: true, import: 'default' });
    const g = (k) => mods[`../../marketing/reels/news${N}.${k}.json`];
    return import('./reel-newsgen.js').then(async ({ startNewsGenReel }) => {
      await startNewsGenReel(N, { cam, life, map, theme, soldiers, tex, anims }, { script: g('script'), data: g('data'), cfg: g('cfg'), vo: vos[`../../marketing/reels/news${N}.vo.json`] });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'newshist') {
    // YouTube 16:9: „Why this war started“ (mapa, tři obrázky z PixelLabu, záběry ze hry; reel-newshist.js)
    return import('./reel-newshist.js').then(async ({ startNewsHistReel }) => {
      await startNewsHistReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'news5') {
    // Front News, epizoda Day 5 (13.–14. 11.): rozkaz WIRE, první drátařské čety, poslední noc děl, ranění v zákopu, Owenhart, Hill 304 97 : 79 (reel-news5.js)
    return import('./reel-news5.js').then(async ({ startNews5Reel }) => {
      await startNews5Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'news4') {
    // Front News, epizoda Day 4 (12.–13. 11.): kráter a známka, druhá noc pod děly, drát a drátaři, nemocnice, padlí, War Bonds, Hill 304 (reel-news4.js, cine-trench.js)
    return import('./reel-news4.js').then(async ({ startNews4Reel }) => {
      await startNews4Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'news3') {
    // Front News, epizoda Day 3 (11. 11.): spojka s číslem 100, pád Verdel Ridge, děla, lazaret, první padlí, déšť, Hill 304 (reel-news3.js, cine-trench.js)
    return import('./reel-news3.js').then(async ({ startNews3Reel }) => {
      await startNews3Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'news2') {
    // Front News, epizoda Day 2 (19. 11.): studený začátek detailem v kresleném zákopu (reel-news2.js, cine-trench.js)
    return import('./reel-news2.js').then(async ({ startNews2Reel }) => {
      await startNews2Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'news1') {
    // Front News, epizoda Day 1 (19. 11.): široké zpravodajské video na YouTube (reel-news1.js)
    return import('./reel-news1.js').then(async ({ startNews1Reel }) => {
      await startNews1Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'bonds') {
    // reel o podpoře (18. 11.): podporovatelé ve hře, proč, tři úrovně bez cen, jemná výzva (reel-bonds.js)
    return import('./reel-bonds.js').then(async ({ startBondsReel }) => {
      await startBondsReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'growth') {
    // akviziční trial reel: timelapse fronty Day 1 → Day 11 (reel-growth.js)
    return import('./reel-growth.js').then(async ({ startGrowthReel }) => {
      await startGrowthReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'lone') {
    // akviziční trial reel: jeden muž, 152 komentářů = granátů, Hegemonie přesto vyhrála (reel-lone.js)
    return import('./reel-lone.js').then(async ({ startLoneReel }) => {
      await startLoneReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'roll') {
    // akviziční trial reel: všechna jména podle pořadí narukování, „pause to find yourself“ (reel-roll.js)
    return import('./reel-roll.js').then(async ({ startRollReel }) => {
      await startRollReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'zaza') {
    // akviziční trial reel: rod Zaza, 4 smrti na jednom stanovišti (reel-zaza.js)
    return import('./reel-zaza.js').then(async ({ startZazaReel }) => {
      await startZazaReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'wire2') {
    // výzva WIRE před zimou (22. 11.): drát obou stran, riziko, COMMENT WIRE (reel-wire2.js)
    return import('./reel-wire2.js').then(async ({ startWire2Reel }) => {
      await startWire2Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'storm') {
    // výzva RAID + Storm Platoon (4. 12.) (reel-storm.js)
    return import('./reel-storm.js').then(async ({ startStormReel }) => {
      await startStormReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'storm2') {
    // výzva RAID + Storm Platoon (4. 12.), varianta se prohozenými stranami (reel-storm.js)
    return import('./reel-storm.js').then(async ({ startStormReel }) => {
      await startStormReel({ cam, life, map, theme, soldiers, tex, anims, variant: 'storm2' });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'dig') {
    // reel o kopání miny (5. 12.): Hegemonie kope, Concord ji brání, ženisti DIG (reel-dig.js)
    return import('./reel-dig.js').then(async ({ startDigReel }) => {
      await startDigReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front28') {
    // Day reel Day 28 (7. 12.): výbuch miny pod linií Concordu (reel-front28.js)
    return import('./reel-front28.js').then(async ({ startDay28Reel }) => {
      await startDay28Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front27') {
    // Day reel Day 27 (6. 12.): Gideon Chloe, mina roste, padlí (reel-front27.js)
    return import('./reel-front27.js').then(async ({ startDay27Reel }) => {
      await startDay27Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front26') {
    // Day reel Day 26 (5. 12.): Bone Quarry dobyt, tunel (mina), DIG, noční raid (reel-front26.js)
    return import('./reel-front26.js').then(async ({ startDay26Reel }) => {
      await startDay26Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front25') {
    // Day reel Day 25 (4. 12.): Mess Hall, reakce generálů na Kharsun, poděkování patronům (reel-front25.js)
    return import('./reel-front25.js').then(async ({ startDay25Reel }) => {
      await startDay25Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'trial1') {
    // Trial Reel 1 (14. 12.): „213 of my followers died yesterday“ (reel-trial1.js)
    return import('./reel-trial1.js').then(async ({ startTrial1Reel }) => {
      await startTrial1Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'help199') {
    // Virální krátký reel 18. 12.: „199 of us died yesterday“ (reel-help199.js)
    return import('./reel-help199.js').then(async ({ startHelp199Reel }) => {
      await startHelp199Reel({ cam, life, soldiers, anims, tex });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'share1') {
    // výzva Winter Supply (20. 12.): video jen o sdílení karty a označení účtu, pak bedny a příběh (reel-share1.js)
    return import('./reel-share1.js').then(async ({ startShare1Reel }) => {
      await startShare1Reel({ cam, life, soldiers, tex, theme });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'familyrifle') {
    // filmový reel „The rifle remembers“ (22. 12.): rodové pušky (reel-familyrifle.js)
    return import('./reel-familyrifle.js').then(async ({ startFamilyRifleReel }) => {
      await startFamilyRifleReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'yoursoldier') {
    // reel pro nové hráče „YOUR SOLDIER“ (21. 12.): vesnice, nábor, brána, hrdina na mapě, deník, nástupce (reel-yoursoldier.js)
    return import('./reel-yoursoldier.js').then(async ({ startYourSoldierReel }) => {
      await startYourSoldierReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'counting') { // Counting Reel (28. 12.): jeden záběr, 1 komentář → celá fronta (reel-counting.js)
    return import('./reel-counting.js').then(({ startCountingReel }) => startCountingReel({ life }));
  }
  if (name === 'drysocks') {
    // akviziční filmový reel „Dry socks“ (27. 12.): skutečný příběh dvou hráčů z příměří (reel-drysocks.js, cinema-socks.js)
    return import('./reel-drysocks.js').then(async ({ startDrySocksReel }) => {
      await startDrySocksReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'film50') {
    // filmové video „Day 50“ na šířku (29. 12.): shrnutí a atentát v Aldermere (reel-film50.js, cinema-d50.js); mapa se v kreslených scénách nepočítá
    return import('./reel-film50.js').then(async ({ startFilm50Reel }) => {
      await startFilm50Reel({ cam, life });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); if (!window.__reel.film || window.__reel.tickAll) tick(t * 1000); };
    });
  }
  if (name === 'front54') {
    // Day reel Day 54 na výšku (2. 1.): pušky v Barrowportu (reel-front54.js, cinema-d54.js)
    return import('./reel-front54.js').then(async ({ startDay54Reel }) => {
      await startDay54Reel({ cam, life });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); if (!window.__reel.film) tick(t * 1000); };
    });
  }
  if (name === 'front53') {
    // Day reel Day 53 na výšku (1. 1.): vyslanec z Dhar Kesh (reel-front53.js, cinema-d53.js)
    return import('./reel-front53.js').then(async ({ startDay53Reel }) => {
      await startDay53Reel({ cam, life });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); if (!window.__reel.film) tick(t * 1000); };
    });
  }
  if (name === 'front52') {
    // Day reel Day 52 na výšku (31. 12.): jak se zavřel kanál (reel-front52.js, cinema-d52.js)
    return import('./reel-front52.js').then(async ({ startDay52Reel }) => {
      await startDay52Reel({ cam, life });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); if (!window.__reel.film) tick(t * 1000); };
    });
  }
  if (name === 'front51') {
    // Day reel Day 51 na výšku (30. 12.): vyšetřování v Aldermere (reel-front51.js, cinema-d51.js)
    return import('./reel-front51.js').then(async ({ startDay51Reel }) => {
      await startDay51Reel({ cam, life });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); if (!window.__reel.film) tick(t * 1000); };
    });
  }
  if (name === 'front50') {
    // Day reel Day 50 na výšku (29. 12.): atentát v Aldermere, zkrácený film50 (reel-front50.js, cinema-d50.js)
    return import('./reel-front50.js').then(async ({ startDay50Reel }) => {
      await startDay50Reel({ cam, life });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); if (!window.__reel.film) tick(t * 1000); };
    });
  }
  if (name === 'front49') {
    // Day reel Day 49 (28. 12.): výsledek raidu, tabák, rodokmen, tank na raidu
    return import('./reel-front49.js').then(async ({ startDay49Reel }) => {
      await startDay49Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front48') {
    // Day reel Day 48 (27. 12.): děla zase mluví, oba štáby chtějí raid, výzva RAID
    return import('./reel-front48.js').then(async ({ startDay48Reel }) => {
      await startDay48Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front47') {
    // Day reel Day 47 (26. 12.): poslední zápas, adresy dvou mediků, návrat do zákopů (reel-front47.js, cinema-d47.js)
    return import('./reel-front47.js').then(async ({ startDay47Reel }) => {
      await startDay47Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front46') {
    // Day reel Day 46 (25. 12.): dva kuchaři, důstojník, rozhovor u ohně (reel-front46.js, cinema-d46.js)
    return import('./reel-front46.js').then(async ({ startDay46Reel }) => {
      await startDay46Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front45') {
    // vánoční Day reel Day 45 (24. 12.): příměří, dva medici, společný pohřeb, poděkování (reel-front45.js, cinema-d45.js)
    return import('./reel-front45.js').then(async ({ startDay45Reel }) => {
      await startDay45Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'trucetrial') {
    // trial reel k příměří (24. 12.): válka se zastavila, skutečné setkání na mapě, výzva k narukování (reel-trucetrial.js)
    return import('./reel-trucetrial.js').then(async ({ startTruceTrialReel }) => {
      await startTruceTrialReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'christmas') {
    // náborový reel k příměří (23. 12.): výzva CHRISTMAS (reel-christmas.js, cinema-xmas.js, skutečné zápasy z truce-fx.js)
    return import('./reel-christmas.js').then(async ({ startChristmasReel }) => {
      await startChristmasReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front44') {
    // Day reel Day 44 (23. 12.): celý filmový, příběh jednoho vojáka patrona a všechny výhody (reel-front44.js, cinema-d44.js)
    return import('./reel-front44.js').then(async ({ startDay44Reel }) => {
      await startDay44Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front43') {
    // Day reel Day 43 (22. 12.): sestřelené letadlo, Alder 4, ztráty, psi a rodové pušky patronů (reel-front43.js)
    return import('./reel-front43.js').then(async ({ startDay43Reel }) => {
      await startDay43Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front42') {
    // Day reel Day 42 (21. 12.): dva zničené tanky (svazek granátů), ztráty, vánoční výzdoba zákopů, balíčky (reel-front42.js)
    return import('./reel-front42.js').then(async ({ startDay42Reel }) => {
      await startDay42Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front41') {
    // Day reel Day 41 (20. 12.): ztráty, sestřelené letadlo, zimní balíčky (polní pošta), představení Pals (reel-front41.js)
    return import('./reel-front41.js').then(async ({ startDay41Reel }) => {
      await startDay41Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front40') {
    // Day reel Day 40 (19. 12.): příběh z novin Port Ember (mapa, přístav, zaváté koleje), tanky a ztráty (reel-front40.js)
    return import('./reel-front40.js').then(async ({ startDay40Reel }) => {
      await startDay40Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front39') {
    // Day reel Day 39 (18. 12.): novinky na kartě (zásah, jizvy, nemesis, medaile, sdílení) a ztráty (reel-front39.js)
    return import('./reel-front39.js').then(async ({ startDay39Reel }) => {
      await startDay39Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front38') {
    // Day reel Day 38 (17. 12.): tanky vyjely, zabití, ztráty, počty, výzva na kartě (reel-front38.js)
    return import('./reel-front38.js').then(async ({ startDay38Reel }) => {
      await startDay38Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front37') {
    // Day reel Day 37 (16. 12.): tanky v depech čekají na posádku, ztráty, rámečky patronů, počty, výzva TANK (reel-front37.js)
    return import('./reel-front37.js').then(async ({ startDay37Reel }) => {
      await startDay37Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front36') {
    // Day reel Day 36 (15. 12.): rozkaz Brandta Dig in, tank přejede plazícího se vojáka, ztráty, počty (reel-front36.js)
    return import('./reel-front36.js').then(async ({ startDay36Reel }) => {
      await startDay36Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'wiremachines') {
    // Krátký reel 15. 12.: Machines are coming, výzva WIRE; tank přejede plazícího se vojáka (reel-wiremachines.js)
    return import('./reel-wiremachines.js').then(async ({ startWireMachinesReel }) => {
      await startWireMachinesReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front35') {
    // Day reel Day 35 (14. 12.): letadlo Concordu v poli, Wray a farmář, ztráty (reel-front35.js)
    return import('./reel-front35.js').then(async ({ startDay35Reel }) => {
      await startDay35Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front34') {
    // Day reel Day 34 (13. 12.): první stroje Hegemonie, děla Concordu v týlu, raid, ztráty (reel-front34.js)
    return import('./reel-front34.js').then(async ({ startDay34Reel }) => {
      await startDay34Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front33') {
    // Day reel Day 33 (12. 12.): plyn + raid × defend (reel-raiddef.js s předehrou)
    return import('./reel-raiddef.js').then(async ({ startRaidDefReel }) => {
      await startRaidDefReel({ cam, life, map, theme, soldiers, tex, anims }, { pre: true });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'raiddef') {
    // Reel RAID × DEFEND (12. 12.): reel-raiddef.js
    return import('./reel-raiddef.js').then(async ({ startRaidDefReel }) => {
      await startRaidDefReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'recruit') {
    // Akviziční reel (12. 12.): ONE COMMENT. ONE SOLDIER. (reel-recruit.js)
    return import('./reel-recruit.js').then(async ({ startRecruitReel }) => {
      await startRecruitReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front29') {
    // Day reel Day 29 (8. 12.): velice krátký, jen ztráty z novin, sliby hlavních měst, raid, počty (reel-front29.js)
    return import('./reel-front29.js').then(async ({ startDay29Reel }) => {
      await startDay29Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front24') {
    // Day reel Day 24 (3. 12.): letadlo z jihu, papíry, dopis, spojenectví (reel-front24.js)
    return import('./reel-front24.js').then(async ({ startDay24Reel }) => {
      await startDay24Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front23') {
    // Day reel Day 23 (2. 12.): den po plynu, pohřeb, generálové promlouvají k mužům, vyčerpaní vojáci (reel-front23.js)
    return import('./reel-front23.js').then(async ({ startDay23Reel }) => {
      await startDay23Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front22') {
    // Day reel Day 22 (1. 12.): oba štáby varovány před plynem, letadla shodila masky, první s maskou na každé straně (reel-front22.js)
    return import('./reel-front22.js').then(async ({ startDay22Reel }) => {
      await startDay22Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'doom') {
    // „Tohle byl náš Doomsday“ (19. 12.): krátká verze plynového reelu z Day 33 (146 padlých, 127 s maskou, plyn jen nad Hegemonií), jen pro uživatele (reel-doom.js)
    return import('./reel-doom.js').then(async ({ startDoomReel }) => {
      await startDoomReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'gas') {
    // Plynový poplach (30. 11.): oblak přes obě fronty, maska, výzva MASK (reel-gas.js)
    return import('./reel-gas.js').then(async ({ startGasReel }) => {
      await startGasReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front21') {
    // Day reel Day 21 (30. 11.): nový pilot Nils Koalaman z nováčků, křídlo z tabule, Karel Pavla, závod (reel-front21.js)
    return import('./reel-front21.js').then(async ({ startDay21Reel }) => {
      await startDay21Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'war20') {
    // Náborový reel „Day 1 → Day 20“ (30. 11.): výbuchy, komentář = voják, role v 8 směrech, montáž dnů, deník a rod, výzva (reel-war20.js)
    return import('./reel-war20.js').then(async ({ startWar20Reel }) => {
      await startWar20Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front20') {
    // Day reel Day 20 (29. 11.): Nils Antonioo, pilot Concordu, poslední let (reel-front20.js)
    return import('./reel-front20.js').then(async ({ startDay20Reel }) => {
      await startDay20Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front19') {
    // Day reel Day 19 (28. 11.): Silas Zeaglermkt, medik s kolií Maggie, raid se lopatou, dopisy nahlas (reel-front19.js)
    return import('./reel-front19.js').then(async ({ startDay19Reel }) => {
      await startDay19Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'leaders') {
    // Reel o vůdcích stran a rubrice News from the world (29. 11.): kanceláře vůdců, Gazette (reel-leaders.js)
    return import('./reel-leaders.js').then(async ({ startLeadersReel }) => {
      await startLeadersReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'house') {
    // Příběhový reel rodu Acquillae (28. 11.): šest mužů na jednom stanovišti, komentář hráče (reel-house.js)
    return import('./reel-house.js').then(async ({ startHouseReel }) => {
      await startHouseReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front18') {
    // Day reel Day 18 (27. 11.): příběh pastýře Karla Hiera (kaplan, Concord) podle deníku, nové filmové scény (reel-front18.js)
    return import('./reel-front18.js').then(async ({ startDay18Reel }) => {
      await startDay18Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front17') {
    // Day reel Day 17 (26. 11.): nejdéle žijící hráč Cyril „Doc“ Zaboravljeni podle deníku, nové filmové scény (reel-front17.js)
    return import('./reel-front17.js').then(async ({ startDay17Reel }) => {
      await startDay17Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front16') {
    // Day reel Day 16 (25. 11.): kartičky za titulkem, WINGS, raid v dešti, nejkrvavější den, hlasování HOSPITAL / TANK (reel-front16.js)
    return import('./reel-front16.js').then(async ({ startDay16Reel }) => {
      await startDay16Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'cards') {
    // virální reel o sběratelských kartičkách (25. 11.): hák WINGS, raid / drát / dopis s novými scénami, sada podle vzácnosti, dědictví, výzva (reel-cards.js)
    return import('./reel-cards.js').then(async ({ startCardsReel }) => {
      await startCardsReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front15') {
    // Day reel Day 15 (24. 11.): bouře, ztráty, Karel Pavla, Matthias Coop, závod, počty a výzva k nočnímu raidu se zakrytými kartičkami (reel-front15.js)
    return import('./reel-front15.js').then(async ({ startDay15Reel }) => {
      await startDay15Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front14') {
    // Day reel Day 14 (23. 11.): noc drátařů, ztráty, nejlepší střelec a medik, patroni, Bone Quarry, počty (reel-front14.js)
    return import('./reel-front14.js').then(async ({ startDay14Reel }) => {
      await startDay14Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front13') {
    // Day reel Day 13 (22. 11.): první sníh, ztráty, příběh, patroni, Bone Quarry, potrhaný drát a výzva WIRE (reel-front13.js)
    return import('./reel-front13.js').then(async ({ startDay13Reel }) => {
      await startDay13Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front12') {
    // Day reel Day 12 (21. 11.): psi na frontě, dělo z Grey Mill, ztráty, propagandista, patron, Bone Quarry, počty (reel-front12.js)
    return import('./reel-front12.js').then(async ({ startDay12Reel }) => {
      await startDay12Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'patrons') {
    // konec výběru PATRONS (28. 12.): stužka, pes, hvězda na skutečné frontě (reel-patrons.js)
    return import('./reel-patrons.js').then(async ({ startPatronsReel }) => {
      await startPatronsReel({ cam, map, soldiers });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'dogs') {
    // novinka Trench Dogs (21. 11.): příchod psa, plemena, psi patronů ve hře, deník, rod, Patreon od Field Post (reel-dogs.js, cine-dogs.js)
    return import('./reel-dogs.js').then(async ({ startDogsReel }) => {
      await startDogsReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front11') {
    // Day reel Day 11 (20. 11.): přeplněné nemocnice, nemoci, výzva MEDIC, Ali a Kitty, Grey Mill a dělo, propagandisté, War Bonds, Concord 1 000, Patreon a nová adresa (reel-front11.js)
    return import('./reel-front11.js').then(async ({ startDay11Reel }) => {
      await startDay11Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front10') {
    // Day reel Day 10 (19. 11.): raid ve hře, kanál pro Hegemonii, ztráty, hrdinská oslava 1 435 vojáků, War Bonds, Grey Mill (reel-front10.js)
    return import('./reel-front10.js').then(async ({ startDay10Reel }) => {
      await startDay10Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front9') {
    // Day reel Day 9 (18. 11.): háček s bojem v zákopu, palba 2× denně, ztráty, příběh, noví piloti, počty, závod, výzva RAID (reel-front9.js)
    return import('./reel-front9.js').then(async ({ startDay9Reel }) => {
      await startDay9Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front8') {
    // Day reel Day 8 (17. 11.): výsledek souboje o bunkry (ruiny), příběhy (kbelík, čaj), ztráty a proč, závod, noví patroni s hvězdou, přírůstky, nábor pilotů (reel-front8.js)
    return import('./reel-front8.js').then(async ({ startDay8Reel }) => {
      await startDay8Reel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'pillbox') {
    // souboj o pevnůstky (16. 11.): bunkry obou stran, velitelství, děla, výbuch a ruina, výzva „1 comment = 1 shell“ (reel-pillbox.js)
    return import('./reel-pillbox.js').then(async ({ startPillboxReel }) => {
      await startPillboxReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'front7') {
    // Day reel Day 7 (16. 11.): příběhy skutečných vojáků, nové filmové scény (píseň přes drát, šachy poštou, iniciály ve zdi), ztráty, pevnůstky, závod, počty (reel-front7.js)
    return import('./reel-front7.js').then(async ({ startStoriesReel }) => {
      await startStoriesReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'night6') {
    // Den 6: noc wiring party (skuteční dobrovolníci, světlice, jména zasažených), poslední granáty, krátké shrnutí (reel-night6.js)
    return import('./reel-night6.js').then(async ({ startNightReel }) => {
      await startNightReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'hill304') {
    // vítězství Hegemonie na Hill 304: kopec, stužka, pozorovací strom, záběr ve hře, nový závod (cíl 200), výzva (reel-hill304.js)
    return import('./reel-hill304.js').then(async ({ startHillReel }) => {
      await startHillReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'pilot') {
    // nábor pilotů (17. 11.): samostatné video o pilotech a letadlech, výzva PILOT (reel-pilot.js)
    return import('./reel-pilot.js').then(async ({ startPilotReel }) => {
      await startPilotReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'wire') {
    // wiring party: historie, nové animace (plazení, světlice, kůl), potrhaný drát ve hře, dobrovolníci u drátu, výzva WIRE (reel-wire.js)
    return import('./reel-wire.js').then(async ({ startWireReel }) => {
      await startWireReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'claim') {
    // návod: jak claimnout vojáka + co umí claimnutý voják (reel-claim.js)
    return import('./reel-claim.js').then(({ startClaimReel }) => startClaimReel({ theme, tex, anims }));
  }
  if (name === 'rip') {
    // první padlí bombardování: hroby, vojáci před nimi, v dálce výbuchy (reel-rip.js)
    return import('./reel-rip.js').then(({ startRipReel }) => startRipReel({ theme, tex, anims }));
  }
  if (name === 'ridge') {
    // závod o kótu rozhodnut: nábor, hrdina s medailí, dialog vojáků, bombardování, hlas hráče (reel-ridge.js)
    return import('./reel-ridge.js').then(({ startRidgeReel }) => {
      startRidgeReel({ cam, life, map, theme, soldiers, tex, anims });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (/^day\d+$/.test(name) && name !== 'day1') {
    // denní reel „co se stalo“ z podkladů tools/day-reel.mjs (reel-daily.js)
    return import('./reel-daily.js').then(({ startDailyReel }) => {
      startDailyReel({ name, cam, life, map, theme, soldiers, tex, anims, hospitals });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'day1') {
    // den 1: filmové záběry, závod o kótu, noviny (reel-day1.js)
    return import('./reel-day1.js').then(({ startDay1Reel }) => {
      startDay1Reel({ cam, life, map, theme, soldiers, tex, anims, select });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  if (name === 'story') {
    // příběhové video má vlastní scénář s překryvy (reel-story.js)
    return import('./reel-story.js').then(({ startStoryReel }) => {
      startStoryReel({ cam, life, map, theme, soldiers, tex, anims, select });
      const frame = window.__reel.frame;
      window.__reel.frame = (t) => { frame(t); tick(t * 1000); };
    });
  }
  const T = map.tile;
  const pick = (f) => soldiers.filter((s) => s.faction === f && s.slot?.line === 'front').sort((a, b) => a.x - b.x);
  const hs = pick(0), cs = pick(1);
  const anchor = {
    hx: hs[Math.floor(hs.length / 2)]?.x ?? map.slots[0][0].x,
    hy: hs[Math.floor(hs.length / 2)]?.y ?? map.slots[0][0].y,
    cx: cs[Math.floor(cs.length / 2)]?.x ?? map.slots[1][0].x,
    cy: cs[Math.floor(cs.length / 2)]?.y ?? map.slots[1][0].y,
    mid: ((map.front[0] + map.front[1]) / 2) * T + 16,
  };
  const sc = SCRIPTS[name]?.(anchor);
  if (!sc) throw new Error(`reel: neznámý scénář ${name}`);

  // skrýt herní UI, přidat titulky
  document.body.classList.add('reel');
  const cap = document.createElement('div');
  cap.id = 'reel-caption';
  document.body.appendChild(cap);
  const fired = new Set();
  let selected = false;

  function camAt(t) {
    const k = sc.camera;
    let i = 0;
    while (i < k.length - 2 && t > k[i + 1][0]) i++;
    const [t0, x0, y0, z0] = k[i], [t1, x1, y1, z1] = k[i + 1];
    const u = ease(Math.min(1, Math.max(0, (t - t0) / (t1 - t0))));
    return [x0 + (x1 - x0) * u, y0 + (y1 - y0) * u, z0 + (z1 - z0) * u];
  }

  function frame(t) {
    const [x, y, z] = camAt(t);
    cam.set(x, y, z);
    for (const [i, ev] of sc.events.entries()) {
      if (fired.has(i) || t < ev[0]) continue;
      fired.add(i);
      const [, kind, f, big] = ev;
      if (kind === 'shell') life.shell(x + (Math.random() - 0.5) * 260 / z, (f === 0 ? anchor.hy + 60 : anchor.cy - 70) + (Math.random() - 0.5) * 40, !!big);
      if (kind === 'shoot') {
        const vis = soldiers.filter((s) => s.faction === f && s.aim && Math.abs(s.x - x) < 200 / z * 2.5 && Math.abs(s.y - y) < 300 / z * 2.5);
        if (vis.length) life.debug.shoot([vis[Math.floor(Math.random() * vis.length)]]);
      }
    }
    if (sc.select && !selected && t >= sc.select) {
      selected = true;
      const near = soldiers.filter((s) => s.vacant && s.faction === 1).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0];
      if (near) ui.openSoldier(near, false);
    }
    const c = sc.captions.find(([a, b]) => t >= a && t < b);
    if (c) {
      const [a, b, text, style] = c;
      const fade = Math.min(1, (t - a) / 0.25, (b - t) / 0.25);
      cap.className = style;
      cap.style.opacity = fade;
      if (cap.dataset.text !== text) {
        cap.dataset.text = text;
        cap.innerHTML = text.split('\n').map((l) => `<span>${l.replace('&', '<i>&amp;</i>')}</span>`).join('');
      }
    } else cap.style.opacity = 0;
  }

  window.__reel = { seconds: sc.seconds, frame: (t) => { frame(t); tick(t * 1000); }, ready: true };
}

// pro tools/reel-audio (načasování zvuku podle scénáře)
export { SCRIPTS };
