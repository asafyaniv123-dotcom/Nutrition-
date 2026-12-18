// node exercise-sheets/workouts/L-s1-gym1/eye.mjs - writes notes.eye: what I saw in each clip that is sent (6 and 12 frame sheets
//   of w/c<n>/sent.mp4, 18 Dec ~03:00). The self-check refuses the run without it; the measures do the rest.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/, '$1')), F = path.join(D, 'w', 'notes.json');
const N = JSON.parse(fs.readFileSync(F, 'utf8'));
const MIRROR = 'מאחוריו מראה: ההשתקפות של המאמן היא דמות שנייה בכל הקטע, והמודל עלול לצייר שתיים (אולם LEGEND של OPEX).';
N.eye = {
  1: { ok: true, t: 'שתי חזרות שלמות, הגוף והמוט בתוך הצילום; ROGUE על המתקן בלבד.' },
  2: { ok: false, t: MIRROR },
  3: { ok: true, t: 'שתי חזרות שלמות מלפנים; הכיתוב היחיד על הפלטות שבקיר.' },
  4: { ok: true, t: 'חזרה אחת שלמה: עמידה על הברכיים, ירידה מתחת לכרית וחזרה למעלה; עצירה של כשנייה למעלה בהתחלה.' },
  5: { ok: true, t: 'שתי חזרות של חתירה, הגוף כולו בצילום.' },
  6: { ok: true, t: 'צילום אנכי בתוך מסגרת אפורה; שתי חזרות שלמות.' },
  7: { ok: true, t: 'שתי חזרות, הראש יורד נמוך אבל נשאר בצילום.' },
  8: { ok: true, t: 'שתי חזרות שלמות מהצד, רקע נקי; כיתוב OPEX בפינה וכתובת OPEX על הקיר.' },
  9: { ok: true, t: 'שתי חזרות שלמות; כיתוב OPEX בפינה ייכסה.' },
  10: { ok: true, t: 'שתי חזרות שלמות, הפלטה קרובה לשולי התמונה אבל בפנים.' },
  11: { ok: true, t: 'שתי חזרות שלמות.' },
  12: { ok: true, t: 'שתי חזרות שלמות.' },
  13: { ok: true, t: 'שתי חזרות, אותה רגל בשתיהן.' },
  14: { ok: true, t: 'מצולם מאחור; שתי לחיצות שלמות.' },
  15: { ok: true, clear: ['הגוף נוגע'], t: 'מצולם מאחור, בתוך מסגרת אפורה; שתי לחיצות שלמות. היד מגיעה לקצה העליון בשיא הלחיצה בפריים אחד, ולא נחתכת.' },
  16: { ok: false, t: MIRROR },
  17: { ok: false, t: MIRROR },
  18: { ok: true, t: 'שתי חזרות; הראש קרוב לקצה העליון אבל בפנים.' },
  19: { ok: false, t: MIRROR + ' ועוד מתאמן מאחור.' },
  20: { ok: true, t: 'שתי חזרות שלמות; הדפס קטן על החולצה.' },
};
fs.writeFileSync(F, JSON.stringify(N, null, 1) + '\n'); console.log('eye for', Object.keys(N.eye).length);
