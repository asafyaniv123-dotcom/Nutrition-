// node review/plan-gcal/build.mjs - the review page for "her calendar inside the planner" (Asaf, 18 Dec): three moving phone
//   mockups on the planner's real look (day view, porcelain ground), invented events only. Writes review/plan-gcal/index.html.
import fs from 'fs';
import { reviewKit } from '../../tools/sheets/review-kit.mjs';
const kit = reviewKit('plan-gcal', 'plan-gcal', { words: true, init: { A: { no: true, pending: true }, B: { no: true, pending: true }, C: { no: true, pending: true } }, sum: 'נבחרו <b id="rk-y">0</b><b id="rk-cr" hidden>0</b>' });

const H0 = 7, H1 = 19, RH = 44;                       // hours shown, row height
const top = (h) => ((h - H0) * RH).toFixed(1);
const ht = (a, b) => ((b - a) * RH - 4).toFixed(1);
const hh = (h) => String(h).padStart(2, '0') + ':00';

function head() {
  return `<div class="ph-top"><span class="home">⌂ בית</span></div><div class="ph-ttl">תכנון זמן</div>
  <div class="ph-tools"><span class="seg"><b>יום</b><i>חודש</i></span><span class="rb">✦</span><span class="rb">⇧</span></div>
  <div class="strip">${['א׳ 13','ב׳ 14','ג׳ 15','ד׳ 16','ה׳ 17','ו׳ 18','ש׳ 19'].map((d) => { const [a, n] = d.split(' ');
    return `<span class="${n === '18' ? 'on' : ''}"><small>${a}</small><b>${n}</b></span>`; }).join('')}</div>`;
}
function grid(blocks) {
  let g = '';
  for (let h = H0; h < H1; h++) g += `<div class="row"><span class="hr">${hh(h)}</span></div>`;
  return `<div class="grid">${g}<div class="lane">${blocks}</div><div class="now" style="top:${top(10.33)}px"></div></div>`;
}
const blk = (cls, a, b, inner, d, extra = '') => `<div class="b ${cls}" style="top:${top(a)}px;height:${ht(a, b)}px;--d:${d}s${extra}">${inner}</div>`;
const CAL = '<svg class="ci" viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M9 3v4M15 3v4"/></svg>';
const L = (t) => `<bdi dir="ltr">${t}</bdi>`;
const g = (t, w) => `<span class="w">${w}</span><span class="t">${L(t)} · ${CAL}מהיומן שלך</span>`;
const o = (t, w) => `<span class="w">${w}</span><span class="t">${L(t)}</span>`;

/* A: her calendar inside the day - pressed into the porcelain; ours raised in colour; the planner's ideas light up in the gaps */
const A = head() + grid(
  blk('g', 9, 10, g('09:00–10:00', 'פגישת צוות'), 0.2) +
  blk('g', 12.5, 13.5, g('12:30–13:30', 'צהריים עם נועה'), 0.45) +
  blk('g', 16.5, 17.25, g('16:30', 'רופא שיניים'), 0.7) +
  blk('o c1', 7.25, 8, o('07:15', 'ריצה קלה'), 1.4) +
  blk('o c2', 10.5, 12.25, o('10:30–12:15', 'עבודה עמוקה'), 1.65) +
  blk('s', 14, 14.75, `<span class="w">הליכה קצרה</span><span class="t"><bdi dir="ltr">14:00</bdi> · המתכנן מציע</span><span class="add"><i class="a1">+ ליומן שלי</i><i class="a2">✓ ביומן שלך</i></span>`, 3.0) +
  blk('s', 17.75, 18.6, `<span class="w">שיחה עם אמא</span><span class="t"><bdi dir="ltr">17:45</bdi> · המתכנן מציע</span><span class="add"><i class="a1">+ ליומן שלי</i><i class="a2">✓ ביומן שלך</i></span>`, 3.35)
);

/* B: a folded strip above the day - the grid holds only what she planned here */
const B = head() + `<div class="gstrip"><div class="gs-h">${CAL}<b>ביומן שלך היום</b><span>3</span><em>⌄</em></div>
  <div class="gs-l"><div><b>09:00</b> פגישת צוות</div><div><b>12:30</b> צהריים עם נועה</div><div><b>16:30</b> רופא שיניים</div></div></div>` + grid(
  blk('o c1', 7.25, 8, o('07:15', 'ריצה קלה'), 0.4) +
  blk('o c2', 10.5, 12.25, o('10:30–12:15', 'עבודה עמוקה'), 0.65) +
  blk('o c3', 14, 14.75, o('14:00', 'הליכה קצרה'), 0.9)
);

/* C: the one-time connection, as a sheet over the planner */
const C = head() + grid(blk('o c1', 7.25, 8, o('07:15', 'ריצה קלה'), 0) + blk('o c2', 10.5, 12.25, o('10:30–12:15', 'עבודה עמוקה'), 0)) +
  `<div class="dim"></div><div class="sheet"><div class="grab"></div><div class="sh-ic">${CAL}</div>
  <div class="sh-t">לחבר את היומן שלך?</div>
  <div class="sh-s">מה שכבר קבוע אצלך יופיע כאן, והמתכנן יציע רק בזמן הפנוי. מה שמאשרים כאן נכנס ליומן שלך.</div>
  <div class="sh-b k1">יומן Google</div><div class="sh-b k2">היומן של האייפון</div><div class="sh-n k3">לא עכשיו</div>
  <div class="sh-p k4">האירועים נקראים בטלפון שלך בלבד. אנחנו לא שומרים אותם.</div></div>`;

const phone = (cls, inner) => `<div class="ph ${cls}"><div class="scr">${inner}</div></div>`;

const css = `
@import url('https://fonts.googleapis.com/css2?family=Assistant:wght@400;600;700;800&display=swap');
body{margin:0;padding:18px 14px 120px;background:#f3f1ec;color:#2f2b26;font:16px/1.55 Assistant,system-ui,sans-serif}
h1{font-size:23px;margin:0 0 4px}h2{font-size:19px;margin:34px 0 4px}.lead{color:#5a544c}.q{background:#fff;border-radius:14px;padding:10px 12px;margin:8px 0 12px;color:#5a544c;font-size:15px}
.q b{color:#2f2b26}.rec{background:#2f2b26;color:#fff;border-radius:14px;padding:12px 14px;margin:14px 0}
.ph{width:330px;height:640px;margin:10px auto;border-radius:44px;padding:10px;background:#d9d6d0;box-shadow:0 18px 40px rgba(60,45,30,.18)}
.scr{position:relative;width:100%;height:100%;border-radius:36px;overflow:hidden;background:#e9e7e3;direction:rtl;padding:14px 14px 0;box-sizing:border-box}
.ph-top{display:flex}.home{font:700 11px Assistant;color:#6b645b;padding:4px 10px;border-radius:14px;background:#e9e7e3;box-shadow:3px 3px 7px #cfccc6,-3px -3px 7px #fff}
.ph-ttl{font:800 26px/1.2 Assistant;color:#3f3a33;margin:6px 0 8px}
.ph-tools{display:flex;gap:8px;align-items:center}.seg{flex:1;display:flex;border-radius:22px;padding:3px;box-shadow:inset 2px 2px 5px #d2cfc9,inset -2px -2px 5px #fff}
.seg b,.seg i{flex:1;text-align:center;font:800 13px/30px Assistant;font-style:normal;color:#6b645b}.seg b{border-radius:18px;background:#e9e7e3;box-shadow:2px 2px 5px #d2cfc9,-2px -2px 5px #fff;color:#3f3a33}
.rb{width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:#c98a1a;box-shadow:3px 3px 7px #d2cfc9,-3px -3px 7px #fff;font-size:14px}
.strip{display:flex;justify-content:space-between;margin:10px 0 8px}.strip span{display:flex;flex-direction:column;align-items:center;width:36px;padding:3px 0;border-radius:10px;color:#4a443c}
.strip small{font:700 10px Assistant;color:#8a8278}.strip b{font:800 15px Assistant}.strip .on{box-shadow:inset 2px 2px 5px #d2cfc9,inset -2px -2px 5px #fff}
.grid{position:relative;border-radius:18px;box-shadow:3px 3px 9px #d2cfc9,-3px -3px 9px #fff;overflow:hidden}
.row{height:${RH}px;border-top:1px solid #dcd9d4;position:relative}.row:first-child{border-top:0}
.hr{position:absolute;right:0;top:3px;width:44px;text-align:center;font:700 10px Assistant;color:#7a7268;border-left:1px solid #dcd9d4;height:${RH}px}
.lane{position:absolute;inset:0 46px 0 6px}
.now{position:absolute;left:0;right:0;height:1px;background:#e3a33a;box-shadow:0 0 6px rgba(227,163,58,.6)}
.b{position:absolute;left:0;right:0;margin-top:2px;border-radius:9px;padding:4px 9px;box-sizing:border-box;overflow:hidden;display:flex;flex-direction:column;justify-content:center;
  opacity:0;transform:translateY(10px) scale(.92);animation:rise 9s var(--d) infinite both}
.b .w{font:800 12px/1.25 Assistant}.b .t{font:600 10px/1.3 Assistant;opacity:.72;display:flex;align-items:center;gap:3px}
.b.g{background:#e2dfd9;color:#5e574e;box-shadow:inset 2px 2px 5px #cbc7c0,inset -2px -2px 5px #f7f5f2}
.ci{width:11px;height:11px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round}
.b.o.c1{background:#dcebd9;color:#2f5a33}.b.o.c2{background:#e6dff2;color:#4b3d72}.b.o.c3{background:#f3e6cf;color:#6b4a12}
.b.s{background:#f1efeb;color:#5b4416;box-shadow:3px 3px 8px #d2cfc9,-3px -3px 8px #fff,inset 0 0 14px rgba(238,176,70,.35)}
.b.s .add{position:absolute;left:6px;top:50%;transform:translateY(-50%);font:800 10px Assistant;padding:4px 8px;border-radius:12px;background:#e9e7e3;box-shadow:2px 2px 5px #d2cfc9,-2px -2px 5px #fff;color:#8a5a0e}
.b.s .add{display:grid}.b.s .add i{font-style:normal;grid-area:1/1}.b.s .a2{opacity:0;color:#2f6a3a}
.A .b.s .a1{animation:a1 9s infinite}.A .b.s .a2{animation:a2 9s infinite}
@keyframes a1{0%,60%{opacity:1}64%,100%{opacity:0}}
@keyframes a2{0%,60%{opacity:0}64%,100%{opacity:1}}
@keyframes rise{0%{opacity:0;transform:translateY(10px) scale(.92)}8%,88%{opacity:1;transform:none}95%,100%{opacity:0;transform:translateY(-4px)}}
.gstrip{border-radius:16px;margin:0 0 8px;padding:8px 12px;box-shadow:inset 2px 2px 6px #d2cfc9,inset -2px -2px 6px #fff;color:#5e574e;overflow:hidden;animation:gs 7s infinite ease-in-out}
.gs-h{display:flex;align-items:center;gap:6px;font:800 12px Assistant}.gs-h span{font:800 10px Assistant;padding:1px 7px;border-radius:9px;background:#dedad4}.gs-h em{margin-inline-start:auto;font-style:normal;animation:flip 7s infinite}
.gs-l{font:600 12px/1.9 Assistant;overflow:hidden;animation:gl 7s infinite ease-in-out}.gs-l b{font-weight:800;margin-inline-end:6px}
@keyframes gl{0%,22%{max-height:0;opacity:0}36%,72%{max-height:80px;opacity:1}86%,100%{max-height:0;opacity:0}}
@keyframes flip{0%,22%{transform:none}36%,72%{transform:rotate(180deg)}86%,100%{transform:none}}
.B .b{animation-duration:7s}
.dim{position:absolute;inset:0;background:rgba(60,50,40,.18);animation:dim 8s infinite}
.sheet{position:absolute;left:0;right:0;bottom:0;background:#eeece8;border-radius:28px 28px 0 0;padding:10px 20px 16px;text-align:center;box-shadow:0 -10px 30px rgba(60,45,30,.18);animation:sh 8s infinite cubic-bezier(.2,.8,.2,1)}
.grab{width:40px;height:4px;border-radius:2px;background:#cfcbc4;margin:0 auto 14px}
.sh-ic{width:54px;height:54px;margin:0 auto 8px;border-radius:50%;display:grid;place-items:center;color:#8a5a0e;box-shadow:3px 3px 8px #d2cfc9,-3px -3px 8px #fff,inset 0 0 16px rgba(238,176,70,.35)}.sh-ic .ci{width:24px;height:24px}
.sh-t{font:800 19px Assistant;color:#3f3a33}.sh-s{font:600 13px/1.5 Assistant;color:#6b645b;margin:4px 0 12px}
.sh-b{font:800 15px/42px Assistant;border-radius:16px;margin:7px 0;color:#3f3a33;box-shadow:3px 3px 8px #d2cfc9,-3px -3px 8px #fff}
.sh-n{font:700 13px/34px Assistant;color:#8a8278}.sh-p{font:600 11px Assistant;color:#8a8278}
.k1,.k2,.k3,.k4{opacity:0;animation:rise 8s infinite both}.k1{animation-delay:.9s}.k2{animation-delay:1.1s}.k3{animation-delay:1.3s}.k4{animation-delay:1.5s}
@keyframes sh{0%{transform:translateY(100%)}10%,85%{transform:none}96%,100%{transform:translateY(100%)}}
@keyframes dim{0%{opacity:0}10%,85%{opacity:1}96%,100%{opacity:0}}
@media (prefers-reduced-motion:reduce){*{animation-duration:0s!important;animation-delay:0s!important;opacity:1!important}}
` + kit.css;

const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>היומן שלך בתוך המתכנן</title><style>${css}</style></head><body>
<h1>היומן שלך בתוך המתכנן</h1>
<div class="lead">הדמיה על המראה האמיתי של מסך התכנון (תצוגת יום). כל האירועים כאן בדויים. עוד לא ב-dev: נכנס רק אחרי ה"כן" שלך.</div>

<h2>א. היומן בתוך היום</h2>
<div class="q">מה שקבוע ביומן שלך מופיע <b>שקוע</b> בתוך הפורצלן, כי הוא לא שלנו ואי אפשר לגרור אותו. מה שתכננת כאן <b>בולט בצבע</b>, כמו היום. המתכנן מציע רעיונות <b>רק בזמן הפנוי</b>, עם אור עדין בפנים, ונגיעה ב"+ ליומן שלי" כותבת אותם ליומן שלך.</div>
${phone('A', A)}
${kit.choice('A', { yes: 'כן, ככה', no: 'לא', label: 'א. היומן בתוך היום' })}

<h2>ב. פס מקופל מעל היום</h2>
<div class="q">היום עצמו נשאר רק שלך. מעליו פס קטן: <b>"ביומן שלך היום · 3"</b>, ונגיעה פותחת את הרשימה. שקט יותר, אבל לא רואים איפה יש חורים ביום.</div>
${phone('B', B)}
${kit.choice('B', { yes: 'כן, ככה', no: 'לא', label: 'ב. פס מקופל' })}

<h2>ג. החיבור, פעם אחת</h2>
<div class="q">כך נראית הבקשה בפעם הראשונה: גוגל או היומן של האייפון, ושורה שאומרת שהאירועים לא יוצאים מהטלפון.</div>
${phone('C', C)}
${kit.choice('C', { yes: 'כן, ככה', no: 'לא', label: 'ג. מסך החיבור' })}

<div class="rec"><b>ההמלצה שלי: א.</b> כל הערך הוא לראות את היום כולו במקום אחד, ושהמתכנן ימלא רק את החורים. בפס המקופל המתכנן יודע איפה היומן, אבל את לא רואה.</div>
${kit.bar}${kit.js}</body></html>`;
fs.writeFileSync(new URL('./index.html', import.meta.url), html);
console.log('wrote review/plan-gcal/index.html', html.length);
