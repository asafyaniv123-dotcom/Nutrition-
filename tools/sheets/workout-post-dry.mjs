// node tools/sheets/workout-post-dry.mjs <workout-dir> [n ...] [--out=<dir>] [--pool=1] - the post stage of workout.mjs (postOne, the very
//   code a real run calls) on results already paid for, with no Higgsfield call at all: <workout-dir>/prod.json gives each move's
//   sent clip, factor, length and moving joints, <workout-dir>/<item.dir>/edit-raw.mp4 (else edit.mp4) is the result as it landed. Nothing in <workout-dir> is written:
//   each result is copied to <out>/p<n>/edit-raw.mp4 first. Prints, per move, what postOne decided beside what the first run decided
//   (<item.dir>/post.json, when there), and the seconds each tool took - the post stage was ~20 min a move (Asaf, 15 Dec).
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import { spawn, execFileSync } from 'node:child_process';
import { postOne } from './workout-after.mjs';
const a = process.argv.slice(2), opt = Object.fromEntries(a.filter((x) => x.startsWith('--')).map((x) => { const [k, ...v] = x.slice(2).split('='); return [k, v.join('=') || true]; }));
const [WD, ...ns] = a.filter((x) => !x.startsWith('--'));
const S = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1'));
const PY = path.join(process.env.TEMP || os.tmpdir(), 'rbg', process.platform === 'win32' ? 'Scripts/python' : 'bin/python');
const OUT = opt.out || path.join(process.env.TEMP || os.tmpdir(), 'wk-post-dry', path.basename(WD));
const pyAsync = (args) => new Promise((res, rej) => { const p = spawn(PY, ['-I', ...args]); let o = '', e = '';
  p.stdout.on('data', (d) => (o += d)); p.stderr.on('data', (d) => (e += d)); p.on('close', (c) => (c ? rej(new Error(args[0] + ': ' + e.slice(-600))) : res(o))); });
const ff = (args) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args]);
const prod = JSON.parse(fs.readFileSync(path.join(WD, 'prod.json'), 'utf8')).items.filter((i) => !ns.length || ns.includes(String(i.n)));
const N = +(opt.pool || 1); let k = 0; const rows = [];
await Promise.all(Array.from({ length: Math.min(N, prod.length) }, async () => { while (k < prod.length) { const p = prod[k++];
  const src = path.join(WD, p.dir), dir = path.join(OUT, 'p' + p.n); fs.mkdirSync(dir, { recursive: true });
  // the result as it LANDED: edit-raw.mp4 where the first run kept it (its edit.mp4 is then already fixed - 2 and 12, unflipped)
  const got = ['edit-raw.mp4', 'edit.mp4'].map((x) => path.join(src, x)).find((x) => fs.existsSync(x));
  if (!got) { rows.push({ n: p.n, skip: 'no edit.mp4' }); continue; }
  fs.copyFileSync(got, path.join(dir, 'edit-raw.mp4'));
  const it = { n: p.n, sent: p.sent_file || path.join(src, 'sent.mp4'), sent_s: p.sent, factor: p.factor, len: p.len, moving: p.moving, reps_sent: p.reps_sent || 1, kb: !!p.kb, alt: !!p.alt, under: !!p.under };   // the item as a real run builds it (post-dry-full.mjs)
  const t0 = Date.now(); let r;
  try { r = await postOne(it, dir, { S, pyAsync, ff }); } catch (e) { rows.push({ n: p.n, error: String(e.message).slice(0, 300) }); continue; }
  r.wall = +((Date.now() - t0) / 1000).toFixed(1);
  const was = fs.existsSync(path.join(src, 'post.json')) ? JSON.parse(fs.readFileSync(path.join(src, 'post.json'), 'utf8')) : null;
  rows.push({ n: p.n, verdict: r.verdict, figures: r.figures.flag ? 'FLAG' : 'ok', jumps: r.jumps.map((j) => `${j.kind}@${j.frame}`).join(' '), unflip: r.unflip, loop: `${r.loop.tool} r${r.loop.r} ${r.loop.len}s`,
    was: was ? { verdict: was.verdict || (was.check && was.check.verdict), loop: was.loop && (was.loop.tool || was.loop.mode) } : null, took: r.took, wall: r.wall });
  console.log(JSON.stringify(rows[rows.length - 1]));
} }));
fs.writeFileSync(path.join(OUT, 'dry.json'), JSON.stringify(rows.sort((x, y) => x.n - y.n), null, 1));
console.log('written', path.join(OUT, 'dry.json'));
