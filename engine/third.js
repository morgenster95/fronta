// Třetí mocnost z jihu (3. 12. 2026, docs/THIRD_POWER.md): letadlo Kharsunu spadne do země nikoho a vítr roznese jeho papíry obou armád.
// Jednorázová velká zpráva v novinách pro všechny (theme.third.at), vrak na mapě (state.third → roster.third).
// Dohoda (uživatel 3. 12.): Kharsun se chce připojit k Hegemonii, jeho soupeř Zahran ke Concordu; maršál přijme později, Concord začne jednat se Zahranem.
export function thirdNews(state, theme, day) {
  const T = theme.third;
  if (!T || state.third || !T.at || Date.now() < Date.parse(T.at)) return null;
  state.third = { day, id: 'kharsun' };
  const mk = (h, text) => ({ day, kind: 'third', h, text });
  return [
    mk("A plane fell in no man's land", 'In the night an engine roared over the front and then went silent. At first light a plane lay in the mud between the trenches. It was painted sand-yellow, with a red sun on each wing. It is still smoking. Both armies saw it fall. Nobody has gone out to it, and nobody was ordered to. The pilot did not get up.'),
    mk('The wind carried the papers', 'A leather bag burst open in the crash. The wind took the pages across the wire, and sentries on both sides picked them up before breakfast. They are written in two hands and sealed with the same red sun. Wray, our correspondent, says the plane came from Kharsun, the southern republic that broke away from the Hegemony two years ago.'),
    mk('What the pages say', 'Kharsun has chosen its friend. It will join the Hegemony and send its Sand Corps north. The republic has no guns, only men and a harbour, and it asks the Marshal for one thing in return: help against the Emirate of Zahran, its old enemy in the south. Zahran has chosen too. Its coin and its oil are promised to Concord. Two southern powers, two northern armies. The war is now bigger than the canal.'),
    mk('Marshal von Brandt', 'The Marshal read the pages in one night. He has not answered yet. "A friend who arrives by crash is still a friend," he told his staff. Then he went back to his maps. Staff officers say the answer is already decided and will be given in a few days.'),
    mk('President Hale', 'The President read the same pages to the Concord assembly. "We were told the war was about a canal," he said. "It seems the canal is only the first of our troubles." The envoy of Zahran is on his way north by rail. The President will meet him himself.'),
    mk('The south is next', 'Soldiers are asking what this means for them. Nothing yet. But sappers who watch the sky say more planes will come, and more trains. A new front is opening far to the south, in sand instead of mud. The wreck will burn for days. Soldiers who want to see the desert may soon ask for a transfer. More news in the days ahead.'),
  ];
}
