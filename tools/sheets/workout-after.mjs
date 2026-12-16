// The paid-adjacent half of workout.mjs (stages 9-13), loaded by it with --decide; never run alone. Nothing here spends a credit
//   either: it writes the queue of Higgsfield calls, and checks what comes back. The calls themselves are made by hand, four at a
//   time, only for what Asaf approved on the gate page.
//   node tools/sheets/workout.mjs <id> --decide=gate                      his gate decisions (his clicks, from the server only)
//   node tools/sheets/workout.mjs <id> --decide=gate --job=<n>:<job-id>   a call sent (recorded, so a re-run knows)
//   node tools/sheets/workout.mjs <id> --decide=gate --result=<n>:<url>   a result landed: post-checks run now, 4 at a time
//   node tools/sheets/workout.mjs <id> --decide=products                  his products decisions -> ship (the same rule)
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { dupCheck } from './workout-dups.mjs';

export const BASE = 'The person in the video becomes the figure from the reference image: the same glowing amber translucent body, the same material, colour and shorts, the same smooth head. A smooth featureless head like a mannequin, a smooth rounded chin flowing into the neck. The whole room becomes the dark background of the reference image: the same dark floor with its warm reflection. One single figure alone in an empty dark space; the whole background is the plain dark floor of the reference image. The motion and the camera stay exactly as in the video. The figure keeps the same facing direction and camera angle as in the video. {POSTURE} The movement is one complete repetition that ends in exactly the same pose and position it starts in, so the video plays as a seamless loop. {EQUIPMENT} {FEET}';
const FEET = { barefoot: 'The figure is barefoot, with both bare feet.', sneakers: 'The figure wears plain sneakers on both feet.' };
const POSTURE_OPEN = /^(Standing|Lying|Seated|Sitting|On hands|On forearms|On knees|Kneeling|In a|Half-kneeling|Hanging)/;
const NEGATIVE = /\b(no|not|without|never|don't|avoid)\b/i;
const CAP_MOVE = 10, CAP_VIDEO = 150;

// "<id> אושרו: הכול" | "... הכול חוץ מ-3 (כיוון), f3 (לולאה)" | "... אף אחד: 1, 2" -> the set rejected
export function parseLine(line, all) {
  const m = String(line).match(/אושרו:\s*(.*)$/); if (!m) throw new Error('not a decisions line: ' + line);
  const t = m[1].trim(); if (t === 'הכול') return new Set();
  const list = t.replace(/^(הכול חוץ מ-|אף אחד:\s*)/, '');
  const ids = new Set(list.split(/,\s*(?![^()]*\))/).map((x) => x.trim().replace(/\s*\(.*\)$/, '')).filter(Boolean));
  for (const i of ids) if (!all.includes(i)) throw new Error('the line names ' + i + ', which is not on the page');
  return ids;
}
// A STANDING RULE (Asaf, 16 Dec): a decision is taken ONLY from the server, ONLY if it is newer than the page's publish time
//   (since), and ONLY if he clicked (_by.click, which the review kit sets from a trusted user event alone). Nothing else is a
//   decision: not a line pasted into the command (--line is gone - on 15 Dec a line written from his message became 14-ship),
//   not an older page's answer (the pilot's "all but 15" read as approving eight results he never saw), not a page that saved
//   its own initial marks. A page with no publish time takes no decision at all.
async function decisions(c, page, all, since) {
  if (c.opt.line) throw new Error('--line is not a decision: only his clicks on the page, read from the server (rule of 16 Dec)');
  if (!since) throw new Error('the ' + page + ' page has no publish time - republish it; no decision is taken without one');
  const B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
  if (!B || !K) throw new Error('no REVIEW_BASE/REVIEW_KEY: his decisions are read from the server only');
  const r = await fetch(`${B}/review/d/${c.ID}/${page}`, { headers: { Authorization: 'Bearer ' + K } });
  if (r.status === 404) return null;
  const j = await r.json(), D = j.decisions || {};
  if (!(j.at > since)) { c.log('  the saved ' + page + ' decision (' + j.at + ') is older than the page (' + since + ') - waiting for his answer on this one'); return null; }
  if (!(D._by && D._by.click === true)) { c.log('  the saved ' + page + ' decision (' + j.at + ') carries no click of his - not a decision, waiting'); return null; }
  const rejected = new Set(Object.entries(D).filter(([k, v]) => k[0] !== '_' && v && v.no).map(([k]) => k));
  return { src: 'server ' + j.at + ', clicked ' + D._by.at, rejected: [...rejected], approved: all.filter((x) => !rejected.has(x)) };
}

export async function after(c) {
  const { ID, OUT, WK, R, S, opt, load, save, stage, dl, structure, match, ranges, clips, gate, EQ, pool, pyAsync, ff, esc, CSS, publish, log, reviewKit } = c;
  const notesF = path.join(OUT, 'notes.json'), notes = fs.existsSync(notesF) ? JSON.parse(fs.readFileSync(notesF, 'utf8')) : {};

  // 9 ─ decide (gate)
  const dec = await stage('decide', async () => {
    const d = await decisions(c, 'gate', match.items.map((i) => String(i.n)), gate.at);
    if (!d) { log('no decisions on the server yet - waiting for Asaf'); return undefined; }
    const produce = [], useExisting = {}, sameAs = {};
    for (const it of match.items) {
      const ok = d.approved.includes(String(it.n));
      if (it.status === 'dup') { sameAs[it.n] = it.ref; continue; }   // a second link of the same exercise: one production, the first's
      if (it.status === 'exists') { if (ok) produce.push(it.n); else useExisting[it.n] = it.ref; continue; }   // 'produce anyway' only on his click
      if (c.ALL) { if (ok) produce.push(it.n); continue; }   // notes.produce_all: approved = produced
      else if (it.status === 'similar') { if (ok) produce.push(it.n); else useExisting[it.n] = it.ref; }   // the words page (16 Dec): yes = 'להפיק'
      else if (ok) produce.push(it.n);
    }
    return { ...d, produce, use_existing: useExisting, same_as: sameAs };
  });
  if (!dec) return;

  // 10 ─ prod: the queue, refused while anything it needs is missing
  const prod = await stage('prod', async () => {
    const miss = [];
    const D = await dupCheck({ R, OUT, T: c.T, S, pyAsync, log, cacheDir: c.DM, items: match.items.filter((i) => dec.produce.includes(i.n) && i.status !== 'exists'),
      herMotion: (n) => { const f = path.join(WK, `motion-${n}.json`); return fs.existsSync(f) ? f : null; } });
    for (const [n, h] of Object.entries(D.items)) miss.push(`${n}: ${h.status === 'dup' ? 'the same exercise as ' + h.ref + ' in this list' : 'exists now as ' + h.ref + ' (' + h.where + ')'} - since the gate page; republish it (--from=gate) and let him decide`);
    if (!FEET[notes.shoes]) miss.push('notes.shoes: "barefoot" or "sneakers" (look at her feet on the gate page)');
    const pilotsUsed = {}, items = [], deferred = [];
    for (const n of dec.produce) {
      const it = match.items.find((x) => x.n === n), cl = clips.items.find((x) => x.n === n), rg = ranges.items.find((x) => x.n === n);
      if (!cl) { deferred.push({ n, why: 'no clip' }); continue; }
      if (cl.verify && cl.verify.text.length && !((notes.cover || {})[n])) { miss.push(`${n}: writing left in the clip (${[...new Set(cl.verify.text.map((t) => t.text))].slice(0, 2).join(' / ')}) - cover it, check the sent clip again, then notes.cover["${n}"] = true`); continue; }
      const pilot = it.kinds.find((k) => EQ.kinds[k] && EQ.kinds[k].status === 'pilot');
      // the pilot moves the gate chose go first; the rest of that kind wait until it passed and was promoted (--promote <kind>)
      if (pilot && !((gate.pilot || {})[pilot] || []).some((p) => p.n === n && !p.exists)) { deferred.push({ n, why: `after the pilot of ${pilot} (moves ${((gate.pilot || {})[pilot] || []).map((p) => p.n).join(', ')})` }); continue; }
      const posture = (notes.posture || {})[n];
      if (!posture) { miss.push(`notes.posture["${n}"]: one positive sentence, opening with the body's state`); continue; }
      if (!POSTURE_OPEN.test(posture)) miss.push(`notes.posture["${n}"] must open with the body's state (Standing / Lying on the back / Seated ...)`);
      // the hold is written per move where the catalogue has no default (kettlebell: one hand or two, handle or body, where it is);
      //   notes.count[n] = 2 takes the kind's sentence for two (Asaf, 15 Dec)
      const eq = it.kinds.filter((k) => k !== 'mat').map((k) => { const e = EQ.kinds[k]; const hold = ((notes.hold || {})[n]) || e.hold_default || '';
        if (e.hold_default === null && !((notes.hold || {})[n])) miss.push(`notes.hold["${n}"]: how the ${k} is held (hands, handle or body, where), one positive sentence`);
        const s0 = ((notes.count || {})[n] === 2 && e.sentence_two ? e.sentence_two : e.sentence), pos = (notes.pos || {})[n], mach = (notes.machine || {})[n];
        if (s0.includes('{POS}') && !pos) miss.push(`notes.pos["${n}"]: where the ${k} is (bench: flat / incline at 30 degrees; cable: the pulley's height), positive`);
        if (s0.includes('{MACHINE}') && !mach) miss.push(`notes.machine["${n}"]: which machine, as in the source (e.g. "seated leg press machine")`);
        return s0.replace('{HOLD}', hold).replace('{POS}', pos || '').replace('{MACHINE}', mach || ''); }).filter(Boolean).join(' ');
      const prompt = BASE.replace('{POSTURE}', posture).replace('{EQUIPMENT}', eq || EQ.kinds.bodyweight.sentence).replace('{FEET}', FEET[notes.shoes] || '').replace(/\s+/g, ' ').trim();
      if (/[{}]/.test(prompt)) miss.push(`${n}: a placeholder left in the prompt: ${prompt.match(/\{[^}]*\}/) || '{'}`);
      const neg = (posture + ' ' + eq).match(NEGATIVE); if (neg) miss.push(`${n}: "${neg[0]}" in the prompt - the skill writes only what is wanted`);
      const b = rg.best, ref = (notes.ref || {})[n] || (b.posture === 'standing' ? (b.facing === 'side' ? 'figure-standing-side.png' : 'figure-standing.png') : 'figure-floor.png');
      // the loop plays at the pace rule (1.5-4 s a repetition, 6 s at most for an alternating cycle), not always at hers
      items.push({ n, label: it.label, sent: cl.sentF, sent_s: cl.sent, factor: cl.pace_factor || cl.factor, len: cl.pace || cl.len, her_len: cl.len, kb: it.kinds.includes('kettlebell'), alt: /\bALT(ERNATING)?\b|ALTERNATE/i.test(it.label), duration: cl.duration, est: cl.est,
        ref: path.join(R, 'exercise-sheets', 've-ref', ref), moving: (notes.moving || {})[n] || b.moving, prompt,
        params: { model: 'kling_4_0_flash', mode: 'video-edit', resolution: '720p', aspect_ratio: 'auto', duration: cl.duration } });
    }
    const total = items.reduce((s, i) => s + i.est, 0);
    for (const i of items) if (i.est > CAP_MOVE) miss.push(`${i.n}: ~${i.est} credits, over ${CAP_MOVE}`);
    if (total > CAP_VIDEO) miss.push(`~${total} credits for the video, over ${CAP_VIDEO}: stop and ask`);
    if (miss.length) { log('prod refused - write into ' + notesF + ':\n  ' + miss.join('\n  ')); return undefined; }
    return { items, deferred, total, rule: 'estimate_video_cost with the real input before each; 4 at a time; stop after two real fails in a row; record --job and --result' };
  });
  if (!prod) return;
  const runsF = path.join(OUT, 'runs.json'), runs = fs.existsSync(runsF) ? JSON.parse(fs.readFileSync(runsF, 'utf8')) : {};
  for (const [k, v] of [['job', 'job'], ['result', 'url']]) if (opt[k]) { const [n, val] = String(opt[k]).split(/:(.+)/); runs[n] = { ...(runs[n] || {}), [v]: val, [k + '_at']: new Date().toISOString() }; }
  fs.writeFileSync(runsF, JSON.stringify(runs, null, 1));
  const waiting = prod.items.filter((i) => !(runs[i.n] && runs[i.n].url));
  if (waiting.length) log(`${waiting.length} of ${prod.items.length} results still to come: ${waiting.map((i) => i.n + (runs[i.n] && runs[i.n].job ? '(sent)' : '')).join(' ')}. Queue: ${path.join(OUT, '10-prod.json')}`);

  // 11 ─ post: every result that landed and has no post yet (a re-run picks up the rest)
  const postF = path.join(OUT, 'post-items.json'), posts = fs.existsSync(postF) ? JSON.parse(fs.readFileSync(postF, 'utf8')) : {};
  const todo = prod.items.filter((i) => runs[i.n] && runs[i.n].url && !posts[i.n]);
  await pool(todo, async (it) => {
    const dir = path.join(WK, 'p' + it.n); fs.mkdirSync(dir, { recursive: true });
    const raw = path.join(dir, 'edit-raw.mp4');
    // a local file stands in for a result (the free test of this stage on a result we already paid for)
    if (!fs.existsSync(raw)) { const u = runs[it.n].url; if (fs.existsSync(u)) fs.copyFileSync(u, raw); else execFileSync('node', [path.join(S, 'hf-download.mjs'), u, raw], { stdio: 'ignore' }); }
    posts[it.n] = await postOne(it, dir, { S, pyAsync, ff }); posts[it.n].at = new Date().toISOString();
    const P = posts[it.n], ck = { verdict: P.verdict }, cnt = { flag: P.figures.flag }, unflip = P.unflip, tool = P.loop.tool, L = P.loop;
    fs.writeFileSync(postF, JSON.stringify(posts, null, 1));
    log(`  post ${it.n}: ${ck.verdict}, figures ${cnt.flag ? 'FLAG' : 'ok'}, jumps ${posts[it.n].jumps.length}${unflip ? ' (unflipped)' : ''}, loop ${tool} r ${L.r}`);
  });
  if (prod.items.some((i) => !posts[i.n])) return;

  // 12 ─ products page: pre-approved only where every check passed AND the equipment questions are answered yes in notes.eq
  // a products page built before the last result landed is stale: build it again (the pilot's page was reused, 15 Dec)
  { const have = load('products'), want = prod.items.map((i) => String(i.n)).sort().join(' ');
    if (have && (Object.keys(have.verdict || {}).sort().join(' ') !== want || prod.items.some((i) => (posts[i.n].at || '') > (have.at || '')))) { fs.rmSync(path.join(OUT, '13-products.json'), { force: true }); log('  products page is older than the results - rebuilding'); } }
  const products = await stage('products', async () => {
    const at = new Date().toISOString();
    const pageDir = path.join(WK, 'products'); fs.mkdirSync(pageDir, { recursive: true });
    const files = [], put = (f, name) => { if (!fs.existsSync(f)) return ''; const d = path.join(pageDir, name); fs.copyFileSync(f, d); files.push(d); return name; };
    const verdict = {}, init = {};
    for (const it of prod.items) {
      const p = posts[it.n], w = [];
      // a real fail is judged by eye on the strip and written in notes.real_fail (one = marked and on; two in a row = stop)
      if (p.kb_frame && !p.kb_frame.pass) w.push(`הקטלבל (או הידיים) יוצא מהפריים בתוצאה ב-${p.kb_frame.touching}/${p.kb_frame.frames} פריימים`);
      if ((notes.real_fail || {})[it.n]) w.push('כישלון אמיתי: ' + notes.real_fail[it.n]);
      if (p.verdict === 'fail') w.push('בדיקת התנוחה נכשלה: ' + (p.why || []).join(', '));
      if (p.verdict === 'eye') w.push('לעין שלך: ' + (p.why || []).join(', '));
      if (p.figures.flag) w.push(`יותר מדמות אחת (${p.figures.multi_pose} פריימים בתנוחות, ${p.figures.multi_blob} בגופים)`);
      if (p.jumps.length) w.push('קפיצה בין פריימים: ' + p.jumps.map((j) => `${j.kind} ${j.t}s`).join(', '));
      if (p.unflip) w.push('היפוך תוקן מקומית - לבדוק את פריימי המעבר');
      if (p.loop.r > 1.5 && p.loop.mode !== 'bridge') w.push(`הלולאה לא נסגרת: r ${p.loop.r}`);
      // in-between frames only over a small gap (Asaf, 15 Dec: 3's figure "morphed" back to standing through a bridge at r 11):
      //   above 1.2 the bridge is a loop failure whatever r says, and a body that warps in the seam is one even below it
      if (p.loop.mode === 'bridge' && p.loop.r > 1.2) w.push(`כישלון לולאה: פער r ${p.loop.r} נסגר בפריימי ביניים (מותר עד 1.2) - הגוף משתנה במעבר`);
      if (p.reps && !p.reps.error && !p.reps.pass) w.push(`לעין: הלולאה נראית כמו ${p.reps.reps} חזרות (חזרה לתנוחת הפתיחה ב-${p.reps.returns.join(', ')} ש')`);
      if (p.reps && !p.reps.error && p.reps.pass && p.reps.peaks > (it.alt ? 2 : 1)) w.push(`לעין: ${p.reps.peaks} שיאים בתנועה - אולי חזרה כפולה שלא חוזרת להתחלה`);
      if (p.reps && p.reps.error) w.push('ספירת החזרות בלולאה לא נקראה: ' + p.reps.error);
      const lim = it.alt ? [3, 6.3] : [1.45, 4.1];
      if (p.loop.len < lim[0] || p.loop.len > lim[1]) w.push(`קצב: חזרה של ${p.loop.len} ש' (צריך ${it.alt ? 'עד 6' : '1.5-4'})`);
      const kinds = match.items.find((x) => x.n === it.n).kinds.filter((k) => EQ.kinds[k] && EQ.kinds[k].check.questions.length);
      for (const k of kinds) { const a = ((notes.eq || {})[it.n] || {})[k];
        if (!a) w.push(`ציוד (${k}): שאלות הבדיקה עוד לא נענו מול החיתוכים`); else if (Object.values(a).some((v) => !/^כן/.test(v))) w.push(`ציוד (${k}): ` + Object.entries(a).filter(([q, v]) => !/^כן/.test(v)).map(([q, v]) => q + ' - ' + v).join('; ')); }
      verdict[it.n] = { pre: !w.length, why: w }; if (w.length) init[it.n] = { no: true, note: w[0].slice(0, 80) };
    }
    const kit = reviewKit('products-' + ID, ID, { post: `/review/d/${ID}/products`, init, version: at });
    let body = '';
    for (const it of prod.items) {
      const p = posts[it.n], v = verdict[it.n], kinds = match.items.find((x) => x.n === it.n).kinds;
      const qs = kinds.flatMap((k) => (EQ.kinds[k] ? EQ.kinds[k].check.questions.map((q) => `<li>${esc(q)}: <b>${esc((((notes.eq || {})[it.n] || {})[k] || {})[q] || '?')}</b></li>`) : []));
      body += `<section id="s${it.n}"><h3>${it.n}. <span dir="ltr">${esc(it.label)}</span></h3>${v.why.length ? `<p class="why">${v.why.map(esc).join('<br>')}</p>` : ''}
<p class="n">${p.verdict} · loop ${p.loop.tool} ${p.loop.mode} r ${p.loop.r} · ${p.loop.len} s</p>
<div class="row"><video src="${put(path.join(p.dir, 'loop.mp4'), `l${it.n}.mp4`)}" autoplay loop muted playsinline></video></div>
<p class="n">המאמנת (למעלה) מול התוצאה (למטה), בכל שלב:</p><img class="ends" src="${put(path.join(p.dir, 'phases.jpg'), `ph${it.n}.jpg`)}">
${fs.existsSync(path.join(p.dir, 'kb.jpg')) ? `<p class="n">הקטלבל - הידיים של המאמנת (שמאל) מול התוצאה (ימין), בכל שלב:</p><img class="ends" src="${put(path.join(p.dir, 'kb.jpg'), `kb${it.n}.jpg`)}">` : ''}
${fs.existsSync(path.join(p.dir, 'feet.jpg')) ? `<p class="n">כפות הרגליים:</p><img class="ends" src="${put(path.join(p.dir, 'feet.jpg'), `ft${it.n}.jpg`)}">` : ''}
${p.unflip ? `<p class="n">התיקון של ההיפוך:</p><img class="ends" src="${put(path.join(p.dir, 'unflip.jpg'), `uf${it.n}.jpg`)}">` : ''}
${qs.length ? `<ul>${qs.join('')}</ul>` : ''}${kit.box(String(it.n), 'להכניס לאפליקציה')}</section>`;
    }
    const ex = prod.items.filter((i) => !verdict[i.n].pre);
    const html = `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(dl.title)} - תוצרים</title><style>${CSS}${kit.css}</style>
<h1>תוצרים: <span dir="ltr">${esc(dl.title)}</span></h1><p>${prod.items.length} הופקו${prod.deferred.length ? `, ${prod.deferred.length} נדחו (${prod.deferred.map((d) => d.n + ': ' + d.why).join('; ')})` : ''}.</p>
${ex.length ? `<div class="ex"><b>${ex.length} חריגים:</b><ul>${ex.map((i) => `<li><a href="#s${i.n}">${i.n}</a> - ${esc(verdict[i.n].why.join(' · '))}</li>`).join('')}</ul></div>` : '<p>✅ אין חריגים.</p>'}
${body}${kit.bar}${kit.js}`;
    const page = path.join(pageDir, 'products.html'); fs.writeFileSync(page, html); files.push(page);
    const url = await publish('products.html', files);
    log('  products page:', url || page);
    return { page, url, verdict, exceptions: ex.map((i) => i.n), at };
  });
  if (opt.decide !== 'products') { log('next: node tools/sheets/workout.mjs', ID, '--decide=products'); return; }

  // 13 ─ ship
  const d2 = await decisions(c, 'products', prod.items.map((i) => String(i.n)), products.at);
  if (!d2) { log('no products decisions yet'); return; }
  save('ship', { decided: d2, at: new Date().toISOString(), next: `node tools/sheets/workout-ship.mjs ${ID}` });
  log('approved:', d2.approved.join(' ') || 'none', '- next: node tools/sheets/workout-ship.mjs', ID, '(needs', path.join(OUT, 'library.json') + ')');
}

// one result, checked: figures, jumps (a flip before the sent length is fixed here), the pose check, phases, feet, the loop.
//   Exported so a dry run on results already paid for calls exactly this code (tools/sheets/workout-post-dry.mjs).
//   it: {n, sent (file), sent_s, factor, len, moving}; dir holds edit-raw.mp4. took: seconds per tool, summed.
export async function postOne(it, dir, { S, pyAsync, ff }) {
  const T = {}, step = async (k, args) => { const t0 = Date.now(); try { return await pyAsync(args); } finally { T[k] = +((T[k] || 0) + (Date.now() - t0) / 1000).toFixed(1); } };
  const raw = path.join(dir, 'edit-raw.mp4'), edit = path.join(dir, 'edit.mp4'), J = (f) => JSON.parse(fs.readFileSync(path.join(dir, f), 'utf8'));
  fs.copyFileSync(raw, edit);
  await step('ve-count', [path.join(S, 've-count.py'), edit, path.join(dir, 'count.jpg'), '--json=' + path.join(dir, 'count.json')]);
  await step('ve-jumps', [path.join(S, 've-jumps.py'), edit, '--json=' + path.join(dir, 'jumps.json')]);
  let jumps = Object.values(J('jumps.json'))[0].jumps, unflip = null;
  const flip = jumps.find((j) => j.kind === 'flip' && j.t < it.sent_s);   // past the sent length is the model's padding
  if (flip) {   // a flip is fixed here, never re-run (skill, AnYl6Nk9GOA 2 and 12)
    unflip = JSON.parse((await step('ve-unflip', [path.join(S, 've-unflip.py'), raw, edit, '--at=' + flip.frame, '--strip=' + path.join(dir, 'unflip.jpg')])).trim().split('\n').pop());
    await step('ve-jumps', [path.join(S, 've-jumps.py'), edit, '--json=' + path.join(dir, 'jumps.json')]); jumps = Object.values(J('jumps.json'))[0].jumps;
  }
  await step('ve-pose-check', [path.join(S, 've-pose-check.py'), it.sent, edit, '--json=' + path.join(dir, 'check.json'), '--moving=' + it.moving.join(',')]);
  const ck = J('check.json'), cnt = J('count.json');
  const ph = [0, 0.25, 0.5, 0.75, 0.98].map((k) => Math.min(k * it.sent_s, it.sent_s - 0.05)), imgs = [];
  ph.forEach((at, i) => { for (const [src, tag] of [[it.sent, 's'], [edit, 'e']]) { const f = path.join(dir, `${tag}${i}.png`); ff(['-ss', at.toFixed(3), '-i', src, '-frames:v', '1', '-vf', 'scale=360:-2', f]); imgs.push(f); } });
  const k = ph.length;
  ff([...imgs.flatMap((f) => ['-i', f]), '-filter_complex', `${ph.map((_, i) => `[${2 * i}]`).join('')}hstack=${k}[a];${ph.map((_, i) => `[${2 * i + 1}]`).join('')}hstack=${k}[b];[a][b]vstack`, path.join(dir, 'phases.jpg')]);
  try { await step('ve-feet', [path.join(S, 've-feet.py'), it.sent, edit, path.join(dir, 'feet.jpg'), '--t=' + ph.map((x) => x.toFixed(3)).join(',')]); } catch {}
  // the kettlebell (Asaf, 15 Dec): her hands and what they hold beside the result's, at the same five moments and the same place -
  //   count, shape, in the hand, not gone or doubled at the top; and the hands' crop never leaves the frame
  // the result's kettlebell inside the frame in every frame (Asaf, 15 Dec, 15): the hands plus where the bell can be
  if (it.kb) try { await step('ve-feet', [path.join(S, 've-feet.py'), it.sent, edit, path.join(dir, 'kb.jpg'), '--part=hands', '--t=' + ph.map((x) => x.toFixed(3)).join(',')]); } catch {}
  // the loop (Asaf, 16 Dec): exactly one repetition, at it.len - her pace held inside the move's range (workout.mjs PACE) - one
  //   uniform speed with interpolated frames, 24 fps, the square crop; always ve-loop.py --target (ve-final copied her pace as it
  //   was and could not hold a range). keep = the repetition's span in the result when it is not 0..the frame most like the first.
  const loop = path.join(dir, 'loop.mp4');
  const veLoop = async (keep) => { await step('ve-loop', [path.join(S, 've-loop.py'), edit, loop, '--sent=' + it.sent_s, '--factor=' + it.factor, '--target=' + it.len,
    ...(keep ? ['--keep=' + keep] : []), '--strip=' + path.join(dir, 'loop-strip.jpg')]); return J('loop.json'); };
  let tool = 've-loop --target=' + it.len, L = await veLoop();
  // exactly one repetition in the loop (Asaf, 15 Dec), and its pace
  const R_ = async (f) => JSON.parse((await step('loop-reps', [path.join(S, 'loop-reps.py'), f, ...(it.alt ? ['--alt'] : [])])).trim().split('\n').pop());
  let reps = await R_(loop), cut = null;
  // more than one repetition (VCcar3MA07w 2: the model swung twice in its 4 s): the loop is the result's FIRST repetition - from
  //   its start to its first return to the start pose - through ve-loop like any loop (16 Dec: the plain trim this was before had no
  //   square crop, no seam measure, and copied her too-fast pace: the swing came out 1280x720 at 1.68 s)
  if (!reps.error && !reps.pass) {
    const raw_ = await R_(edit), t1 = raw_.returns && raw_.returns[0];
    if (t1 && t1 >= it.sent_s * 0.4) {
      L = await veLoop('0-' + t1.toFixed(3)); cut = { at: t1, pace: it.len }; reps = { ...(await R_(loop)), cut_at: t1 };
      tool += ' --keep=0-' + t1.toFixed(2) + ' (first repetition)'; L = { ...L, mode: L.mode + ' first-rep' };
    }
  }
  // what happens after the cut is not in the loop: a second figure or a jump there does not count
  const fps_ = 24, inLoop = (fr) => !cut || fr / fps_ < cut.at;
  cnt.multi_pose = cnt.multi_pose.filter(inLoop); cnt.multi_blob = cnt.multi_blob.filter(inLoop); if (cut) cnt.flag = !!(cnt.multi_pose.length || cnt.multi_blob.length);
  //   - on the LOOP, what is shown: past a cut the model's second swing does not count
  const kbFrame = it.kb ? JSON.parse((await step('kb-frame', [path.join(S, 've-crop.py'), '--check', loop, '--kbenv'])).trim().split('\n').pop()) : null;
  return { n: it.n, dir, took: T, reps, cut, kb_frame: kbFrame, figures: { flag: cnt.flag, multi_pose: cnt.multi_pose.length, multi_blob: cnt.multi_blob.length },
    jumps: jumps.filter((j) => j.t < it.sent_s), unflip, verdict: ck.verdict, why: ck.why, loop: { tool, mode: L.mode || 'cut', r: L.r, len: L.len } };
}
