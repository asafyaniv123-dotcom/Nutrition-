// node tools/patches/tmz-eq-icons.mjs [--undo] - the porcelain icons Asaf approved (19 Dec, L-s1-gen/icons-result, all six 'להכניס ל-dev'),
// and the two picker items he asked for with them (19 Dec, 13:17): BOSU (17 exercises tagged 'BOSU' that no picker item could reach) and
// the dip station ('מתקן מקבילים': x22, x23, x117 after the re-tag of rule 13). Mini-band, sliders and chair stop drawing the line icon.
// The labels are the library's own equipment tags; only the bench's is new (tools/add-keys-hyper.mjs). Asaf, 19 Dec 15:10: the back-extension bench
// gets its item too (x65, x66, x67, x312, x317 re-tagged by tools/fix-eq-tags-hyper.mjs), and the gym has it. Exact anchors; reverses.
import fs from 'fs';
const F = 'dev/index.html', UNDO = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8');
const E = [
  ["['miniband',['מיני-בנד']],['sliders',['סליידרים']],['chair',['כיסא','משטח מוגבה']]];   // i18n-exempt: stored keys and the library's equipment tags, compared; in the comp's order, right to left",
   "['miniband',['מיני-בנד']],['sliders',['סליידרים']],['chair',['כיסא','משטח מוגבה']],['bosu',['BOSU']],['dips',['מתקן מקבילים']],['hyper',['ספסל הרמת גב']]];   // i18n-exempt: stored keys and the library's equipment tags, compared; in the comp's order, right to left"],
  ["if(k==='miniband')return _t('מיני-בנד');if(k==='sliders')return _t('סליידרים');if(k==='chair')return _t('כיסא');return _t('משקולות קרסול');",
   "if(k==='miniband')return _t('מיני-בנד');if(k==='sliders')return _t('סליידרים');if(k==='chair')return _t('כיסא');\n  if(k==='bosu')return _t('BOSU');if(k==='dips')return _t('מתקן מקבילים');if(k==='hyper')return _t('ספסל הרמת גב');return _t('משקולות קרסול');"],
  ["/* a kit item with no porcelain picture yet draws its line icon in the picture's box (17 Dec) */\nvar TMZ_NOPIC={miniband:'מיני-בנד',sliders:'סליידרים',chair:'כיסא'};   // i18n-exempt: icon lookup keys",
   "/* a kit item with no porcelain picture yet draws its line icon in the picture's box (17 Dec); since 19 Dec every item has one */\nvar TMZ_NOPIC={};"],
  ["'מתקן מקבילים','משטח מוגבה','גלגל בטן','כלוב'],   // i18n-exempt: library equipment keys, compared against q and never shown",
   "'מתקן מקבילים','משטח מוגבה','גלגל בטן','כלוב','ספסל הרמת גב'],   // i18n-exempt: library equipment keys, compared against q and never shown"],
];
const EOL = s.includes('\r\n') ? '\r\n' : '\n', L = (t) => t.replace(/\n/g, EOL);
let n = 0;
for (const [a0, b0] of E) {
  const [a, b] = UNDO ? [L(b0), L(a0)] : [L(a0), L(b0)];
  const c = s.split(a).length - 1;
  if (c !== 1) { console.error('anchor found ' + c + ' times: ' + a.slice(0, 80)); process.exit(1); }
  s = s.replace(a, () => b); n++;
}
fs.writeFileSync(F, s);
console.log((UNDO ? 'undone ' : 'applied ') + n + ' edits');
