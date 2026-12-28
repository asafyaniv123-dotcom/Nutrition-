// node rfm-inline-walk.cjs <app url> <out dir> [locale] - 'לזכור' on the screen itself, and recording where the recogniser is deaf (Asaf, 27 Dec).
//   As an iPhone 13 home-screen app whose recogniser starts and hears nothing (bugs.webkit.org 321436), with a stand-in recorder and /transcribe:
//   types, records, adds while recording, a failed send and its retry, silence, a redraw, starting the summary, next, home. Not a real iPhone.
const {chromium,devices}=require('playwright');const [url,out,lang='he-IL']=process.argv.slice(2);require('fs').mkdirSync(out,{recursive:true});
(async()=>{const b=await chromium.launch();let fails=0;const ok=(c,m)=>{console.log((c?'PASS ':'FAIL ')+m);if(!c)fails++;};
const c=await b.newContext({...devices['iPhone 13'],locale:lang,timezoneId:'Asia/Jerusalem',serviceWorkers:'block',hasTouch:true});
await c.addInitScript(()=>{for(const k of ['','dev:']){localStorage.setItem(k+'app_onboarded','1');localStorage.setItem(k+'dct_miss','2|'+Date.now());}
 Object.defineProperty(navigator,'standalone',{value:true});
 window.webkitSpeechRecognition=window.SpeechRecognition=function(){window.__sr=(window.__sr||0)+1;this.start=()=>{};this.stop=()=>{};};
 window.__rec=[];
 const md={getUserMedia:async()=>({getAudioTracks:()=>[],getTracks:()=>[{stop(){window.__off=(window.__off||0)+1;}}]})};Object.defineProperty(navigator,'mediaDevices',{value:md});
 window.MediaRecorder=class{constructor(s,o){this.o=o;this.mimeType='audio/mp4';this.state='inactive';window.__rec.push(this);}static isTypeSupported(t){return t==='audio/mp4';}
  start(){this.state='recording';}stop(){this.state='inactive';setTimeout(()=>{this.ondataavailable({data:new Blob(['abcdef'],{type:'audio/mp4'})});this.onstop();},30);}};});
const says=[],bodies=[];let mode='ok',delay=500;
await c.route(/workers\.dev/,async r=>{if(!/transcribe/.test(r.request().url()))return r.abort();bodies.push(r.request().postDataJSON());await new Promise(x=>setTimeout(x,delay));if(mode==='fail')return r.fulfill({status:502,body:'{}'});r.fulfill({json:{text:mode==='empty'?'':says.shift()||'?'}});});
const p=await c.newPage(),errs=[];p.on('pageerror',e=>errs.push(String(e)));await p.goto(url);await p.waitForTimeout(1500);
await p.evaluate(()=>{const d=document.getElementById('door');if(d)d.remove();try{asetClose();}catch(e){}enterModule('endofday');});await p.waitForTimeout(700);
const shot=n=>p.screenshot({path:out+'/'+n+'.png'}),val=()=>p.inputValue('#rfm-in'),W=()=>p.evaluate(()=>rfmLoad(todayStr()).map(x=>x.w));
await shot('0-screen');ok(await p.locator('#rfm-in').isVisible()&&!(await p.locator('.rf-mem').count()),'the box is on the screen, no tile');
ok(!(await p.locator('.rfm-add .rfm-b').isVisible()),'no add button while the box is empty');
const ord=await p.evaluate(()=>['.rf-next','#rfm','#rf-vlog'].map(s=>Math.round(document.querySelector(s).getBoundingClientRect().top)));ok(ord[0]<ord[1]&&ord[1]<ord[2],'order '+ord);
await p.locator('#rfm-in').tap();await p.keyboard.type('היום');
says.push('ישבנו בסטארבקס.','ודיברנו שם על הטיול.');
// 28 Dec: the yes to the AI comes before the microphone opens: a no opens nothing
await p.locator('#rfm-mic').tap();await p.waitForTimeout(300);ok(await p.locator('#aic').isVisible()&&await p.evaluate(()=>!window.__rec.length),'asks before the microphone opens');await shot('2-consent');
await p.locator('#aic .rf-ghost').tap();await p.waitForTimeout(400);ok(await p.evaluate(()=>!window.__rec.length&&!document.querySelector('.dct.on')),'a no opens nothing');
await p.locator('#rfm-mic').tap();await p.waitForTimeout(300);await p.locator('#aic .olp-cta').tap();await p.waitForTimeout(900);await p.evaluate(()=>document.getElementById('rfm').scrollIntoView({block:'center'}));await shot('1-listening');
const strip=await p.evaluate(()=>{const q=s=>document.querySelector(s).getBoundingClientRect(),a=q('.dct-live:not(.dct-dbg)'),t=q('.rfm-tools'),i=q('#rfm-in');return a.top>=i.bottom-1&&a.bottom<=t.top+1;});ok(strip,'the listening line covers neither the words nor the buttons');
ok(await p.evaluate(()=>!window.__sr&&window.__rec.length===1),'it records, the deaf recogniser is not started');
await p.locator('#rfm-mic').tap();await p.waitForTimeout(200);await shot('2-writing');await p.waitForTimeout(900);ok(await val()==='היום ישבנו בסטארבקס.','first: '+await val());
await p.locator('#rfm-mic').tap();await p.waitForTimeout(200);await p.locator('.rfm-add .rfm-b').tap();await p.waitForTimeout(1000);
ok(JSON.stringify(await W())===JSON.stringify(['היום ישבנו בסטארבקס. ודיברנו שם על הטיול.'])&&await val()==='','add while recording waits for the words: '+JSON.stringify(await W()));
ok(bodies.every(b=>b.mime==='audio/m4a'&&b.mode==='prose'&&b.data),'what was sent: '+JSON.stringify(bodies[0]));
mode='fail';await p.locator('#rfm-mic').tap();await p.waitForTimeout(150);await p.locator('#rfm-mic').tap();await p.waitForTimeout(3300);await shot('3-failed');
ok(await p.locator('.dct-live.bad').count()===1,'a failed send says so');mode='ok';says.push('נעה התקשרה.');await p.locator('.dct-live.bad').tap();await p.waitForTimeout(900);ok(await val()==='נעה התקשרה.','tapping sends the same recording again');
mode='empty';await p.locator('#rfm-mic').tap();await p.waitForTimeout(150);await p.locator('#rfm-mic').tap();await p.waitForTimeout(900);ok(await val()==='נעה התקשרה.'&&!(await p.locator('.dct-live:not(.dct-dbg)').count()),'silence changes nothing');mode='ok';
// a draft outlives a redraw and the tabs
await p.evaluate(()=>{rfTabSet('week');rfTabSet('today');});ok(await val()==='נעה התקשרה.','the draft outlives the tabs');
// draw again while recording
says.push('וצחקנו.');await p.locator('#rfm-mic').tap();await p.waitForTimeout(150);await p.evaluate(()=>renderReflectHome());await p.waitForTimeout(900);ok(await p.locator('#rfm-mic.on').count()===1,'still listening after a redraw');await p.locator('#rfm-mic').tap();await p.waitForTimeout(900);ok(await val()==='נעה התקשרה. וצחקנו.','redrawn: '+await val());
// starting the summary while recording keeps it
says.push('וזהו.');await p.locator('#rfm-mic').tap();await p.waitForTimeout(150);await p.evaluate(()=>rfStart(todayStr(),1));await p.waitForTimeout(1000);ok((await W())[1]==='נעה התקשרה. וצחקנו. וזהו.'&&!(await p.locator('#rfm-in').count()),'starting the summary: '+JSON.stringify(await W()));
// a question of the evening: next waits, and the words land in that question
await p.evaluate(()=>{_rfView='step';_rfStage=1;var S=rfSteps();_rfStep=S.findIndex(q=>q.id==='moment');renderReflect();});await p.waitForTimeout(1200);
const hasMic=await p.evaluate(()=>{const t=document.getElementById('rf-in');return !!(t&&t._dct);});ok(hasMic,'the evening question has its microphone');
if(hasMic){says.push('הקפה בבוקר.');await p.evaluate(()=>document.getElementById('rf-in')._dct.click());await p.waitForTimeout(200);await p.evaluate(()=>rfNext());await p.waitForTimeout(1200);const m=await p.evaluate(()=>[loadSummary(todayStr()).moment,_rfStep]);ok(m[0]==='הקפה בבוקר.','next waits for the words: '+m);}
// home while recording a moment
await p.evaluate(()=>{_rfView='home';renderReflect();});await p.waitForTimeout(400);
says.push('בדרך הביתה.');await p.evaluate(()=>document.getElementById('rfm-mic').click());await p.waitForTimeout(200);await p.evaluate(()=>goHome());await p.waitForTimeout(1200);ok((await W()).includes('בדרך הביתה.'),'home waits: '+(await W()).length+' moments');
await p.evaluate(()=>enterModule('endofday'));await p.waitForTimeout(700);await p.evaluate(()=>{const t=todayStr();document.getElementById('rfm').scrollIntoView({block:'start'});scrollBy(0,-120);});await shot('4-moments');
await p.evaluate(()=>{saveSummary(todayStr(),{date:todayStr(),done:true,mood:4,moment:'x'});renderReflectHome();scrollTo(0,0);});await p.waitForTimeout(700);await p.screenshot({path:out+'/5-done.png',fullPage:true});
ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'no sideways scroll');ok(!errs.length,'errors '+errs);
await b.close();console.log(fails?fails+' FAILED':'ALL PASS');process.exit(fails?1:0);})();
