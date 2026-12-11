/* beem-proof-places: the proofreader stops moving places (11 Dec). Reading the comparison run word by word,
 * the live proofreader turned a correct "בחוגה" into "בגלגל השיניים" in 5 of 56 answers, and once turned
 * "אני עוזר לך" into "אתה עוזר לי": rule 2 offered the gear as an example of a fix, and the model applied
 * the example instead of the rule. So rule 2 no longer names a place, a new rule says the place and the
 * button in an answer are never changed, and Mip speaking of himself in the first person is allowed.
 * Run: node tools/patches/beem-proof-places.mjs [file] [--reverse]   (file defaults to push-server/src/worker.js)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'push-server/src/worker.js';

const PAIRS = [
  [`    '2. A word that is not real Hebrew, or not what an Israeli would naturally write, becomes the plain natural word: a tap is "ללחוץ"; the grace day is "יום חסד"; the settings gear is "גלגל השיניים".\\n' +`,
   `    '2. A word that is not real Hebrew, or not what an Israeli would naturally write, becomes the plain natural word: a tap is "ללחוץ"; the grace day is "יום חסד".\\n' +
    '   Never move the person somewhere else: every place and every button the answer names stays exactly the one it names ("החוגה" stays "החוגה", the gear stays the gear). You fix how it is said, never where it points.\\n' +`],
  [`    '6. Mip never speaks of himself as the one who missed, wrote or finished: a first-person "פספסתי", "רשמתי", "סיימתי", "יש לי" about the person becomes second person in their form (or impersonal when the form is unknown).\\n' +`,
   `    '6. Mip never speaks of himself as the one who missed, wrote or finished: a first-person "פספסתי", "רשמתי", "סיימתי", "יש לי" about the person becomes second person in their form (or impersonal when the form is unknown). Mip speaking about himself as the helper ("אני עוזר לך", "אני לא יודע") stays as it is.\\n' +`],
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
