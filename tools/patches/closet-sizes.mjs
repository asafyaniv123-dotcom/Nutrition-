/* closet-sizes: Asaf's first real garment (2 Jan). More clothes can be added from wherever one was; a crumb beside the garment goes;
 * shirts, trousers and dresses are sized from their own outline, and the hem falls over the waistband; a garment the phone already
 * lifted off its background stays clear. On top of closet-tabs (dev, not stable). Text: tools/add-keys-closet-sizes.mjs.
 * Test: node tools/test-closet-day.mjs (oneByOne, sizes). Run: node tools/patches/closet-sizes.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const P = JSON.parse(fs.readFileSync(new URL('./closet-sizes/pairs.json', import.meta.url), 'utf8'));
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of rev ? [...P].reverse().map(([a, b]) => [b, a]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 90));
  s = s.replace(a, () => b);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + P.length + ' pairs to ' + file);
