// node exercise-sheets/video-12dec/make-sheets-page.mjs - writes video-12dec/sheets.html: the contact sheets of contact-sheets.mjs, unprocessed,
//   grouped by exercise, each image also a plain link to its own file so the analysis chat can open it by URL. No approval needed (Asaf, 12 Dec).
import fs from 'node:fs';
const V = 'exercise-sheets/video-12dec/', BASE = 'https://asafyaniv123-dotcom.github.io/Nutrition-/exercise-sheets/video-12dec/sheets/';
const R = [['row', 'Supported Bent-Over Row · חתירה עם תמיכה', '00:11:10 – 00:12:30'], ['halo', 'Seated Straddle Halo · הילה בישיבה מפוסקת', '00:19:10 – 00:20:30'], ['kicks', 'Reverse Tabletop Kicks · בעיטות בשולחן הפוך', '00:32:25 – 00:33:30'], ['sidebend', 'Standing Side Bend (warm-up) · הטיה לצד', '00:01:16 – 00:02:06'], ['kneehug', 'Lying Knee Hug + the move before it · חיבוק ברך', '00:38:00 – 00:39:20'], ['twists', 'Batch 2 · Standing Torso Twists (warm-up) · סיבובי גו בעמידה', '00:01:03 – 00:01:37'], ['lungereach', 'Batch 2 · Alt. Lunge Reach (warm-up) · לאנג׳ עם הושטת יד', '00:02:03 – 00:02:37'], ['wrists', 'Batch 2 · Wrist Mobility on All Fours (warm-up) · מוביליטי לשורשי כף היד', '00:03:33 – 00:04:07'], ['ninety', 'Batch 2 · 90/90 Hip Switch (warm-up) · 90/90 לירכיים', '00:04:03 – 00:04:37'], ['hybridsquat', 'Batch 2 · Alt. Hybrid Squat · סקוואט היברידי', '00:05:33 – 00:06:23']];
const files = fs.readdirSync(V + 'sheets').filter((f) => f.endsWith('.jpg')).sort();
const sec = ([n, t, r]) => `<section id="${n}"><h2>${t}</h2><p>${r} · 1 frame/s · 4×3 per sheet · stamp = real video time</p>${files.filter((f) => f.startsWith(n + '_')).map((f) => `<figure><a href="sheets/${f}"><img src="sheets/${f}" alt="${n} ${f}" loading="lazy"></a><figcaption><a href="sheets/${f}">${BASE}${f}</a></figcaption></figure>`).join('')}</section>`;
const html = `<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Video contact sheets - 12 Dec</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;margin:0;padding:1em}h1{font-size:1.3em}h2{font-size:1.1em;margin:1.6em 0 .2em}p{color:#aaa;margin:.2em 0 .8em}figure{margin:0 0 1em}img{width:100%;max-width:1920px;display:block}figcaption{font-size:.75em;overflow-wrap:anywhere}a{color:#9cf}nav a{margin-right:1em}</style>
<h1>Contact sheets - youtu.be/Aip3tSCO96c</h1><p>Source: 1920×1080 download, ffmpeg fps=1, scale 480, tile 4×3. ${files.length} sheets.</p>
<nav>${R.map(([n]) => `<a href="#${n}">${n}</a>`).join('')}</nav>
${R.map(sec).join('')}`;
fs.writeFileSync(V + 'sheets.html', html);
console.log('sheets.html', files.length, 'sheets');
