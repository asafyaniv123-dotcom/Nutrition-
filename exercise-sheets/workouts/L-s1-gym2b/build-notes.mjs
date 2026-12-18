// node exercise-sheets/workouts/L-s1-gym2b/build-notes.mjs - writes w/notes.json for s1-gym2b.txt (item n = line order): replacements
//   for L-s1-gym2 cards held by the self-check. Name, library id, kinds and tags are copied from L-s1-gym2's notes for the item it replaces
//   (one place decides them), plus notes.fixed = what changed, on the card.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const G = JSON.parse(fs.readFileSync(path.join(D, '../L-s1-gym2/w/notes.json'), 'utf8'));
const W = [ // [L-s1-gym2 item replaced, why the first clip was held]
  [1, 'הכותרת של OPEX נגעה בקופסה ובכף הרגל - אי אפשר לכסות בלי לגעת בגוף.'],
  [3, 'בסרטון הראשון שלב הטווחים לא מצא חזרה שלמה (window too short) - לא נחתך קטע.'],
  [4, 'הכותרת של OPEX לאורך הרצפה הגיעה עד כף הרגל הקדמית.'],
  [6, 'אדם נוסף בקטע (15 פריימים).'],
  [9, 'הלולאה לא נסגרה (1.81 מעל 1.2).'],
  [14, 'בסרטון הראשון שלב הטווחים לא מצא חזרה שלמה (window too short) - לא נחתך קטע.'],
  [20, 'הלולאה לא נסגרה (1.45 מעל 1.2).'],
  [22, 'הלולאה לא נסגרה (2.46), המצלמה זזה בתוך הקטע, ושם יצרן על הספסל.'],
];
const F = path.join(D, 'w', 'notes.json'), N = fs.existsSync(F) ? JSON.parse(fs.readFileSync(F, 'utf8')) : {};
N._ = 'L-s1-gym2b (18 Dec morning): session 1 gym prep - replacements for L-s1-gym2 (deck 2). Item n = the line of s1-gym2b.txt. No credits: the approved clips go to exercise-sheets/lists/pool-s1.json.';
N.lib_id = {}; N.kinds = {}; N.tags = {}; N.show = {}; N.fixed = {}; N.replaces = {};
W.forEach(([was, why], i) => { const n = String(i + 1), w = String(was);
  N.kinds[n] = G.kinds[w]; N.tags[n] = G.tags[w]; N.show[n] = G.show[w]; if (G.lib_id[w]) N.lib_id[n] = G.lib_id[w];
  N.replaces[n] = 'L-s1-gym2 #' + w; N.fixed[n] = `מחליף את L-s1-gym2 #${w}: ${why} הוחלף בסרטון נקי.`; });
N.shoes = 'sneakers'; N.swipe = true; N.pool = true;
// every item here was picked as an exercise of its own: the motion stage's 'exists' must not drop its clip (workout.mjs, ALL)
N.produce_all = true;
N.rejected = {
  stepup: 'WqS_mJnjmnU (the plates hide the head; ROGUE on the plates)',
  cbsumo: 'fnMCfVQO2FY (would not download)',
  slcrdl: 'R7Nw9PkBT4A (a crowded gym, people behind), SidTO2ljUI4 (a big wall sign at head height)',
  smdec: '7z0i0uFIOTM (titles and a site card, the feet at the edge), AvHhETF8fWA (cuts between angles, logo cards)',
  sbext: 'l1BmzpEiPQI (unclear: the trunk hardly moves), T0FKuDYXtYQ (a bench exercise, not the machine)',
  rhyp: '7MthYct8yxQ (Rogue promo: two people talking), MT0U96RqkhM (a second person, subtitles) - L-s1-gym2 #10 comes with its reason',
  x317: '5F7KmR1QEvM (handheld, people), vL6m5b8XoVo (upside-down, a site watermark over the body) - L-s1-gym2 #13 has no clip and stays off the page',
  lmrot: 'HGzu8tvh79U (people walking behind), 3-ySBixjC0M (the coach stands beside him)',
  x352: 'z2SPlIsJ7QU (the camera moves, people behind), 7rakEm6uBe4 (handheld, he walks off)',
};
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('notes for', W.length, 'items');
