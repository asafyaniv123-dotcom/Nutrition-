/* both-sides (Asaf, 31 Dec, from a real workout): building the bar is gone from the set screen, and whatever is done one side at a time
 * gets both sides: a stretch is held twice, an exercise on the clock changes side half way. Check: tools/test-both-sides.mjs
 * Run: node tools/patches/both-sides.mjs [file] [--reverse]   (after machine-note.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`  return '<button class="fw2-load" onclick="exGearOpen()"><span>'+esc(m)+'</span><b aria-hidden="true">&#8250;</b></button>';
}
`,
   `  return '<button class="fw2-load" onclick="exGearOpen()"><span>'+esc(m)+'</span><b aria-hidden="true">&#8250;</b></button>';
}
/* 31 Dec, Asaf: "it always gets me stuck somehow, this option has to go". The line under the weight, the row in the menu and the
   sheet with the bar are not opened from anywhere now. No sum used them: what is typed is the whole weight, as it always was. */
`],
  [`  x284:1,x288:1,x290:1,x291:1,x292:1,x293:1,x294:1,x295:1,x296:1,x300:1};
`,
   `  x284:1,x286:1,x288:1,x290:1,x291:1,x292:1,x293:1,x295:1,x296:1,x300:1,
  x341:1,x343:1,x374:1,x377:1,x378:1,x379:1,x424:1,x432:1,x433:1};   // tools/test-both-sides.mjs asks the instructions
/* the exercises worked one side at a time (31 Dec). Logged by hand a set is whatever she makes it; on the clock nobody stops to
   turn, so half of the interval belongs to each side and the screen says when */
var EX_SIDES={};
'25 38 44 49 84 92 101 102 110 119 120 136 144 145 146 152 155 165 166 169 171 172 175 179 201 202 205 206 207 230 234 240 253 255 260 263 301 302 304 305 321 323 342 347 360 361 369 381 387 388 404 405 407 408 415 419 420 421 422 423 440 442 450 453 454 457 464 466 467 468 471 472 474 477 479 484 485 486 488 489 501 502 504 507 512 516 518 520 521 524 526 257 306 310 311 324 350'
  .split(' ').forEach(function(n){EX_SIDES['x'+n]=1;});
function exOneSide(e){return !!e&&!!(ST_SIDES[e.id]||EX_SIDES[e.id]);}
`],
  [`  gtTx('gt-nm',ph==='done'?g.title:(e?exTitle(e):exLabel(p.names[i])));
`,
   `  var wk=wtWork(p,Math.max(0,at.idx)),sd=ph==='work'&&exOneSide(e)?(at.left>Math.floor(wk/2)?1:2):0;
  gtTx('gt-nm',ph==='done'?g.title:sd===2&&at.left>Math.floor(wk/2)-4?_t('החלפת צד'):sd?_t('{name} · צד {n}',{name:exTitle(e),n:sd}):(e?exTitle(e):exLabel(p.names[i])));
`],
  [`       '<div class="fx-pm"><button onclick="fxRepStep(-1)" aria-label="&minus;">&minus;</button><button onclick="fxRepStep(1)" aria-label="+">+</button></div></div>';
    h+='</div>';
    /* under the weight it speaks of; already right for the number the boxes opened on */
    h+='<div id="fit-plates" class="fw2-pl"></div>';
`,
   `       '<div class="fx-pm"><button onclick="fxRepStep(-1)" aria-label="&minus;">&minus;</button><button onclick="fxRepStep(1)" aria-label="+">+</button></div></div>';
    h+='</div>';
`],
  [`  t={tgt:_t('היעד לתרגיל'),gear:_t('הרכבת המשקל'),rest:_t('זמן מנוחה'),note:exIsMachine(ex.name)?_t('הערה על המכשיר'):_t('הערה על התרגיל'),photo:_t('הוסף תמונה לאימון')}[k];
`,
   `  t={tgt:_t('היעד לתרגיל'),rest:_t('זמן מנוחה'),note:exIsMachine(ex.name)?_t('הערה על המכשיר'):_t('הערה על התרגיל'),photo:_t('הוסף תמונה לאימון')}[k];
`],
  [`      return {name:x.name,sets:(+x.targetSets||(x.sets&&x.sets.length)||0),reps:+x.targetReps||0};}),'',{weeks:+w.progWeeks||0});
  }
  else if(k==='gear')h+=exGearBoxHTML(ex);
`,
   `      return {name:x.name,sets:(+x.targetSets||(x.sets&&x.sets.length)||0),reps:+x.targetReps||0};}),'',{weeks:+w.progWeeks||0});
  }
`],
  ["    R.push([_fitWarm?_t('בלי חימום'):_t('סט חימום'),'','toggleWarm()']);\n    R.push([_t('הרכבת המשקל'),'','fw2Pane(\\'gear\\')']);\n",
   `    R.push([_fitWarm?_t('בלי חימום'):_t('סט חימום'),'','toggleWarm()']);
`],
];

let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 300)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
