// node tools/patches/player-nodemo.mjs [--undo] - an exercise with no demo kept the one before it on screen (Asaf, 16 Dec:
//   w-VCcar3MA07w, the lunge x476 showed the swing). stVidSet only removed the src attribute, and a media element keeps
//   playing what it has until it is told to load again - so it now loads (which empties it), and the frame says so in words:
//   'אין עדיין הדגמה לתרגיל הזה', quiet, on the demo's own dark ground. Both players that show a demo use it - the follow
//   player and the stretch routine. The "up next" window already stays shut when the next one has no demo. One new key
//   (tools/lang-player-nodemo.mjs). EOL-aware: dev/index.html is CRLF in this checkout.
import fs from 'fs';
const F = 'dev/index.html', undo = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8');
const NL = s.includes('\r\n') ? '\r\n' : '\n', n = (x) => x.replace(/\n/g, NL);
const EDITS = [
  [`  v.setAttribute('data-s',src);\n  /* muted as a property too`,
   `  v.setAttribute('data-s',src);\n  /* no demo: say so, rather than leave the last one playing (16 Dec) */\n  if(v.parentNode&&v.parentNode.classList)v.parentNode.classList.toggle('nod',!src);\n  /* muted as a property too`],
  [`  else v.removeAttribute('src');\n}\nfunction stListHTML(`, `  else{v.removeAttribute('src');v.load();}\n}\nfunction stListHTML(`],
  [`<video id="wt-vid" muted loop playsinline autoplay aria-hidden="true"></video>'+(gt?`,
   `<video id="wt-vid" muted loop playsinline autoplay aria-hidden="true"></video><div class="wtr-nod">'+_t('אין עדיין הדגמה לתרגיל הזה')+'</div>'+(gt?`],
  [`.wtr-demo video{width:100%;height:100%;object-fit:cover;display:block}\n`,
   `.wtr-demo video{width:100%;height:100%;object-fit:cover;display:block}\n` +
   `/* an exercise with no demo yet: the frame says so, on its own dark ground, instead of keeping the last one */\n` +
   `.wtr-demo.nod{position:relative}.wtr-demo.nod #wt-vid{visibility:hidden}\n` +
   `.wtr-nod{display:none;position:absolute;inset:0;align-items:center;justify-content:center;padding:18px;text-align:center;\n` +
   `  font-size:16px;font-weight:700;line-height:1.35;color:#d9c7a3}\n.wtr-demo.nod .wtr-nod{display:flex}\n`],
];
for (const [a0, b0] of EDITS) {
  const [a, b] = undo ? [n(b0), n(a0)] : [n(a0), n(b0)];
  const c = s.split(a).length - 1;
  if (c !== 1) { console.error('anchor count ' + c + ': ' + a.slice(0, 90)); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(F, s);
console.log(undo ? 'undone' : 'applied', EDITS.length, 'edits');
