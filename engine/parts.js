// Místo zranění (17. 12., návrh uživatele z Discordu): každé zranění má `wound.part`; text zásahu ho zpravidla jmenuje
// (zjistí se z textu), navazující texty (medik, ošetření, zhoršení, uzdravení) ho berou z `wound.part`.
// Po uzdravení `wound` zmizí, ale `s.marks` (jizvy se jménem střelce) zůstávají na kartě vojáka jako silueta.
export const PARTS = ['head', 'cheek', 'neck', 'shoulder', 'chest', 'side', 'arm', 'hand', 'leg', 'foot'];
const WORDS = [
  ['head', /\b(head|helmet|scalp|temple|forehead|skull)s?\b/i], ['cheek', /\b(cheek|face|jaw|chin|eye|ear|nose|lip)s?\b/i], ['neck', /\b(neck|throat)\b/i],
  ['shoulder', /\b(shoulder|collarbone)s?\b/i], ['chest', /\b(chest|ribs?|lung)s?\b/i], ['side', /\b(side|stomach|belly|hip|back|torso|groin)s?\b/i],
  ['hand', /\b(hand|fingers?|thumb|wrist|palm|knuckle)s?\b/i], ['arm', /\b(arm|forearm|elbow|sleeve)s?\b/i], ['foot', /\b(foot|feet|ankle|toes?|boot|heel)s?\b/i], ['leg', /\b(leg|knee|thigh|calf|calves|shin)s?\b/i],
];
export const partFromText = (text) => { let best = null, at = 1e9; for (const [p, re] of WORDS) { const m = re.exec(text); if (m && m.index < at) { best = p; at = m.index; } } return best; };
export const pickPart = (rand) => PARTS[Math.floor(rand() * PARTS.length)];
