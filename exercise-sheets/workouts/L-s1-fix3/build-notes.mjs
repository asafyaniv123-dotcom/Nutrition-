// node exercise-sheets/workouts/L-s1-fix3/build-notes.mjs - writes w/notes.json for s1-fix3.txt (item n = line order): his 'no' cards of
//   18 Dec 12:57-13:01 that get another try, each with HIS note (or the reason he chose) and what was fixed. Name, kinds and tags come
//   from the run each replaces. Not here: gym3 15 and fix1 1 (he does not want them - out of the claims for good), fix1 2 and fix2 1
//   ('כבר אישרתי' - the report names what is closest), gym4 1 (= x137 Hack Squat, the family check now labels it).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), WS = path.join(D, '..');
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const I = [ // [run, item, what was fixed]
  ['L-s1-gym4', 3, 'סרטון אחר (Rehab My Patient, מלפנים-מהצד): הגו יורד עד מקביל לרצפה והרגל האחורית עולה בקו אחד איתו, ואז עמידה מלאה על רגל אחת. בקטע הקודם הירידה נעצרה באמצע.'],
  ['L-s1-fix2', 2, 'סרטון אחר (Ashley Borden, מהצד; בשמו "לסירוגין"): שני לאנג׳ים שלמים ברצף, כל אחד מעמידה זקופה עד שהברך האחורית כמעט נוגעת ברצפה וחזרה לעמידה. בקטע הקודם הטווח התחיל והסתיים באמצע תנועה. מהצד לא הצלחתי לוודא בעין שהלאנג׳ השני הוא ברגל השנייה.'],
  ['L-s1-fix1', 5, 'אותו סרטון, מואט באופן אחיד ל-6 ש׳ לחזרה (בדף הקודם 4 ש׳, ולפני כן 2 ש׳). בלי פריימים מומצאים; בסרטון אין חזרה איטית יותר - הקפיצה היא תנועה מהירה מטבעה.'],
];
const F = path.join(D, 'w', 'notes.json'); fs.mkdirSync(path.dirname(F), { recursive: true }); const N = fs.existsSync(F) ? J(F) : {};
N._ = 'L-s1-fix3 (18 Dec): session 1 gym prep - his no cards of decks 3-4, fixed. Item n = the line of s1-fix3.txt. No credits: the approved clips go to exercise-sheets/lists/pool-s1.json.';
N.lib_id = {}; N.kinds = {}; N.tags = {}; N.show = {}; N.fixed = {}; N.replaces = {}; N.his_note = {};
I.forEach(([run, w, what], i) => { const n = String(i + 1), G = J(path.join(WS, run, 'w', 'notes.json'));
  let d = {}; try { d = (J(path.join(WS, run, 'w', 'decisions-gate.json')).items || []).find((x) => x.move === w) || {}; } catch {}
  const note = [(d.reasons || []).join(', '), d.note_by === 'Asaf' ? d.note : ''].filter(Boolean).join(' - ');
  N.kinds[n] = G.kinds[w]; N.tags[n] = G.tags[w]; N.show[n] = String(G.show[w] || '').split(' · ')[0]; if (G.lib_id && G.lib_id[w]) N.lib_id[n] = G.lib_id[w];
  N.replaces[n] = run + ' #' + w; if (note) N.his_note[n] = note; N.fixed[n] = what; });
N.cover = { 3: [[0.4621, 0.9263, 0.7692, 1], [0.0323, 0.869, 0.757, 0.98]] }; // the burned-in title of 6L6FMc9Hp9Y, as in L-s1-fix1 5
N.slow = { 2: 6.0, 3: 6.0 }; // 2: the two lunges at their own speed in the source (the page had squeezed 6 s into 4)
N.shoes = 'sneakers'; N.swipe = true; N.pool = true; N.produce_all = true;
N.rejected = { slrdl: 'fzVxkh-RJpk (cuts and close-ups), _Uz2Klc8Hl8 (a big caption), aRg8BPO4INA (a logo, close-ups), 7aHOofvZAII (a second person behind, cuts)', rl: 'LsR8MM3ISEc (his no: incomplete), U5Q5HfUyy78 (the camera zooms; the same leg back each time), 107x7gza6Gs (from behind - which leg cannot be told)', banned: 'OPEX Fitness / OPEX Abbotsford - no clip from them (Asaf, 18 Dec)' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', I.length); for (const n in N.fixed) console.log(n, N.replaces[n], '|', N.his_note[n] || '-');
