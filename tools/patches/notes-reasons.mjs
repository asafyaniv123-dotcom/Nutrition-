// node tools/patches/notes-reasons.mjs [--undo] - review-notes.mjs keeps the quick reasons of the swipe mode (Asaf, 17 Dec: 'לא' opens
//   reasons - caption, loop, cut, wrong kit, too fast, incomplete, a demo exists - and they route the exercise back) and the fix mark,
//   word for word beside the note. Without it the repo would hold the note and lose the reasons. Reverses byte for byte.
import fs from 'fs';
const F = 'tools/sheets/review-notes.mjs', UNDO = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8');
const A = "decision: v && v.no ? 'לא' : 'כן', note,", B = "decision: v && v.no ? 'לא' : 'כן', ...(v && v.fix ? { fix: true } : {}), ...(v && Array.isArray(v.tags) && v.tags.length ? { reasons: v.tags } : {}), note,";
const [f, t] = UNDO ? [B, A] : [A, B]; if (s.split(f).length !== 2) { console.error('anchor'); process.exit(1); }
fs.writeFileSync(F, s.replace(f, () => t)); console.log(UNDO ? 'undone' : 'applied');
