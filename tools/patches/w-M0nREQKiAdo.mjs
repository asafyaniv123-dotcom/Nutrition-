// node tools/patches/w-M0nREQKiAdo.mjs [--undo] - the band workout youtu.be/M0nREQKiAdo into data/workouts.json as a timed
//   follow-along workout (Asaf, 15 Dec: approved, dev first). Copied from w-AnYl6Nk9GOA.mjs. Her main part, 45 s work / 15 s rest,
//   in her order, each move twice or once per side: 1 x318, 2 x456 (approved 15 Dec on its re-loop), 3 x448, 5 x449, 6 x450, 8 x451, 9 x232, 10 x452, 11 x453, 13 x91,
//   15 x454; 4, 12 and 14 were rejected, and 7 waits for his yes on its own loop (add it then, after 6). The
//   finisher is `end`, 30 s with no rest: f1 x455, f2 x354, f4 x195 (f3 rejected). Her warm-up (w1 x446, w3 x447 ...) and
//   cool-down are not in it: the player has one work/rest pair for the blocks and one for the finisher, no third.
//   --undo removes it, which must give the file back byte for byte.
import fs from 'node:fs';
const F = 'data/workouts.json', ID = 'w-M0nREQKiAdo';
const raw = fs.readFileSync(F, 'utf8'), J = JSON.parse(raw);
const TAIL = '\n  ]\n}\n', MARK = ',\n    {\n      "id": "' + ID + '"';
if (process.argv.includes('--undo')) { const i = raw.indexOf(MARK); if (i < 0) throw new Error('not there'); fs.writeFileSync(F, raw.slice(0, i) + TAIL); console.log('removed'); process.exit(0); }
if (!raw.endsWith(TAIL)) throw new Error('unexpected file end');
if (J.workouts.some((w) => w.id === ID)) throw new Error('already there');
const M = { 1: 'x318', 2: 'x456', 3: 'x448', 5: 'x449', 6: 'x450', 8: 'x451', 9: 'x232', 10: 'x452', 11: 'x453', 13: 'x91', 15: 'x454' };
const ex = [1, 2, 3, 5, 6, 8, 9, 10, 11, 13, 15].flatMap((n) => [M[n], M[n]]);
const fin = ['x455', 'x354', 'x195'];
if (ex.some((x) => !x)) throw new Error('a move has no exercise');
const lib = new Set(JSON.parse(fs.readFileSync('data/exercises.json', 'utf8')).exercises.map((e) => e.id));
const missing = [...new Set([...ex, ...fin])].filter((x) => !lib.has(x));
if (missing.length) throw new Error('not in the library: ' + missing.join(' '));
const W2 = {
  t: { he: 'גוף מלא עם גומייה', en: 'Full body with a band', de: 'Ganzkörper mit Band', es: 'Cuerpo completo con banda', fr: 'Corps complet à l’élastique', it: 'Total body con elastico', pt: 'Corpo inteiro com elástico', ja: 'バンドで全身', 'zh-Hans': '弹力带全身训练', 'zh-Hant': '彈力帶全身訓練', ar: 'الجسم كله بشريط المقاومة' },
  d: { he: 'גומייה ארוכה ומזרן: אחד-עשר תרגילים של 45 שניות עם 15 שניות מנוחה, כל אחד פעמיים או פעם לכל צד, בסדר של המאמנת, ובסוף שלושה תרגילי סיום של 30 שניות ברצף', en: 'A long band and a mat: eleven moves of 45 seconds with 15 seconds of rest, each one twice or once per side, in the trainer’s order, then a finisher of three 30-second moves back to back', de: 'Ein langes Band und eine Matte: elf Übungen zu je 45 Sekunden mit 15 Sekunden Pause, jede zweimal oder einmal pro Seite, in der Reihenfolge der Trainerin, danach ein Finisher aus drei 30-Sekunden-Übungen direkt hintereinander', es: 'Una banda larga y una esterilla: once ejercicios de 45 segundos con 15 segundos de descanso, cada uno dos veces o una por lado, en el orden de la entrenadora, y al final tres ejercicios de 30 segundos seguidos', fr: 'Un long élastique et un tapis : onze exercices de 45 secondes avec 15 secondes de repos, chacun deux fois ou une fois par côté, dans l’ordre de la coach, puis un finisher de trois exercices de 30 secondes enchaînés', it: 'Un elastico lungo e un tappetino: undici esercizi da 45 secondi con 15 secondi di recupero, ognuno due volte o una per lato, nell’ordine dell’istruttrice, poi un finale di tre esercizi da 30 secondi uno dopo l’altro', pt: 'Um elástico longo e um tapete: onze exercícios de 45 segundos com 15 segundos de descanso, cada um duas vezes ou uma por lado, na ordem da instrutora, e no fim três exercícios de 30 segundos seguidos', ja: 'ロングバンドとマット：45秒の種目を11個、休憩15秒。各種目を2回、または左右1回ずつ、インストラクターの順番どおりに。最後に30秒の種目3つを続けて', 'zh-Hans': '一根长弹力带和一张垫子：十一个45秒动作，每个之间休息15秒，每个做两次或每侧一次，按教练的顺序，最后连续做三个30秒的收尾动作', 'zh-Hant': '一條長彈力帶和一張墊子：十一個45秒動作，每個之間休息15秒，每個做兩次或每側一次，按教練的順序，最後連續做三個30秒的收尾動作', ar: 'شريط مقاومة طويل وحصيرة: أحد عشر تمرينًا مدة كل منها 45 ثانية مع 15 ثانية راحة، كل تمرين مرتين أو مرة لكل جانب، بترتيب المدرّبة، ثم ختام من ثلاثة تمارين مدة كل منها 30 ثانية متتالية' },
  src: 'https://youtu.be/M0nREQKiAdo',
  timed: { work: 45, rest: 15, blocks: [{ rounds: 1, ex }], end: { work: 30, rest: 0, ex: fin } },
};
const o = (x) => '{' + Object.entries(x).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(', ') + '}';
const T = W2.timed, txt = MARK + ',\n      "t": ' + o(W2.t) + ',\n      "d": ' + o(W2.d) + ',\n      "src": ' + JSON.stringify(W2.src) +
  ',\n      "timed": {\n        "work": ' + T.work + ', "rest": ' + T.rest + ',\n        "blocks": [\n' + T.blocks.map((b) => '          ' + o(b).replace(/","/g, '", "')).join(',\n') + '\n        ],\n        "end": ' + o(T.end).replace(/","/g, '", "') + '\n      },\n      "ex": []\n    }';
const out = raw.slice(0, raw.length - TAIL.length) + txt + TAIL;
JSON.parse(out);
fs.writeFileSync(F, out);
console.log('added', ex.length, 'intervals:', ex.join(' '), '| finisher:', fin.join(' '));
