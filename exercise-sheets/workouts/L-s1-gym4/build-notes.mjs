// node exercise-sheets/workouts/L-s1-gym4/build-notes.mjs - writes w/notes.json for the list s1-gym4.txt (item n = line order):
//   the Hebrew name on every card (show), the library id, the kinds, the tags (pattern, muscles, kit), shoes, swipe + pool.
//   Library rows take their tags from data/exercises.json as they are; new rows carry the tags written here.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), R = path.join(D, '../../..');
const LIB = JSON.parse(fs.readFileSync(path.join(R, 'data/exercises.json'), 'utf8')).exercises;
const I = [ // [lib id | null, Hebrew name, kinds, tags for a new row]
  [null, 'האק סקוואט ברגל אחת', ['machine'], { pt: 'single-leg', m: ['ארבע ראשי', 'ישבן'], m2: ['ירך אחורית'], q: ['מכונה'] }],
  [null, 'דדליפט בסמית׳', ['machine'], { pt: 'hinge', m: ['ירך אחורית', 'ישבן'], m2: ['זוקפי גב', 'ארבע ראשי'], q: ['סמית׳'] }],
  [null, 'דדליפט רומני ברגל אחת בסמית׳', ['machine'], { pt: 'hinge', m: ['ירך אחורית', 'ישבן'], m2: ['זוקפי גב'], q: ['סמית׳'] }],
  [null, 'האק סקוואט בסמית׳', ['machine'], { pt: 'squat', m: ['ארבע ראשי'], m2: ['ישבן'], q: ['סמית׳'] }],
  [null, 'כפיפה צידית עם מוט', ['barbell'], { pt: 'core', m: ['אלכסונים'], m2: ['זוקפי גב'], q: ['מוט'] }],
  [null, 'כפיפה צידית בפולי', ['cable'], { pt: 'core', m: ['אלכסונים'], m2: ['זוקפי גב'], q: ['פולי'] }],
  [null, 'לאנג׳ לאחור בלנדמיין', ['barbell'], { pt: 'single-leg', m: ['ארבע ראשי', 'ישבן'], m2: ['ירך אחורית', 'בטן'], q: ['מוט'] }],
];
const F = path.join(D, 'w', 'notes.json'), N = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
N._ = 'L-s1-gym4 (18 Dec morning): session 1 gym prep, deck 4 - machine single-leg, Smith hinge and squat, barbell and cable core, barbell single-leg. Item n = the line of s1-gym4.txt. No credits: the approved clips go to exercise-sheets/lists/pool-s1.json.';
N.lib_id = {}; N.kinds = {}; N.tags = {}; N.show = {};
I.forEach(([id, he, k, t], i) => { const n = String(i + 1); N.kinds[n] = k; N.tags[n] = t;
  N.show[n] = `${he} - תרגיל חדש: אין אותו בספרייה (נבדק לפי שם ולפי תנועה וציוד).`; });
N.shoes = 'sneakers'; N.swipe = true; N.pool = true; N.produce_all = true;
N.rejected = { slhs: 'w-LKHuNiiTc (a title and a logo over the clip), qZWuwJYyA0E (did not download)', smdl: 'igHvWuP2MDU (OPEX: caption, people behind), DujOcFiOWY4 (a person walks through)', smslrdl: 'fzVxkh-RJpk (hand-held, cuts), 7aHOofvZAII (close, people behind)', smhs: 'i2LRBez5xZY (captions, a mirror, drawn lines), hbQmD8hD1T8 (close, the head out of frame)', bsb: 'xYFm6POCBnk (fades), 2EVZzC88mk4 (a logo card, a caption)', csb: 'ykbAuxIDFiU (a title, close cuts), hOI4insq3U0 (no cable - a dumbbell-free bend)', lrl: '7KYsfRMDuVI (a title), m4tVKA1KBzI (a title, barefoot)' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', I.length, 'items');
