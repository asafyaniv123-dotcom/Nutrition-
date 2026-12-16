// node exercise-sheets/workouts/seam-fix/page.mjs -> seam-fix/index.html (16 Dec, his answer: x192 a hold, so one still frame of it, starting at "replace"; x407 shown for an eye check though loop-check counts 2; x427 stays): the 11 loops tools/sheets/seam-scan.py found jumping at the
//   seam, each beside a fixed candidate (build.sh, loop-v3.mp4), for Asaf to decide one by one (16 Dec: "not replaced automatically -
//   in Pilates and the upper body he said before that the loops looked smooth to him"). Every box starts at "keep the current one";
//   ✅ means replace. Per item: the seam before and after (seam-scan), the candidate's length against the pace it was aimed at, its
//   join (direct, or how many in-between frames), and loop-check (one rep, length +-10%). A candidate that fails loop-check is not
//   shown (the skill's rule: a loop that fails does not go on a page) - the item says why instead. The join frames as a strip,
//   checked by eye before the page goes out; JOIN_NOTE carries what was seen. Media embedded (review pages embed their images).
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
import {reviewKit} from '../../../tools/sheets/review-kit.mjs';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1')), R = path.join(D,'../../..'), W = path.join(R,'exercise-sheets/workouts');
const PY = path.join(process.env.TEMP,'rbg/Scripts/python.exe'), TMP = path.join(process.env.TEMP,'seam-fix'); fs.mkdirSync(TMP,{recursive:true});
const E = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(R,'data/exercises.json'),'utf8')).exercises.map((e) => [e.id, e]));
const SEAMS = JSON.parse(fs.readFileSync(path.join(W,'seams.json'),'utf8'));
// id, workout, folder of the candidate (or the file for x192), her rep, kind, the target build.sh aimed at; HR = the returns to the
// start pose inside ONE of her reps (loop-check --her-returns): alternating sides (x393, x395) and a two-part move (x407) pass it once
const HR = { x393: 1, x395: 1, x407: 1 };
const ITEMS = [
  ['x407','3guGRzS1oLA','3guGRzS1oLA/ve/23-standing-side-leg-lift-elbow-to-knee',3.9,'control',3.9],
  ['x423','3guGRzS1oLA','3guGRzS1oLA/ve/73-side-lying-hamstring-curl',2.9,'control',2.9],
  ['x426','3guGRzS1oLA','3guGRzS1oLA/ve/88-prone-cactus-pull-reach',3.4,'control',3.4],
  ['x427','3guGRzS1oLA','3guGRzS1oLA/ve/92-prone-swim-arms-leg-open-close',3.2,'control',3.2],
  ['x192','AnYl6Nk9GOA',null,null,'control',null],
  ['x454','M0nREQKiAdo','M0nREQKiAdo/ve/15',3.84,'strength',3.84],
  ['x462','vJCex3OdKtE','vJCex3OdKtE/ve/7-bosu-crunch-march',3.88,'control',3.88],
  ['x391','fJQmoPKvjTg','fJQmoPKvjTg/ve/upright-row-90',6.8,'strength',4.0],
  ['x392','fJQmoPKvjTg','fJQmoPKvjTg/ve/lateral-to-front',5.0,'strength',4.0],
  ['x393','fJQmoPKvjTg','fJQmoPKvjTg/ve/bent-over-row-alt',4.1,'strength',4.0],
  ['x395','fJQmoPKvjTg','fJQmoPKvjTg/ve/reverse-curl-alt',5.8,'strength',4.0]];
const WT = Object.fromEntries(JSON.parse(fs.readFileSync(path.join(R,'data/workouts.json'),'utf8')).workouts.map((w) => [w.id.slice(2), w.t.he]));
const JOIN_NOTE = fs.existsSync(path.join(D,'join-notes.json')) ? JSON.parse(fs.readFileSync(path.join(D,'join-notes.json'),'utf8')) : {};
const b64 = (f, t) => `data:${t};base64,` + fs.readFileSync(f).toString('base64');
const small = (f, tag) => { const o = path.join(TMP, tag + '.mp4');
  execFileSync('ffmpeg',['-y','-loglevel','error','-i',f,'-an','-vf','scale=300:-2','-c:v','libx264','-crf','27','-pix_fmt','yuv420p','-movflags','+faststart',o]); return b64(o,'video/mp4'); };
const kit = reviewKit('seam-fix-16dec', 'loops');
let body = '', shown = 0;
for (const [id, wk, dir, her, kind, target] of ITEMS) {
  const cur = path.join(R,'assets/exdemo',id+'.mp4'), v3 = dir ? path.join(W,dir,'loop-v3.mp4') : path.join(D,'x192-still.mp4');
  const meta = fs.existsSync(v3.replace(/\.mp4$/,'.json')) ? JSON.parse(fs.readFileSync(v3.replace(/\.mp4$/,'.json'),'utf8')) : null;
  const s0 = SEAMS[id+'.mp4'];
  let s1 = null, chk = null, why = '';
  if (!fs.existsSync(v3)) why = 'לא נבנתה גרסה מתוקנת.';
  else {
    const sj = path.join(TMP, id+'-seam.json'); execFileSync(PY,['-I',path.join(R,'tools/sheets/seam-scan.py'),sj,v3],{stdio:'ignore'});
    s1 = Object.values(JSON.parse(fs.readFileSync(sj,'utf8')))[0];
    if (her) { const cj = path.join(TMP, id+'-check.json');
      try { execFileSync(PY,['-I',path.join(R,'tools/sheets/loop-check.py'),v3,'--rep='+her,'--kind='+kind,'--expect='+target,'--her-returns='+(HR[id]||0),'--json='+cj],{stdio:'ignore'}); } catch (e) {}
      chk = fs.existsSync(cj) ? JSON.parse(fs.readFileSync(cj,'utf8')) : null; }
    const eye = chk && !chk.pass && JOIN_NOTE[id] && JOIN_NOTE[id].eye;
    if (chk && !chk.pass && !eye) why = `הגרסה המתוקנת נכשלה בבדיקת הלולאה (${chk.reps} חזרות, ${chk.len} ש׳ מול ${target}), ולכן לא מוצגת.` + (JOIN_NOTE[id] && JOIN_NOTE[id].fail ? ' ' + JOIN_NOTE[id].fail : '');
    else if (s1 && s1.flag.startsWith('jump')) why = `גם בגרסה המתוקנת יש קפיצה בתפר (×${s1.ratio}), ולכן לא מוצגת.`;
    else if (JOIN_NOTE[id] && JOIN_NOTE[id].reject) why = JOIN_NOTE[id].reject;
  }
  const e = E[id], name = e ? e.n : id;
  const join = !meta ? 'פריים אחד מתוך הלולאה, תמונה עומדת' : meta ? (meta.mode === 'direct' ? 'חיבור ישיר, בלי פריימי ביניים' : `${meta.bridge} פריימי ביניים בתפר`) : '';
  body += `<section><h2>${id} · ${name}</h2><div class="src">${WT[wk] || wk}</div>
<div class="pair"><figure><video src="${small(cur, id+'-cur')}" autoplay loop muted playsinline></video><figcaption>היום · ${s0.dur} ש׳ · קפיצה בתפר ×${s0.ratio}</figcaption></figure>
${why ? `<figure class="none"><div>${why}</div></figure>` : `<figure><video src="${small(v3, id+'-v3')}" autoplay loop muted playsinline></video><figcaption>${meta ? `מתוקנת · ${meta.len} ש׳ · תפר ×${s1.ratio} · ${join}` : join}</figcaption></figure>`}</div>
<p class="how">${her ? `הקצב של המאמנת: ${her} ש׳ לחזרה; ${target === her ? 'בתוך הטווח, נשאר' : `מחוץ לטווח של ${kind === 'strength' ? 'כוח (1.5-4)' : 'שליטה (2.5-4.5)'}, ולכן ${target}`}.` : 'החזקה, ולפי הכלל החזקה היא תמונה עומדת אחת (אסף, 16.12): פריים 60 מתוך הלולאה הנוכחית, בלי קרדיטים. הלולאה המתוקנת נדחתה כי גם בה הייתה קפיצה (×5.4).'}
${chk ? ` בדיקת הלולאה: ${chk.reps} ${chk.reps === 1 ? 'חזרה' : 'חזרות'}, ${chk.len} ש׳.` : ''}${chk && !chk.pass && JOIN_NOTE[id] && JOIN_NOTE[id].eye ? ` <b class="eye">${JOIN_NOTE[id].eye}</b>` : ''}${JOIN_NOTE[id] && JOIN_NOTE[id].note ? ' ' + JOIN_NOTE[id].note : ''}</p>
${why ? '' : kit.box(id, id + ' · ' + name, id === 'x192' ? undefined : 'משאירים את הנוכחית')}</section>`;
  if (!why) shown++;
}
fs.writeFileSync(path.join(D,'index.html'), `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>11 הלולאות עם קפיצה</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;padding:12px;line-height:1.5;max-width:760px;margin:auto}h2{font-size:17px;margin:22px 0 0}.src{color:#999;font-size:13px}
section{border-top:1px solid #333;padding-top:4px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}figure{margin:0}video{width:100%;border-radius:10px;background:#000;display:block}
figcaption{font-size:12.5px;color:#bbb;margin-top:3px}.none{display:flex;align-items:center;justify-content:center;border:1px dashed #555;border-radius:10px;padding:10px;color:#f5c26b;font-size:14px;aspect-ratio:1}
.how{font-size:13.5px;color:#ccc;margin:6px 0}.eye{color:#f5c26b}${kit.css}</style>
<h1 style="font-size:20px">11 הלולאות עם קפיצה בתפר</h1>
<p>מימין הלולאה שבאפליקציה היום, משמאל גרסה מתוקנת מאותה תוצאה של המודל, בלי קרדיטים: חזרה אחת, הקצב לפי הטווח, וחיבור ישיר כשאפשר. <b>שום דבר לא מוחלף לבד.</b> כל לולאה מתחילה ב"משאירים את הנוכחית"; ✅ על לולאה = להחליף אותה בגרסה המתוקנת. בפילאטיס ובפלג גוף עליון אמרת בעבר שהלולאות נראו חלקות, אז שווה להסתכל דווקא על הרגע שבו הלולאה מתחילה מחדש. VCcar3MA07w לא כאן: את הלולאות שלו בונה הסשן השני.</p>
<p class="src">מוצגות ${shown} גרסאות מתוקנות מתוך 11.</p>
${body}${kit.bar}${kit.js}</html>`);
console.log('ok', shown, 'shown of', ITEMS.length);
