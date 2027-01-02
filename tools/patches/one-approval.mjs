/* one-approval: the privacy screen has one answer, "I agree"; no going on without the AI (Asaf, 2 Jan: "most people would want to go on without").
 * Turning it off stays in settings, and the screen says so. Goes on top of ai-door.mjs. Keys: tools/add-keys-ai-door.mjs. Test: tools/test-ai-door.mjs
 * Run: node tools/patches/one-approval.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const PAIRS = [
  ["'אפשר לכבות את השליחה ל־AI בכל רגע בהגדרות, וכל השאר ממשיך לעבוד. מחיקת האפליקציה מוחקת את מה ששמור בטלפון, ואת הגיבוי מוחקים לפני כן בהגדרות.'", "'אפשר לכבות את השליחה ל־AI בכל רגע בהגדרות. חלק מהדברים, כמו רישום אוכל, לא יעבדו בלי AI. מחיקת האפליקציה מוחקת את מה ששמור בטלפון, ואת הגיבוי מוחקים לפני כן בהגדרות.'"],
  ["'+_t('האישור כולל את מדיניות הפרטיות ואת השליחה ל־AI.')+'</div>'+", "<span>'+_t('האישור כולל את השליחה ל־AI.')+'</span><span>'+_t('אפשר לכבות אותה בכל רגע, בהגדרות שבתפריט הבית.')+'</span></div>'+"],
  [`+_t('קראתי ומקובל עליי')+'</button>'+
    '<button class="dr-later" onclick="aicDoor(0)">'+_t('לאשר בלי לשלוח ל־AI')+'</button>';`, `+_t('קראתי ומקובל עליי')+'</button>';`],
  ['onclick="aicDoor(1)"', 'onclick="aicDoor()"'],
  ['function aicDoor(yes){', 'function aicDoor(){'],
  ['  aicSet(!!yes);\n  if(_dr.gate===2)', '  aicSet(true);\n  if(_dr.gate===2)'],
  ['.prv-k{flex:none;font-size:13px;font-weight:600;line-height:1.45;color:var(--nu-muted);', '.prv-k span{display:block;text-wrap:balance}.prv-k{flex:none;font-size:15px;font-weight:600;line-height:1.4;color:var(--nu-ink);'],
  ['After a no there is no window: something', 'After it was switched off there is no window: something'],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of PAIRS) {
  if (a === b) continue;
  const [x, y] = rev ? [b, a] : [a, b], n = s.split(x).length - 1;
  if (n !== 1) { console.error('expected once, found ' + n + ': ' + x.slice(0, 70)); process.exit(1); }
  s = s.replace(x, () => y);
}
fs.writeFileSync(file, s); console.log(rev ? 'reversed' : 'applied');
