// node exercise-sheets/generator/slots.mjs -> slots.json + index.html: a STUDY of a slot-based workout generator (Asaf, 16 Dec:
//   "the user picks several kinds of equipment, and the workout is varied in equipment but balanced in the body - not three chest
//   exercises in three pieces of equipment"). Nothing in the app is touched and nothing here is used by it: it reads the real
//   library (data/exercises.json) and writes a review page with five sample workouts, a muscle heat map each, and his buttons.
//   The movement pattern is NOT a field of the library. Every row has a family (f, 83 of them, none missing), so the pattern
//   here is a proposed map from family to pattern (FAM below) - that map is itself one of the things on the page to approve.
import fs from 'fs'; import path from 'path';
import {reviewKit} from '../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), R = path.join(D, '../..');
const LIB = JSON.parse(fs.readFileSync(path.join(R, 'data/exercises.json'), 'utf8')).exercises;

// ---------- the proposed pattern of every family ----------
const P = { squat: 'סקוואט', hinge: 'הינג׳ (ציר ירך)', single: 'רגל אחת', hpush: 'דחיפה אופקית', vpush: 'דחיפה אנכית',
            hpull: 'משיכה אופקית', vpull: 'משיכה אנכית', core: 'ליבה', rot: 'סיבוב ונגד-סיבוב', cardio: 'קרדיו',
            acc: 'בידוד (יד, כתף, שוק)', stretch: 'מתיחה' };
const FAM = {
  squat: ['סקוואט', 'סומו', 'לחיצת רגליים', 'סקוואט סיסי', 'ישיבת קיר'],
  hinge: ['דדליפט רומני', 'דדליפט', 'גוד מורנינג', 'היפ ת׳ראסט וגשר ישבן', 'ציר ירך דינמי', 'הרמת גב', 'הרמת גב הפוכה', 'ראק פול', 'פאוור קלין'],
  single: ['לאנג׳', 'עליות מדרגה', 'סקוואט קוזאק'],
  hpush: ['לחיצת חזה', 'שכיבות סמיכה', 'פרפר', 'לחיצה צמודה', 'מקבילים'],
  vpush: ['לחיצת כתפיים', 'הרחקת כתף', 'הרמה קדמית'],
  hpull: ['חתירה', 'חתירה הפוכה', 'פרפר הפוך', 'פייס פול'],
  vpull: ['מתח', 'פולי עליון', 'פולאובר'],
  core: ['כפיפות בטן', 'הרמת רגליים וברכיים', 'פלאנק וייצוב ליבה', 'ייצוב גב תחתון', 'פלאנק צידי', 'פלאנק קופנהגן', 'כפיפה צידית'],
  rot: ['סיבוב גו', 'ייצוב נגד סיבוב', 'טורקיש גט אפ'],
  cardio: ['אימון מטבולי', 'ריצה והליכה', 'מכשירי סיבולת', 'אופניים', 'שחייה', 'הרמה אולימפית ומשולבת'],
  acc: ['כפיפת מרפק', 'כפיפת מרפק באחיזה עליונה', 'כפיפת פטיש', 'פשיטת מרפק בעמידה', 'פשיטת מרפק מעל הראש', 'פשיטת מרפק בשכיבה',
        'בעיטת טרייספס', 'מקבילים לטרייספס', 'שורש כף יד', 'אחיזה', 'הרחקת ירך', 'קירוב ירך', 'הרמת עקבים', 'הרמת קדמת השוק',
        'משיכת כתפיים', 'סיבוב חיצוני של הכתף', 'סיבוב פנימי של הכתף', 'הרמת Y', 'הפעלת ישבן בגומייה',
        'כפיפת ברך', 'בעיטת ישבן', 'חתירה אנכית', 'פשיטת ברך'],   // a hamstring curl is not a hinge, an upright row is not a pull-down
};
// in its pattern but one joint only: a fly, a raise, a pullover. Taken only when no press, row or pull-down fits.
const SECOND = new Set(['פרפר', 'הרחקת כתף', 'הרמה קדמית', 'פולאובר', 'פרפר הפוך', 'פייס פול', 'ישיבת קיר', 'סקוואט סיסי']);
const PAT = {}; for (const [p, fs_] of Object.entries(FAM)) for (const f of fs_) PAT[f] = p;
const patOf = (e) => e.st || /^מתיחת/.test(e.f) ? 'stretch' : PAT[e.f] || null;
const unmapped = [...new Set(LIB.filter((e) => !patOf(e)).map((e) => e.f))];
if (unmapped.length) throw new Error('families with no pattern: ' + unmapped.join(', '));

// ---------- the library as the generator sees it ----------
const FREE = new Set(['משקל גוף', 'מזרן']);        // always there: the body and the floor
const LV = { 'מתחיל': 1, 'בינוני': 2, 'מתקדם': 3 };
const gearOf = (e) => e.q.find((q) => !FREE.has(q)) || 'גוף';   // the thing she has to pick up
// where a row tagged bodyweight still needs a place (dips bars, a bar to hang under, a roman chair): the app's GEN_GEAR, read
//   from dev/index.html so the study and the app cannot disagree. A set's place: mat -> none, band/dumbbells/kettlebell -> home.
const SRC = fs.readFileSync(path.join(R, 'dev/index.html'), 'utf8');
const GEN_GEAR = Function('return ' + SRC.match(/var GEN_GEAR=(\{[^;]*\});/)[1])();
// NO EXERCISE WITHOUT A DEMO IN A WORKOUT (Asaf, 16 Dec): only rows with a demo in dev (EX_DEMO, or one borrowed through
//   EX_DEMO_OF) are candidates. The rows without one are counted below, by equipment and pattern - they steer the next productions.
const DEMO = new Set([...SRC.match(/var EX_DEMO=\{([^}]*)\}/)[1].matchAll(/(x\d+):/g)].map((m) => m[1]));
const DEMO_OF = Function('return ' + SRC.match(/var EX_DEMO_OF=(\{[^}]*\})/)[1])();
const hasDemo = (id) => DEMO.has(id) || (DEMO_OF[id] && DEMO.has(DEMO_OF[id]));
const EX = LIB.map((e) => ({ demo: !!hasDemo(e.id), id: e.id, n: e.n, f: e.f, m: e.m, q: e.q, lv: LV[e.lv], pat: patOf(e), gear: gearOf(e) }));

// ---------- the algorithm ----------
// 1. Slots, not muscles: a full-body session is one movement of each pattern. Eight slots; the vertical one is a pull where a
//    pull exists, otherwise a push. Big patterns first, because they are done fresh.
const SLOTS = ['squat', 'hinge', 'hpush', 'hpull', 'single', 'vert', 'core', 'rot'];
// 2. Each slot takes ONE exercise that her equipment can do (ALL of its q), scored:
//      + 3 / (1 + times this gear was already used)   variety: every gear she chose gets its turn before any gets a second
//      0 instead of that if it needs no gear while she chose some (she picked equipment because she wants to use it; at -2
//        a push-up tied with a third dumbbell exercise and band + dumbbells got two push-ups)
//      + 2 if this gear is already used an odd number of times (it completes a pair - one change of equipment saved; at +1
//        a gym of fifteen gears changed equipment 7 times in 8 exercises)
//      - 6 if its first muscle is already the first muscle of 2 chosen exercises (the cap: no muscle three times)
//      - 1.5 per muscle whose load would pass 2.5 (first muscle 1, the others 0.5)
//      - 2.5 for a one-joint member of the pattern (a fly, a raise) - a press, a row or a pull-down first
//      never a second exercise of the same family
//    ties broken by a fixed hash of the id, so a run is repeatable and two equipment sets do not all start at x1.
// 3. Pairs: the chosen eight are ordered into pairs of the same gear where possible (A1/A2 - one setup, two exercises), the
//    pair order following the slot order of its first exercise.
const hash = (s) => { let h = 2166136261; for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
function generate(gears, opt = {}) {
  const place = opt.place, have = new Set([...gears, ...FREE]), maxLv = opt.maxLv || 2, seed = opt.seed || '';
  const ok = EX.filter((e) => e.pat && e.pat !== 'stretch' && e.demo && e.q.every((q) => have.has(q)) && e.lv <= maxLv
    && (!GEN_GEAR[e.id] || GEN_GEAR[e.id].includes(place)));
  const uses = {}, firstOf = {}, load = {}, fams = new Set(), out = [];
  const can = (p) => ok.some((e) => e.pat === p);
  for (const s of SLOTS) {
    const pat = s === 'vert' ? (can('vpull') ? 'vpull' : 'vpush') : s;
    let best = null, bs = -1e9;
    for (const e of ok) {
      if (e.pat !== pat || fams.has(e.f)) continue;
      let sc = e.gear === 'גוף' && gears.length ? 0 : 3 / (1 + (uses[e.gear] || 0));
      if (SECOND.has(e.f)) sc -= 2.5;
      if ((uses[e.gear] || 0) % 2 === 1) sc += 2;
      if ((firstOf[e.m[0]] || 0) >= 2) sc -= 6;
      e.m.forEach((m, i) => { if ((load[m] || 0) + (i ? 0.5 : 1) > 2.5) sc -= 1.5; });
      sc += hash(e.id + seed) * 0.5;
      if (sc > bs) { bs = sc; best = e; }
    }
    if (!best) { out.push({ slot: s, pat, none: true }); continue; }
    out.push({ slot: s, pat, ...best });
    uses[best.gear] = (uses[best.gear] || 0) + 1; fams.add(best.f);
    firstOf[best.m[0]] = (firstOf[best.m[0]] || 0) + 1;
    best.m.forEach((m, i) => { load[m] = (load[m] || 0) + (i ? 0.5 : 1); });
  }
  // pairs of one gear
  const left = out.filter((x) => !x.none), pairs = [];
  while (left.length) {
    const a = left.shift(), k = left.findIndex((b) => b.gear === a.gear);
    pairs.push(k < 0 ? [a] : [a, left.splice(k, 1)[0]]);
  }
  const mx = Math.max(...Object.values(load).concat(1)), heat = {};
  for (const [m, v] of Object.entries(load)) if (m !== 'אירובי') heat[m] = +(v / mx).toFixed(2);
  const changes = pairs.reduce((a, p, i) => a + (i && pairs[i - 1][0].gear !== p[0].gear ? 1 : 0), 0);
  return { gears, out, pairs, load, heat, uses, changes, pool: ok.length };
}

// ---------- the five sets he named ----------
const SETS = [
  { k: 'mat', t: 'רק מזרן', g: [], place: 'none' },
  { k: 'band-db', t: 'גומייה ומשקולות', g: ['גומייה', 'משקולות יד'], place: 'home' },
  { k: 'band-db-ball', t: 'גומייה, משקולות וכדור', g: ['גומייה', 'משקולות יד', 'כדור פיזיו'], place: 'home' },
  { k: 'kb', t: 'קטלבל', g: ['קטלבל'], place: 'home' },
  { k: 'gym', t: 'חדר כושר', g: ['מוט', 'משקולות יד', 'קטלבל', 'פולי', 'מכונה', 'ספסל', 'מתח', 'גומייה', 'כדור פיזיו', 'מכשיר אירובי',
                                  'סמית׳', 'מוט EZ', 'מוט טרפז', 'פלטה', 'מדרגה'], lv: 3, place: 'gym' },
];
const RES = SETS.map((s) => ({ ...s, r: generate(s.g, { maxLv: s.lv || 2, seed: s.k, place: s.place }) }));

// ---------- the coverage the study asked for ----------
const cov = {}; for (const e of EX) cov[e.pat] = (cov[e.pat] || 0) + 1;
const grid = SETS.map((s) => { const have = new Set([...s.g, ...FREE]);
  const okP = (e) => !GEN_GEAR[e.id] || GEN_GEAR[e.id].includes(s.place);
  return Object.fromEntries(Object.keys(P).filter((p) => p !== 'stretch' && p !== 'acc')
    .map((p) => [p, EX.filter((e) => e.pat === p && e.lv <= (s.lv || 2) && e.demo && e.q.every((q) => have.has(q)) && okP(e)).length])); });
// the rows with no demo, by the gear she has to pick up and by pattern (stretches apart: they are one still, not a loop)
const NOD = EX.filter((e) => !e.demo), nodBy = {};
for (const e of NOD) { const g = e.gear === 'גוף' ? 'משקל גוף / מזרן' : e.gear; nodBy[g] = nodBy[g] || {}; nodBy[g][e.pat] = (nodBy[g][e.pat] || 0) + 1; }
fs.writeFileSync(path.join(D, 'slots.json'), JSON.stringify({ noDemo: { total: NOD.length, of: EX.length, byGearPattern: nodBy, ids: NOD.map((e) => e.id) }, cov, grid, sets: RES.map((s) => ({ k: s.k, ex: s.r.out.map((x) => x.id || null), load: s.r.load })) }, null, 1));

// ---------- the page ----------
const REG = {
  front: { 'כתפיים': [[36,57,8,7],[84,57,8,7]], 'חזה': [[50,70,10,8],[70,70,10,8]], 'יד קדמית': [[31,82,4.5,10],[89,82,4.5,10]],
           'אמה': [[27,106,4,10],[93,106,4,10]], 'בטן': [[60,98,8,17]], 'אלכסונים': [[46,98,4.5,13],[74,98,4.5,13]],
           'מרחיקים': [[41,128,4.5,8],[79,128,4.5,8]], 'מקרבים': [[55,146,3.5,12],[65,146,3.5,12]], 'ארבע ראשי': [[48,156,7,22],[72,156,7,22]] },
  back:  { 'טרפז עליון': [[60,50,13,5]], 'כתפיים': [[36,57,8,7],[84,57,8,7]], 'מעוינים וטרפז אמצעי': [[60,68,9,9]],
           'רחב גבי': [[46,86,7,13],[74,86,7,13]], 'זוקפי גב': [[56,108,3.5,11],[64,108,3.5,11]], 'יד אחורית': [[31,82,4.5,10],[89,82,4.5,10]],
           'אמה': [[27,106,4,10],[93,106,4,10]], 'ישבן': [[51,129,9,9],[69,129,9,9]], 'ירך אחורית': [[48,160,7,20],[72,160,7,20]],
           'שוקיים': [[48,206,5.5,14],[72,206,5.5,14]] } };
const BODY = `<g stroke="#f6f4f0" stroke-linecap="round" fill="none">
<path d="M37 56 L31 86 L27 118" stroke-width="10"/><path d="M83 56 L89 86 L93 118" stroke-width="10"/>
<path d="M50 126 L48 180 L48 238" stroke-width="15"/><path d="M70 126 L72 180 L72 238" stroke-width="15"/></g>
<path d="M38 50 Q60 44 82 50 L80 92 Q78 118 74 132 L46 132 Q42 118 40 92 Z" fill="#f6f4f0"/>
<rect x="55" y="34" width="10" height="14" rx="4" fill="#f6f4f0"/><circle cx="60" cy="24" r="12" fill="#f6f4f0"/>`;
function body(side, load) {
  let g = '';
  for (const [m, shapes] of Object.entries(REG[side])) {
    const v = load[m] || 0; if (!v) continue;
    const c = v > 0.66 ? '#e08a72' : v > 0.33 ? '#e8c162' : '#f1dca6';
    for (const [cx, cy, rx, ry] of shapes) g += `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c}"/>`;
  }
  return `<svg viewBox="0 0 120 250" class="bd"><defs><filter id="sh" x="-20%" y="-10%" width="140%" height="120%"><feDropShadow dx="2" dy="3" stdDeviation="3" flood-color="#b0a89c" flood-opacity=".45"/></filter></defs><g filter="url(#sh)">${BODY}</g>${g}</svg>`;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const kit = reviewKit('gen-slots-16dec', 'generator', { post: '/review/d/generator/slots', version: 'srv1' });   // on the review server (16 Dec): his clicks are saved there
const NOT = 'עוד לא נבחר';
const GC = ['#e8c162', '#9fc3a8', '#a9b8d8', '#d8a9c2', '#c2b59a', '#e0a07a', '#b8d0d6', '#cfc27a'];
function card(s, i) {
  const r = s.r, col = {}; let ci = 0;
  for (const p of r.pairs) if (!(p[0].gear in col)) col[p[0].gear] = GC[ci++ % GC.length];
  let n = 0;
  const rows = r.pairs.map((p, pi) => `<div class="pair">${p.map((x, j) => `<div class="ex"><b class="no">${String.fromCharCode(1488 + pi)}${p.length > 1 ? j + 1 : ''}</b>
<span class="nm">${esc(x.n)}<small>${esc(P[x.pat])} · ${esc(x.m.join(', '))}</small></span><span class="gear" style="background:${col[x.gear]}">${esc(x.gear === 'גוף' ? 'משקל גוף' : x.gear)}</span></div>`).join('')}</div>`).join('');
  const none = r.out.filter((x) => x.none).map((x) => P[x.pat]);
  const top = Object.entries(r.load).filter(([m]) => m !== 'אירובי').sort((a, b) => b[1] - a[1]);
  const usedG = Object.entries(r.uses).map(([g, k]) => `${g === 'גוף' ? 'משקל גוף' : g} ×${k}`).join(' · ');
  const unused = s.g.filter((g) => !r.uses[g]);
  return `<section class="w" id="w${i}"><h2>${i + 1}. ${esc(s.t)}</h2>
<p class="meta">ציוד שנבחר: ${s.g.length ? esc(s.g.join(', ')) : 'אין (מזרן ומשקל גוף)'} · ${r.pool} תרגילים אפשריים · ${s.lv === 3 ? 'כל הרמות' : 'עד בינוני'}</p>
<p class="meta">בשימוש: ${esc(usedG)} · החלפות ציוד: ${r.changes}${unused.length ? ` · <b class="warn">לא נכנס: ${esc(unused.join(', '))}</b>` : ''}${none.length ? ` · <b class="warn">משבצת ריקה: ${esc(none.join(', '))}</b>` : ''}</p>
<div class="grid"><div class="list">${rows}</div>
<div class="map">${body('front', r.heat)}${body('back', r.heat)}<div class="legend"><i style="background:#f1dca6"></i>קל <i style="background:#e8c162"></i>בינוני <i style="background:#e08a72"></i>הכי עמוס</div>
<p class="top">${top.slice(0, 6).map(([m, v]) => `${esc(m)} ${v}`).join(' · ')}</p></div></div>
${kit.box('w' + (i + 1), (i + 1) + ' · ' + s.t + ': מאוזן ונכון', NOT)}</section>`;
}
const covRows = Object.keys(P).map((p) => `<tr><td>${esc(P[p])}</td><td>${cov[p] || 0}</td>${p === 'stretch' || p === 'acc' ? SETS.map(() => '<td>–</td>').join('') : grid.map((g) => `<td class="${g[p] ? '' : 'z'}">${g[p]}</td>`).join('')}</tr>`).join('');
const famRows = Object.entries(FAM).map(([p, f]) => `<p class="fam"><b>${esc(P[p])}:</b> ${esc(f.join(' · '))}</p>`).join('');
const ballN = EX.filter((e) => e.q.includes('כדור פיזיו')).length, bosuN = EX.filter((e) => e.q.includes('BOSU')).length,
      medN = EX.filter((e) => e.q.includes('כדור כוח')).length, kbN = EX.filter((e) => e.q.includes('קטלבל')).length;
const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>מחולל אימונים - משבצות</title><style>
body{margin:0;padding:14px;background:#e9e7e3;color:#4a4340;font:15px/1.5 Assistant,system-ui,sans-serif}
h1{font-size:21px;margin:4px 0 8px}h2{font-size:18px;margin:0 0 4px}
.box{background:#e9e7e3;border-radius:20px;padding:14px;margin:14px 0;box-shadow:-5px -5px 13px #fff,7px 9px 20px rgba(176,168,156,.44)}
.w{background:#e9e7e3;border-radius:20px;padding:14px;margin:16px 0;box-shadow:-5px -5px 13px #fff,7px 9px 20px rgba(176,168,156,.44)}
.meta{color:#6d675e;font-size:13.5px;margin:2px 0}.warn{color:#9a3b22}
.grid{display:flex;flex-wrap:wrap;gap:12px;margin-top:8px}.list{flex:1 1 300px;min-width:0}.map{flex:0 1 250px;text-align:center}
.pair{border-radius:14px;padding:4px 8px;margin:6px 0;box-shadow:inset 2px 3px 6px rgba(176,168,156,.28),inset -2px -2px 5px #fff}
.ex{display:flex;align-items:center;gap:8px;padding:5px 0}.ex+.ex{border-top:1px dashed #cfc9bf}
.no{min-width:26px;font-size:14px;color:#6d675e}.nm{flex:1;min-width:0}.nm small{display:block;color:#6d675e;font-size:12px}
.gear{font-size:12px;padding:3px 9px;border-radius:12px;color:#3a332f;white-space:nowrap}
.bd{width:110px;height:auto}.legend{font-size:12px;color:#6d675e}.legend i{display:inline-block;width:10px;height:10px;border-radius:5px;margin:0 3px 0 8px}
.top{font-size:12px;color:#6d675e;margin:4px 0}
table{border-collapse:collapse;width:100%;font-size:13px}td,th{padding:4px 5px;text-align:center;border-bottom:1px solid #d8d3cb}td:first-child,th:first-child{text-align:right}
td.z{color:#9a3b22;font-weight:700}.fam{font-size:12.5px;margin:4px 0;color:#5a524d}
.wrap{overflow-x:auto}${kit.css}</style></head><body>
<h1>מחולל אימונים: משבצות של דפוסי תנועה</h1>
<div class="box"><b>מה המחולל עושה היום.</b> הוא בוחר לפי <b>שריר</b>, לא לפי דפוס תנועה: לכל שריר ברשימה הוא לוקח תרגילים שהשריר הראשון שלהם שייך לאותה קבוצה, שכל הציוד שלהם קיים, ומסדר אותם: מגבלות מפרקים אחרונות, אחר כך ציוד מועדף, ואחר כך לפי מספר התרגיל. אין לו שום שיקול של גיוון ציוד ושום ספירה של עומס לשריר בין תרגילים. התוצאה: אם יש גומייה, משקולות וכדור, ולחזה יש שלושה תרגילים בשלושה ציודים, הוא יכול לבחור את שלושתם.</div>
<div class="box"><b>מה יש בספרייה.</b> ${LIB.length} תרגילים. <b>לכולם</b> יש רשימת שרירים (הראשון הוא העיקרי), ציוד, רמה ומשפחה (83 משפחות). <b>לאף אחד אין דפוס תנועה</b> כשדה. ההצעה: לא לתייג 481 תרגילים אחד-אחד, אלא לתת דפוס לכל אחת מ-83 המשפחות (הטבלה למטה). כל משפחה קיבלה דפוס, אף תרגיל לא נשאר בלי.
<br><b>כדור:</b> לכדור פיזיו יש בספרייה תרגיל אחד בלבד (${ballN}), לכדור כוח ${medN}, ול-BOSU ${bosuN}. לקטלבל ${kbN}. כלומר "גומייה, משקולות וכדור" כמעט לא יכול להכניס כדור, עד שיתווספו תרגילים.</div>
<div class="box"><b>האלגוריתם המוצע.</b> שמונה משבצות: סקוואט, הינג׳, דחיפה אופקית, משיכה אופקית, רגל אחת, אנכי (משיכה אם יש, אחרת דחיפה), ליבה, סיבוב. בכל משבצת תרגיל אחד מהציוד שנבחר, לפי ניקוד:
<br>• גיוון: כל ציוד שנבחר מקבל תור לפני שציוד כלשהו מקבל פעם שנייה. משקל גוף מקבל עדיפות נמוכה כשנבחר ציוד.
<br>• עומס: אף שריר לא עיקרי ביותר משני תרגילים, ועונש על שריר שעובר 2.5 (עיקרי 1, משני 0.5).
<br>• זוגות: תרגילים באותו ציוד יושבים בזוג (א1/א2) כדי לחסוך החלפות, ובונוס לציוד שישלים זוג. כך הגיוון הוא בין זוגות: ארבעה ציודים בשמונה תרגילים, לא שמונה.
<br>• תרגיל מורכב לפני תרגיל של מפרק אחד: לחיצה לפני פרפר, חתירה לפני פרפר הפוך.
<br>• אף פעם שני תרגילים מאותה משפחה.
${kit.box('algo', 'האלגוריתם עצמו (משבצות, ניקוד, זוגות)', NOT)}</div>
<div class="box"><b>רק תרגילים עם הדגמה</b> (אסף, 16.12: אין תרגיל בלי הדגמה באימון). ל-${NOD.length} מתוך ${EX.length} תרגילים בספרייה אין עדיין הדגמה, והמחולל לא בוחר בהם. הרשימה לפי ציוד ודפוס נמצאת ב-TODO.md.</div>
<div class="box"><b>כמה תרגילים עם הדגמה יש לכל דפוס, בכל שילוב ציוד</b> (בלי מתיחות; אדום = משבצת שאין לה מה לבחור)
<div class="wrap"><table><tr><th>דפוס</th><th>בספרייה</th>${SETS.map((s) => `<th>${esc(s.t)}</th>`).join('')}</tr>${covRows}</table></div>
<details><summary>איזו משפחה שייכת לאיזה דפוס (ההצעה)</summary>${famRows}</details>
${kit.box('fam', 'מיפוי המשפחות לדפוסים', NOT)}</div>
${RES.map(card).join('')}
<div class="box meta">מפת החום: כל תרגיל נותן 1 לשריר הראשון שלו ו-0.5 לשאר, והצבע יחסי לשריר העמוס באותו אימון. אין כאן שינוי באפליקציה ואין קרדיטים.</div>
${kit.bar}${kit.js}</body></html>`;
fs.writeFileSync(path.join(D, 'index.html'), html);
for (const s of RES) console.log(s.t, '|', s.r.out.map((x) => x.none ? '(' + x.pat + ' none)' : x.id + ' ' + x.gear + ' ' + x.m[0]).join(' ; '), '| changes', s.r.changes);
console.log('no demo', NOD.length, JSON.stringify(nodBy)); console.log('coverage', JSON.stringify(cov)); console.log('grid', JSON.stringify(grid));
