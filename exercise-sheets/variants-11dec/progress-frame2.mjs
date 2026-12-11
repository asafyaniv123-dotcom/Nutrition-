// node exercise-sheets/variants-11dec/progress-frame2.mjs - records frame 2 of the first variant batch (12 Dec) in progress.json. Asaf approved
//   all five frame 1s by name ("הכל מאושר אין צורך בניסיון נוסף", x334 and x56 included despite their pose-parity marks) and said to move on:
//   one credit each for frame 2. "stage-b" = frame 2 passed every gate and waits for his approval on variants-11dec/review-frame2.html;
//   "stage-b-fail" = it failed contact-check or rom-check and is shown there marked "לא לאישור"; a retry needs his OK for one more credit.
import fs from 'node:fs';
const F = 'exercise-sheets/progress.json';
const P = JSON.parse(fs.readFileSync(F, 'utf8'));
const E = {
  x232: ['7790ab28-3b4f-4c90-b175-d82a2cbd72e1', true, 'contact-check PASS (shoes 0.6/1.2, shorts 5.6, head 0.2 px); rom-check PASS (hands 110%/112%); limbs 2+2; tone fixed free (s0.88 levels0.9 blur1.6)'],
  x233: ['3a393e81-1133-4e19-982b-4a1e215d87e7', false, 'contact-check FAIL: shoes and shorts rose ~40 px while the head stayed - the figure got shorter'],
  x235: ['649aa7de-adf3-4b50-9923-ec490316e297', false, 'contact-check UNUSABLE on the redrawn sneakers; overlay: both feet ~50 px higher, head/fists 1.5/1.3 px - the shins got shorter'],
  x334: ['b922f3cf-9d54-4873-9f5e-d2b4797750f2', false, 'contact-check FAIL: end figure 8% smaller; after scaling frame 1 onto its soles (x335 precedent) the far shoe is still 24.5 px off and foot-fit leaves a double sole'],
  x56: ['73fbf0c4-07ae-4765-bbf1-06e31219dba5', false, 'contact-check PASS (heels 4.6 px); rom-check FAIL: elbow 57% of the reference (stops at chest height, ref drops to the lower ribs)'],
};
for (const [id, [job, ok, what]] of Object.entries(E)) {
  const r = P[id]; if (!r) throw new Error(id + ' missing');
  Object.assign(r, { status: ok ? 'stage-b' : 'stage-b-fail', frame1_approved: '2026-12-12', end_job: job, credits: 2,
    note: '12 Dec: frame 1 approved by name (all five); frame 2 = direct edit of frame 1 with ref-end-1024 as Image 2 (1 credit), ref-gate PASS; ' + what +
      (ok ? ' - waiting for approval by name on variants-11dec/review-frame2.html' : ' - shown marked "לא לאישור"; a retry needs his OK for one more credit') + ' | ' + r.note });
}
fs.writeFileSync(F, JSON.stringify(P, null, 2) + '\n');
console.log(Object.keys(E).map((i) => i + ' ' + P[i].status).join(' | '));
