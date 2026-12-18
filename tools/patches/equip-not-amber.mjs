// node tools/patches/equip-not-amber.mjs [--reverse] - Asaf, 18 Dec: "only the body in the figure's amber; every piece of equipment
//   always in another, distinct colour - metal grey for iron, and the catalog colour for the ball and the bands". The Smith machine
//   (x180), the pendulum (x138) and the Smith squat (x132) came out amber because nothing in the prompt named a colour for a frame.
//   Three places: the figure sentence (BASE in workout-after.mjs), every equipment sentence (equipment.json: a `colour` field and the
//   clause), and the check questions (each equipment kind asks 'אין ציוד בצבע הדמות'). Positive wording (the skill: never 'no').
//   Proven catalog colours stay (black dumbbells and kettlebell, the blue BOSU): black iron is not amber, and the proven sentence
//   is what made them proven. Reversible byte for byte: --reverse puts both files back from the saved originals.
import fs from 'node:fs';
const EQF = 'tools/sheets/equipment.json', WAF = 'tools/sheets/workout-after.mjs', SAVE = 'tools/patches/equip-not-amber.orig.json';
if (process.argv.includes('--reverse')) { const o = JSON.parse(fs.readFileSync(SAVE, 'utf8')); fs.writeFileSync(EQF, o.eq); fs.writeFileSync(WAF, o.wa); console.log('reversed'); process.exit(0); }
const eqRaw = fs.readFileSync(EQF, 'utf8'), waRaw = fs.readFileSync(WAF, 'utf8');
const EQ = JSON.parse(eqRaw);
if (JSON.stringify(EQ, null, 1) + '\n' !== eqRaw) throw new Error('equipment.json does not round-trip - the patch would reformat it');
if (eqRaw.includes('clearly different from the amber glow')) throw new Error('already applied');
fs.writeFileSync(SAVE, JSON.stringify({ eq: eqRaw, wa: waRaw }));

const CLAUSE = ' Only the body glows amber; the equipment is solid and keeps its own colour.';
const Q = 'אין ציוד בצבע הדמות: כל הציוד בצבע אחר ובולט (מתכת אפורה לברזל, הצבע מהקטלוג לכדור ולגומיות)';
// kind -> [colour, sentence rewrite or null]
const SET = {
  'dumbbell-single': ['black matte iron'], 'dumbbell-pair': ['black matte iron'], kettlebell: ['black cast iron'],
  'bosu-dome-up': ['dark grey'], 'bosu-platform-up': ['blue dome, black disc'],
  'band-long': ['matte pale lilac'], 'band-mini': ['matte pale lilac'], 'ball-large': ['matte pale sky blue'], 'medicine-ball': ['matte light grey'],
  'ball-small': ['matte pale sky blue', (s) => s.replace('One small soft ball', 'One small soft ball in one single matte pale sky-blue colour')],
  'pilates-ring': ['matte light grey', (s) => s.replace('One flat round pilates ring', 'One flat round matte light-grey pilates ring')],
  trx: ['black straps', (s) => s.replace('Two dark suspension straps', 'Two black suspension straps')],
  'battle-ropes': ['black', (s) => s.replace('Two thick dark battle ropes', 'Two thick black battle ropes')],
  barbell: ['metal grey steel', (s) => s.replace('One straight black barbell: a single long rigid bar with one round black weight plate', 'One straight metal-grey steel barbell: a single long rigid bar with one round metal-grey weight plate')],
  bench: ['black pad, metal-grey frame', (s) => s.replace('One black padded weight bench', 'One weight bench with a black pad on a metal-grey steel frame')],
  cable: ['metal-grey column, black cable', (s) => s.replace('One cable column stands', 'One metal-grey steel cable column stands')],
  machine: ['metal-grey frame and stack, black pads', (s) => s.replace('in the same places and the same number;', 'in the same places and the same number; its frame, rails, bar and weight stack are metal-grey steel and its seat and pads are black;')],
  'pullup-bar': ['plain metal-grey steel', (s) => s.replace('plain dark steel', 'plain metal-grey steel')],
  'dip-bars': ['plain metal-grey steel', (s) => s.replace('plain dark steel', 'plain metal-grey steel')],
  'roman-chair': ['black pads, metal-grey frame', (s) => s.replace('One plain dark 45-degree back-extension bench, its hip pad and its ankle pad level on the floor frame', 'One 45-degree back-extension bench with black hip and ankle pads on a metal-grey steel frame standing level on the floor')],
  box: ['matte light grey'],
};
for (const [k, [colour, fix]] of Object.entries(SET)) { const e = EQ.kinds[k]; if (!e) throw new Error('no kind ' + k);
  for (const f of ['sentence', 'sentence_two']) { if (!e[f]) continue; let s = e[f];
    if (fix) { const t = fix(s); if (t === s && f === 'sentence') throw new Error(k + ': rewrite anchor missing'); s = t; }
    e[f] = s + CLAUSE; }
  e.colour = colour;
  if (e.check && Array.isArray(e.check.questions) && !e.check.questions.includes(Q)) e.check.questions.push(Q); }
// the kinds left alone say so, so the next kind added is not forgotten silently
for (const [k, e] of Object.entries(EQ.kinds)) if (!SET[k] && !['bodyweight', 'mat', 'wall'].includes(k)) throw new Error('kind ' + k + ' has no colour in this patch');
EQ._doc += ' COLOUR (Asaf, 18 Dec): only the body is amber; every kind names its own `colour` (metal grey for steel frames and bars, the catalog colour for balls and bands) in its sentence, and every check asks "אין ציוד בצבע הדמות".';
fs.writeFileSync(EQF, JSON.stringify(EQ, null, 1) + '\n');

const OLD = 'the same glowing amber translucent body, the same material, colour and shorts, the same smooth head.';
if (waRaw.split(OLD).length !== 2) throw new Error('BASE anchor');
const JOIN = "}).filter(Boolean).join(' ');";
if (waRaw.split(JOIN).length !== 2) throw new Error('join anchor');
// two kinds in one move (dumbbell + bench) would say the clause twice: keep it once, at the end
fs.writeFileSync(WAF, waRaw.replace(OLD, OLD + ' Only the body is amber and glows; every piece of equipment is solid and keeps its own distinct colour, metal grey for steel.')
  .replace(JOIN, "}).filter(Boolean).join(' ').split(" + JSON.stringify(CLAUSE) + ").join('').trimEnd() + (it.kinds.some((k) => k !== 'mat' && EQ.kinds[k].colour) ? " + JSON.stringify(CLAUSE) + " : '');"));
console.log('applied: ' + Object.keys(SET).length + ' kinds + BASE');
