// node exercise-sheets/workouts/L-s1-fix3/eye.mjs - notes.eye (6-frame sheet of each sent clip, 18 Dec) and notes.range for 2: the tool's
//   own range (12.76-15.36, 2.6 s) held ONE lunge, sent twice - one side again, his note of gym1c 2. By eye at 2 frames a second: standing
//   9.5, lunge 10.75, standing 12.5, the next lunge (the title: alternating) 13.75, standing 15.5 - two whole lunges, standing to standing,
//   so nothing is cut mid-move (fix2 2 was 'תנועה לא מלאה'). A hand range always wins (tools/sheets/manual-range.mjs).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8'));
N.range = { 2: { start: 9.5, end: 15.5, moving: ['hip', 'knee'], posture: 'standing', facing: 'side', src: 'by eye: standing 9.5, lunge 10.75, standing 12.5, lunge 13.75, standing 15.5' } };
N.eye = {
  1: { ok: true, t: 'מלפנים-מהצד, בסמית׳ על רגל אחת: הגו יורד עד מקביל לרצפה והרגל האחורית עולה, ואז עמידה מלאה; אין אנשים.' },
  2: { ok: true, t: 'מהצד, שני לאנג׳ים שלמים ברצף, מעמידה לעמידה (טווח ביד), אין אנשים.' },
  3: { ok: true, t: 'מהצד, מכריעה קפיצה לסקוואט ועמידה, מואט ל-6 ש׳ לחזרה; הכותרת בתחתית מכוסה.' },
};
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('eye', Object.keys(N.eye).length, 'range', Object.keys(N.range));
