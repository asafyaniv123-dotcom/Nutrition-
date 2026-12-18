// node exercise-sheets/workouts/L-s1-fix2/eye.mjs - notes.eye: what I saw in each sent clip (6-frame sheet, 18 Dec), and notes.range for 2:
//   his note was "רק צד אחד", and the tool's own range (12.47-15.43) held ONE lunge. By eye at 2 frames a second: standing 7.0, a lunge
//   at 8.5, standing 10.0, the next lunge (the other leg - the video alternates) at 11.6, standing 12.5. A hand range always wins
//   (tools/sheets/manual-range.mjs, session 2, 18 Dec).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8'));
N.range = {
  2: { start: 7.0, end: 12.5, moving: ['hip', 'knee'], posture: 'standing', facing: 'side', src: 'by eye: standing 7.0, lunge 8.5, standing 10.0, lunge on the other leg 11.6, standing 12.5' },
};
N.eye = {
  1: { ok: true, t: 'מהצד, המוט בסמית׳ יורד לאורך הרגליים עד אמצע השוק ועולה; מכון מאחור, אנשים רחוקים על המכונות.' },
  2: { ok: true, t: 'מהצד, שני לאנג׳ים ברצף - רגל אחת ואז השנייה (טווח ביד), אין אנשים קרובים; @LIVELEANTV קטן בפינה למטה.' },
  3: { ok: true, t: 'מהצד, כף הרגל הקדמית על צלחת, הכבל מהגלגלת הנמוכה בתמונה, ירידה ועלייה, אין אנשים; LEGACY על הקיר מאחור, לא על הגוף.' },
};
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('eye for', Object.keys(N.eye).length, '| range by hand:', Object.keys(N.range).join(', '));
