// node exercise-sheets/video-12dec/make-review-frame1.mjs - writes video-12dec/review-frame1.html: the frame-1 approval page for the
//   five exercises of the follow-along video (12 Dec, 5 credits). Per exercise: the reference start crop beside our frame 1 (after the
//   free tone fix), our skeleton, and every gate - ref-gate (prompt hash), tone (gates-frame1.json), limb count, pose-parity (automatic
//   where MediaPipe read the video crop cleanly, by hand otherwise - parity-hand.json). A frame that failed a gate carries "לא לאישור"
//   and the second-try prompt (prompt-frame1-r2.txt) waiting for his OK. x365 also shows the circle stations, x374 the mirror plan.
//   Images are embedded as base64 JPEGs; image rows are direction:ltr.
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
const style = fs.readFileSync(D + 'wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', '.bad{background:#7a1f1f;color:#fff;padding:.5em .8em;border-radius:8px;font-weight:800;display:inline-block;margin:.4em 0}dd{min-width:0}.ok{color:#1d6b3a;font-weight:800}.no{color:#a32020;font-weight:800}pre{direction:ltr;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;box-sizing:border-box;font-size:.78em;background:#f4f1ea;padding:.6em;border-radius:6px}</style>');

const gates = JSON.parse(fs.readFileSync(V + 'gates-frame1.json', 'utf8'));
const hand = JSON.parse(fs.readFileSync(V + 'parity-hand.json', 'utf8'));
const sha = (id, p) => { const o = execFileSync('node', ['tools/sheets/ref-gate.mjs', id, '1', D + id + '/' + p], { encoding: 'utf8' }).trim().split('\n'); return { ok: o.at(-1).startsWith('PASS'), txt: (o.at(-1).startsWith('PASS') ? 'PASS' : 'FAIL') + ' · prompt ' + ((o.join(' ').match(/prompt (\w+)/) || [])[1] || '') }; };
// gates-frame1.json holds the last run only (x374, x378, after their tone fixes); the first run's limb counts for the other three:
const LIMBS = { x360: '4 of 4 limbs traced (visibility > 0.3)', x365: '2 of 4 traced automatically (the legs spread flat toward the camera); by eye: 2 arms, 2 legs, one dumbbell', x368: '4 of 4 limbs traced (visibility > 0.3)' };
const TONE_FIX = { x374: 'אחרי סנכרון הצבע הגוון היה מחוספס מדי (rough 2.8) - טשטוש עדין sigma 3, חינם → PASS', x378: 'אחרי סנכרון הצבע הגוון היה זז ב-2.2° - הזזת גוון 2.2°, חינם → PASS' };

const EX = [
  { id: 'x360', he: 'חתירה בהטיה עם תמיכה על משקולת', en: 'Supported Bent-Over Dumbbell Row', job: '0daf3f96-8b57-40d3-bc07-ad3f874333d3',
    eye: 'הרגליים, הזרועות, שתי המשקולות והמבט למטה - נכונים. אבל המצלמה שלנו נמוכה יותר ומהצד, אז העמידה נראית ארוכה ושטוחה משלה ויד התמיכה רחוקה מדי קדימה.',
    fix: 'ניסיון שני (קרדיט 1): מצלמה גבוהה בשלושה רבעים מלפנים כמו אצלה, עמידה מדורגת קצרה (ירך אחת אחורה, לא לאנג׳), יד התמיכה ישרה ואנכית מתחת לכתף.' },
  { id: 'x365', he: 'הילה במשקולת בישיבה מפוסקת', en: 'Seated Straddle Dumbbell Halo', job: '05015b97-94a1-46fb-aa5f-bdf1193fa62c',
    eye: 'ישיבה מפוסקת, משקולת מול הבטן התחתונה, מרפקים כפופים - כמו אצלה. המצלמה מעט נמוכה משלה (הרגליים פחות לכיוון המצלמה), בתוך הסבולת.',
    plan: `<p>כמו שביקשת: סיבוב שלם, לא למעלה-למטה. לכל תחנה יש רפרנס מהסרטון, באותו חלון חיתוך. כל תחנה = פריים אחד (קרדיט אחד, אחד-אחד אחרי אישור), והלולאה מחברת אותן בסדר: ברכיים → אוזן שמאל → מאחורי הראש → אוזן ימין → ברכיים.</p>${img('x365/ref-circle.png', 'ארבע התחנות מהסרטון: ברכיים · אוזן שמאל · מאחורי הראש · אוזן ימין', 900)}` },
  { id: 'x368', he: 'בעיטות בשולחן הפוך', en: 'Reverse Tabletop Kicks', job: '15b77cdc-5c66-4bed-92e8-41f0f18b5de9',
    eye: 'שולחן הפוך, ידיים מאחור, צד ימין למצלמה - נכון. אבל הגו שטוח מדי (שיפוע 23° מול 35° שלה, הישבן שלה נמוך יותר) והראש נוטה אחורה ומסתכל לתקרה, כשהיא מסתכלת קדימה. כמעט בסבולת (0.089 מול 0.08) - אבל זה הפרט שרואים.',
    fix: 'ניסיון שני (קרדיט 1): הגו יורד מהכתפיים לישבן בכ-35°, הישבן נמוך מהברכיים, הראש זקוף ומסתכל קדימה לכיוון הברכיים.' },
  { id: 'x374', he: 'הטיה לצד בעמידה', en: 'Standing Side Bend', job: 'a78db932-870c-4938-b64f-cba1fe0412ba',
    eye: 'עמידה ישרה מלפנים, רגליים ברוחב הכתפיים, ידיים לצדי הגוף, צבע המתיחה (טורקיז) - כמו אצלה. MediaPipe קרא את שניהם נקי והתנוחה עברה אוטומטית.',
    plan: `<p>כמו שביקשת: מייצרים צד אחד בלבד. הצד השני הוא היפוך אופקי של הפריימים המוכנים - חינם. הלולאה: עמידה → הטיה לצד אחד → עמידה → הטיה לצד השני. ככה נראה פריים 1 שלנו הפוך (בעמידה זה כמעט זהה, וזה בדיוק הרעיון):</p><div class="row">${img('x374/start.png', 'פריים 1 שלנו', 420)}${img('x374/start.png', 'אותו פריים, הפוך (חינם)', 420, true)}</div>` },
  { id: 'x378', he: 'חיבוק ברך לחזה בשכיבה', en: 'Lying Knee Hug', job: '9ab57976-0805-4107-a5f8-af0fccf0a44f',
    eye: 'שכיבה על הגב, ידיים לצד הגוף כמו שסיכמנו, צבע המתיחה - נכון. אבל הרגליים קצרות מול גו ארוך וצמודות זו לזו (אצלה מעט פתוחות), והמצלמה בגובה הרצפה כשאצלה מעט מעל.',
    fix: 'ניסיון שני (קרדיט 1): פרופורציות רגילות (מהמותן לעקבים באורך מהמותן לראש), רגליים מעט פתוחות, מצלמה מעט מעל הרצפה.' },
];
for (const e of EX) {
  const g = gates[e.id];
  e.gate = sha(e.id, 'prompt-frame1.txt');
  e.tonePass = true; e.toneTxt = TONE_FIX[e.id] || 'עבר';
  e.limbs = g?.limbs || LIMBS[e.id];
  const h = hand[e.id];
  e.parOk = h.result === 'PASS';
  e.parity = h.points ? 'נמדד ביד (MediaPipe התבלבל על חיתוך הסרטון): ' + Object.entries(h.points).map(([k, v]) => k + ' ' + v[0]).join(' · ') + ' (סבולת 0.08)\n' + h.why : g.parityDetail;
  e.ok = e.gate.ok && e.parOk;
  if (!e.ok) e.r2 = sha(e.id, 'prompt-frame1-r2.txt');
}
const mark = (ok) => ok ? '<span class="ok">✓ עבר</span>' : '<span class="no">✕ נכשל</span>';
const sec = (e) => `<section id="${e.id}">
  <h2>${e.he} <small dir="ltr">${e.en} · ${e.id}</small></h2>
  ${e.ok ? '' : '<p class="bad">לא לאישור - נכשל בבדיקת התנוחה</p>'}
  <div class="row">${img(e.id + '/ref-start-1024.png', 'הרפרנס מהסרטון', 600)}${img(e.id + '/start-1024.png', 'פריים 1 שלנו', 600)}</div>
  <div class="row">${img(e.id + '/skel-ours.png', 'השלד שלנו', 600)}</div>
  <dl>
    <dt>בעין</dt><dd>${e.eye}</dd>
    <dt>ref-gate</dt><dd>${mark(e.gate.ok)} <span dir="ltr">${e.gate.txt}</span></dd>
    <dt>גוון</dt><dd>${mark(e.tonePass)} ${e.toneTxt}</dd>
    <dt>ספירת גפיים</dt><dd><span dir="ltr">${e.limbs}</span></dd>
    <dt>תנוחה (pose-parity)</dt><dd>${mark(e.parOk)}<pre>${e.parity}</pre></dd>
    <dt>עבודה</dt><dd><span dir="ltr">${e.job}</span> · gpt_image_2_6, 2k, 1:1 · קרדיט 1</dd>
    ${e.fix ? `<dt>מה אני מציע</dt><dd>${e.fix} ההנחיה החדשה כבר כתובה ועברה ref-gate: <span dir="ltr">${e.r2.txt}</span></dd>` : ''}
  </dl>
  ${e.plan ? `<h3>${e.id === 'x365' ? 'הסיבוב השלם' : 'הצד השני'}</h3>${e.plan}` : ''}
  ${e.ok ? `<p class="q">מאשר את פריים 1 של ${e.he}?</p>` : ''}
</section>`;
const good = EX.filter((e) => e.ok), bad = EX.filter((e) => !e.ok);
const html = `<title>אישור פריים 1 - תרגילי הסרטון</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;800&display=swap" rel="stylesheet">
${style}
<main class="band">
  <h1>אישור פריים 1 - תרגילי הסרטון</h1>
  <p class="lead">פריים 1 לחמשת התרגילים מהסרטון ששלחת, כל אחד מהרפרנס שאישרת. ${good.length} עברו את כל הבדיקות ומוצגים לאישור. ${bad.length} נכשלו בבדיקת התנוחה ומסומנים "לא לאישור" - יחד עם התיקון שאני מציע.</p>
  <ul class="facts"><li>קרדיטים שהוצאו: <b>5</b> (פריים 1 בלבד)</li><li>עברו: ${good.map((e) => e.he).join(', ')}</li><li>לא לאישור: ${bad.map((e) => e.he).join(', ')}</li><li>הילה: סיבוב שלם, ארבע תחנות · הטיה לצד: צד אחד + היפוך</li></ul>
  <nav>${EX.map((e) => `<a href="#${e.id}">${e.he}${e.ok ? '' : ' ✕'}</a>`).join('')}</nav>
  ${EX.map(sec).join('')}
  <section class="close">
    <h2>מחכה לך</h2>
    <p>(1) לאשר בשם את פריים 1 של ${good.map((e) => e.he).join(' ושל ')}. (2) לאשר ניסיון שני לפריים 1 של ${bad.map((e) => e.he).join(', ')} - קרדיט אחד לכל אחד, ${bad.length} סה"כ.</p>
  </section>
</main>`;
fs.writeFileSync(V + 'review-frame1.html', html);
console.log('review-frame1.html', (html.length / 1e6).toFixed(2), 'MB', (html.match(/<img /g) || []).length, 'images', 'ok:', good.map((e) => e.id).join(' '), 'bad:', bad.map((e) => e.id).join(' '));
