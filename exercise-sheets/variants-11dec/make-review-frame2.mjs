// node exercise-sheets/variants-11dec/make-review-frame2.mjs - writes variants-11dec/review-frame2.html: the frame-2 (end pose) page for the
//   first variant batch (12 Dec, 5 credits). Asaf approved all five frame 1s by name. Per exercise: our frame 1, our frame 2 and the reference
//   end crop side by side, and the frame-2 gates in the skill's order - ref-gate, contact-check (<id>/contact.txt), rom-check
//   (<id>/rom/result.txt, only for frames that passed contact) and, for a frame that passed both, limb count and tone. A frame that failed any
//   gate is marked "לא לאישור" and carries the start/end overlay that shows why, plus the fix proposed for a retry. Images embedded as base64.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/', V = D + 'variants-11dec/';
const jpg = (f, w) => 'data:image/jpeg;base64,' + execFileSync(FF, ['-v', 'error', '-i', D + f, '-vf', (w ? 'scale=' + w + ':-1:flags=lanczos,' : '') + 'format=yuvj444p', '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 }).toString('base64');
const img = (f, cap, w) => `<figure><img src="${jpg(f, w)}" alt="${cap}"><figcaption>${cap}</figcaption></figure>`;
const style = fs.readFileSync(D + 'wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', '.row.three{display:grid;grid-template-columns:repeat(3,1fr);gap:.6em;direction:ltr}@media(max-width:640px){.row.three{grid-template-columns:1fr}}.bad{background:#7a1f1f;color:#fff;padding:.5em .8em;border-radius:8px;font-weight:800;display:inline-block;margin:.4em 0}.ok{color:#1d6b3a;font-weight:800}.no{color:#a32020;font-weight:800}dd{min-width:0}pre{direction:ltr;text-align:left;white-space:pre-wrap;overflow-wrap:anywhere;max-width:100%;box-sizing:border-box;font-size:.78em;background:#f4f1ea;padding:.6em;border-radius:6px}</style>');
const gate = (id) => { const o = execFileSync('node', ['tools/sheets/ref-gate.mjs', id, '2', D + id + '/prompt-frame2.txt'], { encoding: 'utf8' }).trim().split('\n'); return { ok: o.at(-1).startsWith('PASS'), sha: (o.join(' ').match(/prompt (\w+)/) || [])[1] }; };
const rd = (f) => fs.existsSync(D + f) ? fs.readFileSync(D + f, 'utf8').trim() : '';

const EX = [
  { id: 'x232', he: 'כפיפת מרפק בגומייה', en: 'Resistance Band Curl', job: '7790ab28-3b4f-4c90-b175-d82a2cbd72e1',
    eye: 'שתי האמות עלו עד הכתפיים, המרפקים נשארו צמודים לצלעות, הגומייה עדיין מתחת לשתי הסוליות ועולה בקו ישר לכל ידית. הרגליים, המכנס והראש לא זזו.',
    limbs: '2 ידיים, 2 רגליים (שלד על פריים הסוף)', tone: rd('variants-11dec/tone-fit-end.txt').split('\n').slice(1).join('\n') },
  { id: 'x233', he: 'שראג בגומייה', en: 'Resistance Band Shrug', job: '3a393e81-1133-4e19-982b-4a1e215d87e7',
    eye: 'הכתפיים עלו והצוואר התקצר - התנועה עצמה נכונה. אבל הדמות כולה התקצרה: הראש נשאר במקום, וכפות הרגליים והמכנס עלו כ-40 פיקסלים. בלולאה זה ייראה כמו רגליים שקופצות מהרצפה.',
    fix: 'ניסיון חוזר עם נעילה מפורשת: "the sneakers, the legs and the shorts stay at exactly the same pixels - the figure does not get shorter; only the shoulders, the arms and the handles move up". קרדיט אחד.' },
  { id: 'x235', he: 'הרחקת ירכיים בגומייה', en: 'Banded Hip Abduction', job: '649aa7de-adf3-4b50-9923-ec490316e297',
    eye: 'הברכיים נפתחו החוצה בטווח מלא, והראש והידיים לא זזו (1.5 ו-1.3 פיקסלים). אבל כפות הרגליים עלו כ-50 פיקסלים - השוקיים התקצרו - והנעליים צוירו מחדש, אז אי אפשר למדוד אותן.',
    fix: 'ניסיון חוזר: "both sneakers stay on exactly the same spots on the floor as in Image 1, the shins become longer and slanted to reach them - the feet do not rise". קרדיט אחד.' },
  { id: 'x334', he: 'דדליפט סומו בקטלבל', en: 'Kettlebell Sumo Deadlift', job: 'b922f3cf-9d54-4873-9f5e-d2b4797750f2',
    eye: 'עומד זקוף, הקטלבל תלוי בין הרגליים, המצלמה של פריים 1 נשמרה. אבל הדמות קטנה ב-8% וכף הרגל הרחוקה זזה: גם אחרי שהקטנתי את פריים 1 על הסוליות (כמו ב-x335) הרגל הרחוקה נשארת 25 פיקסלים מהמקום, והתיקון בקוד משאיר סוליה כפולה.',
    fix: 'ניסיון חוזר: "the same scale as Image 1 - the standing figure is taller, not smaller; both sneakers on exactly the same spots", ושוליים למעלה כדי שהראש ייכנס. קרדיט אחד.' },
  { id: 'x56', he: 'חתירה ברצועות TRX', en: 'TRX Row', job: '73fbf0c4-07ae-4765-bbf1-06e31219dba5',
    eye: 'הגוף התקרב כקרש ישר סביב העקבים, והעקבים במקום (4.6 פיקסלים). הידיים הגיעו לחזה. אבל המרפק עצר בגובה החזה, וברפרנס הוא יורד עד הצלעות התחתונות: הוא עבר 57% מהטווח (מינימום 60%).',
    fix: 'ניסיון חוזר: "the elbows drop and pull back low beside the lower ribs, as in Image 2 - not out at chest height". קרדיט אחד.' },
];
for (const e of EX) {
  e.g = gate(e.id); e.contact = rd(e.id + '/contact.txt'); e.cOk = /^PASS/m.test(e.contact);
  e.rom = rd(e.id + '/rom/result.txt'); e.rOk = /^PASS/m.test(e.rom);
  e.ok = e.g.ok && e.cOk && e.rOk && !!e.limbs && /^PASS/m.test(e.tone || '');
}
const mark = (ok) => ok ? '<span class="ok">עבר</span>' : '<span class="no">נכשל</span>';
const sec = (e) => `
<section class="ex" id="${e.id}">
  <header class="exh"><h2>${e.he}</h2><p class="sub"><span dir="ltr">${e.id} · ${e.en}</span></p>
  ${e.ok ? '' : '<p class="bad">לא לאישור - נכשל בשער של פריים 2</p>'}</header>
  <div class="row three">${img(e.id + '/start.png', 'פריים 1 (אישרת)', 700)}${img(e.id + (e.ok ? '/end.png' : '/end-raw.png'), 'פריים 2 שלנו' + (e.ok ? ' (אחרי תיקון הגוון)' : ' (גולמי)'), 700)}${img(e.id + '/ref-end-1024.png', 'הרפרנס - סוף', 600)}</div>
  ${e.ok ? `<div class="row one">${img(e.id + '/skel-end-ours.png', 'ספירת גפיים על פריים 2', 800)}</div>` : `<div class="row one">${img(e.id + '/blend-end.png', 'שני הפריימים זה על זה - מה שאמור לעמוד במקום צריך להיראות פעם אחת', 900)}</div>`}
  <dl>
    <dt>בעין</dt><dd>${e.eye}</dd>
    <dt>ref-gate</dt><dd>${mark(e.g.ok)} <span dir="ltr">prompt ${e.g.sha}</span></dd>
    <dt>מה שקבוע (contact-check)</dt><dd>${mark(e.cOk)}<pre>${e.contact}</pre></dd>
    <dt>טווח (rom-check)</dt><dd>${e.rom ? mark(e.rOk) + '<pre>' + e.rom + '</pre>' : 'לא נמדד - הפריים נכשל כבר בשער הקודם'}</dd>
    ${e.ok ? `<dt>ספירת גפיים</dt><dd>${mark(true)} ${e.limbs}</dd><dt>גוון</dt><dd>${mark(true)} תוקן חינם במסנן צבע גלובלי אחד:<pre>${e.tone}</pre></dd>` : ''}
    <dt>עבודה</dt><dd><span dir="ltr">${e.job}</span> · עריכה של פריים 1, gpt_image_2_6, 2k · קרדיט 1</dd>
    ${e.fix ? `<dt>מה אני מציע</dt><dd>${e.fix}</dd>` : ''}
  </dl>
  ${e.ok ? `<p class="q">מאשר את פריים 2 של ${e.he}? אחרי אישור בשם - שלב ג (נעילת רגליים, סנכרון צבע, לולאה) בחינם, ואז דף לולאה.</p>` : ''}
</section>`;
const good = EX.filter((e) => e.ok), bad = EX.filter((e) => !e.ok);
const html = `<title>אישור פריים 2 - וריאציות, אצווה 1</title>
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Heebo:wght@400;600;800&display=swap" rel="stylesheet">
${style}
<main class="band">
  <h1>אישור פריים 2 - וריאציות, אצווה 1</h1>
  <p class="lead">פריים הסוף של חמשת התרגילים, כל אחד עריכה ישירה של פריים 1 שאישרת, עם חיתוך הסוף מהרפרנס כסמכות היחידה על התנוחה. ${good.length} עבר את כל השערים ומוצג לאישור. ${bad.length} נכשלו - הם כאן מסומנים "לא לאישור", עם החפיפה שמראה למה ועם התיקון שאני מציע.</p>
  <ul class="facts"><li>קרדיטים על פריים 2: <b>5</b></li><li>עבר: ${good.map((e) => e.he).join(', ') || 'אין'}</li><li>לא לאישור: ${bad.map((e) => e.he).join(', ') || 'אין'}</li></ul>
  <nav>${EX.map((e) => `<a href="#${e.id}">${e.he}${e.ok ? '' : ' ✕'}</a>`).join('')}</nav>
  ${EX.map(sec).join('')}
  <section class="close">
    <h2>מחכה לך</h2>
    <p>(1) לאשר בשם את פריים 2 של ${good.map((e) => e.he).join(', ')} - ואז הלולאה, בחינם. (2) לאשר ניסיון חוזר של פריים 2 ל${bad.map((e) => e.he).join(', ל')}: קרדיט אחד לכל אחד (${bad.length} סה"כ), עם התיקון שכתוב תחת "מה אני מציע".</p>
  </section>
</main>`;
fs.writeFileSync(V + 'review-frame2.html', html);
console.log('review-frame2.html', (html.length / 1e6).toFixed(2), 'MB', (html.match(/<img /g) || []).length, 'images', 'ok:', good.map((e) => e.id).join(' '), 'bad:', bad.map((e) => e.id).join(' '));
