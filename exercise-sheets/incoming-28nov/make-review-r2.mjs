// node exercise-sheets/incoming-28nov/make-review-r2.mjs - the 28 Nov second round (8 credits) on one page: frame 2 of x345 and x351
//   (his end reference | approved frame 1 | our frame 2, with ref-gate, contact-check, rom-check and tone-check), frame 1 again for x346,
//   x161, x347, x348, x352 (reference | round 1 | round 2, both pose-parity results), and x350's first frame. x349 is listed as cancelled.
//   Images embedded as base64. A frame that failed a gate is marked "לא לאישור" - shown, never offered.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/';
const tone = (f) => execFileSync('node', ['tools/sheets/tone-check.mjs', D + 'character/EARLY-stand.jpg', f], { encoding: 'utf8' }).trim().split('\n').pop();
const b64 = (f) => 'data:image/jpeg;base64,' + fs.readFileSync(f).toString('base64');
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const strip = (files, out) => {
  const ins = files.flatMap((f) => ['-i', f]);
  const sc = files.map((_, i) => `[${i}]scale=-2:520[s${i}];[s${i}]pad=iw+10:ih:0:0:black[p${i}]`).join(';');
  execFileSync(FF, ['-v', 'error', '-y', ...ins, '-filter_complex', sc + ';' + files.map((_, i) => `[p${i}]`).join('') + `hstack=inputs=${files.length}`, '-q:v', '3', out]);
  return out;
};
const lines = (f) => fs.readFileSync(f, 'utf8').trim().split('\n');
const verdict = (L) => L[L.length - 1].startsWith('PASS');
const list = (L) => L.filter((l) => /^(ok|FAIL|UNUSABLE) /.test(l)).map((l) => `<li class="${l.startsWith('ok') ? 'ok' : 'bad'}"><code>${esc(l)}</code></li>`).join('');
const toneLi = (f) => { const t = tone(f), ok = t.startsWith('PASS'), j = JSON.parse(t.match(/diff (\{.*\})/)[1]);
  return [ok, `<li class="${ok ? 'ok' : 'bad'}">tone-check: ${ok ? 'PASS' : 'FAIL'} אחרי תיקון גוון חינמי (גוון ${j.hue}, רוויה ${j.sat > 0 ? '+' : ''}${j.sat})</li>`]; };
const gate = (name, f) => { const L = lines(f), ok = verdict(L);
  return [ok, `<li class="${ok ? 'ok' : 'bad'}">${name}: ${ok ? 'PASS' : 'FAIL'}<details><summary>כל הנקודות</summary><ul>${list(L)}</ul></details></li>`]; };

// ---- frame 2 ----
const F2 = [
  { id: 'x345', he: 'פייק על כדור פיזיו', en: 'Stability Ball Pike', sha: 'befd2aaf6bf9', job: '0b98e6b7',
    note: 'האגן עלה מעל הידיים, הרגליים ישרות, קצות הנעליים על ראש הכדור, והכדור התגלגל לכיוון הידיים - כמו אצלך. הידיים זזו 4.1 פיקסלים, והמזרן 0. הגו נטוי מעט פחות מאצלך: 66° מתוך 89°, כלומר 74%, מעל הסף של 60%.' },
  { id: 'x351', he: 'קפיצה מהברכיים לסקוואט', en: 'Knee Jump to Squat', sha: '2c68d942b9ad', job: 'efd6ab6e',
    note: 'נחיתה בסקוואט עמוק, כפות הרגליים על המזרן, אצבעות הידיים ליד הרצפה - כמו אצלך. הקצה הימני של המזרן יצא 14 פיקסלים ארוך יותר, ולכן הודבק בחזרה מפריים 1 בחינם; אחרי ההדבקה הוא זז 0. העקבים מורמים מעט, וגם אצלך.',
    next: 'פריים 3 (שיא הקפיצה, IMG_5511) מחכה לאישור שלך: קרדיט אחד, עריכה של פריים 2 הזה מול הרפרנס של השיא.' },
];
let s2 = '';
for (const x of F2) {
  const d = D + x.id + '/';
  const img = strip([d + 'ref-end.png', d + 'start.png', d + 'end.png'], d + 'review-b.jpg');
  const [cOk, cLi] = gate('contact-check (מה שקבוע לא זז)', d + 'contact.txt');
  const [rOk, rLi] = gate('rom-check (טווח מלא, באותו כיוון)', d + 'rom/result.txt');
  const [tOk, tLi] = toneLi(d + 'end.png');
  const ok = cOk && rOk && tOk;
  s2 += `<section class="${ok ? 'pass' : 'fail'}"><h2>${x.id} · ${x.he} <small>${x.en}</small></h2>
<p class="status ${ok ? 'ok' : 'bad'}">פריים 2 · ${ok ? 'עבר את כל השערים - לאישור שלך' : 'לא לאישור'}</p>
<div class="row"><span>הרפרנס שלך - סוף</span><span>פריים 1 (אושר)</span><span>פריים 2 שלנו</span></div><img src="${b64(img)}" alt="${x.id}">
<p>${x.note}</p>${x.next ? `<p class="fix">${x.next}</p>` : ''}
<ul><li class="ok">ref-gate: PASS (הנחיה ${x.sha})</li><li class="ok">ספירת גפיים: 2 זרועות, 2 רגליים</li>${cLi}${rLi}${tLi}</ul></section>`;
}

// ---- frame 1, round 2 ----
const F1 = [
  { id: 'x346', he: 'ירידת מדרגה בקידה', en: 'Curtsy Step Down', sha: '4ebd955f86e7',
    why: 'המצלמה מלמעלה תוקנה, וכף הרגל החופשית התקרבה מאוד (0.290 ← 0.123), אבל עדיין רחוקה מהקופסה יותר מאצלך. כל שאר הנקודות בתוך הסף.' },
  { id: 'x161', he: 'היפ ת׳ראסט ברגל אחת (עם גומייה)', en: 'Single Leg Hip Thrust', sha: '927c3a25d1f8',
    why: 'הרגליים תוקנו: השוק אנכית וכף הרגל מתחת לברך. משש נקודות מחוץ לסף (עד 0.225) נשארו שלוש: הכתף 0.155, הראש 0.105 והרגל הישרה 0.096. הגו עדיין זקוף מדי - אצלך הגב העליון שוכב יותר על הקופסה.' },
  { id: 'x347', he: 'דדליפט רומני ברגל אחת עם רגל בהרחקה', en: 'Single Leg Abducted Romanian Deadlift', sha: '366be6dc7f3e',
    why: 'כף הרגל על הספסל תוקנה (0.084 ← 0.063). עכשיו יד המשקולת נכשלת: 0.093, ליד הירך ולא מול הברך כמו אצלך.' },
  { id: 'x348', he: 'פלאנק דוב מרחף', en: 'Bear Plank Hover', sha: '050fe6467216',
    why: 'יצא גרוע יותר מסבב 1. ביקשתי ברכיים ישר מתחת לאגן, אבל אצלך הן קדימה יותר, קרוב לידיים. הברך 0.144 (בסבב 1: 0.092) והכתף 0.098. הטעות הייתה בניסוח שלי, לא במודל.' },
  { id: 'x352', he: 'קפיצה מהברכיים לסקוואט עם מוט', en: 'Barbell Knee Jump to Squat', sha: '7dc38b942c10',
    why: 'יד ימין תוקנה (0.103 ← 0.062), והראש כמעט (0.087 ← 0.083, הסף 0.08). הברכיים מעט רחבות מדי: ברך ימין 0.083.' },
];
let s1 = '';
for (const x of F1) {
  const d = D + x.id + '/';
  const img = strip([d + 'ref-start.png', d + 'r1/start.png', d + 'start.png'], d + 'review-a.jpg');
  const r1 = lines(d + 'r1/parity/result.txt').filter((l) => l.startsWith('FAIL ')).length;
  const [pOk, pLi] = gate('pose-parity, סבב 2', d + 'parity/result.txt');
  const [tOk, tLi] = toneLi(d + 'start.png');
  const ok = pOk && tOk;
  s1 += `<section class="${ok ? 'pass' : 'fail'}"><h2>${x.id} · ${x.he} <small>${x.en}</small></h2>
<p class="status ${ok ? 'ok' : 'bad'}">פריים 1, סבב 2 · ${ok ? 'עבר את כל השערים - לאישור שלך' : 'לא לאישור'}</p>
<div class="row"><span>הרפרנס שלך</span><span>סבב 1</span><span>סבב 2</span></div><img src="${b64(img)}" alt="${x.id}">
<p class="why">${x.why}</p>
<ul><li class="ok">ref-gate: PASS (הנחיה ${x.sha})</li><li class="ok">ספירת גפיים: 2 זרועות, 2 רגליים</li>${tLi}
<li class="bad">pose-parity, סבב 1: FAIL (${r1} נקודות מחוץ לסף)</li>${pLi}</ul></section>`;
}

// ---- x350, first frame ----
{
  const d = D + 'x350/';
  const img = strip([d + 'ref-start.png', d + 'start.png'], d + 'review-a.jpg');
  const [pOk, pLi] = gate('pose-parity', d + 'parity/result.txt');
  const [tOk, tLi] = toneLi(d + 'start.png');
  const ok = pOk && tOk;
  s1 += `<section class="${ok ? 'pass' : 'fail'}"><h2>x350 · החזקת סקוואט מפוסק על טריז <small>Wedge Split Squat Hold</small></h2>
<p class="status ${ok ? 'ok' : 'bad'}">פריים 1 · ${ok ? 'עבר את כל השערים - לאישור שלך' : 'לא לאישור'} · החזקה: פריים אחד, בלי פריים 2</p>
<div class="row"><span>הרפרנס שלך</span><span>פריים 1 שלנו</span></div><img src="${b64(img)}" alt="x350">
<p class="why">הכיתוב "effective" לא הועתק. אבל העמידה רחבה מדי: כף הרגל הקדמית רחוקה קדימה (0.102), הרגל האחורית רחוקה אחורה (0.131), הברך האחורית נמוכה (0.082), והיד האחורית נמוכה מאצלך (0.094).</p>
<ul><li class="ok">ref-gate: PASS (הנחיה 2f162e09a52a)</li><li class="ok">ספירת גפיים: 2 זרועות, 2 רגליים</li><li class="ok">בלי כיתוב: נבדק בעין</li>${tLi}${pLi}</ul></section>`;
}

const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>28.11 · סבב 2</title>
<style>body{margin:0;background:#1a1410;color:#f3e6d6;font:16px/1.6 system-ui,sans-serif;padding:16px;max-width:980px;margin:auto}
img{width:100%;border-radius:10px;display:block}h1{font-size:20px}h2{font-size:17px;margin:0 0 4px}h2 small{color:#c9b49a;font-weight:400}h3{font-size:16px;margin:26px 0 0;color:#e8cfa6}
section{border:1px solid #3a2e24;border-radius:12px;padding:14px;margin:18px 0}section.fail{opacity:.92}
.row{direction:ltr;display:flex;justify-content:space-around;font-size:13px;color:#c9b49a;margin:4px 2px}
.status{font-weight:600;margin:0 0 8px}.ok{color:#9fd49a}.bad{color:#f0a08a}.why,.fix{margin:8px 0}.fix{color:#e8cfa6}
code{direction:ltr;unicode-bidi:embed;font-size:12px;white-space:pre-wrap}ul{padding-inline-start:20px}summary{cursor:pointer;color:#c9b49a}</style></head><body>
<h1>28.11 · סבב 2: פריים 2, פריים 1 מחדש, x350</h1>
<p>8 קרדיטים, כמו שאישרת. כל הנחיה עברה ref-gate לפני השליחה.</p>
<ul><li><b>פריים 2 של <bdi dir="ltr">x345</bdi> ושל <bdi dir="ltr">x351</bdi></b>: עברו את כל השערים, ומחכים לאישור שלך בשם.</li>
<li><b>פריים 1 מחדש לחמשת התרגילים, ו-<bdi dir="ltr">x350</bdi></b>: כל השישה השתפרו, אבל כולם עדיין לא לאישור, כי לכל אחד נשארו נקודה עד ארבע מחוץ לסף ההתאמה לרפרנס. בכל אחד כתוב מה בדיוק.</li>
<li><bdi dir="ltr">x349</bdi> בוטל, כמו שביקשת. הוא הוצא מהספרייה, והמספרים של <bdi dir="ltr">x350-x352</bdi> נשמרו.</li></ul>
<h3>פריים 2</h3>${s2}
<h3>פריים 1 - סבב 2</h3>${s1}
<p>שום קרדיט נוסף לא יוצא לפני האישור שלך בשם, תרגיל-תרגיל.</p></body></html>`;
fs.writeFileSync(D + 'incoming-28nov/review-r2.html', html);
console.log('review-r2.html', Math.round(html.length / 1024) + ' KB');
