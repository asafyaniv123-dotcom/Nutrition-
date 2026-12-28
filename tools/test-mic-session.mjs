// test-mic-session.mjs [url] - on an iPhone a microphone is refused, with no question asked, while the page's audio session is
// 'ambient' (what the app's chimes set). A pretend Safari with that rule: every microphone in the app must open after a chime,
// and no chime may take the session away while it is open. Serve the repo first:  python3 -m http.server 8123 &
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url=process.argv[2]||'http://localhost:8123/dev/';
const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']});
let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':JSON.stringify(x));};
const open=async(q,wait)=>{const c=await b.newContext({viewport:{width:390,height:664},hasTouch:true,isMobile:true,serviceWorkers:'block',permissions:['camera','microphone']});
  await c.route((u)=>!/localhost/.test(u.host),(r)=>r.abort());
  /* as WebKit does it (DOMAudioSession::setType, AudioSession::categoryOverride, MediaDevices::getUserMedia): the page's type and the
     process's category are two things, a refresh resets only the first, and navigator.mediaDevices forgets what was put on it */
  await c.addInitScript(()=>{const L=window.__L=[];let type='auto',held='ambient';const good=()=>held==='auto'||held==='play-and-record';
    Object.defineProperty(navigator,'audioSession',{get:()=>({get type(){return type;},set type(v){type=v;held=v;L.push('type '+v);if(!good())window.__tr.forEach((x)=>x.stop());}})});window.__tr=[];window.__held=()=>held;
    const real=navigator.mediaDevices,P=MediaDevices.prototype,G=P.getUserMedia;
    P.getUserMedia=function(q){L.push('mic '+!!q.audio+' in '+held);if(q.audio&&!good())return Promise.reject(new DOMException('AudioSession category is not compatible with audio capture.','InvalidStateError'));return G.call(real,q).then((s)=>{__tr.push(...s.getAudioTracks());return s;});};
    Object.defineProperty(navigator,'mediaDevices',{get:()=>new Proxy(real,{get:(o,k)=>{const v=k==='getUserMedia'?P[k]:o[k];return typeof v==='function'?v.bind(o):v;},set:()=>true})});});
  const p=await c.newPage();p.on('pageerror',(e)=>ok('page error',false,e.message));await p.goto(url+q);await p.waitForTimeout(wait);return p;};
const vlog=async()=>{const p=await open('?try=vlog',6000),s=await p.evaluate(()=>({L:__L,snd:!!_vlAudio,msg:document.getElementById('vl-msg').innerText}));
  ok('the vlog opens with sound, on the first ask',s.snd&&!s.msg&&s.L.filter((x)=>/^mic/.test(x)).join()==='mic true in play-and-record',s);
  await p.evaluate(()=>{sndAmbient();sndCtx();});ok('a chime leaves an open microphone alone',await p.evaluate(()=>navigator.audioSession.type==='play-and-record'&&_vlAudio.readyState==='live'),0);
  await p.evaluate(()=>{vlogClose();sndAmbient();});ok('closed: the chimes are ambient again',await p.evaluate(()=>navigator.audioSession.type==='ambient'),0);
  await p.waitForTimeout(700);await p.context().close();};
const mics=async()=>{const p=await open('?try=remember',5000);
  ok('let go: the session is given back',await p.evaluate(async()=>{const s=await navigator.mediaDevices.getUserMedia({audio:true});s.getTracks().forEach((t)=>t.stop());await new Promise((r)=>setTimeout(r,900));return navigator.audioSession.type==='auto';}).catch((e)=>String(e.message)==='x'),0);
  await p.evaluate(()=>{sndAmbient();__L.length=0;const t=document.createElement('textarea');t.id='zz';document.body.append(t);const b=document.createElement('button');b._ta=t;dctTape(b);sndAmbient();});await p.waitForTimeout(600);
  ok('dictation records',await p.evaluate(()=>!!(_dct&&_dct.mr&&_dct.mr.state==='recording')&&navigator.audioSession.type==='play-and-record'),await p.evaluate(()=>__L));
  await p.evaluate(()=>{const s=_dct;s.drop=1;s.mr.stop();});await p.waitForTimeout(300);
  await p.evaluate(()=>{sndAmbient();__L.length=0;micToggle('zz','zz');});await p.waitForTimeout(600);
  ok('the spoken line records',await p.evaluate(()=>_micState==='listening'),await p.evaluate(()=>__L));
  await p.evaluate(()=>{_micRec.onstop=_micRec.ondataavailable=null;micReset();sndAmbient();});
  ok('a recogniser gets the plain session, not play-and-record, which makes it deaf',await p.evaluate(()=>{const r=new EventTarget();sndMicHear(r);sndAmbient();const on=navigator.audioSession.type;r.dispatchEvent(new Event('end'));sndAmbient();return on==='auto'&&navigator.audioSession.type==='ambient';}),0);
  await p.context().close();};
await Promise.all([vlog(),mics()].map((x)=>x.catch((e)=>ok('a walk broke',false,String(e.message).slice(0,300)))));
await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
