// node summary-days.cjs <out> [lang] [strong,plain,weak,first,same,gap,body,tread,treadlow] - the summary of several example days, whole page (29 Dec)
const { chromium }=require('playwright'),fs=require('fs');const [out,lang='he',only='']=process.argv.slice(2);fs.mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();
const one=async(k)=>{const c=await b.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,deviceScaleFactor:2});
await c.addInitScript((l)=>{for(const p of ['','dev:']){localStorage.setItem(p+'app_onboarded','1');localStorage.setItem(p+'app_lang',l);localStorage.setItem(p+'greet_name',l==='he'?'אסף':'Alex');}},lang);
const p=await c.newPage();p.on('pageerror',e=>console.log(k,'ERROR',e.message));await p.goto(''+(process.env.URL||'http://localhost:8123/dev/')+'');await p.waitForTimeout(3300);
await p.evaluate(()=>{window.fitTalk=()=>{};window.beemPR=()=>{};document.querySelectorAll('#door,#splash').forEach(d=>d.remove());enterModule('fitness');});await p.waitForTimeout(900);
await p.evaluate(()=>{try{asetClose();}catch(e){}[...document.body.children].forEach(d=>{if(/^DEV/.test(d.textContent))d.style.opacity=0;});beemKit();});
await p.evaluate(()=>new Promise(r=>exLoad(r)));
await p.evaluate((k)=>{const D=864e5,now=Date.now(),nm=id=>exAll().find(e=>e.id===id).n,N=_t('אימון חדש');
const X=(L)=>L.map(([id,w,r,q])=>({name:nm(id),targetSets:r.length,targetReps:10,warm:[],sets:r.map((x,i)=>({weight:Array.isArray(w)?w[i]:w,reps:x,rpe:q?q[i]:null}))}));
const W=(d,m,L,n)=>({date:now-d*D,name:n||N,duration:m,exercises:X(L)});let L=[];
const base=[W(26,50,[['x128',67.5,[10,9,8]],['x1',55,[10,10,9]],['x41',45,[10,10,10]]]),W(21,51,[['x128',70,[10,9,8]],['x1',57.5,[9,9,8]],['x41',50,[8,8,8]]]),W(16,49,[['x128',70,[10,10,10]],['x1',57.5,[10,10,9]],['x41',50,[10,9,8]]]),W(9,50,[['x128',75,[9,8,8]],['x1',60,[8,8,8]],['x41',50,[10,9,8]]]),W(4,48,[['x128',75,[10,10,8]],['x1',60,[10,9,8]],['x41',50,[10,9,8]]]),W(1.5,40,[['x1',50,[12,12,12]]],'חזה')];
if(k==='strong')L=[...base,W(0,52,[['x128',80,[10,10,9],[7,8,9]],['x1',62.5,[10,10,10],[7,7.5,8]],['x41',50,[10,10,10],[7,7.5,8]]])];
if(k==='plain')L=[...base,W(0,55,[['x128',75,[10,10,8],[7,8,9]],['x1',60,[10,8,6],[8,9,9.5]],['x41',50,[10,10,8],[7,8,8]]])];
if(k==='weak')L=[...base,W(0,44,[['x128',70,[10,8,8],[8,9,9]],['x1',57.5,[9,8,6],[8,9,9.5]],['x41',50,[8,8,7],[8,8,9]]])];
if(k==='first')L=[W(0,42,[['x128',40,[10,10,10]],['x1',[30,35,35],[12,10,9]],['x41',30,[10,10,10]]])];
if(k==='tread'||k==='treadlow'){const T=(d,v,h,g,n)=>{const q=[['w',300,4.5,0]];for(let i=0;i<n;i++){q.push(['h',60,h,g]);if(i<n-1)q.push(['e',60,v,0]);}q.push(['c',240,4,0]);const secs=q.reduce((a,x)=>a+x[1],0),dist=Math.round(q.reduce((a,x)=>a+x[1]*x[2]/3.6,0)/10)*10;return {date:now-d*D,name:_t('הליכה מהירה'),duration:Math.round(secs/60),tread:{w:0,s:0,secs,c:0,q},exercises:[{name:nm('x211'),targetSets:1,targetReps:0,warm:[],sets:[{mins:Math.round(secs/60),dist}]}]};};
L=[T(20,4.5,5.2,2,6),T(15,4.5,5.4,3,6),T(9,4.6,5.5,3,7),T(3,4.6,5.6,4,7),k==='tread'?T(0,4.8,6,4,8):T(0,4.5,5.2,2,5)];}
if(k==='body'){const B=(id,r)=>({name:nm(id),targetSets:3,targetReps:12,warm:[],sets:r.map(x=>({weight:0,reps:x}))});const ps=exAll().find(e=>/שכיבות סמיכה/.test(e.n)).id;const M=(d,r,h)=>({date:now-d*D,name:'בית',duration:20,exercises:[B(ps,r),B('x148',h)]});L=[M(12,[10,8,7],[30,30]),M(8,[12,9,8],[35,30]),M(4,[12,11,9],[40,35]),M(0,[15,12,10],[45,40])];}
if(k==='gap')L=[...base.slice(0,2),W(0,45,[['x128',65,[10,9,8]],['x1',55,[8,8,8]],['x41',45,[10,9,8]]])].map((x,i)=>i<2?{...x,date:x.date}:x);
if(k==='same')L=[...base,W(0,48,[['x128',75,[10,10,8]],['x1',60,[10,9,8]],['x41',50,[10,9,8]]])];
saveWorkoutLog(L);fitEndShow(L[L.length-1]);},k);
await p.waitForTimeout(5200);await p.screenshot({path:out+'/'+k+'-top.png'});
await p.evaluate(()=>scrollTo(0,99999));await p.waitForTimeout(1200);await p.evaluate(async()=>{for(let y=0;y<4000;y+=500){scrollTo(0,y);await new Promise(r=>setTimeout(r,200));}scrollTo(0,0);});
if(k==='strong'){await p.screenshot({path:out+'/z.png'});}await p.waitForTimeout(1800);const h=await p.evaluate(()=>document.documentElement.scrollHeight);await p.setViewportSize({width:390,height:h-60});await p.waitForTimeout(700);await p.screenshot({path:out+'/'+k+'.png'});const y=await p.evaluate(()=>{const m=document.querySelector('.fsq-m');return m?m.getBoundingClientRect().top+scrollY-9:0;});fs.writeFileSync(out+'/'+k+'.y',String(y));if(k==='plain'){await p.locator('details.fsa-r > summary').nth(1).tap();await p.waitForTimeout(1200);await p.screenshot({path:out+'/open.png',clip:{x:0,y:0,width:390,height:500}});}console.log(k,h,await p.evaluate(()=>document.documentElement.scrollWidth));await c.close();};
await Promise.all((only?only.split(','):['strong','plain','weak','same','tread','treadlow']).map(one));await b.close();})();
