// node tools/patches/w-vJCex3OdKtE.mjs [--undo] - the BOSU class youtu.be/vJCex3OdKtE into data/workouts.json as a timed
//   follow-along workout (Asaf, 15 Dec: approved on decision.html, dev first). Copied from w-M0nREQKiAdo.mjs. Her class has no
//   warm-up. Main part 30 s work / 5 s rest (the 3guGRzS1oLA pace), in her order, one interval per move and per side, each pulse
//   after its own move on the same demo: 1 x458, 2 x459, 3 x460, 4 x461, 5 (pulses of 4) x461, 7 x462, 8 x463, 9 x464 each side,
//   10 x465, side one: 12 x466, 13 x467, 14 x472 (Asaf, 15 Dec: approved with its splice), 16 x468, 17 (pulses of 16) x468,
//   then 18 = the same six (with 15) on the other side; 19 x469,
//   20 (pulses) x469, 21 x470, 22 (pulses) x470, 23 x471, 24 = 23's demo x471 (Asaf), 25 = 23 and 24 on the other side.
//   6 x473 and 11 (its pulses) x473 after 5; 15 x474 on each side after 14 - at the speeds he picked on fix-speeds.html (15 Dec).
//   Cool-down `cool`, 30 s: 26, the seated straddle fold, as x297 (Asaf).
//   --undo removes it, which must give the file back byte for byte.
import fs from 'node:fs';
const F = 'data/workouts.json', ID = 'w-vJCex3OdKtE';
const raw = fs.readFileSync(F, 'utf8'), J = JSON.parse(raw);
const TAIL = '\n  ]\n}\n', MARK = ',\n    {\n      "id": "' + ID + '"';
if (process.argv.includes('--undo')) { const i = raw.indexOf(MARK); if (i < 0) throw new Error('not there'); fs.writeFileSync(F, raw.slice(0, i) + TAIL); console.log('removed'); process.exit(0); }
if (!raw.endsWith(TAIL)) throw new Error('unexpected file end');
if (J.workouts.some((w) => w.id === ID)) throw new Error('already there');
const side = ['x466', 'x467', 'x472', 'x474', 'x468', 'x468'];
const ex = ['x458', 'x459', 'x460', 'x461', 'x461', 'x473', 'x473', 'x462', 'x463', 'x464', 'x464', 'x465', ...side, ...side,
            'x469', 'x469', 'x470', 'x470', 'x471', 'x471', 'x471', 'x471'];
const cool = ['x297'];
if (ex.some((x) => !x)) throw new Error('a move has no exercise');
const lib = new Set(JSON.parse(fs.readFileSync('data/exercises.json', 'utf8')).exercises.map((e) => e.id));
const missing = [...new Set([...ex, ...cool])].filter((x) => !lib.has(x));
if (missing.length) throw new Error('not in the library: ' + missing.join(' '));
const W2 = {
  t: { he: 'גוף מלא על BOSU למתחילים', en: 'Beginner full body on a BOSU', de: 'Ganzkörper auf dem BOSU für Einsteiger', es: 'Cuerpo completo en BOSU para principiantes', fr: 'Corps complet sur BOSU pour débutants', it: 'Total body su BOSU per principianti', pt: 'Corpo inteiro no BOSU para iniciantes', ja: '初心者向け BOSU で全身', 'zh-Hans': '新手 BOSU 全身训练', 'zh-Hant': '新手 BOSU 全身訓練', ar: 'الجسم كله على BOSU للمبتدئين' },
  d: { he: 'BOSU ומזרן: שלושים ושניים מרווחים של 30 שניות עם 5 שניות מנוחה, בסדר של המאמנת, כל צד בנפרד והפולסים אחרי התרגיל שלהם, ושחרור', en: 'A BOSU and a mat: thirty-two intervals of 30 seconds with 5 seconds of rest, in the trainer’s order, each side on its own and the pulses after their move, and a cool-down', de: 'Ein BOSU und eine Matte: zweiunddreißig Intervalle zu je 30 Sekunden mit 5 Sekunden Pause, in der Reihenfolge der Trainerin, jede Seite für sich und die Pulse nach ihrer Übung, und ein Cool-down', es: 'Un BOSU y una esterilla: treinta y dos intervalos de 30 segundos con 5 segundos de descanso, en el orden de la entrenadora, cada lado por separado y los pulsos después de su ejercicio, y vuelta a la calma', fr: 'Un BOSU et un tapis : trente-deux intervalles de 30 secondes avec 5 secondes de repos, dans l’ordre de la coach, chaque côté à part et les pulsations après leur exercice, et un retour au calme', it: 'Un BOSU e un tappetino: trentadue intervalli da 30 secondi con 5 secondi di recupero, nell’ordine dell’istruttrice, ogni lato a parte e i pulse dopo il loro esercizio, e il defaticamento', pt: 'Um BOSU e um tapete: trinta e dois intervalos de 30 segundos com 5 segundos de descanso, na ordem da instrutora, cada lado separado e os pulsos depois do seu exercício, e volta à calma', ja: 'BOSUとマット：30秒のインターバル32本（休憩5秒、インストラクターの順番どおり、左右は別々に、パルスはそれぞれの種目のあと）、そしてクールダウン', 'zh-Hans': '一个 BOSU 和一张垫子：三十二组30秒间歇（每组之间休息5秒，按教练的顺序，左右分开做，脉冲紧跟在各自的动作之后），最后放松', 'zh-Hant': '一個 BOSU 和一張墊子：三十二組30秒間歇（每組之間休息5秒，按教練的順序，左右分開做，脈衝緊跟在各自的動作之後），最後放鬆', ar: 'BOSU وحصيرة: اثنان وثلاثون فاصلًا مدة كل منها 30 ثانية مع 5 ثوانٍ راحة، بترتيب المدرّبة، كل جانب على حدة والنبضات بعد تمرينها، ثم تهدئة' },
  src: 'https://youtu.be/vJCex3OdKtE',
  timed: { work: 30, rest: 5, blocks: [{ rounds: 1, ex }], cool: { work: 30, rest: 0, ex: cool } },
};
const o = (x) => '{' + Object.entries(x).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(', ') + '}';
const T = W2.timed, txt = MARK + ',\n      "t": ' + o(W2.t) + ',\n      "d": ' + o(W2.d) + ',\n      "src": ' + JSON.stringify(W2.src) +
  ',\n      "timed": {\n        "work": ' + T.work + ', "rest": ' + T.rest + ',\n        "blocks": [\n' + T.blocks.map((b) => '          ' + o(b).replace(/","/g, '", "')).join(',\n') + '\n        ],\n        "cool": ' + o(T.cool).replace(/","/g, '", "') + '\n      },\n      "ex": []\n    }';
const out = raw.slice(0, raw.length - TAIL.length) + txt + TAIL;
JSON.parse(out);
fs.writeFileSync(F, out);
console.log('added', ex.length, 'intervals:', ex.join(' '), '| cool:', cool.join(' '));
