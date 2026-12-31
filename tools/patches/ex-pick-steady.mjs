/* ex-pick-steady: the exercise picker keeps one height and lives above the keyboard, so typing and choosing move nothing, and a search
 * that finds no row as typed looks for what was meant (Asaf, 31 Dec: "it throws everything down", and "דד ליטפו רומני" found nothing).
 * Checks: tools/test-exercise-loose.mjs, tools/test-exercise-keyboard.py (WebKit)
 * Run: node tools/patches/ex-pick-steady.mjs [file] [--reverse]   (after fit-sum-short.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`.ex-sheet{width:100%;max-width:480px;background:var(--panel);border-radius:22px 22px 0 0;padding:16px 14px 0;max-height:88vh;max-height:88dvh;display:flex;flex-direction:column;overflow:hidden}
`,
   `.ex-sheet{width:100%;max-width:480px;background:var(--panel);border-radius:22px 22px 0 0;padding:16px 14px 0;height:calc(100% - 18px - env(safe-area-inset-top));display:flex;flex-direction:column;overflow:hidden}
/* ONE HEIGHT, whatever is in it (Asaf, 31 Dec: "it throws everything down"). It grew and shrank with its results from
   the bottom edge, so three letters typed dropped the search box to the keyboard, and what was found lay under it.
   While the keyboard is up exVV gives .ex-ov the strip that is left, and the start button waits below. */
.ex-ov.kb{box-shadow:0 200px 0 0 var(--panel),0 420px 0 0 var(--panel)}   /* the keyboard is see-through: the sheet goes on under it, not the page */
.ex-ov.kb .ex-bag{display:none}
.ex-ov.kb #ex-body{padding-bottom:76px}
`],
  [`.ex-q{width:100%;border:1.5px solid var(--line-strong);border-radius:12px;padding:11px 12px;font-size:14px;font-family:inherit;color:var(--ink);background:var(--card);outline:none;text-align:start}
`,
   `.ex-q{width:100%;border:1.5px solid var(--line-strong);border-radius:12px;padding:11px 12px;font-size:16px;font-family:inherit;color:var(--ink);background:var(--card);outline:none;text-align:start}
`],
  [`.ex-sheet.one .xd-demo{max-width:min(340px,calc(88dvh - 310px - env(safe-area-inset-bottom)))}
`,
   `.ex-sheet.one .xd-demo{max-width:min(340px,calc(100dvh - 332px - env(safe-area-inset-bottom) - env(safe-area-inset-top)))}
`],
  [`  if(t)for(k in t){v=f(t[k]);if(v===q||v.indexOf(q)===0)return 3;}
`,
   `  if(t)for(k in t){v=f(t[k]);if(v===q||v.indexOf(q)===0)return 3;}
  if(a)for(i=0;i<a.length;i++)if(f(a[i])===q)return 3.5;   // its own word in the room, before a longer name that only mentions it
`],
  [`  return 12+(w.length-hit);
}
`,
   "  return 12+(w.length-hit);\n}\n/* NOTHING AS TYPED, SO WHAT WAS MEANT (Asaf, 31 Dec: \"דד ליטפו רומני\" found nothing). Asked only when exMatch finds\n   no row at all, so a search that worked answers exactly as it did. Three allowances: a word the room says in English\n   or short (RDL, סינגל לג, דאמבל), one word written as two or two as one, and a slip of a letter or two by the word's length.\n   Every word still has to land; when no row holds them all, the rows that hold all but one stand in. */\nvar EX_SAY={   // i18n-exempt: search words, never shown\n  rdl:'romanian deadlift',sldl:'stiff leg deadlift',ohp:'overhead press',bss:'bulgarian split squat',db:'dumbbell',dbs:'dumbbell',bb:'barbell',kb:'kettlebell',bw:'bodyweight',sl:'single leg',bor:'bent over row',cgbp:'close grip bench press',\n  'רדל':'romanian deadlift','ארדיאל':'romanian deadlift','אר די אל':'romanian deadlift','רומניאן':'romanian','סטיף':'stiff','סינגל':'single','וואן':'single','לג':'leg','ארם':'arm',   // i18n-exempt: search words\n  'דאמבל':'dumbbell','דמבל':'dumbbell','דאמבלים':'dumbbell','דמבלים':'dumbbell','ברבל':'barbell','בארבל':'barbell','קטל':'kettlebell','קייבל':'cable','כבל':'cable','כבלים':'cable','משין':'machine','בנד':'band',   // i18n-exempt: search words\n  'פרס':'press','בנץ':'bench press','בנצ':'bench press','רואו':'row','קרל':'curl','קארל':'curl','פלאי':'fly','רייז':'raise','לטרל':'lateral','פרונט':'front','באק':'back','סקווט':'squat','סקווטים':'squat','ספליט':'split','האק':'hack',   // i18n-exempt: search words\n  'בולגריאן':'bulgarian','לאנג':'lunge','לאנגים':'lunge','לאנז':'lunge','היפ':'hip','טראסט':'thrust','תראסט':'thrust','גלוט':'glute','ברידג':'bridge','קאף':'calf','אקסטנשן':'extension','פולדאון':'pulldown','פוש':'push','פול':'pull','אפ':'up','דאון':'down',   // i18n-exempt: search words\n  'צין':'chin','דיפס':'dips','דיפ':'dips','שראג':'shrugs','קראנץ':'crunch','אוברהד':'overhead','אינקליין':'incline','דיקליין':'decline','וויד':'wide','קלוז':'close','גריפ':'grip','סטפ':'step','קיקבק':'kickback','פייס':'face','האמר':'hammer','המר':'hammer','ריברס':'reverse',   // i18n-exempt: search words\n  'סיטד':'seated','סטנדינג':'standing','סומו':'sumo','גובלט':'goblet','סקאל':'skull','קראשר':'crusher','פריצר':'preacher','ארנולד':'arnold','טרייספס':'triceps','בייספס':'curl','ביצפס':'curl','המסטרינג':'hamstring','האמסטרינג':'hamstring'   // i18n-exempt: search words\n};\nvar EX_SKIP=['עם','על','של','את','the','with','on','of','a'];   // i18n-exempt: search words\nvar _exSay=null;\nfunction exSay(w){\n  if(!_exSay){_exSay={};for(var k in EX_SAY)_exSay[foodKey(k)]=foodKey(EX_SAY[k]).split(' ');}\n  return _exSay.hasOwnProperty(w)?_exSay[w]:null;\n}\n/* how many slips part two words - a letter wrong, missing, extra, or two swapped - or 9 once past `max` */\nfunction exSlips(a,b,max){\n  var n=a.length,m=b.length,i,j,p2=[],p=[],c,lo;if(Math.abs(n-m)>max)return 9;\n  for(j=0;j<=m;j++)p[j]=j;\n  for(i=1;i<=n;i++){\n    c=[i];lo=i;\n    for(j=1;j<=m;j++){\n      c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a.charAt(i-1)===b.charAt(j-1)?0:1));\n      if(i>1&&j>1&&a.charAt(i-1)===b.charAt(j-2)&&a.charAt(i-2)===b.charAt(j-1))c[j]=Math.min(c[j],p2[j-2]+1);\n      if(c[j]<lo)lo=c[j];}\n    if(lo>max)return 9;\n    p2=p;p=c;}\n  return p[m];\n}\n/* the words of a row: its name in Hebrew, in English and on screen, and what it is called in the room (0), then muscle and kit (1).\n   Neighbours are kept joined as well, for פולאפ against \"פול אפ\" */\nfunction exToks(e){\n  var l=appLang();if(e._k&&e._kl===l)return e._k;\n  var T={};\n  function add(s,c){\n    var w=foodKey(s).split(' '),i;\n    for(i=0;i<w.length;i++)if(w[i]){\n      if(!(w[i] in T))T[w[i]]=c;\n      if(/^[בלהמו][א-ת]{4,}$/.test(w[i])&&!(w[i].slice(1) in T))T[w[i].slice(1)]=c;\n      if(i&&!(w[i-1]+w[i] in T))T[w[i-1]+w[i]]=c+.8;}\n  }\n  add(e.n,0);add(e.en||'',0);add(exTitle(e),0);(e.aka||[]).forEach(function(x){add(x,0);});\n  (e.m||[]).concat(e.q||[]).forEach(function(x){add(x,1);});\n  e._kl=l;return (e._k=T);\n}\nfunction exLoose(all,q){\n  var W=exWords(q).filter(function(w){return EX_SKIP.indexOf(w)<0;}),memo={},P=[],best,need;\n  if(!W.length)return [];\n  /* what one written word costs against one word of a row */\n  function cost(w,t,last,M){\n    if(M[t]!==undefined)return M[t];\n    var x=w.length,max=x<4?0:x<6?1:2,d=9,y;\n    if(t===w)d=0;\n    else if(x>2&&t.indexOf(w)===0)d=t===w+'s'?.05:.2;\n    else if(x>3&&t.indexOf(w)>0)d=.4;\n    else if(x>3&&exStem(w)!==w&&t.indexOf(exStem(w))===0)d=.3;\n    else if(max&&/^[א-ת]/.test(w)===/^[א-ת]/.test(t)){\n      d=exSlips(w,t,max);\n      if(last&&d>max&&t.length>x)for(y=x-1;y<=x+1;y++)d=Math.min(d,exSlips(w,t.slice(0,y),max)+.3);   // still being typed\n      if(d>max+.5)d=9;}\n    return (M[t]=d);\n  }\n  function one(T,w,last){\n    var b=9,t,s=exSay(w),i,x,sum,M=memo[w+(last?'|':'')]||(memo[w+(last?'|':'')]={});\n    for(t in T){x=cost(w,t,last,M)+T[t]*.5;if(x<b)b=x;if(!b)break;}\n    if(b>.5&&s){\n      for(sum=.3,i=0;i<s.length;i++){x=9;for(t in T)if(t===s[i]||(s[i].length>3&&t.indexOf(s[i])===0))x=0;sum+=x;}\n      if(sum<b)b=sum;}\n    return b>=9?9:b;\n  }\n  /* the cheapest way through the words, taking them one at a time or two as one. A word that lands nowhere costs 5 */\n  function row(e){\n    var T=exToks(e),n=W.length,c=[0],i,a,b;\n    for(i=1;i<=n;i++){\n      a=c[i-1]+Math.min(5,one(T,W[i-1],i===n));\n      b=i>1?c[i-2]+.1+one(T,W[i-2]+W[i-1],i===n):99;\n      c[i]=Math.min(a,b);}\n    return c[n];\n  }\n  all.forEach(function(e,i){P.push({e:e,i:i,c:row(e)});});\n  best=Math.min.apply(null,P.map(function(p){return p.c;}));\n  if(best>=5*Math.max(1,Math.ceil(W.length/2)))return [];\n  need=best+1.2;\n  P=P.filter(function(p){return p.c<=need;});\n  P.sort(function(a,b){return Math.round(a.c)-Math.round(b.c)||a.e.n.length-b.e.n.length||a.i-b.i;});\n  return P.slice(0,40).map(function(p){return p.e;});\n}\n"],
  [`  var all=exShown(),out=[],i,e;
`,
   `  var all=exShown(),out=[],i,e;
  if(_exQ&&exWords(_exQ).length&&!all.some(function(x){return exKindOk(x)&&exMatch(x,_exQ);}))return exLoose(all.filter(exKindOk),_exQ);
`],
  [`function exSearch(v){_exQ=v;_exPaintBody();}
`,
   `function exSearch(v){_exQ=v;_exPaintBody();var b=document.getElementById('ex-body');if(b)b.scrollTop=0;}
/* An iPhone lays the keyboard OVER the page and slides the page under it; only visualViewport knows what is left. So while
   something is typed the overlay is exactly that strip, and the box typed in stays inside it. */
function exVV(){
  var o=document.getElementById('ex-ov'),v=window.visualViewport,a=document.activeElement;if(!o||!v)return;
  var kb=!!a&&a.tagName==='INPUT'&&o.contains(a)&&document.documentElement.clientHeight-v.height>80;
  o.classList.toggle('kb',kb);
  o.style.top=kb?v.offsetTop+'px':'';o.style.bottom=kb?'auto':'';o.style.height=kb?v.height+'px':'';
  if(!kb||a.id!=='ex-own')return;
  var b=document.getElementById('ex-body'),d=a.getBoundingClientRect().bottom-b.getBoundingClientRect().bottom+70;if(d>0)b.scrollTop+=d;
}
if(window.visualViewport)['resize','scroll'].forEach(function(n){visualViewport.addEventListener(n,exVV);});
`],
  [`    '</div></div>');
  document.body.style.overflow='hidden';
`,
   `    '</div></div>');
  document.body.style.overflow='hidden';
  var o=document.getElementById('ex-ov');o.addEventListener('focusin',exVV);o.addEventListener('focusout',function(){setTimeout(exVV,0);});
`],
  [`  var b=document.getElementById('ex-body');
`,
   `  var b=document.getElementById('ex-body'),q=document.getElementById('ex-q');if(q)q.blur();
`],
  [`  if(b){b.scrollIntoView({block:'start'});b.scrollTop=0;}
  var sh=document.querySelector('.ex-sheet');
  if(sh)sh.scrollTop=0;
`,
   `  if(b)b.scrollTop=0;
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
