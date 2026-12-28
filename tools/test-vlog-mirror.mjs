// test-vlog-mirror.mjs [url] - the clip is the same way round as the live picture: a front camera is a mirror in both, a back camera in
// neither, and a switch in the middle of a clip changes it at the switch. Serve the repo first:  python3 -m http.server 8123 &
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url=process.argv[2]||'http://localhost:8123/dev/';
const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']});
let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':JSON.stringify(x));};
/* a camera that sees red on its left and blue on its right */
const run=async(name,face,settings,flip,want)=>{const c=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true,serviceWorkers:'block',permissions:['camera','microphone']});
  await c.route((u)=>!/localhost/.test(u.host),(r)=>r.abort());
  await c.addInitScript((settings)=>{for(const p of['','dev:']){localStorage.setItem(p+'app_onboarded','1');localStorage.setItem(p+'app_lang','he');}
    const P=MediaDevices.prototype,G=P.getUserMedia;P.getUserMedia=async function(q){if(!q.video)return G.call(this,q);const c=document.createElement('canvas'),x=c.getContext('2d');c.width=360;c.height=640;
      setInterval(()=>{x.fillStyle='#e00000';x.fillRect(0,0,180,640);x.fillStyle='#0000e0';x.fillRect(180,0,180,640);},30);const s=c.captureStream(30),v=s.getVideoTracks()[0];v.applyConstraints=async()=>{};
      if(settings)v.getSettings=()=>({facingMode:q.video.facingMode});if(q.audio)(await G.call(this,{audio:true})).getAudioTracks().forEach((a)=>s.addTrack(a));return s;};},settings);
  const p=await c.newPage();p.on('pageerror',(e)=>ok(name+' page error',false,e.message));await p.goto(url);await p.waitForFunction(()=>typeof vlogOpen==='function');await p.waitForTimeout(2200);
  await p.evaluate((f)=>{const d=document.getElementById('door');if(d)d.remove();_vlFacing=f;vlogOpen();},face);await p.waitForSelector('.vl-shot');await p.waitForTimeout(500);
  const left=(sel)=>p.evaluate((sel)=>{const e=typeof sel==='string'?document.querySelector(sel):0,c=document.createElement('canvas');c.width=90;c.height=160;const x=c.getContext('2d');x.drawImage(e,0,0,90,160);const d=x.getImageData(15,80,1,1).data,css=/-1/.test(getComputedStyle(e).transform);return(d[0]>d[2])!==css?'red':'blue';},sel);
  const live=[await left('#vl-canvas')];await p.locator('.vl-shot').tap();await p.waitForTimeout(1500);
  if(flip){await p.evaluate(()=>vlogFlip());await p.waitForTimeout(1500);live.push(await left('#vl-canvas'));}
  await p.locator('.vl-shot').tap();await p.waitForSelector('#vl-day .vl-pl video.on');
  const saved=await p.evaluate(async(n)=>{const k=vlogClips(todayStr())[0].k,rec=await photoGet(k).catch(()=>null);const v=document.createElement('video');v.muted=true;v.src=document.querySelector('#vl-day .vl-pl video.on').src;await new Promise((r)=>{v.onloadeddata=r;});
    const c=document.createElement('canvas');c.width=90;c.height=160;const x=c.getContext('2d'),out=[];await v.play();for(const at of n>1?[500,2400]:[500]){await new Promise((r)=>{const t=setInterval(()=>{if(v.currentTime*1000>=at||v.ended){clearInterval(t);r();}},20);});x.drawImage(v,0,0,90,160);const d=x.getImageData(15,80,1,1).data;out.push(d[0]>d[2]?'red':'blue');}return out;},live.length);
  ok(name,live.join()===want&&saved.join()===want,{live,saved});await c.close();};
await Promise.all([run('front: a mirror, and the clip is the same','user',true,false,'blue'),run('back: never turned','environment',true,false,'red'),run('a phone that does not name its camera','user',false,false,'blue'),run('front, then back in the middle of a clip','user',true,true,'blue,red')].map((x)=>x.catch((e)=>ok('a walk broke',false,String(e.message).slice(0,300)))));
await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
