/* beem-proof-sonnet: Mip's proofreader moves to Sonnet 5.5 (11 Dec; Asaf: "מאושר להעביר ל-Sonnet 5.5").
 * Measured in aaecbd5 on the same 56 drafts: the only proofreader that changed no label and no place,
 * at $0.0035 an answer and 1.6 s median. Mip's own answer stays on Haiku 4.5. A test request may still
 * name h45 or h55 to compare.
 * Run: node tools/patches/beem-proof-sonnet.mjs [file] [--reverse]   (file defaults to push-server/src/worker.js)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'push-server/src/worker.js';

const PAIRS = [
  [`  const pm = BEEM_PROOF_MODELS[(test && test.proof) || 'h45'] || BEEM_PROOF_MODELS.h45;`,
   `  const pm = BEEM_PROOF_MODELS[(test && test.proof) || 's55'] || BEEM_PROOF_MODELS.s55;`],
  [`        ? { proof: String((b && b.proof) || 'h45') } : null;`,
   `        ? { proof: String((b && b.proof) || 's55') } : null;`],
  [`/* THE PROOFREADER. Same model, temperature 0, one job;`,
   `/* THE PROOFREADER. Sonnet 5.5 since 11 Dec (measured against Haiku 4.5 and 5.5 in aaecbd5), one job;`],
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
