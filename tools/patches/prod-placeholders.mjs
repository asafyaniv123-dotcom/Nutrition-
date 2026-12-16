// node tools/patches/prod-placeholders.mjs [--reverse] - 16 Dec, with the gym equipment: the prod stage filled only {HOLD}, so a
//   bench / cable sentence ({POS}: flat or incline, the pulley's height) or a machine sentence ({MACHINE}: which machine) would have
//   gone to the model with the braces in it. notes.pos[n] and notes.machine[n] fill them; prod refuses a move without them, and
//   refuses any prompt that still holds a '{'.
import fs from 'node:fs';
const rev = process.argv.includes('--reverse'), f = 'tools/sheets/workout-after.mjs';
const reps = [
  [`        return ((notes.count || {})[n] === 2 && e.sentence_two ? e.sentence_two : e.sentence).replace('{HOLD}', hold); }).filter(Boolean).join(' ');`,
   `        const s0 = ((notes.count || {})[n] === 2 && e.sentence_two ? e.sentence_two : e.sentence), pos = (notes.pos || {})[n], mach = (notes.machine || {})[n];
        if (s0.includes('{POS}') && !pos) miss.push(\`notes.pos["\${n}"]: where the \${k} is (bench: flat / incline at 30 degrees; cable: the pulley's height), positive\`);
        if (s0.includes('{MACHINE}') && !mach) miss.push(\`notes.machine["\${n}"]: which machine, as in the source (e.g. "seated leg press machine")\`);
        return s0.replace('{HOLD}', hold).replace('{POS}', pos || '').replace('{MACHINE}', mach || ''); }).filter(Boolean).join(' ');`],
  [`      const neg = (posture + ' ' + eq).match(NEGATIVE);`,
   `      if (/[{}]/.test(prompt)) miss.push(\`\${n}: a placeholder left in the prompt: \${prompt.match(/\\{[^}]*\\}/) || '{'}\`);
      const neg = (posture + ' ' + eq).match(NEGATIVE);`],
];
let s = fs.readFileSync(f, 'utf8'); const crlf = s.includes('\r\n'); if (crlf) s = s.replace(/\r\n/g, '\n');
for (const [a, b] of rev ? [...reps].reverse() : reps) { const [x, y] = rev ? [b, a] : [a, b]; const k = s.split(x).length - 1;
  if (k !== 1) throw new Error('anchor found ' + k + ' times: ' + x.slice(0, 80)); s = s.replace(x, () => y); }
fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s); console.log((rev ? 'reversed ' : 'patched ') + f);
