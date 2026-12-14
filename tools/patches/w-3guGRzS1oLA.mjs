// node tools/patches/w-3guGRzS1oLA.mjs [--undo] - the Pilates mat class youtu.be/3guGRzS1oLA into data/workouts.json as a timed
//   follow-along workout (Asaf, 14 Dec: the final list approved, dev first). Built from exercise-sheets/workouts/3guGRzS1oLA:
//   every move of analysis.json in the class order, each played by its demo - new (x401-x433), existing or similar (match.json),
//   a pulse by its base move, a second side by its first. Left out: what he rejected (5, 8, 21, 33, 44, 59, 90, 91, pulse 61,
//   holds 42 and 102) and the two that are not exercises (24 a transition, 107 the closing breath). One block per chapter of the
//   class, rounds 1. The class is counted by breath, not by a clock; 30 s per move with 5 s to change keeps her ~58 minutes.
//   --undo removes it, which must give the file back byte for byte.
import fs from 'node:fs';
const F = 'data/workouts.json', W = 'exercise-sheets/workouts/3guGRzS1oLA/';
const raw = fs.readFileSync(F, 'utf8'), J = JSON.parse(raw), ID = 'w-3guGRzS1oLA';
// the file is hand-formatted (one line per name, one per block), so the entry is written as text in the same style and --undo
// cuts exactly that text back out
const TAIL = '\n  ]\n}\n', MARK = ',\n    {\n      "id": "' + ID + '"';
if (process.argv.includes('--undo')) { const i = raw.indexOf(MARK); if (i < 0) throw new Error('not there'); fs.writeFileSync(F, raw.slice(0, i) + TAIL); console.log('removed'); process.exit(0); }
if (!raw.endsWith(TAIL)) throw new Error('unexpected file end');
if (J.workouts.some((w) => w.id === ID)) throw new Error('already there');
const A = JSON.parse(fs.readFileSync(W + 'analysis.json', 'utf8')), M = JSON.parse(fs.readFileSync(W + 'match.json', 'utf8'));
const NEW = [4, 9, 10, 14, 16, 20, 23, 37, 43, 45, 46, 48, 49, 50, 53, 54, 57, 60, 68, 70, 71, 72, 73, 76, 87, 88, 92, 94, 96, 12, 62, 75, 105];
const id = {}; NEW.forEach((n, i) => (id[n] = 'x' + (401 + i)));
for (const [n, x] of Object.entries(M.exists)) id[n] = x;
for (const [n, x] of Object.entries(M.similar)) id[n] = x[0];
for (const [p, b] of [[22, 20], [17, 16], [38, 37]]) id[p] = id[b];
const blocks = [];
for (const m of A.moves) {
  const x = id[m.n] || (m.repeat_of != null ? id[[].concat(m.repeat_of)[0]] : null);
  if (!x) continue;
  const last = blocks[blocks.length - 1];
  if (last && last.ch === m.chapter) last.ex.push(x); else blocks.push({ ch: m.chapter, rounds: 1, ex: [x] });
}
const lib = new Set(JSON.parse(fs.readFileSync('data/exercises.json', 'utf8')).exercises.map((e) => e.id));
const missing = [...new Set(blocks.flatMap((b) => b.ex))].filter((x) => !lib.has(x));
if (missing.length) throw new Error('not in the library: ' + missing.join(' '));
const W2 = ({
  id: ID,
  t: { he: 'פילאטיס על המזרן - שעה לכל הגוף', en: 'Mat Pilates - one hour, full body', de: 'Matten-Pilates - eine Stunde, ganzer Körper', es: 'Pilates en esterilla - una hora, cuerpo completo', fr: 'Pilates au sol - une heure, tout le corps', it: 'Pilates a corpo libero - un’ora, tutto il corpo', pt: 'Pilates no tapete - uma hora, corpo inteiro', ja: 'マットピラティス - 1時間・全身', 'zh-Hans': '垫上普拉提 - 一小时全身', 'zh-Hant': '墊上皮拉提斯 - 一小時全身', ar: 'بيلاتس على الحصيرة - ساعة لكامل الجسم' },
  d: { he: 'רק מזרן: שיעור שלם בקצב של המאמנת, מחימום בישיבה דרך בטן, ישבן וגב ועד מתיחות בסוף', en: 'Just a mat: a whole class at the trainer’s pace, from a seated warm-up through core, glutes and back to the closing stretches', de: 'Nur eine Matte: eine ganze Stunde im Tempo der Trainerin, vom Aufwärmen im Sitzen über Bauch, Po und Rücken bis zu den Dehnungen am Schluss', es: 'Solo una esterilla: una clase completa al ritmo de la entrenadora, desde el calentamiento sentado, pasando por abdomen, glúteos y espalda, hasta los estiramientos finales', fr: 'Juste un tapis : un cours complet au rythme de la coach, de l’échauffement assis aux étirements de fin, en passant par les abdos, les fessiers et le dos', it: 'Solo un tappetino: una lezione intera al ritmo dell’istruttrice, dal riscaldamento da seduti a addominali, glutei e schiena, fino agli allungamenti finali', pt: 'Só um tapete: uma aula inteira no ritmo da instrutora, do aquecimento sentado ao abdômen, glúteos e costas, até os alongamentos finais', ja: 'マットだけ：座っての準備運動から体幹・お尻・背中、最後のストレッチまで、インストラクターのペースで通しのクラス', 'zh-Hans': '只需一张垫子：跟着教练的节奏上完整节课，从坐姿热身到核心、臀部和背部，最后是拉伸', 'zh-Hant': '只需一張墊子：跟著教練的節奏上完整堂課，從坐姿熱身到核心、臀部和背部，最後是伸展', ar: 'حصيرة فقط: حصة كاملة بإيقاع المدرّبة، من الإحماء جلوسًا مرورًا بالبطن والأرداف والظهر حتى تمارين الإطالة في النهاية' },
  src: 'https://youtu.be/3guGRzS1oLA',
  timed: { work: 30, rest: 5, blocks: blocks.map(({ rounds, ex }) => ({ rounds, ex })) },
  ex: [],
});
const o = (x) => '{' + Object.entries(x).map(([k, v]) => JSON.stringify(k) + ': ' + JSON.stringify(v)).join(', ') + '}';
const T = W2.timed, txt = MARK + ',\n      "t": ' + o(W2.t) + ',\n      "d": ' + o(W2.d) + ',\n      "src": ' + JSON.stringify(W2.src) +
  ',\n      "timed": {\n        "work": ' + T.work + ', "rest": ' + T.rest + ',\n        "blocks": [\n' + T.blocks.map((b) => '          ' + o(b).replace(/","/g, '", "')).join(',\n') + '\n        ]\n      },\n      "ex": []\n    }';
const out = raw.slice(0, raw.length - TAIL.length) + txt + TAIL;
JSON.parse(out);
fs.writeFileSync(F, out);
console.log('added', blocks.length, 'blocks,', blocks.reduce((s, b) => s + b.ex.length, 0), 'intervals');
