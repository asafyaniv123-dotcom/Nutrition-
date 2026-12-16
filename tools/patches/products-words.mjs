// node tools/patches/products-words.mjs [--reverse] - the products page in words (Asaf, 16 Dec: "at the end: a products page with
//   buttons in words"), built by tools/sheets/products-page.mjs. Applies on top of pilot-notes.mjs. The old page body (from the
//   kit to the closing template) is cut between two anchors and kept beside this patch (products-words.orig.txt), so --reverse
//   puts it back byte for byte. The verdict lines above it stay: they are the stage file's record, the page says them in words.
import fs from 'node:fs'; import path from 'node:path';
const REV = process.argv.includes('--reverse'), HERE = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const ORIG = path.join(HERE, 'products-words.orig.txt');
const F = 'tools/sheets/workout-after.mjs';
const A = "    const kit = reviewKit('products-' + ID, ID, { post: `/review/d/${ID}/products`, init, version: at });\n", Z = '${body}${kit.bar}${kit.js}`;\n';
const NEW = "    const G = productsHtml({ ID, prod, posts, match, notes, EQ, esc, put, reviewKit, at, dl, CSS, WK, verdict, init, ff });   // products-page.mjs\n" +
  "    const html = G.html, ex = prod.items.filter((i) => G.recNo.includes(i.n));\n";
const IMP = ["import { dupCheck } from './workout-dups.mjs';", "import { dupCheck } from './workout-dups.mjs'; import { productsHtml } from './products-page.mjs';"];
let s = fs.readFileSync(F, 'utf8'); const CR = s.includes('\r\n'); s = s.replace(/\r\n/g, '\n');
const one = (x, y) => { const k = s.split(x).length - 1; if (k !== 1) throw new Error(`${k} matches: ${x.slice(0, 70)}`); s = s.replace(x, () => y); };
if (!REV) {
  const i = s.indexOf(A), j = s.indexOf(Z, i); if (i < 0 || j < 0 || s.indexOf(A, i + 1) >= 0) throw new Error('anchors');
  fs.writeFileSync(ORIG, s.slice(i, j + Z.length));
  s = s.slice(0, i) + NEW + s.slice(j + Z.length); one(IMP[0], IMP[1]);
} else {
  const i = s.indexOf(NEW); if (i < 0) throw new Error('not applied');
  s = s.slice(0, i) + fs.readFileSync(ORIG, 'utf8') + s.slice(i + NEW.length); one(IMP[1], IMP[0]);
}
fs.writeFileSync(F, CR ? s.replace(/\n/g, '\r\n') : s); console.log(REV ? 'reversed' : 'applied');
