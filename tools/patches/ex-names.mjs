/* ex-names: every exercise is found by the several names people use for it, and the right one comes first (Asaf, 31 Dec). The words
 * themselves are in data/exercises.json (tools/exercise-aka-all.mjs); here, English said in Hebrew letters and the order of the results.
 * Check: tools/test-exercise-loose.mjs
 * Run: node tools/patches/ex-names.mjs [file] [--reverse]   (after ex-pick-steady.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`  if(n===q)return 0;
`,
   `  if(n===q)return 0;
  /* a whole name of its own - said in the room, or in another language - before a longer name that only starts like it */
  if(a)for(i=0;i<a.length;i++)if(f(a[i])===q)return .5;
  if(t)for(k in t)if(f(t[k])===q)return .6;
`],
  [`  if(t)for(k in t){v=f(t[k]);if(v===q||v.indexOf(q)===0)return 3;}
  if(a)for(i=0;i<a.length;i++)if(f(a[i])===q)return 3.5;   // its own word in the room, before a longer name that only mentions it
`,
   `  if(t)for(k in t){v=f(t[k]);if(v===q||v.indexOf(q)===0)return 3;}
`],
  [`/* NOTHING AS TYPED, SO WHAT WAS MEANT (Asaf, 31 Dec: "דד ליטפו רומני" found nothing). Asked only when exMatch finds
   no row at all, so a search that worked answers exactly as it did. Three allowances: a word the room says in English
`,
   `/* NOT A NAME AS TYPED, SO WHAT WAS MEANT (Asaf, 31 Dec: "דד ליטפו רומני" found nothing). Asked only when no
   name holds what was typed, so a search that worked answers as it did. Three allowances: a word the room says in English
`],
  [`var EX_SAY={   // i18n-exempt: search words, never shown
  rdl:'romanian deadlift',sldl:'stiff leg deadlift',ohp:'overhead press',bss:'bulgarian split squat',db:'dumbbell',dbs:'dumbbell',bb:'barbell',kb:'kettlebell',bw:'bodyweight',sl:'single leg',bor:'bent over row',cgbp:'close grip bench press',
  'רדל':'romanian deadlift','ארדיאל':'romanian deadlift','אר די אל':'romanian deadlift','רומניאן':'romanian','סטיף':'stiff','סינגל':'single','וואן':'single','לג':'leg','ארם':'arm',   // i18n-exempt: search words
  'דאמבל':'dumbbell','דמבל':'dumbbell','דאמבלים':'dumbbell','דמבלים':'dumbbell','ברבל':'barbell','בארבל':'barbell','קטל':'kettlebell','קייבל':'cable','כבל':'cable','כבלים':'cable','משין':'machine','בנד':'band',   // i18n-exempt: search words
  'פרס':'press','בנץ':'bench press','בנצ':'bench press','רואו':'row','קרל':'curl','קארל':'curl','פלאי':'fly','רייז':'raise','לטרל':'lateral','פרונט':'front','באק':'back','סקווט':'squat','סקווטים':'squat','ספליט':'split','האק':'hack',   // i18n-exempt: search words
  'בולגריאן':'bulgarian','לאנג':'lunge','לאנגים':'lunge','לאנז':'lunge','היפ':'hip','טראסט':'thrust','תראסט':'thrust','גלוט':'glute','ברידג':'bridge','קאף':'calf','אקסטנשן':'extension','פולדאון':'pulldown','פוש':'push','פול':'pull','אפ':'up','דאון':'down',   // i18n-exempt: search words
  'צין':'chin','דיפס':'dips','דיפ':'dips','שראג':'shrugs','קראנץ':'crunch','אוברהד':'overhead','אינקליין':'incline','דיקליין':'decline','וויד':'wide','קלוז':'close','גריפ':'grip','סטפ':'step','קיקבק':'kickback','פייס':'face','האמר':'hammer','המר':'hammer','ריברס':'reverse',   // i18n-exempt: search words
  'סיטד':'seated','סטנדינג':'standing','סומו':'sumo','גובלט':'goblet','סקאל':'skull','קראשר':'crusher','פריצר':'preacher','ארנולד':'arnold','טרייספס':'triceps','בייספס':'curl','ביצפס':'curl','המסטרינג':'hamstring','האמסטרינג':'hamstring'   // i18n-exempt: search words
};
`,
   `/* what is said: the word a name has. English in Hebrew letters covers the words of the library's English names, so any of them can be
   said that way without being listed; the first lines are the short forms. */
var EX_SAY=[   // i18n-exempt: search words, never shown
  'romanian deadlift:rdl,רדל,ארדיאל,אר די אל;overhead press:ohp;bulgarian split squat:bss;dumbbell:db,dbs,דאמבל,דמבל,דאמבלים,דמבלים,דאמבלס,דמבלס,דמבלז',   // i18n-exempt: search words
  'barbell:bb,ברבל,בארבל,ברבאל;kettlebell:kb,קטל,קטלבלס,קיטלבל,קטלבול;bodyweight:bw,בודיוויט,באדיוויט;single leg:sl;bent over row:bor;close grip bench press:cgbp',   // i18n-exempt: search words
  'romanian:רומניאן,רומאניאן,רומנית;stiff:סטיף;single:סינגל,וואן,one,1;leg:לג,לגס,לאג,legged;arm:ארם,ארמס;cable:קייבל,קיבל,קייבלס,כבל,כבלים,בכבל,בכבלים',   // i18n-exempt: search words
  'machine:משין,מאשין,משינה;band:בנד,באנד,באנדס,bands;banded:באנדד;press:פרס;bench press:בנץ,בנטש,באנץ;bench:בנצ;row:רואו,רו,רואוס;rowing:רואינג',   // i18n-exempt: search words
  'curl:קרל,קארל,קורל,בייספס,ביצפס,ביספס,biceps,bicep;fly:פלאי,פליי,flye,flies,flys;raise:רייז,רייס,רייזס;lateral:לטרל,לאטרל,לטראל;front:פרונט;back:באק,בק',   // i18n-exempt: search words
  'squat:סקווט,סקווטים,סקוואטס,סקאווט,סקווטס;split:ספליט;hack:האק;bulgarian:בולגריאן;lunge:לאנג,לאנגים,לאנז,לונג,לונגים,לאנגס;walking:וולקינג,ווקינג;walk:וולק,ווק;hip:היפ',   // i18n-exempt: search words
  'thrust:טראסט,תראסט,תרסט,טרסט,ת׳רוסט;glute:גלוט,גלוטס,glutes;bridge:ברידג,ברידגס;calf:קאף,קלף,calves;extension:אקסטנשן,אקסטנשיין,אקסטנשנים,אקסטנציה',   // i18n-exempt: search words
  'pulldown:פולדאון,פולדאונס;push:פוש;pull:פול;up:אפ,אפס;down:דאון;chin:צין,צ׳ינס;dips:דיפס,דיפ,דיפים;shrugs:שראג,שראגס,שראגים,shrug;crunch:קראנץ,קרנץ,קראנטש,קראנצים',   // i18n-exempt: search words
  'overhead:אוברהד,אובר הד;incline:אינקליין,אינקלין;decline:דיקליין,דקליין,דיקלין;wide:וויד,ווייד;close:קלוז,קלוס;grip:גריפ;step:סטפ;kickback:קיקבק,קיקבקס;kick:קיק;kicks:קיקס',   // i18n-exempt: search words
  'face:פייס;hammer:האמר,המר;reverse:ריברס,ריוורס,ריברסד;seated:סיטד,סיטינג;standing:סטנדינג;lying:ליינג,לאיינג;kneeling:נילינג;sumo:סומו;goblet:גובלט,גבלט;skull:סקאל,סקול',   // i18n-exempt: search words
  'crusher:קראשר,קראשרס;preacher:פריצר;arnold:ארנולד;triceps:טרייספס,טריצפס,טרייסאפס;hamstring:המסטרינג,האמסטרינג,המסטרינגס,hamstrings;quad:קוואד,קוואדס,quads',   // i18n-exempt: search words
  'deadlift:דדלפט,דאדליפט,דדליפטס,דדליפת,דדליפטים;good:גוד;morning:מורנינג;swing:סווינג;clean:קלין;snatch:סנאצ;jerk:גרק;thruster:תראסטר,טראסטר,תרסטר',   // i18n-exempt: search words
  'shoulder:שולדר,שולדרס,shoulders;chest:צסט;floor:פלור;high:היי;low:לואו;side:סייד;plank:פלאנקס,פלנקס;wall:וול;sit:סיט;box:בוקס;jump:גאמפ,ג׳אמפס;jumping:גאמפינג',   // i18n-exempt: search words
  'jacks:גקס,ג׳ק;rope:רופ;ropes:רופס;smith:סמיט,סמיטס,סמיתס;landmine:לנדמיינ,לנד מיין;trap:טראפ;hex:הקס;bar:באר;pause:פאוז;paused:פאוזד;rear:ריר;delt:דלט,דלתא',   // i18n-exempt: search words
  'fly machine:פקדק;pec:פק;deck:דק;concentration:קונסנטריישן,קונסנטרישן;spider:ספיידר;wrist:ריסט;roller:רולר;farmers:פארמר,פארמרס,farmer;carry:קארי;suitcase:סוטקייס;hold:הולד',   // i18n-exempt: search words
  'hollow:הולו;dead:דד;bug:באג;bird:בירד;dog:דוג;hanging:האנגינג;hang:האנג;knee:ני,ניי;knees:ניז;toes:טוז;wheel:וויל;mountain:מאונטן,מאונטיין',   // i18n-exempt: search words
  'climber:קליימבר,קליימברס,climbers;russian:רשיאן,ראשן,רוסי;twist:טוויסט,טוויסטס;bicycle:בייסיקל;turkish:טורקיש;get:גט;bear:בר;crawl:קרול,קרואל;box jumps:בוקסגאמפ',   // i18n-exempt: search words
  'burpees:בורפי,בורפיז;battle:באטל;sled:סלד;kettlebell swing:קטלבלסווינג;abduction:אבדקשן,אבדוקשן;adduction:אדקשן,אדוקשן;donkey:דונקי;pendulum:פנדולום;belt:בלט;sissy:סיסי',   // i18n-exempt: search words
  'nordic:נורדיק;copenhagen:קופנהגן;cossack:קוזאק;pistol:פיסטול;upright:אפרייט,אפ רייט;face pull:פייספול;straight:סטרייט;alternating:אלטרנייטינג;external:אקסטרנל',   // i18n-exempt: search words
  'internal:אינטרנל;rotation:רוטיישן;pullover:פולאובר;pushdown:פושדאון;supported:סאפורטד;inverted:אינוורטד;lat:לט,לאט,lats;stretch:סטרץ,סטרצ,מתיחות',   // i18n-exempt: search words
  'stability ball:פיטבול,swiss ball,פיזיובול;medicine ball:מדיסין,מדיסינבול;trx:טיאראיקס;bosu:בוסו;mini:מיני;diamond:דיאמונד;pike:פייק;handstand:הנדסטנד;devil:דביל',   // i18n-exempt: search words
  'renegade:רנגייד;skaters:סקייטרס,סקייטר;treadmill:טרדמיל;bike:בייק;running:ראנינג;ski:סקי;tuck:טאק;raises:רייזים;power:פאוור,פאואר;tibialis:טיביאליס',   // i18n-exempt: search words
  'hyperextension:היפראקסטנשן;בשכיבה:שוכב,שוכבת;בישיבה:יושב,יושבת;בעמידה:עומד,עומדת;קופסה:ארגז,קופסא,קופסת',   // i18n-exempt: search words
];
`],
  [`  if(!_exSay){_exSay={};for(var k in EX_SAY)_exSay[foodKey(k)]=foodKey(EX_SAY[k]).split(' ');}
  return _exSay.hasOwnProperty(w)?_exSay[w]:null;
`,
   `  if(!_exSay){_exSay={};EX_SAY.join(';').split(';').forEach(function(l){var p=l.split(':');p[1].split(',').forEach(function(x){_exSay[foodKey(x)]=foodKey(p[0]).split(' ');});});}
  if(_exSay.hasOwnProperty(w))return _exSay[w];
  var b=w.length>3&&/(ס|ימ)$/.test(w)?w.replace(/(ס|ימ)$/,''):'';   // קרלס, לאנגים
  return b&&_exSay.hasOwnProperty(b)?_exSay[b]:null;
`],
  [`      if(i&&!(w[i-1]+w[i] in T))T[w[i-1]+w[i]]=c+.8;}
`,
   `      if(i&&!(w[i-1]+w[i] in T))T[w[i-1]+w[i]]=c?.4:.8;   /* a muscle of two words is one word: יד קדמית */}
`],
  [`    else if(x>2&&t.indexOf(w)===0)d=t===w+'s'?.05:.2;
`,
   `    else if(t===w+'s'||(x>3&&w===t+'s'))d=.05;
    else if(x>2&&t.indexOf(w)===0)d=.2;
`],
  [`      for(sum=.3,i=0;i<s.length;i++){x=9;for(t in T)if(t===s[i]||(s[i].length>3&&t.indexOf(s[i])===0))x=0;sum+=x;}
`,
   `      for(sum=.3,i=0;i<s.length;i++){x=9;for(t in T)if(t===s[i]||t===s[i]+'s'||(s[i].length>3&&t.indexOf(s[i])===0))x=0;sum+=x;}
`],
  [`  if(best>=5*Math.max(1,Math.ceil(W.length/2)))return [];
`,
   `  if(best>=(W.length<2?5:5*Math.floor(W.length/2)+1.2))return [];
`],
  [`  P=P.filter(function(p){return p.c<=need;});
  P.sort(function(a,b){return Math.round(a.c)-Math.round(b.c)||a.e.n.length-b.e.n.length||a.i-b.i;});
  return P.slice(0,40).map(function(p){return p.e;});
`,
   `  /* and when few hold every word, the plain movement behind an odd one: פלאנק for "פלאנק אמות" */
  var R=P.filter(function(p){return p.c<=need;});
  if(R.length<6&&best<4&&W.length>1)P=P.filter(function(p){return p.c<=6.2;});else P=R;
  /* alike by words: the row with a whole name nearest to the whole of what was typed, then the plainer name */
  var Q=W.join('');
  P.forEach(function(p){p.d=4;[p.e.n,p.e.en||'',exTitle(p.e)].concat(p.e.aka||[]).forEach(function(x){x=foodKey(x).replace(/ /g,'');if(Math.abs(x.length-Q.length)<4)p.d=Math.min(p.d,exSlips(Q,x,3));});});
  P.sort(function(a,b){return Math.round(a.c)-Math.round(b.c)||a.d-b.d||(+a.e.id.slice(1)>228)-(+b.e.id.slice(1)>228)||a.e.n.length-b.e.n.length||a.i-b.i;});   // the first 228 are the library's common ones
  return P.slice(0,R.length<6?R.length+10:40).map(function(p){return p.e;});
`],
  [`  var all=exShown(),out=[],i,e;
  if(_exQ&&exWords(_exQ).length&&!all.some(function(x){return exKindOk(x)&&exMatch(x,_exQ);}))return exLoose(all.filter(exKindOk),_exQ);
`,
   `  var all=exShown(),out=[],i,e;
`],
  [`    out.sort(function(a,b){return exRank(a,qq)-exRank(b,qq);});
`,
   `    out.sort(function(a,b){return exRank(a,qq)-exRank(b,qq);});
    /* no name holds it as typed (exRank's own tiers, raw then folded): what was meant leads, and what matched as typed follows */
    i=out.length?exRank(out[0],qq):99;
    if(exWords(_exQ).length&&(i>=12||i%6>2)){
      var L=exLoose(all.filter(exKindOk),_exQ);
      out=L.concat(out.filter(function(x){return L.indexOf(x)<0;}));}
`],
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
