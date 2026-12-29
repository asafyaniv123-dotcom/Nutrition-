/* fit-end-short: a workout ended after a few seconds gets its summary too. Under a minute it used to close with nothing, which
 * is how Asaf met it (29 Dec: "there was an opening page but no summary"). And coming back through a link never covers a summary.
 * Walk: L-s1-tools/app-walks/start-end-walk.cjs
 * Run: node tools/patches/fit-end-short.mjs [file] [--reverse]   (after fit-start-end.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`    setTimeout(fitLiveBack,500);`,
   `    setTimeout(function(){setTimeout(fitLiveBack,450);},80);   // after a link has opened its screen (goRoute), or it would cover the summary`],
  [`  if(p.did.s<60){trdPaint();return;}`,
   `  if(p.did.s<1){trdPaint();return;}   // ended before the first step; anything else gets its summary, a short one too (Asaf, 29 Dec)`],
  [`  if(gtDoneCount()<1){wtDone();return;}`,
   `  var at=wtAt((_wtPaused||Date.now())-_wtFrom);
  if(!at||at.phase==='prep'){wtDone();return;}`],
  [`  n=gtDoneCount();
  for(`,
   `  n=Math.max(1,gtDoneCount());   // stopped inside the first set: that one was started
  for(`],
  [`  if(_lk==='stretch'&&_ls>=60)fitEndShow({`,
   `  if(_lk&&_lk!=='stretch'&&_lk!=='follow'&&_lm<3&&_ls>=_lp.prep+5)
    fitEndShow({date:Date.now(),name:wtPlanLabel(_lk),timer:_lk,duration:Math.max(1,_lm),secs:Math.round(_ls-_lp.prep),rounds:Math.min(_lp.rounds,Math.ceil((_ls-_lp.prep)/(_lp.work+_lp.rest))),work:_lp.work,rest:_lp.rest,exercises:[]});
  if(_lk==='stretch'&&_ls>=_lp.prep+5)fitEndShow({secs:Math.round(_ls-_lp.prep),`],
  [`secs=(T&&T.secs)||(F&&F.secs)||(+e.duration||0)*60,`,
   `secs=(T&&T.secs)||(F&&F.secs)||e.secs||(+e.duration||0)*60,short=secs<60,`],
  [`      min=stat('clock',nfmt(e.duration||0),_t('דקות|סיכום אימון',{n:e.duration||0})),`,
   `      min=short?stat('clock',wtFace(secs),_t('זמן')):stat('clock',nfmt(e.duration||0),_t('דקות|סיכום אימון',{n:e.duration||0})),`],
  [`     (m>0?nfmt(toDisplayDist(m),{minimumFractionDigits:1,maximumFractionDigits:1})+' <i>'+esc(distUnit())+'</i>':esc(_t('{n} דקות',{n:e.duration||0})))`,
   `     (m>0?nfmt(toDisplayDist(m),{minimumFractionDigits:m<100?2:1,maximumFractionDigits:m<100?2:1})+' <i>'+esc(distUnit())+'</i>':short?wtFace(secs):esc(_t('{n} דקות',{n:e.duration||0})))`],
  [`hi=at>=0&&!e.timer?fitHi(e):'';`,
   `hi=at>=0&&!e.timer&&!short?fitHi(e):'';`],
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
