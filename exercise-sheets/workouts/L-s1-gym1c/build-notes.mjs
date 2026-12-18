// node exercise-sheets/workouts/L-s1-gym1c/build-notes.mjs - writes w/notes.json for s1-gym1c.txt (item n = line order): three
//   replacements for L-s1-gym1 cards 4, 9, 14 (writing that cannot be covered). Same fields as L-s1-gym1, plus
//   notes.fixed = what changed, on the card.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), R = path.join(D, '../../..');
const LIB = JSON.parse(fs.readFileSync(path.join(R, 'data/exercises.json'), 'utf8')).exercises;
const I = [ // [lib id | null, Hebrew name, kinds, tags for a new row, replaces L-s1-gym1 #, why]
  ['x157', null, ['machine'], null, 4, 'כיתוב TITAN על בסיס המכונה, בדיוק איפה שהראש יורד - אי אפשר לכסות בלי לגעת בגוף.'],
  [null, 'לאנג׳ לאחור עם מוט', ['barbell'], { pt: 'single-leg', m: ['ארבע ראשי', 'ישבן'], m2: ['ירך אחורית', 'מקרבים'], q: ['מוט'] }, 9, 'הדפס OPEX על החולצה (על הגוף, לא מכסים), והכיתוב בפינה מגיע עד הרגל האחורית.'],
  [null, 'לחיצה מעל הראש ביד אחת בפולי, בחצי כריעה', ['cable'], { pt: 'push-v', m: ['כתפיים'], m2: ['יד אחורית', 'אלכסונים'], q: ['פולי'] }, 14, 'הכיתוב של OPEX עובר מתחת לברך - אי אפשר לכסות בלי לגעת בגוף.'],
];
const F = path.join(D, 'w', 'notes.json'), N = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
N._ = 'L-s1-gym1c (18 Dec night): session 1 gym prep - three replacements for L-s1-gym1 cards whose writing cannot be covered. Item n = the line of s1-gym1c.txt. No credits: the approved clips go to exercise-sheets/lists/pool-s1.json.';
N.lib_id = {}; N.kinds = {}; N.tags = {}; N.show = {}; N.fixed = {};
I.forEach(([id, he, k, t, was, why], i) => { const n = String(i + 1); N.kinds[n] = k; N.fixed[n] = `מחליף את L-s1-gym1 #${was}: ${why} הוחלף בסרטון נקי.`;
  if (id) { const e = LIB.find((x) => x.id === id); N.lib_id[n] = id; N.tags[n] = { pt: e.pt, m: e.m, m2: e.m2 || [], q: e.q };
    N.show[n] = `${e.n} - קיים בספרייה בלי הדגמה (${id}): ההדגמה תיכנס לאותו x.`; }
  else { N.tags[n] = t; N.show[n] = `${he} - תרגיל חדש: אין אותו בספרייה (נבדק לפי שם ולפי תנועה וציוד).`; } });
N.shoes = 'sneakers'; N.swipe = true; N.pool = true;
// every item here was picked as an exercise of its own: the motion stage's 'exists' must not drop its clip (workout.mjs, ALL)
N.produce_all = true;
N.rejected = { x157: 'trMeMoCJcoU (title cards, captions, a person behind)', rl: 'fFdI96yZI18, xrPteyQLGAo (see the sheets: cuts, close-ups)', hkp: '-20L29Csz2U (a big wall logo)', cgrl_13: 'n13_2JWoGtA (a mirror: his reflection) - no replacement for L-s1-gym1 #13', smrow_18: '1KTusMnNGgo (a mirror), aQfJyg_O5eg (caption, people) - no replacement for #18', ht_20: 'ZSPmIyX9RZs (a print across the chest) - no better than #20' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', I.length, 'items');
