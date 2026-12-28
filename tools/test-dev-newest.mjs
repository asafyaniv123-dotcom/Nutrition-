// test-dev-newest.mjs - a dev page the phone kept from before opens as the newest build, once, at the same address. Serve the repo first:
//   python3 -m http.server 8123 &
import { createRequire } from 'module';
import fs from 'fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const html=fs.readFileSync(new URL('../dev/index.html',import.meta.url),'utf8'),old='Mon, 28 Dec 2026 07:04:00 GMT',now='Mon, 28 Dec 2026 07:40:00 GMT';
const b=await chromium.launch();let bad=0;const ok=(n,v,x)=>{if(!v)bad++;console.log(v?'ok  ':'FAIL',n,v?'':JSON.stringify(x));};
const run=async(name,path,stuck,want)=>{const c=await b.newContext({serviceWorkers:'block'}),p=await c.newPage();let docs=0;
  await p.route((u)=>!/localhost/.test(u.host),(r)=>r.abort());
  await p.route((u)=>u.pathname==='/dev/',(r)=>{const q=r.request();if(q.method()==='HEAD')return r.fulfill({status:200,headers:{'Last-Modified':now},body:''});
    if(q.resourceType()==='document')docs++;return r.fulfill({status:200,contentType:'text/html',headers:{'Last-Modified':docs>1&&!stuck?now:old},body:html});});
  await p.goto('http://localhost:8123'+path);await p.waitForTimeout(7000);
  const s=await p.evaluate(()=>({try:window.__TRY__&&__TRY__.go,at:location.search}));ok(name,docs===want&&s.try==='vlog',{docs,...s});await c.close();};
await Promise.all([run('an old page becomes the new one, on the same screen','/dev/?try=vlog',false,2),run('a site that keeps answering with the old one is not asked for ever','/dev/?try=vlog',true,2)]);
await b.close();console.log(bad?bad+' failed':'all passed');process.exit(bad?1:0);
