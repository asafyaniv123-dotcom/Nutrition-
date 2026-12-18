// node exercise-sheets/workouts/L-s1-gym1c/held-show.mjs - after self-check.mjs --write: held cards stay on his page with the reason.
//   Both are already the replacement for an L-s1-gym1 card; the writing is the maker's name on the equipment, and the cover tool refused it (on the body).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')); N.held = N.held || {};
const WHY = {
  1: 'כיתוב: שם היצרן על בסיס המכונה, בטווח שהגוף עובר בו - כלי הכיסוי סירב. זו כבר החלופה לכרטיס הקודם (שם היה כיתוב על הרגל).',
  2: 'כיתוב: שם היצרן על הצלחת, זז עם המוט ליד הראש - אי אפשר לכסות בלי לגעת בגוף. זו כבר החלופה לכרטיס הקודם.',
};
for (const [n, t] of Object.entries(WHY)) { if (!N.held[n]) { console.log(n, 'not held - nothing to show'); continue; }
  N.held[n].show = true; if (!String(N.show[n]).includes(t)) N.show[n] = N.show[n] + ' · ' + t; }
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('shown with reason:', Object.keys(WHY).filter((n) => N.held[n]).join(', '));
