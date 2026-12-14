// node tools/patches/x401-x433-add.mjs <built-exercises.json> <exercises.json> [--undo] - adds x401-x433 (x401-x433-src.mjs, workout 3guGRzS1oLA), copied from x390-x400-add.mjs, which was copied from x380-x389-add.mjs, whose header was copied from x379-add.mjs:
//   adds x358-x378, the 21 single-movement
//   exercises of the follow-along video Asaf sent on 12 Dec (x358-x378-src.mjs), exactly as build-exercises.mjs makes them, plus their
//   steps and mistakes in the nine languages the build cannot carry (x358-x378-sl-{1,2,3}.json, written from the English). The library
//   is NOT rebuilt (see x344-add.mjs for why). --undo removes the 21, which must give back the file byte for byte.
import fs from 'node:fs';
const [BUILT, F] = process.argv.slice(2), undo = process.argv.includes('--undo');
const IDS = Array.from({ length: 33 }, (_, i) => 'x' + (401 + i));
const J = JSON.parse(fs.readFileSync(F, 'utf8'));
if (undo) { J.exercises = J.exercises.filter((e) => !IDS.includes(e.id)); fs.writeFileSync(F, JSON.stringify(J)); console.log('removed'); process.exit(0); }
if (J.exercises.some((e) => IDS.includes(e.id))) throw new Error('already there');
const built = JSON.parse(fs.readFileSync(BUILT, 'utf8')).exercises;
const L = Object.assign({}, ...['a', 'b', 'c'].map((p) => JSON.parse(fs.readFileSync(new URL('./x401-x433-sl-' + p + '.json', import.meta.url), 'utf8'))));
const LANGS = ['de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
for (const id of IDS) {
  const e = built.find((x) => x.id === id);
  if (!e) throw new Error(id + ' not in the build');
  const en = e.sl.en;
  for (const l of LANGS) {
    const v = L[id] && L[id][l];
    if (!v) throw new Error(id + ' ' + l + ' missing');
    if (v.s.length !== en.s.length || v.k.length !== en.k.length) throw new Error(id + ' ' + l + ': line count differs from English');
    if ([...v.s, ...v.k].some((x) => typeof x !== 'string' || !x.trim() || /[֐-׿]/.test(x))) throw new Error(id + ' ' + l + ': empty or Hebrew');
    e.sl[l] = { s: v.s, k: v.k };
  }
  if (Object.keys(e.sl).length !== 10) throw new Error(id + ': ' + Object.keys(e.sl).length + ' step languages');
  J.exercises.push(e);
}
fs.writeFileSync(F, JSON.stringify(J));
console.log('added', IDS.join(' '));
