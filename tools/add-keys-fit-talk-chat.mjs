/* The talk about a workout (29 Dec), in every language. Run once: node tools/add-keys-fit-talk-chat.mjs */
import fs from 'fs';
const K = ['האימון שלך', 'כל הכבוד, {name}. על מה נדבר?', 'כל הכבוד. על מה נדבר?', 'כמה זמן לנוח?', 'מה לעשות באימון הבא?', 'מה כדאי לאכול עכשיו?', 'או לכתוב כאן…', 'עוד משהו?', 'לענות למיפ…',
  'אפשר לאמן שוב ב{d}', 'למה?', 'מחר אפשר לאמן', '{rest} ל{muscle}', 'האימון הבא ייפתח על המשקלים האלה. אפשר לשנות אותם תוך כדי.', '{a} עד {b} גרם חלבון', 'בארוחה הקרובה',
  'קופסת טונה', 'גביע קוטג׳, 250 גרם', 'חזה עוף, 120 גרם', 'לרשום ארוחה', 'במקום {w}', 'מתאים לי', 'כן, להקל', 'נשמר לאימון הבא', 'לנסות שוב',
  'היו {n} סטים', 'היו {n} סטים, וחלקם עד הסוף', 'היו {n} סטים, והאימון היה קשה', '{n} סטים של {r}', 'נשארו לך היום {n} גרם חלבון.'];
const two = (one, other) => ({ one, other });
const A = {
  en: ['Your workout', 'Well done, {name}. What shall we talk about?', 'Well done. What shall we talk about?', 'How long should I rest?', 'What should I do next workout?', 'What should I eat now?', 'Or write here…', 'Anything else?', 'Reply to Mip…',
    'Ready to train again on {d}', 'Why?', 'Tomorrow you can train', '{muscle}: {rest}', 'Your next workout opens on these weights. You can change them as you go.', '{a} to {b} g of protein', 'In your next meal',
    'A can of tuna', 'Cottage cheese, 250 g', 'Chicken breast, 120 g', 'Log a meal', 'Instead of {w}', 'Works for me', 'Yes, go lighter', 'Saved for next time', 'Try again',
    two('{n} set', '{n} sets'), two('{n} set, to the limit', '{n} sets, some to the limit'), two('{n} set, and the workout was hard', '{n} sets, and the workout was hard'), two('{n} set of {r}', '{n} sets of {r}'), two('{n} g of protein left today.', '{n} g of protein left today.')],
  de: ['Dein Training', 'Gut gemacht, {name}. Worüber reden wir?', 'Gut gemacht. Worüber reden wir?', 'Wie lange soll ich pausieren?', 'Was mache ich im nächsten Training?', 'Was soll ich jetzt essen?', 'Oder hier schreiben…', 'Noch etwas?', 'Mip antworten…',
    'Wieder trainierbar am {d}', 'Warum?', 'Morgen trainierbar', '{muscle}: {rest}', 'Dein nächstes Training startet mit diesen Gewichten. Du kannst sie währenddessen ändern.', '{a} bis {b} g Eiweiß', 'In der nächsten Mahlzeit',
    'Eine Dose Thunfisch', 'Hüttenkäse, 250 g', 'Hähnchenbrust, 120 g', 'Mahlzeit eintragen', 'Statt {w}', 'Passt für mich', 'Ja, leichter', 'Fürs nächste Mal gespeichert', 'Erneut versuchen',
    two('{n} Satz', '{n} Sätze'), two('{n} Satz, bis ans Limit', '{n} Sätze, einige bis ans Limit'), two('{n} Satz, und das Training war schwer', '{n} Sätze, und das Training war schwer'), two('{n} Satz mit {r}', '{n} Sätze mit {r}'), two('Heute noch {n} g Eiweiß übrig.', 'Heute noch {n} g Eiweiß übrig.')],
  es: ['Tu entrenamiento', 'Bien hecho, {name}. ¿De qué hablamos?', 'Bien hecho. ¿De qué hablamos?', '¿Cuánto debo descansar?', '¿Qué hago en el próximo entrenamiento?', '¿Qué me conviene comer ahora?', 'O escribe aquí…', '¿Algo más?', 'Responder a Mip…',
    'Listo para entrenar de nuevo el {d}', '¿Por qué?', 'Mañana puedes entrenar', '{muscle}: {rest}', 'Tu próximo entrenamiento empezará con estos pesos. Puedes cambiarlos sobre la marcha.', 'De {a} a {b} g de proteína', 'En la próxima comida',
    'Una lata de atún', 'Requesón, 250 g', 'Pechuga de pollo, 120 g', 'Registrar una comida', 'En lugar de {w}', 'Me va bien', 'Sí, más ligero', 'Guardado para la próxima vez', 'Reintentar',
    two('{n} serie', '{n} series'), two('{n} serie, al límite', '{n} series, algunas al límite'), two('{n} serie, y el entrenamiento fue duro', '{n} series, y el entrenamiento fue duro'), two('{n} serie de {r}', '{n} series de {r}'), two('Hoy te queda {n} g de proteína.', 'Hoy te quedan {n} g de proteína.')],
  fr: ['Ta séance', 'Bravo, {name}. De quoi parle-t-on ?', 'Bravo. De quoi parle-t-on ?', 'Combien de temps me reposer ?', 'Que faire à la prochaine séance ?', 'Que manger maintenant ?', 'Ou écris ici…', 'Autre chose ?', 'Répondre à Mip…',
    'À retravailler dès {d}', 'Pourquoi ?', 'Demain, tu peux travailler', '{muscle} : {rest}', 'Ta prochaine séance s’ouvrira sur ces charges. Tu peux les changer en cours de route.', '{a} à {b} g de protéines', 'Au prochain repas',
    'Une boîte de thon', 'Fromage cottage, 250 g', 'Blanc de poulet, 120 g', 'Noter un repas', 'Au lieu de {w}', 'Ça me va', 'Oui, plus léger', 'Enregistré pour la prochaine fois', 'Réessayer',
    two('{n} série', '{n} séries'), two('{n} série, jusqu’à la limite', '{n} séries, dont certaines jusqu’à la limite'), two('{n} série, et la séance était dure', '{n} séries, et la séance était dure'), two('{n} série de {r}', '{n} séries de {r}'), two('Il te reste {n} g de protéines aujourd’hui.', 'Il te reste {n} g de protéines aujourd’hui.')],
  it: ['Il tuo allenamento', 'Ben fatto, {name}. Di cosa parliamo?', 'Ben fatto. Di cosa parliamo?', 'Quanto devo riposare?', 'Cosa faccio al prossimo allenamento?', 'Cosa mi conviene mangiare ora?', 'Oppure scrivi qui…', 'Altro?', 'Rispondi a Mip…',
    'Si può riallenare da {d}', 'Perché?', 'Domani puoi allenare', '{muscle}: {rest}', 'Il prossimo allenamento partirà da questi pesi. Puoi cambiarli mentre ti alleni.', 'Da {a} a {b} g di proteine', 'Al prossimo pasto',
    'Una scatoletta di tonno', 'Fiocchi di latte, 250 g', 'Petto di pollo, 120 g', 'Registra un pasto', 'Invece di {w}', 'Mi va bene', 'Sì, più leggero', 'Salvato per la prossima volta', 'Riprova',
    two('{n} serie', '{n} serie'), two('{n} serie, al limite', '{n} serie, alcune al limite'), two('{n} serie, e l’allenamento è stato duro', '{n} serie, e l’allenamento è stato duro'), two('{n} serie da {r}', '{n} serie da {r}'), two('Oggi ti resta {n} g di proteine.', 'Oggi ti restano {n} g di proteine.')],
  pt: ['O teu treino', 'Muito bem, {name}. De que falamos?', 'Muito bem. De que falamos?', 'Quanto tempo devo descansar?', 'O que faço no próximo treino?', 'O que devo comer agora?', 'Ou escreve aqui…', 'Mais alguma coisa?', 'Responder ao Mip…',
    'Pronto para treinar de novo: {d}', 'Porquê?', 'Amanhã podes treinar', '{muscle}: {rest}', 'O próximo treino abre com estes pesos. Podes mudá-los durante o treino.', '{a} a {b} g de proteína', 'Na próxima refeição',
    'Uma lata de atum', 'Queijo cottage, 250 g', 'Peito de frango, 120 g', 'Registar uma refeição', 'Em vez de {w}', 'Serve-me', 'Sim, mais leve', 'Guardado para a próxima vez', 'Tentar de novo',
    two('{n} série', '{n} séries'), two('{n} série, até ao limite', '{n} séries, algumas até ao limite'), two('{n} série, e o treino foi duro', '{n} séries, e o treino foi duro'), two('{n} série de {r}', '{n} séries de {r}'), two('Hoje falta-te {n} g de proteína.', 'Hoje faltam-te {n} g de proteína.')],
  ja: ['今日のトレーニング', 'お疲れさま、{name}。何を話そうか？', 'お疲れさま。何を話そうか？', 'どのくらい休めばいい？', '次のトレーニングは何をする？', '今、何を食べるといい？', 'ここに書いてもOK…', 'ほかには？', 'ミップに返信…',
    '{d}にまた鍛えられます', 'なぜ？', '明日鍛えられる部位', '{muscle}：{rest}', '次のトレーニングはこの重量から始まります。途中で変えられます。', 'たんぱく質{a}〜{b}g', '次の食事で',
    'ツナ缶1つ', 'カッテージチーズ 250g', '鶏むね肉 120g', '食事を記録', '{w}の代わりに', 'これでいい', 'うん、軽くする', '次回用に保存しました', 'もう一度試す',
    { other: '{n}セット' }, { other: '{n}セット、限界まで行ったものもあり' }, { other: '{n}セット、きついトレーニングでした' }, { other: '{r} × {n}セット' }, { other: '今日のたんぱく質はあと{n}g。' }],
  'zh-Hans': ['你的训练', '做得好，{name}。聊点什么？', '做得好。聊点什么？', '该休息多久？', '下次训练做什么？', '现在吃什么好？', '或者写在这里…', '还有别的吗？', '回复 Mip…',
    '{d}可以再练', '为什么？', '明天可以练', '{muscle}：{rest}', '下次训练会从这些重量开始，过程中可以调整。', '{a} 到 {b} 克蛋白质', '在下一餐里',
    '一罐金枪鱼', '茅屋奶酪，250 克', '鸡胸肉，120 克', '记录一餐', '原为 {w}', '适合我', '好，减轻一点', '已为下次保存', '再试一次',
    { other: '{n} 组' }, { other: '{n} 组，部分做到力竭' }, { other: '{n} 组，而且训练很辛苦' }, { other: '{n} 组，每组 {r}' }, { other: '今天还差 {n} 克蛋白质。' }],
  'zh-Hant': ['你的訓練', '做得好，{name}。聊點什麼？', '做得好。聊點什麼？', '該休息多久？', '下次訓練做什麼？', '現在吃什麼好？', '或者寫在這裡…', '還有別的嗎？', '回覆 Mip…',
    '{d}可以再練', '為什麼？', '明天可以練', '{muscle}：{rest}', '下次訓練會從這些重量開始，過程中可以調整。', '{a} 到 {b} 克蛋白質', '在下一餐裡',
    '一罐鮪魚', '茅屋起司，250 克', '雞胸肉，120 克', '記錄一餐', '原為 {w}', '適合我', '好，減輕一點', '已為下次儲存', '再試一次',
    { other: '{n} 組' }, { other: '{n} 組，部分做到力竭' }, { other: '{n} 組，而且訓練很辛苦' }, { other: '{n} 組，每組 {r}' }, { other: '今天還差 {n} 克蛋白質。' }],
  ar: ['تمرينك', 'أحسنت، {name}. عمّ نتحدث؟', 'أحسنت. عمّ نتحدث؟', 'كم أحتاج من الراحة؟', 'ماذا أفعل في التمرين القادم؟', 'ماذا آكل الآن؟', 'أو اكتب هنا…', 'شيء آخر؟', 'الرد على ميب…',
    'يمكن التمرين مجددًا يوم {d}', 'لماذا؟', 'غدًا يمكن تمرين', '{muscle}: {rest}', 'سيبدأ التمرين القادم بهذه الأوزان. يمكن تغييرها أثناء التمرين.', '{a} إلى {b} غرامًا من البروتين', 'في الوجبة القادمة',
    'علبة تونة', 'جبن قريش، ٢٥٠ غرامًا', 'صدر دجاج، ١٢٠ غرامًا', 'تسجيل وجبة', 'بدلًا من {w}', 'يناسبني', 'نعم، أخف', 'حُفظ للمرة القادمة', 'إعادة المحاولة',
    { zero: '{n} مجموعة', one: 'مجموعة واحدة', two: 'مجموعتان', few: '{n} مجموعات', many: '{n} مجموعة', other: '{n} مجموعة' },
    { zero: '{n} مجموعة', one: 'مجموعة واحدة حتى الحد الأقصى', two: 'مجموعتان، بعضهما حتى الحد الأقصى', few: '{n} مجموعات، بعضها حتى الحد الأقصى', many: '{n} مجموعة، بعضها حتى الحد الأقصى', other: '{n} مجموعة، بعضها حتى الحد الأقصى' },
    { zero: '{n} مجموعة، وكان التمرين صعبًا', one: 'مجموعة واحدة، وكان التمرين صعبًا', two: 'مجموعتان، وكان التمرين صعبًا', few: '{n} مجموعات، وكان التمرين صعبًا', many: '{n} مجموعة، وكان التمرين صعبًا', other: '{n} مجموعة، وكان التمرين صعبًا' },
    { zero: '{n} مجموعة من {r}', one: 'مجموعة واحدة من {r}', two: 'مجموعتان من {r}', few: '{n} مجموعات من {r}', many: '{n} مجموعة من {r}', other: '{n} مجموعة من {r}' },
    { zero: 'بقي لك اليوم {n} غرام من البروتين.', one: 'بقي لك اليوم غرام واحد من البروتين.', two: 'بقي لك اليوم غرامان من البروتين.', few: 'بقي لك اليوم {n} غرامات من البروتين.', many: 'بقي لك اليوم {n} غرامًا من البروتين.', other: 'بقي لك اليوم {n} غرام من البروتين.' }],
};
for (const [l, v] of Object.entries(A)) {
  if (v.length !== K.length) throw new Error(l + ' has ' + v.length + ' of ' + K.length);
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  K.forEach((k, i) => { if (d[k] === undefined) d[k] = v[i]; else console.log(l, 'already has', k); }); fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
