/* The note and the picture of a machine (31 Dec), in every language. Run once: node tools/add-keys-machine-note.mjs */
import fs from 'fs';
const K = ['הערה על המכשיר', 'הערה או תמונה של המכשיר', 'חור 4 מלמעלה, מושב 3…'];
const A = {
  en: ['Note on this machine', 'Note or photo of the machine', '4th hole from the top, seat 3…'],
  de: ['Notiz zu diesem Gerät', 'Notiz oder Foto vom Gerät', '4. Loch von oben, Sitz 3…'],
  es: ['Nota sobre esta máquina', 'Nota o foto de la máquina', 'Agujero 4 desde arriba, asiento 3…'],
  fr: ['Note sur cette machine', 'Note ou photo de la machine', '4e trou en partant du haut, siège 3…'],
  it: ['Nota su questa macchina', 'Nota o foto della macchina', '4º foro dall’alto, sedile 3…'],
  pt: ['Nota sobre este aparelho', 'Nota ou foto do aparelho', '4º furo de cima para baixo, banco 3…'],
  ja: ['このマシンのメモ', 'マシンのメモか写真', '上から4番目の穴、シート3…'],
  'zh-Hans': ['这台器械的备注', '器械的备注或照片', '从上往下第 4 个孔，座椅 3…'],
  'zh-Hant': ['這台器材的備註', '器材的備註或照片', '從上往下第 4 個孔，座椅 3…'],
  ar: ['ملاحظة على هذا الجهاز', 'ملاحظة أو صورة للجهاز', 'الثقب 4 من الأعلى، المقعد 3…'],
};
for (const [l, v] of Object.entries(A)) { const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8')); K.forEach((k, i) => { d[k] = v[i]; }); fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n'); }
