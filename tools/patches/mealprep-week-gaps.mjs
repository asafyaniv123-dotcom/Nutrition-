/* mealprep-week-gaps (14 Dec, IMG_6334; Asaf: "protein is short on more days than Friday, and two cards say
 * the same thing"; "the toast that says the menu is ready - nicer if Mip said it, like 'you closed your
 * protein'").
 * - "How the day will close" names, under the day tabs, every day of the plan that is short on protein, when
 *   there are two or more - so a single day's card no longer reads as the week's only gap.
 * - The day's cards speak about "this day" (the tab already says which), and protein short + calories low is
 *   ONE card: both were telling her to add something.
 * - "סיימתי" on the shopping list: Mip says the week is ready, with the calendar, the way he says a target closed.
 * Run: node tools/patches/mealprep-week-gaps.mjs [file] [--reverse]   (file defaults to dev/index.html)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const PAIRS = [
  [`       (mpwFilled(o,d)?'<i></i>':'')+'</button>';}
  h+='</div>';
  /* the daily card's four pillars.`,
   `       (mpwFilled(o,d)?'<i></i>':'')+'</button>';}
  h+='</div>';
  /* the week at a glance: which days of the plan are short on protein, when it is more than one */
  var lowd=days.filter(function(q){var w=mpwDayVals(o,q);return w.n&&!w.miss&&w.t.p<TT.p*0.8;});
  if(lowd.length>1)h+='<div class="mpw-note">'+esc(lowd.length===days.length?_t('בכל הימים שתוכננו חסר חלבון.'):
    _t('ימים שחסר בהם חלבון: {days}',{days:ppnList(lowd.map(function(q){
    return q===todayStr()?_t('היום'):dfmt(mpwDate(q),{weekday:'long'});}))}))+'</div>';
  /* the daily card's four pillars.`],
  [`    else if(t.p<TT.p*0.8)tips.push([_t('ב{day} חסרים כ-{g} חלבון.',{day:dn,g:fmtGrams(Math.round(TT.p-t.p))}),_t('אפשר להוסיף לאחת הארוחות מקור חלבון, כמו יוגורט, ביצים או קטניות.')]);
    if(t.kcal<TT.kcal*0.75)tips.push([_t('היום הזה יוצא נמוך מהיעד. אפשר להוסיף חטיף או להגדיל מנה.')]);`,
   `    var lowP=!sg&&t.p<TT.p*0.8,lowK=!sg&&t.kcal<TT.kcal*0.75,pg=fmtGrams(Math.round(TT.p-t.p));
    if(lowP&&lowK)tips.push([_t('ביום הזה חסרים כ-{g} חלבון, וגם הקלוריות נמוכות מהיעד.',{g:pg}),_t('חטיף עם חלבון, כמו יוגורט, ביצים או קטניות, יקרב את שניהם.')]);
    else if(lowP)tips.push([_t('ביום הזה חסרים כ-{g} חלבון.',{g:pg}),_t('אפשר להוסיף לאחת הארוחות מקור חלבון, כמו יוגורט, ביצים או קטניות.')]);
    else if(lowK)tips.push([_t('היום הזה יוצא נמוך מהיעד. אפשר להוסיף חטיף או להגדיל מנה.')]);`],
  [`    if(best)return '<div class="mpw-gap mpw-sug"><b>'+esc(_t('ב{day} חסרים כ-{g} חלבון.',{day:day,g:nfmt(Math.round(TT.p-dv.t.p))+' '+_t('גרם')}))+'</b>'+`,
   `    if(best)return '<div class="mpw-gap mpw-sug"><b>'+esc(_t('ביום הזה חסרים כ-{g} חלבון.',{g:fmtGrams(Math.round(TT.p-dv.t.p))}))+'</b>'+`],
  [`    if(top&&best)return '<div class="mpw-gap mpw-sug"><b>'+esc(_t('{day} יוצא {n} קק"ל מעל היעד.',{day:day,n:over}))+'</b>'+`,
   `    if(top&&best)return '<div class="mpw-gap mpw-sug"><b>'+esc(_t('היום הזה יוצא {n} קק"ל מעל היעד.',{n:over}))+'</b>'+`],
  [`  showToast(_t('השבוע מוכן. התפריט של היום מחכה כאן.'));`,
   `  var m=_t('השבוע מוכן. התפריט של היום מחכה כאן.');
  showToast(m);beemCard(m,'calendar','goal',4200);   // Mip says it, the way he says a target closed`],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of PAIRS) {
  const [from, to] = rev ? [b, a] : [a, b];
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count ' + n + ': ' + from.slice(0, 80)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + PAIRS.length + ' pairs to ' + file);
