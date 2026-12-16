// node tools/sheets/ve-replace.mjs <id> <loop.mp4> <page> [--dry] - a new demo IN PLACE of an existing one, dev only (Asaf, 16 Dec, cmp5:
//   "the new demo goes in place of the old, in the same x; no new exercise; bump the file's version so a phone that kept the old one
//   fetches the new"). ve-ship.mjs refuses an id that already has a demo - on purpose; this is the one path that replaces.
//   Refuses unless the id is already in dev's EX_DEMO. Bumps its number (x68:1 -> x68:2: the app appends ?v=2 to the mp4), copies the
//   loop over assets/exdemo/<id>.mp4, records the old file's size and md5 in progress.json (status 'dev', replaced[]).
//   Stable is untouched: it serves stable/assets/exdemo/ and its own EX_DEMO until a release.
//   Does NOT touch EX_GUIDE: a guide is measured on the frames (tools/sheets/guide-sheet.mjs) and written by hand, like x167.
//   Run from the repo root.
import fs from 'node:fs'; import crypto from 'node:crypto';
const [ID, SRC, PAGE] = process.argv.slice(2).filter((a) => !a.startsWith('--')), DRY = process.argv.includes('--dry');
if (!/^x\d+$/.test(ID || '') || !SRC || !PAGE) throw new Error('usage: ve-replace.mjs <id> <loop.mp4> <page> [--dry]');
if (!fs.existsSync(SRC)) throw new Error('no ' + SRC);
const F = 'dev/index.html', s = fs.readFileSync(F, 'utf8'), a = s.indexOf('var EX_DEMO={'), b = s.indexOf('};', a);
if (a < 0 || b < 0) throw new Error('no EX_DEMO in ' + F);
const tail = s.slice(a, b), re = new RegExp('([{,\\s]' + ID + ':)(\\d+)'), m = tail.match(re);
if (!m) throw new Error(ID + ' has no demo in dev - use ve-ship.mjs');
if ((tail.match(new RegExp('[{,\\s]' + ID + ':', 'g')) || []).length !== 1) throw new Error(ID + ' appears more than once in EX_DEMO');
const v = +m[2] + 1, dst = `assets/exdemo/${ID}.mp4`;
const md5 = (f) => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex');
if (fs.existsSync(dst) && md5(dst) === md5(SRC)) throw new Error(ID + ': the new loop is byte-identical to the current one');
const out = s.slice(0, a) + tail.replace(re, (x, p) => p + v) + s.slice(b);
if (out.length !== s.length + String(v).length - m[2].length) throw new Error('unexpected edit size');
// reversal: putting the old number back returns the file byte for byte
const back = out.slice(0, a) + out.slice(a, out.indexOf('};', a)).replace(re, (x, p) => p + m[2]) + out.slice(out.indexOf('};', a));
if (back !== s) throw new Error('the version bump does not reverse byte for byte');
console.log(`${ID}: EX_DEMO ${m[2]} -> ${v}; ${dst} (${fs.existsSync(dst) ? fs.statSync(dst).size : 0} B) <- ${SRC} (${fs.statSync(SRC).size} B)`);
if (DRY) process.exit(0);
const old = fs.existsSync(dst) ? { size: fs.statSync(dst).size, md5: md5(dst) } : null;
fs.writeFileSync(F, out); fs.copyFileSync(SRC, dst);
const P = 'exercise-sheets/progress.json', p = JSON.parse(fs.readFileSync(P, 'utf8')), r = p[ID] || { id: ID };
r.replaced = [...(r.replaced || []), { date: new Date().toISOString().slice(0, 10), version: v, old, page: PAGE }];
p[ID] = Object.assign(r, { status: r.status === 'done' ? 'done (stable: old demo until a release)' : 'dev', page: PAGE });
fs.writeFileSync(P, JSON.stringify(p, null, 2) + '\n');
console.log('replaced', ID, 'in dev, version', v);
