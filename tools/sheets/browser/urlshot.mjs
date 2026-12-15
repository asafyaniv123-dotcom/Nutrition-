// usage: node urlshot.mjs <url> <out.png> - a screenshot of a live page (Pages or githack) at 390 px. Needs playwright-core (env PW_CORE = a folder whose node_modules has it) and Chrome.
import {createRequire} from 'module';
const pw=createRequire((process.env.PW_CORE||'C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/'))('playwright-core');
const b=await pw.chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
const p=await b.newPage({viewport:{width:430,height:900}});
await p.goto(process.argv[2],{waitUntil:'load',timeout:90000});await p.waitForTimeout(3000);
console.log(JSON.stringify(await p.evaluate(()=>({title:document.title,vids:document.querySelectorAll('video').length,ready:[...document.querySelectorAll('video')].filter(v=>v.readyState>=2).length,imgs:[...document.images].filter(i=>i.naturalWidth>0).length}))));
await p.screenshot({path:process.argv[3]});await b.close();
