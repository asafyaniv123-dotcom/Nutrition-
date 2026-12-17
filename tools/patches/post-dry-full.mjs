// usage: node tools/patches/post-dry-full.mjs [--reverse]
// workout-post-dry.mjs hands postOne the item as a real run builds it (workout-after.mjs line ~127): reps_sent, kb, alt, under - it
//   passed only n/sent/factor/len/moving, so a result sent with 2-3 reps (every one since 16 Dec) took the single-rep path, which is
//   not the code that ran. Found 17 Dec walking the posture fix on L-l100-w1 8/12/20/21.
import fs from 'node:fs';
const F = 'tools/sheets/workout-post-dry.mjs', REV = process.argv.includes('--reverse');
let s = fs.readFileSync(F, 'utf8'); const NL = s.includes('\r\n') ? '\r\n' : '\n';
const P = [[`  const it = { n: p.n, sent: path.join(src, 'sent.mp4'), sent_s: p.sent, factor: p.factor, len: p.len, moving: p.moving };`,
  `  const it = { n: p.n, sent: p.sent_file || path.join(src, 'sent.mp4'), sent_s: p.sent, factor: p.factor, len: p.len, moving: p.moving, reps_sent: p.reps_sent || 1, kb: !!p.kb, alt: !!p.alt, under: !!p.under };   // the item as a real run builds it (post-dry-full.mjs)`]];
for (const [a, b] of P) { const [x, y] = (REV ? [b, a] : [a, b]).map((z) => z.replace(/\r?\n/g, NL)); const k = s.split(x).length - 1; if (k !== 1) throw new Error(`anchor x${k}: ${x.slice(0, 60)}`); s = s.replace(x, () => y); }
fs.writeFileSync(F, s); console.log(REV ? 'reversed' : 'applied', P.length);
