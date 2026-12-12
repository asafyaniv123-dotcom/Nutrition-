/* The writing light sits UNDER the word being written, not just past it (Asaf, 12 Dec, IMG_6214: "לא
 * מתחת למילה שנכתבת בדיוק וקצת לפני"). rflEnd also returns the centre of the last word's box on its line,
 * and the stone is centred there; still clamped inside the note and off the corner mic.
 *   node tools/patches/writing-light-under-word.mjs [file]            apply
 *   node tools/patches/writing-light-under-word.mjs [file] --reverse  undo */
import fs from 'fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';
const PAIRS = [
 ["  for(var ri=0;ri<rs.length;ri++)if(Math.abs(rs[ri].top-r.top)<4)ex=rtl?Math.min(ex,rs[ri].left):Math.max(ex,rs[ri].right);\n  var out={x:ex-mr.left,",
  "  var wl=r.left,wr=r.right;\n  for(var ri=0;ri<rs.length;ri++)if(Math.abs(rs[ri].top-r.top)<4){ex=rtl?Math.min(ex,rs[ri].left):Math.max(ex,rs[ri].right);wl=Math.min(wl,rs[ri].left);wr=Math.max(wr,rs[ri].right);}\n  var out={x:ex-mr.left,wc:(wl+wr)/2-mr.left,"],
 [":e.x+(e.rtl?-1:1)*(4+hw);",
  ":e.wc;"]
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
