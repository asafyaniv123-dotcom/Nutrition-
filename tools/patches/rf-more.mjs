/* rf-more: the evening's fourth question becomes an open one (30 Nov; Asaf: "turn the sentence of the
 * day into something you choose, and put in its place something like 'anything else you'd like to add
 * about the day' - more free room to write").
 * - RF_STAGE1: 'quote' leaves the four; 'more' takes its place - a free text, asked every evening.
 * - 'quote' moves to the bank as a card, with the same question, so whoever wants it chooses it.
 * - A person whose own list still holds 'quote' gets 'more' in its place, once; 'asked' remembers it,
 *   so choosing the quote back afterwards is not undone.
 * - Old days keep their quote; the summary shows 'more' in "thoughts", beside it.
 * Run: node tools/patches/rf-more.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`  {id:'quote',kind:'text',q:''+_t('יש משפט שנשאר איתך היום?')+'',sub:''+_t('משהו ששמעת, קראת או חשבת ולא עזב אותך.')+'',ph:''+_t('משפט, מחשבה, רגע...')+''}
];});`,
   `  /* the open one (30 Nov): the sentence of the day became a card in the bank */
  {id:'more',kind:'text',q:''+_t('משהו נוסף שתרצה להוסיף על היום?')+'',sub:''+_t('מקום פתוח לכל מה שעוד לא נאמר.')+'',ph:''+_t('מחשבה, משהו שקרה, כל דבר...')+''}
];});`],
  [`  {id:'gratefulOverlooked',kind:'text',t:''+_t('מה שמובן מאליו')+'',s:''+_t('ולא אמור להיות')+'',ic:'bowl',g:'amb',q:''+_t('מה היה שם היום שאתה בדרך כלל לא שם לב אליו — ובלעדיו היום היה נראה אחרת?')+'',ph:''+_t('משהו שתמיד שם.')+''}
];});`,
   `  {id:'gratefulOverlooked',kind:'text',t:''+_t('מה שמובן מאליו')+'',s:''+_t('ולא אמור להיות')+'',ic:'bowl',g:'amb',q:''+_t('מה היה שם היום שאתה בדרך כלל לא שם לב אליו — ובלעדיו היום היה נראה אחרת?')+'',ph:''+_t('משהו שתמיד שם.')+''},
  /* one of the four until 30 Nov; now chosen, not asked */
  {id:'quote',kind:'text',t:''+_t('משפט שתפס')+'',s:''+_t('מילים שנשארו')+'',ic:'bubble',g:'lav',q:''+_t('יש משפט שנשאר איתך היום?')+'',sub:''+_t('משהו ששמעת, קראת או חשבת ולא עזב אותך.')+'',ph:''+_t('משפט, מחשבה, רגע...')+''}
];});`],
  [`var RF_NIGHTLY_DEF=['moment','photo','song','quote'];`,
   `var RF_NIGHTLY_DEF=['moment','photo','song','more'];`],
  [`    var o=JSON.parse(raw);
    return {on:Array.isArray(o.on)?o.on:RF_NIGHTLY_DEF.slice(),
            asked:Array.isArray(o.asked)?o.asked:[]};`,
   `    var o=JSON.parse(raw);
    var on=Array.isArray(o.on)?o.on:RF_NIGHTLY_DEF.slice(),asked=Array.isArray(o.asked)?o.asked:[];
    /* 30 Nov: the quote left the four for the open question - once, so choosing it back stays chosen */
    if(asked.indexOf('more')<0){var _qa=on.indexOf('quote');
      if(_qa>=0&&on.indexOf('more')<0)on.splice(_qa,1,'more');
      asked.push('more');if(asked.indexOf('quote')<0)asked.push('quote');
      try{localStorage.setItem(RF_NIGHTLY_KEY,JSON.stringify({on:on,asked:asked}));}catch(e){}}
    return {on:on,asked:asked};`],
  [`  if(id==='quote')return ''+_t('משפט שתפס')+'';`,
   `  if(id==='quote')return ''+_t('משפט שתפס')+'';
  if(id==='more')return ''+_t('עוד על היום')+'';`],
  [`  {k:'think',   ids:['quote','recurringThought','differently','plannedDifferently','takeawayForTomorrow']},`,
   `  {k:'think',   ids:['more','quote','recurringThought','differently','plannedDifferently','takeawayForTomorrow']},`],
  [`   ids:['quote','recurringThought','differently','takeawayForTomorrow']},`,
   `   ids:['more','quote','recurringThought','differently','takeawayForTomorrow']},`],
  [`q.id==='moment'||q.id==='quote'?' rfq-lined'`, `q.id==='moment'||q.id==='quote'||q.id==='more'?' rfq-lined'`],
  [`var WK_SAID_IDS=['moment','impactfulMoment','proudOf','quote','recurringThought',`,
   `var WK_SAID_IDS=['moment','impactfulMoment','proudOf','quote','more','recurringThought',`],
  [`var HCH_EVE_TEXT=['moment','quote','takeawayForTomorrow',`, `var HCH_EVE_TEXT=['moment','quote','more','takeawayForTomorrow',`],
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
