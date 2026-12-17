// usage: REVIEW_BASE=.. REVIEW_KEY=.. node tools/sheets/results-swipe.mjs <run> <page> <n,n,..> --top=<one sentence> [--names=<json [[his_n,en,he]]>] [--checks=<json {n: {checked, extra}}>]
//   A RESULTS page in cards (Asaf, 17 Dec): right 'להכניס ל-dev', left 'לא', up 'לתקן בלי קרדיטים' (swipeKit with fix and yes).
//   Each card: our loop beside her clip, his Hebrew name, the frame checks in one line. --top is the sentence at the top (the pilot
//   verdict). Every swipe is saved to /review/d/<run>/<page> at once; nothing here or on the page spends a credit.
//   Refuses a loop file under 20 KB (a black card is a page fault, 17 Dec).
import fs from 'node:fs';
import path from 'node:path';
import { swipeKit } from './review-kit.mjs';
const [RUN, PAGE, NS] = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const opt = Object.fromEntries(process.argv.slice(2).filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=') || true]; }));
if (!RUN || !PAGE || !NS || !opt.top) { console.error(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n')[0]); process.exit(1); }
const OUT = path.join(process.cwd(), 'exercise-sheets', 'workouts', RUN, 'w'), J = (f) => JSON.parse(fs.readFileSync(path.join(OUT, f), 'utf8'));
const notes = J('notes.json'), clips = J('08-clips.json'), match = J('04-match.json'), WK = path.join(process.env.TEMP, 'yt-' + RUN, 'w');
const names = opt.names ? Object.fromEntries(JSON.parse(fs.readFileSync(opt.names, 'utf8')).map(([h, en, he]) => [h, { en, he }])) : {};
const checks = opt.checks ? JSON.parse(fs.readFileSync(opt.checks, 'utf8')) : {};
const EQ_HE = { 'medicine-ball': 'כדור כוח', 'band-mini': 'מיני-בנד', wall: 'קיר', 'band-long': 'גומייה', trx: 'TRX', 'pullup-bar': 'מוט מתח', box: 'קופסה / מדרגה' };
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dir = path.join(process.env.TEMP, 'res-' + RUN + '-' + PAGE); fs.mkdirSync(dir, { recursive: true });
const files = [], put = (f, nm) => { if (!fs.existsSync(f) || fs.statSync(f).size < 20000) throw new Error(nm + ': missing or under 20 KB - a black card'); fs.copyFileSync(f, path.join(dir, nm)); files.push(path.join(dir, nm)); return nm; };
const vid = (nm, cap) => `<figure style="margin:0;flex:1"><video data-src="${nm}" loop muted playsinline autoplay style="width:100%;border-radius:10px;background:#000"></video><figcaption style="font-size:12px;color:#aaa;text-align:center">${esc(cap)}</figcaption></figure>`;
const cards = NS.split(',').map(Number).map((n) => {
  const m = match.items.find((x) => x.n === n), cl = clips.items.find((x) => x.n === n), h = (notes.his_n || {})[n], nm = names[h] || {}, ck = checks[n] || {};
  const ours = put(ck.loop || path.join(WK, 'p' + n, 'loop.mp4'), `r${n}.mp4`), hers = put(cl.small, `h${n}.mp4`), was = ck.was ? put(ck.was, `w${n}.mp4`) : null;   // results-alt-loop.mjs
  return { id: String(n), name: `${nm.he || m.label}${h ? ' (' + h + ')' : ''}`, link: '', kit: ((notes.kinds || {})[n] || m.kinds).map((k) => EQ_HE[k] || k).join(', '),
    media: `<div style="display:flex;gap:6px">${vid(ours, ck.loop ? 'הלולאה החדשה (בלי קרדיטים)' : 'ההדגמה שלנו (הלולאה)')}${was ? vid(was, 'הלולאה שפסלת') : ''}${vid(hers, 'הקטע שלה')}</div>`, checked: ck.checked || '', extra: ck.extra || '' };
});
const at = new Date().toISOString();
const sk = swipeKit(PAGE + '-' + RUN, RUN, { post: `/review/d/${RUN}/${PAGE}`, cards, fix: true, yes: 'להכניס ל-dev', title: opt.top, version: at });
const html = `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(PAGE)} - תוצאות</title><style>${sk.css}</style><body>${sk.html}${sk.js}</body></html>`;
const pf = path.join(dir, PAGE + '.html'); fs.writeFileSync(pf, html); files.push(pf);
fs.writeFileSync(path.join(OUT, PAGE + '.json'), JSON.stringify({ at, page: PAGE, top: opt.top, cards: cards.map(({ media, ...c }) => c) }, null, 1));
const B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
if (!B || !K) { console.log('written, not published: ' + pf); process.exit(0); }
for (const f of files) { const r = await fetch(`${B}/review/p/${RUN}/${path.basename(f)}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + K }, body: fs.readFileSync(f) }); if (!r.ok) throw new Error('upload ' + path.basename(f) + ': ' + r.status); }
console.log(`${B}/review/p/${RUN}/${PAGE}.html - ${cards.length} cards`);
