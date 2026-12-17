// usage: REVIEW_BASE=.. REVIEW_KEY=.. node tools/sheets/review-notes.mjs <id> <page> [--from=<saved send.json>] [--as=<file name>] [--list=<list.txt>]
//   His decisions AND his notes on one review page, word for word, into exercise-sheets/workouts/<id>/w/decisions-<page>.json
//   (Asaf, 16 Dec: "the notes I write on the pages reach nobody - the repo holds only approve or reject. A note of mine on a page is
//   an instruction, and is kept in the repo right after 'שלח'"). For every item: the move, its name, its YouTube link, the question,
//   the decision, the note - and who wrote the note: a page fills some boxes with its own text (the verdict's first line, cut to
//   80), and that text is not his. Until 13:41Z on 16 Dec a note box held 80 characters, so a note of exactly 80 that is not the
//   page's own text was cut by the browser: marked cut_at_80, and the report asks him for the rest.
//   --from: a send saved earlier (the server's readable copy is only the LATEST send of a page; an older one comes from where it
//   was read at the time). Never writes the key; refuses if it would.
import fs from 'node:fs'; import path from 'node:path';
const [ID, PAGE] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=')]; }));
if (!ID || !PAGE) throw new Error('usage: review-notes.mjs <id> <page> [--from=file] [--as=name] [--list=file]');
const B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY, W = path.join('exercise-sheets', 'workouts', ID, 'w');
const J = (f) => { const p = path.join(W, f); return fs.existsSync(p) ? JSON.parse(fs.readFileSync(p, 'utf8')) : null; };
let send;
if (opt.from) send = JSON.parse(fs.readFileSync(opt.from, 'utf8'));
else { if (!B || !K) throw new Error('REVIEW_BASE / REVIEW_KEY'); const r = await fetch(`${B}/review/d/${ID}/${PAGE}`, { headers: { Authorization: 'Bearer ' + K } });
  if (!r.ok) throw new Error(PAGE + ': ' + r.status); send = await r.json(); }
// names: the match stage (a list or a video); links: a list's lines in order (comments skipped), else the video itself
const match = J('04-match.json'), name = (n) => ((match && match.items.find((i) => String(i.n) === String(n))) || {}).label || null;
const listF = opt.list || (ID.startsWith('L-') ? path.join('exercise-sheets', 'lists', ID.slice(2) + '.txt') : null);
const ids = listF && fs.existsSync(listF) ? fs.readFileSync(listF, 'utf8').split(/\r?\n/).map((s) => s.trim()).filter((s) => s && !s.startsWith('#')) : null;
const vidIn = (l) => { const m = /(?:youtu\.be\/|[?&]v=|shorts\/)([\w-]{11})/.exec(l || '') || /^([\w-]{11})$/.exec(l || ''); return m ? m[1] : null; };
const link = (n) => ids ? (vidIn(ids[+n - 1]) ? 'https://youtu.be/' + vidIn(ids[+n - 1]) : null) : (/^[\w-]{11}$/.test(ID) ? 'https://youtu.be/' + ID : null);
// the page's own text for a box: gate verdict '• ' + why[0], products verdict why[0], both cut to 80 when they were written
const stage = PAGE === 'gate' ? J('09-gate.json') : PAGE.startsWith('products') ? (J(PAGE === 'products-r1' ? '13-products-r1.json' : '13-products.json')) : null;
//   and the words a products page wrote from notes.json (real_fail), which an older stage file does not carry in its verdict
const NOTES = J('notes.json') || {};
const pageText = (n) => { const v = stage && stage.verdict && stage.verdict[n], o = v && v.why && v.why[0] ? [v.why[0], '• ' + v.why[0]] : [];
  const rf = (NOTES.real_fail || {})[n]; if (rf) o.push(rf, 'כישלון אמיתי: ' + rf); return o; };
// the shapes only a page writes (15 Dec pages, whose stage files were rebuilt since): a measure ('r 13.34', 'angle 42'), the
//   'real failure' heading, a 'similar to x130' line. He writes none of them; a note in that shape is marked the page's, uncertain.
const PAGE_SHAPE = /^(•|כישלון אמיתי:|דומה ל-x\d|בדיקת התנוחה נכשלה)|\br \d+\.\d|\bangle \d/;
const what = (k) => /^re(\d+)$/.test(k) ? [k.slice(2), 'להפיק מחדש'] : /^L(\d+)$/.test(k) ? [k.slice(1), 'להכניס את הלולאה המקומית'] : [k, PAGE === 'gate' ? 'להפיק' : 'להכניס ל-dev'];
const D = send.decisions || {};
const items = Object.entries(D).filter(([k]) => k[0] !== '_').map(([k, v]) => { const [n, q] = what(k), note = (v && v.note) || '';
  const pt = note && pageText(n).some((t) => t.startsWith(note) || note === t.slice(0, 80));
  return { id: k, move: +n || null, name: name(n), link: link(n), question: q, decision: v && v.no ? 'לא' : 'כן', ...(v && v.fix ? { fix: true } : {}), ...(v && Array.isArray(v.tags) && v.tags.length ? { reasons: v.tags } : {}), note,
    note_by: !note ? null : pt ? 'the page (its own text, left as it was)' : PAGE_SHAPE.test(note) ? 'the page, probably (its shape; not found in the stage files)' : 'Asaf',
    ...(note && !pt && !PAGE_SHAPE.test(note) && [...note].length === 80 && send.at < '2026-12-16T13:41' ? { cut_at_80: true } : {}) }; })
  .sort((a, b) => (a.move || 0) - (b.move || 0));
const out = { page: `${ID}/${PAGE}`, link: B ? `${B}/review/p/${ID}/${PAGE.replace(/-r\d+$/, '')}.html` : null, sent_at: send.at,
  clicked: D._by || null, line: send.line || '', items };
const s = JSON.stringify(out, null, 1);
if (K && s.includes(K)) throw new Error('the key would be written - refused');
const f = path.join(W, `decisions-${opt.as || PAGE}.json`); fs.writeFileSync(f, s);
console.log(f, items.length, 'items,', items.filter((i) => i.note_by === 'Asaf').length, 'notes of his', items.some((i) => i.cut_at_80) ? '- CUT AT 80: ' + items.filter((i) => i.cut_at_80).map((i) => i.id).join(', ') : '');
