// Odmítnutí v komentáři (28. 12., Discord): „I don't want to go on the raid“ obsahuje slovo RAID, ale není to přihláška.
// Vrací 'refuse' (hráč nechce), 'talk' (jen se ptá nebo mluví o minulém) nebo null (heslo platí).
const NEG = String.raw`(?:do(?:es)? ?n[o']?t|don ?t|not?|never|won ?'?t|will not|can ?'?t|cannot|can not|didn ?'?t|didnt|dont|wont|cant|ain ?'?t|aint|skip(?:ping)?|without|refuse|sit(?:ting)? out|stay(?:ing)? out of)`;
const OPP = /\b(?:miss|wait|forget|regret|stop me|care|mind|hesitate|scared|afraid|fear|matter)\b/; // „can't wait to raid“, „don't want to miss the raid“ = chce
export function refusal(text, keyword) {
  const t = String(text || '').toLowerCase().replace(/[’‘`´]/g, "'").replace(/(.)\1{2,}/g, '$1');
  const kw = String(keyword || '').toLowerCase().replace(/[^a-z]/g, ''); if (!kw) return null;
  const K = `${kw}(?:s|ing|ers?)?`;
  if (/\b(?:no thanks|no thank you|nope|not me|not today|not tonight)\b/.test(t)) return 'refuse';
  let talk = false;
  for (const c of t.split(/[.!?,;\n]+|\bbut\b/)) { // po větách: „RAID, I don't care if I die“ je přihláška
    if (!new RegExp(`\\b${K}\\b`).test(c)) continue;
    if (/\bwhy not\b/.test(c) || OPP.test(c)) return null;
    if (new RegExp(`\\b${NEG}\\b(?:\\s+[\\w']+){0,6}?\\s+${K}\\b`).test(c) || new RegExp(`\\b${K}\\b(?:\\s+[\\w']+){0,2}?\\s+(?:is not|isn'?t|not|no)\\b`).test(c)) return 'refuse';
    if (/^\s*(?:so |and |hey |wait )?(?:when|what|whats|what's|how|why|where|who|which|did|does|is there|was)\b/.test(c) || /\b(?:yesterday|last|previous)\b/.test(c)) { talk = true; continue; }
    return null; // aspoň jedna věta heslo myslí vážně
  }
  return talk ? 'talk' : null;
}
