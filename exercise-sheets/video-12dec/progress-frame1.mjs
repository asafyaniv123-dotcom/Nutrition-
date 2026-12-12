// node exercise-sheets/video-12dec/progress-frame1.mjs - records frame 1 of the five video exercises in progress.json (12 Dec, 1 credit
//   each). Refs approved by Asaf ("הכל מאושר להתחלה לעבודה"), with two rules: a circling move gets a reference per station (x365),
//   a one-sided move is generated once and mirrored for free (x374). PASS -> stage-a (waiting for approval by name on
//   video-12dec/review-frame1.html); FAIL -> stage-a-fail with the second-try prompt written and waiting for his OK on the credit.
import fs from 'node:fs';
const F = 'exercise-sheets/progress.json';
const P = JSON.parse(fs.readFileSync(F, 'utf8'));
const E = {
  x360: { job: '0daf3f96-8b57-40d3-bc07-ad3f874333d3', ok: false, note: 'pose-parity FAIL by hand (support hand 0.17, ankles 0.12-0.13): camera lower and from the side, stance too long. Retry prompt prompt-frame1-r2.txt (ref-gate PASS) waits for his OK.' },
  x365: { job: '05015b97-94a1-46fb-aa5f-bdf1193fa62c', ok: true, row: 'full circle, four stations (lap, left ear, behind head, right ear) - ref-circle.png, one frame per station, gif-seq', note: 'all gates PASS (parity by hand, all within 0.065).' },
  x368: { job: '15b77cdc-5c66-4bed-92e8-41f0f18b5de9', ok: false, note: 'pose-parity FAIL by hand (shoulder 0.089): torso 23 deg against 35, head tipped back. Retry prompt prompt-frame1-r2.txt (ref-gate PASS) waits for his OK.' },
  x374: { job: 'a78db932-870c-4938-b64f-cba1fe0412ba', ok: true, row: 'one side generated; the other side is a free horizontal flip of the finished frames; loop start -> side A -> start -> side B', note: 'all gates PASS (tone after a free blur sigma 3).' },
  x378: { job: '9ab57976-0805-4107-a5f8-af0fccf0a44f', ok: false, note: 'pose-parity FAIL (head 0.146, near ankle 0.118): legs short and together, camera at floor level. Retry prompt prompt-frame1-r2.txt (ref-gate PASS) waits for his OK.' },
};
for (const [id, e] of Object.entries(E)) {
  const p = P[id]; if (!p || p.status !== 'refs') throw new Error(id + ' not at refs');
  Object.assign(p, { status: e.ok ? 'stage-a' : 'stage-a-fail', start_job: e.job, credits: (p.credits || 0) + 1,
    note: '12 Dec: refs approved; frame 1 (gpt_image_2_6, 1 credit) - ' + e.note + (e.ok ? ' Waiting for approval by name on video-12dec/review-frame1.html.' : ' Shown marked "לא לאישור" on video-12dec/review-frame1.html.') });
  if (e.row) p.row = e.row;
}
fs.writeFileSync(F, JSON.stringify(P, null, 2) + '\n');
console.log('recorded', Object.keys(E).join(' '));
