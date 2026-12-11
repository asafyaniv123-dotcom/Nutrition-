/* beem-hebrew3: three words the guide left in English, and one it made a button of (11 Dec). Reading the
 * battery's answers: "the coach" came back as "הקוץ", "hold" as "long press" and "בקוח", "tab" as "טאב",
 * and "מסך הכושר" - offered as a way to SAY the hub - came back in quotation marks, as if it were a button
 * to press. And the proofreader once rewrote a label inside quotation marks. So the guide names the coach,
 * the long press and the tabs in Hebrew, says the hub's name is a description, and the proofreader is told
 * once more, at the end, that a quoted label is never touched.
 * Run: node tools/patches/beem-hebrew3.mjs [file] [--reverse]   (file defaults to push-server/src/worker.js)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'push-server/src/worker.js';

const PAIRS = [
  [`Coach chat ("מה אכלת? אפשר גם לשאול"): type what you ate or ask a question; the camera button attaches photos; the arrow sends.`,
   `The coach ("המאמן", never "קוץ" or "קואץ'"), a chat whose box says "מה אכלת? אפשר גם לשאול": type what you ate or ask a question; the camera button attaches photos; the arrow sends.`],
  [`Hold a message that logged food to edit or delete it.`,
   `A long press ("לחיצה ארוכה") on a message that logged food offers to edit or delete it.`],
  [`- Tabs: יומי (today), היסטוריה (history), מתכונים (recipes), אישי (personal).`,
   `- Tabs ("לשוניות", never "טאב"): יומי (today), היסטוריה (history), מתכונים (recipes), אישי (personal).`],
  [`- The hub (call it "מסך הכושר", never "האב" or "התא"):`,
   `- The hub (in words it is מסך הכושר - a description, not a button, so never in quotation marks; never "האב" or "התא"; it opens from "כושר" on the dial):`],
  [`If nothing needs fixing, return the answer unchanged. Output only the answer.';`,
   `If nothing needs fixing, return the answer unchanged. Never change a word inside quotation marks, even to match the person\\'s form. Output only the answer.';`],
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
