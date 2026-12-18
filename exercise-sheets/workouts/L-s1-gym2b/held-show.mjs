// node exercise-sheets/workouts/L-s1-gym2b/held-show.mjs - after self-check.mjs --write: held cards with NO clean replacement stay on his
//   page with the reason. 2-4, 6, 8 have no clip (3, 4, 6 go on to L-s1-gym2c) - off the page.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8')); N.held = N.held || {};
const WHY = {
  1: 'זו כבר החלופה (הכותרת של OPEX במקור נגעה בכף הרגל). כאן כתובית לבנה מתחת לכפות הרגליים, רק בשנייה וחצי הראשונות - כלי הכיסוי סירב כי היא בטווח הגוף.',
};
for (const [n, t] of Object.entries(WHY)) { if (!N.held[n]) { console.log(n, 'not held - nothing to show'); continue; }
  N.held[n].show = true; if (!String(N.show[n]).includes(t)) N.show[n] = N.show[n] + ' · ' + t; }
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('shown with reason:', Object.keys(WHY).filter((n) => N.held[n]).join(', '), '| off the page:', Object.keys(N.held).filter((n) => !N.held[n].show).join(', '));
