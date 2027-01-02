/* ltr-words-arrows (2 Jan): two faults a German reader saw. (1) langRepaint stopped at the open door before langStatic, so a dictionary that
 * arrived while the door was up left the home button and the nutrition tabs in Hebrew. (2) seven links that lead ON carried &#8249;: the
 * browser mirrors it by direction, so it pointed back in every language, Hebrew too. On is &#8250;, back is &#8249;, never picked by dir.
 * Run: node tools/patches/ltr-words-arrows.mjs [file] [--reverse]   Walk: app-walks/ltr-words-walk.cjs
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const ST = '  try{langStatic();}catch(e){}\n', HD = '  try{if(typeof homeDatePaint==="function")homeDatePaint();}catch(e){}\n';
const DOOR = '  /* The door first, because it is the one surface that is certainly on screen\n';
const P = [
  [ST + HD, HD],
  [DOOR, '  /* before the door, which returns: these words are in the page under it */\n' + ST + DOOR],
  ["'</b><i>'+sub+'</i></span><em>&#8249;</em></button>'", "'</b><i>'+sub+'</i></span><em>&#8250;</em></button>'"],
  ["'</b><em>'+_t('הכול')+' &#8249;</em></span>'", "'</b><em>'+_t('הכול')+' &#8250;</em></span>'"],
  ["'+_t('לוז האימונים')+' &#8249;</button></div>'", "'+_t('לוז האימונים')+' &#8250;</button></div>'"],
  ["_peopleView=\\'all\\';renderPeople()\">'+_t('הכול')+' &#8249;</button></div>'", "_peopleView=\\'all\\';renderPeople()\">'+_t('הכול')+' &#8250;</button></div>'"],
  [":_t('לא הוגדר'))+' &#8249;</em></button>'", ":_t('לא הוגדר'))+' &#8250;</em></button>'"],
  ["\n     '<em>&#8249;</em></button>'", "\n     '<em>&#8250;</em></button>'"],
  ["<span class=\"say-d\" aria-hidden=\"true\">'+(document.documentElement.dir==='rtl'?'&#8249;':'&#8250;')+'</span></button>'", "<span class=\"say-d\" aria-hidden=\"true\">&#8250;</span></button>'"],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of rev ? [...P].reverse().map(([a, b]) => [b, a]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 90));
  s = s.replace(a, () => b);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + P.length + ' pairs to ' + file);
