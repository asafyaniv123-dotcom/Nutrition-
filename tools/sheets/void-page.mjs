// usage: REVIEW_BASE=.. REVIEW_KEY=.. node tools/sheets/void-page.mjs <run> <page> <current: run/page or a full URL> [--why=..] - Asaf, 18 Dec:
//   a page that was voided or replaced gets a big red bar at the top, 'הדף הזה בוטל, לא ללחוץ', a link to the current page, and every
//   button disabled (voidBlock in review-kit.mjs). Reads the page from the review server, puts the bar in (again: an older bar is
//   replaced, never doubled), writes it back, and records it in exercise-sheets/workouts/<run>/w/void-<page>.json. Both sessions.
import fs from 'node:fs';
import path from 'node:path';
import { voidBlock } from './review-kit.mjs';
const args = process.argv.slice(2), opt = Object.fromEntries(args.filter((a) => a.startsWith('--')).map((a) => { const [k, ...v] = a.slice(2).split('='); return [k, v.join('=') || true]; }));
const [RUN, PAGE, CUR] = args.filter((a) => !a.startsWith('--'));
if (!RUN || !PAGE || !CUR) { console.error(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n')[0]); process.exit(1); }
const B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
if (!B || !K) { console.error('no REVIEW_BASE/REVIEW_KEY'); process.exit(1); }
const to = /^https?:/.test(CUR) ? CUR : `${B}/review/p/${CUR.replace(/\.html$/, '')}.html`;
const url = `${B}/review/p/${RUN}/${PAGE.replace(/\.html$/, '')}.html`;
const r = await fetch(url, { headers: { Authorization: 'Bearer ' + K } });
if (!r.ok) { console.error(`GET ${RUN}/${PAGE}: ${r.status}`); process.exit(1); }
let html = await r.text();
const START = '<!--rk-void-->', END = '<!--/rk-void-->';
if (html.includes(START)) html = html.slice(0, html.indexOf(START)) + html.slice(html.indexOf(END) + END.length);   // replaced, never doubled
const block = START + voidBlock({ to, why: opt.why || '' }) + END;
html = /<\/html>\s*$/i.test(html) ? html.replace(/<\/html>\s*$/i, block + '</html>') : html + block;
const w = await fetch(url, { method: 'PUT', headers: { Authorization: 'Bearer ' + K, 'Content-Type': 'text/html; charset=utf-8' }, body: html });
if (!w.ok) { console.error(`PUT ${RUN}/${PAGE}: ${w.status}`); process.exit(1); }
const dir = path.join('exercise-sheets', 'workouts', RUN, 'w'); fs.mkdirSync(dir, { recursive: true });
fs.writeFileSync(path.join(dir, `void-${PAGE.replace(/\.html$/, '')}.json`), JSON.stringify({ at: new Date().toISOString(), page: PAGE, current: to.replace(B, ''), why: opt.why || '' }, null, 1) + '\n');
console.log(`voided ${RUN}/${PAGE} -> ${to.replace(B, '')}`);
