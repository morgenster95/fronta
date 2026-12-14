# YouTube kanál MUD AND IRON: podklady pro založení

## Základ
- **Název kanálu:** MUD AND IRON
- **Handle:** @mudandiron (když je obsazený: @mudandiron.game)
- **Profilovka:** `marketing/promo/youtube/avatar_1024.png` (1024×1024, YouTube ji ořízne na kruh, obsah je uprostřed)
- **Banner:** `marketing/promo/youtube/banner_2560x1440.png` (název a heslo jsou v bezpečné oblasti 1546×423 uprostřed, ta se ukáže na všech zařízeních)
- **Thumbnail prvního videa (Day 35):** `marketing/promo/youtube/thumb_day35_1280x720.png`
- Generátor: `python marketing/make_youtube.py`

## Popis kanálu (About, vejde se do 1000 znaků)
```
MUD AND IRON is a war game played in Instagram comments.

Comment HEGEMONY or CONCORD and you become a real soldier in a real trench: a name, a post on the line, a diary that writes itself, and an heir who takes your place when you fall.

Snipers, gas, night raids, wiring parties, field hospitals. Every day at the front gets a short Day reel here: what happened, who fell, who held the line.

Free to play. No app, no download.
Play: mudandiron.app
Instagram: @mudandiron
Support the front: patreon.com/cw/MudandIron
```

## Odkazy v záhlaví kanálu (max 14)
1. Play: https://mudandiron.app
2. Instagram: https://instagram.com/mudandiron
3. Patreon: https://www.patreon.com/cw/MudandIron

## Klíčová slova kanálu (Settings, Channel, Basic info)
pixel art, ww1, war game, instagram game, trench warfare, indie game, browser game, strategy, community game

## Šablona popisku videa a Shorts
```
{1–2 věty z novin dne, jednoduchá angličtina}

Every soldier in this war is a real follower. Comment HEGEMONY or CONCORD on Instagram @mudandiron and take your place in the trench.

Play free: https://mudandiron.app
Support the front: https://www.patreon.com/cw/MudandIron

#shorts #pixelart #ww1 #indiegame #mudandiron
```
(Max 5 hashtagů; v popisku nikoho neoznačovat; žádné letopočty ani kalendářní data.)

## Pojmenování videí
- Day reel: `DAY 35: Plane Down in a Field | MUD AND IRON`
- Shorts: krátký název větou z hooku, např. `213 of my followers died in one day`

## Nastavení při zakládání
- Země: podle uživatele; kategorie: Gaming; vhodnost: není pro děti (válečné téma), bez věkového omezení, pokud YouTube nechce jinak.
- Výchozí jazyk: angličtina; komentáře ponechat zapnuté.
- Sociální odkazy a banner nastavit v YouTube Studio, Customization, Branding.
- Automatický nahrávač (YouTube Data API z GitHub Actions) uděláme, až kanál bude existovat; klíče patří jen do GitHub Secrets, nikdy do chatu ani repa.
