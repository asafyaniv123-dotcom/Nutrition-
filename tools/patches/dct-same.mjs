// dct-same.mjs [--reverse] - the live recogniser listens the way it did when the day summary followed the voice (Asaf, 28 Dec:
//   "למה אתה לא פשוט משתמש בקוד שעשית עבור הסיום יום"). The boxes share one dictation; what had changed under it on 28 Dec was the
//   audio session ('play-and-record', reported to make the recogniser deaf: webkit.org/b/321436 comment 3) and a cut after five
//   seconds (a first word may take four, and a cut session leaves the next ones deaf for a minute or two). On top of dct-live.mjs.
import fs from 'fs';
const F = new URL('../../dev/index.html', import.meta.url), REV = process.argv.includes('--reverse');
const P = [
  [`first, because it writes while the person speaks. After five seconds without a word (twelve where it has worked) the
   same press goes on as a recording, each stretch written at the pause after it (/transcribe). Where a voice was there to be heard twice, the
   next three days record from the start. Any other browser gets there when its recogniser fails.`,
   `first, because it writes while the person speaks. After a session ends the next ones are deaf until about a minute and
   a half of rest, so a press within two minutes of the last one records, each stretch written at the pause after it
   (/transcribe). So does the same press after ten seconds without a word, or when the phone ends the recogniser by
   itself. Where a voice was there to be heard twice, the next day records from the start. Any other browser gets there
   when its recogniser fails.`],
  [`(_dctRec||!dctWeb()||(dctDeaf()&&dctDeafN()>1));}
/* how many times in a row the recogniser missed a voice on this phone, kept three days; -1: it was heard. */
function dctDeafN(){try{var a=(localStorage.getItem('dct_deaf')||'').split('|');return Date.now()-(+a[1]||0)<2592e5?+a[0]||0:0;}catch(e){return 0;}}
function dctDeafSet(n){try{localStorage.setItem('dct_deaf',n+'|'+Date.now());}catch(e){}}`,
   `(_dctRec||!dctWeb()||(dctDeaf()&&(dctTired()||dctDeafN()>1)));}
/* how many times in a row the recogniser missed a voice on this phone, kept a day */
function dctDeafN(){try{var a=(localStorage.getItem('dct_miss')||'').split('|');return Date.now()-(+a[1]||0)<864e5?+a[0]||0:0;}catch(e){return 0;}}
function dctDeafSet(n){try{localStorage.setItem('dct_miss',n+'|'+Date.now());}catch(e){}}
/* the last recogniser session ended moments ago. Kept across a reload, because the phone's deafness is */
function dctTired(){try{var d=Date.now()-(+localStorage.getItem('dct_end')||0);return d>=0&&d<120000;}catch(e){return false;}}
function dctEnded(){try{localStorage.setItem('dct_end',Date.now());}catch(e){}}`],
  [`dctDeafSet(Math.max(0,dctDeafN())+1)`, `dctDeafSet(dctDeafN()+1)`],
  [`dctDeafSet(-1);`, `dctDeafSet(0);`],
  [`    if(dctDeaf()&&dctRecOk())s.t=setTimeout(function(){dctSwap(s);},dctDeafN()<0?12000:5000)`, `    dctEnded();   // if the page dies while it listens, the next page still knows
    if(dctDeaf()&&dctRecOk())s.t=setTimeout(function(){dctSwap(s);},10000)`],
  [`  if(_dct!==s||s.done||s.said)return;
  var k=0,go=function(){
    if(k++||s.done)return;
    var on=_dct===s&&!s.said;
    if(!on){dctDone(s);return;}
    s.drop=true;dctDone(s);`, `  if(_dct!==s||s.done||s.said)return;
  var k=0,go=function(){
    if(k++||s.done)return;
    if(_dct!==s){dctDone(s);return;}
    dctCommit(s);s.drop=true;dctDone(s);`],
  [`    R.onend=function(){if(s.swap)s.swap();else if(_dct===s)dctAgain(`, `    R.onend=function(){dctEnded();if(s.swap)s.swap();
      else if(_dct===s&&dctDeaf()&&dctRecOk()){dctCommit(s);s.drop=true;dctDone(s);if(s.btn.isConnected)dctTapeAsk(s.btn,'recogniser '+(s.ev||[]).join(' '));if(_dct&&s.said)_dct.after=0;}
      else if(_dct===s)dctAgain(`],
  [`/* before SpeechRecognition.start() */
function sndMicHear(rec){
  var m=sndMicTake({}),off=function(){m.done=true;};
`, `/* before SpeechRecognition.start(). The recogniser wants the session as the phone gives it: under 'play-and-record' it starts and hears
   nothing (webkit.org/b/321436, comment 3). Listed all the same, so that no chime takes the session while it listens */
function sndMicHear(rec){
  var m={},off=function(){m.done=true;};
  sndMicOn();_sndMics.push(m);sndSession('auto');
`],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of REV ? [...P].reverse().map(([x, y]) => [y, x]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error(`expected once, found ${n}: ${a.slice(0, 90)}`); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(F, s);
console.log((REV ? 'reversed ' : 'applied ') + P.length);
