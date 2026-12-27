// test-vlog-cam.mjs [url] - the vlog's camera, opened under every failure a phone can give. Serve the repo first:
//   python3 -m http.server 8123 &   then   node tools/test-vlog-cam.mjs [http://localhost:8123/dev/] [shots-dir]
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url=process.argv[2]||'http://localhost:8123/dev/',shots=process.argv[3];
const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']});
let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':JSON.stringify(x));};
const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block',permissions:['camera','microphone']});
await c.addInitScript(()=>{for(const p of['','dev:']){localStorage.setItem(p+'app_onboarded','1');localStorage.setItem(p+'app_lang','he');}
  const G=navigator.mediaDevices.getUserMedia.bind(navigator.mediaDevices);window.__asks=[];window.__rule=()=>null;window.__live=[];
  navigator.mediaDevices.getUserMedia=async(q)=>{const n=window.__asks.push(q.audio),e=window.__rule(q,n);if(window.__slow)await new Promise((r)=>setTimeout(r,window.__slow));if(e)throw new DOMException('test',e);const s=await G(q);window.__live.push(...s.getTracks());return s;};});
const p=await c.newPage();p.on('pageerror',(e)=>ok('page error',false,e.message));
await p.goto(url);await p.waitForTimeout(2500);
await p.evaluate(()=>{const d=document.getElementById('door');if(d)d.remove();enterModule('endofday');});await p.waitForTimeout(700);
const run=async(name,rule,wait=2600,slow=0)=>{await p.evaluate(([r,s])=>{__asks.length=0;__slow=s;__rule=eval(r);vlogOpen();},[rule,slow]);await p.waitForTimeout(wait);
  const s=await p.evaluate(()=>({asks:__asks.length,rec:!!document.querySelector('.vl-shot'),snd:!!_vlAudio,msg:document.getElementById('vl-msg').innerText,box:document.querySelector('.vl-stage').offsetHeight}));
  if(shots)await p.screenshot({path:`${shots}/${name}.png`});return s;};
const shut=async()=>{await p.evaluate(()=>vlogClose());await p.waitForTimeout(150);ok('  all tracks let go',await p.evaluate(()=>__live.every((t)=>t.readyState==='ended')),0);};
let s=await run('ok','()=>null');ok('opens at once',s.rec&&s.asks===1&&s.snd&&s.box>300,s);
/* the real path: record, stop, save */
await p.locator('.vl-shot').tap();await p.waitForTimeout(1500);await p.locator('.vl-shot').tap();await p.waitForTimeout(900);await p.locator('.vl-btn').tap();await p.waitForTimeout(900);
ok('records and saves',await p.evaluate(()=>{const v=loadVlog(todayStr());clearVlog(todayStr());return !!(v&&v.k&&v.sec>1);}),0);
s=await run('busy-once','(q,n)=>n===1?"NotReadableError":null');ok('busy for a moment: opens on the second ask, with sound',s.rec&&s.asks===2&&s.snd,s);await shut();
s=await run('mic-busy','(q)=>q.audio?"NotReadableError":null',4000);ok('microphone busy: opens without sound and says so',s.rec&&!s.snd&&/בלי קול/.test(s.msg),s);
await p.evaluate(()=>vlogFlip());await p.waitForTimeout(700);ok('  switching cameras does not ask for sound',await p.evaluate(()=>__asks.at(-1)===false&&_vlCamV.readyState==='live'),0);await shut();
s=await run('dead','()=>"NotReadableError"',4500);ok('nothing opens: no black box, the reason in dev',!s.rec&&s.box===0&&/NotReadableError/.test(s.msg)&&s.asks===4,s);await shut();
s=await run('denied','()=>"NotAllowedError"');ok('a no is not asked twice',s.asks===1&&/הרשאה/.test(s.msg),s);await shut();
await p.evaluate(()=>{__asks.length=0;__slow=800;__rule=()=>null;vlogOpen();setTimeout(vlogClose,200);});await p.waitForTimeout(1800);
ok('closed while opening: the camera is let go',await p.evaluate(()=>__live.every((t)=>t.readyState==='ended')&&!_vlCamV),0);
await p.evaluate(()=>{__slow=0;window.__st=0;_dct={ta:document.createElement('textarea'),btn:document.createElement('button'),h:[],rec:{stop(){window.__st=1;}}};vlogOpen();});await p.waitForTimeout(1800);
ok('dictation is stopped first',await p.evaluate(()=>window.__st===1&&!!document.querySelector('.vl-shot')),0);await shut();
await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
