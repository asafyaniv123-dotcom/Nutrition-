/* build-workout-templates.mjs - the 60 workout templates (6 equipment profiles x 5 focuses x 2 lengths), data only.
 *   node tools/build-workout-templates.mjs           write data/workout_templates.json
 *   node tools/build-workout-templates.mjs --check   rebuild in memory; fail if the file is stale OR any template breaks a rule
 *   node tools/build-workout-templates.mjs --check <file>   check another file (a mutation test points this at a broken copy)
 *
 * Asaf, 11 Dec: "from the active, verified exercises; equipment profiles are iron rules - zero exceptions".
 * ACTIVE = what the app shows today: a demo of its own or through EX_DEMO_OF (dev/index.html), minus the rows the
 * 16 Nov triage filed as duplicates (exercise-sheets/library-triage.json), minus stretches (their place is the cooldown).
 * The library's equipment tags (q) are ALL-required, and a tag cannot say everything: GEN_GEAR in the app lists the
 * moves tagged bodyweight that still need bars, an anchor, a wheel or a rope, and NEEDS below adds the few the steps
 * reveal (a seat, a step, a bench under the feet). At home every one of those is out. */
import fs from 'fs';
const R = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const OUT = R + 'data/workout_templates.json';
const html = fs.readFileSync(R + 'dev/index.html', 'utf8');
const lib = JSON.parse(fs.readFileSync(R + 'data/exercises.json', 'utf8')).exercises;
const triage = JSON.parse(fs.readFileSync(R + 'exercise-sheets/library-triage.json', 'utf8'));
const grab = (name) => { const m = html.match(new RegExp('var ' + name + '=\\{([^}]*)\\}')); if (!m) throw new Error(name + ' not found in dev/index.html'); return m[1]; };
const DEMO = new Set([...grab('EX_DEMO').matchAll(/(x\d+):/g)].map((m) => m[1]));
const DEMO_OF = Object.fromEntries([...grab('EX_DEMO_OF').matchAll(/(x\d+):'(x\d+)'/g)].map((m) => [m[1], m[2]]));
const GEN_GEAR = new Set([...grab('GEN_GEAR').matchAll(/(x\d+):/g)].map((m) => m[1]));
/* rows whose first muscle changed group on 11 Nov: their id is a place in the group they LEFT, so they wait (genPick's pos) */
const GEN_MOVED = new Set([...grab('GEN_MOVED').matchAll(/(x\d+):/g)].map((m) => m[1]));
if (DEMO.size < 200 || !GEN_GEAR.has('x22')) throw new Error('the app tables read back wrong - refusing to build on them');
/* what the steps say and the tags do not */
const NEEDS = { x179: 'a step (heel below the toes)', x102: 'a seat', x344: 'a bench under the feet', x119: 'a bench to lean on, or two dumbbells' };

/* the library's tags in the words of this file */
const EQ = { 'משקל גוף': 'bodyweight', 'מזרן': 'mat', 'משקולות יד': 'dumbbell', 'קטלבל': 'kettlebell', 'גומייה': 'band', 'מוט': 'barbell',
  'מוט EZ': 'ez_bar', 'מוט טרפז': 'trap_bar', 'פלטה': 'plate', 'ספסל': 'bench', 'מדרגה': 'box', 'מתח': 'pullup_bar', 'פולי': 'cable',
  'מכונה': 'machine', 'סמית׳': 'smith', 'מכשיר אירובי': 'cardio_machine', 'רצועות TRX': 'trx', 'כדור פיזיו': 'swiss_ball',
  'כדור כוח': 'medicine_ball', 'מזחלת': 'sled', 'חבל קרב': 'battle_rope' };
const ALL_EQ = [...Object.values(EQ), 'jump_rope', 'ab_wheel', 'dip_bars'];

/* one dumbbell: only moves whose own steps hold ONE dumbbell (read from the steps, 11 Dec) - a curl or a lateral raise
   wants a pair, and "do it one arm at a time" is a different exercise from the one the demo shows */
const ONE_DB = new Set(['x114', 'x130', 'x152', 'x164', 'x205', 'x238', 'x239', 'x304']);
/* one kettlebell: x130 is tagged "dumbbell + kettlebell" meaning EITHER (a goblet is held in both hands at the chest) */
const ONE_KB_EITHER = new Set(['x130']);

const PROFILES = {
  bodyweight_only: { s: 'bw', he: 'בלי ציוד', en: 'No Equipment', allowed: ['bodyweight', 'mat'], item: null, single: false, home: true },
  single_dumbbell: { s: 'db1', he: 'משקולת אחת', en: 'One Dumbbell', allowed: ['dumbbell', 'bodyweight', 'mat'], item: 'משקולות יד', single: true, home: true },
  pair_dumbbells: { s: 'db2', he: 'זוג משקולות', en: 'Two Dumbbells', allowed: ['dumbbell', 'bodyweight', 'mat'], item: 'משקולות יד', single: false, home: true },
  resistance_bands: { s: 'band', he: 'גומיות התנגדות', en: 'Resistance Bands', allowed: ['band', 'bodyweight', 'mat'], item: 'גומייה', single: false, home: true },
  single_kettlebell: { s: 'kb1', he: 'קטלבל אחד', en: 'One Kettlebell', allowed: ['kettlebell', 'bodyweight', 'mat'], item: 'קטלבל', single: true, home: true },
  full_gym: { s: 'gym', he: 'חדר כושר', en: 'Full Gym', allowed: ALL_EQ, item: null, single: false, home: false },
};
const FOCUS = {
  full_body: { s: 'full', he: 'כל הגוף', en: 'Full Body' },
  upper_body: { s: 'upper', he: 'פלג גוף עליון', en: 'Upper Body' },
  lower_body: { s: 'lower', he: 'פלג גוף תחתון', en: 'Lower Body' },
  core_abs: { s: 'core', he: 'ליבה ובטן', en: 'Core & Abs' },
  conditioning_hiit: { s: 'hiit', he: 'אירובי ודופק גבוה', en: 'Conditioning (HIIT)' },
};
const LENGTHS = { 20: { n: 4, time: 40, rest: 20 }, 40: { n: 6, time: 45, rest: 20 } };

/* muscle groups, by the library's primary muscle */
const G = {
  chest: ['חזה'], back: ['רחב גבי', 'מעוינים וטרפז אמצעי'], shoulders: ['כתפיים'], biceps: ['יד קדמית', 'אמה'], triceps: ['יד אחורית'],
  traps: ['טרפז עליון'], quads: ['ארבע ראשי', 'מקרבים'], hinge: ['ירך אחורית', 'זוקפי גב'], glutes: ['ישבן', 'מרחיקים'], calves: ['שוקיים'],
  abs: ['בטן'], obliques: ['אלכסונים'], cardio: ['אירובי'], erectors: ['זוקפי גב'],
};
const UPPER = [...G.chest, ...G.back, ...G.shoulders, ...G.biceps, ...G.triceps, ...G.traps, ...G.erectors];   /* the lower back is back too: with no bar to pull on it is what an upper day can train */
const LOWER = [...G.quads, 'ירך אחורית', ...G.glutes, ...G.calves];
const CORE = [...G.abs, ...G.obliques, ...G.erectors];
const FOCUS_MUSCLES = { upper_body: UPPER, lower_body: LOWER, core_abs: CORE };
const PULL = [...G.back, ...G.biceps, ...G.traps];
/* a pull by movement, not by muscle: a rear-delt fly and a band pull-apart are filed under the shoulders and are pulls */
const PULL_FAM = ['פרפר הפוך', 'חתירה', 'חתירה הפוכה'];
const pullMove = (e) => G.back.includes(e.m[0]) || PULL_FAM.includes(e.f);
/* a pref is a list of muscles or a test of its own */
const fits = (ms, e) => typeof ms === 'function' ? ms(e) : ms.includes(e.m[0]);
const REAR = (e) => PULL_FAM.includes(e.f);
const PUSH = [...G.chest, ...G.shoulders, ...G.triceps];
/* six slots in the order they are filled; a 20-minute workout is the first four. Each slot is a list of
   preferences, tried in turn - the first that has an unused exercise of a new family wins. */
const SLOTS = {
  full_body: [[G.quads], [G.chest, PUSH], [G.back, REAR, PULL, G.hinge], [G.abs, CORE], [G.hinge, G.glutes], [G.shoulders, PUSH, PULL]],
  upper_body: [[G.chest, PUSH], [G.back, REAR, PULL, G.erectors], [G.shoulders, PUSH], [G.biceps, REAR, PULL, G.erectors], [G.triceps, PUSH], [REAR, G.back, G.traps, G.shoulders, PULL, G.erectors]],
  lower_body: [[G.quads], [G.hinge.slice(0, 1), G.glutes], [G.glutes, G.hinge.slice(0, 1)], [G.quads], [G.calves, G.glutes, LOWER], [G.glutes, LOWER]],
  core_abs: [[G.abs], [G.obliques], [G.abs], [G.erectors, G.obliques], [G.abs, CORE], [G.obliques, CORE]],
  conditioning_hiit: [[G.cardio], [G.quads], [G.abs, CORE], [PUSH], [G.glutes, G.hinge, LOWER], [G.cardio, G.quads, PUSH, CORE]],
};
/* the core slots want different jobs: a crunch, a plank, a twist - by family */
const CORE_JOB = { anti: ['פלאנק וייצוב ליבה', 'פלאנק צידי'], flex: ['כפיפות בטן', 'הרמת רגליים וברכיים'] };
const HIIT_DYNAMIC = /burpee|mountain|jump|swing|squat|lunge|push up|thruster|climb|row|bike|ski|tread|rope|step|flutter|bicycle|knee tuck|crunch/i;

/* easier versions of a move already in the workout: last, so a push-up day does not list wall push-ups */
const REGRESSION = new Set(['x241', 'x242']);
/* shoulder rehab: a good move, not a full-body or a conditioning pick */
const REHAB = ['סיבוב חיצוני של הכתף'];
/* what raises the pulse, first in a conditioning workout */
const HIIT_FIRST = /burpee|mountain|jump|swing|thruster|climb|row(ing)? machine|ski|bike|lunge|squat|battle/i;
const isHold = (e) => /\bplank\b(?!.*(lift|jack))|hold|wall sit|dead hang/i.test(e.en);
const isUni = (e) => /single|one[- ]arm|one[- ]leg|lunge|split squat|step up|bulgarian|cossack|side plank|side[- ]lying|clamshell|bird dog|dead bug|pistol|concentration|suitcase|side bend|turkish/i.test(e.en);
const isCardioTimed = (e) => e.m[0] === 'אירובי' && !/burpee|box jump/i.test(e.en);

function active() {
  return lib.filter((e) => (DEMO.has(e.id) || (DEMO_OF[e.id] && DEMO.has(DEMO_OF[e.id]))) && !triage.duplicates[e.id] && !e.st);
}
/* the iron rule, as one function - the builder picks from it and the check re-asks it of every row */
function allowedIn(e, key) {
  const p = PROFILES[key], q = e.q || [];
  if (key === 'full_gym') return !(GEN_GEAR.has(e.id) && !/x219|x194|x264|x22|x55|x65|x156|x19|x20|x161/.test(e.id));
  if (GEN_GEAR.has(e.id) || NEEDS[e.id]) return false;
  if (e.lv === 'מתקדם') return false;   /* where nothing is carried, nothing advanced either (GEN_BARE, Asaf 20 Nov) */
  if (key === 'single_kettlebell' && ONE_KB_EITHER.has(e.id)) return true;
  if (!q.every((t) => p.allowed.includes(EQ[t]))) return false;
  if (key === 'single_dumbbell' && q.includes('משקולות יד') && !ONE_DB.has(e.id)) return false;
  return true;
}
const usesItem = (e, key) => { const it = PROFILES[key].item; return !!it && ((e.q || []).includes(it) || (key === 'single_kettlebell' && ONE_KB_EITHER.has(e.id))); };

function pick(key, focus) {
  const pool = active().filter((e) => allowedIn(e, key));
  const lim = FOCUS_MUSCLES[focus];
  const used = new Set(), fams = new Set(), out = [];
  const rank = (e) => (REGRESSION.has(e.id) ? 4e6 : 0) + (REHAB.includes(e.f) && focus !== 'upper_body' ? 2e6 : 0) +
    (focus === 'conditioning_hiit' && !HIIT_FIRST.test(e.en) ? 1.5e6 : 0) + (usesItem(e, key) ? 0 : 1) * 1e6 +
    (e.lv === 'מתקדם' ? 1 : 0) * 1e5 + (GEN_MOVED.has(e.id) ? 1000 : 0) + parseInt(e.id.slice(1), 10);
  SLOTS[focus].forEach((prefs, si) => {
    for (const strict of [true, false]) {
      /* the last resort, loose only: anything in the focus - the gap is written down below, not hidden */
      for (const ms of strict ? prefs : [...prefs, lim || [...UPPER, ...LOWER, ...CORE, ...G.cardio]]) {
        const c = pool.filter((e) => !used.has(e.id) && fits(ms, e) && (!lim || lim.includes(e.m[0])) &&
          (!strict || !fams.has(e.f)) &&
          (focus !== 'core_abs' || si !== 1 || !strict || CORE_JOB.anti.includes(e.f) || e.m[0] === 'אלכסונים') &&
          (focus !== 'core_abs' || si !== 0 || !strict || CORE_JOB.flex.includes(e.f)) &&
          (focus !== 'conditioning_hiit' || HIIT_DYNAMIC.test(e.en) || e.m[0] === 'אירובי'))
          .sort((a, b) => rank(a) - rank(b));
        if (c.length) { used.add(c[0].id); fams.add(c[0].f); out.push(c[0]); return; }
      }
    }
  });
  return out;
}

function reps(e, focus, key, i) {
  if (isCardioTimed(e)) return '45s';
  if (isHold(e)) return '30-45s';
  if (/burpee|box jump/i.test(e.en)) return '8-12';
  if (/swing/i.test(e.en)) return '15-20';
  if (focus === 'conditioning_hiit' || focus === 'core_abs') return '12-15';
  if (key === 'bodyweight_only' || key === 'resistance_bands' || key === 'single_dumbbell') return '12-15';
  return i === 0 ? '8-10' : '10-12';
}

function build() {
  const templates = [], gaps = [];
  for (const [fk, f] of Object.entries(FOCUS)) for (const [pk, p] of Object.entries(PROFILES)) {
    const six = pick(pk, fk);
    if (p.item) {
      const n = six.filter((e) => usesItem(e, pk)).length;
      if (n < 2) gaps.push({ focus: fk, equipment_profile: pk, uses_item: n,
        why: 'the library has ' + (n ? 'only ' + n : 'no') + ' active ' + p.en.toLowerCase() + ' exercise' + (n === 1 ? '' : 's') + ' for this focus; the rest is bodyweight' });
    }
    if (fk === 'upper_body' && !six.some(pullMove)) gaps.push({ focus: fk, equipment_profile: pk, uses_item: null, why: 'no pulling exercise is possible without a bar, a band or a weight' });
    for (const [mins, L] of Object.entries(LENGTHS)) {
      const ex = six.slice(0, L.n);
      if (ex.length !== L.n) throw new Error(`${fk}/${pk}/${mins}: only ${ex.length} exercises`);
      templates.push({
        id: `w_${f.s}_${p.s}_${mins}m`,
        title: { he: `${f.he} · ${p.he} · ${mins} דק׳`, en: `${f.en} · ${p.en} · ${mins} min` },
        duration_min: +mins, focus: fk, equipment_profile: pk,
        allowed_equipment: p.allowed.slice(), forbidden_equipment: ALL_EQ.filter((x) => !p.allowed.includes(x)),
        single_item_only: p.single,
        tags: [`${mins} דקות`, f.he, p.he, p.home ? 'בבית' : 'בחדר כושר'],
        exercises: ex.map((e, i) => ({ id: e.id, sets: +mins === 40 && i < 2 ? 4 : 3, reps: reps(e, fk, pk, i), time_sec: L.time, rest_sec: L.rest, unilateral: isUni(e) })),
      });
    }
  }
  return {
    version: 1,
    built_from: 'data/exercises.json - active = has a demo in the app (EX_DEMO / EX_DEMO_OF, dev/index.html), not a triaged duplicate (exercise-sheets/library-triage.json), not a stretch',
    rules: {
      reps: '"8-12" style ranges are per set; with "unilateral": true they are per side; "30-45s" / "45s" are seconds, for holds and cardio machines',
      sets_40m: 'the first two exercises 4 sets, the rest 3',
      home_profiles: 'no advanced exercises, and nothing GEN_GEAR or the steps say needs bars, an anchor, a wheel, a rope, a seat, a step or a bench',
      single_dumbbell: 'only exercises whose own steps hold ONE dumbbell: ' + [...ONE_DB].join(', '),
      single_kettlebell: 'x130 Goblet Squat is tagged dumbbell+kettlebell meaning either, so it counts as a kettlebell exercise',
    },
    gaps,
    templates,
  };
}

/* the check: every rule asked again of the file, row by row, independent of how the rows were chosen */
function check(doc) {
  const bad = [], byId = Object.fromEntries(lib.map((e) => [e.id, e])), act = new Set(active().map((e) => e.id)), seen = new Set();
  if (!doc || !Array.isArray(doc.templates)) return ['no templates array'];
  if (doc.templates.length !== 60) bad.push('templates: ' + doc.templates.length + ', want 60');
  for (const fk of Object.keys(FOCUS)) for (const pk of Object.keys(PROFILES)) for (const m of [20, 40])
    if (!doc.templates.some((t) => t.focus === fk && t.equipment_profile === pk && t.duration_min === m)) bad.push(`missing ${fk}/${pk}/${m}`);
  for (const t of doc.templates) {
    const tag = t.id + ': ';
    if (seen.has(t.id)) bad.push(tag + 'duplicate id'); seen.add(t.id);
    const L = LENGTHS[t.duration_min], P = PROFILES[t.equipment_profile];
    if (!L || !P || !FOCUS[t.focus]) { bad.push(tag + 'unknown duration/profile/focus'); continue; }
    if (!t.title || !t.title.he || !t.title.en) bad.push(tag + 'title needs he and en');
    if (t.exercises.length !== L.n) bad.push(tag + t.exercises.length + ' exercises, want ' + L.n);
    if (JSON.stringify(t.allowed_equipment) !== JSON.stringify(P.allowed)) bad.push(tag + 'allowed_equipment drifted from the profile');
    if (t.forbidden_equipment.some((x) => t.allowed_equipment.includes(x))) bad.push(tag + 'an item is both allowed and forbidden');
    const ids = new Set();
    for (const x of t.exercises) {
      const e = byId[x.id], at = tag + x.id + ' ';
      if (!e) { bad.push(at + 'not in the library'); continue; }
      if (ids.has(x.id)) bad.push(at + 'twice in one workout'); ids.add(x.id);
      if (!act.has(x.id)) bad.push(at + 'not active (no demo, a duplicate, or a stretch)');
      if (!allowedIn(e, t.equipment_profile)) bad.push(at + `(${e.en}: ${e.q.join('+')}) breaks ${t.equipment_profile}`);
      for (const q of e.q) if (!(t.equipment_profile === 'single_kettlebell' && ONE_KB_EITHER.has(e.id)) && t.forbidden_equipment.includes(EQ[q])) bad.push(at + 'uses forbidden ' + EQ[q]);
      const lim = FOCUS_MUSCLES[t.focus]; if (lim && !lim.includes(e.m[0])) bad.push(at + `(${e.en}, ${e.m[0]}) is outside ${t.focus}`);
      if (x.time_sec !== L.time || x.rest_sec !== L.rest) bad.push(at + 'time/rest');
      if (!(x.sets >= 3 && x.sets <= (t.duration_min === 20 ? 3 : 4))) bad.push(at + 'sets ' + x.sets);
      if (typeof x.reps !== 'string' || !/^\d+(-\d+)?s?$/.test(x.reps)) bad.push(at + 'reps ' + x.reps);
      if (typeof x.unilateral !== 'boolean') bad.push(at + 'unilateral');
    }
    if (t.focus === 'full_body') {
      const g = (list) => t.exercises.some((x) => byId[x.id] && list.includes(byId[x.id].m[0]));
      if (!g(PUSH) || !g(G.quads) || !g(CORE)) bad.push(tag + 'full body without a push, a squat or a core move');
    }
  }
  return bad;
}

const args = process.argv.slice(2);
const doc = build(), text = JSON.stringify(doc, null, 1) + '\n';
if (args.includes('--check')) {
  const file = args.find((a) => !a.startsWith('--')) || OUT;
  let onDisk = null; try { onDisk = JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { }
  const bad = check(onDisk);
  if (file === OUT && (!fs.existsSync(OUT) || fs.readFileSync(OUT, 'utf8') !== text)) bad.unshift('data/workout_templates.json is stale: run node tools/build-workout-templates.mjs');
  bad.forEach((b) => console.log('  ' + b));
  console.log(bad.length ? bad.length + ' problem(s)' : 'workout templates OK: 60 templates, every rule holds');
  process.exit(bad.length ? 1 : 0);
}
const pre = check(doc); if (pre.length) { pre.forEach((b) => console.log('  ' + b)); throw new Error('the builder broke its own rules'); }
fs.writeFileSync(OUT, text);
console.log('wrote', OUT.replace(R, ''), doc.templates.length, 'templates;', doc.gaps.length, 'gaps');
