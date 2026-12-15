// usage: node srv.cjs <repo-root> [port=8765] - a static server for the repo, as Pages serves it (/Nutrition-/ stripped, ranges for mp4), so dev/ can be walked locally.
const http=require('http'),fs=require('fs'),path=require('path');const root=process.argv[2],port=+process.argv[3]||8765;
const T={'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.mp4':'video/mp4','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.svg':'image/svg+xml','.css':'text/css','.woff2':'font/woff2'};
http.createServer((q,r)=>{let p=decodeURIComponent(q.url.split('?')[0]);if(p.startsWith('/Nutrition-'))p=p.slice(11);if(p.endsWith('/'))p+='index.html';const f=path.join(root,p);
if(!f.startsWith(path.resolve(root))||!fs.existsSync(f)||fs.statSync(f).isDirectory()){r.writeHead(404);return r.end();}
const st=fs.statSync(f),rg=q.headers.range,ty=T[path.extname(f)]||'application/octet-stream';
if(rg){const m=/bytes=(\d*)-(\d*)/.exec(rg);const a=+m[1]||0,b=m[2]?+m[2]:st.size-1;r.writeHead(206,{'Content-Type':ty,'Content-Range':`bytes ${a}-${b}/${st.size}`,'Accept-Ranges':'bytes','Content-Length':b-a+1});fs.createReadStream(f,{start:a,end:b}).pipe(r);}
else{r.writeHead(200,{'Content-Type':ty,'Content-Length':st.size,'Accept-Ranges':'bytes'});fs.createReadStream(f).pipe(r);}}).listen(port,'127.0.0.1',()=>console.log('up',port));
