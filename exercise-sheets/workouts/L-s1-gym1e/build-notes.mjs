// node exercise-sheets/workouts/L-s1-gym1e/build-notes.mjs - writes w/notes.json for s1-gym1e.txt (item n = line order): the
//   third replacement for L-s1-gym1 card 2. Same fields as L-s1-gym1, plus
//   notes.fixed = what changed, on the card.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), R = path.join(D, '../../..');
const LIB = JSON.parse(fs.readFileSync(path.join(R, 'data/exercises.json'), 'utf8')).exercises;
const I = [ // [lib id | null, Hebrew name, kinds, tags for a new row, replaces L-s1-gym1 #, why]
  ['x9', null, ['machine', 'bench'], null, 2, 'מראה מאחורי המאמן (דמות שנייה); החלופה הראשונה (L-s1-gym1b #1) חתכה את כף הרגל, והשנייה (L-s1-gym1d #1) צולמה מקרוב והחיתוך לריבוע חתך את הראש ואת קצה המוט.'],
];
const F = path.join(D, 'w', 'notes.json'), N = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
N._ = 'L-s1-gym1e (18 Dec night): session 1 gym prep - third replacement for x9. Item n = the line of s1-gym1e.txt. No credits: the approved clips go to exercise-sheets/lists/pool-s1.json.';
N.lib_id = {}; N.kinds = {}; N.tags = {}; N.show = {}; N.fixed = {};
I.forEach(([id, he, k, t, was, why], i) => { const n = String(i + 1); N.kinds[n] = k; N.fixed[n] = `מחליף את L-s1-gym1 #${was}: ${why} הוחלף בסרטון נקי.`;
  if (id) { const e = LIB.find((x) => x.id === id); N.lib_id[n] = id; N.tags[n] = { pt: e.pt, m: e.m, m2: e.m2 || [], q: e.q };
    N.show[n] = `${e.n} - קיים בספרייה בלי הדגמה (${id}): ההדגמה תיכנס לאותו x.`; }
  else { N.tags[n] = t; N.show[n] = `${he} - תרגיל חדש: אין אותו בספרייה (נבדק לפי שם ולפי תנועה וציוד).`; } });
N.shoes = 'sneakers'; N.swipe = true; N.pool = true;
// every item here was picked as an exercise of its own: the motion stage's 'exists' must not drop its clip (workout.mjs, ALL)
N.produce_all = true;
N.rejected = { x9: 'JwA3KPgzqPg (L-s1-gym1b #1: the left foot cut at the bottom), dkcyeKCHThU (L-s1-gym1d #1: close and wide - the square crop cut the head and the bar), O5viuEPDXKY (RP: people walking behind), X2QQXX3qO9E (MyTraining: mirror, a title, cuts between angles), EAPLRmvMxzY (a plate in front of the body)' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', I.length, 'items');
