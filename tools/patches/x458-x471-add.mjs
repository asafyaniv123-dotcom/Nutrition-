// node tools/patches/x458-x471-add.mjs <built-exercises.json> <exercises.json> [--undo] - adds x458-x471 (x458-x471-src.mjs, workout
//   vJCex3OdKtE), copied from x446-x455-add.mjs: the fourteen rows exactly as build-exercises.mjs makes them, plus their steps and
//   mistakes in the nine languages the build cannot carry (x458-x471-sl.json, written from the English). The library is NOT
//   rebuilt (see x344-add.mjs for why). --undo removes the fourteen, which must give back the file byte for byte.
import fs from 'node:fs';
const [BUILT, F] = process.argv.slice(2), undo = process.argv.includes('--undo');
const IDS = Array.from({ length: 14 }, (_, i) => 'x' + (458 + i));
const J = JSON.parse(fs.readFileSync(F, 'utf8'));
if (undo) { J.exercises = J.exercises.filter((e) => !IDS.includes(e.id)); J.equipment = J.equipment.filter((q) => q !== 'BOSU'); fs.writeFileSync(F, JSON.stringify(J)); console.log('removed'); process.exit(0); }
if (J.exercises.some((e) => IDS.includes(e.id))) throw new Error('already there');
const built = JSON.parse(fs.readFileSync(BUILT, 'utf8')).exercises;
const L = JSON.parse(fs.readFileSync(new URL('./x458-x471-sl.json', import.meta.url), 'utf8'));
const LANGS = ['de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
J.equipment.push('BOSU');   // the new tag (bosu-tag.mjs), last, as the build orders it - the picker's filter row and the language template read this list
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
