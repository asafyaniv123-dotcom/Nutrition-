/* fit-nobar: no tab bar during a workout (30 Nov; Asaf: "yes", on the walk's review page).
 * On an 844 phone "log set" sat under the bar with 19 px showing, so every set needed a scroll.
 * The workout screen has its own close button; the bar comes back when the workout screen goes,
 * the same way it already hides for an open sheet or keyboard.
 * Run: node tools/patches/fit-nobar.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const PAIRS = [
  [`body.sheet-open .tabbar{display:none}
`, `body.sheet-open .tabbar{display:none}
/* during a workout the screen is the workout: it has its own close, and "log set" no longer sits under the bar (30 Nov) */
body:has(#content .fw2) .tabbar{display:none}
`],
];
let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 200)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
