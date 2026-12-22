// Vánoční příměří (22. 12. 2026, uživatel): dva dny bez střelby. `theme.truce.days` = [od, do] jako state.day během příměří (web kreslí zápas a stání v zemi nikoho);
// denní tah, který příměří uzavírá, nese číslo dne o 1 vyšší, proto `silentTick(day)` = day − 1 leží v rozmezí. Nikdo není zasažen ani nově raněn (na starší rány a v nemocnici se umírá normálně, uživatel 22. 12.), nic se nestřílí, nejde raid,
// plyn ani drát; přihlášky (raid, wiring, plyn) se nepropadnou, vyřídí se první den po příměří. Zotavení raněných a péče běží dál.
export const truceOn = (theme, stateDay) => { const t = theme?.truce; return !!(t && t.enabled && Array.isArray(t.days) && stateDay >= t.days[0] && stateDay <= t.days[1]); };
export const silentTick = (theme, tickDay) => truceOn(theme, tickDay - 1);

// Fáze tahu: 'before' = vydání v den, kdy příměří začne (varování štábů, boj z předešlé noci běží normálně), 'eve' = první uzavřený den (večer 24. 12.), 'day' = druhý (25. 12.), 'back' = první den po příměří (návrat do boje), jinak null.
export const truceTickPhase = (theme, tickDay) => { const t = theme?.truce; if (!t?.enabled || !Array.isArray(t.days)) return null; const [a, b] = t.days; return tickDay === a ? 'before' : tickDay - 1 === a ? 'eve' : tickDay - 1 === b ? 'day' : tickDay - 1 === b + 1 ? 'back' : null; };
