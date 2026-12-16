// node tools/patches/pilot-fill.mjs [--reverse] - L-opex-puregym, 16 Dec: Asaf asked for barbell 2 and bench 1 as pilots; the gate
//   gave barbell 1 and bench 0, though 9 (Good Morning, barbell) and 10 (Elevated Hip Thrust, bench) have ranges that close and joints
//   that move - neither is 'close to the body', a swing or overhead, the three categories of the kettlebell pilot. A slot the
//   categories leave empty is now filled from the producible moves of that kind, in list order.
import fs from 'node:fs';
const F = 'tools/sheets/workout.mjs', REV = process.argv.includes('--reverse');
const a = "    out[kind] = pick.slice(0, EQ.kinds[kind].pilot_moves || 3);";
const b = "    for (const it of pool_) if (pick.filter((p) => !p.exists).length < (EQ.kinds[kind].pilot_moves || 3) && !taken.has(it.n)) { taken.add(it.n); pick.push({ n: it.n, cat: 'other', he: 'תנועה אחרת עם הציוד' }); }\n" + a;
let s = fs.readFileSync(F, 'utf8'); const [x, y] = REV ? [b, a] : [a, b];
if (s.split(x).length !== 2) throw new Error('anchor: ' + (s.split(x).length - 1)); s = s.replace(x, y); fs.writeFileSync(F, s); console.log(REV ? 'reversed' : 'applied');
