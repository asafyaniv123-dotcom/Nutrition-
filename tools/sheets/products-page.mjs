// The products page in words (Asaf, 16 Dec: "at the end: a products page with buttons in words. Into dev only after I approve").
//   Loaded by workout-after.mjs (patch tools/patches/products-words.mjs); never run alone. The same rules as the gate page
//   (gate-page.mjs): one sentence on top, a button in words on every card, a live sum at the bottom, every problem in plain words
//   with what I recommend, and the three words - 'להפיק' (Higgsfield, credits), 'הדגמה' (our figure's video), 'קטע' (her video).
//   Nothing here spends a credit; 'להכניס' means into dev, and only after his click.
//   A loop whose repetition does not end where it began is shown WITHOUT in-between frames (Asaf, 16 Dec, about 3: "if the loop
//   jumps, mark it on the products page and do not invent a connection"; and 15 Dec: a bridge over a large gap is a loop failure).
//   The model's verdict lines (verdict[n].why) stay in the stage file for me; the page says the same things in words.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';

export const TOP = 'אלה ההדגמות שהופקו ב-Higgsfield. מה שתסמן "להכניס" ייכנס ל-dev, ורק אחרי שתשלח. קרדיטים יוצאים רק על "להפיק מחדש" שלחצת עליו, ורק אחרי שאכתוב לך כמה הרצות וכמה קרדיטים.';

// the words for one product: [{text, block}] - block = I recommend not inserting it as it is
// the loop gate (Asaf, 16 Dec): no repetition of the result closes (r over 1.2), or by eye the body does not return to its pose ->
//   'did not close', and the move is not on the page as a candidate - no button, so silence can never approve it
export const notClosed = (p, notes, n) => p.loop.closed === false || !!(((notes.eye || {})[n] || {}).seam_block);
export function problems(it, p, notes) {
  const out = [], n = it.n, eye = (notes.eye || {})[n];
  if ((notes.real_fail || {})[n]) out.push({ text: notes.real_fail[n], block: true });
  if (p.loop.closed === false) out.push({ text: `${'לולאה לא נסגרה: אף חזרה בתוצאה לא נגמרת בתנוחה שבה התחילה, ולכן ההדגמה הייתה קופצת בכל התחלה מחדש. לא מוצג כמועמד להכנסה.'}`, block: true });
  // eye.seam: I looked at the last frame beside the first (16 Dec) - a small jump is still marked, in my words, and does not block
  if (eye && eye.seam) out.push({ text: eye.seam, block: !!eye.seam_block, mine: true });
  else if (p.loop.closed === undefined && (p.loop.mode === 'bridge' && p.loop.r > 1.2) || (p.loop.closed === undefined && p.loop.mode !== 'bridge' && p.loop.r > 1.5)) out.push({ text: 'החזרה לא נגמרת בדיוק בתנוחה שבה התחילה, ולכן יש קפיצה ברגע שההדגמה מתחילה מחדש. לא חיברתי בפריימי מעבר - מה שרואים הוא מה שהופק.', block: true });
  if (p.jumps.length) out.push({ text: `יש ${p.jumps.length === 1 ? 'רגע אחד' : p.jumps.length + ' רגעים'} שבהם התמונה מקפצת קצת באמצע ההדגמה. לבדוק בעין אם זה מפריע.`, block: false });
  if (p.figures.flag && !(eye && eye.figures)) out.push({ text: 'המדידה האוטומטית ראתה יותר מדמות אחת בפריים אחד או שניים.', block: false });
  if (p.verdict === 'fail' && !(eye && eye.motion)) out.push({ text: 'המדידה האוטומטית אומרת שהתנועה לא תואמת לשלה.', block: true });
  if (eye && eye.motion) out.push({ text: eye.motion, block: false, mine: true });
  if (eye && eye.figures) out.push({ text: eye.figures, block: false, mine: true });
  if (eye && eye.other) out.push({ text: eye.other, block: !!eye.block, mine: true });
  const lim = it.alt ? [3, 6.3] : [1.95, 4.6];   // strength 2-4 s from 16 Dec
  if (p.loop.len < lim[0] || p.loop.len > lim[1]) out.push({ text: `חזרה אחת נמשכת ${p.loop.len} שניות - מחוץ לטווח הקצב.`, block: false });
  return out;
}

// the loop as it was produced, without the bridge frames: the last `bridge` frames of loop.mp4 are the invented ones
function plainLoop(p, ff) {
  const src = path.join(p.dir, 'loop.mp4'), out = path.join(p.dir, 'loop-plain.mp4');
  // loop.json, not the post record: the record keeps only mode/r/len. ve-loop writes the real frames first and appends the bridge
  //   (seq + bridge), so 'frames' is the count to keep - loop.mp4 holds frames + bridge (3: 95 = 91 + 4, measured 16 Dec)
  const L = JSON.parse(fs.readFileSync(path.join(p.dir, 'loop.json'), 'utf8'));
  if (!(L.mode === 'bridge' && L.bridge > 0)) return src;
  if (!fs.existsSync(out) || fs.statSync(out).mtimeMs < fs.statSync(src).mtimeMs) {
    const keep = L.frames;
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', src, '-vf', `select=lt(n\\,${keep}),setpts=N/FRAME_RATE/TB`, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '20', out]);
  }
  return out;
}

// a range of seconds or frames (0.21–3.04) reads backwards inside Hebrew; it is kept left-to-right
const bidi = (esc, s) => esc(s).replace(/(\d+(?:\.\d+)?–\d+(?:\.\d+)?)/g, '<bdi dir="ltr">$1</bdi>');
export function buildProducts(c) {
  const { ID, prod, posts, match, notes, EQ, esc, put, reviewKit, at, dl, CSS, WK, verdict, init, ff } = c;
  const cards = [], recNo = [], recYes = [], ncCards = [], nc = [], local = [], rerun = [];
  for (const it of prod.items) {
    const p = posts[it.n], P = problems(it, p, notes), block = P.some((x) => x.block), NCl = notClosed(p, notes, it.n);
    if (NCl) nc.push(it.n); else { (block ? recNo : recYes).push(it.n); init[it.n] = block ? { no: true } : { no: false }; }
    const kinds = match.items.find((x) => x.n === it.n).kinds.filter((k) => EQ.kinds[k] && EQ.kinds[k].check.questions.length);
    const eqs = kinds.flatMap((k) => (EQ.kinds[k] ? EQ.kinds[k].check.questions.map((q) => { const a = (((notes.eq || {})[it.n] || {})[k] || {})[q] || 'עוד לא נבדק';
      return `<li>${esc(q)}: <b class="${/^כן/.test(a) ? 'ok' : 'bad'}">${esc(a)}</b></li>`; }) : []));
    const txt = (notes.text_check || {})[it.n];
    const herF = path.join(WK, 'c' + it.n, 'small.mp4'), her = put(fs.existsSync(herF) ? herF : path.join(WK, 'c' + it.n, 'sent.mp4'), `k${it.n}.mp4`);
    const loop = put(plainLoop(p, ff), `d${it.n}.mp4`);
    // the local repair (rule of 16 Dec): a loop made here from an earlier result, beside this one, with its own words button (L<n>);
    //   and only where the repair failed, with the reason and the seam in words, the button that spends credits (re<n>, 'no' at first)
    const lt = (notes.local_try || {})[it.n]; let extra = '';
    if (lt && lt.loop && fs.existsSync(path.join(WK, lt.loop))) { local.push(it.n); init['L' + it.n] = { no: true };
      extra += `<div class="loc"><h4>לולאה מקומית מהסבב הראשון - בלי קרדיטים</h4><p class="n">${bidi(esc, lt.why)}</p><ul class="pr">${lt.tries.map((t) => `<li>${bidi(esc, t)}</li>`).join('')}</ul>
<figure class="one"><video src="${put(path.join(WK, lt.loop), `l${it.n}.mp4`)}" autoplay loop muted playsinline></video><figcaption>הלולאה המקומית (תפר ${lt.r})</figcaption></figure>
${c.kit.choice('L' + it.n, { yes: 'להכניס את הלולאה המקומית', no: 'לא את הלולאה המקומית', noFirst: true })}</div>`; }
    if (lt && !lt.loop && lt.closed === false && lt.why && (lt.tries || []).length && (NCl || (notes.real_fail || {})[it.n])) { rerun.push(it.n); init['re' + it.n] = { no: true };
      extra += `<div class="loc"><h4>תיקון מקומי - נכשל</h4><ul class="pr">${lt.tries.map((t) => `<li>${bidi(esc, t)}</li>`).join('')}</ul><p><b>${bidi(esc, lt.why)}</b></p>
${c.kit.choice('re' + it.n, { yes: `להפיק מחדש (כ-${it.est || 8} קרדיטים)`, no: 'לא להפיק מחדש', cost: it.est || 8, noFirst: true })}</div>`; }
    const sentLine = (it.reps_sent || 1) > 1 ? `<p class="n">נשלחו ${it.reps_sent} חזרות שלה ברצף, ${(it.span || 0).toFixed(1)} שניות שלה ב-${it.sent_s} שניות (מהירות אחידה, פי ${((it.span || it.sent_s) / it.sent_s).toFixed(2)}). ההדגמה היא החזרה שנסגרה הכי טוב מתוך התוצאה, בלי פריימי ביניים.</p>` : '';
    (NCl ? ncCards : cards).push(`<section id="s${it.n}"><h3>${it.n}. <span dir="ltr">${esc(it.label)}</span></h3>
<p class="rec ${NCl || block ? 'no' : 'yes'}">${NCl ? 'לולאה לא נסגרה - לא מועמד להכנסה.' : block ? 'אני ממליץ לא להכניס כמו שזה.' : 'אני ממליץ להכניס.'}</p>
${sentLine}
${P.length ? `<ul class="pr">${P.map((x) => `<li>${x.mine ? 'בדקתי בעין: ' : ''}${bidi(esc, x.text)}</li>`).join('')}</ul>` : '<p class="n">לא מצאתי בעיה.</p>'}
${txt ? `<p class="n">כיתוב: ${esc(txt)}</p>` : ''}
<div class="pair"><figure><video src="${her}" autoplay loop muted playsinline></video><figcaption>הקטע שלה</figcaption></figure>
<figure><video src="${loop}" autoplay loop muted playsinline></video><figcaption>ההדגמה (בלולאה, כמו באפליקציה)</figcaption></figure></div>
<p class="n">בכל שלב - היא למעלה, ההדגמה למטה:</p><img class="ends" src="${put(path.join(p.dir, 'phases.jpg'), `ph${it.n}.jpg`)}">
${eqs.length ? `<p class="n">בדיקת הציוד:</p><ul class="eq">${eqs.join('')}</ul>` : ''}
${NCl ? '' : c.kit.choice(String(it.n), { yes: lt && lt.loop ? 'להכניס את הסבב השני' : 'להכניס ל-dev', fix: 'התנועה מאושרת, לתקן את הלולאה בלי קרדיטים', no: lt && lt.loop ? 'לא את הסבב השני' : 'לא להכניס', noFirst: block })}${extra}</section>`);
  }
  return { cards, recNo, recYes, ncCards, notClosed: nc, candidates: [...recYes, ...recNo], local, rerun };
}

export function productsHtml(c) {
  const { ID, prod, esc, reviewKit, at, dl, CSS, notes } = c;
  // the kit writes init into its script when it is made, so it is made AFTER the cards set their marks (16 Dec: made first, the
  //   page opened with the stage's marks - the 'produce again' buttons on yes); choice() needs no init, a first kit serves it
  const B = buildProducts({ ...c, kit: reviewKit('products-' + ID, ID, { words: true }) });
  const kit = reviewKit('products-' + ID, ID, { post: `/review/d/${ID}/products`, init: c.init, version: at, words: true,
    sum: 'ייכנסו ל-dev <b id="rk-y">0</b> הדגמות · יופקו מחדש בכ-<b id="rk-cr">0</b> קרדיטים', costApart: true, lineWords: ['כן', 'לא'],
    saved: 'נשמר. Claude Code יקרא את ההחלטות ויכניס ל-dev את מה שסימנת. "להפיק מחדש" - רק אחרי דיווח על הקרדיטים.' });

  const credits = prod.items.reduce((s, i) => s + (i.est || 0), 0);
  const label = (n) => { const it = prod.items.find((i) => i.n === n); return `<a href="#s${n}">${n}</a> <span dir="ltr">${esc(it.label)}</span>`; };
  const deferred = (prod.deferred || []).map((d) => `<li>${d.n}: ${esc(/pilot of ([\w-]+) \(moves ([\d, ]+)\)/.test(d.why) ? `מחכה לפיילוט (${d.why.match(/moves ([\d, ]+)/)[1]}) - יופק רק אם תכניס אותו` : d.why)}</li>`).join('');
  const css2 = `.rec{font-weight:700;margin:.3em 0}.rec.no{color:#f99}.rec.yes{color:#8d8}.pr li{margin:.25em 0}
.pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pair figure{margin:0}.pair video{width:100%;border-radius:10px;background:#000}
.pair figcaption{font-size:13px;color:#bbb;text-align:center}.eq b.ok{color:#8d8}.eq b.bad{color:#f99}img.ends{width:100%}
.loc{margin-top:14px;padding:10px;border:1px solid #555;border-radius:12px}.loc h4{margin:.2em 0}.loc figure.one{margin:6px auto;max-width:60%}.loc video{width:100%;border-radius:10px;background:#000}`;
  return { kit, ...B, html: `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(dl.title)} - הדגמות</title><style>${CSS}${kit.css}${css2}</style>
<h1>הדגמות: <span dir="ltr">${esc(dl.title)}</span></h1>
<div class="top"><p><b>${esc(TOP)}</b></p></div>
<p>הופקו ${prod.items.length} הדגמות, כ-${credits} קרדיטים.</p>
<p><b>אני ממליץ להכניס (${B.recYes.length}):</b> ${B.recYes.map(label).join(' · ') || 'אף אחת'}</p>
<p><b>אני ממליץ לא להכניס כמו שזה (${B.recNo.length}):</b> ${B.recNo.map(label).join(' · ') || 'אף אחת'} - הסיבה כתובה בכל כרטיס.</p>
${B.local.length ? `<p><b>לולאה מקומית לבחירה (${B.local.length}):</b> ${B.local.map(label).join(' · ')} - בכרטיס, ליד התוצאה של הסבב השני. לסמן לכל היותר אחת מהשתיים.</p>` : ''}
${B.rerun.length ? `<p><b>התיקון המקומי נכשל (${B.rerun.length}):</b> ${B.rerun.map(label).join(' · ')} - הסיבה והמדידה בכרטיס, ושם הכפתור 'להפיק מחדש'. הוא מסומן "לא" עד שתלחץ.</p>` : ''}
${B.notClosed.length ? `<p><b>לולאה לא נסגרה (${B.notClosed.length}) - לא מועמדים להכנסה:</b> ${B.notClosed.map(label).join(' · ')}. הם בסוף הדף.</p>` : ''}
${deferred ? `<p><b>לא הופקו עדיין:</b></p><ul>${deferred}</ul>` : ''}
${B.cards.join('\n')}${B.ncCards.length ? `<h2>לולאה לא נסגרה</h2>${B.ncCards.join('\n')}` : ''}${kit.bar}${kit.js}` };
}
