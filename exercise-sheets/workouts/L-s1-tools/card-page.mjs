// usage: REVIEW_BASE=.. REVIEW_KEY=.. node exercise-sheets/workouts/L-s1-tools/card-page.mjs <spec.json>   (from the repo root; no credits)
//   One swipe-card page from a spec: {run, page, title, yes, fix, cards: [{id, name, link, kit, cost, videos: [[file, caption], ..], checked, his, fixed, extra}]}.
//   A card of a trainer's clip carries key: "<run>:<n>" and must have passed the duplicate gate (tools/sheets/dup-check.mjs); the closest demo is put
//   beside its clip. Only a page of finished loops says "results": true in its spec, and is not asked for it.
//   $TEMP in a path is expanded. Refuses a card without a full YouTube link, a Hebrew name, or with a video under 20 KB. Without the env it only
//   writes the page to $TEMP/cards-<run>-<page>/. Records <run>/w/<page>.json.
import fs from 'node:fs'; import path from 'node:path'; import { swipeKit } from '../../../tools/sheets/review-kit.mjs'; import { requireDups } from '../../../tools/sheets/dup-check.mjs';
const S = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), T = process.env.TEMP, esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const dir = path.join(T, `cards-${S.run}-${S.page}`); fs.mkdirSync(dir, { recursive: true }); const files = [], at = new Date().toISOString();
if (!S.results && S.cards.some((c) => !/^[\w-]+:\d+$/.test(c.key || ''))) throw new Error('every card needs key "<run>:<n>" (or "results": true for a page of finished loops)');
const DG = S.results ? {} : requireDups(S.cards.map((c) => c.key));
const cards = S.cards.map((c) => { const near = (DG[c.key] || {}).closest; if (near) c = { ...c, videos: [c.videos[0], [near.video, 'הכי קרוב שכבר יש: ' + near.he], ...c.videos.slice(1)] }; if (!/^https:\/\/(youtu\.be|www\.youtube\.com)\//.test(c.link || '') || !/[א-ת]/.test(c.name)) throw new Error(c.id + ': a Hebrew name and a full YouTube link are required');
  const v = c.videos.map(([f, cap], i) => { f = f.replace('$TEMP', T); if (!fs.existsSync(f) || fs.statSync(f).size < 20000) throw new Error(`${c.id}: ${f} missing or under 20 KB`);
    const nm = `${S.page}-${c.id}-${i}.mp4`; fs.copyFileSync(f, path.join(dir, nm)); files.push(path.join(dir, nm));
    return `<figure style="margin:0;flex:1;min-width:0"><video data-src="${nm}?v=${Date.parse(at)}" loop muted playsinline autoplay${i >= 2 ? ' style="max-height:30vh"' : ''}></video><figcaption style="font-size:13px;color:#bbb;text-align:center">${esc(cap)}</figcaption></figure>`; });
  // two side by side; more go under them
  const rows = []; for (let i = 0; i < v.length; i += 2) rows.push(`<div style="display:flex;gap:6px;margin-bottom:6px">${v.slice(i, i + 2).join('')}</div>`);
  return { ...c, media: rows.join(''), extra: (c.extra ? `<p>${esc(c.extra)}</p>` : '') + `<p dir="ltr" style="font-size:13px"><a href="${esc(c.link)}" target="_blank" rel="noopener">${esc(c.link)}</a></p>` }; });
const sk = swipeKit(S.page + '-' + S.run, S.run, { post: `/review/d/${S.run}/${S.page}`, cards, fix: !!S.fix, yes: S.yes, title: S.title, version: at });
const pf = path.join(dir, S.page + '.html'); fs.writeFileSync(pf, `<!doctype html><html dir="rtl" lang="he"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><title>${esc(S.title)}</title><style>${sk.css}</style><body>${sk.html}${sk.js}</body></html>`); files.push(pf);
const O = path.join('exercise-sheets/workouts', S.run, 'w'); fs.mkdirSync(O, { recursive: true }); fs.writeFileSync(path.join(O, S.page + '.json'), JSON.stringify({ at, ...S }, null, 1));
const B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY; if (!B || !K) { console.log('written, not published: ' + pf); process.exit(0); }
for (const f of files) { const r = await fetch(`${B}/review/p/${S.run}/${path.basename(f)}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + K }, body: fs.readFileSync(f) }); if (!r.ok) throw new Error('upload ' + path.basename(f) + ': ' + r.status); }
console.log(`${B}/review/p/${S.run}/${S.page}.html - ${cards.length} cards, ${files.length} files`);
