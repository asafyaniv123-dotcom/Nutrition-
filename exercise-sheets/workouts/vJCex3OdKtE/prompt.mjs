// node prompt.mjs <n> - the exact prompt for move n: prod.json's base (head, room, facing, loop sentences) with {POSTURE} filled
//   from posture.json and the equipment sentence that move's posture names (dome up, or the trainer turned over for 1 and 4).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const P = JSON.parse(fs.readFileSync(path.join(D,'prod.json'),'utf8')), S = JSON.parse(fs.readFileSync(path.join(D,'posture.json'),'utf8'));
const n = process.argv[2], s = S[n]; if (!s) throw 'no posture for '+n;
const base = P.prompt.replace(S.bosu_dome_up, '').trim();
// feet (Asaf, 14 Dec): the trainer is barefoot in every move - #9 without this sentence came out in laced sneakers
console.log(base.replace('{POSTURE}', s.text) + ' ' + S[s.bosu] + ' The figure is barefoot, with both bare feet.');
