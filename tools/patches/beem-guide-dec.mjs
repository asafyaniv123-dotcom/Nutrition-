/* beem-guide-dec: Mip's guide and voice, brought up to the app (11 Dec). A tester asked Mip how to log a
 * workout she had not recorded; he answered "I don't know that yet", because his guide still described the
 * fitness hub of November (a "workout built for you" row that has since been deleted) and never mentioned
 * "a workout I already did". The same guide still said there was no account and no sign-in. And in the same
 * chat he called her "אתה": /beem told the model "masculine" whenever the form was not 'f' - so the plural
 * form ('x') and an unset one both came out masculine.
 * Run: node tools/patches/beem-guide-dec.mjs [file] [--reverse]   (file defaults to push-server/src/worker.js)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'push-server/src/worker.js';

const PAIRS = [
  [`- Data: there is no account and no sign-in. Everything is saved on the phone; the backup in settings is how to keep a copy.`,
   `- Data: on the way in the app asks to sign in once, with Apple or Google - free, no password. That account keeps an automatic backup of what is logged, so a new phone gets it back by signing in with the same account. Everything is also saved on the phone, and the export in settings still makes a copy by hand.`],
  [`- The hub: a week strip, then אימון חדש (start a workout; join a shared workout by QR; steps; programs: "בנה לי תוכנית" generates one, "+ תוכנית" adds a gym program), אימון שנבנה לך (a workout built from what is missing this week), סטופר וטיימרים (stopwatch, EMOM, Tabata, intervals), אימונים שאהבתי (saved workout video links), מעקב משקלים (weights per exercise; personal records come from here), לוז האימונים (schedule), המספרים שלי (stats), צעדים (steps), היסטוריה. "המטרה שלי" (training goal) is at the bottom of the hub.`,
   `- The hub: a big card with today's workout from the plan (tap it to start), the week, and smaller doors: timers (stopwatch, EMOM, Tabata, intervals), stretches, tracking (weights per exercise, progress, personal records), אימונים שאהבתי (saved workout videos), התוכניות שלי (programs; "בנה לי תוכנית" builds one, "+ תוכנית" adds your own), joining a shared workout by QR, steps and history. "המטרה שלי" (training goal) is on the hub too. Not every version has every door yet; describe what the question needs and say where it usually is.
- אימון חדש opens a list of ways to start: אימון על זמן (a follow-along workout on the clock: choose minutes, how hard and the equipment; newer versions), מהתוכניות שלי (today's program workout), אימון ריק (add exercises as you go), אימון שכבר עשיתי, and מאגר האימונים (ready workouts; newer versions).
- LOGGING A WORKOUT THAT ALREADY HAPPENED, or one that was not recorded (asked as "לעדכן אימון אחורה", "אימון שלא רשמתי", "להוסיף את האימון של אתמול"): אימון חדש → אימון שכבר עשיתי. Choose the kind (walk, run, yoga…), how long and how it felt, then שמור. In the newest version it also asks מתי? - היום, אתמול or another date - and has "אימון כוח, עם תרגילים", which opens an empty workout filed under that day so the exercises, weights and reps can be entered. In an older version it is saved for today only, without exercises; if they need another day, say an update is coming.
- During a strength workout: each set has the weight (drag the ruler or type the number) and the reps, and a 1-10 "how hard was it" wheel; a rest timer follows each set. At the end a summary compares with last time, and the goals for next time can be changed there.
- A finished workout: in history, open it to see it, reopen it to add what was missed, or delete it.`],
  [`- Main button: התחל סיכום, המשך מאיפה שעצרת, or פתח שוב.`,
   `- Main button: התחל סיכום, המשך מאיפה שעצרת, or פתח שוב.
- CHANGING SOMETHING ALREADY WRITTEN, even after the day was closed: open סיום יום, tap פתח שוב, and at the top, under "מה כבר כתבת היום", tap the line to change (for example the best moment); it opens that question with the answer in it. When it is saved it comes back to the same list. Unanswered lines there say להוסיף.`],
  [`        (lang === 'Hebrew' ? ' Address the user in the ' + (form === 'f' ? 'feminine' : 'masculine') + ' singular; you yourself are masculine.' : '') +`,
   `        (lang === 'Hebrew' ? ' ' + (form === 'f' ? 'Address the user in the feminine singular, in every verb, adjective and pronoun of every sentence: "את", "תוכלי", "תגידי", "רשמת" - never "אתה" or a masculine verb.'
          : form === 'm' ? 'Address the user in the masculine singular, in every verb, adjective and pronoun of every sentence.'
          : form === 'x' ? 'The user chose to be addressed in the plural (אתם / תוכלו / תגידו); keep that in every sentence.'
          : 'The user\\'s form of address is not known: write so it does not show - no imperative and no second-person verb at all, only "אפשר ללחוץ", "צריך לבחור", "נכנסים ל..." - never a masculine default.') +
          ' You yourself are masculine.' : '') +`],
  [`      const form = (b && b.form) === 'f' ? 'f' : (b && b.form) === 'm' ? 'm' : '';
      const today = /^\\d{4}-\\d{2}-\\d{2}$/.test(String((b && b.today) || '')) ? b.today : day;

      const SYSTEM =
        'You are Mip,`,
   `      const form = (b && b.form) === 'f' ? 'f' : (b && b.form) === 'm' ? 'm' : (b && b.form) === 'x' ? 'x' : '';
      const today = /^\\d{4}-\\d{2}-\\d{2}$/.test(String((b && b.today) || '')) ? b.today : day;

      const SYSTEM =
        'You are Mip,`],
  // the chat shows the answer as plain text, so a markdown asterisk is printed as an asterisk
  [`        'They opened you from ' + screen + '. Today, by the app\\'s clock, is ' + today + '.\\n' +`,
   `        'They opened you from ' + screen + '. Today, by the app\\'s clock, is ' + today + '.\\n' +
        'Write plain text: the chat prints every character, so no markdown - no asterisks, no # headings, no bullet symbols. Name a button in quotation marks.\\n' +`],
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
