// node exercise-sheets/variants-11dec/make-review-frame1.mjs - writes variants-11dec/review-frame1.html: the frame-1 approval page for the
//   first variant batch (11 Dec, 5 credits). Per exercise: the reference start crop beside our frame 1 (after the free tone fix), our
//   skeleton, and every gate this frame passed through - ref-gate (the prompt's hash), limb count (limbs.json), pose-parity
//   (<id>/parity/result.txt) and tone (tone-fit.txt, the output of tools/sheets/tone-fit.mjs). A frame that failed any gate carries
//   "לא לאישור" and is not offered for approval. Images are embedded as base64 JPEGs; image rows are direction:ltr.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/', V = D + 'variants-11dec/';
const jpg = (f, w) => {
  const out = execFileSync(FF, ['-v', 'error', '-i', D + f, '-vf', (w ? 'scale=' + w + ':-1:flags=lanczos,' : '') + 'format=yuvj444p', '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
  return 'data:image/jpeg;base64,' + out.toString('base64');
};
const img = (f, cap, w) => `<figure><img src="${jpg(f, w)}" alt="${cap}"><figcaption>${cap}</figcaption></figure>`;
const style = fs.readFileSync(D + 'wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', '.bad{background:#7a1f1f;color:#fff;padding:.5em .8em;border-radius:8px;font-weight:800;display:inline-block;margin:.4em 0}dd{min-width:0}.ok{color:#1d6b3a;font-weight:800}.no{color:#a32020;font-weight:800}pre{direction:ltr;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;box-sizing:border-box;font-size:.78em;background:#f4f1ea;padding:.6em;border-radius:6px}</style>');

const limbs = JSON.parse(fs.readFileSync(V + 'limbs.json', 'utf8'));
const tone = fs.readFileSync(V + 'tone-fit.txt', 'utf8');
const toneOf = (id) => { const m = tone.split('== ' + id + '\n')[1]?.split('\n== ')[0].trim().split('\n') || []; return { filter: m[0], line: m[1] || '', pass: /^PASS/.test(m[1] || '') }; };
const shaOf = (id) => { const o = execFileSync('node', ['tools/sheets/ref-gate.mjs', id, '1', D + id + '/prompt-frame1.txt'], { encoding: 'utf8' }).trim().split('\n'); return (o.at(-1).startsWith('PASS') ? 'PASS' : 'FAIL') + ' · prompt ' + (o.join(' ').match(/prompt (\w+)/) || [])[1]; };

const EX = [
  { id: 'x232', he: 'כפיפת מרפק בגומייה', en: 'Resistance Band Curl', job: '48fd20f8-b74a-4524-9c3b-8ca4e18af94b',
    eye: 'עומד כמו הרפרנס: שלושה רבעים, ידית בכל יד ליד הירכיים, הגומייה עולה מתחת לסוליות בשני קווים ישרים. היד הקדמית זוהרת בשתי הזרועות.' },
  { id: 'x233', he: 'שראג בגומייה', en: 'Resistance Band Shrug', job: 'f94cfe99-aa70-4922-96e4-2b914e5dfd68',
    eye: 'עומד כמו הרפרנס: זרועות ישרות, כתפיים רפויות, ידיות ליד הירכיים. הטרפז העליון זוהר משני צדי הצוואר.' },
  { id: 'x235', he: 'הרחקת ירכיים בגומייה', en: 'Banded Hip Abduction', job: '53261e22-08d4-49b7-9de8-ba8b988bf7cb',
    eye: 'מלפנים, חצי סקוואט, אגרופים צמודים מול החזה, גומייה סגורה מעל הברכיים ומתחת לשולי המכנס. צד הירך זוהר משני הצדדים.' },
  { id: 'x334', he: 'דדליפט סומו בקטלבל', en: 'Kettlebell Sumo Deadlift', job: '7e105b64-2b16-4f5e-a56c-4fdc4f6972fc',
    eye: 'הידיים, הראש, הברך והקרסול הקרובים במקום. אבל המצלמה מסובבת יותר לצד מאשר ברפרנס, ולכן הרגל הרחוקה (מימין בתמונה) יוצאת רחוק מדי לצד ולא נמוך מספיק: הקרסול 0.12 מגובה הדמות מהמקום שלו ברפרנס (מותר 0.08).',
    fix: 'ניסיון חוזר באותה הנחיה, עם משפט מצלמה חד יותר: "front three-quarter, the figure\'s far foot lower in the picture than the near foot, both feet the same distance from the kettlebell". קרדיט אחד.' },
  { id: 'x56', he: 'חתירה ברצועות TRX', en: 'TRX Row', job: '2fa5a3f7-9b8e-4184-96ba-02ea052c272c',
    eye: 'קו הגוף (1° מהרפרנס), הרצועה (2°), הכתף, הברך והקרסול במקום. אבל הזרועות ארוכות מדי קדימה: האגרוף 0.087 מגובה הדמות מהמקום שלו ברפרנס (מותר 0.08). פער קטן, אבל השער לא מתגמש.',
    fix: 'ניסיון חוזר באותה הנחיה, עם "the handles at the height of the face, a forearm\'s length in front of the chest - not at full reach". קרדיט אחד.' },
];

for (const e of EX) {
  e.limbs = limbs[e.id]; e.limbOk = e.limbs.arms === 2 && e.limbs.legs === 2;
  e.parity = fs.readFileSync(D + e.id + '/parity/result.txt', 'utf8').trim(); e.parOk = /PASS:/.test(e.parity);
  e.tone = toneOf(e.id); e.sha = shaOf(e.id); e.gateOk = /PASS/.test(e.sha);
  e.ok = e.limbOk && e.parOk && e.tone.pass && e.gateOk;
}
const mark = (ok) => ok ? '<span class="ok">עבר</span>' : '<span class="no">נכשל</span>';
const sec = (e) => `
<section class="ex" id="${e.id}">
  <header class="exh"><h2>${e.he}</h2><p class="sub"><span dir="ltr">${e.id} · ${e.en}</span></p>
  ${e.ok ? '' : '<p class="bad">לא לאישור - נכשל בבדיקת התנוחה</p>'}</header>
  <div class="row two">${img(e.id + '/ref-start-1024.png', 'הרפרנס - התחלה', 900)}${img(e.id + '/start.png', 'פריים 1 שלנו (אחרי תיקון הגוון)', 1100)}</div>
  <div class="row one">${img(e.id + '/skel-ours.png', 'ספירת גפיים על הפריים שלנו: ורוד = ימין הדמות, תכלת = שמאל', 900)}</div>
  <dl>
    <dt>בעין</dt><dd>${e.eye}</dd>
    <dt>ref-gate</dt><dd>${mark(e.gateOk)} <span dir="ltr">${e.sha}</span></dd>
    <dt>ספירת גפיים</dt><dd>${mark(e.limbOk)} ${e.limbs.arms} ידיים, ${e.limbs.legs} רגליים</dd>
    <dt>תנוחה (pose-parity)</dt><dd>${mark(e.parOk)}<pre>${e.parity}</pre></dd>
    <dt>גוון (tone-check)</dt><dd>${mark(e.tone.pass)} הפריים הגולמי נכשל בגוון כמו כל החמישה (רווי מדי), ותוקן חינם במסנן צבע גלובלי אחד:<pre>${e.tone.filter}\n${e.tone.line}</pre></dd>
    <dt>עבודה</dt><dd><span dir="ltr">${e.job}</span> · gpt_image_2_6, 2k, 1:1 · קרדיט 1</dd>
    ${e.fix ? `<dt>מה אני מציע</dt><dd>${e.fix}</dd>` : ''}
  </dl>
  ${e.ok ? `<p class="q">מאשר את פריים 1 של ${e.he}? אחרי אישור בשם - קרדיט אחד לפריים 2.</p>` : ''}
</section>`;
const good = EX.filter((e) => e.ok), bad = EX.filter((e) => !e.ok);
const html = `<title>אישור פריים 1 - וריאציות, אצווה 1</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;800&display=swap" rel="stylesheet">
${style}
<main class="band">
  <h1>אישור פריים 1 - וריאציות, אצווה 1</h1>
  <p class="lead">פריים 1 לחמשת התרגילים שאישרת, כל אחד מהרפרנס שלו בלבד, ועבר את כל השערים לפני שהוא מוצג כאן. ${good.length} עברו הכל ומוצגים לאישור. ${bad.length} נכשלו בבדיקת התנוחה ומסומנים "לא לאישור" - הם כאן רק כדי שתראה מה יצא.</p>
  <ul class="facts"><li>קרדיטים שהוצאו: <b>5</b> (פריים 1 בלבד)</li><li>שום קרדיט על פריים 2 לפני אישור שלך בשם</li><li>עברו: ${good.map((e) => e.he).join(', ')}</li><li>לא לאישור: ${bad.map((e) => e.he).join(', ') || 'אין'}</li></ul>
  <nav>${EX.map((e) => `<a href="#${e.id}">${e.he}${e.ok ? '' : ' ✕'}</a>`).join('')}</nav>
  ${EX.map(sec).join('')}
  <section class="close">
    <h2>מחכה לך</h2>
    <p>(1) לאשר בשם את פריים 1 של ${good.map((e) => e.he).join(', ')} - ואז קרדיט אחד לפריים 2 של כל אחד. ${bad.length ? `(2) ל${bad.map((e) => e.he).join(' ול')}: לאשר ניסיון חוזר של פריים 1 (קרדיט אחד לכל אחד, ${bad.length} סה"כ) עם התיקון שכתוב תחת "מה אני מציע".` : ''}</p>
  </section>
</main>`;
fs.writeFileSync(V + 'review-frame1.html', html);
console.log('review-frame1.html', (html.length / 1e6).toFixed(2), 'MB', (html.match(/<img /g) || []).length, 'images', 'ok:', good.map((e) => e.id).join(' '), 'bad:', bad.map((e) => e.id).join(' '));
