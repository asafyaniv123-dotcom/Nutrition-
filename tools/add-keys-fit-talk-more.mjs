/* "How am I doing" and "swap an exercise" in the talk about a workout (30 Dec). Run once: node tools/add-keys-fit-talk-more.mjs */
import fs from 'fs';
const K = ['איך התקדמתי?', 'עלייה של {p} מאז {d}', 'ירידה של {p} מאז {d}', 'אותה רמה מאז {d}', 'התחזקת בכל התרגילים', 'התחזקת ב־{n} תרגילים', 'היום הכוח היה נמוך יותר', 'איזה תרגיל לא הרגיש נוח?',
  'להחליף מהאימון הבא?', 'התוכנית "{plan}" תתעדכן.', 'כן, להחליף', 'אלה עובדים על אותו שריר'];
const A = {
  en: ['How am I progressing?', 'Up {p} since {d}', 'Down {p} since {d}', 'Same level since {d}', 'Stronger in every exercise', { one: 'Stronger in {n} exercise', other: 'Stronger in {n} exercises' }, 'Your strength was lower today', 'Which exercise felt uncomfortable?', 'Swap it from the next workout?', 'Your routine “{plan}” will be updated.', 'Yes, swap it', 'These work the same muscle'],
  de: ['Wie sind meine Fortschritte?', '{p} mehr seit dem {d}', '{p} weniger seit dem {d}', 'Gleiches Niveau seit dem {d}', 'In allen Übungen stärker', { one: 'In {n} Übung stärker', other: 'In {n} Übungen stärker' }, 'Heute war deine Kraft geringer', 'Welche Übung war unangenehm?', 'Ab dem nächsten Training tauschen?', 'Dein Plan „{plan}“ wird aktualisiert.', 'Ja, tauschen', 'Diese trainieren denselben Muskel'],
  es: ['¿Cómo voy progresando?', 'Sube un {p} desde el {d}', 'Baja un {p} desde el {d}', 'Mismo nivel desde el {d}', 'Más fuerza en todos los ejercicios', { one: 'Más fuerza en {n} ejercicio', other: 'Más fuerza en {n} ejercicios' }, 'Hoy tu fuerza fue menor', '¿Qué ejercicio te resultó incómodo?', '¿Cambiarlo desde el próximo entrenamiento?', 'Tu rutina «{plan}» se actualizará.', 'Sí, cambiarlo', 'Trabajan el mismo músculo'],
  fr: ['Quels sont mes progrès ?', '+{p} depuis le {d}', '−{p} depuis le {d}', 'Même niveau depuis le {d}', 'Plus de force sur tous les exercices', { one: 'Plus de force sur {n} exercice', other: 'Plus de force sur {n} exercices' }, 'Ta force était plus basse aujourd’hui', 'Quel exercice était inconfortable ?', 'Le remplacer dès la prochaine séance ?', 'Ton programme « {plan} » sera mis à jour.', 'Oui, remplacer', 'Ils travaillent le même muscle'],
  it: ['Come sto progredendo?', '+{p} dal {d}', '−{p} dal {d}', 'Stesso livello dal {d}', 'Più forza in tutti gli esercizi', { one: 'Più forza in {n} esercizio', other: 'Più forza in {n} esercizi' }, 'Oggi la tua forza era più bassa', 'Quale esercizio era scomodo?', 'Sostituirlo dal prossimo allenamento?', 'La tua scheda “{plan}” verrà aggiornata.', 'Sì, sostituisci', 'Allenano lo stesso muscolo'],
  pt: ['Como estou a progredir?', 'Mais {p} desde {d}', 'Menos {p} desde {d}', 'Mesmo nível desde {d}', 'Mais força em todos os exercícios', { one: 'Mais força em {n} exercício', other: 'Mais força em {n} exercícios' }, 'Hoje a tua força foi menor', 'Que exercício foi desconfortável?', 'Trocar a partir do próximo treino?', 'O teu plano “{plan}” será atualizado.', 'Sim, trocar', 'Trabalham o mesmo músculo'],
  ja: ['どのくらい伸びた？', '{d}から{p}アップ', '{d}から{p}ダウン', '{d}から同じレベル', 'すべての種目で強くなりました', { other: '{n}種目で強くなりました' }, '今日は力が少し低めでした', 'やりにくかった種目は？', '次のトレーニングから入れ替えますか？', 'メニュー「{plan}」が更新されます。', 'はい、入れ替える', '同じ筋肉を鍛える種目です'],
  'zh-Hans': ['我进步了多少？', '自{d}起提高 {p}', '自{d}起下降 {p}', '自{d}起保持不变', '所有动作都更强了', { other: '{n} 个动作更强了' }, '今天的力量低一些', '哪个动作不舒服？', '从下次训练开始替换？', '你的计划“{plan}”会更新。', '好，替换', '这些练的是同一块肌肉'],
  'zh-Hant': ['我進步了多少？', '自{d}起提高 {p}', '自{d}起下降 {p}', '自{d}起保持不變', '所有動作都更強了', { other: '{n} 個動作更強了' }, '今天的力量低一些', '哪個動作不舒服？', '從下次訓練開始替換？', '你的計畫「{plan}」會更新。', '好，替換', '這些練的是同一塊肌肉'],
  ar: ['كيف تقدّمت؟', 'ارتفاع بنسبة {p} منذ {d}', 'انخفاض بنسبة {p} منذ {d}', 'المستوى نفسه منذ {d}', 'قوة أكبر في كل التمارين', { zero: 'قوة أكبر في {n} تمرين', one: 'قوة أكبر في تمرين واحد', two: 'قوة أكبر في تمرينين', few: 'قوة أكبر في {n} تمارين', many: 'قوة أكبر في {n} تمرينًا', other: 'قوة أكبر في {n} تمرين' }, 'كانت قوتك أقل اليوم', 'أي تمرين لم يكن مريحًا؟', 'هل نستبدله من التمرين القادم؟', 'سيتم تحديث برنامجك "{plan}".', 'نعم، استبدال', 'هذه تعمل على العضلة نفسها'],
};
for (const [l, v] of Object.entries(A)) {
  if (v.length !== K.length) throw new Error(l + ' has ' + v.length + ' of ' + K.length);
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  K.forEach((k, i) => { if (d[k] === undefined) d[k] = v[i]; }); fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
const f = 'data/he-x.json', d = JSON.parse(fs.readFileSync(f, 'utf8')), t = d.t || d;
Object.assign(t, { 'התחזקת בכל התרגילים': 'התחזקתם בכל התרגילים', 'התחזקת ב־{n} תרגילים': { one: 'התחזקתם בתרגיל אחד', two: 'התחזקתם בשני תרגילים', other: 'התחזקתם ב־{n} תרגילים' } });
fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
