// usage: REVIEW_BASE=.. REVIEW_KEY=.. node tools/sheets/batch-page.mjs <run> <page> <n,n,..> [--names=<json [[his_n,en,he],..]>] [--title=..] [--why=..]
//   The batch page (Asaf, 17 Dec, L-100): 'להפיק את המנה' - production in batches of 5-10, only from APPROVED clips
//   (exercise-sheets/l100-pool.json), each batch on his click. At the top: which exercises by name, the sum, the balance and what is left.
//   One button. Nothing is produced by this tool or by opening the page: his click is saved on the server (/review/d/<run>/<page>) with
//   _by.click, and notes.decide_from points the run's decide stage at it, so `workout.mjs --from=decide` reads only that click.
//   Refuses a batch whose moves did not pass the duplicate gate (dup-check.mjs <run:n> ... first); every card shows the closest demo we have.
//   Refuses a move that is not in the pool, was produced already, has no clip, or carries writing in the clip without notes.cover.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { voidBlock, posters, PLAY_ON_TOUCH } from './review-kit.mjs'; import { requireDups } from './dup-check.mjs';
const [RUN, PAGE, NS] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=') || true]; }));
if (!RUN || !PAGE || !NS) { console.error(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n')[0]); process.exit(1); }
const R = process.cwd(), OUT = path.join(R, 'exercise-sheets', 'workouts', RUN, 'w'), J = (f) => JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8'));
const notesF = path.join(OUT, 'notes.json'), notes = J('notes.json'), clips = J('08-clips.json'), match = J('04-match.json');
const RUNS = { [RUN]: { OUT, notesF, notes, clips, match } }, runOf = (r) => RUNS[r] || (RUNS[r] = (() => { const O = path.join(R, 'exercise-sheets', 'workouts', r, 'w'), j = (f) => JSON.parse(fs.readFileSync(path.join(O, f), 'utf8'));
  return { OUT: O, notesF: path.join(O, 'notes.json'), notes: j('notes.json'), clips: j('08-clips.json'), match: j('04-match.json') }; })());
const pool = JSON.parse(fs.readFileSync(path.join(R, 'exercise-sheets', 'l100-pool.json'), 'utf8')), S1 = path.join(R, 'exercise-sheets', 'lists', 'pool-s1.json'),
  PI = [...(pool.items || pool), ...(fs.existsSync(S1) ? JSON.parse(fs.readFileSync(S1, 'utf8')).items : [])];   // session 1's approved gym clips (18 Dec)
const names = opt.names ? Object.fromEntries(JSON.parse(fs.readFileSync(opt.names, 'utf8')).map(([h, en, he]) => [h, { en, he }])) : {};
const EQ = JSON.parse(fs.readFileSync(path.join(R, 'tools', 'sheets', 'equipment.json'), 'utf8'));
const EQ_HE = { 'medicine-ball': 'כדור כוח', 'band-mini': 'מיני-בנד', wall: 'קיר', mat: 'מזרן', 'band-long': 'גומייה', trx: 'TRX', 'pullup-bar': 'מוט מתח',
  'dip-bars': 'מקבילים', 'dumbbell-pair': 'זוג משקולות יד', bodyweight: 'משקל גוף', box: 'קופסה', barbell: 'מוט', bench: 'ספסל', 'ball-large': 'כדור פיזיו',
  cable: 'פולי', machine: 'מכונה', 'dumbbell-single': 'משקולת יד', kettlebell: 'קטלבל' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const ns = NS.split(','), bad = [], items = [];
for (const tok of ns) {
  const [run, n] = tok.includes(':') ? [tok.split(':')[0], +tok.split(':')[1]] : [RUN, +tok], key = run === RUN ? String(n) : run.replace(/^L-l100-/, '') + '-' + n;
  const { notes, clips, match } = runOf(run);
  const p = PI.find((x) => x.run === run && x.n === n), cl = clips.items.find((x) => x.n === n), m = match.items.find((x) => x.n === n);
  if (!p) { bad.push(`${n}: not an approved clip (not in l100-pool.json or pool-s1.json)`); continue; }
  if (p.produced) { bad.push(`${n}: produced already (${p.produced})`); continue; }
  if (!cl) { bad.push(`${n}: no clip`); continue; }
  if (cl.verify && cl.verify.text.length && !(notes.cover || {})[n] && !(notes.as_is || {})[n]) { bad.push(`${n}: writing in the clip (${[...new Set(cl.verify.text.map((t) => t.text))].slice(0, 2).join(' / ')}) - cover it first`); continue; }
  const h = (notes.his_n || {})[n], nm = names[h] || {};
  items.push({ run, key, n, his: h, he: nm.he || p.he || '', en: nm.en || p.label, kinds: (notes.kinds || {})[n] || m.kinds /* what production uses (workout.mjs), not the words' guess */, est: cl.est, small: cl.small, link: p.link });
}
// the 'duplicate' marks (Asaf, 18 Dec) - see tools/patches/batch-dups.mjs
{ const S1P = path.join(R, 'exercise-sheets', 'lists', 'pool-s1.json'), s1pool = fs.existsSync(S1P) ? JSON.parse(fs.readFileSync(S1P, 'utf8')) : {};
  const listed = new Set([...(s1pool.dups || []), ...(s1pool['כפול'] || []), ...(pool.dups || [])].map(String));
  for (const i of items) { const p = PI.find((x) => x.run === i.run && x.n === i.n) || {};
    if (p.dup || p.duplicate || p['כפול'] || listed.has(i.run + ':' + i.n)) bad.push(`${i.run}:${i.n}: marked duplicate in the pool${p.note ? ' (' + p.note + ')' : ''}`); }
  const s1runs = [...new Set(items.map((i) => i.run).filter((r) => /^L-s1-/.test(r)))], FAM = {};
  const FC = path.join(R, 'exercise-sheets', 'workouts', 'L-s1-tools', 'family-check.mjs');
  if (s1runs.length && fs.existsSync(FC)) {
    const txt = execFileSync('node', [FC, ...s1runs], { encoding: 'utf8', maxBuffer: 1 << 26 });
    for (const l of txt.split('\n')) { const m = /^(L-s1-[\w-]+):(\d+) (OUT|pass|LABEL) .*?\[([^\]]*)\]\s*(.*)$/.exec(l); if (m) FAM[m[1] + ':' + m[2]] = { v: m[3], fam: m[4], why: m[5] }; }
    // an approved pool clip is judged by its dup mark, never by OUT (session 1, 18 Dec: OUT is for a NEW card); the family is read for the pair
  }
  const seen = {};
  for (const i of items) { const f = FAM[i.run + ':' + i.n], p = PI.find((x) => x.run === i.run && x.n === i.n) || {};
    for (const k of [f && f.fam && 'fam:' + f.fam.split('/').filter((_, j) => j !== 1).join('/'), p.lib_id && 'id:' + p.lib_id].filter(Boolean)) {
      if (seen[k]) bad.push(`STOP AND ASK ASAF: ${seen[k]} and ${i.run}:${i.n} are the same exercise on the same kit (${k})`); else seen[k] = i.run + ':' + i.n; } } }
let DG = {}; if (!bad.length) try { DG = requireDups(items.map((i) => i.run + ':' + i.n)); } catch (e) { bad.push(e.message); }
if (bad.length) { console.error('batch refused:\n  ' + bad.join('\n  ')); process.exit(1); }
if (items.length > 10) { console.error('a batch is 5-10 moves (a pilot may be fewer) - ' + items.length + ' asked'); process.exit(1); }
const sum = items.reduce((s, i) => s + i.est, 0), bal = +notes.balance;
if (bal - sum < 20) { console.error(`after this batch the balance would be ${(bal - sum).toFixed(2)}, under 20 - stop and report (Asaf, 17 Dec)`); process.exit(1); }
const at = new Date().toISOString(), dir = path.join(process.env.TEMP || '/tmp', 'batch-' + RUN + '-' + PAGE); fs.mkdirSync(dir, { recursive: true });
const files = [];
for (const i of items) { const f = path.join(dir, `b${i.key}.mp4`); fs.copyFileSync(i.small, f); files.push(f); i.closest = DG[i.run + ':' + i.n].closest;
  const d = path.join(dir, 'd' + i.closest.plays + '.mp4'); fs.copyFileSync(path.join(R, i.closest.video), d); if (!files.includes(d)) files.push(d); }
const html = `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(opt.title || 'להפיק את המנה')}</title>
<style>*{box-sizing:border-box}body{font:15px/1.45 system-ui;background:#111;color:#eee;margin:0;padding:12px 12px 180px;max-width:640px;margin:auto}
.top{background:#1d1d1d;border:1px solid #444;border-radius:14px;padding:12px 14px}.top h1{font-size:19px;margin:0 0 6px}.top ol{margin:6px 0;padding-inline-start:22px}
.sum{font-size:17px;font-weight:700;margin-top:8px}.sum b{color:#f0c14b}.n{color:#aaa;font-size:13px}
.card{border-top:1px solid #333;padding:12px 0}.card h3{margin:0 0 6px;font-size:16px}.two{display:flex;gap:6px}.two figure{margin:0;flex:1;min-width:0}.two figcaption{font-size:13px;color:#bbb;text-align:center;margin-top:4px}video{width:100%;border-radius:10px;background:#000;display:block}
a{color:#9cf}.bar{position:fixed;left:0;right:0;bottom:0;background:#0d0d0d;border-top:1px solid #333;padding:10px 12px calc(10px + env(safe-area-inset-bottom))}
.cp{width:100%;min-height:50px;margin-bottom:8px;border:0;border-radius:14px;background:#f0c14b;color:#111;font:800 18px system-ui}
.go{width:100%;min-height:56px;border:0;border-radius:14px;background:#2e7d4f;color:#fff;font:800 18px system-ui}.go[disabled]{background:#444}
.nt{width:100%;min-height:84px;border:1px solid #555;border-radius:12px;background:#1d1d1d;color:#eee;font:16px/1.4 system-ui;padding:10px 12px;margin-top:6px}.st{text-align:center;font-weight:700;margin-top:6px;min-height:1.2em}.st.bad{color:#f88}</style>
<div class="top"><h1>${esc(opt.title || 'להפיק את המנה')}</h1>${opt.why ? `<p class="n">${esc(opt.why)}</p>` : ''}
<ol>${items.map((i) => `<li><b>${esc(i.he || i.en)}</b> <span class="n">(${i.his ? 'מספר ' + i.his + ' ברשימה · ' : ''}${esc(i.kinds.map((k) => EQ_HE[k] || k).join(', '))} · כ-${i.est} קרדיטים)</span></li>`).join('')}</ol>
<div class="sum">סכום המנה: <b>כ-${sum} קרדיטים</b> · היתרה: ${bal} · אחרי המנה: כ-${(bal - sum).toFixed(2)}</div>
<p class="n">ההפקה מתחילה רק אחרי הלחיצה למטה. שתיים במקביל, בדיקת מחיר לפני כל אחת; ציוד שנכשל פעמיים ברצף יוצא מהמנות הבאות.</p></div>
${items.map((i) => `<div class="card"><h3>${esc(i.he || i.en)}</h3><p class="n">${esc(i.en)} · <a href="${esc(i.link)}">ביוטיוב</a> </p><div class="two"><figure><video src="b${i.key}.mp4" autoplay loop muted playsinline preload="auto"></video><figcaption>הקטע של המאמן</figcaption></figure><figure><video src="d${i.closest.plays}.mp4" autoplay loop muted playsinline preload="auto"></video><figcaption>הכי קרוב שכבר יש: ${esc(i.closest.he)}</figcaption></figure></div></div>`).join('\n')}
<div class="card"><h3>הערה (לא חובה)</h3><textarea class="nt" id="nt" dir="auto" placeholder="הערה על המנה או על אחד הקטעים"></textarea><p class="n">נשלחת יחד עם הלחיצה, ונכנסת גם לשורה של 'העתק החלטה'.</p></div>
<div class="bar"><button class="cp" id="cp" type="button">העתק החלטה</button><button class="go" id="go" type="button">להפיק את המנה (כ-${sum} קרדיטים)</button><div class="st" id="st"></div></div>
<script>(function(){var LINE=${JSON.stringify(`${RUN}/${PAGE}: להפיק את המנה, ${items.length} קטעים, כ-${sum} קרדיטים`)};var POST=${JSON.stringify('/review/d/' + RUN + '/' + PAGE)},NS=${JSON.stringify(items.map((i) => i.key))},b=document.getElementById('go'),st=document.getElementById('st'),nt=document.getElementById('nt'),NK='nt:'+POST;
try{nt.value=localStorage.getItem(NK)||'';}catch(x){}nt.addEventListener('input',function(){try{localStorage.setItem(NK,nt.value);}catch(x){}});function noted(l){var v=nt.value.trim();return v?l+' | הערה: '+v:l;}
fetch(POST,{credentials:'same-origin'}).then(function(r){return r.ok?r.json():null;}).then(function(d){if(d&&d.decisions&&d.decisions._by&&d.decisions._by.click){b.disabled=true;b.textContent='נלחץ ✓';st.textContent='נשמר '+d.at+' - ההפקה בדרך';}}).catch(function(){});
b.addEventListener('click',function(e){if(!e.isTrusted||b.disabled||window.RK_VOID)return;var D={};NS.forEach(function(n){D[n]={};});var note=nt.value.trim();D._by={click:true,note:note,at:new Date().toISOString(),batch:NS};b.disabled=true;st.textContent='שומר...';
fetch(POST,{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json'},body:JSON.stringify({line:noted(LINE+' ('+NS.join(', ')+')'),decisions:D})}).then(function(r){if(!r.ok)throw 0;b.textContent='נלחץ ✓';st.textContent='נשמר ✓ - ההפקה מתחילה';}).catch(function(){b.disabled=false;st.textContent='לא נשמר - לנסות שוב';st.className='st bad';});});
document.getElementById('cp').addEventListener('click',function(){var c=this,L=noted(LINE);function done(){c.textContent='הועתק ✓';setTimeout(function(){c.textContent='העתק החלטה';},1600);}
  function fall(){var a=document.createElement('textarea');a.value=L;a.style.position='fixed';a.style.opacity='0';document.body.appendChild(a);a.select();try{document.execCommand('copy');done();}catch(x){prompt('העתק:',L);}document.body.removeChild(a);}
  if(navigator.clipboard&&navigator.clipboard.writeText)navigator.clipboard.writeText(L).then(done,fall);else fall();});})();</script>${opt.void ? voidBlock({ to: opt.void, why: opt.voidwhy }) : ''}</html>`;
const pf = path.join(dir, PAGE + '.html'); fs.writeFileSync(pf, posters(html, dir).replace('</html>', () => PLAY_ON_TOUCH + '</html>')); files.push(pf);
const B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
if (!B || !K) { console.log('written (not published - no REVIEW_BASE/KEY): ' + pf); process.exit(0); }
for (const f of files) { const r = await fetch(`${B}/review/p/${RUN}/${path.basename(f)}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + K }, body: fs.readFileSync(f) }); if (!r.ok) throw new Error('upload ' + path.basename(f) + ': ' + r.status); }
// the run's decide stage reads THIS click only: every move of the run maps to itself, a move not in the batch is never a yes
for (const [r, o] of Object.entries(RUNS)) { const mine = items.filter((i) => i.run === r); if (!mine.length) continue;
  o.notes.decide_from = { id: RUN, page: PAGE, page_at: at, map: Object.fromEntries(mine.map((i) => [i.key, i.n])), batch: mine.map((i) => i.n) };
  fs.writeFileSync(o.notesF, JSON.stringify(o.notes, null, 1)); }
fs.writeFileSync(path.join(OUT, `${PAGE}.json`), JSON.stringify({ at, page: PAGE, items: items.map(({ small, ...i }) => i), sum, balance: bal }, null, 1));
console.log(`${B}/review/p/${RUN}/${PAGE}.html - ${items.length} moves, ~${sum} credits, balance ${bal}`);
