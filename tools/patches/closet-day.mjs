/* closet-day: the closet opens on one look for today, a tap swaps one garment, many pictures are added at once, and the seasons are gone
 * from every screen (Asaf, 31 Dec; approved for dev on a card, not for stable). A garment's old season tag stays on it, unread.
 * The kind of a garment comes from /garment (push-server) once /health says garment:1; until that deploy the person taps it.
 * The pairs (old text, new text) are in closet-day/pairs.json. Texts: tools/add-keys-closet-day.mjs. Test: node tools/test-closet-day.mjs
 * Run: node tools/patches/closet-day.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const P = JSON.parse(fs.readFileSync(new URL('./closet-day/pairs.json', import.meta.url), 'utf8'));
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of rev ? [...P].reverse().map(([a, b]) => [b, a]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) throw new Error(n + ' x ' + a.slice(0, 90));
  s = s.replace(a, () => b);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + P.length + ' pairs to ' + file);
