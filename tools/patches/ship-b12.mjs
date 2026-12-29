// node tools/patches/ship-b12.mjs - x126 says what its demo shows (Asaf's line of 29 Dec 16:45Z, res-b12): kettlebells instead of dumbbells, and marching
//   in place as an option beside walking. The names name no equipment and stay; id and n never change. Same mechanics as equipment-19.mjs:
//   the library and the build's sources, every edit reversed and compared before writing. Then: split-exercises.mjs.
import fs from 'node:fs';
const L = ['he', 'en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const T = { s0: ['קטלבל כבד בכל יד לצד הגוף.', 'A heavy kettlebell in each hand, at your sides.', 'In jeder Hand eine schwere Kettlebell, an den Seiten.', 'Una kettlebell pesada en cada mano, a los costados.', 'Une kettlebell lourde dans chaque main, le long du corps.', 'Una kettlebell pesante per mano, ai fianchi.', 'Um kettlebell pesado em cada mão, ao lado do corpo.', '両手に重いケトルベルを持ち、体の横に下げます。', '双手各握一只重壶铃，置于身体两侧。', '雙手各握一顆重壺鈴，放在身體兩側。', 'كيتلبل ثقيل في كل يد، على جانبيك.'],
  s2: ['לך במרחק או בזמן קבוע. אין מקום ללכת? צעד במקום והרם ברך בכל צעד.', 'Walk a set distance or for a set time. No room to walk? March in place, lifting a knee with each step.', 'Geh eine festgelegte Strecke oder eine festgelegte Zeit. Kein Platz zum Gehen? Marschiere auf der Stelle und heb bei jedem Schritt ein Knie an.', 'Camina una distancia o un tiempo determinados. ¿No tienes espacio? Marcha en el sitio, levantando una rodilla en cada paso.', 'Marche sur une distance ou pendant une durée définie. Pas la place de marcher ? Marche sur place en levant un genou à chaque pas.', 'Cammina per una distanza o un tempo stabiliti. Non hai spazio? Marcia sul posto, sollevando un ginocchio a ogni passo.', 'Caminhe uma distância ou um tempo definido. Sem espaço para caminhar? Marche no lugar, elevando um joelho a cada passo.', '決めた距離、または決めた時間歩きます。歩く場所がなければ、一歩ごとに膝を上げてその場で足踏みします。', '走一段固定距离或固定时间。没有地方走？原地踏步，每一步抬起一侧膝盖。', '走一段固定距離或固定時間。沒有空間走？原地踏步，每一步抬起一側膝蓋。', 'امشِ مسافة محددة أو لوقت محدد. لا توجد مساحة للمشي؟ سِر في مكانك وارفع ركبة مع كل خطوة.'] };
const F = 'data/exercises.json', R = fs.readFileSync(F, 'utf8'), LIB = JSON.parse(R), e = LIB.exercises.find((x) => x.id === 'x126'), was = JSON.parse(R).exercises.find((x) => x.id === 'x126');
if (String(e.q) !== 'משקולות יד') throw new Error('the library moved on');
const src = {}, S = (f) => (src[f] ??= fs.readFileSync(f, 'utf8'));
const esc = (x, q) => x.replace(/\\/g, '\\\\').replaceAll(q, '\\' + q);
const inRow = (f, a, b) => { const s = S(f), i = Math.max(s.indexOf(`'${e.n}':`), s.indexOf(`"${e.n}":`)); if (i < 0) throw new Error(f); let end = s.slice(i + 5).search(/\n\s*['"][^\n]*['"] ?: ?\{/); end = end < 0 ? s.length : i + 5 + end; const row = s.slice(i, end);
  for (const q of ["'", '"']) { const o = q + esc(a, q) + q; if (row.split(o).length === 2) { src[f] = s.slice(0, i) + row.replace(o, () => q + esc(b, q) + q) + s.slice(end); return; } } throw new Error(`${f}: not once: ${a}`); };
const B = 'tools/build-exercises.mjs', ln = S(B).split('\n').filter((l) => /^\[['"]/.test(l) && l.slice(2).startsWith(e.n + l[1])); if (ln.length !== 1) throw new Error('build row x' + ln.length);
const nl2 = ln[0].replace(/,\[[^\]]*\],(?=['"][A-Za-z0-9])/, () => ',[Q.kb],'); if (nl2 === ln[0]) throw new Error('build row unchanged'); src[B] = S(B).replace(ln[0], () => nl2);
e.q = ['קטלבל']; e.eqt = 'קטלבל';
for (const [at, v] of Object.entries(T)) L.forEach((l, i) => { const box = l === 'he' ? e : e.sl[l], n = +at[1], o = box[at[0]][n]; if (!o || o === v[i]) throw new Error(at + l); box[at[0]][n] = v[i];
  if (l === 'he') inRow('tools/exercise-howto.mjs', o, v[i]); if (l === 'en') inRow('tools/exercise-howto-en.mjs', o, v[i]); });
const out = JSON.stringify(LIB), nl = R.endsWith('\n') ? '\n' : '';
{ const b = JSON.parse(out); Object.assign(b.exercises.find((x) => x.id === 'x126'), was); if (JSON.stringify(b) + nl !== R) throw new Error('does not reverse'); }
fs.writeFileSync(F, out + nl); for (const f in src) fs.writeFileSync(f, src[f]); console.log('x126:', nl2.trim(), Object.keys(src).length + ' sources');
