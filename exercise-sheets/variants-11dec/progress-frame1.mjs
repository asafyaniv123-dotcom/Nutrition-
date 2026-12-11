// node exercise-sheets/variants-11dec/progress-frame1.mjs - records frame 1 of the first variant batch (11 Dec) in progress.json: Asaf
//   approved the five references by name and 5 credits for frame 1 only. Status "stage-a" for a frame that passed every gate and waits for
//   his approval on variants-11dec/review-frame1.html; "stage-a-fail" for one that failed pose-parity (shown there marked "לא לאישור").
import fs from 'node:fs';
const F = 'exercise-sheets/progress.json';
const P = JSON.parse(fs.readFileSync(F, 'utf8'));
const par = JSON.parse(fs.readFileSync('exercise-sheets/variants-11dec/parity.json', 'utf8'));
const J = { x232: '48fd20f8-b74a-4524-9c3b-8ca4e18af94b', x233: 'f94cfe99-aa70-4922-96e4-2b914e5dfd68', x235: '53261e22-08d4-49b7-9de8-ba8b988bf7cb',
  x334: '7e105b64-2b16-4f5e-a56c-4fdc4f6972fc', x56: '2fa5a3f7-9b8e-4184-96ba-02ea052c272c' };
for (const [id, job] of Object.entries(J)) {
  const r = P[id]; if (!r || r.status !== 'refs' && !r.status.startsWith('stage-a')) throw new Error(id + ' is not at refs');
  const ok = par[id] === 'PASS';
  Object.assign(r, { status: ok ? 'stage-a' : 'stage-a-fail', start_job: job, credits: 1,
    note: '11 Dec: refs approved by name; frame 1 generated (1 credit), tone fixed free by tone-fit, ref-gate PASS, limbs 2+2, pose-parity ' + par[id] +
      (ok ? ' - waiting for approval by name on variants-11dec/review-frame1.html before any frame-2 credit'
          : ' - shown marked "לא לאישור"; a retry needs his OK for one more credit') });
}
fs.writeFileSync(F, JSON.stringify(P, null, 2) + '\n');
console.log(Object.keys(J).map((i) => i + ' ' + P[i].status).join(' | '));
