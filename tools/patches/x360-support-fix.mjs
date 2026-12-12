// node tools/patches/x360-support-fix.mjs [--undo] - x360 (Supported Bent-Over Dumbbell Row) as the video Asaf sent actually does it, 12 Dec:
//   the support hand rests on a dumbbell standing upright on the floor under the shoulder, not on the front thigh (and not on the knee,
//   as the Hebrew name said). Changes: the Hebrew name, one Hebrew alias, and step 1 in all eleven languages - in the build sources
//   (build-exercises, howto, howto-en, the x358-x378 patch sources) and in data/exercises.json. Plain string replacement, so every file
//   keeps its own line endings; --undo applies the same pairs backwards, and the reversal must return every file byte for byte.
import fs from 'node:fs';
const undo = process.argv.includes('--undo');
const NAME = ['חתירה בהטיה עם יד על הברך', 'חתירה בהטיה עם תמיכה על משקולת'];
const AKA = ['חתירה עם תמיכה על הירך', 'חתירה עם יד על משקולת עומדת'];
const S1 = {
  he: ['עמוד בעמידה מדורגת, רגל אחת קדימה, והנח את היד הנגדית על הירך הקדמית.', 'עמוד בעמידה מדורגת וארוכה, רגל אחת קדימה, והנח את היד הנגדית על משקולת שעומדת זקופה על הרצפה מתחת לכתף.'],
  en: ['Stand in a staggered stance, one foot forward, and rest the opposite hand on your front thigh.', 'Stand in a long staggered stance, one foot forward, and rest the opposite hand on top of a dumbbell standing upright on the floor under your shoulder.'],
  de: ['Stell dich in Schrittstellung, ein Fuß vorn, und stütz die gegenüberliegende Hand auf den vorderen Oberschenkel.', 'Stell dich in eine lange Schrittstellung, ein Fuß vorn, und stütz die gegenüberliegende Hand auf eine Kurzhantel, die unter deiner Schulter aufrecht auf dem Boden steht.'],
  es: ['Colócate con un pie adelantado y apoya la mano contraria sobre el muslo de delante.', 'Colócate con un pie bien adelantado y apoya la mano contraria sobre una mancuerna colocada en vertical en el suelo, debajo del hombro.'],
  fr: ['Place-toi en fente courte, un pied devant, et pose la main opposée sur la cuisse avant.', 'Place-toi en fente longue, un pied devant, et pose la main opposée sur un haltère posé debout au sol, sous ton épaule.'],
  it: ['Mettiti con un piede avanti e l’altro indietro, e appoggia la mano opposta sulla coscia davanti.', 'Mettiti con un piede ben avanti e l’altro indietro, e appoggia la mano opposta su un manubrio in piedi sul pavimento, sotto la spalla.'],
  pt: ['Fique com um pé à frente e o outro atrás, e apoie a mão oposta na coxa da frente.', 'Fique com um pé bem à frente e o outro atrás, e apoie a mão oposta sobre um halter em pé no chão, debaixo do ombro.'],
  ja: ['片足を前に出して前後に足を開き、反対側の手を前の太ももに置きます。', '片足を前に出して前後に大きく足を開き、反対側の手を、肩の真下の床に縦に立てたダンベルの上に置きます。'],
  'zh-Hans': ['前后分腿站立，一只脚在前，对侧的手撑在前侧大腿上。', '前后大步分腿站立，一只脚在前，对侧的手撑在肩膀正下方竖立于地面的哑铃上。'],
  'zh-Hant': ['前後分腿站立，一腳在前，對側的手撐在前腳大腿上。', '前後大步分腿站立，一腳在前，對側的手撐在肩膀正下方直立於地面的啞鈴上。'],
  ar: ['قف بوضعية متقدمة، قدم إلى الأمام، وضع اليد المقابلة على فخذك الأمامي.', 'قف بوضعية متقدمة واسعة، قدم إلى الأمام، وضع اليد المقابلة على دمبل قائم على الأرض تحت كتفك.'],
};
const [A, B] = undo ? [1, 0] : [0, 1];
const pairs = [NAME, AKA, S1.he, S1.en];
const FILES = ['tools/build-exercises.mjs', 'tools/exercise-howto.mjs', 'tools/exercise-howto-en.mjs', 'tools/patches/x358-x378-src.mjs', 'tools/patches/x358-x378-en-1.json'];
for (const f of FILES) {
  let t = fs.readFileSync(f, 'utf8'), n = 0;
  for (const p of pairs) { const c = t.split(p[A]).length - 1; n += c; t = t.split(p[A]).join(p[B]); }
  fs.writeFileSync(f, t);
  console.log(f, n, 'replaced');
}
// the nine other languages live in the sl patch files and in the library
for (const f of ['tools/patches/x358-x378-sl-1.json', 'tools/patches/x358-x378-sl-2.json', 'tools/patches/x358-x378-sl-3.json']) {
  let t = fs.readFileSync(f, 'utf8'), n = 0;
  for (const [k, p] of Object.entries(S1)) { if (k === 'he' || k === 'en') continue; const c = t.split(p[A]).length - 1; n += c; t = t.split(p[A]).join(p[B]); }
  fs.writeFileSync(f, t);
  console.log(f, n, 'replaced');
}
const F = 'data/exercises.json', J = JSON.parse(fs.readFileSync(F, 'utf8'));
const e = J.exercises.find((x) => x.id === 'x360');
const sw = (v, p) => { if (v !== p[A]) throw new Error('x360: unexpected text ' + v); return p[B]; };
e.n = sw(e.n, NAME); e.t.he = sw(e.t.he, NAME);
e.aka = e.aka.map((a) => (a === AKA[A] ? AKA[B] : a));
e.s[0] = sw(e.s[0], S1.he);
for (const [k, v] of Object.entries(e.sl)) v.s[0] = sw(v.s[0], S1[k]);
fs.writeFileSync(F, JSON.stringify(J));
console.log(F, 'x360', undo ? 'restored' : 'fixed');
