// node exercise-sheets/workouts/L-s1-gym3/build-notes.mjs - writes w/notes.json for the list s1-gym3.txt (item n = line order):
//   the Hebrew name on every card (show), the library id, the kinds, the tags (pattern, muscles, kit), shoes, swipe + pool.
//   Library rows take their tags from data/exercises.json as they are; new rows carry the tags written here.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), R = path.join(D, '../../..');
const LIB = JSON.parse(fs.readFileSync(path.join(R, 'data/exercises.json'), 'utf8')).exercises;
const I = [ // [lib id | null, Hebrew name, kinds, tags for a new row]
  [null, 'לחיצת כתפיים מאחורי העורף עם מוט', ['barbell'], { pt: 'push-v', m: ['כתפיים'], m2: ['יד אחורית', 'טרפז'], q: ['מוט'] }],
  [null, 'סקוואט בולגרי עם מוט', ['barbell', 'bench'], { pt: 'single-leg', m: ['ארבע ראשי', 'ישבן'], m2: ['ירך אחורית', 'מקרבים'], q: ['מוט', 'ספסל'] }],
  [null, 'לאנג׳ צידי עם מוט', ['barbell'], { pt: 'single-leg', m: ['ארבע ראשי', 'מקרבים'], m2: ['ישבן'], q: ['מוט'] }],
  [null, 'דדליפט מזוודה עם מוט', ['barbell'], { pt: 'core', m: ['אלכסונים', 'זוקפי גב'], m2: ['ישבן', 'אמות'], q: ['מוט'] }],
  [null, 'ספליט סקוואט בפולי', ['cable'], { pt: 'single-leg', m: ['ארבע ראשי', 'ישבן'], m2: ['ירך אחורית'], q: ['פולי'] }],
  [null, 'כפיפת בטן הפוכה בפולי', ['cable'], { pt: 'core', m: ['בטן'], m2: ['מכופפי ירך'], q: ['פולי'] }],
  [null, 'הרמה אלכסונית בפולי בחצי כריעה', ['cable'], { pt: 'rotation', m: ['אלכסונים'], m2: ['בטן', 'כתפיים'], q: ['פולי'] }],
  [null, 'לחיצת כתפיים בפולי בעמידה', ['cable'], { pt: 'push-v', m: ['כתפיים'], m2: ['יד אחורית'], q: ['פולי'] }],
  [null, 'לחיצת כתפיים מאחורי העורף בסמית׳', ['machine'], { pt: 'push-v', m: ['כתפיים'], m2: ['יד אחורית'], q: ['סמית׳', 'ספסל'] }],
  [null, 'חתירה אנכית בסמית׳', ['machine'], { pt: 'pull', m: ['כתפיים', 'טרפז'], m2: ['יד קדמית'], q: ['סמית׳'] }],
  [null, 'לאנג׳ לאחור בסמית׳', ['machine'], { pt: 'single-leg', m: ['ארבע ראשי', 'ישבן'], m2: ['ירך אחורית'], q: ['סמית׳'] }],
  [null, 'עליית מדרגה בסמית׳', ['machine', 'box'], { pt: 'single-leg', m: ['ארבע ראשי', 'ישבן'], m2: ['ירך אחורית'], q: ['סמית׳', 'מדרגה'] }],
  [null, 'ספליט סקוואט בסמית׳', ['machine'], { pt: 'single-leg', m: ['ארבע ראשי', 'ישבן'], m2: ['ירך אחורית', 'מקרבים'], q: ['סמית׳'] }],
  [null, 'משיכת כתפיים בסמית׳', ['machine'], { pt: 'pull', m: ['טרפז'], m2: ['אמות'], q: ['סמית׳'] }],
  [null, 'מכונת אב קוסטר', ['machine'], { pt: 'core', m: ['בטן'], m2: ['אלכסונים', 'מכופפי ירך'], q: ['מכונה'] }],
];
const F = path.join(D, 'w', 'notes.json'), N = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
N._ = 'L-s1-gym3 (18 Dec morning): session 1 gym prep, deck 3 - barbell, cable, Smith, machine cells still under 3. Item n = the line of s1-gym3.txt. No credits: the approved clips go to exercise-sheets/lists/pool-s1.json.';
N.lib_id = {}; N.kinds = {}; N.tags = {}; N.show = {};
I.forEach(([id, he, k, t], i) => { const n = String(i + 1); N.kinds[n] = k; N.tags[n] = t;
  N.show[n] = `${he} - תרגיל חדש: אין אותו בספרייה (נבדק לפי שם ולפי תנועה וציוד).`; });
N.shoes = 'sneakers'; N.swipe = true; N.pool = true; N.produce_all = true;
N.rejected = { btnp: 'PCdRR0y0fG8 (from behind, people walking behind)', bss: 'giUKtDvwhrM (a mirror, the camera moves)', latl: 'dfuZ5pnqAv0 (a title and captions over the clip), 3M9Z5lh-Qfc (fades)', suit: 'J9XWZENKtaQ (talking to the camera, outdoors)', csq: 'alkroQK8YYY (two men, a promo)', crev: 'b8oUb_6POhQ (people moving behind)', lift: 'C3GOZxdZIWY (a row, not a lift), Y6npqqiVxk4 (dark, the camera moves)', cohp: '2NekEE1v4PU (hand-held, a person walks behind)', smbtn: 'SpeLAcG-yyE (an illustration and drawn lines)', smur: 'd5verSzqhwo (arrows over the body)', smgm: '_XRgfbHow_A (talking, a mirror, people), MgZ5Nm2fKLA (captions over the legs, a mirror) - claim released', smrl: 'bMNZAlCi11w (hand-held, close)', smst: 'd4ZDifFvqU4 (a wall mural behind, a logo card)', smss: 'A_QtyYS1BzY (a coach beside him, captions)', smsh: 'kIRi7eqbbDE (a mirror and cuts), g00nZdE6_Ro (the plates hide the body)', ac: 'Rbuvnb0rf_Q (a TV promo with 3D renders)', smpp: 'no clean video found - claim released', samsp: 'no clean video found - claim released' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', I.length, 'items');
