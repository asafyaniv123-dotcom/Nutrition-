// dct-pause.mjs [--reverse] - going on after a pause never costs a word (Asaf, 28 Dec, the iPhone app: "הוא כאילו מוחק את כל מה שהוא
//   עשה קודם ומתחיל מחדש"). Since 25 Dec the first piece is kept, but the start of the next was found only when it was shorter AND began
//   differently: after a short piece its first word was lost, and a piece that began with the same words was lost whole.
import fs from 'fs';
const F = new URL('../../dev/index.html', import.meta.url), REV = process.argv.includes('--reverse');
const P = [
  [`function dctHear(s,txt,fin){
  if(s.done)return;
  txt=String(txt||'');
  /* a transcript that no longer begins the way the last one did, and is shorter, is a new one: the last one goes in first */
  var p=s.cur||'',k=Math.min(6,p.length);
  if(k&&txt.slice(0,k)!==p.slice(0,k)&&txt.length<p.length){dctCommit(s);s.cm='';}
`, `/* is b the same transcript as a, heard better or heard further: about as many words or more, and at least \`part\` of a's words in it.
   Marks do not count, and neither do spaces: a glued hearing of the same letters is the same */
function dctSame(a,b,part){
  var no=/[\\s.,!?;:"'\\u05be\\u060c\\u061f\\u3002\\u3001\\uff01\\uff1f-]+/g,la=a.replace(no,''),lb=b.replace(no,''),A,B,n=0;
  if(la&&lb.indexOf(la)===0)return true;
  A=DCT_NOSP.test(APP_LOCALE)?la.split(''):dctWords(a.replace(no,' '));B=DCT_NOSP.test(APP_LOCALE)?lb.split(''):dctWords(b.replace(no,' '));
  if(!A.length||B.length<A.length*.8)return false;
  A.forEach(function(w){var i=B.indexOf(w);if(i>=0){n++;B.splice(i,1);}});
  return n>=A.length*part;
}
function dctHear(s,txt,fin){
  if(s.done)return;
  txt=String(txt||'');
  /* after a pause Apple begins its text again from nothing. Once what was said has settled, anything that is not that text heard further
     is a new one; while she is still speaking, only a shorter text that begins differently is. The last one goes in first */
  var p=s.cur||'',k=Math.min(6,p.length),all=s.all?s.all+' '+p:'';
  if(all&&txt.length>p.length&&dctWords(txt)[0]===dctWords(all)[0]&&dctSame(all,txt,.8)){dctCommit(s);s.cm=all;s.all='';}   // the whole of it, handed over at the end
  else if(k&&(s.cur===s.cm?!dctSame(p,txt,.5):txt.slice(0,k)!==p.slice(0,k)&&txt.length<p.length)){dctCommit(s);s.cm='';s.all=all||p;}
`],
  [`  dctCommit(s);s.cm='';s.cur='';
  var now=Date.now();`, `  dctCommit(s);s.cm='';s.cur='';s.all='';
  var now=Date.now();`],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of REV ? [...P].reverse().map(([x, y]) => [y, x]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error(`expected once, found ${n}: ${a.slice(0, 90)}`); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(F, s);
console.log((REV ? 'reversed ' : 'applied ') + P.length);
