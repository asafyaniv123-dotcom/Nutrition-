// The gate page in words (Asaf, 16 Dec: "the gate page is not clear to me, so I have not clicked yet"). Loaded by workout.mjs; never
//   run alone. What he asked for, in order:
//   1. one sentence at the top: nothing has been produced yet; the videos are the trainers' clips; what he marks 'להפיק' is made in
//      Higgsfield with our figure, for credits.
//   2. a button in words on every card instead of ✅/❌: a new exercise 'להפיק (כ-8 קרדיטים)' / 'לא להפיק'; an existing one 'לא להפיק,
//      יש כבר הדגמה (x478)' with our demo beside her clip, and under it 'להפיק בכל זאת (כ-8 קרדיטים)'.
//   3. a live sum at the bottom: how many will be produced and how many credits, by what he marked.
//   4. every problem in plain words - what is wrong and what I recommend - with no r, edge or similar.
//   5. THE WORDS, on every page from now on (WORDS below): 'להפיק' = Higgsfield, for credits; 'הדגמה' = our figure's video; 'קטע' = the
//      trainer's video. A page that says 'אושר' or 'פסול' for a product is using the old words.
// The decisions keep their shape ({no:true} = not produced), so workout-after.mjs reads this page the way it read the old one - except a
//   'similar' exercise, whose yes now means PRODUCE (before: yes = use our demo), the same as every other card.
import fs from 'node:fs'; import path from 'node:path'; import { swipeKit } from './review-kit.mjs';

export const WORDS = {
  produce: 'להפיק = ליצור ב-Higgsfield עם הדמות שלנו, בקרדיטים',
  demo: 'הדגמה = הסרטון של הדמות שלנו',
  clip: 'קטע = הסרטון של המאמן או המאמנת',
};
// the pool page (17 Dec): the same page in the words of approval - nothing on it produces
const POOL_TOP = 'עוד לא הופק כלום, וגם לא יופק מהדף הזה. מה שתאשר כאן נשמר כ"קטע מאושר" במאגר. ההפקה במנות של 5 עד 10, רק אחרי לחיצה נפרדת שלך על "להפיק את המנה".';
function gatePoolWords(h) {
  return h.replace(/<p class="top">[^<]*<\/p>/, () => '<p class="top">' + POOL_TOP.replace(/"/g, '&quot;') + '</p>')
    .replace(/סכום הגל, אם תסמן להפיק את כולם: כ-/g, 'אם כל הקטעים יאושרו ויופקו בהמשך: כ-')
    .replace(/הסכום עובר את היתרה: לא אפיק חלקית בלי אישור שלך/g, 'הסכום עובר את היתרה; הדף הזה לא מפיק, וכל מנה תוצג לך עם הסכום והיתרה לפני שתופק')
    .replace(/להפיק בכל זאת \(כ-([\d.]+) קרדיטים\)/g, 'לאשר בכל זאת (בהפקה: כ-$1 קרדיטים)')
    .replace(/להפיק \(כ-([\d.]+) קרדיטים\)/g, 'לאשר את הקטע (בהפקה: כ-$1 קרדיטים)')
    .replace(/לא להפיק/g, 'לא לאשר').replace(/תסמן להפיק/g, 'תאשר');
}
export const TOP = 'עוד לא הופק כלום. הסרטונים כאן הם הקטעים של המאמנים. מה שתסמן "להפיק" יופק ב-Higgsfield עם הדמות שלנו, בקרדיטים.';
const EQ_HE = { barbell: 'מוט', bench: 'ספסל', cable: 'כבל', machine: 'מכונה', 'battle-ropes': 'חבלי קרב', trx: 'רצועות TRX', kettlebell: 'קטלבל',
  'dumbbell-single': 'משקולת יד', 'dumbbell-pair': 'זוג משקולות', bodyweight: 'בלי ציוד', mat: 'מזרן', 'band-long': 'גומייה', 'band-mini': 'מיני-בנד', 'pullup-bar': 'מוט מתח', box: 'קופסה / מדרגה', 'dip-bars': 'מקבילים', 'roman-chair': 'ספסל להרמת גב',
  'ball-large': 'כדור פיזיו', 'medicine-ball': 'כדור כוח', 'bosu-dome-up': 'BOSU', 'bosu-platform-up': 'BOSU הפוך', 'ball-small': 'כדור קטן', 'pilates-ring': 'טבעת פילאטיס', wall: 'קיר' };
const JOINT = { knee: 'הברך', hip: 'הירך', elbow: 'המרפק', shoulder: 'הכתף', one_side: 'צד אחד מול שני הצדדים', together: 'שתי הידיים יחד מול כל יד לחוד',
  overhead: 'מעל הראש', posture: 'תנוחת הגוף (עמידה / שכיבה)', moving: 'אילו מפרקים זזים' };
const plainWhy = (why) => [...new Set((why || []).map((w) => { const k = Object.keys(JOINT).find((j) => String(w).startsWith(j)); return k ? JOINT[k] : null; }).filter(Boolean))].join(', ');

// what is wrong with one clip, in plain words, each with what I recommend: 'produce' | 'cover' | 'no' | 'none' (cannot be produced)
export function issues(it, c) {
  const { ranges, clips, overlay, structure, LIST, CAP_MOVE, EQ } = c;
  const r = ranges.items.find((x) => x.n === it.n), cl = clips.items.find((x) => x.n === it.n), o = overlay.items.find((x) => x.n === it.n), out = [];
  const mv = structure.moves.find((x) => x.n === it.n);
  const ex = ((c.notes || {}).except || {})[it.n];   // a reason found by eye (L-swissball, 17 Dec)
  if (ex) { out.push({ t: ex.t, rec: ex.rec || 'no' }); if (ex.rec === 'none') return out; }
  if (!r || r.error || !r.best) return [{ t: 'לא מצאתי בסרטון חזרה אחת שלמה ורציפה שאפשר לחתוך ממנה קטע.', rec: 'none' }];
  const joints = (it.her_motion && !it.her_motion.error ? it.her_motion.moving : r.best.moving) || [];
  if (LIST && mv && mv.len > 30 && (!joints.length || r.best.r > 1.2)) return [{ t: `הסרטון ארוך (${Math.round(mv.len)} שניות) ואין בו קטע רציף של חזרה שלמה אחת, בלי דיבור למצלמה ובלי חיתוך.`, rec: 'none' }];
  if (r.hold && !joints.length) out.push({ t: 'זו החזקה בלי תנועה. הדגמה כזו נבנית מתמונה אחת, לא מקטע.', rec: 'no' });
  if (r.best.r > 1.6) out.push({ t: 'החזרה לא חוזרת לתנוחה שבה התחילה, ולכן ההדגמה תקפוץ בכל פעם שהיא מתחילה מחדש.', rec: 'no' });
  else if (r.best.r > 1.2) out.push({ t: 'החזרה נגמרת בתנוחה קצת שונה מזו שבה התחילה. ייתכן קפיצה קטנה כשההדגמה מתחילה מחדש; אבדוק אותה לפני שאראה לך.', rec: 'produce' });
  if (Math.abs(r.best.zoom - 1) > 0.08) out.push({ t: 'המצלמה מתקרבת או מתרחקת באמצע החזרה.', rec: 'no' });
  if (r.best.edge_frames) out.push(r.best.edge_frames >= 10 ? { t: 'חלק מהגוף יוצא מגבול הצילום בחלק מהקטע.', rec: 'no' } : { t: 'יד או רגל נוגעת לרגע בגבול הצילום. זה קצר, וסביר שלא יפריע.', rec: 'produce' });
  const txt = cl ? (cl.scan ? cl.scan.boxes : cl.verify.text) : [];   // every frame where it was read (text-scan.py)
  if (cl && txt.length && !(ex && /כיתוב|לוגו|כתוביות/.test(ex.t))) { const s = [...new Set(txt.map((t) => t.text))].filter((x) => /[A-Za-z]{3}/.test(x)).slice(0, 2).join('", "');
    out.push({ t: `יש כיתוב על המסך בתוך הקטע${s ? ` ("${s}")` : ''}${o && o.on_body.length ? ', חלקו על הגוף' : ''}, והמודל עלול להעתיק אותו להדגמה.`, rec: 'cover' }); }
  if (cl && !cl.crop.check.pass) out.push(cl.crop.check.kb_touching ? { t: 'הקטלבל יוצא מגבול הצילום בחלק מהקטע.', rec: 'no' } : { t: 'כשחותכים את הקטע לריבוע, חלק מהגוף נחתך.', rec: 'no' });
  if (cl && it.kinds.includes('kettlebell') && cl.crop.check.kb_found !== undefined && cl.crop.check.kb_found < cl.crop.check.frames * 0.6) out.push({ t: 'לא בכל רגע בקטע הצלחתי לזהות את הקטלבל. כדאי שתעיף מבט.', rec: 'produce' });
  if (cl && cl.figures && cl.figures.multi_pose) out.push({ t: 'יש בקטע עוד אדם (כנראה השתקפות במראה), והמודל עלול להפוך אותו לדמות שנייה.', rec: 'no' });
  if (cl && cl.verify.cuts.length) out.push({ t: 'יש חיתוך מצלמה באמצע הקטע.', rec: 'no' });
  if (cl && cl.est > CAP_MOVE) out.push({ t: `ההפקה תעלה כ-${cl.est} קרדיטים, מעל התקרה של ${CAP_MOVE} לתרגיל.`, rec: 'no' });
  for (const k of it.kinds) if (!EQ.kinds[k]) out.push({ t: `לציוד הזה (${k}) עוד אין תיאור קבוע להדגמה.`, rec: 'no' });
  return out;
}
const REC = { produce: 'המלצה: להפיק.', cover: 'המלצה: לכסות את הכיתוב, לבדוק שוב שלא נשאר, ואז להפיק.', no: 'המלצה: לא להפיק.', none: 'אי אפשר להפיק מהסרטון הזה.' };
const recOf = (list) => list.some((x) => x.rec === 'none') ? 'none' : list.some((x) => x.rec === 'no') ? 'no' : list.some((x) => x.rec === 'cover') ? 'cover' : 'produce';

// the page. c: everything workout.mjs knows at the gate.
export function buildGate(c) {
  const { ID, match, structure, clips, ranges, dl, LIST, esc, put, reviewKit, at, TAGS, PATTERNS, DUP, pilot, PILOT_KINDS, PACE_RANGE, ALT, WK, R, DM, ff, SRC, CSS } = c, NOTES = c.notes || {}, OUTD = c.OUT || '';
  const textLine = (n, cl) => { if (!cl) return ''; const cn = (NOTES.cleaned || {})[n], sc = cl.scan, img = (f, nm) => f && fs.existsSync(path.join(OUTD, f)) ? `<figure><img src="${put(path.join(OUTD, f), nm)}" style="width:100%"><figcaption>${nm.startsWith('tb') ? 'לפני: איפה היה הכיתוב' : esc(cn.after_label || 'אחרי: מה נשלח')}</figcaption></figure>` : '';
    const now = sc ? (sc.pass ? `נקרא כל פריים בקטע שיישלח (${(sc.hits || []).length === 0 ? 'אין בו אותיות' : ''}).` : `בקטע שיישלח עדיין נמצאו אותיות: ${sc.boxes.map((b) => '"' + b.text + '" ' + b.first + '–' + b.last + ' ש׳').join(', ')}.`) : '';
    return `<p class="n">כיתוב: ${cn ? esc(cn.t) + ' ' : ''}${esc(now)}</p>${cn ? `<div class="row">${img(cn.before, 'tb' + n + '.jpg')}${img(cn.after, 'ta' + n + '.jpg')}</div>` : ''}`; };
  const init = {}, verdict = {}, cards = [];
  const cost = (n) => Math.round(((clips.items.find((x) => x.n === n) || {}).est) || 0);
  for (const it of match.items) {
    const list = it.status === 'dup' ? [] : issues(it, c), rec = recOf(list), cl = clips.items.find((x) => x.n === it.n);
    verdict[it.n] = { rec, why: list.map((x) => x.t) };
    // the starting mark: an existing exercise and a similar one are not produced; a new one as recommended; nothing without a clip
    if (it.status === 'exists' || it.status === 'similar' || it.status === 'dup' || !cl || rec === 'no' || rec === 'none') init[it.n] = { no: true };
  }
  const kit = reviewKit('gate-' + ID, ID, { post: `/review/d/${ID}/gate`, init, version: at, words: true });
  const inPilot = (n) => Object.entries(pilot).find(([, v]) => v.some((p) => p.n === n && !p.exists));
  const tagLine = (n) => { const t = TAGS[n]; if (!t) return '';
    return `<p class="n">תיוג: ${esc(PATTERNS[t.tags.pt] || 'חסר דפוס')} · שרירים עיקריים: ${esc((t.tags.m || []).join(', ') || 'חסר')} · משניים: ${esc((t.tags.m2 || []).join(', ') || 'חסר')} · ציוד: ${esc((t.tags.q || []).join(', ') || 'חסר')}</p>`; };
  const herClip = (it) => { const r = ranges.items.find((x) => x.n === it.n), m = structure.moves.find((x) => x.n === it.n), hb = r && r.best;
    const hs = hb ? hb.start : m.start + Math.max(0, Math.min(12, m.end - m.start - 6)), hl = hb ? Math.max(1, hb.end - hb.start) : Math.min(5, m.end - m.start), f = path.join(WK, `her-${it.n}.mp4`);
    if (!fs.existsSync(f)) ff(['-ss', String(hs), '-t', String(hl), '-i', SRC(it.n).light, '-an', '-vf', 'scale=540:-2', '-c:v', 'libx264', '-crf', '26', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', f]);
    return f; };
  const ourDemo = (id) => { let f = path.join(R, 'assets', 'exdemo', id + '.mp4'); if (!fs.existsSync(f)) try { f = DUP.L.demoFile(id, DM); } catch (e) { return null; } return f; };
  for (const it of match.items) {
    const m = structure.moves.find((x) => x.n === it.n), cl = clips.items.find((x) => x.n === it.n), v = verdict[it.n];
    const eq = it.kinds.map((k) => EQ_HE[k] || k).join(', '), pr = PACE_RANGE(it.label, it.n);
    const head = `<h3>${it.n}. <span dir="ltr">${esc(it.label)}</span></h3><p class="n">${LIST ? `<a href="${esc(m.src)}">הסרטון ביוטיוב</a> · ` : ''}ציוד: ${esc(eq)}${it.status !== 'dup' ? ` · קצב בהדגמה: ${ALT(it.label) ? 'עד 6' : pr.join('–')} שניות לחזרה` : ''}</p>`;
    const pk = inPilot(it.n), waits = !pk && PILOT_KINDS(it).length && it.status === 'new' ? PILOT_KINDS(it).map((k) => EQ_HE[k] || k).join(', ') : '';
    const pilotP = pk ? `<p class="pilot">🧪 ניסיון ראשון עם ${esc(EQ_HE[pk[0]] || pk[0])}: אם תסמן להפיק, הוא יופק לפני השאר, וממנו נלמד אם הציוד יוצא טוב.</p>`
      : waits ? `<p class="n">ממתין לניסיון הראשון עם ${esc(waits)}: אם תסמן להפיק, יופק רק אחרי שהניסיון יצא טוב.</p>` : '';
    const probs = v.why.length ? `<div class="pr">${v.why.map((t) => `<p>• ${esc(t)}</p>`).join('')}<p><b>${REC[v.rec]}</b></p></div>` : '';
    const c8 = cost(it.n);
    let card = '';
    if (it.status === 'dup') card = `<p>אותו תרגיל כמו ${it.ref} ברשימה הזו. יופק פעם אחת, שם.</p>`;
    else if (it.status === 'exists') {
      const demo = it.dup && it.dup.where === 'branch-run' ? null : ourDemo(it.ref);
      const P = it.dup && it.dup.partial ? it.dup : null;   // the library-wide pass: a partial match, said as one (Asaf, 16 Dec)
      card = `<p><b>יש כבר הדגמה (<a href="${demo ? esc(it.ref) + '.mp4' : '#'}">${esc(it.ref)}</a>)</b> (<span dir="ltr">${esc((it.dup && it.dup.en) || '')}</span>).</p>` +
        (P ? `<p class="n">התאמה חלקית: ${esc(P.why || '')} · ציוד: ${P.kit_same ? 'אותו ציוד' : 'ציוד אחר'}${(P.also || []).length ? ` · עוד דומים: ${P.also.map((x) => `${esc(x.ref)} <span dir="ltr">${esc(x.en)}</span>`).join(', ')}` : ''}</p>` : '') + `
<div class="row"><figure><video src="${put(herClip(it), `her-${it.n}.mp4`)}" autoplay loop muted playsinline></video><figcaption>הקטע שלה</figcaption></figure>
${demo ? `<figure><video src="${put(demo, it.ref + '.mp4')}" autoplay loop muted playsinline></video><figcaption>ההדגמה שלנו, ${esc(it.ref)}</figcaption></figure>` : '<p class="n">ההדגמה שלו עוד בענף, לא בדף הזה.</p>'}</div>
${cl ? kit.choice(String(it.n), { no: `לא להפיק, יש כבר הדגמה (${it.ref})`, yes: `להפיק בכל זאת (כ-${c8} קרדיטים)`, cost: c8, noFirst: true })
  : `<p class="n">לא להפיק, יש כבר הדגמה (${esc(it.ref)}). לא חתכתי ממנו קטע; אם תרצה להפיק בכל זאת, תכתוב לי ואחתוך.</p>`}`;
    } else if (it.status === 'similar') {
      const demo = ourDemo(it.ref), cand = (it.cands || []).find((x) => x.id === it.ref) || {};
      const diff = plainWhy(cand.why);
      card = `<p>דומה להדגמה שלנו ${esc(it.ref)} (<span dir="ltr">${esc(cand.en || '')}</span>), אבל לא אותו תרגיל בדיוק${diff ? ` - ההבדל ב${esc(diff)}` : ''}.</p>
<div class="row"><figure><video src="${put(cl ? cl.small : herClip(it), `c${it.n}.mp4`)}" autoplay loop muted playsinline></video><figcaption>הקטע שלה</figcaption></figure>
${demo ? `<figure><video src="${put(demo, it.ref + '.mp4')}" autoplay loop muted playsinline></video><figcaption>ההדגמה שלנו, ${esc(it.ref)}</figcaption></figure>` : ''}</div>
${probs}${cl && v.rec !== 'none' ? kit.choice(String(it.n), { yes: `להפיק (כ-${c8} קרדיטים)`, no: `לא להפיק, להשתמש בהדגמה ${it.ref}`, cost: c8 }) : ''}`;
    } else {
      const tg = it.status === 'target' ? `<p><b>התרגיל הזה כבר קיים בספרייה, בלי הדגמה: ${esc(it.ref)}</b> (<span dir="ltr">${esc((it.dup && it.dup.en) || '')}</span>). אם תסמן להפיק, ההדגמה תיכנס אליו, לא לתרגיל חדש.</p>` : '';
      const nd = it.status === 'near' ? ourDemo(it.ref) : null;
      const nr = it.status === 'near' ? `<p class="n">דומה בספרייה: ${esc(it.ref)} (<span dir="ltr">${esc((it.dup && it.dup.en) || '')}</span>)${nd ? `, <a href="${put(nd, it.ref + '.mp4')}">ההדגמה שלו</a>` : ''}, אבל לא על כדור. לפי הכלל שלך, תרגיל על כדור הוא תרגיל אחר, ולכן הוא מוצג כחדש.${(it.dup.also || []).length ? ` עוד דומים: ${it.dup.also.map((x) => esc(x.ref) + ' <span dir="ltr">' + esc(x.en) + '</span>').join(', ')}.` : ''}</p>` : '';
      card = tg + nr + (cl ? `<div class="row"><figure><video src="${put(cl.small, `c${it.n}.mp4`)}" autoplay loop muted playsinline></video><figcaption>הקטע שלה, כפי שיישלח</figcaption></figure>${it.closest && ourDemo(it.closest.plays) ? `<figure><video src="${put(ourDemo(it.closest.plays), it.closest.plays + '.mp4')}" autoplay loop muted playsinline></video><figcaption>הכי קרוב שכבר יש: ${esc(it.closest.he)}</figcaption></figure>` : ''}</div>${probs}` +
        (v.rec !== 'none' ? kit.choice(String(it.n), { yes: `להפיק (כ-${c8} קרדיטים)`, fix: 'התרגיל נכון, לחפש סרטון אחר (בלי קרדיטים)', no: 'לא להפיק', cost: c8 }) : '')
        : `${probs || `<div class="pr"><p>• ${esc(REC.none)}</p></div>`}`);
    }
    const show = (NOTES.show || {})[it.n] ? `<p class="n">${esc(NOTES.show[it.n])}</p>` : '';
    cards.push(`<section id="s${it.n}">${head}${pilotP}${show}${card}${it.status !== 'dup' ? textLine(it.n, cl) : ''}${it.status !== 'dup' ? tagLine(it.n) : ''}</section>`);
  }
  // the top: the sentence, the words, then what happened to every link
  const byS = (s) => match.items.filter((i) => i.status === s), canProduce = match.items.filter((i) => clips.items.some((x) => x.n === i.n) && i.status !== 'dup' && !['none'].includes(verdict[i.n].rec));
  const notNow = match.items.filter((i) => i.status !== 'exists' && i.status !== 'dup' && ['no', 'none'].includes(verdict[i.n].rec));
  const pil = Object.entries(pilot).map(([k, v]) => { const p = v.filter((x) => !x.exists);
    return `<li>${esc(EQ_HE[k] || k)}: ${p.length ? p.map((x) => `<a href="#s${x.n}">${x.n}. <span dir="ltr">${esc(match.items.find((i) => i.n === x.n).label)}</span></a> (כ-${cost(x.n)} קרדיטים)`).join(' · ') : 'אין - כל התרגילים עם הציוד הזה ברשימה כבר קיימים אצלנו, או שאי אפשר להפיק אותם'}</li>`; }).join('');
  // THE SWIPE MODE (Asaf, 17 Dec): one card per move, decided by a swipe; nothing on it produces
  if (NOTES.swipe) {
    const vid = (f, nm) => (!f || !fs.existsSync(f) || fs.statSync(f).size < 20000) ? `<p class="sw-miss"><b>הסרטון לא נוצר (${nm})</b> - תקלה שלי, לא בתרגיל</p>` : `<video data-src="${put(f, nm)}" loop muted playsinline autoplay></video>`;
    const HELD = NOTES.held || {}, heldN = Object.keys(HELD).filter((n) => !HELD[n].show).length;   // the self-check (self-check.mjs)
    const swCards = match.items.filter((it) => it.status !== 'dup' && !it.dup_blocked && !(HELD[it.n] && !HELD[it.n].show)).map((it) => {
      const m = structure.moves.find((x) => x.n === it.n), cl = clips.items.find((x) => x.n === it.n), v = verdict[it.n], cn = (NOTES.cleaned || {})[it.n];
      const sc = cl && cl.scan, cap = cn ? 'כיתוב: ' + cn.t : sc ? (sc.pass ? 'נבדק: אין כיתוב בקטע שיישלח' : 'נמצא כיתוב בקטע: ' + sc.boxes.map((b) => '"' + b.text + '"').join(', ')) : 'בלי קטע חתוך';
      const demo = (it.status === 'exists' || it.status === 'similar') && !(it.dup && it.dup.where === 'branch-run') ? ourDemo(it.ref) : null, near = !demo && it.closest ? ourDemo(it.closest.plays) : null;
      const her = vid(cl ? cl.small : herClip(it), (cl ? 'c' : 'her-') + it.n + '.mp4');
      const what = it.status === 'exists' ? (it.dup && it.dup.kit_same === false ? `דומה ל-${it.ref} (${it.dup.en || ''}), אבל עם ציוד אחר: לפי הכלל שלך זה תרגיל נפרד עם הדגמה משלו. ההדגמה הקיימת לידו, להשוואה` : `יש כבר הדגמה: ${it.ref}`) : it.status === 'similar' ? `דומה להדגמה ${it.ref}, לא אותו תרגיל בדיוק` : it.status === 'target' ? `קיים בספרייה בלי הדגמה (${it.ref}): ההדגמה תיכנס אליו` : '';
      const show = (NOTES.show || {})[it.n];
      return { id: String(it.n), name: `${it.n}. ${it.label}`, link: LIST ? m.src : '', kit: it.kinds.map((k) => EQ_HE[k] || k).join(', '), cost: cl ? cost(it.n) : 0,
        checked: [cap, v.why[0]].filter(Boolean).join(' · '), media: demo ? `<div class="sw-row">${her}${vid(demo, it.ref + '.mp4')}</div>` : near ? `<div class="sw-row">${her}${vid(near, it.closest.plays + '.mp4')}</div>` : her,
        his: (NOTES.his_note || {})[it.n] || '', fixed: (NOTES.fixed || {})[it.n] || '',
        // notes.family[n] (Asaf, 18 Dec: a family with 3 exercises or more comes to him with 'כבר יש מהמשפחה הזו:' and their names): first, bold, on amber
        extra: ((NOTES.family || {})[it.n] ? `<p style="background:#3a2c0c;border:1px solid #c9a227;border-radius:10px;padding:8px 10px;color:#ffe29a;font-size:16px"><b>${esc(NOTES.family[it.n])}</b></p>` : '') + (HELD[it.n] ? `<p><b>לא עבר את הבדיקה העצמית, ולא מצאתי חלופה:</b> ${esc(HELD[it.n].why.join(' · '))}</p>` : '') + (what ? `<p><b>${esc(what)}</b></p>` : '') + (near ? `<p>הכי קרוב שכבר יש, משמאל: ${esc(it.closest.he)} (${esc(it.closest.id)})</p>` : '') + (show ? `<p>${esc(show)}</p>` : '') + tagLine(it.n) };
    });
    const sk = swipeKit('gate-' + ID, ID, { post: `/review/d/${ID}/gate`, cards: swCards, title: dl.title + (NOTES.balance ? ` · אישור קטעים, בלי הפקה · סכום הגל בהפקה: כ-${canProduce.reduce((a, i) => a + cost(i.n), 0)} קרדיטים · היתרה: ${NOTES.balance}` : '') + (heldN ? ` · ${heldN} נעצרו בבדיקה העצמית ולא מוצגים: מחפשים להם חלופה` : ''), version: at });
    const swHtml = `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(dl.title)} - החלקה</title><style>${sk.css}</style><body>${sk.html}${sk.js}</body></html>`;
    return { html: swHtml, verdict, init, notNow: [], canProduce: canProduce.map((i) => i.n), swipe: swCards.length };
  }
  const html = `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(dl.title)} - מה להפיק</title>
<style>${CSS}${kit.css}.top{font-size:19px;line-height:1.5;background:#1d2a1d;border:1px solid #3a5a3a;border-radius:12px;padding:12px 14px}.words{font-size:14px;color:#ccc}
.pr{background:#2a1f12;border:1px solid #6a4a20;border-radius:10px;padding:6px 12px;margin:8px 0}.pr p{margin:4px 0}section h3{margin-bottom:2px}</style>
<h1>${esc(dl.title)}</h1>
<p class="top">${esc(TOP)}</p>
${NOTES.balance ? (() => { const s = canProduce.reduce((a, i) => a + cost(i.n), 0); return `<p class="top">סכום הגל, אם תסמן להפיק את כולם: כ-${s} קרדיטים · היתרה: ${esc(String(NOTES.balance))}${s > NOTES.balance ? ' · <b>הסכום עובר את היתרה: לא אפיק חלקית בלי אישור שלך</b>' : ''}</p>`; })() : ''}
<p class="words">המילים בדף: <b>${esc(WORDS.produce)}</b> · <b>${esc(WORDS.demo)}</b> · <b>${esc(WORDS.clip)}</b>.</p>
<h2>מה יש כאן</h2><ul>
<li>${LIST ? `${structure.moves.length} סרטונים, תרגיל אחד בכל סרטון. ${(dl.failed || []).length ? `<b>${dl.failed.length} לא ירדו:</b> ${dl.failed.map((x) => `${x.n} (<span dir="ltr">${esc(x.id)}</span>)`).join(', ')}.` : 'כולם ירדו.'}` : `${structure.moves.length} תרגילים בסרטון.`}</li>
<li><b>${byS('exists').length} כבר יש לנו הדגמה</b> - מסומנים "לא להפיק". אפשר לשנות בכרטיס שלהם: ${byS('exists').map((i) => `<a href="#s${i.n}">${i.n}</a>=${esc(i.ref)}`).join(', ') || 'אין'}.</li>
<li><b>${byS('similar').length} דומים</b> להדגמה שיש לנו, אבל לא אותו תרגיל בדיוק - מסומנים "לא להפיק", כדי שתחליט: ${byS('similar').map((i) => `<a href="#s${i.n}">${i.n}</a>`).join(', ') || 'אין'}.</li>
${byS('target').length ? `<li><b>${byS('target').length} כבר בספרייה בלי הדגמה</b> - ההדגמה תיכנס אליהם: ${byS('target').map((i) => `<a href="#s${i.n}">${i.n}</a>=${esc(i.ref)}`).join(', ')}.</li>` : ''}
<li><b>${byS('new').length + byS('near').length} חדשים</b>${byS('near').length ? ` (מתוכם ${byS('near').length} דומים לתרגיל שלנו על רצפה או ספסל, שלפי הכלל שלך הוא תרגיל אחר)` : ''}.${byS('dup').length ? ` ${byS('dup').length} מופיעים פעמיים ברשימה, ויופקו פעם אחת.` : ''}</li>
<li>אפשר להפיק ${canProduce.length} מהם; אם תסמן את כולם, זה כ-${canProduce.reduce((s, i) => s + cost(i.n), 0)} קרדיטים. הסכום למטה מתעדכן לפי מה שתסמן.</li></ul>
${notNow.length ? `<h2>לא מומלץ להפיק, ולמה</h2><ul>${notNow.map((i) => `<li><a href="#s${i.n}">${i.n}. <span dir="ltr">${esc(i.label)}</span></a>: ${esc(verdict[i.n].why[0] || '')}</li>`).join('')}</ul>` : ''}
${Object.keys(pilot).length ? `<h2>🧪 ניסיון ראשון לכל ציוד חדש</h2><p>לפני שמפיקים הרבה תרגילים עם ציוד שעוד לא הפקנו, מפיקים מכל ציוד תרגיל אחד או שניים, בודקים איך יצא, ורק אז את השאר.</p>${NOTES.pilot_why ? `<p>${esc(NOTES.pilot_why)}</p>` : ''}<ul>${pil}</ul>` : ''}
<h2>התרגילים</h2>
${cards.join('\n')}${kit.bar}${kit.js}`;
  return { html: NOTES.pool ? gatePoolWords(html) : html, verdict, init, notNow: notNow.map((i) => i.n), canProduce: canProduce.map((i) => i.n) };
}
