// The clips and the exact calls of a batch, for whoever runs them: node send-jobs.mjs <out-dir> <run:n> ...   (free: files only, no call)
//   copies every clip's full-quality sent.mp4 as <run>-<n>.mp4 and writes jobs.json; the prompt is promptFor of workout-after.mjs, the one the prod stage sends
import fs from 'node:fs'; import path from 'node:path'; import os from 'node:os'; import crypto from 'node:crypto';
import { promptFor } from '../../../tools/sheets/workout-after.mjs';
const [out, ...ids] = process.argv.slice(2), W = 'exercise-sheets/workouts', rd = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const EQ = rd('tools/sheets/equipment.json'), miss = [], jobs = [];
fs.mkdirSync(out, { recursive: true });
for (const id of ids) {
  const [run, x] = id.split(':'), n = +x, w = `${W}/${run}/w/`, notes = rd(w + 'notes.json');
  const pick = (f) => rd(w + f).items.find((i) => i.n === n), it = pick('04-match.json'), cl = pick('08-clips.json'), b = pick('05-ranges.json').best || (notes.range || {})[n] || {};
  const prompt = promptFor(it, cl, notes, EQ, miss);
  const ref = (notes.ref || {})[n] || (b.posture === 'standing' ? (b.facing === 'side' ? 'figure-standing-side.png' : 'figure-standing.png') : 'figure-floor.png');
  const src = path.join(os.tmpdir(), `yt-${run}`, 'w', 'c' + n, 'sent.mp4'), file = `${run}-${n}.mp4`, buf = fs.readFileSync(src);
  fs.copyFileSync(src, path.join(out, file));
  jobs.push({ id: `${run}-${n}`, label: it.label, video: `${out}/${file}`, video_sha256: crypto.createHash('sha256').update(buf).digest('hex'), video_bytes: buf.length,
    duration_s: cl.sent, repetitions: cl.reps_sent || 1, reference_image: 'exercise-sheets/ve-ref/' + ref, prompt,
    params: { model: 'kling_4_0_flash', mode: 'video-edit', resolution: '720p', aspect_ratio: 'auto', duration: cl.duration }, audio: 'the model has no audio parameter (schema read 27 Dec); the clips carry no sound track',
    medias: [{ role: 'video_references', file: `${out}/${file}` }, { role: 'image_references', file: 'exercise-sheets/ve-ref/' + ref }], expected_credits: cl.est });
}
if (miss.length) { console.error('refused:\n  ' + miss.join('\n  ')); process.exit(1); }
fs.writeFileSync(path.join(out, 'jobs.json'), JSON.stringify({ expected_total: jobs.reduce((s, j) => s + j.expected_credits, 0), rule: 'estimate_video_cost with the real input before each call; one call per clip, no retry; stop and report when an estimate is above 10', jobs }, null, 1) + '\n');
for (const j of jobs) console.log(j.id, j.reference_image, j.video_bytes, '\n  ' + j.prompt + '\n');
