// node ltr-words-walk.cjs <dev url> <shot tag> - the dictionary arrives while the door is up: the home button and the tabs are in the reader's language, and a link that leads on points on (2 Jan).
const {chromium,devices}=require('playwright');const fs=require('fs');const url=process.argv[2],tag=process.argv[3];
(async()=>{const b=await chromium.launch();let bad=0;
for(const [l,loc] of [['de','de-DE'],['en','en-US'],['ja','ja-JP'],['ar','ar-EG'],['he','he-IL']])for(const how of ['first','saved']){
const want=l==='he'?'בית':JSON.parse(fs.readFileSync(__dirname+'/../../../../data/lang/'+l+'.json'))['בית'];
const c=await b.newContext({...devices['iPhone 13'],deviceScaleFactor:1,locale:loc,timezoneId:'Europe/Berlin',serviceWorkers:'block'});await c.route(u=>!/localhost/.test(u.host),r=>r.abort());
const p=await c.newPage();if(how==='saved')await p.addInitScript(l=>{for(const P of ['dev:',''])for(const [k,v] of [['app_onboarded','1'],['home_tour_done','1'],['app_lang',l]])try{Storage.prototype.setItem.call(localStorage,P+k,v);}catch(e){}},l);
await p.goto(url);await p.waitForTimeout(2500);
const r=await p.evaluate(()=>{const d=!!document.getElementById('door');try{bkaGateClose();}catch(e){}const e=document.getElementById('door');e&&e.remove();enterModule('fitness');const b=[...document.querySelectorAll('button')].find(b=>/asetLater|asetClose|asetSkip/.test(b.getAttribute('onclick')||''));b&&b.click();return d;});await p.waitForTimeout(900);
const o=await p.evaluate(()=>{const e=[...document.querySelectorAll('button')].find(b=>/'weekly-plan'/.test(b.getAttribute('onclick')||'')&&/[‹›]/.test(b.textContent));return{dir:document.documentElement.dir,home:document.querySelector('.hdr-hm span').textContent,link:e&&e.textContent,he:[...document.querySelectorAll('[data-t]')].filter(e=>/[\u05d0-\u05ea]/.test(e.textContent)).length};});
const ok=o.home===want&&/›$/.test(o.link||'');if(!ok)bad++;console.log(ok?'ok  ':'FAIL',l,how,'door',r,JSON.stringify(o));
await p.evaluate(()=>{const e=document.querySelector('.as-in');let x=e;while(x&&getComputedStyle(x).position!=='fixed')x=x.parentElement;(x||e)&&(x||e).remove();});if(how==='saved')await p.screenshot({path:'/tmp/ar-'+tag+'-'+l+'.png',clip:{x:0,y:0,width:390,height:240}});await c.close();}
await b.close();console.log(bad?'FAILED '+bad:'ALL PASS')})()
