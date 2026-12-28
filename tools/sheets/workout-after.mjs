// The paid-adjacent half of workout.mjs (stages 9-13), loaded by it with --decide; never run alone. Nothing here spends a credit
//   either: it writes the queue of Higgsfield calls, and checks what comes back. The calls themselves are made by hand, four at a
//   time, only for what Asaf approved on the gate page.
//   node tools/sheets/workout.mjs <id> --decide=gate                      his gate decisions (his clicks, from the server only)
//   node tools/sheets/workout.mjs <id> --decide=gate --job=<n>:<job-id>   a call sent (recorded, so a re-run knows)
//   node tools/sheets/workout.mjs <id> --decide=gate --result=<n>:<url>   a result landed: post-checks run now, 4 at a time
//   node tools/sheets/workout.mjs <id> --decide=products                  his products decisions -> ship (the same rule)
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
import { dupCheck } from './workout-dups.mjs'; import { productsHtml } from './products-page.mjs';

const MULTI_FROM = 'The movement is one complete repetition that ends in exactly the same pose and position it starts in, so the video plays as a seamless loop.', MULTI_TO = 'The movement repeats in a steady even rhythm, every repetition passing through exactly the same start pose and position.';
export const BASE = 'The person in the video becomes the figure from the reference image: the same glowing amber translucent body, the same material, colour and shorts, the same smooth head. Only the body is amber and glows; every piece of equipment is solid and keeps its own distinct colour, metal grey for steel. A smooth featureless head like a mannequin, a smooth rounded chin flowing into the neck. The whole room becomes the dark background of the reference image: the same dark floor with its warm reflection. One single figure alone in an empty dark space; the whole background is the plain dark floor of the reference image. The motion and the camera stay exactly as in the video. The figure keeps the same facing direction and camera angle as in the video. {POSTURE} The movement is one complete repetition that ends in exactly the same pose and position it starts in, so the video plays as a seamless loop. {EQUIPMENT} {FEET}';
const FEET = { barefoot: 'The figure is barefoot, with both bare feet.', sneakers: 'The figure wears plain sneakers on both feet.' };
const POSTURE_OPEN = /^(Standing|Lying|Seated|Sitting|On hands|On forearms|On knees|Kneeling|In a|Half-kneeling|Hanging)/;
const NEGATIVE = /\b(no|not|without|never|don't|avoid)\b/i;
const SMOOTH = "The figure's glowing body surface is plain and smooth.";   // a clip sent with its writing (notes.as_is, Asaf 16 Dec)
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
// A STANDING RULE (Asaf, 16 Dec): his rejection, in any wording, is not a go to spend credits. A move he rejected is produced
//   again only when BOTH are on record: notes.local_try[n] - the local repair was tried and failed (the seam measured, other cut
//   points, another repetition of the result, a mirror where the camera faces her, a uniform slow-down or speed-up), with the
//   reason in words - and his click on that move's 'להפיק מחדש' button on a products page (14-ship*.json rerun, read from the
//   server like every decision). Round 2 of L-opex-puregym re-produced six on a rejection, 48 credits, with no local try.
export function rerunBlock(OUT, notes, n) {
  const ships = fs.readdirSync(OUT).filter((f) => /^14-ship.*\.json$/.test(f)).map((f) => JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8')));
  if (!ships.some((s) => ((s.decided || {}).rejected || []).map(String).includes(String(n)))) return null;
  const lt = (notes.local_try || {})[n];
  if (!lt || lt.closed !== false || !lt.why || !(lt.tries || []).length) return `${n}: he rejected it - produce again only after the local repair was tried and failed: notes.local_try["${n}"] = {tries, closed:false, why} (rule of 16 Dec)`;
  if (!ships.some((s) => (s.rerun || []).map(String).includes(String(n)))) return `${n}: the local repair failed, but there is no click of his on 'להפיק מחדש' - publish the products page with the button and wait`;
  return null;
}
async function decisions(c, page, all, since) {
  const DF = c.notesDF || null;   // notes.decide_from (17 Dec): his click on another page, keys mapped to this run's moves
  if (c.opt.line) throw new Error('--line is not a decision: only his clicks on the page, read from the server (rule of 16 Dec)');
  if (!since) throw new Error('the ' + page + ' page has no publish time - republish it; no decision is taken without one');
  const B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
  if (!B || !K) throw new Error('no REVIEW_BASE/REVIEW_KEY: his decisions are read from the server only');
  const r = await fetch(`${B}/review/d/${DF && page === 'gate' ? DF.id + '/' + DF.page : c.ID + '/' + page}`, { headers: { Authorization: 'Bearer ' + K } });
  if (r.status === 404) return null;
  const j = await r.json(), D0 = j.decisions || {};
  const D = DF && page === 'gate' ? Object.fromEntries(Object.entries(D0).filter(([k]) => k[0] === '_' || DF.map[k]).map(([k, v]) => [k[0] === '_' ? k : String(DF.map[k]), v])) : D0;
  const since_ = DF && page === 'gate' && DF.page_at ? DF.page_at : since;   // the page he clicked on (decide_from.page_at)
  if (!(j.at > since_)) { c.log('  the saved ' + page + ' decision (' + j.at + ') is older than the page (' + since_ + ') - waiting for his answer on this one'); return null; }
  if (!(D._by && D._by.click === true)) { c.log('  the saved ' + page + ' decision (' + j.at + ') carries no click of his - not a decision, waiting'); return null; }
  const rejected = new Set(Object.entries(D).filter(([k, v]) => k[0] !== '_' && v && v.no).map(([k]) => k));
  if (DF && page === 'gate') for (const x of all) if (!(x in D)) rejected.add(x);   // a move no key of his maps to is never a yes
  // yes: an explicit 'yes' on a key outside the candidates (L<n> a local loop, re<n> produce again) - a missing key is never a yes
  return { src: 'server ' + j.at + ', clicked ' + D._by.at, rejected: [...rejected], approved: all.filter((x) => !rejected.has(x)),
    yes: Object.entries(D).filter(([k, v]) => k[0] !== '_' && v && v.no === false).map(([k]) => k),
    // 'התנועה מאושרת, לתקן את הלולאה בלי קרדיטים' (Asaf, 16 Dec): not in dev yet, the loop repaired locally - never a production
    fix: Object.entries(D).filter(([k, v]) => k[0] !== '_' && v && v.fix).map(([k]) => k) };
}

// The production prompt of one move, from the notes and the equipment catalogue; what is missing is pushed to miss
export function promptFor(it, cl, notes, EQ, miss) {
  const n = it.n;
  const posture = (notes.posture || {})[n];
  if (!posture) { miss.push(`notes.posture["${n}"]: one positive sentence, opening with the body's state`); return null; }
  if (!POSTURE_OPEN.test(posture)) miss.push(`notes.posture["${n}"] must open with the body's state (Standing / Lying on the back / Seated ...)`);
  // the hold is written per move where the catalogue has no default (kettlebell: one hand or two, handle or body, where it is);
  //   notes.count[n] = 2 takes the kind's sentence for two (Asaf, 15 Dec)
  const eq = it.kinds.filter((k) => k !== 'mat').map((k) => { const e = EQ.kinds[k]; const hv = (notes.hold || {})[n], hk = hv && typeof hv === 'object' ? hv[k] : hv;   // {kind: text}: a hold per kind (dumbbell + bench, 18 Dec)
    const hold = hk || e.hold_default || '';
    if (e.hold_default === null && !hk) miss.push(`notes.hold["${n}"]: how the ${k} is held (hands, handle or body, where), one positive sentence`);
    const own = ((notes.sentence || {})[n] || {})[k];   // the kind's sentence for THIS clip, where the catalogue's contradicts it (a landmine: one plate; TRX feet, an anchor out of the picture)
    const s0 = own || ((notes.count || {})[n] === 2 && e.sentence_two ? e.sentence_two : e.sentence), pos = (notes.pos || {})[n], mach = (notes.machine || {})[n];
    if (s0.includes('{POS}') && !pos) miss.push(`notes.pos["${n}"]: where the ${k} is (bench: flat / incline at 30 degrees; cable: the pulley's height), positive`);
    if (s0.includes('{MACHINE}') && !mach) miss.push(`notes.machine["${n}"]: which machine, as in the source (e.g. "seated leg press machine")`);
    return s0.replace('{HOLD}', hold).replace('{POS}', pos || '').replace('{MACHINE}', mach || ''); }).filter(Boolean).join(' ').split(" Only the body glows amber; the equipment is solid and keeps its own colour.").join('').trimEnd() + (it.kinds.some((k) => k !== 'mat' && EQ.kinds[k].colour) ? " Only the body glows amber; the equipment is solid and keeps its own colour." : '');
  const prompt = BASE.replace('{POSTURE}', posture + ((notes.as_is || {})[n] ? ' ' + SMOOTH : '')).replace('{EQUIPMENT}', eq || EQ.kinds.bodyweight.sentence).replace('{FEET}', FEET[notes.shoes] || '')
    // 2-3 repetitions sent (16 Dec): the one-repetition sentence would contradict the video it is sent with
    .replace(MULTI_FROM, (cl.reps_sent || 1) > 1 ? MULTI_TO : MULTI_FROM).replace(/\s+/g, ' ').trim();
  if (/[{}]/.test(prompt)) miss.push(`${n}: a placeholder left in the prompt: ${prompt.match(/\{[^}]*\}/) || '{'}`);
  const neg = (posture + ' ' + eq).match(NEGATIVE); if (neg) miss.push(`${n}: "${neg[0]}" in the prompt - the skill writes only what is wanted`);
  return prompt;
}

export async function after(c) {
  const { ID, OUT, WK, R, S, opt, load, save, stage, dl, structure, match, ranges, clips, gate, EQ, pool, pyAsync, ff, esc, CSS, publish, log, reviewKit } = c;
  const notesF = path.join(OUT, 'notes.json'), notes = fs.existsSync(notesF) ? JSON.parse(fs.readFileSync(notesF, 'utf8')) : {};
  c.notesDF = notes.decide_from || null;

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
    const D = await dupCheck({ R, OUT, T: c.T, S, pyAsync, log, cacheDir: c.DM, items: match.items.filter((i) => dec.produce.includes(i.n) && i.status !== 'exists' && !(notes.wait || {})[i.n]),
      herMotion: (n) => { const f = path.join(WK, `motion-${n}.json`); return fs.existsSync(f) ? f : null; } });
    // a partial library match the gate page already showed him, with the same demo, is his to have overruled with 'produce anyway'
    for (const [n, h] of Object.entries(D.items)) if (!((h.partial || h.status === 'target') && gate.dups && gate.dups.items && gate.dups.items[n] && gate.dups.items[n].ref === h.ref)) miss.push(`${n}: ${h.status === 'dup' ? 'the same exercise as ' + h.ref + ' in this list' : 'exists now as ' + h.ref + ' (' + h.where + ')'} - since the gate page; republish it (--from=gate) and let him decide`);
    if (!FEET[notes.shoes]) miss.push('notes.shoes: "barefoot" or "sneakers" (look at her feet on the gate page)');
    const pilotsUsed = {}, items = [], deferred = [];
    for (const n of dec.produce) {
      const it = match.items.find((x) => x.n === n), cl = clips.items.find((x) => x.n === n), rg = ranges.items.find((x) => x.n === n);
      if (!cl) { deferred.push({ n, why: 'no clip' }); continue; }
      const rb = rerunBlock(OUT, notes, n); if (rb) { miss.push(rb); continue; }
      if ((notes.wait || {})[n]) { deferred.push({ n, why: notes.wait[n] }); continue; }   // waits on a test, said why (Asaf 16 Dec)
      if (cl.verify && cl.verify.text.length && !((notes.cover || {})[n]) && !((notes.as_is || {})[n])) { miss.push(`${n}: writing left in the clip (${[...new Set(cl.verify.text.map((t) => t.text))].slice(0, 2).join(' / ')}) - cover it, check the sent clip again, then notes.cover["${n}"] = true`); continue; }
      const pilot = it.kinds.find((k) => EQ.kinds[k] && EQ.kinds[k].status === 'pilot');
      // the pilot moves the gate chose go first; the rest of that kind wait until it passed and was promoted (--promote <kind>)
      const pilots = (notes.pilot || {})[pilot] || (gate.pilot || {})[pilot] || [];   // notes.pilot: the gate's pilot is gone (pilot-notes.mjs)
      if (pilot && !pilots.some((p) => p.n === n && !p.exists)) { deferred.push({ n, why: `after the pilot of ${pilot} (moves ${pilots.map((p) => p.n).join(', ')})` }); continue; }
      const prompt = promptFor(it, cl, notes, EQ, miss); if (!prompt) continue;
      const b = rg.best, ref = (notes.ref || {})[n] || (b.posture === 'standing' ? (b.facing === 'side' ? 'figure-standing-side.png' : 'figure-standing.png') : 'figure-floor.png');
      // the loop plays at the pace rule (1.5-4 s a repetition, 6 s at most for an alternating cycle), not always at hers
      items.push({ n, label: it.label, sent: cl.sentF, sent_s: cl.sent, reps_sent: cl.reps_sent || 1, span: cl.span || cl.len, factor: cl.pace_factor || cl.factor, len: cl.pace || cl.len, her_len: cl.len, kb: it.kinds.includes('kettlebell'), under: it.kinds.some((k) => /^(ball-large|bosu-)/.test(k)), alt: /\bALT(ERNATING)?\b|ALTERNATE/i.test(it.label), duration: cl.duration, est: cl.est,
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
      // in words (Asaf, 18 Dec, gym1c-3: "מחליף זוויות וכיוונים"): a flip is a mirror of the direction, fixed locally above;
      //   a cut is a new camera angle, which no local repair can join - only a whole repetition on one side of it can loop
      for (const j of p.jumps) w.push(j.kind === 'flip' ? `הכיוון מתהפך באמצע (שנייה ${j.t})${p.unflip ? ' - תוקן מקומית בהיפוך אופקי' : ''}`
        : `המצלמה מחליפה זווית באמצע (שנייה ${j.t}) - זה לא היפוך כיוון, ואין לזה תיקון מקומי`);
      if (p.unflip) w.push('היפוך תוקן מקומית - לבדוק את פריימי המעבר');
      if (p.loop.closed === false) w.push('לולאה לא נסגרה');
      else if (p.loop.closed === undefined && p.loop.r > 1.5 && p.loop.mode !== 'bridge') w.push(`הלולאה לא נסגרת: r ${p.loop.r}`);
      // in-between frames only over a small gap (Asaf, 15 Dec: 3's figure "morphed" back to standing through a bridge at r 11):
      //   above 1.2 the bridge is a loop failure whatever r says, and a body that warps in the seam is one even below it
      if (p.loop.mode === 'bridge' && p.loop.r > 1.2) w.push(`כישלון לולאה: פער r ${p.loop.r} נסגר בפריימי ביניים (מותר עד 1.2) - הגוף משתנה במעבר`);
      if (p.reps && !p.reps.error && !p.reps.pass) w.push(`לעין: הלולאה נראית כמו ${p.reps.reps} חזרות (חזרה לתנוחת הפתיחה ב-${p.reps.returns.join(', ')} ש')`);
      if (p.reps && !p.reps.error && p.reps.pass && p.reps.peaks > (it.alt ? 2 : 1)) w.push(`לעין: ${p.reps.peaks} שיאים בתנועה - אולי חזרה כפולה שלא חוזרת להתחלה`);
      if (p.reps && p.reps.error) w.push('ספירת החזרות בלולאה לא נקראה: ' + p.reps.error);
      const lim = it.alt ? [3, 6.3] : [1.95, 4.1];   // strength 2-4 s from 16 Dec (workout.mjs PACE_RANGE)
      if (p.loop.len < lim[0] || p.loop.len > lim[1]) w.push(`קצב: חזרה של ${p.loop.len} ש' (צריך ${it.alt ? 'עד 6' : '2-4'})`);
      const kinds = match.items.find((x) => x.n === it.n).kinds.filter((k) => EQ.kinds[k] && EQ.kinds[k].check.questions.length);
      for (const k of kinds) { const a = ((notes.eq || {})[it.n] || {})[k];
        if (!a) w.push(`ציוד (${k}): שאלות הבדיקה עוד לא נענו מול החיתוכים`); else if (Object.values(a).some((v) => !/^כן/.test(v))) w.push(`ציוד (${k}): ` + Object.entries(a).filter(([q, v]) => !/^כן/.test(v)).map(([q, v]) => q + ' - ' + v).join('; ')); }
      verdict[it.n] = { pre: !w.length, why: w }; if (w.length) init[it.n] = { no: true, note: w[0].slice(0, 80) };
    }
    const G = productsHtml({ ID, prod, posts, match, notes, EQ, esc, put, reviewKit, at, dl, CSS, WK, verdict, init, ff });   // products-page.mjs
    const html = G.html, ex = prod.items.filter((i) => G.recNo.includes(i.n));
    const { posters, PLAY_ON_TOUCH } = await import('./review-kit.mjs'), page = path.join(pageDir, 'products.html'); fs.writeFileSync(page, posters(html, pageDir) + PLAY_ON_TOUCH); files.push(page);
    const url = await publish('products.html', files);
    log('  products page:', url || page);
    return { page, url, verdict, exceptions: ex.map((i) => i.n), candidates: G.candidates, not_closed: G.notClosed, local: G.local, rerun: G.rerun, at };
  });
  if (opt.decide !== 'products') { log('next: node tools/sheets/workout.mjs', ID, '--decide=products'); return; }

  // 13 ─ ship
  const d2 = await decisions(c, 'products', (products.candidates || prod.items.map((i) => i.n)).map(String), products.at);
  if (!d2) { log('no products decisions yet'); return; }
  const local = (products.local || []).filter((n) => d2.yes.includes('L' + n)), rerun = (products.rerun || []).filter((n) => d2.yes.includes('re' + n));
  const both = local.filter((n) => d2.approved.includes(String(n)));
  if (both.length) { log('both the produced loop and the local one are marked for ' + both.join(', ') + ' - ask him which; nothing saved'); return; }
  save('ship', { decided: d2, local, rerun, at: new Date().toISOString(), next: `node tools/sheets/workout-ship.mjs ${ID}` });
  if (rerun.length) log('he clicked להפיק מחדש for', rerun.join(' '), '- report the runs and credits before any of them');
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
  const veLoop = async (keep, direct, o = loop) => { await step('ve-loop', [path.join(S, 've-loop.py'), edit, o, '--sent=' + it.sent_s, '--factor=' + it.factor, '--target=' + it.len,
    ...(keep ? ['--keep=' + keep] : []), ...(direct ? ['--direct'] : []), '--strip=' + path.join(dir, 'loop-strip.jpg')]); return J(path.basename(o, '.mp4') + '.json'); };
  if ((it.reps_sent || 1) > 1) return postMulti(it, dir, { S, step, J, veLoop, loop, edit, T, jumps, unflip, ck, cnt });
  let tool = 've-loop --target=' + it.len, L = await veLoop();
  if (!it.under) { const kp = (L.keep && L.keep[0]) || [0, it.sent_s];   // posture on the loop's own window (post-posture.mjs)
    await step('ve-pose-check', [path.join(S, 've-pose-check.py'), it.sent, edit, '--json=' + path.join(dir, 'check.json'), '--moving=' + it.moving.join(','), '--window=' + kp.join(',')]);
    const c2 = J('check.json'); ck.verdict = c2.verdict; ck.why = c2.why; ck.posture = c2.posture; }
  else { ck.why = [...(ck.why || []), 'posture: not decided - a ball or BOSU under the body (MediaPipe misreads it), for the eye']; if (ck.verdict === 'pass') ck.verdict = 'eye'; }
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

// 2-3 repetitions were sent (Asaf, 16 Dec): best-rep.py ranks the result's repetitions by how close their two ends are; the three
//   best (the smallest gap between its first and last frame, on the model's own frames) becomes a DIRECT loop (ve-loop --direct: no
//   in-between frames, ever) at her pace. The gate: that gap over 1.2 = 'did not close' - marked, and not on the products page as a
//   candidate. Measured on the model's frames, not on the finished loop (16 Dec, 9 and 11): slowed to her pace the loop's median
//   step shrinks and the floor's glow fills the difference - 9's rep at 0.63, seamless by eye, read 7.82 as a finished loop.
//   What lies outside the chosen repetition is not in the loop: a second figure or a jump there does not count.
const CLOSED = 1.2;
async function postMulti(it, dir, { S, step, J, veLoop, loop, edit, T, jumps, unflip, ck, cnt }) {
  const B = JSON.parse((await step('best-rep', [path.join(S, 'best-rep.py'), edit, '--sent=' + it.sent_s, '--reps=' + it.reps_sent, '--top=3'])).trim().split('\n').pop());
  fs.writeFileSync(path.join(dir, 'best-rep.json'), JSON.stringify(B));
  // posture on each candidate's own window, in best-rep's order (post-posture.mjs): the first that passes and closes is the loop
  const pc = async (a, b, f) => { await step('ve-pose-check', [path.join(S, 've-pose-check.py'), it.sent, edit, '--json=' + path.join(dir, f), '--moving=' + it.moving.join(','), '--window=' + a.toFixed(3) + ',' + b.toFixed(3)]); return J(f); };
  const postureBad = (c) => (c.why || []).some((w) => w.startsWith('posture'));
  let cd = B.cands[0] || { a: 0, b: it.sent_s, r: Infinity }, ckp = null;
  if (!it.under) for (const [i, c] of B.cands.entries()) { const r_ = await pc(c.a, c.b, `check-c${i}.json`); c.posture = r_.posture; c.posture_ok = !postureBad(r_);
    if (c.posture_ok && c.r <= CLOSED) { cd = c; ckp = r_; break; } if (i === 0) ckp = r_; }
  if (ckp) { ck.verdict = ckp.verdict; ck.why = ckp.why; ck.posture = ckp.posture; fs.writeFileSync(path.join(dir, 'check.json'), JSON.stringify(ckp, null, 1)); }
  if (it.under) { ck.why = [...(ck.why || []), 'posture: not decided - a ball or BOSU under the body (MediaPipe misreads it), for the eye']; if (ck.verdict === 'pass') ck.verdict = 'eye'; }
  await veLoop(cd.a.toFixed(3) + '-' + cd.b.toFixed(3), true);
  const best = { ...cd }, tried = B.cands.map((c) => ({ a: c.a, b: c.b, rep_r: c.r, posture_ok: c.posture_ok, posture: c.posture }));
  const L = J('loop.json'), cut = { from: best.a, at: best.b };
  const reps = JSON.parse((await step('loop-reps', [path.join(S, 'loop-reps.py'), loop, ...(it.alt ? ['--alt'] : [])])).trim().split('\n').pop());
  const fps_ = 24, inLoop = (fr) => fr / fps_ >= cut.from && fr / fps_ < cut.at;
  cnt.multi_pose = cnt.multi_pose.filter(inLoop); cnt.multi_blob = cnt.multi_blob.filter(inLoop); cnt.flag = !!(cnt.multi_pose.length || cnt.multi_blob.length);
  const kbFrame = it.kb ? JSON.parse((await step('kb-frame', [path.join(S, 've-crop.py'), '--check', loop, '--kbenv'])).trim().split('\n').pop()) : null;
  return { n: it.n, dir, took: T, reps, cut, kb_frame: kbFrame, figures: { flag: cnt.flag, multi_pose: cnt.multi_pose.length, multi_blob: cnt.multi_blob.length },
    jumps: jumps.filter((j) => j.t >= cut.from && j.t < cut.at), unflip, verdict: ck.verdict, why: ck.why,
    loop: { tool: `best-rep (${it.reps_sent} sent) -> ve-loop --direct --keep=${best.a}-${best.b}`, mode: 'direct', r: best.r, loop_r: L.r, len: L.len, closed: best.r <= CLOSED,
      span: [best.a, best.b], tried } };
}
