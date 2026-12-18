// node exercise-sheets/workouts/L-s1-gym1d/build-notes.mjs - writes w/notes.json for s1-gym1d.txt (item n = line order): two
//   second replacements for L-s1-gym1 cards 2 and 17. Same fields as L-s1-gym1, plus
//   notes.fixed = what changed, on the card.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), R = path.join(D, '../../..');
const LIB = JSON.parse(fs.readFileSync(path.join(R, 'data/exercises.json'), 'utf8')).exercises;
const I = [ // [lib id | null, Hebrew name, kinds, tags for a new row, replaces L-s1-gym1 #, why]
  ['x9', null, ['machine', 'bench'], null, 2, 'מראה מאחורי המאמן (דמות שנייה), והחלופה הראשונה (L-s1-gym1b #1) חתכה את כף הרגל בתחתית התמונה.'],
  ['x180', null, ['machine'], null, 17, 'מראה מאחורי המאמן (דמות שנייה), והחלופה הראשונה (L-s1-gym1b #3) הוציאה את הראש מלמעלה בעלייה על הבהונות.'],
];
const F = path.join(D, 'w', 'notes.json'), N = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
N._ = 'L-s1-gym1d (18 Dec night): session 1 gym prep - second replacements for x9 and x180. Item n = the line of s1-gym1d.txt. No credits: the approved clips go to exercise-sheets/lists/pool-s1.json.';
N.lib_id = {}; N.kinds = {}; N.tags = {}; N.show = {}; N.fixed = {};
I.forEach(([id, he, k, t, was, why], i) => { const n = String(i + 1); N.kinds[n] = k; N.fixed[n] = `מחליף את L-s1-gym1 #${was}: ${why} הוחלף בסרטון נקי.`;
  if (id) { const e = LIB.find((x) => x.id === id); N.lib_id[n] = id; N.tags[n] = { pt: e.pt, m: e.m, m2: e.m2 || [], q: e.q };
    N.show[n] = `${e.n} - קיים בספרייה בלי הדגמה (${id}): ההדגמה תיכנס לאותו x.`; }
  else { N.tags[n] = t; N.show[n] = `${he} - תרגיל חדש: אין אותו בספרייה (נבדק לפי שם ולפי תנועה וציוד).`; } });
N.shoes = 'sneakers'; N.swipe = true; N.pool = true;
// every item here was picked as an exercise of its own: the motion stage's 'exists' must not drop its clip (workout.mjs, ALL)
N.produce_all = true;
N.rejected = { x9: 'JwA3KPgzqPg (L-s1-gym1b #1: the left foot cut at the bottom in every frame)', x180: 'zc9j5nyZSq4 (L-s1-gym1b #3: the head out of the top), t4vYegDiEwE (a large logo), 1lKjFPrYqf0 (subtitles, labels, close-ups)' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', I.length, 'items');
