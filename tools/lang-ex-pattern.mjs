// node tools/lang-ex-pattern.mjs - the eleven movement-pattern words (tools/patches/ex-pattern.mjs) in every shipped language.
//   English is the original: the words a coach uses for the pattern a lift trains. Each key carries '|דפוס' so 'משיכה' and 'ליבה'
//   keep their other meanings. Run after the patch, then node tools/build-lang-template.mjs --check.
import fs from 'node:fs';
const K = ['דחיפה אופקית', 'דחיפה אנכית', 'משיכה', 'סקוואט', 'הינג׳', 'רגל אחת', 'ליבה', 'סיבוב', 'קרדיו', 'בידוד', 'מוביליות'].map((k) => k + '|דפוס');
const T = {
  en: ['Horizontal push', 'Vertical push', 'Pull', 'Squat', 'Hinge', 'Single leg', 'Core', 'Rotation', 'Cardio', 'Isolation', 'Mobility'],
  de: ['Horizontales Drücken', 'Vertikales Drücken', 'Ziehen', 'Kniebeuge', 'Hüftbeuge', 'Einbeinig', 'Rumpf', 'Rotation', 'Cardio', 'Isolation', 'Mobilität'],
  es: ['Empuje horizontal', 'Empuje vertical', 'Tirón', 'Sentadilla', 'Bisagra de cadera', 'Una pierna', 'Core', 'Rotación', 'Cardio', 'Aislamiento', 'Movilidad'],
  fr: ['Poussée horizontale', 'Poussée verticale', 'Tirage', 'Squat', 'Charnière de hanche', 'Une jambe', 'Gainage', 'Rotation', 'Cardio', 'Isolation', 'Mobilité'],
  it: ['Spinta orizzontale', 'Spinta verticale', 'Trazione', 'Squat', 'Cerniera d’anca', 'Una gamba', 'Core', 'Rotazione', 'Cardio', 'Isolamento', 'Mobilità'],
  pt: ['Empurrar horizontal', 'Empurrar vertical', 'Puxar', 'Agachamento', 'Dobradiça de quadril', 'Uma perna', 'Core', 'Rotação', 'Cardio', 'Isolamento', 'Mobilidade'],
  ja: ['水平プッシュ', '垂直プッシュ', 'プル', 'スクワット', 'ヒップヒンジ', '片脚', '体幹', '回旋', '有酸素', '単関節', 'モビリティ'],
  'zh-Hans': ['水平推', '垂直推', '拉', '深蹲', '髋铰链', '单腿', '核心', '旋转', '有氧', '孤立动作', '灵活性'],
  'zh-Hant': ['水平推', '垂直推', '拉', '深蹲', '髖鉸鏈', '單腿', '核心', '旋轉', '有氧', '孤立動作', '靈活性'],
  ar: ['دفع أفقي', 'دفع عمودي', 'سحب', 'قرفصاء', 'ثني الورك', 'ساق واحدة', 'الجذع', 'دوران', 'كارديو', 'عزل', 'مرونة الحركة'],
};
for (const [l, v] of Object.entries(T)) {
  const f = 'data/lang/' + l + '.json'; if (!fs.existsSync(f)) throw new Error('no ' + f);
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  K.forEach((k, i) => { d[k] = v[i]; });
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log(K.length + ' keys in ' + Object.keys(T).length + ' languages');
