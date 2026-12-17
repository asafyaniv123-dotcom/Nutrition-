// Duplicates and tags, two standing rules of the workout tool (Asaf, 16 Dec). Loaded by workout.mjs (the gate) and workout-after.mjs
//   (before every production); never run alone.
//
// DUPLICATES - "before the gate page and before every production: compare by motion and equipment against the up-to-date library in
//   main, and against everything in your branch that has not gone in yet. Inside one list too: two links of the same exercise = one
//   production. An existing exercise is never produced without my explicit approval on the page; its default is 'do not produce',
//   and the top of the page says 'X exercises already exist'."
//   - main: `git fetch origin main`, then its data/exercises.json and EX_DEMO (dev/index.html + index.html) read with git show - never
//     the working copy, which can be behind. Its demos are read from main too (git show into the motion cache) when not on disk.
//   - the branch: every other run under exercise-sheets/workouts/*/w whose moves were read (06-motion.json) and that has not shipped
//     (no 14-ship.json), and every exercise in the working copy's library that main does not have yet.
//   - the list itself: two moves with the same motion, the same equipment and a similar name - the later is 'dup' of the earlier.
//   The same test as the motion stage: workout-motion.py --compare says 'same', the equipment is the same, the grip is the same, and
//   the names meet (score >= 0.34). Her motion against a demo, or her motion against another trainer's motion.
//
// TAGS - "every new exercise, required before it goes in: movement pattern (horizontal push, vertical push, pull, squat, hinge, single
//   leg, core, rotation, cardio), primary and secondary muscles, equipment. Without it the tool refuses to insert. The generator will
//   use it to balance workouts." proposeTags() fills a proposal for the gate page; checkTags() is the refusal, in the decide stage and
//   in workout-ship.mjs.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { execFileSync } from 'node:child_process';

export const PATTERNS = { 'push-h': 'דחיפה אופקית', 'push-v': 'דחיפה אנכית', pull: 'משיכה', squat: 'סקוואט', hinge: 'הינג׳', 'single-leg': 'רגל אחת', core: 'ליבה', rotation: 'סיבוב', cardio: 'קרדיו', isolation: 'בידוד', mobility: 'מוביליות' };   // isolation + mobility: Asaf, 16 Dec 22:34
const LIBKIT = { barbell: ['מוט'], bench: ['ספסל'], cable: ['פולי'], machine: ['מכונה'], 'battle-ropes': ['חבל קרב'], bodyweight: ['משקל גוף'], mat: ['מזרן'], 'dumbbell-single': ['משקולות יד'], 'dumbbell-pair': ['משקולות יד'], kettlebell: ['קטלבל'],
  'band-long': ['גומייה'], 'band-mini': ['מיני-בנד'], 'ball-large': ['כדור פיזיו'], 'medicine-ball': ['כדור כוח'], trx: ['רצועות TRX'], 'bosu-dome-up': [], 'bosu-platform-up': [], 'ball-small': [], 'pilates-ring': ['טבעת פילאטיס'], 'pullup-bar': ['מתח'], box: ['מדרגה'], 'dip-bars': [], 'roman-chair': [] };
const WEIGHTS = new Set(['משקולות יד', 'קטלבל', 'מוט', 'כדור כוח', 'גומייה', 'מיני-בנד', 'רצועות TRX', 'כדור פיזיו', 'פולי', 'מכונה', 'חבל קרב', 'סמית׳', 'מוט EZ', 'מתח', 'מדרגה']);
const STOP = new Set(['WITH', 'AND', 'THE', 'TO', 'W', 'OPP', 'RIGHT', 'LEFT', 'ONE', 'ARM', 'LEG', 'BANDED', 'BAND', 'DB', 'KB']);
const toks = (t) => new Set(String(t).toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').split(/\s+/).map((w) => w.replace(/S$/, '')).filter((w) => w.length > 1 && !STOP.has(w)));
const jac = (a, b) => { const i = [...a].filter((x) => b.has(x)).length; return i / (a.size + b.size - i || 1); };
const flat = (t) => String(t).toUpperCase().replace(/[^A-Z]/g, '').replace(/S\b|S$/g, '');
// an OCR label ('GOBLETSOUAT') still meets its name: the share of its letter pairs found in the other name, counted when 3 in 4 are
const pairs = (t) => { const f = flat(t), o = []; for (let i = 0; i < f.length - 1; i++) o.push(f.slice(i, i + 2)); return o; };
const inPairs = (a, b) => { const A = pairs(a), B = new Set(pairs(b)); return A.length ? A.filter((p) => B.has(p)).length / A.length : 0; };
// the names are compared without the equipment (the kit test answers that) and without the words of a title ('how to use the')
const NOISE = /\b(KETTLEBELLS?|BARBELLS?|DUMBBELLS?|CABLES?|MACHINES?|KB|DB|BB|TRX|BANDS?|BANDED|EZ|WITH|ON|THE|A|AN|USE|USING|HOW|TO|DO|EXERCISE|LIBRARY|WONDERING|SWISS|STABILITY|PHYSIO|GYM|BALLS?)\b/gi;   // a ball's names are equipment too (L-swissball, 17 Dec)
const bare = (t) => String(t).toUpperCase().replace(/[^A-Z0-9 ]/g, ' ').replace(NOISE, ' ').replace(/\s+/g, ' ').trim();
// a variant is its own exercise (Asaf, 11 Dec: every variant its own demo): a word that makes one, in one name and not the other,
//   and the two are not the same exercise. 'Push Up' / 'Decline Push Ups' read as the same on 16 Dec - 'PUSHUP' is inside the other.
const VARIANT = ['DECLINE', 'INCLINE', 'ELEVATED', 'SINGLE', 'DOUBLE', 'WIDE', 'CLOSE', 'NARROW', 'SUMO', 'FRONT', 'REVERSE', 'OVERHEAD', 'SEATED',
  'STANDING', 'LYING', 'KNEELING', 'HALF', 'ALTERNATING', 'PAUSE', 'HANDSTAND', 'PIKE', 'DIAMOND', 'LATERAL', 'REAR', 'CURTSY', 'WALKING', 'BULGARIAN',
  'GOBLET', 'ZERCHER', 'HACK', 'PISTOL', 'COSSACK', 'SPLIT', 'DEFICIT', 'STIFF', 'ROMANIAN', 'SIDE', 'HAMMER', 'PREACHER', 'CONCENTRATION', 'UPRIGHT', 'ARNOLD', 'JUMP'];
const SHORT = ['ONE', 'ISO'];
const hasV = (t, v) => flat(t).includes(v);
const variantDiff = (a, b) => VARIANT.some((v) => hasV(a, v) !== hasV(b, v)) || SHORT.some((v) => toks(a).has(v) !== toks(b).has(v));
export const nameScore = (a0, b0) => { const a = bare(a0), b = bare(b0); if (!a || !b || variantDiff(a, b)) return 0;
  const p = Math.max(inPairs(a, b), inPairs(b, a));
  return Math.max(jac(toks(a), toks(b)), flat(a) && flat(b) && (flat(a).includes(flat(b)) || flat(b).includes(flat(a))) ? 0.9 : 0, p >= 0.75 ? +(p * 0.9).toFixed(2) : 0); };
// a strong name: the same once equipment and title words are out - equal letters, most of the words, or 3 in 4 letter pairs BOTH ways
//   - or one inside the other, since a variant word in either has already said no ('Bent Over Barbell Row' / 'Barbell Row' is one
//   exercise; 'Decline Push Ups' / 'Push Up' never gets here)
export const strongName = (a0, b0) => { const a = bare(a0), b = bare(b0); if (!a || !b || variantDiff(a, b)) return 0;
  const fa = flat(a), fb = flat(b);
  return fa === fb ? 1 : Math.max(jac(toks(a), toks(b)), Math.min(inPairs(a, b), inPairs(b, a)), fa.includes(fb) || fb.includes(fa) ? 0.9 : 0); };
// the same exercise: the same motion and a name that meets, or a close motion and a strong name. Measured 16 Dec on VCcar3MA07w
//   against its own demos in main: a trainer and our demo of one exercise read 'same' once in six (knee depth, two hands or one
//   differ between a person and the model) - and 'close' in four.
const SAME = (m, s, a, b) => (m.same && s >= 0.34) || (m.close && strongName(a, b) >= 0.6);
const GRIP = (t) => ({ one: /\b(SINGLE|ONE|1)[ -]?(ARM|HAND)|\bSA\b|UNILATERAL/i.test(t), two_bells: /\bDOUBLE\b|\b2 ?(KB|KETTLEBELL)S?\b|\bTWO KETTLEBELL/i.test(t) });
const weightsOf = (kinds) => new Set(kinds.flatMap((k) => LIBKIT[k] || []).filter((q) => WEIGHTS.has(q)));
const sameSet = (a, b) => a.size === b.size && [...a].every((x) => b.has(x));
// the equipment is the same: the same weights held, and nothing the demo needs that she does not use (a bench, a machine)
const kitSame = (kinds, q) => { const her = new Set(['מזרן', 'משקל גוף', ...kinds.flatMap((k) => LIBKIT[k] || [])]);
  return sameSet(weightsOf(kinds), new Set(q.filter((x) => WEIGHTS.has(x)))) && q.every((x) => her.has(x)); };

// THE WHOLE LIBRARY, BY NAME, AKA AND MOVEMENT (Asaf, 16 Dec): "compare every exercise to the whole library by the Hebrew and English
//   name, by the aka and by the movement. Any match, even partial, shows as 'there is already a demo (x...)' with a link, and the
//   default is 'do not produce'." The passes above need a strong name AND the pose reader to agree, and on L-opex-puregym five
//   moves with a demo in main came back 'new' and were produced (72 credits): Good Morning / x68 Good Morning (no motion read at the
//   time), Front Plank to Side Plank / x370 Side Plank Transition, Sit Up / x186 Sit Ups, TRX Rows / x56 TRX Row, Elevated Hip Thrust
//   / x344 Elevated Glute Bridge. Caught before: 0 of 5; with this pass: 5 of 5 (tools/sheets/test-libmatch.mjs).
//   This pass is deliberately loose - it costs a click, the miss costs credits and a second demo - so it never needs the motion
//   and it ignores the equipment, which it reports instead ('kit_same'); the closest by name and the same equipment come first.
const HEADS = [['plank', /PLANK/], ['bridge', /BRIDGE|HIP ?THRUST/], ['row', /\bROWS?\b|ROWING/], ['situp', /SIT ?-?UPS?\b/], ['crunch', /CRUNCH/],
  ['goodmorning', /GOOD ?MORNING/], ['squat', /SQUAT/], ['lunge', /LUNGE/], ['deadlift', /DEADLIFT|\bRDL\b/], ['swing', /SWING/], ['pushup', /PUSH ?-?UPS?\b|PRESS ?-?UPS?\b/],
  ['pullup', /PULL ?-?UPS?\b|CHIN ?-?UPS?\b/], ['pulldown', /PULL ?-?DOWN/], ['curl', /CURL/], ['raise', /RAISE/], ['fly', /\bFLYE?S?\b|PEC ?DECK/], ['thruster', /THRUSTER/],
  ['clean', /\bCLEAN/], ['snatch', /SNATCH/], ['burpee', /BURPEE/], ['deadbug', /DEAD ?BUG/], ['birddog', /BIRD ?DOG/], ['carry', /CARRY|FARMER/],
  ['twist', /TWIST/], ['woodchop', /WOOD ?CHOP/], ['stepup', /STEP ?-?UP/], ['kickback', /KICK ?BACK/], ['shrug', /SHRUG/], ['dip', /\bDIPS?\b/],
  ['climber', /CLIMBER/], ['jack', /JUMPING JACK|STAR JUMP/], ['getup', /GET ?-?UP/], ['windmill', /WINDMILL/], ['crawl', /CRAWL/], ['pistol', /PISTOL/],
  ['legpress', /LEG PRESS/], ['chestpress', /CHEST PRESS|BENCH PRESS/], ['ohpress', /OVERHEAD PRESS|SHOULDER PRESS|MILITARY|PUSH PRESS/], ['extension', /EXTENSION/],
  ['rope', /BATTLE ?ROPE|ROPE WAVE|WAVES/], ['slam', /SLAM/], ['vup', /\bV ?-?UPS?\b/], ['hollow', /HOLLOW/], ['legraise', /LEG RAISE|KNEE RAISE/], ['rollout', /ROLL ?-?OUT/], ['transition', /TRANSITION|\b[A-Z]+ TO [A-Z]+|ROLLING/]];
const LEGCURL = /HAMSTRING|LEG CURL/i;   // a leg curl and an arm curl share only the word (L-swissball, 17 Dec)
const headsOf = (t) => new Set(HEADS.filter(([, rx]) => rx.test(String(t).toUpperCase())).map(([h]) => h));
// letters of any script: a Hebrew name meets the Hebrew name, aka and family of a library exercise the same way
const utoks = (t) => new Set(String(t).toUpperCase().replace(/[\u0591-\u05C7]/g, '').replace(/[׳']/g, '').replace(NOISE, ' ').split(/[^\p{L}\p{N}]+/u)
  .map((w) => w.replace(/S$/, '')).filter((w) => w.length > 1 && !STOP.has(w)));
export function libMatch(label, kinds, lib, { he = '' } = {}) {
  const lh = headsOf(label), lt = utoks(label), ht = utoks(he), out = [];
  for (const e of lib) {
    if (!e.demo) continue;
    const names = [e.en, ...(e.aka || [])], eh = new Set(names.flatMap((x) => [...headsOf(x)]));
    const heads = [...lh].filter((h) => eh.has(h));
    if (lh.has('curl') && eh.has('curl') && LEGCURL.test(label) !== names.some((x) => LEGCURL.test(x))) continue;
    const et = new Set(names.flatMap((x) => [...utoks(x)])), hb = new Set([e.n, e.f, ...(e.aka || [])].flatMap((x) => [...utoks(x || '')]));
    const words = [...lt].filter((w) => et.has(w)).concat([...ht].filter((w) => hb.has(w)));
    const ns = Math.max(nameScore(label, e.en), ...names.map((x) => jac(lt, utoks(x))), ht.size ? jac(ht, hb) : 0);
    if (!heads.length && !(words.length && ns >= 0.5)) continue;   // the same movement, or most of the name
    const kit = kitSame(kinds, e.q || []);
    // a variant word both share is the strongest single hint (Elevated Hip Thrust / Elevated Glute Bridge); one on one side only is a
    //   different variant (Pistol Squat / Bodyweight Squat), still shown, lower
    const vs = VARIANT.filter((v) => hasV(label, v) && names.some((x) => hasV(x, v))).length, vd = VARIANT.filter((v) => hasV(label, v) !== names.some((x) => hasV(x, v))).length;
    out.push({ ref: e.id, en: e.en, where: e.where, heads, words: [...new Set(words)], score: +ns.toFixed(2), kit_same: kit,
      rank: ns + 0.5 * heads.length + (kit ? 0.3 : 0) + 0.1 * words.length + 0.4 * vs - 0.2 * vd });
  }
  return out.sort((a, b) => b.rank - a.rank);
}

const git = (R, args, o = {}) => execFileSync('git', ['-C', R, ...args], { maxBuffer: 1 << 28, ...o });
const demoIds = (html) => { const m = String(html).match(/EX_DEMO=\{([^}]*)\}/); return m ? m[1].match(/x\d+/g) || [] : []; };

// main as it is now, plus what this working copy has that main does not
export function libraries(R, log) {
  try { git(R, ['fetch', '-q', 'origin', 'main'], { stdio: 'ignore' }); } catch (e) { throw new Error('git fetch origin main failed - the duplicate check needs main as it is now: ' + e.message); }
  const sha = git(R, ['rev-parse', 'origin/main']).toString().trim();
  const show = (f) => git(R, ['show', 'origin/main:' + f]).toString('utf8');
  const mainEx = JSON.parse(show('data/exercises.json')), localEx = JSON.parse(fs.readFileSync(path.join(R, 'data', 'exercises.json'), 'utf8'));
  const mainDemos = new Set([...demoIds(show('dev/index.html')), ...demoIds(show('index.html'))]);
  const localDemos = new Set(['dev/index.html', 'index.html'].flatMap((f) => demoIds(fs.readFileSync(path.join(R, f), 'utf8'))));
  const inMain = new Set(mainEx.exercises.map((e) => e.id));
  const lib = [...mainEx.exercises.map((e) => ({ ...e, where: 'main', demo: mainDemos.has(e.id) })),
    ...localEx.exercises.filter((e) => !inMain.has(e.id)).map((e) => ({ ...e, where: 'branch', demo: localDemos.has(e.id) }))];
  if (log) log(`  duplicates: main ${sha.slice(0, 7)} (${mainEx.exercises.length} exercises, ${mainDemos.size} demos) + ${lib.length - mainEx.exercises.length} only in this branch`);
  return { sha, lib, families: mainEx.families, muscles: mainEx.muscles, mainDemos, localDemos,
    demoFile(id, cacheDir) { const f = path.join(R, 'assets', 'exdemo', id + '.mp4'); if (fs.existsSync(f)) return f;
      const g = path.join(cacheDir, 'main-' + id + '.mp4'); if (!fs.existsSync(g)) fs.writeFileSync(g, git(R, ['show', 'origin/main:assets/exdemo/' + id + '.mp4'])); return g; } };
}

// the other runs on this branch that read their moves and have not shipped
function pendingRuns(R, selfOut, T) {
  const base = path.join(R, 'exercise-sheets', 'workouts'), out = [];
  for (const d of fs.existsSync(base) ? fs.readdirSync(base) : []) {
    const w = path.join(base, d, 'w'); if (path.resolve(w) === path.resolve(selfOut)) continue;
    if (!fs.existsSync(path.join(w, '06-motion.json')) || fs.existsSync(path.join(w, '14-ship.json'))) continue;
    const mot = JSON.parse(fs.readFileSync(path.join(w, '06-motion.json'), 'utf8'));
    for (const it of mot.items || []) if (it.status !== 'exists') out.push({ run: d, n: it.n, label: it.label, kinds: it.kinds, motion: path.join(T, 'yt-' + d, 'w', `motion-${it.n}.json`) });
  }
  return out;
}

// the check itself. items: the match/motion items of this run; herMotion(n): the file of her repetition's motion, or null.
export async function dupCheck({ R, OUT, T, items, herMotion, pyAsync, S, cacheDir, log, cands = 8 }) {
  const L = libraries(R, log), cmp = async (a, b) => JSON.parse((await pyAsync([path.join(S, 'workout-motion.py'), '--compare', a, b])).trim().split('\n').pop());
  const demoM = async (id) => { const file = L.demoFile(id, cacheDir), f = path.join(cacheDir, id + '-' + crypto.createHash('md5').update(fs.readFileSync(file)).digest('hex').slice(0, 10) + '.json');   // keyed by the file: a demo replaced is read again
    if (!fs.existsSync(f)) fs.writeFileSync(f, (await pyAsync([path.join(S, 'workout-motion.py'), file])).trim().split('\n').pop()); return f; };
  const pend = pendingRuns(R, OUT, T), res = {}, unread = [];
  for (const it of items) {
    const hf = herMotion(it.n);
    if (!hf) unread.push(it.n);
    const g1 = GRIP(it.label);
    // a library exercise with no demo, the same equipment and the same name: the demo goes to it (Asaf, 17 Dec: x345 'Stability
    //   Ball Pike' - "if one of these is the same exercise, the demo goes to x345, not to a new exercise")
    const tgt = L.lib.filter((e) => !e.demo && kitSame(it.kinds, e.q || []) && strongName(it.label, e.en) >= 0.9).sort((a, b) => strongName(it.label, b.en) - strongName(it.label, a.en))[0];
    if (tgt) { res[it.n] = { status: 'target', ref: tgt.id, where: tgt.where, en: tgt.en, score: +strongName(it.label, tgt.en).toFixed(2) }; continue; }
    // the name alone, when it is the same name (equipment and title words out, no variant word on one side only) and the same
    //   equipment and grip: 'exists' even where the pose reader disagrees. Measured on L-opex-puregym, 16 Dec: against our own demo
    //   of the same exercise it read our sit-up as not moving at all, a push-up as overhead, a hack squat as lying on the floor - 7
    //   exercises with a demo in main came back 'new'. The default of 'exists' is 'do not produce', so this side costs a click,
    //   the other costs credits and a second demo.
    const byName = L.lib.filter((e) => e.demo && kitSame(it.kinds, e.q || []) && strongName(it.label, e.en) >= 0.9 && GRIP(e.en).one === g1.one && GRIP(e.en).two_bells === g1.two_bells)
      .sort((a, b) => strongName(it.label, b.en) - strongName(it.label, a.en));
    if (!hf) { if (byName[0]) { res[it.n] = { status: 'exists', ref: byName[0].id, where: byName[0].where, en: byName[0].en, score: +strongName(it.label, byName[0].en).toFixed(2), motion: 'not read' }; continue; }
      const lm = libMatch(it.label, it.kinds, L.lib, { he: it.he || '' });
      if (lm[0]) res[it.n] = { status: 'exists', partial: true, ref: lm[0].ref, where: lm[0].where, en: lm[0].en, score: lm[0].score, kit_same: lm[0].kit_same, motion: 'not read',
        why: [lm[0].heads.length && 'אותה תנועה (' + lm[0].heads.join(', ') + ')', lm[0].words.length && 'מילים משותפות: ' + lm[0].words.join(' ')].filter(Boolean).join(' · '),
        also: lm.slice(1, 4).map((x) => ({ ref: x.ref, en: x.en, kit_same: x.kit_same })) };
      if (res[it.n] && !res[it.n].kit_same && it.kinds.includes('ball-large')) res[it.n].status = 'near';   // see 'near' below
      continue; }
    // 1. main and the branch's library: the exercises with a demo and the same equipment, the closest names first
    const lc = L.lib.filter((e) => e.demo && kitSame(it.kinds, e.q || [])).map((e) => ({ e, s: nameScore(it.label, e.en) })).sort((a, b) => b.s - a.s).slice(0, cands);
    // every candidate is read and the best answer kept (the first that passed was 'Decline Push Ups' for a push up)
    let hit = null, best = -1;
    for (const { e, s } of lc) {
      if (s < 0.34) continue;
      const m = await cmp(hf, await demoM(e.id)), g2 = GRIP(e.en), k = (m.same ? 2 : 0) + s;
      if (SAME(m, s, it.label, e.en) && g1.one === g2.one && g1.two_bells === g2.two_bells && k > best) { best = k; hit = { status: 'exists', ref: e.id, where: e.where, en: e.en, score: +s.toFixed(2), motion: m.same ? 'same' : 'close' }; }
    }
    // ...unless the joints contradict it: both read as moving and under a third of them shared (L-opex-puregym 20: her hip and
    //   knee against the elbow of x120, the triceps kickback; 19: her whole body against the shoulders of x223). A demo read as not
    //   moving at all is a reader that failed, not a contradiction (x186, the sit-up).
    const mov = (f) => { try { const j = JSON.parse(fs.readFileSync(f, 'utf8')); return j.error ? null : j.moving || []; } catch (e) { return null; } };
    if (!hit) for (const e of byName) { const df = await demoM(e.id), m = await cmp(hf, df), a = mov(hf), b = mov(df);
      if (a && b && a.length && b.length && m.jaccard < 0.34) continue;
      hit = { status: 'exists', ref: e.id, where: e.where, en: e.en, score: +strongName(it.label, e.en).toFixed(2), motion: m.same ? 'same' : m.close ? 'close' : 'differs: ' + (m.why || []).slice(0, 2).join(', ') }; break; }
    // 2. another run on this branch, not shipped yet: her motion against that trainer's
    if (!hit) for (const p of pend) {
      const ps = nameScore(it.label, p.label); if (!fs.existsSync(p.motion) || !sameSet(weightsOf(p.kinds), weightsOf(it.kinds)) || ps < 0.34) continue;
      const m = await cmp(hf, p.motion);
      if (SAME(m, ps, it.label, p.label)) { hit = { status: 'exists', ref: p.run + '#' + p.n, where: 'branch-run', en: p.label, score: +nameScore(it.label, p.label).toFixed(2) }; break; }
    }
    // 3. the whole library, by name, aka and movement - partial, the motion not needed (see libMatch)
    if (!hit) { const lm = libMatch(it.label, it.kinds, L.lib, { he: it.he || '' });
      if (lm[0]) hit = { status: 'exists', partial: true, ref: lm[0].ref, where: lm[0].where, en: lm[0].en, score: lm[0].score, kit_same: lm[0].kit_same,
        why: [lm[0].heads.length && 'אותה תנועה (' + lm[0].heads.join(', ') + ')', lm[0].words.length && 'מילים משותפות: ' + lm[0].words.join(' ')].filter(Boolean).join(' · '),
        also: lm.slice(1, 4).map((x) => ({ ref: x.ref, en: x.en, kit_same: x.kit_same })) }; }
    // "a ball exercise is not the same exercise as a bench or floor one, even with a similar name" (Asaf, 17 Dec): a partial match
    //   with other equipment is shown, with its link, and produced as new
    if (hit && hit.partial && !hit.kit_same && it.kinds.includes('ball-large')) hit.status = 'near';
    if (hit) res[it.n] = hit;
  }
  // 4. inside this list: the later of two moves with the same motion, equipment and name is 'dup' of the earlier - one production
  const live = items.filter((it) => !res[it.n] && herMotion(it.n));
  for (let j = 1; j < live.length; j++) for (let i = 0; i < j; i++) {
    const a = live[i], b = live[j]; if (res[b.n] || res[a.n]) continue;
    if (!sameSet(new Set(a.kinds), new Set(b.kinds)) || nameScore(a.label, b.label) < 0.34) continue;
    if (SAME(await cmp(herMotion(b.n), herMotion(a.n)), nameScore(a.label, b.label), a.label, b.label)) res[b.n] = { status: 'dup', ref: a.n, where: 'list', en: a.label, score: +nameScore(a.label, b.label).toFixed(2) };
  }
  const v = { main: L.sha, at: new Date().toISOString(), items: res, unread, pending_runs: [...new Set(pend.map((p) => p.run))] };
  fs.writeFileSync(path.join(OUT, 'dups.json'), JSON.stringify(v, null, 1) + '\n');
  return { ...v, L };
}

// a proposal for the gate page: the pattern from the name and her motion, the muscles from the closest library exercise of the same
//   motion (its own m, its family's m2), the equipment from the kinds. notes.tags[n] = {pt, m, m2, q} replaces any of it.
const PT_RX = [['cardio', /BURPEE|JUMPING JACK|HIGH KNEE|MOUNTAIN CLIMBER|SKIP|ROPE|BATTLE|SPRINT|ROWING MACHINE|ROWER|\bERG\b|BIKE|ASSAULT|SKI ?ERG|SLAM/i],
  ['rotation', /ROTAT|TWIST|WOODCHOP|WOOD CHOP|HALO|RUSSIAN|PALLOF|WINDMILL|LANDMINE ROTATION/i],
  ['single-leg', /LUNGE|SPLIT SQUAT|STEP ?UP|PISTOL|SINGLE[ -]LEG|ONE[ -]LEG|BULGARIAN|SKATER|COSSACK/i],
  ['hinge', /DEADLIFT|\bRDL\b|\bDL\b|GOOD ?MORNING|SWING|HIP THRUST|GLUTE BRIDGE|BRIDGE|HINGE|CLEAN|SNATCH|HYPEREXTENSION|BACK EXTENSION|KICKBACK/i],
  ['squat', /SQUAT|LEG PRESS|HACK|WALL SIT|THRUSTER/i],
  ['push-v', /OVERHEAD|SHOULDER PRESS|MILITARY|PUSH ?PRESS|JERK|ARNOLD|PIKE PUSH|HANDSTAND|LATERAL RAISE|FRONT RAISE|UPRIGHT ROW/i],
  ['pull', /\bROW|PULL|CHIN|LAT |PULLDOWN|FACE ?PULL|CURL|SHRUG|REAR DELT|REVERSE FLY/i],
  ['push-h', /BENCH|PUSH ?UP|PRESS-?UP|CHEST|FLY|FLYE|DIP|PEC|TRICEP|SKULL/i],
  ['core', /PLANK|CRUNCH|SIT ?UP|HOLLOW|DEAD ?BUG|BIRD ?DOG|V ?UP|LEG RAISE|KNEE RAISE|AB |ABS|ROLL ?OUT|TOES TO BAR|CARRY|SUITCASE|FARMER/i]];
export function proposeTags(it, L, notes = {}) {
  const t = { ...((notes.tags || {})[it.n] || {}) }, src = {};
  if (!t.pt) { const p = PT_RX.find(([, rx]) => rx.test(it.label)); if (p) { t.pt = p[0]; src.pt = 'name'; }
    else if (it.her_motion && !it.her_motion.error && it.her_motion.overhead >= 0.2) { t.pt = 'push-v'; src.pt = 'motion'; } }
  // the muscles of the exercise it IS when it exists; never of a 'close' one (L-opex-puregym 11: a single-leg hip thrust got the adductors)
  const e = it.status === 'exists' && it.ref ? L.lib.find((x) => x.id === it.ref) : null;
  if (!t.m && e) { t.m = e.m; src.m = e.id; }
  if (!t.m2 && e) { t.m2 = e.m2 || ((L.families || {})[e.f] || {}).m2 || []; src.m2 = e.id; }
  if (!t.q) { t.q = [...new Set(it.kinds.flatMap((k) => LIBKIT[k] || []))]; if (!t.q.length) t.q = ['משקל גוף']; src.q = 'kinds'; }
  return { tags: t, src, missing: checkTags(t, L.muscles) };
}
// the refusal: what is missing or not in the vocabulary
export function checkTags(t, muscles) {
  const miss = [], M = new Set(muscles || []);
  if (!t || !PATTERNS[t.pt]) miss.push('דפוס תנועה (' + Object.keys(PATTERNS).join(' / ') + ')');
  if (!t || !Array.isArray(t.m) || !t.m.length) miss.push('שרירים עיקריים');
  else if (M.size && t.m.some((x) => !M.has(x))) miss.push('שריר עיקרי לא מהרשימה: ' + t.m.filter((x) => !M.has(x)).join(', '));
  if (!t || !Array.isArray(t.m2) || !t.m2.length) miss.push('שרירים משניים');
  if (!t || !Array.isArray(t.q) || !t.q.length) miss.push('ציוד');
  return miss;
}
