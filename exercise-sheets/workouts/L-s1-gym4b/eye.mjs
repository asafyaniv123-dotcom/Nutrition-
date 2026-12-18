// node exercise-sheets/workouts/L-s1-gym4b/eye.mjs - notes.eye: what I saw in each sent clip (6-frame sheet, 18 Dec), and notes.range for 3,
//   where ranges found no repetition ('window too short'): one bend read off the source by eye, at 2 frames a second.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8'));
N.range = {
  3: { start: 40.0, end: 44.5, moving: ['hip', 'shoulder'], posture: 'standing', facing: 'front', src: 'by eye: upright 40.0, bent to her right 42.5, upright again 44.5 (the other side, 27-34.5, is 7.5 s and slower)' },
};
N.eye = {
  1: { ok: true, t: 'מהצד, עלייה על המדרגה עם המוט על הגב, ירידה וחזרה, אין אנשים; ציור על הקיר מאחור, לא על הגוף.' },
  2: { ok: true, t: 'מלפנים-מהצד, ירידה עמוקה בסמית׳ ועלייה, אין אנשים.' },
  3: { ok: true, t: 'מלפנים, המוט על הגב, כפיפה לצד אחד וחזרה (טווח ביד), אין אנשים; לוגו וכיתוב קטנים בתחתית, מתחת לרגליים - לכסות.' },
};
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('eye for', Object.keys(N.eye).length, '| range by hand:', Object.keys(N.range).join(', '));
