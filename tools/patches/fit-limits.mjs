/* fit-limits: what hurts now steers the program builder (30 Nov; Asaf chose option B: "the program
 * prefers other exercises, and keeps a loading one only when it has no substitute").
 * Since 12 Oct the limits question promised it hid nothing - recorded, so she knows what to watch. It
 * still hides nothing: the picker, the library and her own programs are untouched. What changes is the
 * builder's ORDER. Within a muscle, an exercise that loads a joint she marked goes behind every other
 * candidate, so it is chosen only when nothing else can fill the slot. The two sentences that made the
 * old promise now say the new one.
 * GEN_LIMIT is a conservative list by exercise id, from common contraindications: deep or jumping knee
 * flexion for the knee; loaded spinal flexion, heavy hinges and twisting for the lower back; overhead and
 * deep-stretch pressing for the shoulder; loaded wrist extension for elbow or wrist; shrugs, crunches and
 * inversions for the neck; maximal, isometric and sprint efforts for heart or blood pressure.
 * Run: node tools/patches/fit-limits.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const L = {
  knee: 'x128 x129 x134 x137 x138 x140 x141 x142 x144 x147 x156 x173 x220 x221 x229 x230 x231 x323 x324 x351 x352',
  low: 'x41 x42 x43 x53 x57 x58 x59 x66 x68 x71 x77 x128 x129 x149 x151 x163 x167 x186 x187 x190 x191 x194 x198 x199 x203 x204 x208 x225 x226 x227 x228 x231 x252 x259 x264 x316 x317 x327 x328 x329 x330 x331 x336 x337',
  shldr: 'x12 x13 x22 x23 x24 x29 x36 x71 x72 x73 x75 x76 x77 x89 x90 x93 x114 x115 x117 x118 x191 x225 x227 x228 x243 x244 x249',
  wrist: 'x18 x20 x21 x22 x23 x93 x94 x105 x106 x112 x113 x117 x118 x121 x123 x124 x125 x129 x194 x195 x225 x226 x227 x228 x243 x248 x250 x264',
  neck: 'x60 x61 x62 x63 x93 x182 x186 x187 x198 x225 x228 x233 x243',
  heart: 'x23 x31 x57 x58 x59 x93 x148 x193 x214 x220 x221 x222 x223 x225 x226 x227 x228',
};
const map = '{' + Object.entries(L).map(([k, v]) => k + ":'" + v + "'").join(',\n  ') + '}';

const PAIRS = [
  [`function genPick(opt){
  opt=opt||{};`,
   `/* WHAT HURTS NOW (30 Nov, option B): exercises that load a joint she marked, by id. The builder puts
   them behind every other candidate for the muscle; it never removes them. */
var GEN_LIMIT=${map};   // i18n-exempt: limit keys and exercise ids
function genLimitSet(){
  var l=((typeof fitMe==='function'&&fitMe().limits)||[]),s={},i,j,ids;
  for(i=0;i<l.length;i++){ids=(GEN_LIMIT[l[i]]||'').split(' ');for(j=0;j<ids.length;j++)if(ids[j])s[ids[j]]=1;}
  return s;
}
function genPick(opt){
  opt=opt||{};`],
  [`    var av=opt.avoid||[];
    cands.sort(function(a,b){return (av.indexOf(a.n)>=0)-(av.indexOf(b.n)>=0)||pos(a)-pos(b);});`,
   `    var av=opt.avoid||[],lim=genLimitSet();
    cands.sort(function(a,b){return (lim[a.id]?1:0)-(lim[b.id]?1:0)||(av.indexOf(a.n)>=0)-(av.indexOf(b.n)>=0)||pos(a)-pos(b);});`],
  [`  if(k==='limits')return ''+_t('לא כדי להסתיר תרגילים — כדי שיהיה רשום, ושתדע למה לשים לב.')+'';`,
   `  if(k==='limits')return ''+_t('התוכנית תעדיף תרגילים שלא מעמיסים על זה, ותשאיר תרגיל כזה רק כשאין לו תחליף.')+'';`],
  [`      h+='<div class="gn-s">'+_t('רשום, ולא מסתיר שום תרגיל. אם משהו ברשימה לא מתאים לך — תחליף אותו.')+'</div>';`,
   `      h+='<div class="gn-s">'+_t('התוכנית מעדיפה תרגילים שלא מעמיסים על זה. אם בכל זאת משהו לא מתאים לך — תחליף אותו.')+'</div>';`],
  [`      if(ln.length){
        h+='<div class="gn-s">'+esc(ln.join(' \\u00b7 '))+'</div>';
      }`,
   `      if(ln.length){
        h+='<div class="gn-s">'+esc(ln.join(' \\u00b7 '))+'</div>';
        h+='<div class="gn-s">'+_t('התוכנית מעדיפה תרגילים שלא מעמיסים על זה. אם בכל זאת משהו לא מתאים לך — תחליף אותו.')+'</div>';
      }`],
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
