/* closet-buttons: the closet's orange main button becomes the app's own, porcelain with the light under it (Asaf, 2 Jan: "no part of the
 * app has an orange button"), and the 'example' tag is pressed in, like the one in the recipes. CSS only, on top of closet-sizes (dev,
 * not stable). Run: node tools/patches/closet-buttons.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const P = JSON.parse(fs.readFileSync(new URL('./closet-buttons/pairs.json', import.meta.url), 'utf8'));
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of rev ? [...P].reverse().map(([a, b]) => [b, a]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 90));
  s = s.replace(a, () => b);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + P.length + ' pairs to ' + file);
