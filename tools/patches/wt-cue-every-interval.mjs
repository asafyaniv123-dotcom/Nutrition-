// node tools/patches/wt-cue-every-interval.mjs [file] [--reverse] - the clock's sound on EVERY interval, not only on a phase change
//   (Asaf, 18 Dec, 'בטן - 10 דקות בלי הפסקה' on his phone: sound and voice stopped after the first exercise, no half-way call).
//   wtTick noticed a new interval only by phase or round. A named plan with rest 0 and one round (20 x 30 s, back to back)
//   stays 'work' and round 1 for ten minutes, so after the first exercise there was no 'go', and _wtCued was never emptied:
//   no ticks, no half way, no ten seconds. The interval index is now part of the change.
//   And the one context is resumed from ANY state but running: WebKit has 'interrupted' besides 'suspended', and a closed
//   one is replaced. --reverse undoes both, byte for byte.
import fs from 'fs';
const F = process.argv.slice(2).find((a) => !a.startsWith('--')) || 'dev/index.html', REV = process.argv.includes('--reverse');
const P = [
  ["var _wtPlan=null,_wtPhase='',_wtRound=0;", "var _wtPlan=null,_wtPhase='',_wtRound=0,_wtIdx=-2;", 1],
  ["_wtMode='plan';_wtPhase='';_wtRound=0;_wtPaused=0;", "_wtMode='plan';_wtPhase='';_wtRound=0;_wtIdx=-2;_wtPaused=0;", 1],
  ["_wtPlan=null;_wtPhase='';_wtRound=0;", "_wtPlan=null;_wtPhase='';_wtRound=0;_wtIdx=-2;", 1],
  ["    if(at.phase!==_wtPhase||at.round!==_wtRound){\n      _wtPhase=at.phase;_wtRound=at.round;",
   "    /* and the INTERVAL: with rest 0 and one round the phase and the round never change (18 Dec) */\n    if(at.phase!==_wtPhase||at.round!==_wtRound||at.idx!==_wtIdx){\n      _wtPhase=at.phase;_wtRound=at.round;_wtIdx=at.idx;", 1],
  ["    if(_snd.state==='suspended')_snd.resume();",
   "    if(_snd.state==='closed')_snd=new C();\n    /* not only 'suspended': WebKit also has 'interrupted' (18 Dec) */\n    if(_snd.state!=='running'){var r=_snd.resume();if(r&&r.catch)r.catch(function(){});}", 1],
];
let s = fs.readFileSync(F, 'utf8'); const crlf = s.includes('\r\n'); if (crlf) s = s.replace(/\r\n/g, '\n');
for (const [a0, b0, n] of P) { const [a, b] = REV ? [b0, a0] : [a0, b0]; const c = s.split(a).length - 1;
  if (c !== n) { console.error('anchor count ' + c + ' (want ' + n + '): ' + a.slice(0, 70)); process.exit(1); } s = s.split(a).join(b); }
if (crlf) s = s.replace(/\n/g, '\r\n'); fs.writeFileSync(F, s); console.log((REV ? 'reversed ' : 'applied ') + P.length + ' edits to ' + F);
