// node exercise-sheets/workouts/L-s1-gym2/build-notes.mjs - writes w/notes.json for the list s1-gym2.txt (item n = line order):
//   the Hebrew name on every card (show), the library id, the kinds, the tags (pattern, muscles, kit), shoes, swipe + pool.
//   Library rows take their tags from data/exercises.json as they are; new rows carry the tags written here.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), R = path.join(D, '../../..');
const LIB = JSON.parse(fs.readFileSync(path.join(R, 'data/exercises.json'), 'utf8')).exercises;
const I = [ // [lib id | null, Hebrew name, kinds, tags for a new row]
  [null, 'עליית מדרגה עם מוט', ['barbell', 'box'], { pt: 'single-leg', m: ['ארבע ראשי', 'ישבן'], m2: ['ירך אחורית', 'מקרבים'], q: ['מוט', 'מדרגה'] }],
  [null, 'סקוואט קדמי בפולי', ['cable'], { pt: 'squat', m: ['ארבע ראשי'], m2: ['ישבן', 'מקרבים'], q: ['פולי'] }],
  [null, 'סקוואט סומו בפולי', ['cable'], { pt: 'squat', m: ['ישבן', 'מקרבים'], m2: ['ארבע ראשי'], q: ['פולי', 'מדרגה'] }],
  [null, 'דדליפט רומני ברגל אחת בפולי', ['cable'], { pt: 'single-leg', m: ['ירך אחורית', 'ישבן'], m2: ['זוקפי גב'], q: ['פולי'] }],
  [null, 'כפיפת בטן אלכסונית בפולי, בכריעה', ['cable'], { pt: 'core', m: ['אלכסונים'], m2: ['בטן'], q: ['פולי'] }],
  [null, 'לחיצת חזה בשיפוע שלילי בסמית׳', ['machine', 'bench'], { pt: 'push-h', m: ['חזה'], m2: ['כתף קדמית', 'יד אחורית'], q: ['סמית׳', 'ספסל'] }],
  [null, 'סקוואט קדמי בסמית׳', ['machine'], { pt: 'squat', m: ['ארבע ראשי'], m2: ['ישבן', 'בטן'], q: ['סמית׳'] }],
  [null, 'חתירה הפוכה בסמית׳', ['machine'], { pt: 'pull', m: ['מעוינים וטרפז אמצעי'], m2: ['רחב גבי', 'יד קדמית', 'כתף אחורית'], q: ['סמית׳'] }],
  [null, 'פשיטת גב במכונה, בישיבה', ['machine'], { pt: 'hinge', m: ['זוקפי גב'], m2: ['ישבן'], q: ['מכונה'] }],
  [null, 'הרמת גב הפוכה במכונה', ['machine'], { pt: 'hinge', m: ['ישבן'], m2: ['ירך אחורית', 'זוקפי גב'], q: ['מכונה'] }],
  ['x138', null, ['machine']],
  ['x306', null, ['barbell', 'bench']],
  ['x317', null, ['roman-chair']],
  [null, 'סיבוב לנדמיין בחצי כריעה', ['barbell'], { pt: 'rotation', m: ['אלכסונים'], m2: ['בטן', 'כתפיים'], q: ['מוט'] }],
  [null, 'סקוואט בולגרי בסמית׳', ['machine', 'bench'], { pt: 'single-leg', m: ['ארבע ראשי', 'ישבן'], m2: ['ירך אחורית', 'מקרבים'], q: ['סמית׳', 'ספסל'] }],
  ['x337', null, ['barbell']],
  ['x328', null, ['barbell']],
  ['x331', null, ['barbell']],
  ['x330', null, ['barbell', 'box']],
  ['x352', null, ['barbell']],
  ['x311', null, ['machine']],
  ['x316', null, ['machine']],
  ['x314', null, ['bench']],
  ['x347', null, ['dumbbell-single', 'bench']],
];
const F = path.join(D, 'w', 'notes.json'), N = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
N._ = 'L-s1-gym2 (17 Dec night): session 1 gym prep, deck 2 - barbell, machines, cable, Smith, bench. Item n = the line of s1-gym2.txt. No credits: the approved clips go to exercise-sheets/lists/pool-s1.json.';
N.lib_id = {}; N.kinds = {}; N.tags = {}; N.show = {};
I.forEach(([id, he, k, t], i) => { const n = String(i + 1); N.kinds[n] = k;
  if (id) { const e = LIB.find((x) => x.id === id); N.lib_id[n] = id; N.tags[n] = { pt: e.pt, m: e.m, m2: e.m2 || [], q: e.q };
    N.show[n] = `${e.n} - קיים בספרייה בלי הדגמה (${id}): ההדגמה תיכנס לאותו x.`; }
  else { N.tags[n] = t; N.show[n] = `${he} - תרגיל חדש: אין אותו בספרייה (נבדק לפי שם ולפי תנועה וציוד).`; } });
N.shoes = 'sneakers'; N.swipe = true; N.pool = true;
// every item here was picked as an exercise of its own (a library row without a demo, or checked as new): the motion stage's
//   'exists' (the same motion as a demo we have - x339 sumo RDL read as x149 RDL) must not drop its clip (workout.mjs, ALL)
N.produce_all = true;
N.rejected = { smdec: 'sx_k3Xx0tHM (OPEX, LEGEND gym: a mirror behind - his reflection is a second figure); swapped before the scan', smbss: '617rlyLCJ-c (OPEX, LEGEND gym: the same mirror), oLi2QcD0B3M (a coach stands beside her)', B2: '7jZ9vi7jeAQ (fisheye, the bar runs off the frame)', C3: '0kdNkOeiJes (text over the clip)', C5: 'L0R5O_QMnQI (the cable anchor at the frame edge)', S2: 'j-TJxRRPu64 (the same as x230 Smith Machine Lunge)', M3: 'dXPHZuutX84 (a 3D promo with cuts)', E2: 'DxUNi119Qzs (a box: x145 Step Ups)', x337b: 'oeWt3MRCPcs (a big wall logo)', x331b: 'eVjRioUHfmo (from the front, close, belt, flag)', x330b: '_OL52sX88RM (a person walks through the first second, people behind)', x311b: '5oPBpidtRu4 (both legs, not one)', x316b: 'wbZXzFwEdhQ (vertical, caption)', x312: 'b0dqbgB3eXo, nt5lp37G37k (people moving behind) - not taken', x329: '_i8tq5NihcE (Rogue promo: cuts and text) - not taken', torso2: 'h5naeryzGjE, RnpVZHTpQPA, I-neOtRIPIs (cuts, promo, crowd) - claim released', x314c: 'WCha157af1E (feet at the frame edge), CeHrm3sE9tg (a flat bench, wall logo)', torso: 'pM5kij2bvTw (people walking behind, text), ElDIvayj3oI (from behind, logo), V6K9bt4zbjc (LiveLean watermark)', lmrot: 'zcEhIvM8lss (caption and logo cards), 5BZ-s44-pEw (people behind)', smbss: 'KNVO43Tyu7U (people, logo, caption), wmfPdzqwbIY (mirror, shirt print)', x314b: 'Vr3FYsX6zRE (logos and subscribe banners over the body)', x317b: 'cggRoFxW-Bw (picture-in-picture, caption)', x306: '3d5wn_3FnkA, XBf8RVu5UtY, PSDB4HfuraI (the bar runs off the frame)', x314: '_EGt4Svj7pM (hand-held camera), CHtISYR3D48 (feet out of the frame), JBB-SO7ZxLk (one leg at a time)', x317: 'vHdmxFdAVew, PNJlVHJHALo (3D renders)' };
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', I.length, 'items');
