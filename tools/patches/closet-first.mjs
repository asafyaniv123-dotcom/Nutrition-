/* closet-first: an empty closet shows an example look, and each garment of their own takes the place of the one drawn there; no dress
 * button (Asaf, 31 Dec 20:38, a card; dev, not stable). The drawings are ours: assets/closet/ex-*.webp. Goes on top of closet-day.
 * Texts: tools/add-keys-closet-first.mjs. Test: node tools/test-closet-day.mjs
 * Run: node tools/patches/closet-first.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const P = JSON.parse(fs.readFileSync(new URL('./closet-first/pairs.json', import.meta.url), 'utf8'));
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of rev ? [...P].reverse().map(([a, b]) => [b, a]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 90));
  s = s.replace(a, () => b);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + P.length + ' pairs to ' + file);
