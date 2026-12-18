// node exercise-sheets/workouts/L-s1-gym1/build-notes.mjs - writes w/notes.json for the list s1-gym1.txt (item n = line order):
//   the Hebrew name on every card (show), the library id, the kinds, the tags (pattern, muscles, kit), shoes, swipe + pool.
//   Library rows take their tags from data/exercises.json as they are; new rows carry the tags written here.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), R = path.join(D, '../../..');
const LIB = JSON.parse(fs.readFileSync(path.join(R, 'data/exercises.json'), 'utf8')).exercises;
const I = [ // [lib id | null, Hebrew name, kinds, tags for a new row]
  ['x5', null, ['barbell', 'bench']], ['x9', null, ['machine', 'bench']], ['x59', null, ['barbell']], ['x157', null, ['machine']],
  ['x258', null, ['cable']], ['x265', null, ['cable']], ['x307', null, ['cable']], ['x339', null, ['barbell']],
  [null, 'לאנג׳ לאחור עם מוט', ['barbell'], { pt: 'single-leg', m: ['ארבע ראשי', 'ישבן'], m2: ['ירך אחורית', 'מקרבים'], q: ['מוט'] }],
  [null, 'גלגול קדימה עם מוט בכריעה', ['barbell'], { pt: 'core', m: ['בטן'], m2: ['רחב גבי', 'כתפיים'], q: ['מוט'] }],
  [null, 'סקוואט גביע בפולי', ['cable'], { pt: 'squat', m: ['ארבע ראשי'], m2: ['ישבן', 'מקרבים'], q: ['פולי'] }],
  [null, 'דדליפט רומני בפולי', ['cable'], { pt: 'hinge', m: ['ירך אחורית'], m2: ['ישבן', 'זוקפי גב'], q: ['פולי'] }],
  [null, 'לאנג׳ לאחור בפולי באחיזת גביע', ['cable'], { pt: 'single-leg', m: ['ארבע ראשי', 'ישבן'], m2: ['ירך אחורית', 'מקרבים'], q: ['פולי'] }],
  [null, 'לחיצה מעל הראש ביד אחת בפולי, בחצי כריעה', ['cable'], { pt: 'push-v', m: ['כתפיים'], m2: ['יד אחורית', 'אלכסונים'], q: ['פולי'] }],
  [null, 'לחיצה מעל הראש ביד אחת בפולי, בעמידה', ['cable'], { pt: 'push-v', m: ['כתפיים'], m2: ['יד אחורית', 'טרפז עליון'], q: ['פולי'] }],
  ['x132', null, ['machine']], ['x180', null, ['machine']],
  [null, 'חתירה בהטיה בסמית׳', ['machine'], { pt: 'pull', m: ['מעוינים וטרפז אמצעי'], m2: ['רחב גבי', 'כתף אחורית', 'יד קדמית'], q: ['סמית׳'] }],
  [null, 'דדליפט רומני בסמית׳', ['machine'], { pt: 'hinge', m: ['ירך אחורית'], m2: ['ישבן', 'זוקפי גב'], q: ['סמית׳'] }],
  ['x160', null, ['machine']],
];
const F = path.join(D, 'w', 'notes.json'), N = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
N._ = 'L-s1-gym1 (17 Dec night): session 1 gym prep, deck 1 - barbell, machines, cable, Smith, bench. Item n = the line of s1-gym1.txt. No credits: the approved clips go to exercise-sheets/lists/pool-s1.json.';
N.lib_id = {}; N.kinds = {}; N.tags = {}; N.show = {};
I.forEach(([id, he, k, t], i) => { const n = String(i + 1); N.kinds[n] = k;
  if (id) { const e = LIB.find((x) => x.id === id); N.lib_id[n] = id; N.tags[n] = { pt: e.pt, m: e.m, m2: e.m2 || [], q: e.q };
    N.show[n] = `${e.n} - קיים בספרייה בלי הדגמה (${id}): ההדגמה תיכנס לאותו x.`; }
  else { N.tags[n] = t; N.show[n] = `${he} - תרגיל חדש: אין אותו בספרייה (נבדק לפי שם ולפי תנועה וציוד).`; } });
N.shoes = 'sneakers'; N.swipe = true; N.pool = true;
// every item here was picked as an exercise of its own (a library row without a demo, or checked as new): the motion stage's
//   'exists' (the same motion as a demo we have - x339 sumo RDL read as x149 RDL) must not drop its clip (workout.mjs, ALL)
N.produce_all = true;
N.rejected = { x5: 'Kxt_5D2Rpgg, iVh4B5bJ5OI (longer, app promo)', x9: 'O5viuEPDXKY (head out of frame)', x59: '9vYBWV5OeKg (camera cuts, PUREGYM plates)', x132: '8TEK4DPVVPs (watermark, cuts)', x180: 'hh5516HCu4k (head out of frame)', x306: 'PSDB4HfuraI (the bar runs out of frame)', x314: 'Vr3FYsX6zRE (logos and subscribe banners)', x317: 'PNJlVHJHALo (a 3D render, not a trainer)', x138: '3_rUY4K8v5s (promo cuts)', N4: 'OmMPFbKGHJ8 (camera cuts, standing variant)', N5: 'yK3K4CyaDpk (caption across the legs)', N12: 'gXOg-UTRkqY (promo cuts)', N14: 'hnVkRylmY04 (subtitles)', N16: 'wmfPdzqwbIY (mirror, print on shirt)', N13: 'r0VYu9hwfNY (OPEX, a mirror beside her)' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', I.length, 'items');
