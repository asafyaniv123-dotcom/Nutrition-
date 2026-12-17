// node tools/patches/gate-pool.mjs [--undo] - Asaf, 17 Dec (the L-100 plan): a gate page whose notes say pool:true produces nothing.
//   What he approves there is saved as an 'approved clip' in the pool; production comes later in batches of 5-10, each on its own
//   click 'להפיק את המנה'. The page says so in its words: 'לאשר את הקטע' instead of 'להפיק', the top line and the wave sum reworded.
//   The stored decision is unchanged (yes / no / fix), so every reader of the decisions keeps working. Reverses byte for byte.
import fs from 'fs';
const F = 'tools/sheets/gate-page.mjs', UNDO = process.argv.includes('--undo');
let s = fs.readFileSync(F, 'utf8'); const EOL = s.includes('\r\n') ? '\r\n' : '\n';
const FN = [
  "// the pool page (17 Dec): the same page in the words of approval - nothing on it produces",
  "const POOL_TOP = 'עוד לא הופק כלום, וגם לא יופק מהדף הזה. מה שתאשר כאן נשמר כ\"קטע מאושר\" במאגר. ההפקה במנות של 5 עד 10, רק אחרי לחיצה נפרדת שלך על \"להפיק את המנה\".';",
  "function gatePoolWords(h) {",
  "  return h.replace(/<p class=\"top\">[^<]*<\\/p>/, () => '<p class=\"top\">' + POOL_TOP.replace(/\"/g, '&quot;') + '</p>')",
  "    .replace(/סכום הגל, אם תסמן להפיק את כולם: כ-/g, 'אם כל הקטעים יאושרו ויופקו בהמשך: כ-')",
  "    .replace(/הסכום עובר את היתרה: לא אפיק חלקית בלי אישור שלך/g, 'הסכום עובר את היתרה; הדף הזה לא מפיק, וכל מנה תוצג לך עם הסכום והיתרה לפני שתופק')",
  "    .replace(/להפיק בכל זאת \\(כ-([\\d.]+) קרדיטים\\)/g, 'לאשר בכל זאת (בהפקה: כ-$1 קרדיטים)')",
  "    .replace(/להפיק \\(כ-([\\d.]+) קרדיטים\\)/g, 'לאשר את הקטע (בהפקה: כ-$1 קרדיטים)')",
  "    .replace(/לא להפיק/g, 'לא לאשר').replace(/תסמן להפיק/g, 'תאשר');",
  "}",
  ""].join(EOL);
const E = [["export const TOP = ", FN + "export const TOP = "],
  ["  return { html, verdict, init,", "  return { html: NOTES.pool ? gatePoolWords(html) : html, verdict, init,"]];
for (const [a, b] of E) { const [f, t] = UNDO ? [b, a] : [a, b]; if (s.split(f).length !== 2) { console.error('anchor', f.slice(0, 50)); process.exit(1); } s = s.replace(f, () => t); }
fs.writeFileSync(F, s); console.log(UNDO ? 'undone' : 'applied');
