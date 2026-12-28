// test-vlog.mjs [url] [shots-dir] - the vlog's day: several clips, the thirty seconds they share, the polaroid, the calendar picture,
// a clip from the gallery, deleting, a record from before 27 Dec, the month's film - and the fit of every page in every language.
// The camera itself is test-vlog-cam.mjs. Serve the repo first:  python3 -m http.server 8123 &
import { createRequire } from 'module';
const { chromium } = createRequire(import.meta.url)('playwright');
const url=process.argv[2]||'http://localhost:8123/dev/',shots=process.argv[3];
const b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--autoplay-policy=no-user-gesture-required']});
let bad=0;const ok=(n,v,x)=>{if(!v)bad++;if(!v||!/ fits/.test(n))console.log(v?'ok  ':'FAIL',n,v?'':JSON.stringify(x));};
const open=async(lang,w,h)=>{const c=await b.newContext({viewport:{width:w,height:h},hasTouch:true,isMobile:true,serviceWorkers:'block',permissions:['camera','microphone']});
  await c.route((u)=>!/localhost|fonts\.g/.test(u.host),(r)=>r.abort());
  await c.addInitScript((l)=>{for(const p of['','dev:']){localStorage.setItem(p+'app_onboarded','1');localStorage.setItem(p+'app_lang',l);}},lang);
  const p=await c.newPage();p.on('pageerror',(e)=>ok(lang+' page error',false,e.message));
  await p.goto(url);await p.waitForFunction(()=>typeof vlogOpen==='function'&&document.getElementById('content'));await p.waitForTimeout(2200);
  await p.evaluate(()=>{const d=document.getElementById('door');if(d)d.remove();enterModule('endofday');});await p.waitForTimeout(500);return p;};
const fits=async(p,n,lang)=>{const x=await p.evaluate((he)=>{const o=[],r=document.querySelector('.vl-sheet');if(!r)return['no page'];
    if(document.documentElement.scrollWidth>innerWidth)o.push('sideways');if(r.scrollWidth>r.clientWidth+1)o.push('sideways inside');if(r.scrollHeight>r.clientHeight+1)o.push('taller by '+(r.scrollHeight-r.clientHeight));
    const all=r.innerText+[...r.querySelectorAll('[aria-label]')].map((e)=>e.getAttribute('aria-label')).join(' ');
    if(!he&&/[\u05d0-\u05ea]/.test(all))o.push('hebrew '+all.match(/.*[\u05d0-\u05ea].*/)[0]);if(/NaN|undefined|\{\w+\}/.test(all))o.push('hole');
    r.querySelectorAll('button,p,b,span,small').forEach((e)=>{const q=e.getBoundingClientRect();if(q.width&&(q.left<-1||q.right>innerWidth+1))o.push('out '+e.className+e.innerText);if(e.tagName==='BUTTON'&&e.scrollWidth>e.clientWidth+2)o.push('cut '+e.innerText);});return o;},lang==='he');ok(n+' fits',!x.length,x);};
const shot=(p,n)=>shots?p.screenshot({path:`${shots}/${n}.png`}):0;
const film=async(p,ms)=>{await p.locator('.vl-shot').tap();await p.waitForTimeout(ms);await p.locator('.vl-shot').tap();await p.waitForSelector('#vl-day .vl-pl video.on');};
const clips=(p)=>p.evaluate(()=>vlogClips(todayStr()));

const day=async()=>{const p=await open('he',390,844);
  await p.locator('#rf-vlog').tap();await p.waitForSelector('.vl-shot');await film(p,2200);
  await p.locator('#vl-day .vl-btn').tap();await p.waitForSelector('.vl-shot');
  ok('a double tap is not a moment',await (async()=>{await p.evaluate(()=>new Promise((r)=>{document.querySelector('.vl-shot').click();setTimeout(()=>{document.querySelector('.vl-shot').click();r();},200);}));await p.waitForTimeout(1500);return (await clips(p)).length===1&&await p.locator('.vl-shot').count()===1;})(),0);
  await film(p,1500);let L=await clips(p);
  ok('two moments, each with its still',L.length===2&&L.every((c)=>c.t&&c.c&&c.size>1000)&&L[0].k!==L[1].k,L);
  ok('the record keeps the old fields',await p.evaluate(()=>{const v=loadVlog(todayStr());return v.k===v.clips[0].k&&Math.abs(v.sec-v.clips[0].sec-v.clips[1].sec)<.01;}),0);
  const seen=new Set();for(let i=0;i<14;i++){seen.add(await p.evaluate(()=>_vlP.i));await p.waitForTimeout(350);}ok('they play one after the other and round again',seen.size===2,[...seen]);
  ok('only two clips are held',await p.evaluate(()=>_vlPls.length===1),0);
  await p.locator('#vl-dishes button').nth(0).tap();await p.waitForTimeout(400);ok('a dish plays its moment',await p.evaluate(()=>_vlP.i===0),0);
  const dl=p.waitForEvent('download',{timeout:4000}).catch(()=>null);await p.evaluate(()=>{navigator.canShare=undefined;});await p.locator('#vl-links button').nth(0).tap();const D=await dl;ok('saved out as a video file',D&&/^olimei-\d{4}-\d\d-\d\d-1\.(mp4|webm)$/.test(D.suggestedFilename()),D&&D.suggestedFilename());
  await p.locator('#vl-links button').nth(1).tap();await p.waitForSelector('#vl-scrub',{timeout:9000});await p.waitForTimeout(1200);await p.locator('.vl-actions .vl-btn').tap();await p.waitForSelector('#vl-day');
  ok('a picture for the calendar',await p.evaluate(()=>!!dayPic(todayStr(),null)),0);
  /* the thirty seconds: 28.5 used, 1.5 left is a full day; 26 used lets four seconds in, and stops by itself */
  await p.evaluate(()=>{const L=vlogClips(todayStr());L[1].sec=30-L[0].sec-2.200;vlogPutClips(todayStr(),L);vlogCam();});await p.waitForSelector('.vl-shot');await p.locator('.vl-shot').tap();await p.waitForSelector('#vl-day',{timeout:6000});
  L=await clips(p);ok('the camera stops when the day is full',L.length===3&&L.reduce((a,c)=>a+c.sec,0)<30.6,L.map((c)=>c.sec));
  ok('a full day offers no more filming',await p.locator('#vl-day .vl-btn').count()===0,0);
  await p.locator('#vl-x').tap();await p.waitForTimeout(300);ok('closed: page, players and camera are gone',await p.evaluate(()=>!document.getElementById('vl-ov')&&!_vlPls.length&&!_vlCamV),0);
  await p.locator('#rf-vlog').tap();ok('a full day opens on itself',await p.locator('#vl-day').count()===1,0);
  for(let i=3;i;i--){await p.locator('#vl-links button').nth(2).tap();await p.locator('.vl-del').tap();await p.waitForTimeout(350);}
  ok('deleted one by one; the picture chosen for the calendar stays',await p.evaluate(()=>!vlogClips(todayStr()).length&&!!loadVlog(todayStr()).cover&&!document.getElementById('vl-ov')),await p.evaluate(()=>loadVlog(todayStr())));await p.context().close();};
const old=async()=>{const p=await open('he',390,844);
  const mk=(ms)=>p.evaluate((ms)=>new Promise((r)=>{const c=document.createElement('canvas');c.width=240;c.height=426;const x=c.getContext('2d');let i=0;const t=setInterval(()=>{x.fillStyle=`hsl(${i++*7},60%,60%)`;x.fillRect(0,0,240,426);},30);const m=new MediaRecorder(c.captureStream(30)),k=[];m.ondataavailable=(e)=>k.push(e.data);m.onstop=()=>{clearInterval(t);window.__b=new Blob(k,{type:m.mimeType});r(1);};m.start();setTimeout(()=>m.stop(),ms);}),ms);
  await mk(1500);
  await p.evaluate(async()=>{const k=await vlogPut(__b);localStorage.setItem('vlog_'+todayStr(),JSON.stringify({k,at:new Date().toISOString(),sec:1.500,size:__b.size}));vlogOpenDay();});await p.waitForTimeout(2600);
  const L=await clips(p);ok('a record from before plays, and gets its still',L.length===1&&L[0].t&&await p.evaluate(()=>_vlP.i===0),L);
  await p.evaluate(()=>vlogCam());await p.waitForSelector('.vl-shot');
  const pick=()=>p.evaluate(()=>{const f=new File([__b],'a.webm',{type:__b.type}),d=new DataTransfer();d.items.add(f);const i=document.querySelector('.vl-bar input');i.files=d.files;i.dispatchEvent(new Event('change'));});
  await pick();await p.waitForSelector('#vl-day',{timeout:9000});ok('a short clip from the gallery becomes a moment',(await clips(p)).length===2,0);
  await p.evaluate(()=>{const L=vlogClips(todayStr());L[1].sec=30-L[0].sec-2.100;vlogPutClips(todayStr(),L);vlogCam();});await p.waitForSelector('.vl-shot');await mk(3600);await pick();await p.waitForSelector('#vl-scrub',{timeout:12000});
  ok('one too long is not kept, and says so',(await clips(p)).length===2&&/ארוך/.test(await p.innerText('#vl-msg')),await p.innerText('#vl-msg'));await shot(p,'he-long');
  /* the film: the days of last month */
  await p.evaluate(()=>{const c=vlogClips(todayStr())[0],m=mrcShift(mrcYm(todayStr()),-1);['-03','-04','-09'].forEach((d,i)=>vlogPutClips(m+d,i===1?[Object.assign({},c,{k:'gone'})]:[c]));window.__m=m;vlogFilmOpen(m);});
  const s=[];for(let i=0;i<40;i++){s.push(await p.innerText('.vl-fr-t b'));await p.waitForTimeout(100);}
  const days=[...new Set(s.filter(Boolean))].map((x)=>parseInt(x));ok('the film walks the days and steps over a clip that is gone',days.join()==='3,9'&&await p.evaluate(()=>_vlP.end),days);
  await p.locator('#vl-x').tap();await p.evaluate(()=>rfTabSet('week'));ok('last month’s film has its row',await p.locator('.vl-filmrow').count()===1,0);
  await p.evaluate(()=>{const a=vlogClips(todayStr())[0];photoGet(a.k).then(()=>0);localStorage.removeItem('vlog_'+todayStr());vlogPutClips(todayStr(),[Object.assign({},a,{k:'lost'})]);vlogOpenDay();});await p.waitForTimeout(700);
  ok('a clip that is not on this phone says so',/לא נמצא/.test(await p.innerText('#vl-msg')),0);await p.context().close();};
const look=async(lang,w,h)=>{const p=await open(lang,w,h),n=`${lang}-${w}x${h}`;
  await p.evaluate(()=>saveDay(todayStr(),{meals:[{kind:'dinner',name:'Wholewheat pasta with roasted vegetables and feta',kcal:600,p:20,c:80,f:15}],water:2}));
  await p.evaluate(()=>{_vlCams=2;});await p.locator('#rf-vlog').tap();await p.waitForSelector('.vl-shot');await p.waitForTimeout(300);await fits(p,n+' camera',lang);await shot(p,n+'-cam');
  await film(p,1200);await p.evaluate(()=>{const c=vlogClips(todayStr())[0],y=todayStr().slice(0,8);c.sec=5;vlogPutClips(todayStr(),[c,c,c,c,c]);vlogPutClips(y+'01',[c]);vlogPutClips(y+'02',[c]);vlogPutClips(mrcShift(mrcYm(todayStr()),-1)+'-05',[c]);vlogPutClips(mrcShift(mrcYm(todayStr()),-1)+'-06',[c]);vlogDay(0);});await p.waitForTimeout(500);
  await fits(p,n+' day',lang);await shot(p,n+'-day');await p.locator('#vl-links button').nth(2).tap();await fits(p,n+' delete',lang);
  await p.evaluate(()=>vlogFilm(mrcYm(todayStr()),'day'));await p.waitForTimeout(700);await fits(p,n+' film',lang);await shot(p,n+'-film');
  await p.locator('#vl-x').tap();await p.locator('#vl-x').tap();await p.waitForTimeout(200);await p.evaluate(()=>document.getElementById('rf-vlog').scrollIntoView({block:'center'}));await shot(p,n+'-home');
  ok(n+' home fits',await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),0);await p.context().close();};
/* the camera's questions come from what happened, never from the day's plan (Asaf, 28 Dec) */
const asks=async()=>{const p=await open('he',390,844);const q=await p.evaluate(()=>{const d=todayStr(),P=window.dpAll;window.dpAll=(x)=>[{w:'פגישה עם רואה חשבון',hour:DAY_ENDS_AT,min:0,src:'day'}];
    saveDay(d,{meals:[{kind:'dinner',name:'פסטה',kcal:600,p:20,c:80,f:15}],water:2});_vlDate=d;const a=vlogAsks();window.dpAll=P;return a;});
  ok('no question from the plan, the others stay',q.length===6&&/פסטה/.test(q[0])&&!q.some((x)=>/רואה חשבון|תוכנית/.test(x)),q);await p.context().close();};
const jobs=[asks,day,old,...'he,en,de,es,fr,it,pt,ja,zh-Hans,zh-Hant,ar'.split(',').map((l)=>()=>look(l,390,844)),()=>look('de',360,640),()=>look('he',375,667),()=>look('ar',360,640)];
await Promise.all([0,1,2].map(async()=>{while(jobs.length)await jobs.shift()().catch((e)=>ok('a walk broke',false,String(e.message).slice(0,300)));}));
await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
