// Místo zranění (17. 12., návrh uživatele z Discordu): každé zranění má `wound.part`; text zásahu ho zpravidla jmenuje
// (zjistí se z textu), navazující texty (medik, ošetření, zhoršení, uzdravení) ho berou z `wound.part`.
// Po uzdravení `wound` zmizí, ale `s.marks` (jizvy se jménem střelce) zůstávají na kartě vojáka jako silueta.
export const PARTS = ['head', 'cheek', 'neck', 'shoulder', 'chest', 'side', 'arm', 'hand', 'leg', 'foot'];
const WORDS = [
  ['head', /\b(head|helmet|scalp|temple|forehead|skull)\b/i], ['cheek', /\b(cheek|face|jaw|chin|eye|ear|nose)\b/i], ['neck', /\bneck|throat\b/i],
  ['shoulder', /\bshoulder\b/i], ['chest', /\b(chest|ribs?|lung)\b/i], ['side', /\b(side|stomach|belly|hip|back)\b/i],
  ['hand', /\b(hand|fingers?|thumb|wrist)\b/i], ['arm', /\b(arm|elbow|sleeve)\b/i], ['foot', /\b(foot|ankle|toes?|boot)\b/i], ['leg', /\b(leg|knee|thigh|calf)\b/i],
];
export const partFromText = (text) => { let best = null, at = 1e9; for (const [p, re] of WORDS) { const m = re.exec(text); if (m && m.index < at) { best = p; at = m.index; } } return best; };
export const pickPart = (rand) => PARTS[Math.floor(rand() * PARTS.length)];
