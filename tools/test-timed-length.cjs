// node test-timed-length.cjs <dev url with ?try=fitness> [builds per case] - the timed workout fills the minutes chosen (2 Jan 2027): every length, level and
//   four sets of equipment; prints the real minutes, and BAD: a muscle over its limit, a repeated exercise, two in a row for one group, a jump after circuit A.
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:390,height:797}});p.on('pageerror',e=>console.log('ERR',e.message));
await p.goto(process.argv[2]);await p.waitForTimeout(3500);
console.log(await p.evaluate(async(N)=>{await new Promise(r=>exLoad(r));const o=[],bad={};let n=0,t0=performance.now();
const EQ={none:['mat','chair'],body:[],db:['mat','db','bench'],gym:TMZ_EQ.map(x=>x[0])};
for(const q in EQ)for(const lvl of ['easy','mid','hard']){let s=q+' '+lvl+': ';for(let m=10;m<=90;m+=5){let a=[];for(let i=0;i<N;i++){n++;const k=tmzPick({min:m,lvl,eq:EQ[q],back:{}});const P=tmzPlan(k);a.push(P.secs/60);
 const c=tmzCount(k,-1,-1),B=x=>{bad[q+lvl+m+' '+x]=(bad[q+lvl+m+' '+x]||0)+1;};
 for(const z in c.d){const co=m>=35&&/בטן|אלכסונים/.test(z);if(c.d[z]>(co?9:6))B('direct '+z+c.d[z]);if(!co&&c.d[z]+(c.h[z]||0)>(m>=35?12:11))B('sum '+z);}
 const ids=[...k.warm,...k.cool,...k.circ.flatMap(C=>C.st)].map(exDemoId);if(new Set(ids).size<ids.length-(k.circ.length>3?8:0))B('dup');
 k.circ.forEach((C,ci)=>{C.st.forEach((e,j)=>{const g=e.st?'mob':TMZ_LOW[e.id]?'low':TMZ_GRP[tmzPrim(e)],f=C.st[(j+1)%C.st.length];if(f!==e&&!e.st&&!f.st&&!TMZ_LOW[f.id]&&g===TMZ_GRP[tmzPrim(f)])B('row '+e.n+'/'+f.n);if(m>=35&&ci&&tmzJump(e))B('jump');});if(m>=35&&C.st.length<5)B('stations '+ci+':'+C.sl.join());});
 if(P.names.length!==P.gt.part.length||P.names.includes(undefined))B('hole');}
 const lo=Math.min(...a),hi=Math.max(...a);s+=m+'>'+lo.toFixed(0)+(hi-lo>.9?'-'+hi.toFixed(0):'')+' ';}o.push(s);}
o.push('ms each '+((performance.now()-t0)/n).toFixed(1));
const k=tmzPick({min:60,lvl:'mid',eq:['mat','chair'],back:{}});o.push('W '+k.warm.map(e=>e.n).join(', '));k.circ.forEach(C=>o.push(C.R+'x '+C.st.map((e,i)=>C.sl[i]+':'+e.n).join(', ')));o.push('C '+k.cool.map(e=>e.n).join(', ')+' brk '+k.brk);
return o.join('\n')+'\nBAD '+JSON.stringify(bad).slice(0,2500);},+process.argv[3]||3));
await b.close();})();
