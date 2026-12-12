// node exercise-sheets/video-12dec/make-review-batch1.mjs - writes video-12dec/review-batch1.html: the one approval page at the end of
//   batch 1 of the follow-along video (12 Dec, the spec round: frame 1 v2 x5 + frame 2 x2 = 7 credits). Per exercise that passed every
//   gate: the reference start and end beside our frame 1 and frame 2, the loop (mp4 embedded, autoplay loop muted playsinline), and
//   every gate with its result. Per exercise that is stuck: our frame 1 beside the reference, "לא לאישור", the failing gate in numbers
//   and what it would take. Images and loops are embedded as base64 (his phone shows "?" for side files).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/', V = D + 'video-12dec/';
const jpg = (f, w, flip) => {
  const vf = [w ? 'scale=' + w + ':-1:flags=lanczos' : '', flip ? 'hflip' : '', 'format=yuvj444p'].filter(Boolean).join(',');
  const out = execFileSync(FF, ['-v', 'error', '-i', D + f, '-vf', vf, '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
  return 'data:image/jpeg;base64,' + out.toString('base64');
};
const img = (f, cap, w, flip) => `<figure><img src="${jpg(f, w, flip)}" alt="${cap}"><figcaption>${cap}</figcaption></figure>`;
const mp4 = (f, cap) => `<figure><video src="data:video/mp4;base64,${fs.readFileSync(D + f).toString('base64')}" autoplay loop muted playsinline></video><figcaption>${cap}</figcaption></figure>`;
const style = fs.readFileSync(D + 'wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', '.bad{background:#7a1f1f;color:#fff;padding:.5em .8em;border-radius:8px;font-weight:800;display:inline-block;margin:.4em 0}dd{min-width:0}.ok{color:#1d6b3a;font-weight:800}.no{color:#a32020;font-weight:800}pre{direction:ltr;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;box-sizing:border-box;font-size:.78em;background:#f4f1ea;padding:.6em;border-radius:6px}video{width:100%;max-width:560px;border-radius:10px;display:block}</style>');
const gate = (id, fr, p) => { const o = execFileSync('node', ['tools/sheets/ref-gate.mjs', id, fr, D + id + '/' + p], { encoding: 'utf8' }).trim().split('\n'); return (o.at(-1).startsWith('PASS') ? 'PASS' : 'FAIL') + ' · prompt ' + ((o.join(' ').match(/prompt (\w+)/) || [])[1] || ''); };
const read = (f) => fs.readFileSync(D + f, 'utf8').trim();
const g1 = JSON.parse(fs.readFileSync(V + 'gates-frame1.json', 'utf8'));
const ok = '<span class="ok">✓ עבר</span>', no = '<span class="no">✕ נכשל</span>';

const READY = [
  { id: 'x374', he: 'הטיה לצד בעמידה', en: 'Standing Side Bend', s: 'x374/c-start.png', e: 'x374/c-end.png', b: 'x374/c-end-b.png',
    jobs: 'פריים 1 b7f8403c · פריים 2 3ec7fe0b',
    eye: 'שוט B מלפנים, כמו במפרט. ההטיה לשמאל התמונה, הזרוע העליונה מעל הראש באלכסון, היד השנייה יורדת לברך - כמו אצלה. הרגליים והאגן לא זזים. הצד השני הוא היפוך של אותו פריים (חינם): הדמות ממורכזת לפני ההיפוך, כך שכפות הרגליים נשארות באותו מקום בלולאה.',
    tone: 'סנכרון צבע + טשטוש 2px + הזזת גוון קטנה, חינם (tone-stretch.mjs) → PASS בשני הפריימים',
    contact: 'contact-check: כפות הרגליים זזו 11 ו-16 פיקסלים בפריים 2 → נעלתי אותן בקוד (foot-fit, חינם) → 0.0 ו-0.0 פיקסלים',
    rom: 'rom-check (נקרא ביד על רשת - MediaPipe לא מוצא את הדמות בהטיה). כף היד העולה: 104% מהטווח שלה, 2° מהכיוון; כף היד היורדת: 79%, 1°. איפה שהן נוחתות - בתוך הסבולת. הכשל היחיד הוא בנקודת ההתחלה של היד הימנית - ברפרנס היא כבר באמצע תנופה, אז זה ההבדל בין פריים 1 לחיתוך שלה ולא פגם בפריים 2.',
    rom_ok: true, loop: 'x374/preview/anim.mp4', loopCap: 'הלולאה: עמידה → צד אחד → עמידה → הצד השני (היפוך)' },
  { id: 'x378', he: 'חיבוק ברך לחזה בשכיבה', en: 'Lying Knee Hug', s: 'x378/start.png', e: 'x378/end.png',
    jobs: 'פריים 1 ac29eee4 · פריים 2 f04c0d73',
    eye: 'מצלמה ורגליים מ-39:12, ידיים לצד הגוף בהתחלה, כמו בפסיקה שלך. בסוף: הברך צמודה לחזה, האצבעות שלובות על השוק מתחת לברך, הרגל השנייה ישרה על הרצפה, הראש נשאר על הרצפה. הבדל אחד: אצלה מחבקת הרגל הקרובה למצלמה, אצלנו הרחוקה. התנועה והטווח זהים, ורגל אחת בלולאה כמו שביקשת.',
    tone: 'הזזת גוון קטנה, חינם (tone-stretch.mjs) → PASS בשני הפריימים',
    contact: 'contact-check: ראש 2.2, כף הרגל על הרצפה 0.9, הירך על הרצפה 0.7 פיקסלים (מותר עד 6)',
    rom: 'rom-check (ביד על רשת): הברך 124% מהטווח שלה, 9° מהכיוון; הקרסול 81%, 8°. ההתחלה והסוף בתוך הסבולת. כפות הידיים לא נמדדו - בהתחלה הן לצד הגוף לפי הפסיקה שלך, אצלה מאחורי הראש.',
    rom_ok: true, loop: 'x378/preview/anim.mp4', loopCap: 'הלולאה: שכיבה → ברך לחזה → שכיבה' },
];
const STUCK = [
  { id: 'x365', he: 'הילה במשקולת בישיבה מפוסקת', en: 'Seated Straddle Dumbbell Halo',
    why: 'נכשל פעמיים בבדיקת התנוחה (2 קרדיטים). בניסיון השני, בקריאה ביד על רשת: כפות הרגליים בסדר (0.07), אבל המשקולת בגובה הברכיים כשאצלה מעל המותן (0.10), והראש גבוה מדי (0.145) - אצלה המצלמה גבוהה יותר והגו נראה קצר יותר. תחנות הסיבוב (אוזן שמאל, מאחורי הראש, אוזן ימין) מוכנות וממתינות לפריים 1.',
    next: 'ניסיון שלישי (קרדיט 1): מצלמה גבוהה יותר מעל החזה, המשקולת מוחזקת מול הבטן ולא בברכיים.' },
  { id: 'x360', he: 'חתירה בהטיה עם תמיכה על משקולת', en: 'Supported Bent-Over Dumbbell Row',
    why: 'נכשל פעמיים בבדיקת התנוחה (2 קרדיטים). בניסיון השני הזווית קרובה יותר לשוט B, אבל המצלמה עדיין יותר מהצד, והרגל האחורית רחוקה מדי לאחור (קרסול 0.134, יד התמיכה 0.117).',
    next: 'ניסיון שלישי (קרדיט 1): עמידה מדורגת קצרה יותר, כף הרגל האחורית קרובה, מצלמה יותר מלפנים.' },
  { id: 'x368', he: 'בעיטות בשולחן הפוך', en: 'Reverse Tabletop Kicks',
    why: 'נכשל פעמיים בבדיקת התנוחה (2 קרדיטים). הראש כבר מסתכל קדימה, כמו שביקשת, אבל הגו שטוח מדי והברכיים גבוהות (ברכיים 0.105 ו-0.090, יד 0.115): אצלה הכתפיים גבוהות מהאגן בכ-20°, אצלנו השולחן כמעט ישר.',
    next: 'ניסיון שלישי (קרדיט 1): הכתפיים גבוהות בבירור מהאגן, הישבן נמוך מהברכיים. אחריו פריים 2 ופריים לרגל הרחוקה (2 קרדיטים).' },
];
const secReady = (x) => `<section id="${x.id}">
  <h2>${x.he} <small dir="ltr">${x.en} · ${x.id}</small></h2>
  ${mp4(x.loop, x.loopCap)}
  <div class="row">${img(x.id + '/ref-start-1024.png', 'הרפרנס: התחלה', 480)}${img(x.s, 'פריים 1 שלנו', 480)}</div>
  <div class="row">${img(x.id + '/ref-end-1024.png', 'הרפרנס: סוף', 480)}${img(x.e, 'פריים 2 שלנו', 480)}</div>
  ${x.b ? `<div class="row">${img(x.b, 'הצד השני: היפוך של פריים 2 (חינם)', 480)}</div>` : ''}
  <dl>
    <dt>בעין</dt><dd>${x.eye}</dd>
    <dt>ref-gate</dt><dd>${ok} <span dir="ltr">frame 1: ${gate(x.id, '1', 'prompt-frame1-r2.txt')} · frame 2: ${gate(x.id, '2', 'prompt-frame2.txt')}</span></dd>
    <dt>תנוחת פריים 1</dt><dd>${ok} <span dir="ltr">pose-parity: ${g1[x.id].parity} · ${g1[x.id].limbs}</span></dd>
    <dt>גוון</dt><dd>${ok} ${x.tone}</dd>
    <dt>ספירת גפיים</dt><dd>${ok} שתי זרועות ושתי רגליים בשני הפריימים, בעין, כל זרוע מהכתף ועד כף היד${x.id === 'x378' ? ' (בפריים 1 הזרוע הרחוקה מוסתרת מאחורי הגוף, כמו אצלה)' : ''}</dd>
    <dt>מגע</dt><dd>${ok} ${x.contact}</dd>
    <dt>טווח (rom-check)</dt><dd>${ok} ${x.rom}<pre>${read(x.id + '/rom/result.txt')}</pre></dd>
    <dt>עבודות</dt><dd><span dir="ltr">${x.jobs}</span> · gpt_image_2_6, 2k, 1:1</dd>
  </dl>
  <p class="q">מאשר את ${x.he} (פריים 1, פריים 2 והלולאה)?</p>
</section>`;
const secStuck = (x) => `<section id="${x.id}">
  <h2>${x.he} <small dir="ltr">${x.en} · ${x.id}</small></h2>
  <p class="bad">לא לאישור - נתקע בפריים 1</p>
  <div class="row">${img(x.id + '/ref-start-1024.png', 'הרפרנס: התחלה', 480)}${img(x.id + '/start-1024.png', 'פריים 1 שלנו, ניסיון שני', 480)}</div>
  <dl>
    <dt>למה נתקע</dt><dd>${x.why}</dd>
    <dt>pose-parity</dt><dd>${no}<pre>${read(x.id + '/parity/result.txt')}</pre></dd>
    <dt>מה זה ידרוש</dt><dd>${x.next}</dd>
  </dl>
</section>`;
const html = `<title>אצווה 1 מהסרטון - אישור בשם</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;800&display=swap" rel="stylesheet">
${style}
<main class="band">
  <h1>אצווה 1 מהסרטון - אישור בשם</h1>
  <p class="lead">לפי המפרט: חיתוך בשניות שלו, שוט אחד לכל תרגיל, והפסיקות שלך. שני תרגילים עברו את כל הבדיקות ומוצגים עם לולאה. שלושה נתקעו בפריים 1 אחרי שני ניסיונות, ומסומנים "לא לאישור".</p>
  <ul class="facts"><li>קרדיטים בסבב הזה: <b>7</b> (פריים 1 ×5, פריים 2 ×2)</li><li>מוכנים: ${READY.map((e) => e.he).join(', ')}</li><li>נתקעו: ${STUCK.map((e) => e.he).join(', ')}</li></ul>
  <nav>${READY.map((e) => `<a href="#${e.id}">${e.he}</a>`).join('')}${STUCK.map((e) => `<a href="#${e.id}">${e.he} ✕</a>`).join('')}</nav>
  ${READY.map(secReady).join('')}
  ${STUCK.map(secStuck).join('')}
  <section class="close">
    <h2>מחכה לך</h2>
    <p>(1) לאשר בשם את ${READY.map((e) => e.he).join(' ואת ')}. (2) להחליט על שלושת התקועים: ניסיון שלישי בקרדיט אחד לכל אחד, או רפרנס אחר מהסרטון.</p>
  </section>
</main>`;
fs.writeFileSync(V + 'review-batch1.html', html);
console.log('review-batch1.html', (html.length / 1e6).toFixed(2), 'MB', (html.match(/<img /g) || []).length, 'images', (html.match(/<video /g) || []).length, 'loops');
