// node tools/patches/dups-tags.mjs [--reverse] - two standing rules of the workout tool (Asaf, 16 Dec), wired from
//   tools/sheets/workout-dups.mjs:
//   DUPLICATES before the gate page and before every production, against main as it is now, the branch's runs not shipped, and the
//     list itself. An existing exercise: its box is 'produce anyway', off by default; the page opens with 'X exercises already
//     exist'. notes.produce_all no longer produces an existing exercise - only his click does. A 'dup' (the same exercise on a
//     second link) is never produced: it plays what the first one gets.
//   TAGS: pattern, primary and secondary muscles, equipment - proposed on the gate page, required by workout-ship.mjs.
import fs from 'node:fs';
const REV = process.argv.includes('--reverse');
const P = {
  'tools/sheets/workout.mjs': [
    ["import { reviewKit } from './review-kit.mjs';",
     "import { reviewKit } from './review-kit.mjs';\nimport { dupCheck, proposeTags, PATTERNS } from './workout-dups.mjs'; import crypto from 'node:crypto';"],
    // the demo's motion cached by its CONTENT, not its id: on 16 Dec five demos were replaced at 11:10 and the cache of 10:49 kept
    //   answering for the old files
    ["  const demoM = async (id) => { const f = path.join(DM, id + '.json');\n    if (!fs.existsSync(f)) fs.writeFileSync(f, (await pyAsync([path.join(S, 'workout-motion.py'), path.join(R, 'assets', 'exdemo', id + '.mp4')])).trim().split('\\n').pop());",
     "  const demoM = async (id) => { const mp = path.join(R, 'assets', 'exdemo', id + '.mp4'), f = path.join(DM, id + '-' + crypto.createHash('md5').update(fs.readFileSync(mp)).digest('hex').slice(0, 10) + '.json');\n    if (!fs.existsSync(f)) fs.writeFileSync(f, (await pyAsync([path.join(S, 'workout-motion.py'), mp])).trim().split('\\n').pop());"],
    // the gate: the duplicate check first, its answer folded into the items the page and the decide stage read
    ["  const pageDir = path.join(WK, 'gate'); fs.mkdirSync(pageDir, { recursive: true });\n  const files = [], put",
     "  const pageDir = path.join(WK, 'gate'); fs.mkdirSync(pageDir, { recursive: true });\n" +
     "  for (const it of match.items) if ((notes.kinds || {})[it.n]) it.kinds = notes.kinds[it.n];   // a kind the words missed (L-opex-puregym 18: 'Battlerope', one word)\n" +
     "  const DUP = await dupCheck({ R, OUT, T, S, pyAsync, log, cacheDir: DM, items: match.items.filter((i) => i.status !== 'exists'),\n" +
     "    herMotion: (n) => { const f = path.join(WK, `motion-${n}.json`); return fs.existsSync(f) ? f : null; } });\n" +
     "  for (const it of match.items) { const h = DUP.items[it.n]; if (h) Object.assign(it, { status: h.status, ref: h.ref, dup: h }); }\n" +
     "  const TAGS = Object.fromEntries(match.items.filter((i) => i.status !== 'dup').map((i) => [i.n, proposeTags(i, DUP.L, notes)]));\n" +
     "  const nExist = match.items.filter((i) => i.status === 'exists').length, nDup = match.items.filter((i) => i.status === 'dup').length;\n" +
     "  const files = [], put"],
    // an existing exercise starts at 'do not produce'; a dup has no box
    ["  for (const it of match.items) { const w = reasons(it); verdict[it.n] = { pre: !w.length, why: w }; if (w.length) init[it.n] = { no: true, note: w[0].slice(0, 80) }; }",
     "  for (const it of match.items) { const w = reasons(it); verdict[it.n] = { pre: !w.length && it.status !== 'exists' && it.status !== 'dup', why: w };\n" +
     "    if (it.status === 'exists') init[it.n] = { no: true, note: 'קיים - לא להפיק' }; else if (it.status !== 'dup' && w.length) init[it.n] = { no: true, note: w[0].slice(0, 80) }; }"],
    ["  const nNew = match.items.filter((i) => i.status !== 'exists').length, cost = clips.items.reduce((s, c) => s + c.est, 0);",
     "  const nNew = match.items.filter((i) => i.status !== 'exists' && i.status !== 'dup').length, cost = clips.items.filter((c) => { const i = match.items.find((x) => x.n === c.n); return i && i.status !== 'exists' && i.status !== 'dup'; }).reduce((s, c) => s + c.est, 0);"],
    ["  const ex = match.items.filter((i) => !verdict[i.n].pre);",
     "  const ex = match.items.filter((i) => !verdict[i.n].pre && i.status !== 'exists' && i.status !== 'dup');"],
    // each move: its tags, and the dup / exists sections
    ["      (verdict[it.n].why.length ? `<p class=\"why\">${verdict[it.n].why.map(esc).join('<br>')}</p>` : '');",
     "      (verdict[it.n].why.length ? `<p class=\"why\">${verdict[it.n].why.map(esc).join('<br>')}</p>` : '') +\n" +
     "      (TAGS[it.n] ? `<p class=\"n\">תיוג: <b>${esc(PATTERNS[TAGS[it.n].tags.pt] || '?')}</b> · עיקריים: ${esc((TAGS[it.n].tags.m || []).join(', ') || '?')} · משניים: ${esc((TAGS[it.n].tags.m2 || []).join(', ') || '?')} · ציוד: ${esc((TAGS[it.n].tags.q || []).join(', ') || '?')}${TAGS[it.n].missing.length ? ` <span class=\"why\">- חסר: ${esc(TAGS[it.n].missing.join(', '))} (בלי זה לא נכנס)</span>` : ''}</p>` : '');\n" +
     "    if (it.status === 'dup') { body += `<section>${head}<p>🔁 כפול של ${it.ref} (<span dir=\"ltr\">${esc(it.dup.en)}</span>): אותה תנועה ואותו ציוד - הפקה אחת, של ${it.ref}. לא מופק.</p></section>`; continue; }\n" +
     "    if (it.status === 'exists' && it.dup && it.dup.where === 'branch-run') { body += `<section>${head}${why}<p>✅ קיים בענף, עוד לא נכנס: ${esc(it.ref)} (<span dir=\"ltr\">${esc(it.dup.en)}</span>). לא מופק.</p>${c ? kit.box(String(it.n), 'להפיק בכל זאת') : ''}</section>`; continue; }"],
    ["${it.status === 'exists' ? '✅ קיים' : '⚠️ דומה'}: ${it.ref} - ${esc((it.cands.find((x) => x.id === it.ref) || {}).en || '')}</p>",
     "${it.status === 'exists' ? '✅ קיים' : '⚠️ דומה'}: ${it.ref} - <span dir=\"ltr\">${esc((it.dup && it.dup.en) || (it.cands.find((x) => x.id === it.ref) || {}).en || '')}</span>${it.dup && it.dup.motion ? ` <span class=\"n\">(תנועה: ${esc(it.dup.motion === 'same' ? 'זהה' : it.dup.motion === 'close' ? 'קרובה' : it.dup.motion === 'not read' ? 'לא נקראה' : 'לא נקראה זהה - לפי השם והציוד; לבדוק בעין')})</span>` : ''}</p>"],
    ["      const demo = path.join(R, 'assets', 'exdemo', it.ref + '.mp4');",
     "      let demo = path.join(R, 'assets', 'exdemo', it.ref + '.mp4'); if (!fs.existsSync(demo) && it.dup && it.dup.where !== 'branch-run') try { demo = DUP.L.demoFile(it.ref, DM); } catch (e) {}"],
    ["${kit.box(String(it.n), it.status === 'exists' ? 'להשתמש בהדגמה הקיימת' : 'אישור = ההדגמה הקיימת; פסילה = להפיק חדש')}</section>`;\n      if (it.status === 'exists' && !ALL) continue;",
     "${it.status === 'exists' ? (c ? kit.box(String(it.n), 'להפיק בכל זאת (קיים כ-' + it.ref + ')') : '<p class=\"n\">לא מופק. אין לו קטע חתוך; להפקה בכל זאת - לומר לי, ואחתוך.</p>') : kit.box(String(it.n), 'אישור = ההדגמה הקיימת; פסילה = להפיק חדש')}</section>`;\n      if (it.status === 'exists') continue;"],
    // the top of the page: the alert first
    ["${LIST ? `${(dl.failed || []).length ?",
     "${nExist ? `<div class=\"ex\" style=\"font-size:17px\"><b>⚠️ ${nExist} תרגילים כבר קיימים</b> (בדיקה מול main ${DUP.main.slice(0, 7)}${DUP.pending_runs.length ? ' ומול ' + DUP.pending_runs.join(', ') + ' בענף' : ''}, לפי תנועה וציוד). ברירת המחדל: לא להפיק. מופק רק מה שתסמן 'להפיק בכל זאת'.<ul>${match.items.filter((i) => i.status === 'exists').map((i) => `<li><a href=\"#s${i.n}\">${i.n}. <span dir=\"ltr\">${esc(i.label)}</span></a> = ${esc(i.ref)}</li>`).join('')}</ul></div>` : ''}${nDup ? `<p><b>🔁 ${nDup} כפולים בתוך הרשימה</b> (שני קישורים של אותו תרגיל = הפקה אחת): ${match.items.filter((i) => i.status === 'dup').map((i) => `${i.n}=${i.ref}`).join(', ')}</p>` : ''}${DUP.unread.length ? `<p class=\"n\">נבדקו לכפילות לפי השם והציוד בלבד (אין קריאת תנועה): ${DUP.unread.join(', ')}</p>` : ''}${LIST && !(dl.failed || []).length ? `<p>✅ כל ${structure.moves.length} הקישורים ירדו.</p>` : ''}${LIST ? `${(dl.failed || []).length ?"],
    ["${match.items.filter((i) => i.status === 'new').length} חדשים ·",
     "${match.items.filter((i) => i.status === 'new').length} חדשים · ${nDup} כפולים ·"],
    ["  return { page, url, verdict, cost, pilot, pilot_cost: pilotCost, exceptions: ex.map((i) => i.n), at };",
     "  return { page, url, verdict, cost, pilot, pilot_cost: pilotCost, exceptions: ex.map((i) => i.n), at, dups: { main: DUP.main, items: DUP.items }, tags: Object.fromEntries(Object.entries(TAGS).map(([n, t]) => [n, t.tags])) };"],
    ["await import('./workout-after.mjs').then((m) => m.after({ ALL, ID, OUT, WK, R, S, PY,",
     "for (const it of match.items) if ((notes.kinds || {})[it.n]) it.kinds = notes.kinds[it.n];\n" +
     "if (gate.dups) for (const it of match.items) { const h = gate.dups.items[it.n]; if (h) Object.assign(it, { status: h.status, ref: h.ref, dup: h }); }   // the statuses the page showed\n" +
     "await import('./workout-after.mjs').then((m) => m.after({ ALL, ID, OUT, WK, R, S, PY, T, DM,"],
  ],
  'tools/sheets/workout-after.mjs': [
    ["import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';",
     "import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';\nimport { dupCheck } from './workout-dups.mjs';"],
    // decide: an existing exercise is produced only on his 'produce anyway'; a dup never
    ["    const produce = [], useExisting = {};\n    for (const it of match.items) {\n      const ok = d.approved.includes(String(it.n));\n      if (c.ALL) { if (ok) produce.push(it.n); continue; }   // notes.produce_all: approved = produced, an existing demo or not\n      if (it.status === 'exists') { if (ok) useExisting[it.n] = it.ref; else produce.push(it.n); }",
     "    const produce = [], useExisting = {}, sameAs = {};\n    for (const it of match.items) {\n      const ok = d.approved.includes(String(it.n));\n      if (it.status === 'dup') { sameAs[it.n] = it.ref; continue; }   // a second link of the same exercise: one production, the first's\n      if (it.status === 'exists') { if (ok) produce.push(it.n); else useExisting[it.n] = it.ref; continue; }   // 'produce anyway' only on his click\n      if (c.ALL) { if (ok) produce.push(it.n); continue; }   // notes.produce_all: approved = produced"],
    ["    return { ...d, produce, use_existing: useExisting };",
     "    return { ...d, produce, use_existing: useExisting, same_as: sameAs };"],
    // before every production: the check again, against main as it is NOW
    ["  const prod = await stage('prod', async () => {\n    const miss = [];",
     "  const prod = await stage('prod', async () => {\n    const miss = [];\n" +
     "    const D = await dupCheck({ R, OUT, T: c.T, S, pyAsync, log, cacheDir: c.DM, items: match.items.filter((i) => dec.produce.includes(i.n) && i.status !== 'exists'),\n" +
     "      herMotion: (n) => { const f = path.join(WK, `motion-${n}.json`); return fs.existsSync(f) ? f : null; } });\n" +
     "    for (const [n, h] of Object.entries(D.items)) miss.push(`${n}: ${h.status === 'dup' ? 'the same exercise as ' + h.ref + ' in this list' : 'exists now as ' + h.ref + ' (' + h.where + ')'} - since the gate page; republish it (--from=gate) and let him decide`);"],
  ],
  'tools/sheets/workout-ship.mjs': [
    // tags: every new row carries them, or nothing goes in
    ["const approved = new Set(ship.decided.approved.map(Number)), newIds = new Set(ROWS.map((r) => r[0]));",
     "const approved = new Set(ship.decided.approved.map(Number)), newIds = new Set(ROWS.map((r) => r[0]));\n" +
     "// the tags (Asaf, 16 Dec): pattern, primary and secondary muscles, equipment - for every new exercise, or the tool refuses\n" +
     "{ const { checkTags } = await import('./workout-dups.mjs');\n" +
     "  for (const r of ROWS) { const t = (lib.tags || {})[r[0]], miss = checkTags(t, EX.muscles); if (miss.length) throw new Error(r[0] + ' (' + r[4] + '): no tags - ' + miss.join(', ') + ' (library.json tags.' + r[0] + ' = {pt, m, m2, q})');\n" +
     "    if (String(t.m) !== String(r[2]) || String(t.q) !== String(r[3])) throw new Error(r[0] + ': tags.m / tags.q differ from the row\\'s muscles / kit'); } }"],
    ["const map = { ...Object.fromEntries(Object.entries(dec.use_existing || {}).map(([n, id]) => [n, id])), ...lib.map };",
     "const map = { ...Object.fromEntries(Object.entries(dec.use_existing || {}).map(([n, id]) => [n, id])), ...lib.map };\nfor (const [n, first] of Object.entries(dec.same_as || {})) if (!map[n] && map[first]) map[n] = map[first];   // a dup plays what its first got"],
  ],
};
for (const [F, list] of Object.entries(P)) {
  let s = fs.readFileSync(F, 'utf8');
  for (const [a0, b0] of REV ? [...list].reverse() : list) { const [a, b] = REV ? [b0, a0] : [a0, b0]; const n = s.split(a).length - 1;
    if (n !== 1) throw new Error(`${F}: ${n} matches for: ${a.slice(0, 90)}`); s = s.replace(a, b); }
  fs.writeFileSync(F, s);
}
console.log(REV ? 'reversed' : 'applied');
