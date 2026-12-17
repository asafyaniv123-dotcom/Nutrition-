// node tools/patches/ship-patterns.mjs [--undo] - workout-ship writes the movement pattern of every row it adds (17 Dec: x491-x500
//   reached the library without pt and add-patterns --check failed on 10 rows - session 1 found it). Before the split: patterns-record
//   (exercise-sheets/patterns.json from the tags) then add-patterns (pt on the rows) and its --check. Reverses byte for byte.
import fs from 'fs';
const F = 'tools/sheets/workout-ship.mjs', UNDO = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8'); const EOL = s.includes('\r\n') ? '\r\n' : '\n';
const A = "// 4 ─ split and the language check" + EOL + "execFileSync('node', ['tools/split-exercises.mjs'], { stdio: 'inherit' });";
const B = "// 4 ─ the movement pattern on every new row, then split and the language check" + EOL +
  "execFileSync('node', ['tools/sheets/patterns-record.mjs'], { stdio: 'inherit' });" + EOL +
  "execFileSync('node', ['tools/add-patterns.mjs'], { stdio: 'inherit' });" + EOL +
  "execFileSync('node', ['tools/add-patterns.mjs', '--check'], { stdio: 'inherit' });" + EOL +
  "execFileSync('node', ['tools/split-exercises.mjs'], { stdio: 'inherit' });";
const [from, to] = UNDO ? [B, A] : [A, B];
if (s.split(from).length !== 2) { console.error('anchor not found once'); process.exit(1); }
fs.writeFileSync(F, s.replace(from, () => to)); console.log(UNDO ? 'undone' : 'applied');
