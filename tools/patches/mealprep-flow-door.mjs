/* mealprep-flow-door: Asaf on the phone, 14 Dec (IMG_6290) - "אני לא מוצא את הכפתור שמתחיל את זה".
 * The week tab is hidden since the flow, so the only doors were the plan-day invitation (one weekday) and the
 * today card (only when today has a plan). On any other day, with nothing planned, there was no way in.
 * The today card is now always there on יומי: with no plan for today it is one line, "האוכל של השבוע", with
 * להתחיל (or לערוך when a week was already planned), and it opens the flow. On the plan day the invitation
 * already says it, so the line steps aside. No new strings.
 * Run: node tools/patches/mealprep-flow-door.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const DOOR = "  if(!x||!rows){if(mpwNudgeHTML())return '';\n" +
  "    return '<div class=\"mpw-today\"><button class=\"mpw-tt go\" onclick=\"_mpwFrom=\\'today\\';switchTab(\\'week\\')\"><span class=\"mpw-th\">'+_t('האוכל של השבוע')+'</span>'+\n" +
  "      '<small>'+(o.last?_t('לערוך'):_t('להתחיל'))+'</small><i aria-hidden=\"true\">&rsaquo;</i></button></div>';}\n";

const PAIRS = [
  ["  var o=mpwLoad(),x=o.days[curDate],i,k,it,v,rows='',done,tr=mpwTracks();\n  if(!x)return '';\n" +
   "  var dd=loadDay(curDate);done={};",
   "  var o=mpwLoad(),x=o.days[curDate]||{},i,k,it,v,rows='',done,tr=mpwTracks();\n" +
   "  var dd=loadDay(curDate);done={};"],
  ["  if(!rows)return '';\n  var open=false,n=(rows.match(", DOOR + "  var open=false,n=(rows.match("],
  ["html body.mod-nutrition .mpw-tt[aria-expanded=\"true\"] i{transform:rotate(-90deg)}\n",
   "html body.mod-nutrition .mpw-tt[aria-expanded=\"true\"] i{transform:rotate(-90deg)}\n" +
   "html body.mod-nutrition .mpw-tt.go i{transform:none}\nhtml body.mod-nutrition .mpw-tt.go small{color:#7d5a14;font-weight:800}\n"],
];

let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of PAIRS) {
  const from = rev ? b : a, to = rev ? a : b;
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count', n, JSON.stringify(from.slice(0, 90))); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log(rev ? 'reversed' : 'applied', PAIRS.length);
