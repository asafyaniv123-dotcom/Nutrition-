// node exercise-sheets/incoming-28nov/progress-r3.mjs - 28 Nov, 0 credits: x345 frame 2 approved by name and its loop built (x345/loop);
//   frame 1 round 1 vs round 2 put to Asaf for x346 x161 x347 x348 x352 (+ x350, one version). Same CRLF-aware round trip. Run once.
import fs from 'node:fs';
const F = 'exercise-sheets/progress.json';
const raw = fs.readFileSync(F, 'utf8');
const P = JSON.parse(raw);
const nl = raw.includes('\r\n') ? '\r\n' : '\n';
const ser = (o) => (JSON.stringify(o, null, 2) + (raw.endsWith('\n') ? '\n' : '')).replace(/\n/g, nl);
if (ser(P) !== raw) throw new Error('progress.json does not round-trip - not touching it');
if (P.x345.note.startsWith('28 Nov round 3')) throw new Error('already recorded');
P.x345.note = '28 Nov round 3 (0 credits): frame 2 approved by name; loop built by stage-c (x345/loop): feet=local on the hands 0.007/255, backdrop patch 860,40,220,280 (1152 coords - a 2048 patch first sampled off-frame and brightened the end; that build was discarded), SYNCED; check 10 FAILS like x344 (second body and ball mid-transition; a mid pose = 1 credit, his call); waits for his final yes on incoming-28nov/review-r3.html before dev + stable | ' + P.x345.note;
for (const id of ['x346', 'x161', 'x347', 'x348', 'x352', 'x350'])
  P[id].note = '28 Nov round 3 (0 credits): Asaf chooses by eye, regardless of the 0.08 threshold, which existing frame 1 to lock (' + (id === 'x350' ? 'one version only' : 'r1/ vs round 2') + ') on review-r3.html; no regeneration | ' + P[id].note;
fs.writeFileSync(F, ser(P));
console.log('progress.json: round 3 recorded');
