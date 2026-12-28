// node tools/patches/one-weight.mjs - one ball, plate, kettlebell or dumbbell is not "in each hand" and a ball is not a dumbbell (28 Dec).
//   One or two was decided per exercise from its instructions and its demo (where the two disagree - x152, x362 - from the demo). No sum changes. The pictures are cut out of assets/equipment into assets/fit/bar (ball, kettle, disc).
import fs from 'node:fs';
const F = 'dev/index.html', s0 = fs.readFileSync(F, 'utf8'); let s = s0; if (s.includes('\r')) throw new Error('CRLF');
const E = [];
const rep = (a, b) => { if (s.split(a).length !== 2) throw new Error('anchor ' + (s.split(a).length - 1) + ': ' + a.slice(0, 60)); s = s.replace(a, () => b); E.push([a, b]); };
const ONE = 'x24 x44 x102 x114 x119 x130 x164 x177 x205 x209 x238 x239 x240 x246 x304 x315 x322 x326 x338 x346 x347 x360 x361 x362 x364 x365 x367 x380 x381 x385 x387 x394 x400 x489'.split(' ');
rep(`function loadLabel(k){\n`, `/* WHAT IS IN THE HANDS, AND HOW MANY (28 Dec). A woodchop said "6 kg in each hand, equipment: dumbbell" over one ball held in
   both. Dumbbells come in pairs except here; a ball, a plate or a kettlebell is one except there. Decided exercise by exercise
   from the demo and the instructions. Only the words read it: the logged number is what she typed, and no sum doubles it. */
var LOAD_ONE={${ONE.map((i) => i + ':1').join(',')}};
var LOAD_TWO={x332:1};
var LOAD_PIC=[['משקולות יד','bell'],['קטלבל','kettle'],['פלטה','disc'],['כדור כוח','ball']];   // i18n-exempt: library equipment tags, compared; shown through _t
function loadObj(name){
  var e=exByName(name),q=(e&&e.q)||[],i;
  for(i=0;i<LOAD_PIC.length;i++)if(q.indexOf(LOAD_PIC[i][0])>=0)
    return {q:i?LOAD_PIC[i][0]:'',pic:LOAD_PIC[i][1],one:i?!LOAD_TWO[e.id]:!!LOAD_ONE[e.id]};
  return {q:'',pic:'bell',one:false};
}
function loadLabel(k,name){
  var o=k==='fixed'&&name?loadObj(name):null;
  if(o&&o.q)return _t(o.q);
`);
rep(`{v:loadLabel(kind)}`, `{v:loadLabel(kind,ex&&ex.name)}`);
rep(`  if(kind==='fixed')
    return '<div class="pl">'+pbObj('bell','pl-gr')+'<div class="pl-x"><div class="pl-m">'+
      (isFinite(total)&&total>0?_t('{w} לכל יד',{w:fmtWeight(total)}):_t('המשקל הוא המשקולת עצמה'))+
      '</div>'+sw+'</div></div>';
`, `  if(kind==='fixed'){
    var ob=loadObj(ex.name),fw=fmtWeight(total);
    return '<div class="pl">'+pbObj(ob.pic,'pl-gr')+'<div class="pl-x"><div class="pl-m">'+
      (isFinite(total)&&total>0?(ob.one?_t('משקל אחד של {w}',{w:fw}):_t('{w} לכל יד',{w:fw}))
        :ob.q?_t('המשקל שכתוב על הציוד'):_t('המשקל הוא המשקולת עצמה'))+
      '</div>'+sw+'</div></div>';
  }
`);
rep(`else if(kind==='fixed')art=pbObj('bell');`, `else if(kind==='fixed')art=pbObj(loadObj(ex.name).pic);`);
rep(`'<span class="fx-h">'+esc(loadLabel(kind))+'</span>'`, `'<span class="fx-h">'+esc(loadLabel(kind,ex.name))+'</span>'`);
let b = s; for (const [a, c] of [...E].reverse()) { if (b.split(c).length !== 2) throw new Error('reverse'); b = b.replace(c, () => a); } if (b !== s0) throw new Error('does not reverse');
const T = {
  'משקל אחד של {w}': { en: 'One weight of {w}', de: 'Ein Gewicht mit {w}', es: 'Un solo peso de {w}', fr: 'Un seul poids de {w}', it: 'Un solo peso da {w}', pt: 'Um único peso de {w}', ja: '{w}を1つだけ使用', 'zh-Hans': '单个负重 {w}', 'zh-Hant': '單個負重 {w}', ar: 'ثقل واحد وزنه {w}' },
  'המשקל שכתוב על הציוד': { en: 'The weight marked on it', de: 'Das Gewicht, das darauf steht', es: 'El peso que lleva marcado', fr: 'Le poids indiqué dessus', it: 'Il peso indicato sopra', pt: 'O peso indicado no equipamento', ja: '器具に書いてある重さです', 'zh-Hans': '器械上标注的重量', 'zh-Hant': '器械上標註的重量', ar: 'الوزن المكتوب على الأداة' } };
const after = '{w} לכל יד', L = {};
for (const l of Object.keys(T['משקל אחד של {w}'])) { const f = `data/lang/${l}.json`, r = fs.readFileSync(f, 'utf8'), nl = r.includes('\r\n') ? '\r\n' : '\n';
  const i = r.indexOf(`"${after}":`), j = r.indexOf('\n', i) + 1, ind = r.slice(r.lastIndexOf('\n', i) + 1, i); if (i < 0) throw new Error(l);
  for (const k in T) if (r.includes(`"${k}":`)) throw new Error(l + ' has ' + k);
  L[f] = r.slice(0, j) + Object.keys(T).map((k) => ind + JSON.stringify(k) + ': ' + JSON.stringify(T[k][l]) + ',' + nl).join('') + r.slice(j); JSON.parse(L[f]); }
fs.writeFileSync(F, s); for (const f in L) fs.writeFileSync(f, L[f]); console.log('ok', E.length, 'edits,', Object.keys(L).length, 'languages');
