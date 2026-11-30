/* The evening's open question and the quote's card in the bank (30 Nov 2026, tools/patches/rf-more.mjs),
 * in every shipped language and in Hebrew's feminine and plural forms.
 *   node tools/lang-rf-more.mjs */
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const Q = 'משהו נוסף שתרצה להוסיף על היום?';
const A = {
  [Q]: ['Anything else you’d like to add about today?', 'Möchtest du noch etwas über den Tag ergänzen?', '¿Algo más que quieras añadir sobre el día?', 'Autre chose que tu aimerais ajouter sur ta journée ?', 'C’è altro che vorresti aggiungere sulla giornata?', 'Mais alguma coisa que você queira acrescentar sobre o dia?', '今日について、ほかに書き足したいことはありますか？', '关于今天，还有什么想补充的吗？', '關於今天，還有什麼想補充的嗎？', 'هل هناك شيء آخر تودّ إضافته عن اليوم؟'],
  'מקום פתוח לכל מה שעוד לא נאמר.': ['An open space for whatever hasn’t been said yet.', 'Platz für alles, was noch nicht gesagt wurde.', 'Un espacio abierto para todo lo que aún no se ha dicho.', 'Un espace libre pour tout ce qui n’a pas encore été dit.', 'Uno spazio aperto per tutto ciò che non è ancora stato detto.', 'Um espaço aberto para tudo o que ainda não foi dito.', 'まだ言葉にしていないことを、自由に。', '一个开放的空间，留给还没说出口的一切。', '一個開放的空間，留給還沒說出口的一切。', 'مساحة مفتوحة لكل ما لم يُقَل بعد.'],
  'מחשבה, משהו שקרה, כל דבר...': ['A thought, something that happened, anything…', 'Ein Gedanke, etwas, das passiert ist, irgendetwas …', 'Un pensamiento, algo que pasó, lo que sea…', 'Une pensée, quelque chose qui s’est passé, n’importe quoi…', 'Un pensiero, qualcosa che è successo, qualsiasi cosa…', 'Um pensamento, algo que aconteceu, qualquer coisa…', '考えたこと、起きたこと、なんでも…', '一个想法，发生的一件事，什么都行……', '一個想法，發生的一件事，什麼都行……', 'فكرة، شيء حدث، أي شيء…'],
  'עוד על היום': ['More about the day', 'Mehr zum Tag', 'Más sobre el día', 'Encore sur la journée', 'Altro sulla giornata', 'Mais sobre o dia', '今日のこと、もう少し', '关于今天的更多', '關於今天的更多', 'المزيد عن اليوم'],
  'מילים שנשארו': ['Words that stayed', 'Worte, die geblieben sind', 'Palabras que se quedaron', 'Des mots qui sont restés', 'Parole rimaste', 'Palavras que ficaram', '心に残った言葉', '留在心里的话', '留在心裡的話', 'كلمات بقيت'],
};
for (let i = 0; i < L.length; i++) {
  const f = 'data/lang/' + L[i] + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k in A) d[k] = A[k][i];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
/* Hebrew: only the question turns */
const HE = { 'he-f': 'משהו נוסף שתרצי להוסיף על היום?', 'he-x': 'משהו נוסף שתרצו להוסיף על היום?' };
for (const v in HE) {
  const f = 'data/' + v + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  d[Q] = HE[v];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log('ok');
