// node exercise-sheets/incoming-28nov/progress-r2.mjs - records the 28 Nov second round (8 credits) in progress.json: x349 cancelled,
//   frame 2 of x345 and x351 (stage-b, waiting for his yes), frame 1 again for x346 x161 x347 x348 x352, and x350's frame 1. Same CRLF-aware
//   round-trip assertion as progress-update.mjs. Run once.
import fs from 'node:fs';
const F = 'exercise-sheets/progress.json';
const raw = fs.readFileSync(F, 'utf8');
const P = JSON.parse(raw);
const nl = raw.includes('\r\n') ? '\r\n' : '\n';
const ser = (o) => (JSON.stringify(o, null, 2) + (raw.endsWith('\n') ? '\n' : '')).replace(/\n/g, nl);
if (ser(P) !== raw) throw new Error('progress.json does not round-trip - not touching it');
if (P.x349.status === 'cancelled') throw new Error('already recorded');
const par = (id) => fs.readFileSync(`exercise-sheets/${id}/parity/result.txt`, 'utf8').trim().split('\n').filter((l) => l.startsWith('FAIL ')).map((l) => l.replace(/^FAIL\s+/, '').replace(/\s+/g, ' ').replace(/ x height.*$/, '')).join(', ');
const add = (id, o, note) => { P[id] = { ...P[id], ...o, note: '28 Nov round 2: ' + note + ' | ' + P[id].note }; };
add('x349', { status: 'cancelled' }, 'cancelled by Asaf ("לא מאושר / מבוטל") - no loop, not in the app; removed from the library by tools/patches/x349-drop.mjs (ids x350-x352 pinned)');
add('x345', { status: 'stage-b', end_job: '0b98e6b7-1779-4fa9-96e0-6b87054fffa6', credits: 2 },
  'frame 1 approved by name; frame 2 (1 credit), ref-gate PASS befd2aaf6bf9; limbs 2+2; contact-check PASS (hands 4.6 px, mat 0); rom-check PASS (hip 121%, torso 74%); tone PASS after tone-fit - waiting for his yes on incoming-28nov/review-r2.html');
add('x351', { status: 'stage-b', end_job: 'efd6ab6e-d3cf-41a9-b592-45eb231d4fc5', credits: 2 },
  'frame 1 approved by name; frame 2 (1 credit), ref-gate PASS 2c68d942b9ad; limbs 2+2; mat right end drawn 14 px longer, pasted back from frame 1 for free (x351/fix-mat.mjs), contact-check PASS after; rom-check PASS (pelvis 92%, knees 85%/113%); tone PASS after tone-fit; frame 3 (top of the jump, ref-top.png) waits for his yes');
const R2 = { x346: ['3f12bb95-77d0-4848-be69-d0da80ee2a7d', '4ebd955f86e7'], x161: ['f5999d91-cb0c-4837-a226-0ae5cf5030f5', '927c3a25d1f8'],
  x347: ['97142f01-bce1-443c-9ebd-061ac57176c4', '366be6dc7f3e'], x348: ['5309f302-b233-428b-bd32-93119a154b2a', '050fe6467216'],
  x352: ['0d06939c-1b6b-4545-a2fa-aa1ef23c2cbe', '7dc38b942c10'] };
for (const [id, [job, sha]] of Object.entries(R2))
  add(id, { start_job: job, start_job_r1: P[id].start_job, credits: 2 },
    `frame 1 regenerated at his word (1 credit), ref-gate PASS ${sha}; limbs 2+2; tone PASS after tone-fit; pose-parity FAIL: ${par(id)} - marked "לא לאישור" on review-r2.html; round 1 kept in ${id}/r1`);
P.x350 = { ...P.x350, start_job: '3f3ea5d9-9cdb-43ca-9b66-2dda7c74feb3', credits: 1,
  note: '28 Nov round 2: frame 1 (1 credit), ref-gate PASS 2f162e09a52a, no "effective" caption; limbs 2+2; tone PASS after tone-fit; pose-parity FAIL: ' + par('x350') + ' (stance too long) - marked "לא לאישור" | ' + P.x350.note };
fs.writeFileSync(F, ser(P));
console.log('progress.json: round 2 recorded');
