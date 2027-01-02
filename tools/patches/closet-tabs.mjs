/* closet-tabs: the closet is three short screens (today, the clothes, the saved looks), with a shorter garment card and an easier
 * "what is this" (Asaf, 31 Dec 21:14, a card; dev, not stable). No ability left. Goes on top of closet-first.
 * Texts: tools/add-keys-closet-tabs.mjs. Test: node tools/test-closet-day.mjs
 * Run: node tools/patches/closet-tabs.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const P = JSON.parse(fs.readFileSync(new URL('./closet-tabs/pairs.json', import.meta.url), 'utf8'));
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of rev ? [...P].reverse().map(([a, b]) => [b, a]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 90));
  s = s.replace(a, () => b);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + P.length + ' pairs to ' + file);
