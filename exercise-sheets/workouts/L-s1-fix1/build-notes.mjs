// node exercise-sheets/workouts/L-s1-fix1/build-notes.mjs - writes w/notes.json for s1-fix1.txt (item n = line order): the cards he
//   swiped 'לא' on decks 1-2 (18 Dec 08:41-08:49) that the family check keeps, each fixed without credits and back as a card with HIS
//   note (word for word, from w/decisions-gate.json of its run) and what was fixed. Name, library id, kinds and tags come from the
//   run it replaces. The rest of his 'no' cards are now duplicates by family-check.mjs and do not come back (the report names them).
//   3 and 4 were OPEX clips - a banned channel since his note on gym1 15 - so they come back from another channel, slowed as well.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), WS = path.join(D, '..');
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const I = [ // [run, item, what was fixed]
  ['L-s1-gym1', 3, 'סרטון אחר (T-Nation, מהצד): כל חזרה עולה מהפינים עד נעילה מלאה של הירך וחוזרת. בקטע הקודם הוא כמעט לא זז (ירך 17°).'],
  ['L-s1-gym2', 15, 'סרטון אחר (Live Lean TV, מהצד): כף הרגל האחורית על הספסל, והירידה ישרה למטה עד שהברך האחורית קרובה לרצפה. בקטע הקודם הספסל עמד באלכסון והוא פנה בגבו למצלמה, כך שהברך הקדמית ועומק הירידה לא נראו.'],
  ['L-s1-gym1', 10, 'סרטון אחר (T-Nation; הקודם היה מ-OPEX), והקטע מואט באופן אחיד: חזרה אחת = 4 ש׳ (בדף הקודם 2 ש׳).'],
  ['L-s1-gym2', 5, 'סרטון אחר (My PT Hub; הקודם היה מ-OPEX), הכבל והגלגלת בתמונה, והקטע מואט באופן אחיד: חזרה אחת = 4.5 ש׳ (בדף הקודם 2 ש׳).'],
  ['L-s1-gym2b', 7, 'אותו סרטון, מואט באופן אחיד: חזרה אחת = 4 ש׳ (בדף הקודם 2 ש׳). בלי פריימים מומצאים.'],
];
const F = path.join(D, 'w', 'notes.json'), N = fs.existsSync(F) ? J(F) : {};
N._ = 'L-s1-fix1 (18 Dec): session 1 gym prep - his no cards of decks 1-2, fixed. Item n = the line of s1-fix1.txt. No credits: the approved clips go to exercise-sheets/lists/pool-s1.json.';
N.lib_id = {}; N.kinds = {}; N.tags = {}; N.show = {}; N.fixed = {}; N.replaces = {}; N.his_note = {};
I.forEach(([run, w, what], i) => { const n = String(i + 1), G = J(path.join(WS, run, 'w', 'notes.json')), dec = J(path.join(WS, run, 'w', 'decisions-gate.json'));
  const d = (dec.items || []).find((x) => x.move === w) || {}, note = d.note_by === 'Asaf' && d.note ? d.note : (d.reasons || []).join(', ');
  N.kinds[n] = G.kinds[w]; N.tags[n] = G.tags[w]; N.show[n] = G.show[w]; if (G.lib_id && G.lib_id[w]) N.lib_id[n] = G.lib_id[w];
  N.replaces[n] = run + ' #' + w; N.his_note[n] = note; N.fixed[n] = what; }); // his note is its own line on the card (sw-his), so 'fixed' says only what was fixed
// the slowdown (Asaf: 'a uniform local slowdown'): one repetition of the page loop at this length; done by slow.mjs after the clips
N.slow = { 3: 4.0, 4: 4.5, 5: 4.0 };
// the burned-in title of 6L6FMc9Hp9Y, the same boxes as L-s1-gym2b 7 (below her feet)
N.cover = { 5: [[0.4621, 0.9263, 0.7692, 1], [0.0323, 0.869, 0.757, 0.98]] };
// what I saw in each sent clip (6-frame sheet, 18 Dec)
N.eye = {
  1: { ok: true, t: 'מהצד, המוט עולה מהפינים עד נעילה וחוזר; מאחור מכון עם אנשים רחוקים, לא נוגעים בו.' },
  2: { ok: true, t: 'מהצד, רגל אחורית על הספסל, ירידה ישרה ועלייה; אדם רחוק יושב מאחור משמאל.' },
  3: { ok: true, t: 'מהצד, גלגול המוט קדימה עד שהגוף כמעט ישר וחזרה, אין אנשים.' },
  4: { ok: true, t: 'מהצד, כפיפה באלכסון אל הברך וחזרה, הכבל והגלגלת בתמונה, אין אנשים.' },
  5: { ok: true, t: 'מהצד, מכריעה קפיצה לסקוואט ועמידה; הכותרת בתחתית מכוסה.' },
};
N.shoes = 'sneakers'; N.swipe = true; N.pool = true; N.produce_all = true;
N.rejected = { x59: 'nE5QAlMawi4 (talks to the camera, a belt and logo shirt), 0nJs6Cnfv3M (graphics over the body)', smbss: 'UHY_BdLG-kg (a mirror behind - her reflection), HcQLdQQ-xTM (talks to the camera)', rollout: '3C1TRMJveXo (a coach stands beside her), OmMPFbKGHJ8 (the camera moves, a logo)', occ: 'tPAYC-76Q-o (the camera moves), xUulEXD1AQc (would not download)', banned: 'OPEX Fitness / OPEX Abbotsford - no clip from them (Asaf, 18 Dec)' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', I.length, 'items'); for (const n in N.fixed) console.log(n, N.fixed[n].slice(0, 90));
