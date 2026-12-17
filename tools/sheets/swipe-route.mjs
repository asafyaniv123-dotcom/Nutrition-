// node tools/sheets/swipe-route.mjs <run> <page> - where every 'לא' of a swipe page goes back to (Asaf, 17 Dec), free of credits, by the
//   reasons he ticked: כיתוב -> clean the caption; לולאה לא נסגרת / מהיר מדי -> local repair of the loop; גוף או ציוד חתוך / תנועה לא
//   מלאה / ציוד שגוי -> another range of the same video, else an alternative video; יש כבר הדגמה -> out of the list. A 'no' with only
//   words (or nothing) is read by hand: 'read'. Reads w/decisions-<page>.json (review-notes.mjs), writes w/route-<page>.json: per move
//   the actions in the order they run, his reasons and his note word for word. When an item is ready again it returns to him as a new
//   card on the next page with his note and 'מה תוקן' (swipeKit cards: his, fixed). Nothing here spends; nothing here produces.
import fs from 'node:fs'; import path from 'node:path';
const [RUN, PAGE] = process.argv.slice(2);
if (!RUN || !PAGE) { console.error('usage: swipe-route.mjs <run> <page>'); process.exit(2); }
const W = path.join('exercise-sheets/workouts', RUN, 'w'), dec = JSON.parse(fs.readFileSync(path.join(W, `decisions-${PAGE}.json`), 'utf8'));
const ACT = { 'יש כבר הדגמה': 'drop', 'גוף או ציוד חתוך': 'other-range-or-video', 'תנועה לא מלאה': 'other-range-or-video', 'ציוד שגוי': 'other-range-or-video',
  'כיתוב': 'clean-caption', 'לולאה לא נסגרת': 'local-loop-fix', 'מהיר מדי': 'local-loop-fix' };
const ORDER = ['drop', 'other-range-or-video', 'clean-caption', 'local-loop-fix', 'read'];
const items = (dec.items || []).filter((i) => i.decision === 'לא').map((i) => {
  const reasons = i.reasons || [], acts = [...new Set(reasons.map((r) => ACT[r]).filter(Boolean))];
  if (!acts.length) acts.push('read');
  if (acts.includes('drop')) acts.splice(0, acts.length, 'drop');   // a demo exists: nothing else is done to it
  if (acts.includes('other-range-or-video')) { const k = acts.indexOf('clean-caption'); if (k >= 0) acts.splice(k, 1); }   // a new range is scanned and cleaned anyway
  acts.sort((a, b) => ORDER.indexOf(a) - ORDER.indexOf(b));
  return { id: i.id, move: i.move, name: i.name, link: i.link, fix: !!i.fix, reasons, note: i.note || '', actions: acts, done: null, fixed: null };
});
const out = { page: dec.page, from: `decisions-${PAGE}.json`, sent_at: dec.sent_at, made_at: new Date().toISOString(), items };
fs.writeFileSync(path.join(W, `route-${PAGE}.json`), JSON.stringify(out, null, 1) + '\n');
const by = {}; for (const i of items) for (const a of i.actions) (by[a] = by[a] || []).push(i.id);
console.log(`${items.length} back to the process:`, Object.entries(by).map(([a, v]) => `${a}: ${v.join(', ')}`).join(' · ') || 'none');
