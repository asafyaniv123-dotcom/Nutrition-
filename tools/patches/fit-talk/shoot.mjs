import { createRequire } from 'module';import fs from 'fs';const { chromium } = createRequire('/home/user/nutrition-/x.js')('playwright');
const V=process.argv[2]==='video';
const b=await chromium.launch();const c=await b.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,locale:'he-IL',timezoneId:'Asia/Jerusalem',isMobile:true,hasTouch:true,serviceWorkers:'block'});
const p=await c.newPage();p.on('pageerror',e=>console.log('ERR',e.message));await p.route(u=>!/localhost/.test(u.host),r=>r.abort());
await p.goto('http://localhost:8124/dev/index.html?try=fitness');await p.waitForTimeout(3500);
await p.addStyleTag({content:fs.readFileSync('ftk.css','utf8')+'\n[id*=dev-badge]{display:none!important}.tap{position:fixed;z-index:9999;width:54px;height:54px;margin:-27px;border-radius:50%;background:rgba(240,169,46,.4);box-shadow:0 0 0 2px rgba(240,169,46,.7)}'});
await p.addScriptTag({content:fs.readFileSync('rise.js','utf8')+fs.readFileSync('talk.js','utf8')});
await p.evaluate(()=>{const find=(a)=>exAll().find(x=>x.id===a).n;const now=Date.now();
 const mk=(d,w)=>({date:d,name:'אימון חזה',duration:51,exercises:[['x1',w[0],[10,9,8]],['x6',w[1],[10,10,10]],['x2',w[2],[10,9,9]]].map(([i,kg,r])=>({name:find(i),targetReps:10,targetSets:3,sets:r.map(n=>({weight:kg,reps:n,rpe:null}))}))});
 localStorage.setItem('greet_name','אסף');const A=mk(now-5*864e5,[60,20,22.5]),B=mk(now-60000,[62.5,20,22.5]);B.hard=4;B.feel=4;saveWorkoutLog([A,B]);
 _fitSummaryEntry=B;fsqStart(B);_fsq.i=fsqSteps(B).length-1;_fitView='summary';renderFitness();window.scrollTo(0,0);
 [...document.body.children].forEach(d=>{if(/^DEV|^דוגמה/.test(d.textContent))d.style.display='none';});});
await p.evaluate(()=>{const t=document.querySelector('.wsq-talk'),s=document.querySelector('.ws-act');s.before(t);t.style.marginTop='16px';});
await p.waitForTimeout(1500);
if(!V){
 await p.screenshot({path:'s1.png'});
 await p.locator('.wsq-talk').tap();await p.waitForTimeout(2600);await p.screenshot({path:'s2.png'});
 let n=2;for(const k of ['rest','next','food']){n++;await p.evaluate(k=>{ftkGo(k,[...document.querySelectorAll('.ftk-o')].find(x=>x.getAttribute('onclick').includes(k)));},k);await p.waitForTimeout(2600);await p.screenshot({path:`s${n}.png`});await p.evaluate(()=>{_ftk.at='';ftkDraw();});await p.waitForTimeout(500);}
 await p.evaluate(()=>{_ftk.at='pain';ftkDraw();});await p.waitForTimeout(2200);await p.screenshot({path:'s6.png'});
 console.log(await p.evaluate(()=>[...new Set([...document.querySelectorAll('.ftk *,#hdr-title')].map(e=>getComputedStyle(e).fontFamily))].join('|')+' overflow '+(document.documentElement.scrollWidth>390)));
}else{
 /* every frame is drawn at its own moment: page timers and CSS transitions are both stepped by hand */
 fs.rmSync('fr',{recursive:true,force:true});fs.mkdirSync('fr');
 const cl=p.clock;await cl.pauseAt(new Date(Date.now()+2000));let n=0;
 await p.evaluate(()=>{window.__an=new Map();window.__st=(ms)=>{document.getAnimations().forEach(a=>{if(!(a instanceof CSSTransition))return;if(!__an.has(a)){a.pause();a.currentTime=0;__an.set(a,0);return;}const t=__an.get(a)+ms;__an.set(a,t);const end=a.effect.getComputedTiming().endTime;if(t>=end)a.finish();else a.currentTime=t;});};});
 const run=async(ms)=>{for(let t=0;t<ms;t+=33){await cl.runFor(33);await p.evaluate(()=>__st(33));await p.screenshot({path:`fr/${String(n++).padStart(4,'0')}.jpg`,type:'jpeg',quality:92});}};
 const tap=async(sel,js)=>{const r=await p.locator(sel).first().boundingBox();await p.evaluate(([x,y])=>{const d=document.createElement('div');d.className='tap';d.style.left=x+'px';d.style.top=y+'px';document.body.appendChild(d);},[r.x+r.width/2,r.y+r.height/2]);await run(260);await p.evaluate(()=>document.querySelector('.tap').remove());await p.evaluate(js);};
 await run(900);await tap('.wsq-talk',()=>fitTalk(_fitSummaryEntry,document.querySelector('.wsq-talk')));await run(2900);
 await tap('.ftk-o',()=>document.querySelector('.ftk-o').click());await run(3000);
}
await b.close();
