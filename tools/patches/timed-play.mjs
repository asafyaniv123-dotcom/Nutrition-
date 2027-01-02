/* timed-play (Asaf, 2 Jan 2027, after a real timed workout): nothing is read aloud but the coach's English words, every one-sided
 * exercise gets both sides, and the clip that comes next is in the phone before its turn. Test: tools/test-timed-play.cjs, tools/test-both-sides.mjs
 * Run: node tools/patches/timed-play.mjs [file] [--reverse]   (after tmz-full.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`'25 38 44 49 84 92 101 102 110 119 120 136 144 145 146 152 155 165 166 169 171 172 175 179 201 202 205 206 207 230 234 240 253 255 260 263 301 302 304 305 321 323 342 347 360 361 369 381 387 388 404 405 407 408 415 419 420 421 422 423 440 442 450 453 454 457 464 466 467 468 471 472 474 477 479 484 485 486 488 489 501 502 504 507 512 516 518 520 521 524 526 257 306 310 311 324 350'
`,
   `('25 38 44 49 84 92 101 102 110 119 120 136 144 145 146 152 155 165 166 169 171 172 175 179 201 202 205 206 207 230 234 240 253 255 260 263 301 302 304 305 321 323 342 347 360 361 369 381 387 388 404 405 407 408 415 419 420 421 422 423 440 442 450 453 454 457 464 466 467 468 471 472 474 477 479 484 485 486 488 489 501 502 504 507 512 516 518 520 521 524 526 257 306 310 311 324 350 '+
/* their demo shows one side only, whatever the words say (every demo looked at, 2 Jan 2027) */
'81 141 142 143 161 168 197 208 209 229 231 346 359 362 363 366 368 371 372 373 375 459 460 528')
`],
  [`  return n[i+1]===n[i]?_t('החלפת צד'):_t('למתיחה הבאה');
}
`,
   `  return n[i+1]===n[i]?_t('החלפת צד'):_t('למתיחה הבאה');
}
/* A CLIP IS FETCHED BEFORE ITS TURN (2 Jan 2027). The window of what comes next asked for its file ten seconds before the end,
   and on a weak signal it stood there empty. Now the exercise running and the next three are held in the phone ahead of time. */
var _gtClip={};
function gtClip(src){var c=_gtClip[src];return c&&c.u||src;}
function gtClipsAhead(at){
  var p=_wtPlan,i,e,n=0,go=Math.max(0,at.ex);
  for(i=go;i<p.names.length&&n<4;i++){
    e=exByName(p.names[i]);if(!e||!EX_DEMO[exDemoId(e)])continue;n++;
    (function(src){
      var c=_gtClip[src];if(c&&(c.u||c.t>Date.now()))return;
      c=_gtClip[src]={t:Date.now()+15000};   // not here in 15 seconds: asked for again
      fetch(src).then(function(r){return r.ok?r.blob():null;}).then(function(b){if(b&&!c.u)c.u=URL.createObjectURL(b);_gtClip[src].u=_gtClip[src].u||c.u;}).catch(function(){});
    })(stVidSrc(e));
  }
}
`],
  [`  if(src){v.muted=true;v.defaultMuted=true;v.playsInline=true;v.src=src;var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});}
`,
   `  if(src){v.muted=true;v.defaultMuted=true;v.playsInline=true;v.src=gtClip(src);var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});}
`],
  [`  if(!src)on=false;
  if(on&&v.getAttribute('data-s')!==src){v.setAttribute('data-s',src);v.muted=true;v.defaultMuted=true;v.playsInline=true;v.src=src;}
  if(on&&v.paused){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});}
`,
   `  gtClipsAhead(at);
  if(on&&src&&v.getAttribute('data-s')!==src){v.setAttribute('data-s',src);v.muted=true;v.defaultMuted=true;v.playsInline=true;v.preload='auto';
    v.onloadedmetadata=function(){try{v.currentTime=.05;}catch(e){}};   // a phone saving its battery does not play by itself: the first picture is there all the same
    v.src=gtClip(src);}
  if(on&&src&&v.paused){var pr=v.play();if(pr&&pr.catch)pr.catch(function(){});}
  /* an empty window says nothing: it opens once there is a picture in it */
  if(!src||v.getAttribute('data-s')!==src||v.readyState<2)on=false;
`],
  [`/* ── THE NEXT ONE, ALOUD ──
   At every rest: "Rest. Next exercise: Barbell Bench Press", in the reader's
   own language. The coach's four words stay English by decision (see THE
   VOICE); this sentence carries a NAME, and a name read in the wrong language
   is not a name - so it is read by a voice for her language or not at all.
   A phone with no such voice stays quiet, and the screen still says it. */
var GT_TTS_LANG={he:'he-IL',en:'en-US',de:'de-DE',es:'es-ES',fr:'fr-FR',it:'it-IT',pt:'pt-BR',ja:'ja-JP','zh-Hans':'zh-CN','zh-Hant':'zh-TW',ar:'ar-SA'};
function gtVoiceFor(tag){
  try{
    var v=window.speechSynthesis.getVoices()||[],pre=tag.split('-')[0].toLowerCase(),best=null,bs=-1e9,i,s,l,n;
    for(i=0;i<v.length;i++){
      l=String(v[i].lang||'').replace('_','-').toLowerCase();
      if(l.split('-')[0]!==pre)continue;
      n=v[i].name||'';s=0;
      if(l===tag.toLowerCase())s+=20;
      /* Traditional Chinese is read from Taiwan or Hong Kong, not the mainland */
      if(tag==='zh-TW'&&/-(tw|hk)/.test(l))s+=15;
      if(/natural|online|google|premium|enhanced|neural/i.test(n))s+=30;
      if(WT_VOICE_BAD.test(n))s-=50;
      if(v[i]['default'])s+=3;
      if(s>bs){bs=s;best=v[i];}
    }
    return best;
  }catch(e){return null;}
}
function gtSpeak(line){
  if(!line||gtAud()!=='all')return;
  if(typeof sndOn==='function'&&!sndOn())return;
  try{
    var S=window.speechSynthesis;
    if(!S||!window.SpeechSynthesisUtterance)return;
    var tag=GT_TTS_LANG[appLang()]||'en-US',v=gtVoiceFor(tag);
    if(!v)return;
    if(S.speaking||S.pending)S.cancel();
    var u=new SpeechSynthesisUtterance(line);
    u.lang=v.lang||tag;u.voice=v;u.rate=1;u.pitch=1;
    S.speak(u);
  }catch(e){}
}
function gtSayNext(){
  var p=_wtPlan,at,i,e;
  if(!p)return;
  at=wtAt((_wtPaused||Date.now())-_wtFrom);
  if(!at)return;
  i=at.idx+1;
  if(i>=p.names.length)return;
  e=exByName(p.names[i]);
  gtSpeak(_t('מנוחה. התרגיל הבא: {name}',{name:e?exTitle(e):exLabel(p.names[i])}));
}
`,
   `/* Nothing is read aloud here in any language (Asaf, 2 Jan 2027): the only voice is the coach's four English words, see THE VOICE */
`],
  [`    /* ON THE CLOCK the rest names what comes next, in her own language: the
       word stays on the screen, and the sentence takes the English clip's place */
    if(_wtPlan&&_wtPlan.kind==='follow'){_wtCueWord=WT_SAY.rest;_wtCueUntil=Date.now()+1800;gtSayNext();}
    else wtCue('rest');
`,
   `    wtCue('rest');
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
