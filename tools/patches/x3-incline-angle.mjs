// node tools/patches/x3-incline-angle.mjs - the incline bench press (x3) says the angle its demo shows: 30 to 45 degrees, in 11 languages (27 Dec).
//   Hebrew and English in the build's sources, all eleven in data/exercises.json (x3 only). Then: split-exercises.mjs. Reversed and compared before writing.
import fs from 'node:fs';
const T = {
 he: [['הגדר את הספסל ל־30 מעלות בערך — לא יותר.', 'הגדר את הספסל ל־30 עד 45 מעלות.'], ['שיפוע של 45 מעלות ומעלה — התרגיל הופך ללחיצת כתפיים.', 'שיפוע של יותר מ־45 מעלות — התרגיל הופך ללחיצת כתפיים.']],
 en: [['Set the bench to about 30 degrees — no more.', 'Set the bench to 30 to 45 degrees.'], ['An incline of 45 degrees or more — the movement becomes a shoulder press.', 'An incline of more than 45 degrees — the movement becomes a shoulder press.']],
 de: [['Stell die Bank auf etwa 30 Grad ein – nicht mehr.', 'Stell die Bank auf 30 bis 45 Grad ein.'], ['Eine Neigung von 45 Grad oder mehr – die Bewegung wird zum Schulterdrücken.', 'Eine Neigung von mehr als 45 Grad – die Bewegung wird zum Schulterdrücken.']],
 es: [['Pon el banco a unos 30 grados, no más.', 'Pon el banco entre 30 y 45 grados.'], ['Una inclinación de 45 grados o más: el movimiento se convierte en un press de hombros.', 'Una inclinación de más de 45 grados: el movimiento se convierte en un press de hombros.']],
 fr: [['Règle le banc à environ 30 degrés — pas plus.', 'Règle le banc entre 30 et 45 degrés.'], ['Une inclinaison de 45 degrés ou plus — le mouvement devient un développé épaules.', 'Une inclinaison de plus de 45 degrés — le mouvement devient un développé épaules.']],
 it: [['Regola la panca a circa 30 gradi, non di più.', 'Regola la panca tra 30 e 45 gradi.'], ["Un'inclinazione di 45 gradi o più: il movimento diventa una distensione per le spalle.", "Un'inclinazione di più di 45 gradi: il movimento diventa una distensione per le spalle."]],
 pt: [['Ajuste o banco a cerca de 30 graus — não mais que isso.', 'Ajuste o banco entre 30 e 45 graus.'], ['Inclinação de 45 graus ou mais — o movimento vira um desenvolvimento de ombros.', 'Inclinação de mais de 45 graus — o movimento vira um desenvolvimento de ombros.']],
 ja: [['ベンチの角度を約30度に設定します。それ以上にはしません。', 'ベンチの角度を30〜45度に設定します。'], ['角度が45度以上になり、ショルダープレスになってしまう。', '角度が45度を超えて、ショルダープレスになってしまう。']],
 'zh-Hans': [['把凳子调到约 30 度，不要更高。', '把凳子调到 30 至 45 度。'], ['上斜角度达到 45 度或更高，动作变成了肩推。', '上斜角度超过 45 度，动作变成了肩推。']],
 'zh-Hant': [['把椅背調到約 30 度，不要更高。', '把椅背調到 30 至 45 度。'], ['傾斜角度 45 度以上，動作會變成肩推。', '傾斜角度超過 45 度，動作會變成肩推。']],
 ar: [['اضبط المقعد على 30 درجة تقريبًا، لا أكثر.', 'اضبط المقعد بين 30 و45 درجة.'], ['ميل بزاوية 45 درجة أو أكثر، فيصبح التمرين ضغط أكتاف.', 'ميل بزاوية تزيد على 45 درجة، فيصبح التمرين ضغط أكتاف.']] };
const one = (s, a, b, f) => { if (s.split(a).length !== 2) throw new Error(`${f}: ${s.split(a).length - 1} times: ${a}`); return s.replace(a, () => b); };
const out = {};
for (const [f, l] of [['tools/exercise-howto.mjs', 'he'], ['tools/exercise-howto-en.mjs', 'en']]) { let s = fs.readFileSync(f, 'utf8'); for (const [a, b] of T[l]) s = one(s, a, b, f); out[f] = s; }
const F = 'data/exercises.json', raw = fs.readFileSync(F, 'utf8'), i = raw.indexOf('{"id":"x3",'), k = raw.indexOf('{"id":"x4",'); if (i < 0 || k < i) throw new Error('x3 not found');
let x = raw.slice(i, k), y; for (const l in T) for (const [a, b] of T[l]) x = one(x, a, b, l); y = x; for (const l in T) for (const [a, b] of T[l]) y = one(y, b, a, l);
if (y !== raw.slice(i, k)) throw new Error('does not reverse'); out[F] = raw.slice(0, i) + x + raw.slice(k); JSON.parse(out[F]);
for (const f in out) fs.writeFileSync(f, out[f]); console.log('x3: 22 lines in 11 languages');
