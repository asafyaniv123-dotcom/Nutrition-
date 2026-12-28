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
await p.locator('.vl-shot').tap();await p.waitForTimeout(1500);await p.locator('.vl-shot').tap();await p.waitForTimeout(1200);
ok('records and saves',await p.evaluate(()=>{const v=loadVlog(todayStr());clearVlog(todayStr());vlogClose();return !!(v&&v.k&&v.sec>1);}),0);
s=await run('busy-once','(q,n)=>n===1?"NotReadableError":null');ok('busy for a moment: opens on the second ask, with sound',s.rec&&s.asks===2&&s.snd,s);await shut();
s=await run('mic-busy','(q)=>q.audio?"NotReadableError":null',4000);ok('microphone busy: opens without sound and says so',s.rec&&!s.snd&&/בלי קול/.test(s.msg),s);
await p.evaluate(()=>vlogFlip());await p.waitForTimeout(700);ok('  switching cameras does not ask for sound',await p.evaluate(()=>__asks.at(-1)===false&&_vlCamV.readyState==='live'),0);await shut();
s=await run('mic-no','(q)=>q.audio?"NotAllowedError":null');ok('a no to the microphone alone still films',s.rec&&!s.snd&&s.asks===2,s);
/* no sound is said before filming: the crossed-out microphone, one more ask on the tap, and then a choice */
const mute=()=>p.evaluate(()=>getComputedStyle(document.getElementById('vl-mute')).display!=='none');
ok('  the lens says there is no sound',await mute(),0);
await p.locator('.vl-shot').tap();await p.waitForTimeout(500);ok('  the tap asks again and does not film silent by itself',await p.evaluate(()=>__asks.length===3&&!(_vlRec&&_vlRec.state==='recording'))&&await p.locator('.vl-actions .vl-flat').count()===1,0);
ok('  and says what to do',await p.locator('#micno').count()===1,0);if(shots)await p.screenshot({path:`${shots}/mic-sheet.png`});await p.locator('#micno [data-x]').tap();if(shots)await p.screenshot({path:`${shots}/mic-choice.png`});
await p.evaluate(()=>{__rule=()=>null;});await p.locator('.vl-actions .vl-btn').tap();await p.waitForTimeout(500);ok('  the microphone came back: the shutter, with sound',await p.evaluate(()=>!!_vlAudio)&&!await mute()&&await p.locator('.vl-shot').count()===1,0);await shut();
await run('mic-no2','(q)=>q.audio?"InvalidStateError":null',3200);await p.locator('.vl-shot').tap();await p.waitForTimeout(400);ok('  nothing pops up over the choice',await p.locator('#micno').count()===0,0);await p.locator('.vl-actions .vl-flat').tap();await p.waitForTimeout(1400);
ok('  silent, when that is what was chosen',await p.evaluate(()=>_vlRec.state==='recording'&&!_vlAudio)&&await mute(),0);await p.locator('.vl-shot').tap();await p.waitForTimeout(900);await p.evaluate(()=>{clearVlog(todayStr());vlogClose();});
await run('mic-late','(q)=>q.audio&&!window.__tap?"InvalidStateError":null',3200);await p.evaluate(()=>{window.__tap=1;});await p.locator('.vl-shot').tap();await p.waitForTimeout(900);
ok('  the tap itself brings the sound',await p.evaluate(()=>_vlRec.state==='recording'&&!!_vlAudio&&_vlOut.getAudioTracks().length===1),0);await p.locator('.vl-shot').tap();await p.waitForTimeout(900);await p.evaluate(()=>{clearVlog(todayStr());vlogClose();});
/* the shape: a camera that swaps the two numbers (an iPhone), and one that has only one shape (a computer) */
const cam=(kind)=>p.evaluate((kind)=>{__rule=()=>null;const G=navigator.mediaDevices.getUserMedia;window.__G=window.__G||G;window.__applied=0;navigator.mediaDevices.getUserMedia=async(q)=>{if(!q.video)return __G(q);const c=document.createElement('canvas'),x=c.getContext('2d'),
    size=(v)=>{const w=v.width.ideal,h=v.height.ideal;[c.width,c.height]=kind==='phone'?[h,w]:kind==='wide'?[1280,720]:[w,h];};size(q.video);
    const t=setInterval(()=>{x.fillStyle='#39c';x.fillRect(0,0,c.width,c.height);x.fillStyle='#fff';x.fillRect(c.width/2-90,c.height/2-90,180,180);},30),s=c.captureStream(30),v=s.getVideoTracks()[0];
    v.applyConstraints=async(k)=>{__applied++;size(k);};__live.push(v);if(q.audio)(await __G({audio:q.audio})).getAudioTracks().forEach((a)=>s.addTrack(a));return s;};},kind);
const shape=()=>p.evaluate(()=>{const c=document.getElementById('vl-canvas');return[c.width,c.height,__applied];});
for(const[kind,swap,want,n]of[['phone',false,[1080,1920,1],'an iPhone that lay down is turned upright'],['phone',true,[1080,1920,0],'and next time it is upright from the first picture'],['plain',true,[1080,1920,1],'a phone that takes the numbers as they are'],['wide',false,[406,720,1],'a camera with only a wide picture is cut upright']]){
  await cam(kind);await p.evaluate((s)=>{_vlSwap=s;_vlOrient='portrait';vlogOpen();},swap);await p.waitForTimeout(2300);const g=await shape();ok(n,g.join()===want.join(),g);if(shots)await p.screenshot({path:`${shots}/shape-${kind}-${swap}.png`});
  if(kind==='phone'){await p.locator('#vl-orient').tap();await p.waitForTimeout(1500);const l=await shape();ok('  and lies down when asked to',l[0]===1920&&l[1]===1080,l);await p.locator('#vl-orient').tap();await p.waitForTimeout(1500);const u=await shape();ok('  and stands up again',u[1]===1920,u);}
  await shut();}
await p.evaluate(()=>{navigator.mediaDevices.getUserMedia=__G;_vlSwap=false;});
s=await run('dead','()=>"NotReadableError"',4500);ok('nothing opens: no black box, the reason in dev',!s.rec&&s.box===0&&/NotReadableError/.test(s.msg)&&s.asks===4,s);await shut();
s=await run('denied','()=>"NotAllowedError"');ok('a no: only the picture is asked for after it',s.asks===2&&/הרשאה/.test(s.msg),s);await shut();
await p.evaluate(()=>{__asks.length=0;__slow=800;__rule=()=>null;vlogOpen();setTimeout(vlogClose,200);});await p.waitForTimeout(1800);
ok('closed while opening: the camera is let go',await p.evaluate(()=>__live.every((t)=>t.readyState==='ended')&&!_vlCamV),0);
await p.evaluate(()=>{__slow=0;window.__st=0;_dct={ta:document.createElement('textarea'),btn:document.createElement('button'),h:[],rec:{stop(){window.__st=1;}}};vlogOpen();});await p.waitForTimeout(1800);
ok('dictation is stopped first',await p.evaluate(()=>window.__st===1&&!!document.querySelector('.vl-shot')),0);await shut();
await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
