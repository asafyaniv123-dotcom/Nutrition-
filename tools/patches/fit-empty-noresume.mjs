/* fit-empty-noresume: an empty workout no longer takes over the fitness area (11 Dec; Asaf, IMG_6198:
 * "tapping fitness sends me straight to this page instead of the fitness home"). Entering fitness restores an
 * open workout and opens it, so that reopening the app mid-workout lands in the workout. But a workout with
 * no exercise yet - an "empty workout", or the strength door of "a workout I already did", left without
 * adding anything - was restored too, and from then on every entry showed "add the first exercise". The
 * hub's resume card already hid such a workout, so there was no way back but "cancel". Nothing is lost by
 * dropping it: it holds no set. A workout with exercises resumes exactly as before.
 * Run: node tools/patches/fit-empty-noresume.mjs [file] [--reverse]   (file defaults to dev/index.html)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const PAIRS = [
  [`    if(!_fitWorkout&&fitwRestore())_fitView='workout';
    document.querySelector('.app').style.display='block';`,
   `    if(!_fitWorkout&&fitwRestore())_fitView='workout';
    /* an empty workout holds nothing to come back to, so it does not take the area over (11 Dec) */
    if(_fitWorkout&&!(_fitWorkout.exercises||[]).length)fitwClear();
    document.querySelector('.app').style.display='block';`],
];
let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 300)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
