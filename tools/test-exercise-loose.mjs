// node tools/test-exercise-loose.mjs [app.html] - what people type when it is not what the library says: slips, words cut in two, English said in Hebrew,
//   gym short forms (Asaf, 31 Dec: "דד ליטפו רומני" found nothing). The search is lifted from the app, over the exercises it really shows.
import fs from 'node:fs';
import vm from 'node:vm';
const F = process.argv[2] || 'dev/index.html', src = fs.readFileSync(F, 'utf8'), ctx = vm.createContext({ console });
const cut = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('not found: ' + a); return src.slice(i, j); };
vm.runInContext('function appLang(){return "he"}var _exFilters=[],_exTab="muscle",_exQ="";' + cut('var HEB_FINALS=', 'function foodSearch') + cut('function exTitle(e){', 'function exOpen(){'), ctx);
const shown = new Set([...cut('var EX_DEMO={', 'function ').matchAll(/(x\d+):/g)].map((m) => m[1]));
ctx.ROWS = JSON.parse(fs.readFileSync('data/exercises.json', 'utf8')).exercises.filter((e) => shown.has(e.id));
vm.runInContext('function exAll(){return ROWS}function exShown(){return ROWS}', ctx);
const P = [   // typed, the row that must be among the first three
  ['דד ליטפו רומני', 'x149'], ['דד ליפט רומני', 'x149'], ['דדליפט רומאני', 'x149'], ['RDL', 'x149'], ['ר.ד.ל', 'x149'], ['romanain deadlift', 'x149'],
  ['סינגל לג RDL', 'x152'], ['single leg rdl', 'x152'], ['דדליפט רומני רגל אחת', 'x152'], ['דד ליפט רגל אחת', 'x152'], ['וואן לג דדליפט', 'x152'],
  ['deadlfit', 'x57'], ['squatt', 'x128'], ['סקוואטט', 'x128'], ['לחיצת חזא', 'x1'], ['בנטש פרס', 'x1'], ['pushup', 'שכיבות סמיכה'], ['pullup', 'מתח'],
  ['chinup', 'x28'], ['chin up', 'x28'], ["צ'ין אפ", 'x28'], ['sumo deadlift', 'סומו'], ['סומו', 'סומו'], ['היפטראסט', 'היפ'], ['hip trust', 'היפ'], ['db row', 'חתירה'],
  ['קרל המר', 'פטיש'], ['kb swing', 'סווינג'], ['לחיצת חזה מכנה', 'לחיצת חזה במכונה'], ['לאנגים', 'לאנג'], ['פלנק', 'פלאנק'], ['asdfgh', null], ['בננה', null],
];
let bad = 0;
for (const [q, want] of P) {
  ctx._exQ = q;
  const r = vm.runInContext('exList()', ctx), top = r.slice(0, 3);
  const ok = want === null ? !r.length : top.some((e) => (/^x\d/.test(want) ? e.id === want : e.n.includes(want)));
  if (!ok) { bad++; console.log('  MISS ' + q + '  got ' + (top.map((e) => e.id + ' ' + e.n).join(' · ') || 'nothing')); }
}
/* and the long list, tools/exercise-said.txt (id|what people type;...): the exercise meant has to be among the first three */
let n = 0, first = 0;
for (const l of fs.readFileSync('tools/exercise-said.txt', 'utf8').trim().split('\n')) {
  const [id, qs] = l.split('|');
  for (const q of qs.split(';')) {
    ctx._exQ = q; n++;
    const r = vm.runInContext('exList()', ctx), at = r.findIndex((e) => e.id === id);
    if (!at) first++;
    if (at < 0 || at > 2) { bad++; console.log('  MISS ' + q + '  want ' + id + '  got ' + r.slice(0, 3).map((e) => e.id + ' ' + e.n).join(' · ')); }
  }
}
console.log(n + ' said, ' + first + ' of them first');
console.log(P.length + n + ' searches, ' + bad + ' missed');
process.exit(bad ? 1 : 0);
