// node exercise-sheets/video-12dec/make-review-flux2.mjs - writes video-12dec/review-flux2.html: x358 and x365 made again after
//   Asaf's 13 Dec notes (no hand repair after the model; the material carries our smooth head; a wider mask round the hands and
//   dumbbells; the chest as a zone edit; close-ups beside every frame), and x377 as one mobility frame. Every frame stands beside
//   the video frame it was edited from AND its close-up sheet (head, each hand with its dumbbell, the overlaps, the chest), which
//   is what the gate was answered from. Nothing here is marked ready: the chest is still not smooth (see the page).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const FF = process.env.TEMP + '/fftool/node_modules/ffmpeg-static/ffmpeg.exe';
const D = 'exercise-sheets/', V = D + 'video-12dec/';
const jpg = (f, w = 900) => {
  const out = execFileSync(FF, ['-v', 'error', '-i', D + f, '-vf', `scale=${w}:-1:flags=lanczos,format=yuvj444p`, '-q:v', '3', '-f', 'image2pipe', '-vcodec', 'mjpeg', '-'], { maxBuffer: 64 << 20 });
  return 'data:image/jpeg;base64,' + out.toString('base64');
};
const img = (f, cap, w) => `<figure><img src="${jpg(f, w)}" alt="${cap}"><figcaption><b>${cap}</b></figcaption></figure>`;
const wide = (f, cap) => `<figure class="wide"><img src="${jpg(f, 1600)}" alt="${cap}"><figcaption><b>${cap}</b></figcaption></figure>`;
const mp4 = (f, cap) => `<figure><video src="data:video/mp4;base64,${fs.readFileSync(D + f).toString('base64')}" autoplay loop muted playsinline></video><figcaption><b>${cap}</b></figcaption></figure>`;
const style = fs.readFileSync(D + 'wave1-1dec/make-review-refs.mjs', 'utf8').match(/<style>[\s\S]*?<\/style>/)[0]
  .replace('</style>', 'video{width:100%;max-width:560px;border-radius:10px;display:block}.wide img{width:100%;max-width:1600px}.gate li{margin:.3em 0}.no{color:#a33;font-weight:bold}.yes{color:#2a7a2a;font-weight:bold}</style>');

const EX = [
  { id: 'x358', he: 'סקוואט היברידי במשקולות', loop: 'x358/fseq2/anim.mp4',
    frames: [['x358/flux2-start', 'עמידה', 'x358/ref-start-1024.png', 'נוצר מחדש עם ה-mask האחיד (בגרסה הראשונה הייתה מדרגה ישרה בירך). ראש חלק, ירך שלמה מאחורי המשקולת. <span class="no">פטמות.</span>'],
      ['x358/flux2-swap', 'החלפה', 'x358/ref-swap-1024.png', 'ראש: היו קווי פנים עמומים, ועריכת האזור החליקה אותו. <span class="no">פטמות נשארו אחרי עריכת האזור.</span>'],
      ['x358/flux2-end', 'סקוואט', 'x358/ref-end-1024.png', 'ראש חלק, המשקולת התחתונה שלמה, בלי משקולת כפולה. <span class="no">פטמה.</span> (עריכת האזור הסירה אותה, אבל השאירה תפר בגבול האזור, ולכן כאן הגרסה בלעדיה.)']] },
  { id: 'x365', he: 'הילה במשקולת בישיבה מפוסקת', loop: 'x365/fseq2/anim.mp4',
    frames: [['x365/flux2-start', 'התחלה', 'x365/flux2-start/ref.png', 'נוצר מחדש: בראשון לנעליים הייתה סוליה אפורה של נעל אמיתית. ראש חלק, נעליים בענבר. <span class="no">פטמות.</span>'],
      ['x365/flux2-s1', 'צד אחד של הראש', 'x365/flux2-s1/ref.png', 'ראש חלק, יד ומשקולת שלמות. <span class="no">פטמות</span> - שתי עריכות אזור לא הסירו אותן (בשנייה החזה בקלט כבר היה חלק, והמודל צייר אותן מחדש, עם תפר).'],
      ['x365/flux2-end', 'מאחורי הראש', 'x365/flux2-end/ref.png', 'ראש: היו קווי פנים, ועריכת האזור החליקה אותו. <span class="no">פטמות עמומות נשארו.</span>'],
      ['x365/flux2-s3', 'הצד השני', 'x365/flux2-s3/ref.png', 'ראש חלק, בלי שעון. <span class="no">פטמה עמומה.</span>']] },
];
const sec = (e) => `<section><h2>${e.he} <span dir="ltr">(${e.id})</span> - <span class="no">לא לאישור</span></h2>
${mp4(e.loop, 'הלולאה, כמו שהיא עכשיו')}
${e.frames.map(([d, cap, ref, note]) => `<h3>${cap}</h3><div class="row">${img(ref, 'הסרטון')}${img(d + '/final.png', 'שלנו')}</div>${wide(d + '/zoom.jpg', 'תקריבים: ' + cap)}<p>${note}</p>`).join('\n')}</section>`;

const html = `<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>x358, x365, x377 - אחרי ההערות של 13.12</title>${style}</head><body>
<h1>x358, x365, x377 - אחרי ההערות שלך</h1>
<p><b>מה השתנה בתהליך:</b> בחיתוך החומר יש עכשיו את הראש החלק של EARLY. ה-mask אחיד, כ-30 פיקסלים סביב כל הגוף, כולל הידיים והמשקולות; גבול המלבן הקודם הוא מה שחתך את הירך. אחרי המודל רק זוהר וגודל על כל התמונה. אין טשטוש, אין העתקת עור ואין החזרת פיקסלים, והכלי של העתקת העור נמחק.</p>
<p><b>מה עבד:</b> ראשים חלקים בכל שבעת הפריימים, אחרי עריכת אזור של הראש בשניים מהם. הירך שלמה מאחורי המשקולת, ואין משקולת כפולה. לא נשאר שעון.</p>
<p class="no">מה לא עבד: החזה. FLUX מצייר פטמות בכל פריים, גם כשחומר הדמות (EARLY) חלק לגמרי. עריכת אזור של החזה לא מסירה אותן: המודל מצייר אותן מחדש ומשאיר תפר. ולכן אף פריים כאן לא מסומן לאישור.</p>
${EX.map(sec).join('\n')}
<section><h2>מעבר 90/90 לירכיים <span dir="ltr">(x377)</span>: פריים אחד, ידיים על הברך הקדמית - <span class="no">נתקע</span></h2>
<p>התנוחה מהסרטון יצאה נכונה. אבל בשני הניסיונות הראש בפרופיל יצא עם פנים מלאות (עין, אף, שפתיים), וגם עם פטמה. בניסיון הראשון החומר היה מהדמות הכחולה של x374, שיש לה פנים. בשני החומר היה ה-EARLY החלק, צבוע לכחול, וההוראה הייתה "בלי עיניים, אף ופה", והמודל צייר פנים בכל זאת.</p>
<div class="row">${img('x377/flux-peak/ref.png', 'הסרטון, 258.5 שניות')}${img('x377/flux-peak/final-v1.png', 'ניסיון 1')}${img('x377/flux-peak/final.png', 'ניסיון 2')}</div>
${wide('x377/flux-peak/zoom-v1.jpg', 'תקריבים, ניסיון 1')}${wide('x377/flux-peak/zoom.jpg', 'תקריבים, ניסיון 2')}
</section>
<section><h2>קרדיטים</h2><p>8.5 בסבב הזה, כל פריים בחצי קרדיט: 7 פריימים מחדש, 2 פריימי התחלה מחדש, 6 עריכות אזור ו-2 ניסיונות ל-x377.</p></section>
</body></html>`;
fs.writeFileSync(V + 'review-flux2.html', html);
console.log('ok', V + 'review-flux2.html', (html.length / 1e6).toFixed(1) + ' MB');
