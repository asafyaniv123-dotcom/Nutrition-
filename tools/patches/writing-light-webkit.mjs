/* The writing light on the iPhone: the stone stayed at the START of the line while the text grew
 * (Asaf, 12 Dec, IMG_6213). rflEnd read the end of the text from an empty marker after it, and WebKit lays
 * that marker at the start of a right-to-left paragraph; Chrome does not, so the Chrome walk passed. It now
 * reads the last word's own box. Reproduced and checked in Playwright's WebKit.
 *   node tools/patches/writing-light-webkit.mjs [file]            apply
 *   node tools/patches/writing-light-webkit.mjs [file] --reverse  undo */
import fs from 'fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const PAIRS = [
 [
  "function rflEnd(t){\n  var cs=getComputedStyle(t),m=document.createElement('div');\n  ['fontFamily','fontSize','fontWeight','fontStyle','letterSpacing','wordSpacing','lineHeight','paddingTop','paddingRight','paddingBottom','paddingLeft',\n   'borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth','boxSizing','direction','textAlign','unicodeBidi','textIndent','tabSize']\n   .forEach(function(k){m.style[k]=cs[k];});\n  m.style.position='absolute';m.style.visibility='hidden';m.style.top='0';m.style.left='-9999px';\n  m.style.width=t.offsetWidth+'px';m.style.whiteSpace='pre-wrap';m.style.overflowWrap='break-word';m.style.borderStyle='solid';\n  var v=t.value.replace(/\\s+$/,'');\n  m.textContent=v;var k=document.createElement('span');k.textContent='​';m.appendChild(k);\n  document.body.appendChild(m);\n  var mr=m.getBoundingClientRect(),r=k.getBoundingClientRect();\n  /* unicode-bidi:plaintext: the paragraph runs the way its first strong letter does */\n  var first=v.match(/[A-Za-zÀ-ɏͰ-ϿЀ-ӿ֐-ࣿ぀-鿿]/);\n  var rtl=first?/[֐-ࣿ]/.test(first[0]):cs.direction==='rtl';\n  var out={x:r.left-mr.left,line:Math.max(0,Math.floor((r.top-mr.top-parseFloat(cs.paddingTop))/parseFloat(cs.lineHeight))),rtl:rtl,empty:!v};\n  m.remove();return out;\n}\n",
  "function rflEnd(t){\n  var cs=getComputedStyle(t),m=document.createElement('div');\n  ['fontFamily','fontSize','fontWeight','fontStyle','letterSpacing','wordSpacing','lineHeight','paddingTop','paddingRight','paddingBottom','paddingLeft',\n   'borderTopWidth','borderRightWidth','borderBottomWidth','borderLeftWidth','boxSizing','direction','textAlign','unicodeBidi','textIndent','tabSize']\n   .forEach(function(k){m.style[k]=cs[k];});\n  m.style.position='absolute';m.style.visibility='hidden';m.style.top='0';m.style.left='-9999px';\n  m.style.width=t.offsetWidth+'px';m.style.whiteSpace='pre-wrap';m.style.overflowWrap='break-word';m.style.borderStyle='solid';\n  var v=t.value.replace(/\\s+$/,''),cut=v.search(/\\S+$/);\n  /* the end is read from the LAST WORD's own box, not from a marker after it: WebKit lays an empty\n     marker at the end of a right-to-left paragraph on the line's START, so on the iPhone the stone sat\n     where the line began (12 Dec) */\n  var w=document.createElement('span');\n  m.textContent=cut>0?v.slice(0,cut):'';w.textContent=cut>=0?v.slice(cut):'\\u200b';m.appendChild(w);\n  document.body.appendChild(m);\n  /* unicode-bidi:plaintext: the paragraph runs the way its first strong letter does */\n  var first=v.match(/[A-Za-z\\u00c0-\\u024f\\u0370-\\u03ff\\u0400-\\u04ff\\u0590-\\u08ff\\u3040-\\u9fff]/);\n  var rtl=first?/[\\u0590-\\u08ff]/.test(first[0]):cs.direction==='rtl';\n  var mr=m.getBoundingClientRect(),rs=w.getClientRects(),r=rs.length?rs[rs.length-1]:w.getBoundingClientRect(),ex=rtl?r.left:r.right;\n  /* a word that mixes directions comes back as several boxes on its line: take the far one */\n  for(var ri=0;ri<rs.length;ri++)if(Math.abs(rs[ri].top-r.top)<4)ex=rtl?Math.min(ex,rs[ri].left):Math.max(ex,rs[ri].right);\n  var out={x:ex-mr.left,line:Math.max(0,Math.floor((r.top+r.height/2-mr.top-parseFloat(cs.paddingTop))/parseFloat(cs.lineHeight))),rtl:rtl,empty:!v};\n  m.remove();return out;\n}\n"
 ]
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
