// node tools/patches/x380-x389-add.mjs <built-exercises.json> <exercises.json> [--undo] - adds x380-x388 (x380-x389-src.mjs; x389 left out, the video does not show it), copied from x379-add.mjs. Its original header:
//   adds x358-x378, the 21 single-movement
//   exercises of the follow-along video Asaf sent on 12 Dec (x358-x378-src.mjs), exactly as build-exercises.mjs makes them, plus their
//   steps and mistakes in the nine languages the build cannot carry (x358-x378-sl-{1,2,3}.json, written from the English). The library
//   is NOT rebuilt (see x344-add.mjs for why). --undo removes the 21, which must give back the file byte for byte.
import fs from 'node:fs';
const [BUILT, F] = process.argv.slice(2), undo = process.argv.includes('--undo');
const IDS = ['x380', 'x381', 'x382', 'x383', 'x384', 'x385', 'x386', 'x387', 'x388'];
const J = JSON.parse(fs.readFileSync(F, 'utf8'));
if (undo) { J.exercises = J.exercises.filter((e) => !IDS.includes(e.id)); fs.writeFileSync(F, JSON.stringify(J)); console.log('removed'); process.exit(0); }
if (J.exercises.some((e) => IDS.includes(e.id))) throw new Error('already there');
const built = JSON.parse(fs.readFileSync(BUILT, 'utf8')).exercises;
const L = JSON.parse(fs.readFileSync(new URL('./x380-x389-sl.json', import.meta.url), 'utf8'));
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
