// usage: node pcheck.cjs <absolute path to a review page .html> - opens it at 390 px: scrollWidth, review-kit boxes, videos, page errors. Needs playwright-core (env PW_CORE = the playwright-core package folder) and Chrome.
const {chromium}=require((process.env.PW_CORE||'C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/node_modules/playwright-core'));
(async()=>{const b=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await b.newPage({viewport:{width:390,height:800}});const errs=[];p.on('pageerror',e=>errs.push(e.message));
await p.goto('file:///'+process.argv[2].replace(/\\/g,'/'));await p.waitForTimeout(1500);
const r=await p.evaluate(()=>({sw:document.documentElement.scrollWidth,boxes:document.querySelectorAll('.rk').length,vids:document.querySelectorAll('video').length}));
await p.click('.rk-b');await p.click('#rk-copy').catch(()=>{});
const bar=await p.evaluate(()=>document.querySelector('#rk-n')&&document.querySelector('#rk-n').textContent);
console.log(JSON.stringify({...r,rejectedCount:bar,errs}));await b.close();})();
