// Deníky se nesmí hádat (28. 12., hráč: „these reports don't line up“). Dvě pravidla pro výběr šablony:
//   agree(story, klíč, text druhého) = co už stojí v deníku druhého účastníka (zbraň, denní doba, místo, co kdo dělal), tomu text neodporuje;
//   suit(story, klíč, okolnosti)     = text sedí na to, co se opravdu stalo (kdo střílel, kde raněný leží, kolik dní, čím ho to zranilo, noc, kdo přežil).
// Když by nezbyla žádná šablona, nabídka zůstane celá (hlídá test: tools/audit-diaries.mjs a engine.test.js).
export const FACETS = {
  weapon: { shovel: /\bshovel\b/i, club: /\bclub\b/i, grenade: /\bgrenades?\b|\bbomb\b/i, knife: /\bknife|knives\b/i },
  time: { morning: /\b(dawn|morning|first light|breakfast)\b/i, noon: /\b(noon|midday)\b/i, night: /\b(dusk|evening|sunset|midnight|last night|tonight|at night|in the dark|into the dark|night watch|flare|stars)\b/i },
  where: {
    out: /\b(patrol|crossed it|cross it|walked into it|in the open|open ground|supply (sled|party)|ran between|shapes coming|carrying water)\b/i,
    trench: /\b(parapet|loophole|sandbags?|fire step|periscope|above the wall|enemy wall|trench wall|along the trench|duckboards|on watch|scope|field glasses|sergeant told)\b/i,
  },
  does: {
    sing: /\b(singing|sing|whistl\w+|joke)\b/i, dig: /\bdigging|flash of a shovel\b/i, cup: /\b(tea|mug|tin cup|came out for a cup|mess tin|eating)\b/i, latrine: /\blatrine\b/i, letter: /\bletter\b/i,
    smoke: /\b(cigarette|pipe)\b/i, boot: /\btie a boot|mending a boot\b/i, sandbag: /\bfix (a|the)( same| loose)* sandbag|counting the sandbags\b/i, water: /\b(water bottle|canteen|carrying water)\b/i,
    look: /\b(field glasses|scope|periscope|peeking|looking? over|looked over|lift\w* a pair)\b/i, stretch: /\bstood up to stretch\b/i, talk: /\b(passing a message|middle of a sentence)\b/i, run: /\b(ran between|patrol|supply (sled|party)|last man to run)\b/i,
  },
};
export const facetOf = (k, text) => { const hit = Object.entries(FACETS[k]).filter(([, re]) => re.test(text.replace(/\(@[^()]*\)/g, ''))); return hit.length === 1 ? hit[0][0] : null; };
export function clash(a, b) { for (const k of Object.keys(FACETS)) { const p = facetOf(k, a), q = facetOf(k, b); if (p && q && p !== q) return k; } return null; }
const keep = (story, key, ok) => {
  if (!Array.isArray(story[key]) || !story[key].length) return story;
  const list = story[key].filter(ok);
  return list.length && list.length < story[key].length ? { ...story, [key]: list } : story;
};
export const agree = (story, key, told) => (told ? keep(story, key, (t) => !clash(t, told)) : story);

const LIMB = ['arm', 'hand', 'leg', 'foot'], AUTO = ['machinegunner', 'pilot'];
// [co text tvrdí, kdy to neplatí]; okolnost, která není známá (undefined), nic nezakazuje
export const RULES = [
  [/parapet|loophole|sandbag|fire step|periscope|\bwall\b|in the trench|along the trench|into the trench|trench floor|on watch|\bmug\b|\btea\b|mess tin|letter|\bshav|dugout|latrine|out for a cup|sentry|sergeant|duckboards|cigarette|carrying water|the trench|the post\b|pass ammunition/i, (c) => c.wire], // drátař byl v zemi nikoho
  [/hospital|doctors? let/i, (c) => c.bed === false],
  [/\b(sniper|sharpshooter)\b/i, (c) => c.role && c.role !== 'sniper'],
  [/machine[- ]gun fire|\ba burst of\b/i, (c) => c.role && !AUTO.includes(c.role)],
  [/\bsingle (shot|bullet|round)|\bone (shot|bullet)\b|\brifle (shot|cracked|answered)|and a rifle answered|\bthe second (killed|shot)\b|first shot missed/i, (c) => AUTO.includes(c.role)],
  [/worked the bolt|rested the rifle|rifle stock and then|\bfired (once|twice)\b|\btwo shots\b|fired at .* and heard/i, (c) => c.shooter === 'machinegunner'],
  [/across the wire|far (side|trench)|across the field|over the wire/i, (c) => c.role === 'pilot'],
  [/stray round|none from the bullet|top off \{name\}'s mess tin/i, (c) => !!c.role],
  [/bullet in the head/i, (c) => c.part && c.part !== 'head'],
  // ležel v zákopu už od včerejška: nestál na hlídce, nic nenesl
  [/on watch|fire step|on the way to|raised|stood up|looked over|looking over|reach(ed|ing)|passing|carrying|crossing|tie a boot|slid down|slipped|had just lit|dropped|fell at|went down|loophole|while (he|\{he\})|before breakfast|laughed at|laughing|whistling|lighting a pipe|as the relief|peeking|did not get up|sat down|in the open|rifle/i, (c) => !!c.lying],
  [/already hurt|The wounded at|lying hurt|lay wounded/i, (c) => c.lying === false],
  // kde raněný leží
  [/stretcher(?!s? bearer)|aid post|corridor|\bcart\b|\bcarried\b|laid (him|\{him\}) down|blanket and promised|before the line moved/i, (c) => c.place === 'trench'],
  [/in the (open )?trench|next trench over|Nobody could reach|in the dugout|no bearers left/i, (c) => c.place === 'stretcher'],
  [/\bin bed\b|bedridden|\bward\b|the nurse|the chart/i, (c) => c.place && c.place !== 'bed'],
  // jak dlouho to trvá (c.days = dní od zranění, na lůžku od uložení)
  [/\b(three days|two nights|third night|for days|On the third|fought for)\b/i, (c) => c.days != null && c.days < 3],
  [/\b(a|for a|spent a) week on|every few hours for a week/i, (c) => c.days != null && c.days < 6],
  [/better for a day|getting better until|fine for a day|a night and a day/i, (c) => c.days != null && c.days < 1],
  [/wound looked small|shrugged off|stay at \{his\} post|fine for a day|lifted too much|The bandage was not enough/i, (c) => c.was === 'heavy'],
  // jak vážné to bylo: lehce raněný nejde na nosítka, těžce raněný neodejde po svých
  [/stretcher(?!s? bearer)|bearers found|\bhard\b|dragged|crawl|trench floor|on the ground|on the boards|nothing but pain|\bwent down\b|silenced|scream|medics will be busy|was down when|call for a medic|fell back|shovel blow|crawled/i, (c) => c.sev === 'light'],
  [/only (grazed|a graze)|with a cut\b|a cut from|had a cut|was cut, but|with a bruise|came out of it bruised|a few cuts|bullet grazed|bullet nicked|was nicked|back from the raid on foot|not a clean one/i, (c) => c.raid && c.sev && c.sev !== 'light'],
  [/the corridor man|lay there so long|thinner and paler/i, (c) => c.days != null && c.days < 3],
  // čím a kam byl raněný
  [/\bsleeve\b/i, (c) => c.part && !['arm', 'hand'].includes(c.part)],
  [/rifle stock and two belts/i, (c) => c.part && !LIMB.includes(c.part)],
  [/\bsplinter\b/i, (c) => !!c.role],
  // tank: čím byl zničen, kdo se dostal ven, noc
  [/\bgrenades?\b/i, (c) => c.cause && c.cause !== 'grenade'],
  [/\ba shell\b/i, (c) => c.cause && c.cause !== 'shell'],
  [/did not open the hatch/i, (c) => c.out > 0],
  [/watched the crew climb out/i, (c) => c.out === 0],
  [/\b(dusk|until dark|before dark|evening|noon|before night|rest of the day|that day|in the day|hours later|supper|eat)\b/i, (c) => !!c.night],
];
export const fits = (text, c) => !RULES.some(([re, no]) => no(c) && re.test(text));
export const suit = (story, key, c) => keep(story, key, (t) => typeof t !== 'string' || fits(t, c));
