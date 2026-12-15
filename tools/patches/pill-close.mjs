// node tools/patches/pill-close.mjs [--undo] - the minimized timer had no way out (Asaf, 15 Dec, a screenshot: paused, "המשך" the
//   only button, the bar sitting over the workout list for good). A small round × beside it whenever the clock is not running -
//   so pause, then ×; never while running, where a thumb meant for pause would end the workout. On the clock it ends through
//   gtStop, the same path as "סיום האימון", so what was done is saved; any other timer, through wtDone. Its label is the
//   existing key 'סגור'. EOL-aware: dev/index.html is CRLF in this checkout.
import fs from 'fs';
const F = 'dev/index.html', undo = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8');
const NL = s.includes('\r\n') ? '\r\n' : '\n', n = (x) => x.replace(/\n/g, NL);
const EDITS = [
  [`     (run?_t('עצור'):(_wtPaused?_t('המשך'):_t('התחל')))+'</button>';\n  return h;\n}\n/* WHAT CHANGES, five times a second`,
   `     (run?_t('עצור'):(_wtPaused?_t('המשך'):_t('התחל')))+'</button>';\n` +
   `  /* the way out, when it is not running (15 Dec) - pause, then this */\n` +
   `  if(!run)h+='<button class="wtp-c" aria-label="'+esc(_t('סגור'))+'" onclick="'+(_wtPlan&&_wtPlan.kind==='follow'?'gtStop()':'wtDone()')+'">&times;</button>';\n` +
   `  return h;\n}\n/* WHAT CHANGES, five times a second`],
  [`.fw-rest{position:fixed;`, `.wtp-c{flex:none;width:36px;height:36px;border:none;border-radius:50%;padding:0;font-family:inherit;font-size:22px;line-height:1;font-weight:700;\n  cursor:pointer;background:var(--nu-ground);color:var(--nu-muted);box-shadow:-2px -2px 5px var(--nu-lit),3px 3px 7px var(--nu-shade)}\n.fw-rest{position:fixed;`],
];
for (const [a0, b0] of EDITS) {
  const [a, b] = undo ? [n(b0), n(a0)] : [n(a0), n(b0)];
  const c = s.split(a).length - 1;
  if (c !== 1) { console.error('anchor count ' + c + ': ' + a.slice(0, 90)); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(F, s);
console.log(undo ? 'undone' : 'applied', EDITS.length, 'edits');
