// node tools/patches/month-recap/lang.mjs - the monthly recap's strings in every shipped language, written
//   from the English, plus the Hebrew feminine (he-f) and plural (he-x) answers. Adds a key only where it is
//   missing, so it can be run again; run node tools/build-lang-template.mjs --check after it.
import fs from 'node:fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const S = {
 'הסיכום של {m} מוכן': ['Your {m} recap is ready', 'Dein Rückblick auf {m} ist fertig', 'Tu resumen de {m} está listo', '{m} : ton bilan est prêt', 'Il tuo riepilogo di {m} è pronto', 'Seu resumo de {m} está pronto', '{m}のふり返りができました', '你的{m}回顾好了', '你的{m}回顧好了', 'ملخص شهر {m} جاهز'],
 'הסיכום של {m}': ['Your {m} recap', 'Dein Rückblick auf {m}', 'Tu resumen de {m}', 'Ton bilan : {m}', 'Il tuo riepilogo di {m}', 'Seu resumo de {m}', '{m}のふり返り', '你的{m}回顾', '你的{m}回顧', 'ملخص شهر {m}'],
 'החודשים שלך': ['Your months', 'Deine Monate', 'Tus meses', 'Tes mois', 'I tuoi mesi', 'Seus meses', 'あなたの月', '你的月份', '你的月份', 'أشهرك'],
 'נבנה ערב אחרי ערב': ['Filling up, evening by evening', 'Füllt sich Abend für Abend', 'Se llena noche a noche', 'Se remplit soir après soir', 'Si riempie sera dopo sera', 'Vai se enchendo noite a noite', '一晩ずつ育っています', '一晚一晚地积累', '一晚一晚地累積', 'يمتلئ مساءً بعد مساء'],
 'לקחת לחודש הזה': ['Carrying this month', 'Für diesen Monat mitgenommen', 'Te llevaste este mes', 'Emporté ce mois-ci', 'Portato in questo mese', 'Você levou para este mês', '今月持ってきたこと', '这个月带着的一句话', '這個月帶著的一句話', 'أخذته لهذا الشهر'],
 'הסיכום החודשי': ['Monthly recap', 'Monatsrückblick', 'Resumen del mes', 'Bilan du mois', 'Riepilogo del mese', 'Resumo do mês', '今月のふり返り', '月度回顾', '月度回顧', 'الملخص الشهري'],
 'סיכום חודש {m} שלך': ['Your month of {m}', 'Dein {m}', 'Tu mes de {m}', 'Ton {m}', 'Il tuo {m}', 'Seu {m}', 'あなたの{m}', '你的{m}', '你的{m}', 'شهر {m} الخاص بك'],
 'מוכן לצפייה': ['is ready to see', 'ist bereit', 'está listo para ver', 'est prêt', 'è pronto da vedere', 'está pronto para ver', 'ができあがりました', '准备好了', '準備好了', 'جاهز للمشاهدة'],
 'אספתי לך את כל החודש במקום אחד.': ['I gathered your whole month in one place.', 'Ich habe deinen ganzen Monat an einem Ort gesammelt.', 'Reuní todo tu mes en un solo lugar.', "J'ai rassemblé tout ton mois au même endroit.", 'Ho raccolto tutto il tuo mese in un unico posto.', 'Reuni o seu mês inteiro num só lugar.', 'あなたの一か月を、ひとつの場所に集めました。', '我把你的整个月收在了一个地方。', '我把你的整個月收在了一個地方。', 'جمعت لك شهرك كله في مكان واحد.'],
 'לצפייה בסיכום': ['See the recap', 'Rückblick ansehen', 'Ver el resumen', 'Voir le bilan', 'Vedi il riepilogo', 'Ver o resumo', 'ふり返りを見る', '查看回顾', '查看回顧', 'عرض الملخص'],
 'לא פספסת אף ערב ב{m}.': ["You didn't miss a single evening in {m}.", 'Im {m} hast du keinen einzigen Abend ausgelassen.', 'No te perdiste ni una noche en {m}.', "Tu n'as manqué aucune soirée en {m}.", 'Non hai saltato nemmeno una sera a {m}.', 'Você não perdeu nenhuma noite em {m}.', '{m}は一晩も欠かしませんでした。', '{m}你一个晚上都没有错过。', '{m}你一個晚上都沒有錯過。', 'لم يغب عنك أي مساء في {m}.'],
 'כל חרוז הוא ערב שסיכמת.': ['Every bead is an evening you closed.', 'Jede Perle ist ein Abend, den du abgeschlossen hast.', 'Cada cuenta es una noche que cerraste.', 'Chaque perle est une soirée que tu as bouclée.', 'Ogni perla è una sera che hai chiuso.', 'Cada conta é uma noite que você fechou.', 'ひと粒ずつが、あなたが締めくくった夜です。', '每一颗珠子，都是你收尾的一个晚上。', '每一顆珠子，都是你收尾的一個晚上。', 'كل خرزة هي مساء أغلقته.'],
 'מיפ התחמם איתך לאורך כל החודש.': ['Mip grew warmer with you all month.', 'Mip ist den ganzen Monat mit dir wärmer geworden.', 'Mip se fue calentando contigo todo el mes.', "Mip s'est réchauffé avec toi tout le mois.", 'Mip si è scaldato con te per tutto il mese.', 'Mip foi se aquecendo com você o mês inteiro.', 'Mipはこの一か月、あなたと一緒にあたたまりました。', 'Mip 整个月都和你一起暖了起来。', 'Mip 整個月都和你一起暖了起來。', 'دفئ Mip معك طوال الشهر.'],
 'סיבוב באצבע · הקשה הופכת את התמונה': ['Turn it with a finger · tap to flip a photo', 'Mit dem Finger drehen · Tippen dreht ein Foto um', 'Gira con el dedo · toca para dar la vuelta a una foto', 'Tourne du doigt · touche pour retourner une photo', 'Gira con il dito · tocca per girare una foto', 'Gire com o dedo · toque para virar uma foto', '指で回す · タップで写真を裏返す', '用手指转动 · 轻点翻转照片', '用手指轉動 · 輕點翻轉照片', 'التدوير بالإصبع · اللمس يقلب الصورة'],
 'החודש עלה לאט למעלה': ['The month slowly climbed', 'Der Monat ging langsam bergauf', 'El mes fue subiendo poco a poco', 'Le mois est monté doucement', 'Il mese è salito piano piano', 'O mês foi subindo aos poucos', 'この一か月は、ゆっくり上向きでした', '这个月慢慢地往上走', '這個月慢慢地往上走', 'ارتفع الشهر ببطء'],
 'החודש ירד קצת לקראת הסוף': ['The month dipped toward the end', 'Gegen Ende ging der Monat etwas nach unten', 'El mes bajó un poco hacia el final', 'Le mois a un peu baissé vers la fin', "Il mese è sceso un po' verso la fine", 'O mês caiu um pouco no final', '月の終わりにかけて、少し下がりました', '这个月到月底有点往下', '這個月到月底有點往下', 'انخفض الشهر قليلًا قرب نهايته'],
 'החודש נשאר יציב': ['The month held steady', 'Der Monat blieb stabil', 'El mes se mantuvo estable', 'Le mois est resté stable', 'Il mese è rimasto stabile', 'O mês ficou estável', 'この一か月は安定していました', '这个月很平稳', '這個月很平穩', 'بقي الشهر ثابتًا'],
 'גרירה על הקו מראה כל ערב': ['Drag along the line to see each evening', 'Zieh über die Linie, um jeden Abend zu sehen', 'Desliza por la línea para ver cada noche', 'Glisse le long de la ligne pour voir chaque soir', 'Trascina lungo la linea per vedere ogni sera', 'Arraste pela linha para ver cada noite', '線をなぞると、その夜が見られます', '沿着线拖动，查看每个晚上', '沿著線拖動，查看每個晚上', 'السحب على الخط يُظهر كل مساء'],
 'המילה של החודש': ['The word of the month', 'Das Wort des Monats', 'La palabra del mes', 'Le mot du mois', 'La parola del mese', 'A palavra do mês', '今月のことば', '本月的词', '本月的詞', 'كلمة الشهر'],
 'כשסיימת את היום, זו המילה שבחרת הכי הרבה': ['When you closed the day, this was the word you chose most', 'Beim Abschließen des Tages hast du dieses Wort am häufigsten gewählt', 'Al cerrar el día, esta fue la palabra que más elegiste', "En bouclant ta journée, c'est le mot que tu as le plus choisi", 'Chiudendo la giornata, questa è la parola che hai scelto di più', 'Ao fechar o dia, esta foi a palavra que você mais escolheu', '一日を締めくくるとき、いちばん多く選んだことば', '结束一天时，你最常选的词', '結束一天時，你最常選的詞', 'عند إغلاق يومك، هذه هي الكلمة التي اخترتها أكثر من غيرها'],
 'רובם בשבוע הראשון.': ['Mostly in the first week.', 'Meistens in der ersten Woche.', 'Sobre todo en la primera semana.', 'Surtout la première semaine.', 'Soprattutto nella prima settimana.', 'Principalmente na primeira semana.', '多くは最初の週でした。', '大多在第一周。', '大多在第一週。', 'معظمها في الأسبوع الأول.'],
 'רובם בשבוע השני.': ['Mostly in the second week.', 'Meistens in der zweiten Woche.', 'Sobre todo en la segunda semana.', 'Surtout la deuxième semaine.', 'Soprattutto nella seconda settimana.', 'Principalmente na segunda semana.', '多くは2週目でした。', '大多在第二周。', '大多在第二週。', 'معظمها في الأسبوع الثاني.'],
 'רובם בשבוע השלישי.': ['Mostly in the third week.', 'Meistens in der dritten Woche.', 'Sobre todo en la tercera semana.', 'Surtout la troisième semaine.', 'Soprattutto nella terza settimana.', 'Principalmente na terceira semana.', '多くは3週目でした。', '大多在第三周。', '大多在第三週。', 'معظمها في الأسبوع الثالث.'],
 'רובם בשבוע האחרון.': ['Mostly in the last week.', 'Meistens in der letzten Woche.', 'Sobre todo en la última semana.', 'Surtout la dernière semaine.', "Soprattutto nell'ultima settimana.", 'Principalmente na última semana.', '多くは最後の週でした。', '大多在最后一周。', '大多在最後一週。', 'معظمها في الأسبوع الأخير.'],
 'פעם אחת בכל החודש, ב-{d}.': ['Just once all month, on {d}.', 'Nur einmal im ganzen Monat, am {d}.', 'Solo una vez en todo el mes, el {d}.', 'Une seule fois dans le mois, le {d}.', 'Una sola volta in tutto il mese, il {d}.', 'Só uma vez no mês inteiro, em {d}.', 'この一か月で一度だけ、{d}。', '整个月只有一次，在{d}。', '整個月只有一次，在{d}。', 'مرة واحدة فقط طوال الشهر، في {d}.'],
 'הקשה על מילה מראה את הערבים שלה': ['Tap a word to see its evenings', 'Tippe auf ein Wort, um seine Abende zu sehen', 'Toca una palabra para ver sus noches', 'Touche un mot pour voir ses soirées', 'Tocca una parola per vedere le sue sere', 'Toque numa palavra para ver as noites dela', 'ことばをタップすると、その夜が見られます', '轻点一个词，查看它的晚上', '輕點一個詞，查看它的晚上', 'لمس كلمة يُظهر أمسياتها'],
 'זה היה הציון הגבוה ביותר שלך החודש: {n}.': ['It was your highest score of the month: {n}.', 'Es war deine höchste Bewertung im Monat: {n}.', 'Fue tu puntuación más alta del mes: {n}.', "C'était ta meilleure note du mois : {n}.", 'È stato il tuo punteggio più alto del mese: {n}.', 'Foi a sua nota mais alta do mês: {n}.', '今月いちばん高いスコアでした：{n}。', '这是你本月最高的评分：{n}。', '這是你本月最高的評分：{n}。', 'كانت أعلى درجة لك هذا الشهر: {n}.'],
 'כתבת עליו יותר מבכל ערב אחר.': ['You wrote more about it than about any other evening.', 'Du hast darüber mehr geschrieben als über jeden anderen Abend.', 'Escribiste sobre él más que sobre cualquier otra noche.', "Tu en as écrit plus que sur n'importe quelle autre soirée.", 'Ne hai scritto più che di qualsiasi altra sera.', 'Você escreveu mais sobre ele do que sobre qualquer outra noite.', 'ほかのどの夜よりも、たくさん書きました。', '你写它写得比任何一个晚上都多。', '你寫它寫得比任何一個晚上都多。', 'كتبت عنه أكثر من أي مساء آخر.'],
 'יום שבלט החודש': ['A day that stood out', 'Ein Tag, der herausstach', 'Un día que destacó', 'Un jour qui a marqué le mois', 'Un giorno che è spiccato', 'Um dia que se destacou', '今月きわだった一日', '本月突出的一天', '本月突出的一天', 'يوم برز هذا الشهر'],
 'מה כתבת באותו ערב': ['What you wrote that evening', 'Was du an dem Abend geschrieben hast', 'Lo que escribiste esa noche', 'Ce que tu as écrit ce soir-là', 'Quello che hai scritto quella sera', 'O que você escreveu naquela noite', 'その夜に書いたこと', '那天晚上你写的', '那天晚上你寫的', 'ما كتبته في ذلك المساء'],
 'להמשך': ['Read on', 'Weiterlesen', 'Seguir leyendo', 'Lire la suite', 'Continua', 'Continuar lendo', '続きを読む', '继续阅读', '繼續閱讀', 'متابعة القراءة'],
 'השיר של הערב': ["The evening's song", 'Das Lied des Abends', 'La canción de la noche', 'La chanson du soir', 'La canzone della sera', 'A música da noite', 'その夜の曲', '当晚的歌', '當晚的歌', 'أغنية المساء'],
 'ימי ראשון שלך הם הטובים ביותר': ['Your Sundays are your best days', 'Deine Sonntage sind deine besten Tage', 'Tus domingos son tus mejores días', 'Tes dimanches sont tes meilleurs jours', 'Le tue domeniche sono i tuoi giorni migliori', 'Seus domingos são seus melhores dias', '日曜日があなたのいちばん良い日です', '你的周日是最好的日子', '你的週日是最好的日子', 'أيام الأحد هي أفضل أيامك'],
 'ימי שני שלך הם הטובים ביותר': ['Your Mondays are your best days', 'Deine Montage sind deine besten Tage', 'Tus lunes son tus mejores días', 'Tes lundis sont tes meilleurs jours', 'I tuoi lunedì sono i tuoi giorni migliori', 'Suas segundas-feiras são seus melhores dias', '月曜日があなたのいちばん良い日です', '你的周一是最好的日子', '你的週一是最好的日子', 'أيام الاثنين هي أفضل أيامك'],
 'ימי שלישי שלך הם הטובים ביותר': ['Your Tuesdays are your best days', 'Deine Dienstage sind deine besten Tage', 'Tus martes son tus mejores días', 'Tes mardis sont tes meilleurs jours', 'I tuoi martedì sono i tuoi giorni migliori', 'Suas terças-feiras são seus melhores dias', '火曜日があなたのいちばん良い日です', '你的周二是最好的日子', '你的週二是最好的日子', 'أيام الثلاثاء هي أفضل أيامك'],
 'ימי רביעי שלך הם הטובים ביותר': ['Your Wednesdays are your best days', 'Deine Mittwoche sind deine besten Tage', 'Tus miércoles son tus mejores días', 'Tes mercredis sont tes meilleurs jours', 'I tuoi mercoledì sono i tuoi giorni migliori', 'Suas quartas-feiras são seus melhores dias', '水曜日があなたのいちばん良い日です', '你的周三是最好的日子', '你的週三是最好的日子', 'أيام الأربعاء هي أفضل أيامك'],
 'ימי חמישי שלך הם הטובים ביותר': ['Your Thursdays are your best days', 'Deine Donnerstage sind deine besten Tage', 'Tus jueves son tus mejores días', 'Tes jeudis sont tes meilleurs jours', 'I tuoi giovedì sono i tuoi giorni migliori', 'Suas quintas-feiras são seus melhores dias', '木曜日があなたのいちばん良い日です', '你的周四是最好的日子', '你的週四是最好的日子', 'أيام الخميس هي أفضل أيامك'],
 'ימי שישי שלך הם הטובים ביותר': ['Your Fridays are your best days', 'Deine Freitage sind deine besten Tage', 'Tus viernes son tus mejores días', 'Tes vendredis sont tes meilleurs jours', 'I tuoi venerdì sono i tuoi giorni migliori', 'Suas sextas-feiras são seus melhores dias', '金曜日があなたのいちばん良い日です', '你的周五是最好的日子', '你的週五是最好的日子', 'أيام الجمعة هي أفضل أيامك'],
 'ימי שבת שלך הם הטובים ביותר': ['Your Saturdays are your best days', 'Deine Samstage sind deine besten Tage', 'Tus sábados son tus mejores días', 'Tes samedis sont tes meilleurs jours', 'I tuoi sabati sono i tuoi giorni migliori', 'Seus sábados são seus melhores dias', '土曜日があなたのいちばん良い日です', '你的周六是最好的日子', '你的週六是最好的日子', 'أيام السبت هي أفضل أيامك'],
 'הדפוס שלך': ['Your pattern', 'Dein Muster', 'Tu patrón', 'Ta tendance', 'Il tuo schema', 'Seu padrão', 'あなたのパターン', '你的规律', '你的規律', 'نمطك'],
 'הציון הממוצע של היום, לפי יום בשבוע': ['The average day score, by day of the week', 'Die durchschnittliche Tagesbewertung nach Wochentag', 'La puntuación media del día, por día de la semana', 'La note moyenne de la journée, par jour de la semaine', 'Il punteggio medio della giornata, per giorno della settimana', 'A nota média do dia, por dia da semana', '曜日ごとの、一日の平均スコア', '按星期统计的每日平均评分', '按星期統計的每日平均評分', 'متوسط درجة اليوم، حسب أيام الأسبوع'],
 'הקשה על יום פותחת את הערבים שלו': ['Tap a day to open its evenings', 'Tippe auf einen Tag, um seine Abende zu öffnen', 'Toca un día para abrir sus noches', 'Touche un jour pour ouvrir ses soirées', 'Tocca un giorno per aprire le sue sere', 'Toque num dia para abrir as noites dele', '曜日をタップすると、その夜が開きます', '轻点某一天，展开它的晚上', '輕點某一天，展開它的晚上', 'لمس يوم يفتح أمسياته'],
 'פסקול החודש': ["The month's soundtrack", 'Der Soundtrack des Monats', 'La banda sonora del mes', 'La bande-son du mois', 'La colonna sonora del mese', 'A trilha sonora do mês', '今月のサウンドトラック', '本月的原声', '本月的原聲', 'موسيقى الشهر'],
 'המוסיקה שליוותה אותך ב{m}': ['The music that kept you company in {m}', 'Die Musik, die dich im {m} begleitet hat', 'La música que te acompañó en {m}', 'La musique qui a rythmé ton {m}', 'La musica del tuo {m}', 'A música que acompanhou você em {m}', '{m}、あなたに寄り添った音楽', '{m}陪伴你的音乐', '{m}陪伴你的音樂', 'الموسيقى التي رافقتك في {m}'],
 'הערבים שלו': ['Its evenings', 'Seine Abende', 'Sus noches', 'Ses soirées', 'Le sue sere', 'Suas noites', 'この曲の夜', '它的晚上', '它的晚上', 'أمسياتها'],
 'עטיפות: {src}': ['Covers: {src}', 'Cover: {src}', 'Portadas: {src}', 'Pochettes : {src}', 'Copertine: {src}', 'Capas: {src}', 'ジャケット：{src}', '封面：{src}', '封面：{src}', 'الأغلفة: {src}'],
 'מה כתבת לעצמך': ['What you wrote to yourself', 'Was du dir selbst geschrieben hast', 'Lo que te escribiste', "Ce que tu t'es écrit", 'Quello che hai scritto per te', 'O que você escreveu para si', '自分に書いたこと', '你写给自己的', '你寫給自己的', 'ما كتبته لنفسك'],
 'הרגעים של {m}': ['Moments of {m}', 'Momente im {m}', 'Momentos de {m}', 'Tes moments en {m}', 'Momenti di {m}', 'Momentos de {m}', '{m}の瞬間', '{m}的瞬间', '{m}的瞬間', 'لحظات {m}'],
 'החלקה מקדמת · הקשה פותחת': ['Swipe to move on · tap to open', 'Wischen geht weiter · Tippen öffnet', 'Desliza para avanzar · toca para abrir', 'Glisse pour avancer · touche pour ouvrir', 'Scorri per andare avanti · tocca per aprire', 'Deslize para avançar · toque para abrir', 'スワイプで進む · タップで開く', '滑动前进 · 轻点打开', '滑動前進 · 輕點打開', 'السحب للتقدّم · اللمس للفتح'],
 'רוב הערבים בחרת במילה {w}.': ['Most evenings you chose the word {w}.', 'An den meisten Abenden hast du das Wort {w} gewählt.', 'La mayoría de las noches elegiste la palabra {w}.', 'La plupart des soirs, tu as choisi le mot {w}.', 'Quasi tutte le sere hai scelto la parola {w}.', 'Na maioria das noites você escolheu a palavra {w}.', 'ほとんどの夜、あなたは「{w}」を選びました。', '大多数晚上，你选了“{w}”这个词。', '大多數晚上，你選了「{w}」這個詞。', 'في معظم الأمسيات اخترت كلمة {w}.'],
 'אני עדיין חושב על {m}.': ["I'm still thinking about {m}.", 'Ich denke immer noch an {m}.', 'Todavía pienso en {m}.', 'Je pense encore à {m}.', 'Penso ancora a {m}.', 'Ainda penso em {m}.', '「{m}」のこと、まだ考えています。', '我还在想着“{m}”。', '我還在想著「{m}」。', 'ما زلت أفكر في {m}.'],
 'אני כאן גם בחודש הבא.': ["I'll be here next month too.", 'Ich bin auch nächsten Monat hier.', 'Estaré aquí también el mes que viene.', 'Je serai là le mois prochain aussi.', 'Ci sarò anche il mese prossimo.', 'Estarei aqui no mês que vem também.', '来月も、ここにいます。', '下个月我也在这里。', '下個月我也在這裡。', 'سأكون هنا في الشهر القادم أيضًا.'],
 'מכתב קטן ממיפ': ['A small letter from Mip', 'Ein kleiner Brief von Mip', 'Una pequeña carta de Mip', 'Une petite lettre de Mip', 'Una piccola lettera da Mip', 'Uma pequena carta do Mip', 'Mipからの小さな手紙', 'Mip 的一封小信', 'Mip 的一封小信', 'رسالة صغيرة من Mip'],
 'משפט אחד ל{m}': ['One sentence for {m}', 'Ein Satz für {m}', 'Una frase para {m}', 'Une phrase pour {m}', 'Una frase per {m}', 'Uma frase para {m}', '{m}へのひとこと', '给{m}的一句话', '給{m}的一句話', 'جملة واحدة لشهر {m}'],
 'משהו משלי': ['Something of my own', 'Etwas Eigenes', 'Algo mío', 'Quelque chose à moi', 'Qualcosa di mio', 'Algo meu', '自分のことばで', '我自己的', '我自己的', 'شيء من عندي'],
 'המשפט שלך ל{m}': ['Your sentence for {m}', 'Dein Satz für {m}', 'Tu frase para {m}', 'Ta phrase pour {m}', 'La tua frase per {m}', 'Sua frase para {m}', '{m}へのあなたのひとこと', '你给{m}的一句话', '你給{m}的一句話', 'جملتك لشهر {m}'],
 'יחזור אליך בערבים של {m}': ['It will come back to you every evening of {m}', 'Er kommt im {m} jeden Abend zu dir zurück', 'Volverá a ti cada noche de {m}', 'Elle te reviendra chaque soir en {m}', 'Tornerà da te ogni sera di {m}', 'Ela voltará para você todas as noites de {m}', '{m}の毎晩、あなたのもとに戻ってきます', '{m}的每个晚上，它都会回到你身边', '{m}的每個晚上，它都會回到你身邊', 'ستعود إليك في كل مساء من {m}'],
};
// counted keys: one/other for most, other alone for ja/zh, the six categories for ar
const AR = (z, o, t, f, m, x) => ({ zero: z, one: o, two: t, few: f, many: m, other: x });
const C = {
 '{n} ערבים': [['{n} evening', '{n} evenings'], ['{n} Abend', '{n} Abende'], ['{n} noche', '{n} noches'], ['{n} soirée', '{n} soirées'], ['{n} sera', '{n} sere'], ['{n} noite', '{n} noites'], '{n}晩', '{n} 个晚上', '{n} 個晚上',
   AR('لا أمسيات', 'مساء واحد', 'مساءان', '{n} أمسيات', '{n} مساءً', '{n} مساء')],
 '{n} ערבים ישבת איתי החודש.': [['You sat with me for one evening this month.', 'You sat with me for {n} evenings this month.'], ['Diesen Monat hast du einen Abend mit mir verbracht.', 'Diesen Monat hast du {n} Abende mit mir verbracht.'],
   ['Este mes pasaste una noche conmigo.', 'Este mes pasaste {n} noches conmigo.'], ['Ce mois-ci, tu as passé {n} soirée avec moi.', 'Ce mois-ci, tu as passé {n} soirées avec moi.'],
   ['Questo mese hai passato una sera con me.', 'Questo mese hai passato {n} sere con me.'], ['Este mês você passou uma noite comigo.', 'Este mês você passou {n} noites comigo.'],
   '今月は{n}晩、一緒に過ごしてくれました。', '这个月你陪我度过了 {n} 个晚上。', '這個月你陪我度過了 {n} 個晚上。',
   AR('لم نقضِ معًا أي مساء هذا الشهر.', 'قضينا معًا مساءً واحدًا هذا الشهر.', 'قضينا معًا مساءين هذا الشهر.', 'قضينا معًا {n} أمسيات هذا الشهر.', 'قضينا معًا {n} مساءً هذا الشهر.', 'قضينا معًا {n} مساء هذا الشهر.')],
 '{n} ערבים החודש': [['{n} evening this month', '{n} evenings this month'], ['{n} Abend in diesem Monat', '{n} Abende in diesem Monat'], ['{n} noche este mes', '{n} noches este mes'], ['{n} soirée ce mois-ci', '{n} soirées ce mois-ci'],
   ['{n} sera questo mese', '{n} sere questo mese'], ['{n} noite este mês', '{n} noites este mês'], '今月は{n}晩', '本月 {n} 个晚上', '本月 {n} 個晚上',
   AR('لا أمسيات هذا الشهر', 'مساء واحد هذا الشهر', 'مساءان هذا الشهر', '{n} أمسيات هذا الشهر', '{n} مساءً هذا الشهر', '{n} مساء هذا الشهر')],
 'ערבים מעל {t}': [['evening above {t}', 'evenings above {t}'], ['Abend über {t}', 'Abende über {t}'], ['noche por encima de {t}', 'noches por encima de {t}'], ['soirée au-dessus de {t}', 'soirées au-dessus de {t}'],
   ['sera sopra il {t}', 'sere sopra il {t}'], ['noite acima de {t}', 'noites acima de {t}'], '{t}を超えた夜', '高于 {t} 的晚上', '高於 {t} 的晚上',
   AR('أمسيات فوق {t}', 'مساء فوق {t}', 'مساءان فوق {t}', 'أمسيات فوق {t}', 'مساءً فوق {t}', 'مساء فوق {t}')],
 '{n} ערבים מתוך {t}': [['{n} of {t} evenings', '{n} of {t} evenings'], ['{n} von {t} Abenden', '{n} von {t} Abenden'], ['{n} de {t} noches', '{n} de {t} noches'], ['{n} soirée sur {t}', '{n} soirées sur {t}'],
   ['{n} sera su {t}', '{n} sere su {t}'], ['{n} de {t} noites', '{n} de {t} noites'], '{t}晩のうち{n}晩', '{t} 个晚上中的 {n} 个', '{t} 個晚上中的 {n} 個',
   AR('{n} من {t} أمسية', 'مساء واحد من {t}', 'مساءان من {t}', '{n} أمسيات من {t}', '{n} مساءً من {t}', '{n} مساء من {t}')],
 'ושמתי לב ש{s} חזר {n} פעמים.': [['And I noticed that {s} came back once.', 'And I noticed that {s} came back {n} times.'], ['Und mir ist aufgefallen, dass {s} einmal wiederkam.', 'Und mir ist aufgefallen, dass {s} {n} Mal wiederkam.'],
   ['Y me di cuenta de que {s} volvió una vez.', 'Y me di cuenta de que {s} volvió {n} veces.'], ["Et j'ai remarqué que {s} est revenu {n} fois.", "Et j'ai remarqué que {s} est revenu {n} fois."],
   ['E ho notato che {s} è tornato una volta.', 'E ho notato che {s} è tornato {n} volte.'], ['E reparei que {s} voltou uma vez.', 'E reparei que {s} voltou {n} vezes.'],
   'それに、「{s}」が{n}回も戻ってきたことに気づきました。', '我还注意到，“{s}”出现了 {n} 次。', '我還注意到，「{s}」出現了 {n} 次。',
   AR('ولاحظت أن {s} لم تعد.', 'ولاحظت أن {s} عادت مرة واحدة.', 'ولاحظت أن {s} عادت مرتين.', 'ولاحظت أن {s} عادت {n} مرات.', 'ولاحظت أن {s} عادت {n} مرة.', 'ولاحظت أن {s} عادت {n} مرة.')],
};
const HEX = {
 'אספתי לך את כל החודש במקום אחד.': 'אספתי לכם את כל החודש במקום אחד.',
 'לא פספסת אף ערב ב{m}.': 'לא פספסתם אף ערב ב{m}.',
 'כל חרוז הוא ערב שסיכמת.': 'כל חרוז הוא ערב שסיכמתם.',
 'מיפ התחמם איתך לאורך כל החודש.': 'מיפ התחמם איתכם לאורך כל החודש.',
 'כשסיימת את היום, זו המילה שבחרת הכי הרבה': 'כשסיימתם את היום, זו המילה שבחרתם הכי הרבה',
 'זה היה הציון הגבוה ביותר שלך החודש: {n}.': 'זה היה הציון הגבוה ביותר שלכם החודש: {n}.',
 'כתבת עליו יותר מבכל ערב אחר.': 'כתבתם עליו יותר מבכל ערב אחר.',
 'מה כתבת באותו ערב': 'מה כתבתם באותו ערב',
 'ימי ראשון שלך הם הטובים ביותר': 'ימי ראשון שלכם הם הטובים ביותר',
 'ימי שני שלך הם הטובים ביותר': 'ימי שני שלכם הם הטובים ביותר',
 'ימי שלישי שלך הם הטובים ביותר': 'ימי שלישי שלכם הם הטובים ביותר',
 'ימי רביעי שלך הם הטובים ביותר': 'ימי רביעי שלכם הם הטובים ביותר',
 'ימי חמישי שלך הם הטובים ביותר': 'ימי חמישי שלכם הם הטובים ביותר',
 'ימי שישי שלך הם הטובים ביותר': 'ימי שישי שלכם הם הטובים ביותר',
 'ימי שבת שלך הם הטובים ביותר': 'ימי שבת שלכם הם הטובים ביותר',
 'הדפוס שלך': 'הדפוס שלכם',
 'המוסיקה שליוותה אותך ב{m}': 'המוסיקה שליוותה אתכם ב{m}',
 'מה כתבת לעצמך': 'מה כתבתם לעצמכם',
 'רוב הערבים בחרת במילה {w}.': 'רוב הערבים בחרתם במילה {w}.',
 'המשפט שלך ל{m}': 'המשפט שלכם ל{m}',
 'יחזור אליך בערבים של {m}': 'יחזור אליכם בערבים של {m}',
 'החודשים שלך': 'החודשים שלכם',
 'לקחת לחודש הזה': 'לקחתם לחודש הזה',
 'סיכום חודש {m} שלך': 'סיכום חודש {m} שלכם',
 '{n} ערבים ישבת איתי החודש.': { one: 'ערב אחד ישבתם איתי החודש.', two: '{n} ערבים ישבתם איתי החודש.', other: '{n} ערבים ישבתם איתי החודש.' },
};
const HEF = {
 'יחזור אליך בערבים של {m}': 'יחזור אלייך בערבים של {m}',
 '{n} ערבים ישבת איתי החודש.': { one: 'ערב אחד ישבת איתי החודש.', two: '{n} ערבים ישבת איתי החודש.', other: '{n} ערבים ישבת איתי החודש.' },
};
function put(file, add) {
  const raw = fs.readFileSync(file, 'utf8'), j = JSON.parse(raw), nl = /\r\n/.test(raw) ? '\r\n' : '\n';
  const ind = (raw.match(/\n( +)"/) || [, '  '])[1];
  let n = 0;
  for (const k in add) if (!(k in j)) { j[k] = add[k]; n++; }
  const keys = Object.keys(j).sort((a, b) => a < b ? -1 : a > b ? 1 : 0), o = {};
  const sorted = Object.keys(JSON.parse(raw)).every((k, i, a) => !i || a[i - 1] <= k);
  for (const k of (sorted ? keys : Object.keys(j))) o[k] = j[k];
  fs.writeFileSync(file, JSON.stringify(o, null, ind.length).replace(/\n/g, nl) + (raw.endsWith('\n') ? nl : ''));
  console.log(file, '+' + n, sorted ? '(sorted)' : '(appended)');
}
L.forEach((l, i) => {
  const add = {};
  for (const k in S) add[k] = S[k][i];
  for (const k in C) { const v = C[k][i]; add[k] = typeof v === 'string' ? { other: v } : Array.isArray(v) ? { one: v[0], other: v[1] } : v; }
  put('data/lang/' + l + '.json', add);
});
put('data/he-x.json', HEX);
put('data/he-f.json', HEF);
