// node tools/patches/gate-ball.mjs [--reverse] - the gate page (gate-page.mjs + its call in workout.mjs), L-swissball 17 Dec:
//   - 'target' (a library exercise with no demo: the demo goes to it) and 'near' (a similar exercise on other equipment - "a ball
//     exercise is not the same exercise as a bench or floor one") are cards of their own, both produced as new
//   - notes.except[n] = {t, rec}: a reason found by eye, in words, with its recommendation (a caption on the ball, a hold, a combination)
//   - the text line on every card, from the scan of EVERY frame (clips.scan), and notes.cleaned[n] = {t, before, after}: what was
//     cleaned, with the zoomed pictures of where the text was and what is there now
//   - notes.show[n]: how a piece of the room is shown (13: the wall)
//   - notes.pilot_why: the pilot's reason, under its heading
import fs from 'node:fs';
const G = new URL('../sheets/gate-page.mjs', import.meta.url), WM = new URL('../sheets/workout.mjs', import.meta.url);
const EDITS = [
  [G, "  const mv = structure.moves.find((x) => x.n === it.n);\n",
      "  const mv = structure.moves.find((x) => x.n === it.n);\n" +
      "  const ex = ((c.notes || {}).except || {})[it.n];   // a reason found by eye (L-swissball, 17 Dec)\n" +
      "  if (ex) { out.push({ t: ex.t, rec: ex.rec || 'no' }); if (ex.rec === 'none') return out; }\n"],
  [G, "  if (cl && cl.verify.text.length) { const s = [...new Set(cl.verify.text.map((t) => t.text))]",
      "  const txt = cl ? (cl.scan ? cl.scan.boxes : cl.verify.text) : [];   // every frame where it was read (text-scan.py)\n" +
      "  if (cl && txt.length && !(ex && /כיתוב|לוגו|כתוביות/.test(ex.t))) { const s = [...new Set(txt.map((t) => t.text))]"],
  [G, "  const { ID, match, structure, clips, ranges, dl, LIST, esc, put, reviewKit, at, TAGS, PATTERNS, DUP, pilot, PILOT_KINDS, PACE_RANGE, ALT, WK, R, DM, ff, SRC, CSS } = c;\n",
      "  const { ID, match, structure, clips, ranges, dl, LIST, esc, put, reviewKit, at, TAGS, PATTERNS, DUP, pilot, PILOT_KINDS, PACE_RANGE, ALT, WK, R, DM, ff, SRC, CSS } = c, NOTES = c.notes || {}, OUTD = c.OUT || '';\n" +
      "  const textLine = (n, cl) => { if (!cl) return ''; const cn = (NOTES.cleaned || {})[n], sc = cl.scan, img = (f, nm) => f && fs.existsSync(path.join(OUTD, f)) ? `<figure><img src=\"${put(path.join(OUTD, f), nm)}\" style=\"width:100%\"><figcaption>${nm.startsWith('tb') ? 'לפני: איפה היה הכיתוב' : esc(cn.after_label || 'אחרי: מה נשלח')}</figcaption></figure>` : '';\n" +
      "    const now = sc ? (sc.pass ? `נקרא כל פריים בקטע שיישלח (${(sc.hits || []).length === 0 ? 'אין בו אותיות' : ''}).` : `בקטע שיישלח עדיין נמצאו אותיות: ${sc.boxes.map((b) => '\"' + b.text + '\" ' + b.first + '–' + b.last + ' ש׳').join(', ')}.`) : '';\n" +
      "    return `<p class=\"n\">כיתוב: ${cn ? esc(cn.t) + ' ' : ''}${esc(now)}</p>${cn ? `<div class=\"row\">${img(cn.before, 'tb' + n + '.jpg')}${img(cn.after, 'ta' + n + '.jpg')}</div>` : ''}`; };\n"],
  [G, "    } else {\n      card = cl ? `<div class=\"row\"><figure><video src=\"${put(cl.small, `c${it.n}.mp4`)}\"",
      "    } else {\n" +
      "      const tg = it.status === 'target' ? `<p><b>התרגיל הזה כבר קיים בספרייה, בלי הדגמה: ${esc(it.ref)}</b> (<span dir=\"ltr\">${esc((it.dup && it.dup.en) || '')}</span>). אם תסמן להפיק, ההדגמה תיכנס אליו, לא לתרגיל חדש.</p>` : '';\n" +
      "      const nd = it.status === 'near' ? ourDemo(it.ref) : null;\n" +
      "      const nr = it.status === 'near' ? `<p class=\"n\">דומה בספרייה: ${esc(it.ref)} (<span dir=\"ltr\">${esc((it.dup && it.dup.en) || '')}</span>)${nd ? `, <a href=\"${put(nd, it.ref + '.mp4')}\">ההדגמה שלו</a>` : ''}, אבל לא על כדור. לפי הכלל שלך, תרגיל על כדור הוא תרגיל אחר, ולכן הוא מוצג כחדש.${(it.dup.also || []).length ? ` עוד דומים: ${it.dup.also.map((x) => esc(x.ref) + ' <span dir=\"ltr\">' + esc(x.en) + '</span>').join(', ')}.` : ''}</p>` : '';\n" +
      "      card = tg + nr + (cl ? `<div class=\"row\"><figure><video src=\"${put(cl.small, `c${it.n}.mp4`)}\""],
  [G, "        : `${probs || `<div class=\"pr\"><p>• ${esc(REC.none)}</p></div>`}`;\n",
      "        : `${probs || `<div class=\"pr\"><p>• ${esc(REC.none)}</p></div>`}`);\n"],
  [G, "    cards.push(`<section id=\"s${it.n}\">${head}${pilotP}${card}${it.status !== 'dup' ? tagLine(it.n) : ''}</section>`);",
      "    const show = (NOTES.show || {})[it.n] ? `<p class=\"n\">${esc(NOTES.show[it.n])}</p>` : '';\n" +
      "    cards.push(`<section id=\"s${it.n}\">${head}${pilotP}${show}${card}${it.status !== 'dup' ? textLine(it.n, cl) : ''}${it.status !== 'dup' ? tagLine(it.n) : ''}</section>`);"],
  [G, "<li><b>${byS('new').length} חדשים.</b>",
      "${byS('target').length ? `<li><b>${byS('target').length} כבר בספרייה בלי הדגמה</b> - ההדגמה תיכנס אליהם: ${byS('target').map((i) => `<a href=\"#s${i.n}\">${i.n}</a>=${esc(i.ref)}`).join(', ')}.</li>` : ''}\n" +
      "<li><b>${byS('new').length + byS('near').length} חדשים</b>${byS('near').length ? ` (מתוכם ${byS('near').length} דומים לתרגיל שלנו על רצפה או ספסל, שלפי הכלל שלך הוא תרגיל אחר)` : ''}."],
  [G, "<ul>${pil}</ul>` : ''}",
      "${NOTES.pilot_why ? `<p>${esc(NOTES.pilot_why)}</p>` : ''}<ul>${pil}</ul>` : ''}"],
  // notes.pilot names moves; each kind takes only those that use it (L-swissball: the wall's pilot is 13 alone, not 7 and 1 as well)
  [WM, "    if (Array.isArray(notes.pilot)) out[kind] = notes.pilot.map((n) =>",
       "    if (Array.isArray(notes.pilot)) out[kind] = notes.pilot.filter((n) => { const i = match.items.find((x) => x.n === n); return i && PILOT_KINDS(i).includes(kind); }).map((n) =>"],
  [G, "'ball-small': 'כדור קטן', 'pilates-ring': 'טבעת פילאטיס' };", "'ball-small': 'כדור קטן', 'pilates-ring': 'טבעת פילאטיס', wall: 'קיר' };"],
  [WM, "WK, R, DM, ff, SRC, CSS, CAP_MOVE, EQ });", "WK, R, DM, ff, SRC, CSS, CAP_MOVE, EQ, notes, OUT });"],
];
const rev = process.argv.includes('--reverse');
const files = new Map();
for (const [f, a, b] of EDITS) { const k = f.href; let s = files.has(k) ? files.get(k) : fs.readFileSync(f, 'utf8'); const [from, to] = rev ? [b, a] : [a, b];
  if (s.split(from).length !== 2) { console.error('anchor not found once in', f.pathname, ':', from.slice(0, 90)); process.exit(1); }
  files.set(k, s.replace(from, () => to)); }
for (const [k, s] of files) fs.writeFileSync(new URL(k), s);
console.log(rev ? 'reversed' : 'applied', EDITS.length, 'edits');
