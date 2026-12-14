// node exercise-sheets/workouts/loops-v2.mjs [build] [page] - every video-edit loop rebuilt with tools/sheets/ve-loop.py (Asaf, 14 Dec,
//   after approving 21/15/10/1): writes loop-v2.mp4/.json/-join.jpg/-strip.jpg beside each loop.mp4 - nothing is replaced - and
//   one page per workout, loops-v2-<id>.html: the old loop beside the new, the transitions longer than 6 frames listed first,
//   and any loop whose body tears in the transition (TORN, set by eye from the strips) marked and NOT to be used. Run from the repo root.
//   Pace per clip: sent = the clip sent to the model, factor = source rep length / sent (below 1 = slowed before sending, the model's
//   pace stays; above 1 = sped, back to the source pace). --min 2.5 s only for Pilates and BOSU.
import fs from 'fs'; import path from 'path'; import {execFileSync} from 'child_process';
const W = 'exercise-sheets/workouts', PY = path.join(process.env.TEMP,'rbg','Scripts','python');
const TORN = JSON.parse(fs.existsSync(W+'/loops-v2-torn.json') ? fs.readFileSync(W+'/loops-v2-torn.json','utf8') : '{}');
const fromProd = (id, min) => JSON.parse(fs.readFileSync(`${W}/${id}/prod.json`,'utf8')).items
  .map(it => ({name: `${it.n} - ${it.en}`, dir: path.join(W, id, 've', fs.readdirSync(`${W}/${id}/ve`).find(d => d.startsWith(it.n+'-') && !d.endsWith('-full')) || '-'), sent: it.sent, factor: it.factor, min}))
  .filter(x => fs.existsSync(path.join(x.dir,'edit.mp4')) && fs.existsSync(path.join(x.dir,'loop.mp4')));
const F = `${W}/fJQmoPKvjTg/ve/`;
const fjq = [ // sent clip length, factor = source rep / sent (clips/*.mp4 durations; x364 ve4 was 11.68 s sent at x2 = 5.84 s)
  ['x364 - Walking Dumbbell Push-Up', 'exercise-sheets/x364/ve4', 5.84, 2],
  ['x393 - Bent Over Rows (alternating)', F+'bent-over-row-alt', 4.10, 1],
  ['Twist Chest Press', F+'twist-press', 3.16, 2.90/3.16],
  ['Reverse Grip Chest Press', F+'reverse-grip-press', 3.90, 1],
  ['Reverse Curls Alternating', F+'reverse-curl-alt', 5.80, 1],
  ['Chest Flyes', F+'floor-fly', 3.60, 1],
  ['Tricep Kickbacks', F+'kickback', 3.16, 2.90/3.16],
  ['Overhead Extensions', F+'overhead-ext', 3.60, 1],
  ['Upright Row to 90° Raise', F+'upright-row-90', 5.56, 6.80/5.56],
  ['x392 - Lateral to Front Raise', F+'lateral-to-front', 5.00, 1],
  ['Shoulder Press (standing)', F+'shoulder-press', 3.08, 2.20/3.08],
  ['Dumbbell Swing', F+'db-swing', 3.08, 1.80/3.08],
].map(([name, dir, sent, factor]) => ({name, dir, sent, factor, min: 0}));
const SETS = {fJQmoPKvjTg: fjq, '3guGRzS1oLA': fromProd('3guGRzS1oLA', 2.5), vJCex3OdKtE: [...fromProd('vJCex3OdKtE', 2.5).map(m => m.name.startsWith('6 - ') ? {...m, dir: m.dir + '-full'} : m),
  // 14 is the pilot (not in prod.json): its clip went out at the trainer's pace, 3.12 s
  {name: '14 - BOSU side-lying top-leg lift, arm to the ceiling', dir: path.join(W, 'vJCex3OdKtE', 've', '14-bosu-side-top-leg-lift-arm-up'), sent: 3.12, factor: 1, min: 2.5}]};
// 6 is the -full run (13:44, the whole repetition); the older half-repetition folder beside it is not the approved one
const MODE = {cut:'חיתוך ישר', dissolve:'דעיכה', pingpong:'הלוך-חזור', bad:'לא נסגרת', full:'מלאה', bridge:'מעבר תנועה', direct:'חיבור ישיר'};
if (process.argv.includes('build')) for (const [id, L] of Object.entries(SETS)) for (const x of L) {
  const o = execFileSync(PY, ['-I','tools/sheets/ve-loop.py', path.join(x.dir,'edit.mp4'), path.join(x.dir,'loop-v2.mp4'), '--sent='+x.sent, '--factor='+x.factor.toFixed(4), '--min='+x.min, '--strip='+path.join(x.dir,'loop-v2-strip.jpg')]).toString().trim().split('\n').pop();
  console.log(id, path.basename(x.dir), o);
}
if (process.argv.includes('page')) for (const [id, L] of Object.entries(SETS)) {
  const b = f => 'data:'+(f.endsWith('.mp4')?'video/mp4':'image/jpeg')+';base64,'+fs.readFileSync(f).toString('base64');
  const R = L.map(x => ({...x, o: JSON.parse(fs.readFileSync(path.join(x.dir,'loop.json'),'utf8')), v: JSON.parse(fs.readFileSync(path.join(x.dir,'loop-v2.json'),'utf8')), torn: TORN[x.dir.replace(/\\/g,'/')]}));
  const long = R.filter(x => x.v.bridge > 6);
  let h = `<!doctype html><html lang="he" dir="rtl"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${id} - לולאות חדשות</title>
<style>body{font-family:system-ui,sans-serif;background:#111;color:#eee;margin:0;padding:12px;line-height:1.55}h1{font-size:20px}h2{font-size:16px;margin:24px 0 6px;border-top:1px solid #333;padding-top:12px}
.row{display:flex;gap:6px}.row>div{flex:1 1 0;min-width:0}video,img{width:100%;border-radius:6px;display:block}.cap{font-size:13px;color:#aaa;margin:3px 0 8px}.w{color:#fa4;font-weight:700}.bad{color:#f66;font-weight:700}a{color:#9cf}</style>
<h1>${id}: ${R.length} לולאות, הישנה מימין והחדשה משמאל</h1>
<p>הכלי החדש: כל החזרה של התוצאה, בקצב שהמודל הפיק (קטע שהואץ - בקצב המקורי), 24 פריימים לשנייה, וחיבור ישיר או פריימי ביניים. מתחת לכל זוג: פריימי המעבר, משמאל לימין.</p>
<p class="w">לבדוק קודם - מעבר ארוך מ-6 פריימים (${long.length}):</p><ul>${long.map(x=>`<li><a href="#${encodeURIComponent(x.dir)}">${x.name}</a> - ${x.v.bridge} פריימים${x.torn?' · <span class="bad">הגוף מתעוות - לא מחליפים</span>':''}</li>`).join('') || '<li>אין</li>'}</ul>
${R.some(x=>x.torn) ? `<p class="bad">הגוף מתעוות במעבר, ולכן הלולאה הישנה נשארת: ${R.filter(x=>x.torn).map(x=>x.name).join(' · ')}</p>` : ''}`;
  for (const x of R) {
    h += `<h2 id="${encodeURIComponent(x.dir)}">${x.name}${x.torn?' <span class="bad">· הגוף מתעוות במעבר - לא מחליפים</span>':''}</h2><div class="row"><div><video src="${b(path.join(x.dir,'loop.mp4'))}" autoplay loop muted playsinline></video><div class="cap">ישנה: ${x.o.len} ש', ${MODE[x.o.mode]||x.o.mode}</div></div>
<div><video src="${b(path.join(x.dir,'loop-v2.mp4'))}" autoplay loop muted playsinline></video><div class="cap">חדשה: ${x.v.len} ש', ${MODE[x.v.mode]}${x.v.bridge?` (${x.v.bridge} פריימים)`:''}${x.v.pace>1.001?`, הואטה ×${x.v.pace}`:''}</div></div></div>`;
    if (x.v.bridge && fs.existsSync(path.join(x.dir,'loop-v2-strip.jpg'))) h += `<img src="${b(path.join(x.dir,'loop-v2-strip.jpg'))}"><div class="cap">פריימי המעבר${x.torn?' - '+x.torn:''}</div>`;
  }
  fs.writeFileSync(`${W}/loops-v2-${id}.html`, h+'</html>'); console.log(id, (fs.statSync(`${W}/loops-v2-${id}.html`).size/1e6).toFixed(1)+' MB');
}
