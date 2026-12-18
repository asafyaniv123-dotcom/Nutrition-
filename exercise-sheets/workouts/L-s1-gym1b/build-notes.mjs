// node exercise-sheets/workouts/L-s1-gym1b/build-notes.mjs - writes w/notes.json for s1-gym1b.txt (item n = line order): four
//   replacements for L-s1-gym1 cards 2, 16, 17, 19 (a mirror reflection in OPEX's LEGEND gym). Same fields as L-s1-gym1, plus
//   notes.fixed = what changed, on the card.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), R = path.join(D, '../../..');
const LIB = JSON.parse(fs.readFileSync(path.join(R, 'data/exercises.json'), 'utf8')).exercises;
const I = [ // [lib id | null, Hebrew name, kinds, tags for a new row, replaces L-s1-gym1 #]
  ['x9', null, ['machine', 'bench'], null, 2],
  ['x132', null, ['machine'], null, 16],
  ['x180', null, ['machine'], null, 17],
  [null, 'דדליפט רומני בסמית׳', ['machine'], { pt: 'hinge', m: ['ירך אחורית'], m2: ['ישבן', 'זוקפי גב'], q: ['סמית׳'] }, 19],
];
const F = path.join(D, 'w', 'notes.json'), N = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
N._ = 'L-s1-gym1b (18 Dec night): session 1 gym prep - four replacements for L-s1-gym1 cards that failed the look (a mirror reflection). Item n = the line of s1-gym1b.txt. No credits: the approved clips go to exercise-sheets/lists/pool-s1.json.';
N.lib_id = {}; N.kinds = {}; N.tags = {}; N.show = {}; N.fixed = {};
const MIRROR = 'הסרטון הקודם (OPEX, אולם LEGEND) - מראה מאחורי המאמן, וההשתקפות שלו היא דמות שנייה בכל הקטע. הוחלף בסרטון בלי מראה ובלי אנשים נוספים.';
I.forEach(([id, he, k, t, was], i) => { const n = String(i + 1); N.kinds[n] = k; N.fixed[n] = `מחליף את L-s1-gym1 #${was}: ${MIRROR}`;
  if (id) { const e = LIB.find((x) => x.id === id); N.lib_id[n] = id; N.tags[n] = { pt: e.pt, m: e.m, m2: e.m2 || [], q: e.q };
    N.show[n] = `${e.n} - קיים בספרייה בלי הדגמה (${id}): ההדגמה תיכנס לאותו x.`; }
  else { N.tags[n] = t; N.show[n] = `${he} - תרגיל חדש: אין אותו בספרייה (נבדק לפי שם ולפי תנועה וציוד).`; } });
N.shoes = 'sneakers'; N.swipe = true; N.pool = true;
// every item here was picked as an exercise of its own: the motion stage's 'exists' must not drop its clip (workout.mjs, ALL)
N.produce_all = true;
N.rejected = { x9: 'J4oZg-sRpeE (the legs out of the frame), dkcyeKCHThU (a seat in front of the body), O5viuEPDXKY (head out of frame)', x132: 'uSK7SEtiRjM (the body behind the plates), 1UNC_R1WRgE, nlQmvG251nw (hand-held camera, cuts, a child walks in), _5q8lZckjMs (a second person), nUUWWjISN4M (a large caption)', x180: 'U98OKzcHbhk (subtitles over the body)', smrdl: 'cII0H9u3mEE (caption and a mirror reflection)' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', I.length, 'items');
