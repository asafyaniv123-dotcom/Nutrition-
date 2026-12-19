// node tmz-sound.cjs <url> <minutes> <out.json> [--lock=<s>] - sound-run.cjs for the TIMED workout (20 Dec, before the release): WebKit as an iPhone 13,
//   real time; the fitness tab, 'אימון על זמן', mat + dumbbells, 'להתחיל' -> the preview -> 'להתחיל'; logs per interval every tone and voice.
const { webkit, devices } = require('C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/node_modules/playwright-core');
const fs=require('fs');const [url,mins,out]=process.argv.slice(2);const real=true;const lockA=process.argv.find(a=>a.startsWith('--lock='));
(async()=>{const b=await webkit.launch();const c=await b.newContext({...devices['iPhone 13']});const p=await c.newPage();
 const errs=[];p.on('pageerror',e=>errs.push(String(e)));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 await p.addInitScript(()=>{window.__ev=[];const L=(k,x)=>{let at=null;try{at=window.wtAt&&window._wtPlan?wtAt((window._wtPaused||Date.now())-window._wtFrom):null}catch(e){}
   window.__ev.push({t:Date.now(),k,x,idx:at&&at.idx,ph:at&&at.phase,left:at&&at.left,ctx:window._snd&&window._snd.state});};
  const A=window.AudioContext||window.webkitAudioContext;if(A){const o=A.prototype.createOscillator;A.prototype.createOscillator=function(){L('tone');return o.apply(this,arguments)};
   const s=A.prototype.createBufferSource;A.prototype.createBufferSource=function(){L('clip');return s.apply(this,arguments)};}
  if(window.speechSynthesis){const sp=speechSynthesis.speak.bind(speechSynthesis);speechSynthesis.speak=function(u){L('tts',u.text);return sp(u)};}
  window.__L=L;});
 if(!real)await p.clock.install();
 await p.goto(url);await p.waitForTimeout(3000);if(!real)await p.clock.runFor(3000);
 // the real path: the buttons she taps (the dev sign-up gate removed on the page, never answered)
 const unDoor=()=>p.evaluate(()=>{const d=document.getElementById('door');if(d)d.remove();try{asetClose()}catch(e){}});
 await unDoor();await p.evaluate((m)=>{localStorage.setItem('fit_tmz',JSON.stringify({min:+m,lvl:'mid',eq:['mat','db']}));enterModule('fitness');},mins);await p.waitForTimeout(800);await unDoor();
 await p.evaluate(()=>fitStartSheet());await p.waitForTimeout(400);
 await p.locator('#fss-ov button',{hasText:'אימון על זמן'}).first().click();await p.waitForTimeout(600);
 await p.locator('.tmz-go').click();await p.waitForTimeout(2500);
 const prev=await p.evaluate(()=>({n:_tmzPrev.circ.map(C=>C.st.length+'x'+C.R).join('+'),secs:tmzPlan(_tmzPrev).secs}));
 await p.locator('.tmzp .tmz-go').click();await p.waitForTimeout(800);
 const how='buttons; preview '+prev.n+', '+Math.round(prev.secs/60)+' min; plan '+await p.evaluate(()=>_wtPlan?_wtPlan.names.length+' intervals':'none');
 await p.evaluate(()=>{const W=(n,k)=>{const f=window[n];if(typeof f!=='function')return;window[n]=function(){__L(k||n,[...arguments].join(' '));return f.apply(this,arguments)}};
   W('wtSound','sound');W('wtCue','voice');W('gtSpeak','voice-next');W('gtSayNext','say-next');
   __L('env',JSON.stringify({AC:!!(window.AudioContext||window.webkitAudioContext),TTS:!!window.speechSynthesis,snd:sndOn(),aud:gtAud()}));});
 console.log('start:',how);
 const tot=(+mins+8)*60*1000, step=5000;let locked=false;const lockAt=lockA?+lockA.split('=')[1]*1000:-1;
 for(let t=0;t<tot;t+=step){ if(real)await p.waitForTimeout(step);else await p.clock.runFor(step);
   if(lockAt>=0&&t>=lockAt&&!locked){locked=true;await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>true});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'hidden'});document.dispatchEvent(new Event('visibilitychange'));__L('LOCK')});
     if(real)await p.waitForTimeout(20000);else await p.clock.runFor(20000);
     await p.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,get:()=>false});Object.defineProperty(document,'visibilityState',{configurable:true,get:()=>'visible'});document.dispatchEvent(new Event('visibilitychange'));__L('UNLOCK')});t+=20000;}
   const st=await p.evaluate(()=>({plan:!!window._wtPlan,fin:window._wtPlan&&_wtPlan.fin}));if(!st.plan||st.fin)break; }
 const ev=await p.evaluate(()=>window.__ev);fs.writeFileSync(out,JSON.stringify({how,errs,ev},null,0));
 // per exercise: was there a tone and a voice
 const by={};for(const e of ev){if(e.idx==null)continue;(by[e.idx]=by[e.idx]||{s:[],v:[]});if(e.k==='sound')by[e.idx].s.push(e.x);if(/^voice/.test(e.k))by[e.idx].v.push(e.x.slice(0,24));}
 console.log('errors:',errs.slice(0,5));console.log('ctx states:',[...new Set(ev.map(e=>e.ctx))]);
 console.log('env',(ev.find(e=>e.k==='env')||{}).x);for(const e of ev)if(/LOCK/.test(e.k))console.log(e.k,'at idx',e.idx);console.log('idx | sounds | voice');for(const i of Object.keys(by).sort((a,b)=>a-b))console.log(String(i).padStart(3),'|',by[i].s.join(','),'|',by[i].v.join(','));
 await b.close();})();
