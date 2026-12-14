// node tools/patches/w-AnYl6Nk9GOA.mjs [--undo] - the ab workout youtu.be/AnYl6Nk9GOA into data/workouts.json as a timed
//   follow-along workout (Asaf, 14 Dec: all approved, dev first). Copied from w-3guGRzS1oLA.mjs. Her twenty moves of 30 s with
//   no rest, in her order, one block: 1-6 x434-x439, 7 x185 (Reverse Crunch, in the library), 9 x440, 11 x441, 12 x442,
//   14 x443, 15 x444, 17 x445, 19 x196 (Hollow Hold), 20 x192 (Plank); a repeat plays the move it repeats (8 = 3, 16 = 6,
//   18 = 7) and a second side its first (10 = 9, 13 = 12). --undo removes it, which must give the file back byte for byte.
import fs from 'node:fs';
const F = 'data/workouts.json', ID = 'w-AnYl6Nk9GOA';
const raw = fs.readFileSync(F, 'utf8'), J = JSON.parse(raw);
const TAIL = '\n  ]\n}\n', MARK = ',\n    {\n      "id": "' + ID + '"';
if (process.argv.includes('--undo')) { const i = raw.indexOf(MARK); if (i < 0) throw new Error('not there'); fs.writeFileSync(F, raw.slice(0, i) + TAIL); console.log('removed'); process.exit(0); }
if (!raw.endsWith(TAIL)) throw new Error('unexpected file end');
if (J.workouts.some((w) => w.id === ID)) throw new Error('already there');
const id = { 1: 'x434', 2: 'x435', 3: 'x436', 4: 'x437', 5: 'x438', 6: 'x439', 7: 'x185', 9: 'x440', 11: 'x441', 12: 'x442', 14: 'x443', 15: 'x444', 17: 'x445', 19: 'x196', 20: 'x192' };
for (const [n, of] of [[8, 3], [16, 6], [18, 7], [10, 9], [13, 12]]) id[n] = id[of];
const ex = Array.from({ length: 20 }, (_, i) => id[i + 1]);
if (ex.some((x) => !x)) throw new Error('a move has no exercise');
const lib = new Set(JSON.parse(fs.readFileSync('data/exercises.json', 'utf8')).exercises.map((e) => e.id));
const missing = [...new Set(ex)].filter((x) => !lib.has(x));
if (missing.length) throw new Error('not in the library: ' + missing.join(' '));
const W2 = {
  t: { he: 'בטן - 10 דקות בלי הפסקה', en: 'Abs - 10 minutes, no breaks', de: 'Bauch - 10 Minuten ohne Pause', es: 'Abdominales - 10 minutos sin pausa', fr: 'Abdos - 10 minutes sans pause', it: 'Addominali - 10 minuti senza pause', pt: 'Abdômen - 10 minutos sem pausa', ja: '腹筋 - 休憩なしの10分', 'zh-Hans': '腹肌 - 10分钟不间断', 'zh-Hant': '腹肌 - 10分鐘不間斷', ar: 'البطن - 10 دقائق بلا توقف' },
  d: { he: 'רק מזרן: עשרים תרגילים של 30 שניות ברצף, בסדר של המאמנת, מכפיפות בטן ועד פלאנק', en: 'Just a mat: twenty moves of 30 seconds back to back, in the trainer’s order, from crunches to a plank', de: 'Nur eine Matte: zwanzig Übungen zu je 30 Sekunden direkt hintereinander, in der Reihenfolge der Trainerin, von Crunches bis zur Plank', es: 'Solo una esterilla: veinte ejercicios de 30 segundos seguidos, en el orden de la entrenadora, de los crunches a la plancha', fr: 'Juste un tapis : vingt exercices de 30 secondes enchaînés, dans l’ordre de la coach, des crunchs à la planche', it: 'Solo un tappetino: venti esercizi da 30 secondi uno dopo l’altro, nell’ordine dell’istruttrice, dai crunch al plank', pt: 'Só um tapete: vinte exercícios de 30 segundos seguidos, na ordem da instrutora, dos abdominais à prancha', ja: 'マットだけ：30秒の種目を20個続けて、インストラクターの順番どおりに。クランチからプランクまで', 'zh-Hans': '只需一张垫子：二十个30秒动作连续进行，按教练的顺序，从卷腹到平板支撑', 'zh-Hant': '只需一張墊子：二十個30秒動作連續進行，按教練的順序，從捲腹到平板支撐', ar: 'حصيرة فقط: عشرون تمرينًا مدة كل منها 30 ثانية متتالية، بترتيب المدرّبة، من طي البطن حتى البلانك' },
  src: 'https://youtu.be/AnYl6Nk9GOA',
  timed: { work: 30, rest: 0, blocks: [{ rounds: 1, ex }] },
};
const o = (x) => '{' + Object.entries(x).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(', ') + '}';
const T = W2.timed, txt = MARK + ',\n      "t": ' + o(W2.t) + ',\n      "d": ' + o(W2.d) + ',\n      "src": ' + JSON.stringify(W2.src) +
  ',\n      "timed": {\n        "work": ' + T.work + ', "rest": ' + T.rest + ',\n        "blocks": [\n' + T.blocks.map((b) => '          ' + o(b).replace(/","/g, '", "')).join(',\n') + '\n        ]\n      },\n      "ex": []\n    }';
const out = raw.slice(0, raw.length - TAIL.length) + txt + TAIL;
JSON.parse(out);
fs.writeFileSync(F, out);
console.log('added', ex.length, 'intervals:', ex.join(' '));
