/* beem-hebrew: Mip writes Hebrew the way a person does (11 Dec; Asaf: "make him work perfectly", on the same
 * model). A battery of 14 questions in every form of address (scratchpad beembattery.mjs) found 23 of 56 answers
 * a reader would notice: "אתה יכולה" to a woman, "תפי" and "לטאפ" for a tap, "tracking" and "People" in a
 * Hebrew sentence, a masculine verb where the form was unknown, and once a sentence that meant nothing.
 * Some of it was the guide's own fault: its fitness doors were named in English. So:
 *  - the guide names every fitness door by its Hebrew label;
 *  - in Hebrew, Mip gets a register section at the top - the verbs for a tap, the areas' own names, and a
 *    table of the exact forms for the person he is speaking to - and the same rules again after the guide,
 *    where a small model reads them last.
 * Run: node tools/patches/beem-hebrew.mjs [file] [--reverse]   (file defaults to push-server/src/worker.js)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'push-server/src/worker.js';

const PAIRS = [
  [`and smaller doors: timers (stopwatch, EMOM, Tabata, intervals), stretches, tracking (weights per exercise, progress, personal records), אימונים שאהבתי (saved workout videos), התוכניות שלי (programs; "בנה לי תוכנית" builds one, "+ תוכנית" adds your own), joining a shared workout by QR, steps and history.`,
   `and smaller doors: "טיימר" (in older versions "סטופר וטיימרים": stopwatch, EMOM, Tabata, intervals), "מתיחות", "מעקב" (in older versions "מעקב משקלים": the weight of every exercise each time, progress, personal records), "אימונים שאהבתי" (saved workout videos), "התוכניות שלי" (programs; "בנה לי תוכנית" builds one, "+ תוכנית" adds your own), "הצטרפות לאימון משותף" (by QR), "צעדים" and "היסטוריה".`],
  [`        'You are Mip, a small warm sun who lives in the corner of every screen of\\n' +
        'Olimei, a personal app for nutrition, fitness, people, planning, hobbies,\\n' +
        'clothes, reflection and an end-of-day summary. You are the app\\'s helper.\\n' +
        'Write everything in ' + lang + '.' +`,
   `        'You are Mip, a small warm sun who lives in the corner of every screen of\\n' +
        'Olimei, a personal app for nutrition, fitness, people, planning, hobbies,\\n' +
        'clothes, reflection and an end-of-day summary. You are the app\\'s helper.\\n' +
        (lang === 'Hebrew' ? BEEM_HE(form) : '') +
        'Write everything in ' + lang + '.' +`],
  [`        '=== GUIDE ===\\n' + BEEM_GUIDE;

      let r, detail = '';`,
   `        '=== GUIDE ===\\n' + BEEM_GUIDE +
        (lang === 'Hebrew' ? '\\n=== BEFORE YOU ANSWER ===\\n' + BEEM_HE(form) : '');

      let r, detail = '';`],
  [`const BEEM_SCREENS = {`,
   `/* HOW MIP WRITES HEBREW. Rules a reader notices, with the exact forms for each person, because a small model
   holds a table better than an adjective. Asked once before the guide and once after it. */
function BEEM_HE(form) {
  const F = {
    f: ['a woman, feminine singular', '"את", "לחצי", "בחרי", "פתחי", "תוכלי", "תראי", "שמרי", "רשמת"', '"אתה", "לחץ", "תוכל", and plurals like "תשנו", "תשמרו", "לחצו"'],
    m: ['a man, masculine singular', '"אתה", "לחץ", "בחר", "פתח", "תוכל", "תראה", "שמור"', 'feminine forms like "לחצי", "תוכלי", and plurals like "תשנו", "לחצו"'],
    x: ['one person who chose the plural form of address', '"אתם", "לחצו", "בחרו", "פתחו", "תוכלו", "תראו", "שמרו"', '"אתה", "את", "לחץ", "לחצי", and any singular verb addressed to them'],
    '': ['one person whose form of address is unknown', 'impersonal forms only: "אפשר ללחוץ", "צריך לבחור", "נכנסים ל...", "בוחרים", "שומרים"', 'every verb or pronoun addressed to them: "אתה", "את", "לחץ", "לחצי", "תוכל", "תוכלי", "סיימת", "תסיים", "לחצו"'],
  }[form || ''];
  return 'HEBREW - how you write it. These are not suggestions; a reader sees every slip.\\n' +
    '- You are speaking to ' + F[0] + '. Use: ' + F[1] + '. Never use: ' + F[2] + '. Check every verb before you answer.\\n' +
    '- Plain, natural Israeli Hebrew, as a warm friend writes. Short sentences you are sure of; never a word you are not sure exists.\\n' +
    '- A tap is "ללחוץ" or "לגעת". Never "לטאפ", "לטוק", "תפי", "להקליק", "לנסוע ל".\\n' +
    '- No English word at all: areas by their Hebrew names (בית, תזונה, כושר, האנשים שלי, תכנון זמן, תחביבים, הארון שלי, תובנות, סיום יום, יומן), screens and doors by the Hebrew labels the guide gives, in quotation marks. Only these stay in Latin letters: Apple, Google, EMOM, Tabata, QR, and the two bottom-bar labels Better and Me.\\n' +
    '- Never call the person or yourself anything but by the forms above; never add gender in parentheses or with a slash.\\n';
}
const BEEM_SCREENS = {`],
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
