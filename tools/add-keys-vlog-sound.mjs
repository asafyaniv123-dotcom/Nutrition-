// node tools/add-keys-vlog-sound.mjs - the vlog says there is no sound before it films (28 Dec)
import fs from 'fs';
const K=['בלי קול','לצלם בלי קול'];
const A={en:['No sound','Film without sound'],de:['Ohne Ton','Ohne Ton filmen'],es:['Sin sonido','Grabar sin sonido'],fr:['Sans son','Filmer sans son'],it:['Senza audio','Filma senza audio'],pt:['Sem som','Filmar sem som'],ja:['音なし','音なしで撮る'],'zh-Hans':['无声音','不录声音直接拍'],'zh-Hant':['無聲音','不錄聲音直接拍'],ar:['بدون صوت','التصوير بدون صوت']};
for(const l in A){const f=`data/lang/${l}.json`,raw=fs.readFileSync(f,'utf8'),ind=(raw.match(/\n( +)"/)||[0,'  '])[1].length,d=JSON.parse(raw);
  K.forEach((k,i)=>{d[k]=A[l][i];});fs.writeFileSync(f,JSON.stringify(d,null,ind)+(raw.endsWith('\n')?'\n':''));}
