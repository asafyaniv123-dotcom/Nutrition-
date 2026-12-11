// node exercise-sheets/variants-11dec/retriage.mjs [--check] - re-files the 69 rows the 16 Nov triage merged as duplicates, by the
//   skill's step B.1 (Asaf, 11 Dec: "every piece of equipment gets a video unique to the movement with it; a neutral-grip pull-up and
//   a chin-up are not the same exercise"). Three groups, 0 credits:
//     variants  51 - another piece of equipment, grip, angle or movement: each needs a demo of its own, in three priority tiers
//                    (home: band, kettlebell, a pair of dumbbells, TRX, or nothing at all; then gym; then rare variants)
//     shared    11 - what two frames cannot show (a pause, chains, blocks), or truly the same equipment, grip and movement under
//                    another name: they keep the base demo
//     own_demo   7 - already carry an EX_DEMO entry of their own in dev and stable
//   The old map is kept, untouched, as duplicates_16nov, so this pass reverses byte for byte (--check proves it).
import fs from 'node:fs';
const F = 'exercise-sheets/library-triage.json';
const src = fs.readFileSync(F, 'utf8');
const T = JSON.parse(src);
const OLD = T.duplicates_16nov || T.duplicates;

const SHARED = { // id: [base, why]
  x134: ['x128', 'a pause at the bottom - the two frames are the squat\'s'],
  x331: ['x335', 'a pause - the two frames are the sumo deadlift\'s'],
  x329: ['x335', 'chains add load, not motion - the same two frames'],
  x330: ['x335', 'the bar starts on blocks - the same two frames from mid-shin'],
  x309: ['x69', 'a superman held - one pose of the superman'],
  x313: ['x69', 'a superman with a towel in the hands - the same two frames'],
  x319: ['x69', 'a lying floor hyperextension is the superman'],
  x117: ['x22', 'the same dip on the same bars; only the torso lean differs, a few degrees'],
  x77: ['x71', 'push press: the knee dip is too small to read in two frames - the press\'s two frames'],
  x151: ['x149', 'stiff legs vs soft knees - a few degrees, the same hinge'],
  x65: ['x67', 'Asaf, 14 Nov: liftmanual draws it on the same 45-degree bench as x67 - the same equipment and movement'],
};
const OWN = ['x58', 'x186', 'x305', 'x321', 'x323', 'x73', 'x141'];
const VARIANTS = { // tier: [[id, why it is its own exercise, note]]
  home: [
    ['x232', 'a band instead of a barbell'],
    ['x233', 'a band instead of dumbbells'],
    ['x235', 'a band around the knees instead of the machine'],
    ['x257', 'a band instead of the cable'],
    ['x303', 'a band instead of the cable', 'frame 1 from 13 Nov (batch B, before the reference-only gate) never approved'],
    ['x318', 'a band instead of a barbell', 'frame 1 from 13 Nov (batch B) never approved'],
    ['x161', 'one leg, no dumbbell', 'stage A: Asaf picks frame 1 by eye on review-r3.html (28 Nov)'],
    ['x45', 'two dumbbells instead of a barbell'],
    ['x338', 'one dumbbell instead of a band and bar', 'frame 1 from 13 Nov (batch B) never approved'],
    ['x334', 'one kettlebell'],
    ['x332', 'two kettlebells'],
    ['x333', 'a kettlebell, and a high pull at the top'],
    ['x322', 'a dumbbell at the chest and a box behind', 'frame 1 from 13 Nov (batch B) never approved'],
    ['x143', 'a step back instead of forward', 'a foot changes its contact point: the lunge cluster at the end of the library'],
    ['x56', 'TRX straps instead of a bar'],
    ['x308', 'TRX straps, a hip hinge'],
    ['x255', 'the side plank moves: the pelvis dips and rises'],
    ['x185', 'knees bent the whole way, the pelvis curls off the floor', 'rejected 8 Nov (RETRY.md): the hands moved'],
    ['x146', 'down from the step instead of up', 'a foot changes its contact point: the lunge cluster'],
    ['x209', 'one dumbbell, one side', 'closed by Asaf 18 Nov: a walk; stepping in place in two frames looks unnatural'],
  ],
  gym: [
    ['x28', 'underhand grip', 'still shows the Pull Ups loop through EX_DEMO_OF x28->x27 in dev and stable; removing it waits for his yes'],
    ['x30', 'neutral grip'],
    ['x32', 'a band under the knees'],
    ['x43', 'the bar back on the floor every rep, the torso level', 'HOLD: Asaf took it out of dev and stable on 17 Nov after approval'],
    ['x59', 'the bar starts on the rack pins at the knee'],
    ['x132', 'the Smith machine instead of a free bar'],
    ['x133', 'a box under the seat'],
    ['x163', 'a barbell, no band'],
    ['x180', 'the Smith machine instead of free'],
    ['x231', 'a barbell on the back'],
    ['x258', 'a cable instead of a barbell'],
    ['x307', 'kneeling at the cable instead of standing'],
    ['x265', 'kneeling instead of standing', 'no kneeling reference yet (17 Nov the reference was a standing face pull)'],
    ['x191', 'straight legs up to the bar instead of knees up'],
    ['x23', 'a plate on a belt'],
    ['x31', 'a plate on a belt'],
  ],
  rare: [
    ['x138', 'a pendulum machine'],
    ['x157', 'a glute-ham machine'],
    ['x306', 'a landmine bar, chest on the bench'],
    ['x310', 'a band, one leg, on a bench'],
    ['x320', 'a band, both legs, on a bench'],
    ['x314', 'an incline bench'],
    ['x311', 'one leg on the glute-ham machine'],
    ['x312', 'a band on the 45-degree bench'],
    ['x316', 'a twist at the top, glute-ham machine'],
    ['x317', 'a twist at the top, 45-degree bench'],
    ['x325', 'straight legs twisting to one side'],
    ['x327', 'a plate on a dip belt, standing on two boxes'],
    ['x328', 'standing on a plate, the bar lower'],
    ['x337', 'a barbell high pull at the top'],
    ['x339', 'sumo stance, a Romanian hinge'],
  ],
};

const all = [...Object.keys(SHARED), ...OWN, ...Object.values(VARIANTS).flat().map((v) => v[0])];
const want = Object.keys(OLD);
const dup = all.filter((x, i) => all.indexOf(x) !== i);
const miss = want.filter((x) => !all.includes(x)), extra = all.filter((x) => !want.includes(x));
if (dup.length || miss.length || extra.length) throw new Error('mismatch: dup ' + dup + ' miss ' + miss + ' extra ' + extra);
const n = { variants: all.length - Object.keys(SHARED).length - OWN.length, shared: Object.keys(SHARED).length, own: OWN.length };
if (n.variants !== 51 || n.shared !== 11 || n.own !== 7) throw new Error(JSON.stringify(n));

if (process.argv.includes('--check')) { // reverse: drop what this pass adds, put the old map back - must equal HEAD's bytes
  const R = JSON.parse(src);
  if (!R.duplicates_16nov) { console.log('not applied yet'); process.exit(0); }
  R.duplicates = R.duplicates_16nov; delete R.duplicates_16nov; delete R.retriage_11dec;
  const keys = Object.keys(R); const order = ['date', 'note', 'counts', 'unique_core', 'unique_rest', 'cardio', 'duplicates'];
  const out = {}; for (const k of order) out[k] = R[k]; for (const k of keys) if (!(k in out)) out[k] = R[k];
  const back = JSON.stringify(out, null, 2) + '\n';
  const orig = process.argv[3] ? fs.readFileSync(process.argv[3], 'utf8') : null;
  console.log(orig === null ? back.length + ' bytes (pass the HEAD copy as the 2nd arg to compare)' : (back === orig ? 'REVERSES byte-identical' : 'DIFFERS'));
  process.exit(orig === null || back === orig ? 0 : 1);
}

const out = {};
for (const [k, v] of Object.entries(T)) {
  if (k === 'duplicates') {
    out.duplicates_16nov = OLD;
    out.retriage_11dec = {
      date: '2026-12-11',
      rule: 'Skill step B.1 (Asaf, 11 Dec): another piece of equipment, grip or angle is another exercise with its own demo; never linked through EX_DEMO_OF. A duplicate is the same equipment, grip and movement under another name; a variant two frames cannot show keeps the base demo. duplicates_16nov is the old map, kept as it was.',
      counts: { total: all.length, variants: n.variants, home: VARIANTS.home.length, gym: VARIANTS.gym.length, rare: VARIANTS.rare.length, shared: n.shared, own_demo: n.own },
      variants: Object.fromEntries(Object.entries(VARIANTS).map(([t, l]) => [t, l.map(([id, why, note]) => ({ id, was: OLD[id][0], why, ...(note ? { note } : {}) }))])),
      shared: Object.fromEntries(Object.entries(SHARED).map(([id, [base, why]]) => [id, { base, why }])),
      own_demo: OWN,
    };
  } else if (k !== 'duplicates_16nov' && k !== 'retriage_11dec') out[k] = v;
}
fs.writeFileSync(F, JSON.stringify(out, null, 2) + '\n');
console.log(n, 'home', VARIANTS.home.length, 'gym', VARIANTS.gym.length, 'rare', VARIANTS.rare.length);
