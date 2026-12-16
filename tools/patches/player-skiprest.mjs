// node tools/patches/player-skiprest.mjs [--undo] - in a rest, the next button says what it does (Asaf, 16 Dec, phone-check, P-skip:
//   "in a rest, a button that says 'skip the rest', not just next"). The round button that reads 'הבא' in work reads
//   'לדלג על המנוחה' in a rest - its action is unchanged, gtJump(1) already starts the next exercise at once. gtWrite (five times a
//   second) swaps the word only when the phase crosses, and a rebuilt control row starts at 'הבא' and is corrected on the next tick.
//   The small skip button of the rest row (gt-rr) goes, so the rest does not offer the same thing twice; '+10 seconds' stays.
//   The key exists in all eleven languages already. id gt-nx and class rs asserted free before. EOL-aware (CRLF here).
import fs from 'fs';
const F = 'dev/index.html', undo = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8');
const NL = s.includes('\r\n') ? '\r\n' : '\n', n = (x) => x.replace(/\n/g, NL);
const EDITS = [
  [`'<button class="gt-rb gt-sk" onclick="gtJump(1)">`, `'<button class="gt-rb gt-sk" id="gt-nx" onclick="gtJump(1)">`],
  [`  if(el)el.style.display=ph==='rest'?'':'none';\n  gtPipSet(at);`,
   `  if(el)el.style.display=ph==='rest'?'':'none';\n` +
   `  /* in a rest the next button is the way out of it, and says so (16 Dec) */\n` +
   `  el=document.getElementById('gt-nx');\n` +
   `  if(el&&el.classList.contains('rs')!==(ph==='rest')){el.classList.toggle('rs',ph==='rest');el.lastChild.textContent=ph==='rest'?_t('לדלג על המנוחה'):_t('הבא');}\n` +
   `  gtPipSet(at);`],
  [`<div class="gt-rr" id="gt-rr" style="display:none"><button class="wtr-s" onclick="gtSkip()">'+_t('לדלג על המנוחה')+'</button>'+\n           '<button class="wtr-s" onclick="gtMore()">`,
   `<div class="gt-rr" id="gt-rr" style="display:none">'+\n           '<button class="wtr-s" onclick="gtMore()">`],
  [`.gt-rb.big svg{width:30px;height:30px}`,
   `.gt-rb.big svg{width:30px;height:30px}\n.gt-rb.rs{width:96px;height:96px;font-weight:700}\n.gt-rb.rs span{font-size:12px;line-height:1.15;max-width:84px;text-align:center}`],
];
for (const [a0, b0] of EDITS) {
  const [a, b] = undo ? [n(b0), n(a0)] : [n(a0), n(b0)];
  const c = s.split(a).length - 1;
  if (c !== 1) { console.error('anchor count ' + c + ': ' + a.slice(0, 90)); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(F, s);
console.log(undo ? 'undone' : 'applied', EDITS.length, 'edits');
