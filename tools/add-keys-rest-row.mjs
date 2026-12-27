// node tools/add-keys-rest-row.mjs - the rest row and the bar line on the set screen (27 Dec): four keys, and four nothing asks for any more
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const A = {
  'לשים על המוט {w} בכל צד': ['Put {w} on each side of the bar', 'Auf jede Seite der Stange {w} stecken', 'Pon {w} en cada lado de la barra', 'Mettre {w} de chaque côté de la barre', 'Metti {w} su ogni lato del bilanciere', 'Coloque {w} em cada lado da barra', 'バーの左右に{w}ずつ付ける', '杠铃杆两侧各装 {w}', '槓鈴桿兩側各裝 {w}', 'ضع {w} على كل جهة من البار'],
  'לשים במכונה {w} בכל צד': ['Put {w} on each side of the machine', 'Auf jede Seite des Geräts {w} stecken', 'Pon {w} en cada lado de la máquina', 'Mettre {w} de chaque côté de la machine', 'Metti {w} su ogni lato della macchina', 'Coloque {w} em cada lado da máquina', 'マシンの左右に{w}ずつ付ける', '器械两侧各装 {w}', '器械兩側各裝 {w}', 'ضع {w} على كل جهة من الجهاز'],
  'סוג הציוד: {v}': ['Equipment: {v}', 'Gerät: {v}', 'Equipo: {v}', 'Matériel : {v}', 'Attrezzo: {v}', 'Equipamento: {v}', '器具：{v}', '器械：{v}', '器械：{v}', 'المعدّات: {v}'],
  'משקל המוט: {v}': ['Bar weight: {v}', 'Stangengewicht: {v}', 'Peso de la barra: {v}', 'Poids de la barre : {v}', 'Peso del bilanciere: {v}', 'Peso da barra: {v}', 'バーの重さ：{v}', '杠铃杆重量：{v}', '槓鈴桿重量：{v}', 'وزن البار: {v}'],
};
const DROP = ['בפעם שעברה: {v}', 'זה היה הסט האחרון', '+{n} שניות', 'סט {n}'];
const put = (f, add) => {
  const raw = fs.readFileSync(f, 'utf8'), d = JSON.parse(raw), ind = /^\{\n( +)/.exec(raw)[1].length;
  Object.assign(d, add); for (const k of DROP) delete d[k];
  fs.writeFileSync(f, JSON.stringify(d, null, ind) + (raw.endsWith('\n') ? '\n' : ''));
};
L.forEach((l, i) => put('data/lang/' + l + '.json', Object.fromEntries(Object.entries(A).map(([k, v]) => [k, v[i]]))));
for (const f of ['data/he-f.json', 'data/he-x.json']) put(f, {});
console.log('done');
