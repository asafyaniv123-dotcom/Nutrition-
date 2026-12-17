// node tools/patches/decide-from-since.mjs [--reverse] - workout-after.mjs decisions(): with notes.decide_from, his click is
//   compared to the publish time of the page he clicked on (decide_from.page_at), not to this run's own gate page. 17 Dec: the
//   12 alternative's run re-made its gate page at 09:56 (a cover added after his decision), and his sb3 click of 09:46 - on a
//   page published 09:22 - read as 'older than the page'. Without page_at nothing changes (the run's own page time).
import fs from 'node:fs';
const F = 'tools/sheets/workout-after.mjs', rev = process.argv.includes('--reverse');
const A = "  if (!(j.at > since)) { c.log('  the saved ' + page + ' decision (' + j.at + ') is older than the page (' + since + ')";
const B = "  const since_ = DF && page === 'gate' && DF.page_at ? DF.page_at : since;   // the page he clicked on (decide_from.page_at)\n" +
  "  if (!(j.at > since_)) { c.log('  the saved ' + page + ' decision (' + j.at + ') is older than the page (' + since_ + ')";
let s = fs.readFileSync(F, 'utf8'); const [from, to] = rev ? [B, A] : [A, B];
if (s.split(from).length !== 2) throw new Error('anchor not found exactly once - ' + (rev ? 'not applied?' : 'already applied?'));
fs.writeFileSync(F, s.replace(from, to)); console.log(rev ? 'reversed' : 'applied');
