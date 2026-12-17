// node tools/sheets/review-save.mjs <page.html> <video> <page> [--url=<page link>] [--line="<copied line>"] - his decisions on one
//   review page, kept in the repo beside the page as decisions-<name>.json (Asaf, 16 Dec: "the notes I write on the pages must be
//   kept in the repo: after every send, read the decisions and everything I wrote, word for word, from the server, and save them
//   beside the page; for each item the name, the link, the decision and my note; push at once, without the key").
//   Reads GET /review/d/<video>/<page> (REVIEW_BASE, REVIEW_KEY in the environment - the key is never written anywhere), and the
//   page file itself for each item's name (its box label). --line instead of the server: a decision line he pasted in the chat
//   before the page could send (the pages of 16 Dec), parsed the same way the kit writes it. Writes only when something changed;
//   prints CHANGED <file> or SAME <file>. Exit 3 when the server has nothing for the page yet.
import fs from 'node:fs'; import path from 'node:path';
const [file, video, page] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const arg = (k) => { const a = process.argv.find((x) => x.startsWith('--' + k + '=')); return a ? a.slice(k.length + 3) : null; };
if (!file || !video || !page) { console.error('usage: review-save.mjs <page.html> <video> <page> [--url=] [--line=]'); process.exit(2); }
const B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
const html = fs.readFileSync(file, 'utf8');
const name = path.basename(file).replace(/\.html$/, '') === 'index' ? path.basename(path.dirname(path.resolve(file))) : path.basename(file).replace(/\.html$/, '');
const out = path.join(path.dirname(file), `decisions-${name}.json`);
const link = arg('url') || (B ? `${B}/review/p/${video}/${path.basename(file)}` : '');
// the items, in page order: a box page's data-rk="<id>" ... <span class="rk-l">label</span>
const unesc = (s) => s.replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const items = [...html.matchAll(/data-rk="([^"]+)"([^>]*)>[\s\S]*?<span class="rk-l">([\s\S]*?)<\/span>/g)].map((m) => {
  const pre = m[2].match(/data-pre="([^"]*)"/); return { id: unesc(m[1]), name: unesc(m[3]), pre: pre ? unesc(pre[1]) : null }; });
// a swipe page (swipeKit, 17 Dec): one card per item, data-id="<id>" ... <h3><span dir="auto">name</span></h3>
if (!items.length) for (const m of html.matchAll(/class="sw-card" data-i="\d+" data-id="([^"]+)"[\s\S]*?<h3><span dir="auto">([\s\S]*?)<\/span><\/h3>/g)) items.push({ id: unesc(m[1]), name: unesc(m[2]), pre: null });
if (!items.length) { console.error('no review boxes in ' + file); process.exit(2); }
let src, at = null, line = null, D = {};
if (arg('line') != null) {
  // "<video> אושרו: הכול" | "... הכול חוץ מ-a (tags: note), b" | "... אף אחד: a, b" - split on commas outside parentheses
  line = arg('line'); src = 'chat';
  const m = line.match(/אושרו: (?:הכול חוץ מ-|אף אחד: )([\s\S]*)$/);
  if (m) { let depth = 0, cur = '', parts = [];
    for (const ch of m[1]) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ',' && !depth) { parts.push(cur.trim()); cur = ''; } else cur += ch; }
    if (cur.trim()) parts.push(cur.trim());
    for (const p0 of parts) { const p = p0.replace(/\)\.$/, ")"); const mm = p.match(/^(\S+)(?: \(([\s\S]*)\))?$/); if (!mm) continue;
      const w = mm[2] || '', ci = w.indexOf(': '); let tags = [], note = w;
      // the kit writes "tag, tag: note"; a note alone has no known tag in front
      const TAGS = ['רגליים', 'ידיים', 'כיוון', 'ציוד', 'לולאה', 'פנים', 'קצב', 'אחר'];
      if (ci >= 0 && w.slice(0, ci).split(', ').every((t) => TAGS.includes(t))) { tags = w.slice(0, ci).split(', '); note = w.slice(ci + 2); }
      else if (w && w.split(', ').every((t) => TAGS.includes(t))) { tags = w.split(', '); note = ''; }
      D[mm[1]] = { no: true, tags, note }; } }
  for (const it of items) if (!D[it.id]) D[it.id] = { no: false };
} else {
  if (!B || !K) { console.error('REVIEW_BASE / REVIEW_KEY'); process.exit(2); }
  const r = await fetch(`${B}/review/d/${video}/${page}`, { headers: { Authorization: 'Bearer ' + K } });
  if (r.status === 404) { console.log('NONE ' + out); process.exit(3); }
  if (!r.ok) { console.error('server ' + r.status); process.exit(1); }
  const j = await r.json(); src = 'server'; at = j.at || null; D = j.decisions || {}; line = j.line || (D && D.line) || null;
}
const rec = {
  page: name, link, video, key: `${video}/${page}`, source: src, savedAt: at,
  clickedAt: D._by && D._by.at || null, byHisClick: !!(D._by && D._by.click) || src === 'chat',
  line,
  items: items.map((it) => { const s = D[it.id] || {};
    // a box the page started as rejected, with its own words as the note, and never touched: the page's words, not his
    const untouched = it.pre != null && s.no && (s.note || '') === it.pre && !(s.tags || []).length;
    return { id: it.id, name: it.name, link: link ? link + '#rkb-' + it.id : '',
      decision: untouched ? 'לא נגע (הדף התחיל: ' + it.pre + ')' : s.pending ? 'לא נבחר' : s.alt && !s.no ? 'מאושר - החדשה' : s.fix ? 'התנועה מאושרת, לתקן את הלולאה בלי קרדיטים' : s.no ? 'נפסל' : 'מאושר', tags: s.tags || [], note: it.pre != null && (s.note || '') === it.pre ? '' : s.note || '' }; }),
};
// KEEP WHAT OTHERS ADDED (16 Dec): a session may write its own fields into the file (his words from the chat, what a "no" means on
//   that page); a later save keeps every field it does not itself write - top level and per item - and only refreshes its own.
let prev = null; try { prev = JSON.parse(fs.readFileSync(out, 'utf8')); } catch (e) {}
if (prev && typeof prev === 'object') {
  for (const k of Object.keys(prev)) if (!(k in rec)) rec[k] = prev[k];
  const pi = Object.fromEntries((prev.items || []).map((x) => [x.id, x]));
  rec.items = rec.items.map((x) => { const o = pi[x.id]; if (!o) return x; const m = { ...x }; for (const k of Object.keys(o)) if (!(k in m)) m[k] = o[k]; return m; });
}
const txt = JSON.stringify(rec, null, 1) + '\n';
if (K && txt.includes(K)) throw new Error('the key would be written - refusing');
const old = fs.existsSync(out) ? fs.readFileSync(out, 'utf8') : '';
if (old.replace(/\r\n/g, '\n') === txt) { console.log('SAME ' + out); process.exit(0); }
fs.writeFileSync(out, txt); console.log('CHANGED ' + out);
