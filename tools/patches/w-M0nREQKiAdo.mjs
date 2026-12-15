// node tools/patches/w-M0nREQKiAdo.mjs [--undo] - the band workout youtu.be/M0nREQKiAdo into data/workouts.json as a timed
//   follow-along workout (Asaf, 15 Dec: approved, dev first). Copied from w-AnYl6Nk9GOA.mjs. Four parts, each at her pace:
//   warm-up `warm`, 30 s with no rest: w1 x446, w3 x447, w5 x341 (each side), w6 x376 - w2, w4 and w7 were rejected;
//   main part 45 s work / 15 s rest, in her order, each move twice or once per side: 1 x318, 2 x456, 3 x448, 5 x449, 6 x450,
//   7 x457, 8 x451, 9 x232, 10 x452, 11 x453, 13 x91, 15 x454 - 4, 12 and 14 were rejected;
//   finisher `end`, 30 s with no rest: f1 x455, f2 x354, f4 x195 (f3 rejected);
//   cool-down `cool`, 30 s with no rest: c1 x374, c2 x272, c3 x278, c2 and c3 on the other side, c4 x268 (c5 is lying down).
//   warm and cool are read by fwlTimedPlan / fwlTimedRows since tools/patches/fwl-warm-cool.mjs.
//   --undo removes it, which must give the file back byte for byte.
import fs from 'node:fs';
const F = 'data/workouts.json', ID = 'w-M0nREQKiAdo';
const raw = fs.readFileSync(F, 'utf8'), J = JSON.parse(raw);
const TAIL = '\n  ]\n}\n', MARK = ',\n    {\n      "id": "' + ID + '"';
if (process.argv.includes('--undo')) { const i = raw.indexOf(MARK); if (i < 0) throw new Error('not there'); fs.writeFileSync(F, raw.slice(0, i) + TAIL); console.log('removed'); process.exit(0); }
if (!raw.endsWith(TAIL)) throw new Error('unexpected file end');
if (J.workouts.some((w) => w.id === ID)) throw new Error('already there');
const M = { 1: 'x318', 2: 'x456', 3: 'x448', 5: 'x449', 6: 'x450', 7: 'x457', 8: 'x451', 9: 'x232', 10: 'x452', 11: 'x453', 13: 'x91', 15: 'x454' };
const ex = [1, 2, 3, 5, 6, 7, 8, 9, 10, 11, 13, 15].flatMap((n) => [M[n], M[n]]);
const fin = ['x455', 'x354', 'x195'];
const warm = ['x446', 'x447', 'x341', 'x341', 'x376'], cool = ['x374', 'x272', 'x278', 'x272', 'x278', 'x268'];
if (ex.some((x) => !x)) throw new Error('a move has no exercise');
const lib = new Set(JSON.parse(fs.readFileSync('data/exercises.json', 'utf8')).exercises.map((e) => e.id));
const missing = [...new Set([...warm, ...ex, ...fin, ...cool])].filter((x) => !lib.has(x));
if (missing.length) throw new Error('not in the library: ' + missing.join(' '));
const W2 = {
  t: { he: 'גוף מלא עם גומייה', en: 'Full body with a band', de: 'Ganzkörper mit Band', es: 'Cuerpo completo con banda', fr: 'Corps complet à l’élastique', it: 'Total body con elastico', pt: 'Corpo inteiro com elástico', ja: 'バンドで全身', 'zh-Hans': '弹力带全身训练', 'zh-Hant': '彈力帶全身訓練', ar: 'الجسم كله بشريط المقاومة' },
  d: { he: 'גומייה ארוכה ומזרן: חימום של 30 שניות לתרגיל, שנים-עשר תרגילים של 45 שניות עם 15 שניות מנוחה, כל אחד פעמיים או פעם לכל צד, בסדר של המאמנת, שלושה תרגילי סיום ברצף, ושחרור', en: 'A long band and a mat: a warm-up of 30 seconds a move, twelve moves of 45 seconds with 15 seconds of rest, each one twice or once per side, in the trainer’s order, a finisher of three moves back to back, and a cool-down', de: 'Ein langes Band und eine Matte: Aufwärmen mit 30 Sekunden pro Übung, zwölf Übungen zu je 45 Sekunden mit 15 Sekunden Pause, jede zweimal oder einmal pro Seite, in der Reihenfolge der Trainerin, ein Finisher aus drei Übungen direkt hintereinander und ein Cool-down', es: 'Una banda larga y una esterilla: calentamiento de 30 segundos por ejercicio, doce ejercicios de 45 segundos con 15 segundos de descanso, cada uno dos veces o una por lado, en el orden de la entrenadora, tres ejercicios finales seguidos y vuelta a la calma', fr: 'Un long élastique et un tapis : un échauffement de 30 secondes par exercice, douze exercices de 45 secondes avec 15 secondes de repos, chacun deux fois ou une fois par côté, dans l’ordre de la coach, un finisher de trois exercices enchaînés et un retour au calme', it: 'Un elastico lungo e un tappetino: riscaldamento di 30 secondi a esercizio, dodici esercizi da 45 secondi con 15 secondi di recupero, ognuno due volte o una per lato, nell’ordine dell’istruttrice, un finale di tre esercizi uno dopo l’altro e il defaticamento', pt: 'Um elástico longo e um tapete: aquecimento de 30 segundos por exercício, doze exercícios de 45 segundos com 15 segundos de descanso, cada um duas vezes ou uma por lado, na ordem da instrutora, três exercícios finais seguidos e volta à calma', ja: 'ロングバンドとマット：1種目30秒のウォームアップ、45秒の種目を12個（休憩15秒、各種目2回または左右1回ずつ、インストラクターの順番どおり）、続けて行う3種目のフィニッシャー、そしてクールダウン', 'zh-Hans': '一根长弹力带和一张垫子：每个动作30秒的热身，十二个45秒动作（每个之间休息15秒，每个做两次或每侧一次，按教练的顺序），连续三个收尾动作，最后放松', 'zh-Hant': '一條長彈力帶和一張墊子：每個動作30秒的熱身，十二個45秒動作（每個之間休息15秒，每個做兩次或每側一次，按教練的順序），連續三個收尾動作，最後放鬆', ar: 'شريط مقاومة طويل وحصيرة: إحماء مدة كل تمرين فيه 30 ثانية، واثنا عشر تمرينًا مدة كل منها 45 ثانية مع 15 ثانية راحة، كل تمرين مرتين أو مرة لكل جانب، بترتيب المدرّبة، ثم ختام من ثلاثة تمارين متتالية، ثم تهدئة' },
  src: 'https://youtu.be/M0nREQKiAdo',
  timed: { work: 45, rest: 15, warm: { work: 30, rest: 0, ex: warm }, blocks: [{ rounds: 1, ex }], end: { work: 30, rest: 0, ex: fin }, cool: { work: 30, rest: 0, ex: cool } },
};
const o = (x) => '{' + Object.entries(x).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(', ') + '}';
const T = W2.timed, txt = MARK + ',\n      "t": ' + o(W2.t) + ',\n      "d": ' + o(W2.d) + ',\n      "src": ' + JSON.stringify(W2.src) +
  ',\n      "timed": {\n        "work": ' + T.work + ', "rest": ' + T.rest + ',\n        "warm": ' + o(T.warm).replace(/","/g, '", "') + ',\n        "blocks": [\n' + T.blocks.map((b) => '          ' + o(b).replace(/","/g, '", "')).join(',\n') + '\n        ],\n        "end": ' + o(T.end).replace(/","/g, '", "') + ',\n        "cool": ' + o(T.cool).replace(/","/g, '", "') + '\n      },\n      "ex": []\n    }';
const out = raw.slice(0, raw.length - TAIL.length) + txt + TAIL;
JSON.parse(out);
fs.writeFileSync(F, out);
console.log('added', ex.length, 'intervals:', ex.join(' '), '| finisher:', fin.join(' '), '| warm:', warm.join(' '), '| cool:', cool.join(' '));
