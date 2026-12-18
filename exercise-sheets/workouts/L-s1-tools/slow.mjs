// node exercise-sheets/workouts/L-s1-tools/slow.mjs <L-s1-run> - the uniform local slowdown (Asaf, 18 Dec, on 'מהיר מדי': "a uniform
//   local slowdown, or a slower repetition from the same video"). A gate card plays w/c<n>/sent.mp4: reps_sent repetitions squeezed
//   into `sent` seconds (2 s a repetition), which is what read too fast. For every n in notes.slow = {n: seconds per repetition} the
//   clip is slowed by one uniform factor so that one repetition lasts that long - setpts only: frames are held longer, none are
//   invented (CLAUDE.md: local repair, no invented frames). The original stays beside it as sent-fast.mp4, so a second run starts
//   from it again (never slows twice). Then: node tools/sheets/workout.mjs --list=<list> --from=gate --to=gate rebuilds the page.
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process';
const RUN = process.argv[2]; if (!/^L-s1-/.test(RUN || '')) { console.error('usage: slow.mjs <L-s1-run>'); process.exit(2); }
const W = path.join('exercise-sheets/workouts', RUN, 'w'), J = (f) => JSON.parse(fs.readFileSync(path.join(W, f), 'utf8'));
const N = J('notes.json'), C = J('08-clips.json').items, FF = path.join(process.env.TEMP, 'fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const MED = path.join(process.env.TEMP, 'yt-' + RUN, 'w');
for (const [n, rep] of Object.entries(N.slow || {})) {
  const c = C.find((x) => String(x.n) === n); if (!c) { console.log(n, 'no clip - skipped'); continue; }
  const dir = path.join(MED, 'c' + n), sent = path.join(dir, 'sent.mp4'), fast = path.join(dir, 'sent-fast.mp4');
  if (!fs.existsSync(fast)) fs.copyFileSync(sent, fast);
  const reps = c.reps_sent || 1, k = (rep * reps) / c.sent;   // the new length / the old: one repetition = rep seconds
  execFileSync(FF, ['-y', '-loglevel', 'error', '-i', fast, '-an', '-vf', `setpts=${k.toFixed(4)}*PTS`, '-r', '30', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', '-movflags', '+faststart', sent]);
  console.log(`${RUN} #${n}: ${reps} reps in ${c.sent} s -> ${(c.sent * k).toFixed(2)} s (one repetition ${rep} s, x${k.toFixed(2)})`);
}
