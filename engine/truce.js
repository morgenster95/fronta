// Vánoční příměří (22. 12. 2026, uživatel): dva dny bez střelby. `theme.truce.days` = [od, do] jako state.day během příměří (web kreslí zápas a stání v zemi nikoho);
// denní tah, který příměří uzavírá, nese číslo dne o 1 vyšší, proto `silentTick(day)` = day − 1 leží v rozmezí. Nikdo nepadne ani není raněn, nic se nestřílí, nejde raid,
// plyn ani drát; přihlášky (raid, wiring, plyn) se nepropadnou, vyřídí se první den po příměří. Zotavení raněných a péče běží dál.
export const truceOn = (theme, stateDay) => { const t = theme?.truce; return !!(t && t.enabled && Array.isArray(t.days) && stateDay >= t.days[0] && stateDay <= t.days[1]); };
export const silentTick = (theme, tickDay) => truceOn(theme, tickDay - 1);
