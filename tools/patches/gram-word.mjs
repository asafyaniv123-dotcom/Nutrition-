// node tools/patches/gram-word.mjs [file] [--reverse] - grams written as a word, never "ג" or "ג׳" (Asaf, 16 Dec).
// Every gram in the app goes through fmtGrams; it now asks for one sentence, "{n} גרם", which each
// language answers with its own unit and spacing ("120g", "120 g", "120克"). The two places that
// wrote the abbreviation by hand go through it too.
import fs from 'fs';
const REV = process.argv.includes('--reverse');
const FILE = process.argv.filter((a) => !a.startsWith('--'))[2] || 'dev/index.html';
const PAIRS = [
  ["function gramUnit(){return ''+_t('ג|יחידה')+'';}\nfunction fmtGrams(n){return nfmt(n)+gramUnit();}",
   "function gramUnit(){return ''+_t('גרם|יחידה')+'';}\n/* the word, never \"ג\" (Asaf, 16 Dec): a whole sentence, so each language places its own unit */\nfunction fmtGrams(n){return _t('{n} גרם',{n:nfmt(n)});}\nfunction fmtGramsOf(n,t){return _t('{n} / {t} גרם',{n:nfmt(n),t:nfmt(t)});}"],
  ["'/'+nfmt(100)+gramUnit()", "'/'+fmtGrams(100)"],
  // a value against its target writes the unit once - '120 גרם / 155 גרם' ran into the next column
  ["fmtGrams(p)+' / '+fmtGrams(TARGETS.p)", "fmtGramsOf(p,TARGETS.p)"],
  ["fmtGrams(c)+' / '+fmtGrams(TT.c)", "fmtGramsOf(c,TT.c)"],
  ["fmtGrams(f)+' / '+fmtGrams(TT.f)", "fmtGramsOf(f,TT.f)"],
  ["fmtGrams(Math.round(b[0]))+' / '+fmtGrams(b[1])", "fmtGramsOf(Math.round(b[0]),b[1])"],
  ["return p==null?'':_t('{n} ג׳',{n:p});", "return p==null?'':fmtGrams(p);"],
];
let s = fs.readFileSync(FILE, 'utf8');
const nl = s.includes('\r\n') ? '\r\n' : '\n';
const fix = (t) => t.replace(/\r?\n/g, nl);
let bad = 0;
for (const [a0, b0] of PAIRS) {
  const [from, to] = REV ? [fix(b0), fix(a0)] : [fix(a0), fix(b0)];
  const n = s.split(from).length - 1;
  if (n !== 1) { console.log('anchor found ' + n + 'x: ' + from.slice(0, 70)); bad++; continue; }
  s = s.replace(from, () => to);
}
if (bad) { console.log(bad + ' anchors failed, nothing written'); process.exit(1); }
fs.writeFileSync(FILE, s);
console.log((REV ? 'reversed ' : 'applied ') + PAIRS.length + ' pairs to ' + FILE);
