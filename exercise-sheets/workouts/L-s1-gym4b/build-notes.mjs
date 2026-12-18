// node exercise-sheets/workouts/L-s1-gym4b/build-notes.mjs - writes w/notes.json for s1-gym4b.txt (item n = line order): replacements for
//   deck 3-4 cards the self-check held (they never reached him). Name, kinds and tags come from the run each replaces.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), WS = path.join(D, '..');
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const I = [ // [run, item, why the first clip was held]
  ['L-s1-gym3', 12, 'המצלמה התקרבה והתרחקה בתוך הסט - לא נמצאה חזרה.'],
  ['L-s1-gym4', 4, 'הגוף נגע בגבול הצילום, והחיתוך לריבוע חתך חלק מהציוד; מונה חזרות על המסך.'],
  ['L-s1-gym4', 5, 'הקטע שנבחר היה עמידה בלי כפיפה.'],
];
const F = path.join(D, 'w', 'notes.json'), N = fs.existsSync(F) ? J(F) : {};
N._ = 'L-s1-gym4b (18 Dec): session 1 gym prep - replacements for deck 3-4 cards held by the self-check. Item n = the line of s1-gym4b.txt.';
N.lib_id = {}; N.kinds = {}; N.tags = {}; N.show = {}; N.fixed = {}; N.replaces = {};
I.forEach(([run, w, why], i) => { const n = String(i + 1), G = J(path.join(WS, run, 'w', 'notes.json'));
  N.kinds[n] = G.kinds[w]; N.tags[n] = G.tags[w]; N.show[n] = G.show[w]; N.replaces[n] = run + ' #' + w; N.fixed[n] = `מחליף את ${run} #${w}: ${why} הוחלף בסרטון נקי.`; });
N.shoes = 'sneakers'; N.swipe = true; N.pool = true; N.produce_all = true;
N.rejected = { smhs: 'i2LRBez5xZY (captions, a mirror, drawn lines), hbQmD8hD1T8 (close, the head out of frame); J3df6XxEr-M is OPEX - banned', bsb: 'CnsLmYb6tTw (the camera moves), P1H_wlQLY_k (Howcast: titles and close-ups)' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', I.length, 'items');
