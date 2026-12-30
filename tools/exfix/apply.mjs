// node tools/exfix/apply.mjs [--check] - what to do INSTEAD of each common mistake (30 Dec).
//   Every exercise in data/exercises.json lists its common mistakes in k. The workout talk ("did I do the exercises right?")
//   shows, under each one, what to do instead. 1,268 different mistakes come down to about 290 instructions, so an instruction is
//   written once, in every language, in fixes.txt (code|he|en|...), and map.json says which mistake it answers:
//     by     { the Hebrew mistake: code }          only   { exercise id: { the Hebrew mistake: code } } where one sentence
//                                                         needs another answer in that exercise
//   This writes e.kf (codes, one per mistake, '' where none fits) and the top-level table fix {code:{lang:text}}, and then
//   tools/split-exercises.mjs carries them to the app. A mistake with no answer yet is named and fails: add it to map.json.
import fs from 'node:fs';
const at = (f) => new URL(f, import.meta.url), SRC = at('../../data/exercises.json'), check = process.argv.includes('--check');
const was = fs.readFileSync(SRC, 'utf8'), J = JSON.parse(was), M = JSON.parse(fs.readFileSync(at('map.json'), 'utf8'));
const [head, ...rows] = fs.readFileSync(at('fixes.txt'), 'utf8').trim().split('\n').map((l) => l.split('|')), langs = head.slice(1), fix = {}, bad = [];
for (const r of rows) {
  if (r.length !== head.length || r.some((x) => !x.trim())) bad.push('fixes.txt: ' + r[0] + ' is missing a language');
  if (fix[r[0]]) bad.push('fixes.txt: ' + r[0] + ' twice');
  fix[r[0]] = Object.fromEntries(langs.map((l, i) => [l, r[i + 1]]));
}
const used = new Set();
for (const e of J.exercises) {
  if (!e.k) continue;
  e.kf = e.k.map((k) => {
    const c = (M.only[e.id] || {})[k] || M.by[k];
    if (!c || !fix[c]) bad.push(`${e.id} ${e.n}: no answer for "${k}"`); else used.add(c);
    return c || '';
  });
  for (const [l, s] of Object.entries(e.sl || {})) if (s.k && s.k.length !== e.k.length) bad.push(`${e.id} ${l}: ${s.k.length} mistakes, Hebrew has ${e.k.length}`);
}
for (const c in fix) if (!used.has(c)) bad.push('fixes.txt: nobody uses ' + c);
J.fix = fix;
if (bad.length) { console.log(bad.slice(0, 40).join('\n') + (bad.length > 40 ? `\n... ${bad.length} in all` : '')); process.exit(1); }
const pretty = was.startsWith('{\n'), now = JSON.stringify(J, null, pretty ? +(/^\{\n( +)/.exec(was)[1].length) : 0) + (was.endsWith('\n') ? '\n' : '');
if (check) { if (now !== was) { console.log('data/exercises.json does not carry the current answers - run node tools/exfix/apply.mjs'); process.exit(1); } console.log('every mistake has its answer'); }
else { fs.writeFileSync(SRC, now); console.log(`${used.size} answers, ${J.exercises.filter((e) => e.kf).length} exercises`); }
