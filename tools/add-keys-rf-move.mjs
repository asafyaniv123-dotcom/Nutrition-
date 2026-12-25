// node tools/add-keys-rf-move.mjs - moving a summary to another day, and 'yesterday or today?' (Asaf, 25 Dec).
// English written first; each language uses the word it already uses for the summary (de Rückblick, fr bilan, it riepilogo,
// ja 振り返り, zh-Hant 收尾, ar المراجعة). he-f / he-x for the one that addresses her ('העבר ליום אחר').
import fs from 'fs';
const put = (f, K) => { const raw = fs.readFileSync(f, 'utf8'), ind = (raw.match(/\n( +)"/) || [0, '  '])[1].length, d = JSON.parse(raw); Object.assign(d, K); fs.writeFileSync(f, JSON.stringify(d, null, ind) + (raw.endsWith('\n') ? '\n' : '')); };
const K = ['אתמול עוד לא סוכם.', 'ביום הזה כבר יש סיכום. הרגעים יתווספו אליו, ושום דבר לא יימחק.', 'ביטול|פעולה',
  'בשני הימים יש תשובה לאותה שאלה. מה להשאיר?', 'הועבר ל-{d}', 'הועבר לאתמול', 'הועבר להיום', 'הסיכום של {d}', 'העבר ליום אחר',
  'יום אחר…', 'לאיזה יום שייך הסיכום הזה?', 'להעביר ל-{d}', 'להעביר לאתמול', 'להעביר להיום', 'על אתמול', 'על אתמול או על היום?', 'על היום', 'תשובה נוספת'];
const A = {
  en: ['Yesterday isn’t summed up yet.', 'That day already has a summary. The moments will be added to it, and nothing will be deleted.', 'Undo',
    'Both days answered the same question. Which answer should stay?', 'Moved to {d}', 'Moved to yesterday', 'Moved to today', 'The summary of {d}', 'Move to another day',
    'Another day…', 'Which day does this summary belong to?', 'Move to {d}', 'Move to yesterday', 'Move to today', 'About yesterday', 'About yesterday or today?', 'About today', 'Another answer'],
  de: ['Für gestern gibt es noch keinen Rückblick.', 'Dieser Tag hat schon einen Rückblick. Die Momente kommen dazu, und nichts wird gelöscht.', 'Rückgängig',
    'An beiden Tagen wurde dieselbe Frage beantwortet. Welche Antwort soll bleiben?', 'Verschoben auf {d}', 'Auf gestern verschoben', 'Auf heute verschoben', 'Der Rückblick vom {d}', 'Auf einen anderen Tag verschieben',
    'Anderer Tag…', 'Zu welchem Tag gehört dieser Rückblick?', 'Auf {d} verschieben', 'Auf gestern verschieben', 'Auf heute verschieben', 'Über gestern', 'Über gestern oder über heute?', 'Über heute', 'Weitere Antwort'],
  es: ['Ayer todavía no tiene resumen.', 'Ese día ya tiene un resumen. Los momentos se añadirán y no se borrará nada.', 'Deshacer',
    'Los dos días responden a la misma pregunta. ¿Qué respuesta se queda?', 'Movido al {d}', 'Movido a ayer', 'Movido a hoy', 'El resumen del {d}', 'Mover a otro día',
    'Otro día…', '¿A qué día pertenece este resumen?', 'Mover al {d}', 'Mover a ayer', 'Mover a hoy', 'Sobre ayer', '¿Sobre ayer o sobre hoy?', 'Sobre hoy', 'Otra respuesta'],
  fr: ['Hier n’a pas encore de bilan.', 'Ce jour a déjà un bilan. Les moments y seront ajoutés, et rien ne sera supprimé.', 'Annuler',
    'Les deux jours répondent à la même question. Quelle réponse garder ?', 'Déplacé au {d}', 'Déplacé à hier', 'Déplacé à aujourd’hui', 'Le bilan du {d}', 'Déplacer vers un autre jour',
    'Un autre jour…', 'À quel jour appartient ce bilan ?', 'Déplacer au {d}', 'Déplacer à hier', 'Déplacer à aujourd’hui', 'Sur hier', 'Sur hier ou sur aujourd’hui ?', 'Sur aujourd’hui', 'Autre réponse'],
  it: ['Ieri non ha ancora un riepilogo.', 'Quel giorno ha già un riepilogo. I momenti verranno aggiunti e non verrà cancellato nulla.', 'Annulla',
    'Entrambi i giorni rispondono alla stessa domanda. Quale risposta tenere?', 'Spostato a {d}', 'Spostato a ieri', 'Spostato a oggi', 'Il riepilogo di {d}', 'Sposta a un altro giorno',
    'Un altro giorno…', 'A quale giorno appartiene questo riepilogo?', 'Sposta a {d}', 'Sposta a ieri', 'Sposta a oggi', 'Su ieri', 'Su ieri o su oggi?', 'Su oggi', 'Un’altra risposta'],
  pt: ['Ontem ainda não tem resumo.', 'Esse dia já tem um resumo. Os momentos serão adicionados e nada será apagado.', 'Desfazer',
    'Os dois dias respondem à mesma pergunta. Qual resposta fica?', 'Movido para {d}', 'Movido para ontem', 'Movido para hoje', 'O resumo de {d}', 'Mover para outro dia',
    'Outro dia…', 'A que dia pertence este resumo?', 'Mover para {d}', 'Mover para ontem', 'Mover para hoje', 'Sobre ontem', 'Sobre ontem ou sobre hoje?', 'Sobre hoje', 'Outra resposta'],
  ja: ['昨日の振り返りはまだです。', 'その日にはすでに振り返りがあります。瞬間はそこに加わり、何も消えません。', '元に戻す',
    'どちらの日にも同じ質問への答えがあります。どちらを残しますか？', '{d}に移しました', '昨日に移しました', '今日に移しました', '{d}の振り返り', '別の日に移す',
    'ほかの日…', 'この振り返りはどの日のものですか？', '{d}に移す', '昨日に移す', '今日に移す', '昨日のこと', '昨日のこと？それとも今日のこと？', '今日のこと', 'ほかの答え'],
  'zh-Hans': ['昨天还没有总结。', '那一天已经有总结了。瞬间会加进去，什么都不会删除。', '撤销',
    '两天都回答了同一个问题。保留哪个答案？', '已移到{d}', '已移到昨天', '已移到今天', '{d}的总结', '移到另一天',
    '其他日期…', '这份总结属于哪一天？', '移到{d}', '移到昨天', '移到今天', '关于昨天', '关于昨天，还是今天？', '关于今天', '其他答案'],
  'zh-Hant': ['昨天還沒有收尾。', '那一天已經有收尾了。瞬間會加進去，什麼都不會刪除。', '復原',
    '兩天都回答了同一個問題。保留哪個答案？', '已移到{d}', '已移到昨天', '已移到今天', '{d}的收尾', '移到另一天',
    '其他日期…', '這份收尾屬於哪一天？', '移到{d}', '移到昨天', '移到今天', '關於昨天', '關於昨天，還是今天？', '關於今天', '其他答案'],
  ar: ['لم تُكتب مراجعة الأمس بعد.', 'لهذا اليوم مراجعة من قبل. ستُضاف إليها اللحظات، ولن يُحذف شيء.', 'تراجع',
    'في اليومين إجابة عن السؤال نفسه. أيّ إجابة تبقى؟', 'نُقلت إلى {d}', 'نُقلت إلى الأمس', 'نُقلت إلى اليوم', 'مراجعة {d}', 'انقلها إلى يوم آخر',
    'يوم آخر…', 'إلى أيّ يوم تنتمي هذه المراجعة؟', 'انقلها إلى {d}', 'انقلها إلى الأمس', 'انقلها إلى اليوم', 'عن الأمس', 'عن الأمس أم عن اليوم؟', 'عن اليوم', 'إجابة أخرى'],
};
for (const [l, v] of Object.entries(A)) {
  if (v.length !== K.length) throw new Error(l + ': ' + v.length + ' answers for ' + K.length + ' keys');
  put(`data/lang/${l}.json`, Object.fromEntries(K.map((k, i) => [k, v[i]])));
}
put('data/he-f.json', { 'העבר ליום אחר': 'העבירי ליום אחר' });
put('data/he-x.json', { 'העבר ליום אחר': 'העבירו ליום אחר' });
console.log('done');
