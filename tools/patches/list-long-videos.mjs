// node tools/patches/list-long-videos.mjs [--reverse] - Asaf, 16 Dec, the list's three one-minute machine videos (23-25): "find a
//   continuous stretch of one whole repetition, no talking to the camera, no camera cut; if there is one it goes in as usual,
//   otherwise mark 'no clean stretch' and do not produce". In a list the range search covers the WHOLE longest uncut shot (up to
//   60 s), not its middle 15 s, so a minute of explaining does not hide the repetitions; and a list video longer than 30 s whose
//   range moves no joint, or does not close (r > 1.2), is 'אין קטע נקי' - never pre-approved, never produced.
import fs from 'node:fs';
const rev = process.argv.includes('--reverse'), f = 'tools/sheets/workout.mjs';
const reps = [
  [`    const c = (a + b) / 2, w = Math.min(b - a, alt ? 24 : 15), A =`, `    const c = (a + b) / 2, w = Math.min(b - a, alt ? 24 : LIST ? 60 : 15), A =`],
  [`  if (r.hold && !joints.length) why.push(`,
   `  const mv = structure.moves.find((x) => x.n === it.n);
  if (LIST && mv && mv.len > 30 && (!joints.length || r.best.r > 1.2)) return [...why, \`אין קטע נקי: בסרטון של \${Math.round(mv.len)} ש' לא נמצאה חזרה שלמה אחת ברצף, בלי חיתוך ועם תנועה (r \${r.best.r}, מפרקים זזים: \${joints.join(',') || 'אין'}) - לא מופק\`];
  if (r.hold && !joints.length) why.push(`],
];
let s = fs.readFileSync(f, 'utf8'); const crlf = s.includes('\r\n'); if (crlf) s = s.replace(/\r\n/g, '\n');
for (const [a, b] of rev ? [...reps].reverse() : reps) { const [x, y] = rev ? [b, a] : [a, b]; const k = s.split(x).length - 1;
  if (k !== 1) throw new Error('anchor found ' + k + ' times: ' + x.slice(0, 80)); s = s.replace(x, () => y); }
fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s); console.log((rev ? 'reversed ' : 'patched ') + f);
