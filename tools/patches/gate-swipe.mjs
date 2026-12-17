// node tools/patches/gate-swipe.mjs [--undo] - Asaf, 17 Dec: the gate page in the swipe mode (review-kit swipeKit) when notes.swipe is
//   set - one card per move: the clip as it will be sent, looping; the name and YouTube; the kit and the expected price; one line of
//   what was checked (the caption scan, the first issue); for an existing / similar / library exercise, one line saying so and our demo
//   beside her clip. A swipe never produces. The same decisions path (/review/d/<id>/gate) and the same stored shape, so review-notes and
//   pool-add read it unchanged. Also: the Hebrew names of the kit kinds added for L-100 (mini-band said as such, not 'גומייה קטנה').
//   Reverses byte for byte.
import fs from 'fs';
const F = 'tools/sheets/gate-page.mjs', UNDO = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8'); const EOL = s.includes('\r\n') ? '\r\n' : '\n';
const BLOCK = [
  "  // THE SWIPE MODE (Asaf, 17 Dec): one card per move, decided by a swipe; nothing on it produces",
  "  if (NOTES.swipe) {",
  "    const vid = (f, nm) => `<video data-src=\"${put(f, nm)}\" loop muted playsinline autoplay></video>`;",
  "    const swCards = match.items.filter((it) => it.status !== 'dup').map((it) => {",
  "      const m = structure.moves.find((x) => x.n === it.n), cl = clips.items.find((x) => x.n === it.n), v = verdict[it.n], cn = (NOTES.cleaned || {})[it.n];",
  "      const sc = cl && cl.scan, cap = cn ? 'כיתוב: ' + cn.t : sc ? (sc.pass ? 'נבדק: אין כיתוב בקטע שיישלח' : 'נמצא כיתוב בקטע: ' + sc.boxes.map((b) => '\"' + b.text + '\"').join(', ')) : 'בלי קטע חתוך';",
  "      const demo = (it.status === 'exists' || it.status === 'similar') && !(it.dup && it.dup.where === 'branch-run') ? ourDemo(it.ref) : null;",
  "      const her = vid(cl ? cl.small : herClip(it), (cl ? 'c' : 'her-') + it.n + '.mp4');",
  "      const what = it.status === 'exists' ? `יש כבר הדגמה: ${it.ref}` : it.status === 'similar' ? `דומה להדגמה ${it.ref}, לא אותו תרגיל בדיוק` : it.status === 'target' ? `קיים בספרייה בלי הדגמה (${it.ref}): ההדגמה תיכנס אליו` : '';",
  "      const show = (NOTES.show || {})[it.n];",
  "      return { id: String(it.n), name: `${it.n}. ${it.label}`, link: LIST ? m.src : '', kit: it.kinds.map((k) => EQ_HE[k] || k).join(', '), cost: cl ? cost(it.n) : 0,",
  "        checked: [cap, v.why[0]].filter(Boolean).join(' · '), media: demo ? `<div class=\"sw-row\">${her}${vid(demo, it.ref + '.mp4')}</div>` : her,",
  "        extra: (what ? `<p><b>${esc(what)}</b></p>` : '') + (show ? `<p>${esc(show)}</p>` : '') + tagLine(it.n) };",
  "    });",
  "    const sk = swipeKit('gate-' + ID, ID, { post: `/review/d/${ID}/gate`, cards: swCards, title: dl.title, version: at });",
  "    const swHtml = `<!doctype html><html dir=\"rtl\" lang=\"he\"><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1,viewport-fit=cover\"><title>${esc(dl.title)} - החלקה</title><style>${sk.css}</style><body>${sk.html}${sk.js}</body></html>`;",
  "    return { html: swHtml, verdict, init, notNow: [], canProduce: [], swipe: swCards.length };",
  "  }",
  ""].join(EOL);
const E = [
  ["import fs from 'node:fs'; import path from 'node:path';", "import fs from 'node:fs'; import path from 'node:path'; import { swipeKit } from './review-kit.mjs';"],
  ["'band-mini': 'גומייה קטנה',", "'band-mini': 'מיני-בנד', 'pullup-bar': 'מוט מתח', box: 'קופסה / מדרגה', 'dip-bars': 'מקבילים', 'roman-chair': 'ספסל להרמת גב',"],
  ["  const html = `<!doctype html>", BLOCK + "  const html = `<!doctype html>"],
];
for (const [a, b] of E) { const [f, t] = UNDO ? [b, a] : [a, b]; if (s.split(f).length !== 2) { console.error('anchor', f.slice(0, 60)); process.exit(1); } s = s.replace(f, () => t); }
fs.writeFileSync(F, s); console.log(UNDO ? 'undone' : 'applied');
