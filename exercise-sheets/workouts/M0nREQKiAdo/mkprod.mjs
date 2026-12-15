// node mkprod.mjs -> prod.json: the moves Asaf approved on clips.html (15 Dec: all but 4, 12, 14, f3) that need a NEW demo - 7 (x185),
//   9 (x232) and 13 (x91) already have one and are never touched. Per move: the range, the sent length, the factor back to her pace,
//   the paid duration, the reference, the moving joints and the loop rule (f1: ve-loop with in-between frames at the seam).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const P = JSON.parse(fs.readFileSync(path.join(D,'posture.json'),'utf8'));
const RG = JSON.parse(fs.readFileSync(path.join(D,'ranges.json'),'utf8'));
const items = Object.keys(P).map(id => { const m = JSON.parse(fs.readFileSync(path.join(D,'ve',id,'range.json'),'utf8'));
  const [s,e] = m.rg, len = +(e-s).toFixed(2);
  return {n:id, en:P[id].en, start:s, end:e, len, r:RG[id].r, sent:m.sent, factor:+(len/m.sent).toFixed(4),
    duration:Math.max(4, Math.ceil(m.sent-0.01)), est:8, ref:P[id].ref, moving:P[id].moving, forceLoop:!!P[id].forceLoop, dir:'ve/'+id}; });
fs.writeFileSync(path.join(D,'prod.json'), JSON.stringify({items},null,1));
console.log(items.map(i=>`${i.n} len ${i.len} sent ${i.sent} f ${i.factor} d ${i.duration} ${i.ref}`).join('\n'), '\ntotal', items.length*8);
