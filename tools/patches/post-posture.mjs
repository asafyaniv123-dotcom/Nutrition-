// usage: node tools/patches/post-posture.mjs [--reverse]
// workout-after.mjs: the posture test (ve-pose-check.py test 5, pose-posture.mjs) on the LOOP, and the loop chosen by it (Asaf, 17 Dec
//   18:25, L-l100-w1 20: "תוצאה כזו לא מגיעה אליי ככרטיס"). 20's result was collapsed for its first 2 s and sat exactly like her after;
//   best-rep took its first candidate (0.33-1.71, r 0.2) - the collapsed one - while its second (2.17-3.67, r 0.37) was right.
//   Several reps sent: the candidates in best-rep's order; the loop is the first whose window passes posture and closes (<= 1.2);
//   none -> the first, with the posture failure in why (the products page holds it back). One rep: posture on the loop's keep window.
//   A ball or a BOSU under the body: MediaPipe reads a figure stretched over it as sitting, steadily (L-swissball-alt 1, alt3 1, both
//   approved) - posture is not decided there, the clip is marked for his eye.
import fs from 'node:fs';
const F = 'tools/sheets/workout-after.mjs', REV = process.argv.includes('--reverse');
let s = fs.readFileSync(F, 'utf8'); const NL = s.includes('\r\n') ? '\r\n' : '\n';
const P = [
  [`kb: it.kinds.includes('kettlebell'), alt:`, `kb: it.kinds.includes('kettlebell'), under: it.kinds.some((k) => /^(ball-large|bosu-)/.test(k)), alt:`],
  [`  const cd = B.cands[0] || { a: 0, b: it.sent_s, r: Infinity };
  await veLoop(cd.a.toFixed(3) + '-' + cd.b.toFixed(3), true);`,
   `  // posture on each candidate's own window, in best-rep's order (post-posture.mjs): the first that passes and closes is the loop
  const pc = async (a, b, f) => { await step('ve-pose-check', [path.join(S, 've-pose-check.py'), it.sent, edit, '--json=' + path.join(dir, f), '--moving=' + it.moving.join(','), '--window=' + a.toFixed(3) + ',' + b.toFixed(3)]); return J(f); };
  const postureBad = (c) => (c.why || []).some((w) => w.startsWith('posture'));
  let cd = B.cands[0] || { a: 0, b: it.sent_s, r: Infinity }, ckp = null;
  if (!it.under) for (const [i, c] of B.cands.entries()) { const r_ = await pc(c.a, c.b, \`check-c\${i}.json\`); c.posture = r_.posture; c.posture_ok = !postureBad(r_);
    if (c.posture_ok && c.r <= CLOSED) { cd = c; ckp = r_; break; } if (i === 0) ckp = r_; }
  if (ckp) { ck.verdict = ckp.verdict; ck.why = ckp.why; ck.posture = ckp.posture; fs.writeFileSync(path.join(dir, 'check.json'), JSON.stringify(ckp, null, 1)); }
  if (it.under) { ck.why = [...(ck.why || []), 'posture: not decided - a ball or BOSU under the body (MediaPipe misreads it), for the eye']; if (ck.verdict === 'pass') ck.verdict = 'eye'; }
  await veLoop(cd.a.toFixed(3) + '-' + cd.b.toFixed(3), true);`],
  [`  const best = { ...cd }, tried = B.cands.map((c) => ({ a: c.a, b: c.b, rep_r: c.r }));`, `  const best = { ...cd }, tried = B.cands.map((c) => ({ a: c.a, b: c.b, rep_r: c.r, posture_ok: c.posture_ok, posture: c.posture }));`],
  [`  let tool = 've-loop --target=' + it.len, L = await veLoop();`, `  let tool = 've-loop --target=' + it.len, L = await veLoop();
  if (!it.under) { const kp = (L.keep && L.keep[0]) || [0, it.sent_s];   // posture on the loop's own window (post-posture.mjs)
    await step('ve-pose-check', [path.join(S, 've-pose-check.py'), it.sent, edit, '--json=' + path.join(dir, 'check.json'), '--moving=' + it.moving.join(','), '--window=' + kp.join(',')]);
    const c2 = J('check.json'); ck.verdict = c2.verdict; ck.why = c2.why; ck.posture = c2.posture; }
  else { ck.why = [...(ck.why || []), 'posture: not decided - a ball or BOSU under the body (MediaPipe misreads it), for the eye']; if (ck.verdict === 'pass') ck.verdict = 'eye'; }`],
];
for (const [a, b] of P) { const [x, y] = (REV ? [b, a] : [a, b]).map((z) => z.replace(/\r?\n/g, NL)); const k = s.split(x).length - 1; if (k !== 1) throw new Error(`anchor x${k}: ${x.slice(0, 60)}`); s = s.replace(x, () => y); }
fs.writeFileSync(F, s); console.log(REV ? 'reversed' : 'applied', P.length);
