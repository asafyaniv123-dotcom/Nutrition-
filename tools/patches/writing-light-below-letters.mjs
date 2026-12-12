/* The writing light hangs BELOW the letters (Asaf, 12 Dec, IMG_6215: "הוא קצת מסתיר את האות עצמה"). The
 * stone sat on the ruled line with its body above it, reaching the bottom of the letters; it now hangs
 * 6px lower, so its slit lies on the line where the light starts and its top clears even a final nun.
 *   node tools/patches/writing-light-below-letters.mjs [file]            apply
 *   node tools/patches/writing-light-below-letters.mjs [file] --reverse  undo */
import fs from 'fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const PAIRS = [
 ["var RFL_SRC={w:39.1,h:19.6,line:14};",
  "var RFL_SRC={w:39.1,h:19.6,line:8};   /* line: how far above its bottom edge the stone's slit is, in px - its body hangs under the ruled line, clear of the letters */"]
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
