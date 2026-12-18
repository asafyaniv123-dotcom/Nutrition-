// node exercise-sheets/workouts/L-s1-fix2/build-notes.mjs - writes w/notes.json for s1-fix2.txt (item n = line order). Asaf, 18 Dec:
//   "מה שהוצא רק בגלל מגבלת ה-3 חוזר ככרטיס עם התווית". 1 and 2 are his 'no' cards of decks 1-2 (his note from w/decisions-gate.json of
//   their run), each from a new video; 3 replaces deck 3's cable split squat, whose clip never closed (r 5.13) and touched the frame.
//   Name, kinds and tags come from the run each replaces. The label itself is added by label.mjs from w/family.json.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), WS = path.join(D, '..');
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const I = [ // [run, item, what was fixed]
  ['L-s1-gym1b', 4, 'סרטון אחר (Live Lean TV, מהצד): המוט יורד לאורך הרגליים עד אמצע השוק ועולה עד עמידה זקופה. בקטע הקודם הירידה נעצרה מעל הברכיים.'],
  ['L-s1-gym1c', 2, 'סרטון אחר (Live Lean TV, מהצד), לאנג׳ לאחור לסירוגין: הקטע הוא מחזור שלם - רגל ימין אחורה, עמידה, רגל שמאל אחורה, עמידה. בסרטון הקודם כל החזרות היו באותה רגל.'],
  ['L-s1-gym3', 5, 'סרטון אחר (Legacy, מהצד): כף הרגל הקדמית על צלחת, הכבל מהגלגלת הנמוכה, ירידה ועלייה. בקטע הקודם הלולאה לא נסגרה והגוף נגע בשולי התמונה.'],
];
const F = path.join(D, 'w', 'notes.json'); fs.mkdirSync(path.dirname(F), { recursive: true }); const N = fs.existsSync(F) ? J(F) : {};
N._ = 'L-s1-fix2 (18 Dec): session 1 gym prep - cards the old family check dropped on the 3-limit alone. Item n = the line of s1-fix2.txt. No credits: the approved clips go to exercise-sheets/lists/pool-s1.json.';
N.kinds = {}; N.tags = {}; N.show = {}; N.fixed = {}; N.replaces = {}; N.his_note = {};
const NAME = { 3: 'ספליט סקוואט בפולי עם רגל קדמית מוגבהת - תרגיל חדש: אין אותו בספרייה (נבדק לפי שם ולפי תנועה וציוד).' };
I.forEach(([run, w, what], i) => { const n = String(i + 1), G = J(path.join(WS, run, 'w', 'notes.json'));
  let d = {}; try { d = (J(path.join(WS, run, 'w', 'decisions-gate.json')).items || []).find((x) => x.move === w) || {}; } catch {}
  const note = d.note_by === 'Asaf' && d.note ? d.note : (d.reasons || []).join(', ');
  N.kinds[n] = G.kinds[w]; N.tags[n] = G.tags[w]; N.show[n] = NAME[n] || String(G.show[w]).split(' · ')[0];
  N.replaces[n] = run + ' #' + w; if (note) N.his_note[n] = note; N.fixed[n] = what; });
N.shoes = 'sneakers'; N.swipe = true; N.pool = true; N.produce_all = true;
N.rejected = { smrdl: '6Vwyol_ffv8 (his no: incomplete), NBR6tozmx2I (cuts and close-ups), 7Ksm-p5kMTs (a second person stands beside)', rl: '21r8Pdk6Vks (his no: one side - all three reps the left leg back), YDR2yB0mjeU (captions over the body), 5yvj7nvHzJ4 (end card, the camera far)', css: 'ekWahCde9q8 (r 5.13, edges, PEACHES), alkroQK8YYY (two people), 0kdNkOeiJes (captions all over), S1ZhEQNQZt4 (dark, the same studio)', banned: 'OPEX Fitness / OPEX Abbotsford - no clip from them (Asaf, 18 Dec)' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', I.length, 'items'); for (const n in N.fixed) console.log(n, N.replaces[n], '|', N.his_note[n] || '-');
