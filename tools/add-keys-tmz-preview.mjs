// node tools/add-keys-tmz-preview.mjs - the timed workout's preview (19 Dec): four new strings, English written first.
// None addresses her, so he-f / he-x need nothing.
import fs from 'fs';
const put = (f, K) => { const raw = fs.readFileSync(f, 'utf8'), ind = (raw.match(/\n( +)"/) || [0, '  '])[1].length, d = JSON.parse(raw); Object.assign(d, K); fs.writeFileSync(f, JSON.stringify(d, null, ind) + (raw.endsWith('\n') ? '\n' : '')); };
const K = ['האימון המרכזי', 'להחליף תרגיל', 'לבנות אחר', 'אין תרגיל חלופי עם הציוד הזה'];
const A = {
  en: ['Main block', 'Swap exercise', 'Build another', 'No other exercise fits this equipment.'],
  de: ['Hauptteil', 'Übung tauschen', 'Neu zusammenstellen', 'Mit dieser Ausrüstung gibt es keine andere passende Übung.'],
  es: ['Bloque principal', 'Cambiar ejercicio', 'Crear otro', 'No hay otro ejercicio para este equipo.'],
  fr: ['Bloc principal', 'Changer d’exercice', 'En créer un autre', 'Aucun autre exercice ne convient à ce matériel.'],
  it: ['Blocco principale', 'Cambia esercizio', 'Creane un altro', 'Nessun altro esercizio adatto a questa attrezzatura.'],
  pt: ['Bloco principal', 'Trocar exercício', 'Criar outro', 'Nenhum outro exercício serve para este equipamento.'],
  ja: ['メイン', '種目を入れ替える', '別のメニューを作る', 'この器具で使える別の種目はありません。'],
  'zh-Hans': ['主训练', '换一个动作', '重新生成', '这套器械没有其他合适的动作。'],
  'zh-Hant': ['主訓練', '換一個動作', '重新產生', '這套器材沒有其他合適的動作。'],
  ar: ['الجزء الرئيسي', 'استبدال التمرين', 'إنشاء تمرين آخر', 'لا يوجد تمرين بديل يناسب هذه المعدات.'],
};
for (const [l, v] of Object.entries(A)) put(`data/lang/${l}.json`, Object.fromEntries(K.map((k, i) => [k, v[i]])));
console.log('done');
