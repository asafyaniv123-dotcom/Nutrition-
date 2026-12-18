// node tools/sheets/workout-ship.mjs <id> [--out=<dir>] [--dry] - the last stage of workout.mjs: the approved products into DEV
//   (never stable: stable waits until Asaf has tried the workout on the phone - skill step 5). Run from the repo root.
//   The general form of the hand-made x434-x445-* and w-AnYl6Nk9GOA.mjs patches of 14 Dec, which were copied file to file for every
//   video. Reads <out>/library.json, written from her movement (the words are the one part no tool writes):
//     { "rows": [[id, he, muscles[], kit[], en, aka[], family, level, names{de,es,fr,it,pt,ja,zh-Hans,zh-Hant,ar}, he{s,m}, en{s,m}], ...],
//       "sl":   { id: { de:{s,k}, es:..., ar:{s,k} } },          the steps and mistakes in the nine other languages, from the English
//       "map":  { "<move n>": "<id>" },                          every move of the video -> the exercise it plays (new, existing, reused)
//       "workout": { "t": {11 languages}, "d": {11 languages} } }
//   Steps, each refusing on the first thing wrong:
//   1. checks: ids free, names in 11 languages, the nine step languages line for line with the English, no Hebrew in them,
//      every approved product has a row or a map entry, every move maps to an exercise;
//   2. the rows into the build's own sources (5 files; inserts only, anchors found at each file's end, each with its own EOL);
//   3. the library built to a temporary file and data/exercises.json put back byte for byte; the rows added; the add reversed
//      and compared byte for byte, then re-applied;
//   4. split-exercises.mjs, then --check; build-lang-template.mjs --check;
//   5. ve-ship.mjs <id> <loop> <page> --dev for each product;
//   6. the timed workout into data/workouts.json (her work/rest and her order; a repeat or a second side plays its first), reversed
//      byte for byte and re-applied;
//   7. dev-check.mjs on every new demo (headless Chrome: the video decodes a frame in dev).
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { execFileSync } from 'node:child_process';
const ID = process.argv[2], opt = Object.fromEntries(process.argv.slice(3).filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.length ? v.join('=') : true]; }));
if (!/^([\w-]{11}|L-[\w-]+)$/.test(ID || '')) throw new Error('usage: workout-ship.mjs <video id | L-<list>>');
if (!fs.existsSync('dev/index.html')) throw new Error('run from the repo root');
const OUT = path.resolve(opt.out || path.join('exercise-sheets', 'workouts', ID, 'w'));
const J = (f) => JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8'));
// the stage files as workout.mjs numbers them since the motion stage (15 Dec: this tool still read 10-prod / 13-ship / 08-gate /
//   09-decide - the numbers of the stages BEFORE it - and on VCcar3MA07w would have read the decide stage as prod)
const lib = J('library.json'), structure = J('03-structure.json'), prod = J('11-prod.json'), ship = J('14-ship.json'), posts = J('post-items.json');
const gate = J('09-gate.json'), dec = J('10-decide.json');
const LANGS9 = ['de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'], ALL11 = ['he', 'en', ...LANGS9];
const HEB = /[\u0590-\u05FF]/, step = (s) => console.log('·', s);

// 1 ─ checks
const exF = 'data/exercises.json', exRaw = fs.readFileSync(exF, 'utf8'), EX = JSON.parse(exRaw);
const have = new Set(EX.exercises.map((e) => e.id)), ROWS = lib.rows || [];
for (const r of ROWS) {
  if (have.has(r[0])) throw new Error(r[0] + ' is already in the library');
  if (r.length !== 11) throw new Error(r[0] + ': a row has 11 fields');
  for (const l of LANGS9) if (!r[8][l] || HEB.test(r[8][l])) throw new Error(r[0] + ': name in ' + l + ' missing or Hebrew');
  for (const l of LANGS9) { const v = (lib.sl[r[0]] || {})[l];
    if (!v) throw new Error(r[0] + ' steps in ' + l + ' missing');
    if (v.s.length !== r[10].s.length || v.k.length !== r[10].m.length) throw new Error(r[0] + ' ' + l + ': line count differs from English');
    if ([...v.s, ...v.k].some((x) => typeof x !== 'string' || !x.trim() || HEB.test(x))) throw new Error(r[0] + ' ' + l + ': empty or Hebrew'); }
}
const approved = new Set(ship.decided.approved.map(Number)), newIds = new Set(ROWS.map((r) => r[0]));
// the tags (Asaf, 16 Dec): pattern, primary and secondary muscles, equipment - for every new exercise, or the tool refuses
{ const { checkTags } = await import('./workout-dups.mjs');
  for (const r of ROWS) { const t = (lib.tags || {})[r[0]], miss = checkTags(t, EX.muscles); if (miss.length) throw new Error(r[0] + ' (' + r[4] + '): no tags - ' + miss.join(', ') + ' (library.json tags.' + r[0] + ' = {pt, m, m2, q})');
    if (String(t.m) !== String(r[2]) || String(t.q) !== String(r[3])) throw new Error(r[0] + ': tags.m / tags.q differ from the row\'s muscles / kit'); } }
// the equipment tag (Asaf, 16 Dec): an exercise that needs gym equipment carries it in its kit, so the workout generator - which
//   asks for every kit item - never gives it to someone without that equipment
{ const GYM = { barbell: 'מוט', bench: 'ספסל', cable: 'פולי', machine: 'מכונה', 'battle-ropes': 'חבל קרב' }, mot = J('06-motion.json');
  // notes.kinds is the kind a person read off the clip, and every later stage already applies it - 06-motion still holds the
  //   words' guess (L-l100-w2 1: 'bar' read as barbell for a pull-up bar)
  { let nk = {}; try { nk = J('notes.json').kinds || {}; } catch {} for (const it of mot.items) if (nk[it.n]) it.kinds = nk[it.n]; }
  for (const n of approved) { const it = mot.items.find((x) => x.n === n), row = ROWS.find((r) => r[0] === lib.map[n]); if (!it || !row) continue;
    for (const k of it.kinds) if (GYM[k] && !row[3].includes(GYM[k])) throw new Error(row[0] + ' (product ' + n + ') uses ' + k + ' but its kit lacks ' + GYM[k] + ': the generator would give it to someone without one'); } }
const map = { ...Object.fromEntries(Object.entries(dec.use_existing || {}).map(([n, id]) => [n, id])), ...lib.map };
for (const [n, first] of Object.entries(dec.same_as || {})) if (!map[n] && map[first]) map[n] = map[first];   // a dup plays what its first got
for (const n of approved) if (!map[n]) throw new Error('approved product ' + n + ' has no exercise in library.json map');
// a list (L-...) is not a workout: a move he did not approve plays nothing, and there is no title (16 Dec, L-opex-puregym)
if (!structure.list) for (const m of structure.moves) { const first = m.repeat_of || m.other_side_of; if (!map[m.n] && !(first && map[first])) throw new Error('move ' + m.n + ' (' + m.label + ') plays nothing'); }
if (!structure.list) for (const t of ['t', 'd']) for (const l of ALL11) if (!lib.workout || !lib.workout[t] || !lib.workout[t][l]) throw new Error('workout.' + t + '.' + l + ' missing');
for (const id of Object.values(map)) if (!have.has(id) && !newIds.has(id)) throw new Error(id + ' is neither in the library nor in rows');
step(`checked: ${ROWS.length} new rows, ${approved.size} products, ${structure.moves.length} moves`);
if (opt.dry) process.exit(0);

// 2 ─ the build's sources
const q = (s) => "'" + s.replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'", arr = (a) => '[' + a.map(q).join(',') + ']';
const files = ['tools/build-exercises.mjs', 'tools/exercise-howto.mjs', 'tools/exercise-howto-en.mjs', 'tools/exercise-names-3.mjs', 'tools/exercise-families-data.mjs'];
const src = Object.fromEntries(files.map((f) => [f, fs.readFileSync(f, 'utf8')])), before = { ...src };
const all = Object.values(src).join('');
for (const r of ROWS) if (all.includes("'" + r[0] + "'") || all.includes("'" + r[4] + "'") || all.includes("'" + r[1] + "'")) throw new Error(r[0] + ' already in the build sources');
const ins = (f, re, build) => { const s = src[f], m = [...s.matchAll(new RegExp(re.source, 'g'))];
  if (m.length !== 1) throw new Error(f + ': anchor matched ' + m.length + ' times');
  const eol = /\r\n/.test(m[0][0]) ? '\r\n' : '\n', at = m[0].index + m[0][0].length - (m[0].groups?.tail || '').length;
  src[f] = s.slice(0, at) + build(eol) + s.slice(at); };
if (ROWS.length) {
  ins('tools/build-exercises.mjs', /'x\d+'\](?<tail>\r?\n\];)/, (e) => ',' + e + `/* ${ROWS[0][0]}-${ROWS[ROWS.length - 1][0]} the workout youtu.be/${ID}. */` + e +
    ROWS.map((r) => `[${q(r[1])},${r[2].length > 1 ? arr(r[2]) : q(r[2][0])},${arr(r[3])},${q(r[4])},${arr(r[5])},${q(r[0])}]`).join(',' + e));
  ins('tools/exercise-howto.mjs', /\]\}(?<tail>\r?\n\};)/, (e) => ROWS.map((r) => ',' + e + q(r[1]) + ':{' + e + '  s:' + arr(r[9].s) + ',' + e + '  m:' + arr(r[9].m) + '}').join(''));
  ins('tools/exercise-howto-en.mjs', /\] \}(?<tail>\r?\n\};)/, (e) => ROWS.map((r) => ',' + e + '  ' + q(r[1]) + ': {' + e + '  s: [' + r[10].s.map(q).join(',' + e + '      ') + '],' + e + '  m: [' + r[10].m.map(q).join(',' + e + '      ') + '] }').join(''));
  ins('tools/exercise-names-3.mjs', /\},(?<tail>\r?\n\};\s*$)/, (e) => ROWS.map((r) => e + q(r[4]) + ':{' + Object.entries(r[8]).map(([l, v]) => (l.includes('-') ? q(l) : l) + ':' + q(v)).join(',') + '},').join(''));
  let F = src['tools/exercise-families-data.mjs'];
  for (const r of ROWS) { const name = r[6].replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const re = new RegExp("(\\[(['\"])" + name + "\\2, \\2[^'\"]*\\2, \\[[^\\]]*\\], \\2)([0-9 ]+)(\\2)");
    if (!re.test(F)) throw new Error('family not found: ' + r[6]);
    F = F.replace(re, (a0, a, qq, ids, b) => a + ids + ' ' + r[0].slice(1) + b); }
  const lv = (name, ids) => { if (!ids) return; const re = new RegExp('(const ' + name + " = nums\\(')([0-9 ]+)(')"); if (!re.test(F)) throw new Error(name); F = F.replace(re, (m, a, x, b) => a + x + ' ' + ids + b); };
  lv('EASY', ROWS.filter((r) => r[7] === 'מתחיל').map((r) => r[0].slice(1)).join(' '));
  lv('HARD', ROWS.filter((r) => r[7] === 'מתקדם').map((r) => r[0].slice(1)).join(' '));
  src['tools/exercise-families-data.mjs'] = F;
  for (const f of files) fs.writeFileSync(f, src[f]);
  step('rows written into the 5 build sources');

  // 3 ─ build aside, put the library back, add the rows, reverse, re-add
  const built = path.join(os.tmpdir(), `built-${ID}.json`);
  try { execFileSync('node', ['tools/build-exercises.mjs'], { stdio: 'ignore' }); fs.copyFileSync(exF, built); }
  finally { fs.writeFileSync(exF, exRaw); }
  const B = JSON.parse(fs.readFileSync(built, 'utf8')).exercises;
  const add = () => { const L = JSON.parse(fs.readFileSync(exF, 'utf8'));
    for (const r of ROWS) { const e = B.find((x) => x.id === r[0]); if (!e) throw new Error(r[0] + ' not in the build');
      for (const l of LANGS9) e.sl[l] = { s: lib.sl[r[0]][l].s, k: lib.sl[r[0]][l].k };
      e.m2 = lib.tags[r[0]].m2.slice();   // the secondary-muscle tag (16 Dec: the build gave the family's m2, and x486 shipped without its tag)
      if (Object.keys(e.sl).length !== 10) throw new Error(r[0] + ': ' + Object.keys(e.sl).length + ' step languages'); L.exercises.push(e); }
    fs.writeFileSync(exF, JSON.stringify(L)); };
  add();
  { const L = JSON.parse(fs.readFileSync(exF, 'utf8')); L.exercises = L.exercises.filter((e) => !newIds.has(e.id));
    if (JSON.stringify(L) !== exRaw) { fs.writeFileSync(exF, exRaw); for (const f of files) fs.writeFileSync(f, before[f]); throw new Error('the add does not reverse byte for byte - everything put back'); } }
  step(`library +${ROWS.length}, reversal byte for byte`);
}

// 4 ─ the movement pattern on every new row, then split and the language check
execFileSync('node', ['tools/sheets/patterns-record.mjs'], { stdio: 'inherit' });
execFileSync('node', ['tools/add-patterns.mjs'], { stdio: 'inherit' });
execFileSync('node', ['tools/add-patterns.mjs', '--check'], { stdio: 'inherit' });
execFileSync('node', ['tools/split-exercises.mjs'], { stdio: 'inherit' });
execFileSync('node', ['tools/split-exercises.mjs', '--check'], { stdio: 'inherit' });
execFileSync('node', ['tools/build-lang-template.mjs', '--check'], { stdio: 'inherit' });
step('split + --check, language template --check');

// 5 ─ the loops into dev. An approved product that plays an EXISTING exercise which already has a demo is not shipped: existing
//   demos stay untouched (Asaf, 15 Dec) - it is listed as kept, for him to decide. lib.extra_demo: an approved result kept as its
//   own exercise (a row here, never in her workout) ships its own loop.
const page = gate.url || gate.page, shipped = [], kept = [];
const demoTail = fs.readFileSync('dev/index.html', 'utf8').split('var EX_DEMO={')[1].split('};')[0];
const hasDemo = (id) => new RegExp('[{,\\s]' + id + ':').test(demoTail);
for (const it of prod.items) if (approved.has(it.n)) { const id = map[it.n], loop = path.join(posts[it.n].dir, 'loop.mp4');
  if (!newIds.has(id) && hasDemo(id)) { kept.push(it.n + '->' + id); continue; }
  execFileSync('node', ['tools/sheets/ve-ship.mjs', id, loop, page, '--dev'], { stdio: 'inherit' }); shipped.push(id); }
for (const [id, x] of Object.entries(lib.extra_demo || {})) { if (!newIds.has(id)) throw new Error('extra_demo ' + id + ' has no row');
  const loop = x.loop.replace('$TEMP', process.env.TEMP);
  execFileSync('node', ['tools/sheets/ve-ship.mjs', id, loop, page, '--dev'], { stdio: 'inherit' }); shipped.push(id); }
step('dev EX_DEMO + assets/exdemo: ' + shipped.join(' ') + (kept.length ? ' · kept their existing demo: ' + kept.join(' ') : ''));

// 6 ─ the timed workout
if (structure.list) { step('a list: no timed workout - the exercises go into the library only'); execFileSync('node', ['tools/sheets/dev-check.mjs', ...shipped], { stdio: 'inherit', env: { ...process.env, DEVCHECK_ROOT: process.cwd() } }); process.exit(0); }
const WF = 'data/workouts.json', WID = 'w-' + ID, raw = fs.readFileSync(WF, 'utf8'), W = JSON.parse(raw);
const TAIL = '\n  ]\n}\n', MARK = ',\n    {\n      "id": "' + WID + '"';
if (!raw.endsWith(TAIL)) throw new Error('unexpected end of ' + WF);
if (W.workouts.some((w) => w.id === WID)) throw new Error(WID + ' already in ' + WF);
const idOf = (m) => map[m.n] || map[m.repeat_of || m.other_side_of];
const blocks = structure.blocks.map((b) => ({ rounds: 1, ex: b.map((n) => idOf(structure.moves.find((m) => m.n === n))) }));
const o = (x) => '{' + Object.entries(x).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(', ') + '}';
const txt = MARK + ',\n      "t": ' + o(lib.workout.t) + ',\n      "d": ' + o(lib.workout.d) + ',\n      "src": ' + JSON.stringify('https://youtu.be/' + ID) +
  ',\n      "timed": {\n        "work": ' + structure.work_s + ', "rest": ' + structure.rest_s + ',\n        "blocks": [\n' + blocks.map((b) => '          ' + o(b).replace(/","/g, '", "')).join(',\n') + '\n        ]\n      },\n      "ex": []\n    }';
const outW = raw.slice(0, raw.length - TAIL.length) + txt + TAIL; JSON.parse(outW);
const i = outW.indexOf(MARK); if (outW.slice(0, i) + TAIL !== raw) throw new Error('the workout does not reverse byte for byte');
fs.writeFileSync(WF, outW);
step(`${WID}: ${structure.work_s}/${structure.rest_s} s, ${blocks.map((b) => b.ex.length).join('+')} intervals`);

// 7 ─ the browser
execFileSync('node', ['tools/sheets/dev-check.mjs', ...shipped], { stdio: 'inherit', env: { ...process.env, DEVCHECK_ROOT: process.cwd() } });
step('dev-check: every new demo decodes in dev. Still by hand: the walk through the workout in he, en and ar.');
