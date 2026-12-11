/* beem-hebrew2: the second pass on Mip's Hebrew (11 Dec). After the register rules and the proofreader the
 * battery's detector read 55 of 56 clean, and reading the answers did not: "לגעי", "לגעתי", "מדברים
 * לעברון", "בחוג", "בהאב", "בואו נפתחו", an infinitive and an imperative in one sentence, Mip saying
 * "פספסתי, יש לי יום חסד" because the question said it, and the streak placed "under the gear". Part of it
 * was the guide again: "dial", "ring" and "hub" are English, so the model coined its own Hebrew. So:
 *  - the guide gives the app's own words: החוגה (the dial), מסך הכושר (the hub), and where the streak is;
 *  - the register rules forbid echoing her first person, mixing forms, and the words seen coined;
 *  - the proofreader is shown what a fix looks like, for her form, because a small model copies an example
 *    better than it obeys an adjective.
 * Run: node tools/patches/beem-hebrew2.mjs [file] [--reverse]   (file defaults to push-server/src/worker.js)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'push-server/src/worker.js';

const PAIRS = [
  [`- The dial: the areas sit on a ring.`, `- The dial ("החוגה" - never "טבעת", "חוג" or "גלגל"): the areas sit on a ring.`],
  [`- Streak: shown under the dial; tap it for the last 14 days and the rules.`,
   `- Streak ("הרצף"): shown under the dial (מתחת לחוגה, not under the gear); tap it for the last 14 days and the rules.`],
  [`- The hub: a big card with today's workout`, `- The hub (call it "מסך הכושר", never "האב" or "התא"): a big card with today's workout`],
  [`    '- A tap is "ללחוץ" or "לגעת". Never "לטאפ", "לטוק", "תפי", "להקליק", "לנסוע ל".\\n' +`,
   `    '- A tap is "ללחוץ" (imperative "לחצי" / "לחץ" / "לחצו"). Prefer it to "לגעת", whose forms go wrong. Never "לטאפ", "לטוק", "תפי", "להקליק", "לגעי", "לגעתי", "לנסוע ל".\\n' +
    '- One form through the whole answer: if you address the person, every instruction is in their form; never an infinitive in one clause and an imperative in the next.\\n' +
    '- Never echo the person\\'s own first person: their "פספסתי" or "רשמתי" becomes yours to them ("פספסת", "רשמת") or impersonal - you are not the one who missed a day.\\n' +
    '- Only words you are sure exist. Not "עברון", "האב", "חוג", "טבעת" (the dial is "החוגה"), "יום חסות" (it is "יום חסד").\\n' +`],
  [`    'Everything inside quotation marks is a label in the app: copy it exactly, even if its form differs. Keep the meaning, the order and the length. Add nothing and explain nothing. If nothing needs fixing, return the answer unchanged. Output only the answer.';`,
   `    '5. One form through the whole answer: no infinitive in one clause and an imperative in the next.\\n' +
    '6. Mip never speaks of himself as the one who missed, wrote or finished: a first-person "פספסתי", "רשמתי", "סיימתי", "יש לי" about the person becomes second person in their form (or impersonal when the form is unknown).\\n' +
    'Words seen wrong before, and their fix: "לגעי"/"לגעתי"/"געי" -> "לחצי"; "עברון" -> "המיקרופון"; "חוג"/"טבעת" (the dial) -> "החוגה"; "האב"/"התא" (fitness) -> "מסך הכושר"; "יום חסות" -> "יום חסד"; "וללוחצים" -> "ולוחצים"; "בואו נפתחו" -> "פתחו".\\n' +
    'Example, for ' + (form === 'f' ? 'a woman' : form === 'm' ? 'a man' : form === 'x' ? 'the plural' : 'an unknown form') + ':\\n' +
    'Before: ' + ({ f: '"אתה יכולה לגעי ב\\'שמור\\', ואז לחץ על החץ. אם פספסתי יום, יש לי יום חסד."', m: '"את יכול לגעת ב\\'שמור\\', ואז לחצי על החץ. אם פספסתי יום, יש לי יום חסד."', x: '"אתה יכול לגעת ב\\'שמור\\', ואז לחץ על החץ. אם פספסתי יום, יש לי יום חסד."', '': '"אתה יכול לגעת ב\\'שמור\\', ואז לחצי על החץ. אם פספסתי יום, יש לי יום חסד."' })[form || ''] + '\\n' +
    'After: ' + ({ f: '"את יכולה ללחוץ על \\'שמור\\', ואז על החץ. אם פספסת יום, יש לך יום חסד."', m: '"אתה יכול ללחוץ על \\'שמור\\', ואז על החץ. אם פספסת יום, יש לך יום חסד."', x: '"אתם יכולים ללחוץ על \\'שמור\\', ואז על החץ. אם פספסתם יום, יש לכם יום חסד."', '': '"אפשר ללחוץ על \\'שמור\\', ואז על החץ. יום אחד שפוספס לא שובר את הרצף: יום חסד שומר עליו."' })[form || ''] + '\\n' +
    'Everything inside quotation marks is a label in the app: copy it exactly, even if its form differs. Keep the meaning, the order and the length. Add nothing and explain nothing. If nothing needs fixing, return the answer unchanged. Output only the answer.';`],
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
