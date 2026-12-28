// dct-hear.mjs [--reverse] - speaking instead of typing on an iPhone's browser: the words write themselves after a pause, and the
//   strip moves with the voice (28 Dec). Asaf: "הוא בכלל לא הקליט והוא לא הקשיב לי בכלל". It listened with a recogniser that hears
//   nothing (webkit.org/b/321436), or recorded and waited for a second press that nothing asked for.
import fs from 'fs';
const F = new URL('../../dev/index.html', import.meta.url), REV = process.argv.includes('--reverse');
const src = fs.readFileSync(new URL('./dct-hear.orig.txt', import.meta.url), 'utf8');   // the recorder this replaces, for the reverse
const NEW = fs.readFileSync(new URL('./dct-hear.new.txt', import.meta.url), 'utf8');
const P = [
  [src, NEW],
  [`   In an iPhone's home-screen app, and in Safari from iOS 27, the recogniser starts, the phone shows its microphone, and
   no word ever comes, with no error to go by. There the same button records, and the words are written when it is
   pressed again (/transcribe, as the journal does). Any other browser gets there when its recogniser fails.`,
   `   In a browser on an iPhone the recogniser may start, the phone shows its microphone, and no word ever comes, with no
   error to go by (webkit.org/b/321436: iOS 27, sometimes 26, also in browsers inside other apps). There the same button
   records, and each stretch of speech is written at the pause after it (/transcribe, as the journal does), until the
   button is pressed again. Any other browser gets there when its recogniser fails.`],
  [`  var u=navigator.userAgent||'',v=/Version\\/(\\d+)/.exec(u);
  if(!/iP(hone|ad|od)/.test(u)&&!(/Macintosh/.test(u)&&navigator.maxTouchPoints>1))return false;
  return navigator.standalone===true||!v||+v[1]>=27;
`, `  var u=navigator.userAgent||'';
  return /iP(hone|ad|od)/.test(u)||(/Macintosh/.test(u)&&navigator.maxTouchPoints>1);
`],
  [`  micNoOff();
  if(_dctTape&&`, `  micNoOff();if(!_dct)dctDbgOff();
  if(_dctTape&&`],
  [`  if(s.tape){if(s.mr&&s.mr.state!=='inactive')s.mr.stop();else dctTapeEnd(s,true);return;}`,
   `  if(s.tape){
    /* a quiet end of the recording is not sent: there is nothing in it to write */
    if(s.mr&&s.mr.state!=='inactive'){if(s.m&&s.m.ok&&!s.voiced&&(s.sent||s.peak<.002))s.mr.skip=1;s.mr.stop();}
    else dctTapeEnd(s,true);
    return;
  }`],
  [`s.bad?'<b>'+esc(_t('לא הצלחתי לתמלל. לחיצה כאן, וננסה שוב.'))`, `s.bad?'<b>'+esc(s.bad===2?aiLim(_t('הגעת למגבלה של היום.')):_t('לא הצלחתי לתמלל. לחיצה כאן, וננסה שוב.'))`],
  [`    :'<b>'+esc(s.wait?_t('כותב את מה שאמרת'):_t('מקשיב'))+'<i></i><i></i><i></i></b>';`,
   `    :'<b>'+esc(dctWriting(s)?_t('כותב את מה שאמרת'):_t('מקשיב'))+(s.tape&&!dctWriting(s)?'<em class="dct-bars"><u></u><u></u><u></u><u></u><u></u><u></u><u></u></em>':'<i></i><i></i><i></i>')+'</b>';`],
  [`    sndMicHear(R);R.start();
  }catch(e){dctFail(s,false);}`, `    if(window.__DEV__){s.ev=[];['start','audiostart','soundstart','speechstart','result','error','end'].forEach(function(n){
      R.addEventListener&&R.addEventListener(n,function(e){s.ev.push(n+(e&&e.error?':'+e.error:''));dctDbg(s,'recogniser '+s.ev.slice(-7).join(' '));});});}
    sndMicHear(R);R.start();
  }catch(e){dctFail(s,false);}`],
  [`.dct.on svg{stroke:#7a4e14}
`, `.dct.on svg{stroke:#7a4e14}
/* 28 Dec: pressed, the microphone is the stop square every recorder has, and its light follows the voice */
.dct.on svg{display:none}
.dct.on::before{content:'';width:14px;height:14px;border-radius:4px;background:#7a4e14}
.dct.on::after{content:'';position:absolute;inset:-3px;border-radius:50%;pointer-events:none;opacity:var(--lv,0);box-shadow:0 0 16px 5px rgba(240,169,46,.45)}
.dct-bars{display:inline-flex;align-items:center;gap:3px;height:18px;margin-inline-start:9px;vertical-align:middle}
.dct-bars u{width:3px;height:3px;border-radius:2px;background:#f0a92e}
.dct-live.dct-dbg{font-size:10.5px;direction:ltr;text-align:left;white-space:normal;pointer-events:none}
.rfm .dct-dbg{position:static;width:auto!important;margin-top:8px;padding:4px 8px;background:none;box-shadow:none}
`],
  [`if(dctRecNow())dctTape(b);`, `if(dctRecNow())dctTapeAsk(b);`],
  [`{_dctRec=true;dctTape(s.btn);return;}`, `{_dctRec=true;dctTapeAsk(s.btn);return;}`],
  [`if(s.bad)dctTapeSend(s);`, `if(s.bad){s.bad=0;dctTapeSend(s);}`],
];
let s = fs.readFileSync(F, 'utf8');
for (const [a, b] of REV ? [...P].reverse().map(([x, y]) => [y, x]) : P) {
  const n = s.split(a).length - 1;
  if (n !== 1) { console.error(`expected once, found ${n}: ${a.slice(0, 90)}`); process.exit(1); }
  s = s.replace(a, () => b);
}
fs.writeFileSync(F, s);
console.log((REV ? 'reversed ' : 'applied ') + P.length);
