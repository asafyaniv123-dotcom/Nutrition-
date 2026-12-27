// node post-batch.mjs <runs-added.json> - results that were produced from a batch<N>-send/jobs.json outside workout.mjs: record them in every run's
//   runs.json (job, url, charged, note; so nothing produces them again) and run the normal post stage (postOne of workout-after.mjs), one at a time.
//   No Higgsfield call but the download of a finished result. A result already in post-items.json is skipped.
import fs from 'node:fs'; import path from 'node:path'; import { spawn, execFileSync } from 'node:child_process';
import { postOne } from '../../../tools/sheets/workout-after.mjs';
const T = process.env.TEMP, S = path.resolve('tools/sheets'), PY = path.join(T, 'rbg/Scripts/python'), W = 'exercise-sheets/workouts/', J = (f, d) => (d !== undefined && !fs.existsSync(f) ? d : JSON.parse(fs.readFileSync(f, 'utf8')));
const pyAsync = (a) => new Promise((res, rej) => { const p = spawn(PY, ['-I', '-X', 'utf8', ...a]); let o = '', e = ''; p.stdout.on('data', (d) => (o += d)); p.stderr.on('data', (d) => (e += d)); p.on('close', (c) => (c ? rej(new Error(a[0] + ': ' + e.slice(-600))) : res(o))); });
const ff = (a) => execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...a]);
const add = J(process.argv[2]);
for (const r of add.items) { const f = `${W}${r.run}/w/runs.json`, runs = J(f, {}); const { run, n, ...rest } = r; runs[n] = { ...(runs[n] || {}), ...rest, batch: add.batch }; fs.writeFileSync(f, JSON.stringify(runs, null, 1) + '\n'); }
for (const r of add.items) { if (!r.url) { console.log(r.run, r.n, 'no result:', r.status); continue; }
  const w = `${W}${r.run}/w/`, pf = w + 'post-items.json', posts = J(pf, {}); if (posts[r.n] && (posts[r.n].at || '') > '2026-12-27') continue;
  const pick = (f) => J(w + f).items.find((i) => i.n === r.n), it = pick('04-match.json'), cl = pick('08-clips.json'), b = pick('05-ranges.json').best, notes = J(w + 'notes.json');
  const dir = path.join(T, 'yt-' + r.run, 'w', 'p' + r.n), raw = path.join(dir, 'edit-raw.mp4'); fs.mkdirSync(dir, { recursive: true });
  if (!fs.existsSync(raw)) execFileSync('node', [path.join(S, 'hf-download.mjs'), r.url, raw], { stdio: 'ignore' });
  const item = { n: r.n, sent: cl.sentF, sent_s: cl.sent, reps_sent: cl.reps_sent || 1, factor: cl.pace_factor || cl.factor, len: cl.pace || cl.len, kb: it.kinds.includes('kettlebell'), alt: false, under: false, moving: (notes.moving || {})[r.n] || b.moving };
  try { posts[r.n] = { ...(await postOne(item, dir, { S, pyAsync, ff })), at: new Date().toISOString() }; fs.writeFileSync(pf, JSON.stringify(posts, null, 1) + '\n');
    const P = posts[r.n]; console.log(r.run, r.n, P.verdict, JSON.stringify(P.why), 'figures', P.figures.flag, 'jumps', P.jumps.length, 'loop', JSON.stringify({ r: P.loop.r, len: P.loop.len, span: P.loop.span, reps: P.reps && (P.reps.reps ?? P.reps.error) })); } catch (e) { console.log(r.run, r.n, 'ERROR', String(e.message).slice(0, 500)); } }
