// node exercise-sheets/workouts/L-s1-gym1e/held-show.mjs - after self-check.mjs --write: the held card stays on his page with the reason.
//   The loop measure broke, not the loop: 05-ranges reads the man lying on the bench as 'standing', 'front', knee ROM 169 deg, and its
//   pose seam comes out 1,463,070 (every candidate over a million); the pixel seam is 1.22. Reported to Asaf as a tool limit - not changed here.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')); N.held = N.held || {};
const WHY = {
  1: 'זו החלופה השלישית. מדד סגירת הלולאה נשבר על שכיבה (הכלי קורא אותו כעומד, והמספר יוצא מעל מיליון); לפי הפיקסלים התפר 1.22, ובעין הלולאה נקייה. לוגו קטן של היצרן על רגל הספסל.',
};
for (const [n, t] of Object.entries(WHY)) { if (!N.held[n]) { console.log(n, 'not held - nothing to show'); continue; }
  N.held[n].show = true; if (!String(N.show[n]).includes(t)) N.show[n] = N.show[n] + ' · ' + t; }
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('shown with reason:', Object.keys(WHY).filter((n) => N.held[n]).join(', '));
