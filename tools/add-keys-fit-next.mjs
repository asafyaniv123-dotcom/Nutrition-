/* The next workout's targets and why (31 Dec): 16 texts in every language, and the four of the old advice leave. Safe to run again. */
import fs from 'node:fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const T = `{r} חזרות היו קלות|{r} reps felt easy|{r} Wiederholungen waren leicht|{r} repeticiones fueron fáciles|{r} répétitions, c'était facile|{r} ripetizioni erano facili|{r} repetições foram fáceis|{r}回は楽だった|{r} 次很轻松|{r} 次很輕鬆|كان عدد {r} سهلًا
{r} שניות היו קלות|{r} seconds felt easy|{r} Sekunden waren leicht|{r} segundos fueron fáciles|{r} secondes, c'était facile|{r} secondi erano facili|{r} segundos foram fáceis|{r}秒は楽だった|{r} 秒很轻松|{r} 秒很輕鬆|كانت {r} ثانية سهلة
{w} היה כבד מדי|{w} was too heavy|{w} war zu schwer|{w} fue demasiado|{w}, c'était trop lourd|{w} era troppo|{w} foi pesado demais|{w}は重すぎた|{w} 太重了|{w} 太重了|كان {w} ثقيلًا جدًا
{w} היה קל|{w} felt easy|{w} war leicht|{w} fue fácil|{w}, c'était facile|{w} era facile|{w} foi fácil|{w}は楽だった|{w} 很轻松|{w} 很輕鬆|كان {w} سهلًا
היה קל, אבל קודם {r} בכל סט|Easy, but first {r} in every set|Leicht, aber erst {r} in jedem Satz|Fácil, pero primero {r} en cada serie|Facile, mais d'abord {r} à chaque série|Facile, ma prima {r} in ogni serie|Fácil, mas primeiro {r} em cada série|楽だったけど、まず全セット{r}回|很轻松，但先每组做到 {r} 次|很輕鬆，但先每組做到 {r} 次|كان سهلًا، لكن أولًا {r} في كل مجموعة
אותו דבר שוב|The same again|Noch einmal dasselbe|Lo mismo otra vez|Pareil encore une fois|Di nuovo uguale|O mesmo de novo|もう一度同じ内容で|再做一次同样的|再做一次同樣的|الشيء نفسه مرة أخرى
האימון היה קשה מדי|The workout was too hard|Das Training war zu hart|El entrenamiento fue demasiado duro|La séance était trop dure|L'allenamento era troppo duro|O treino foi pesado demais|トレーニングがきつすぎた|这次训练太累了|這次訓練太累了|كان التمرين صعبًا جدًا
היה עד הסוף, אז עוד פעם|You were at your limit, so once more|Das war am Limit, also noch einmal|Fue hasta el límite, así que otra vez|C'était la limite, donc encore une fois|Eri al limite, quindi ancora una volta|Foi no limite, então mais uma vez|限界だったので、もう一度|已到极限，再来一次|已到極限，再來一次|كان ذلك أقصى حد، فمرة أخرى
כדאי להוסיף משקל או לבחור גרסה קשה יותר|Time to add weight or pick a harder version|Zeit für Gewicht oder eine schwerere Variante|Toca añadir peso o una versión más difícil|Il est temps d'ajouter du poids ou une version plus dure|È ora di aggiungere peso o una versione più difficile|Hora de adicionar peso ou uma versão mais difícil|重さを足すか、難しい種目を選ぶ時期です|该加重量或换更难的动作了|該加重量或換更難的動作了|حان وقت إضافة وزن أو نسخة أصعب
להוסיף משקל או גרסה קשה יותר|Add weight or a harder version|Gewicht oder eine schwerere Variante|Más peso o una versión más difícil|Du poids ou une version plus dure|Più peso o una versione più difficile|Mais peso ou uma versão mais difícil|重さを足すか、難しい種目に|加重量或换更难的动作|加重量或換更難的動作|إضافة وزن أو نسخة أصعب
לפי מה שבחרת|What you chose|So hast du es gewählt|Lo que elegiste|Ce que tu as choisi|Quello che hai scelto|O que você escolheu|自分で選んだ目標|你自己选的|你自己選的|حسب ما اخترته
קודם {r} בכל סט|First {r} in every set|Erst {r} in jedem Satz|Primero {r} en cada serie|D'abord {r} à chaque série|Prima {r} in ogni serie|Primeiro {r} em cada série|まず全セット{r}回|先每组做到 {r} 次|先每組做到 {r} 次|أولًا {r} في كل مجموعة
הצלחת {r} עם {w}|You did {r} with {w}|{r} mit {w} geschafft|Hiciste {r} con {w}|Tu as fait {r} avec {w}|Hai fatto {r} con {w}|Você fez {r} com {w}|{w}で{r}回できた|用 {w} 做到了 {r} 次|用 {w} 做到了 {r} 次|أكملت {r} بوزن {w}
הצלחת {r} בכל סט|You did {r} in every set|{r} in jedem Satz geschafft|Hiciste {r} en cada serie|Tu as fait {r} à chaque série|Hai fatto {r} in ogni serie|Você fez {r} em cada série|全セット{r}できた|每组都做到了 {r}|每組都做到了 {r}|أكملت {r} في كل مجموعة
הצלחת {r}, אז פחות עזרה|You did {r}, so less help|{r} geschafft, also weniger Hilfe|Hiciste {r}, así que menos ayuda|Tu as fait {r}, donc moins d'aide|Hai fatto {r}, quindi meno aiuto|Você fez {r}, então menos ajuda|{r}回できたので、補助を減らす|做到了 {r} 次，减少助力|做到了 {r} 次，減少助力|أكملت {r}، لذلك مساعدة أقل
קודם {r} שניות בכל סט|First {r} seconds in every set|Erst {r} Sekunden in jedem Satz|Primero {r} segundos en cada serie|D'abord {r} secondes à chaque série|Prima {r} secondi in ogni serie|Primeiro {r} segundos em cada série|まず全セット{r}秒|先每组坚持 {r} 秒|先每組撐 {r} 秒|أولًا {r} ثانية في كل مجموعة`.split('\n').map((l) => l.split('|'));
const OLD = ['אתה בתוך הטווח. חזור על {w} ונסה להוסיף חזרה.', 'הוסף חזרות או משקל', 'השלמת {hi}+ חזרות בכל הסטים במשקל {w}.', 'לא הגעת ל־{lo} חזרות באף סט. המשקל גבוה מדי כרגע.', 'עברת את הטווח בכל הסטים במשקל הגוף.'];
L.forEach((l, i) => {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const r of T) { if (r.length !== 11) throw new Error(r.length + ': ' + r[0]); d[r[0]] = r[i + 1]; }
  for (const k of OLD) delete d[k];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
});
for (const f of ['data/he-f.json', 'data/he-x.json']) {
  const raw = fs.readFileSync(f, 'utf8'), d = JSON.parse(raw); if (!OLD.some((k) => k in d)) continue;
  for (const k of OLD) delete d[k];
  const ind = /^\{\r?\n( *)/.exec(raw); fs.writeFileSync(f, JSON.stringify(d, null, ind ? ind[1].length : 0) + (raw.endsWith('\n') ? '\n' : ''));
}
