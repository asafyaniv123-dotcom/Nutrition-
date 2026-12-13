/* mealprep-star-gram: after Asaf on the phone (13 Dec, IMG_6260): "אין סיבה שיהיה כתוב ג׳ ולא גרם והכוכב לא
 * תואם את העיצוב שלנו". On top of mealprep-stars-products.mjs.
 * Grams: the product sheet and the products list write the word (גרם / g), not the abbreviation.
 * The star: no more ink outline. Off, it is pressed out of the material itself - the ground colour, lit from
 * the top corner and shaded below, like every raised thing in the app; on, it is amber light with its glow.
 * The same on the card, in the products list, on the recipe sheet's action and on the product sheet.
 * Run: node tools/patches/mealprep-star-gram.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const OFF = 'fill:var(--nu-ground,#e9e7e3);stroke:var(--nu-ground,#e9e7e3);stroke-width:2.4;stroke-linejoin:round;opacity:1;' +
  'filter:drop-shadow(-1.2px -1.2px 1px rgba(255,255,255,.95)) drop-shadow(1.5px 2px 1.6px rgba(150,140,128,.6))';
const ON = 'fill:#f6b847;stroke:#f6b847;stroke-width:2.4;stroke-linejoin:round;opacity:1;' +
  'filter:drop-shadow(0 0 5px rgba(240,169,46,.7)) drop-shadow(1px 2px 2px rgba(176,120,30,.3))';

const PAIRS = [
  [".rbx-act.on svg{stroke:#d48d16;fill:#f5b53d;filter:drop-shadow(0 0 4px rgba(240,169,46,.55))}\n",
   ".rbx-act[aria-pressed] svg{" + OFF + "}\n.rbx-act.on svg{" + ON + "}\n"],
  ["  color:var(--nu-muted);background:rgba(233,231,227,.82)}\n" +
   ".rbx-star svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.5;stroke-linejoin:round;opacity:.6}\n" +
   ".rbx-star.on svg{fill:#f5b53d;stroke:#d48d16;opacity:1;filter:drop-shadow(0 0 5px rgba(240,169,46,.65))}\n",
   "  color:var(--nu-muted)}\n" +
   ".rbx-star svg{width:22px;height:22px;" + OFF + "}\n" +
   ".rbx-star.on svg{" + ON + "}\n"],
  [".mpp-fav svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:1.6;stroke-linejoin:round}\n",
   ".mpp-fav svg{width:20px;height:20px;" + OFF + "}\n"],
  [".mpp-fav.on svg{fill:#f5b53d;stroke:#d48d16;filter:drop-shadow(0 0 4px rgba(240,169,46,.6))}\n",
   ".mpp-fav.on svg{" + ON + "}\n"],
  ["{n:Math.round(c.kcal),w:fmtGrams(100)}", "{n:Math.round(c.kcal),w:nfmt(100)+' '+_t('גרם')}"],
  ["_t('ערכים ל-{w}',{w:fmtGrams(100)})", "_t('ערכים ל-{w}',{w:nfmt(100)+' '+_t('גרם')})"],
  ["\"><i>'+gramUnit()+'</i></span></label></div>';", "\"><i>'+_t('גרם')+'</i></span></label></div>';"],
];

let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of PAIRS) {
  const from = rev ? b : a, to = rev ? a : b;
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count', n, JSON.stringify(from.slice(0, 90))); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log(rev ? 'reversed' : 'applied', PAIRS.length);
