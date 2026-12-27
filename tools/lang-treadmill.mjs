/* The treadmill (27 Dec 2026, tools/patches/treadmill.mjs) in every shipped language, and in Hebrew's feminine and plural forms.
 *   node tools/lang-treadmill.mjs
 * {p} is a percentage and {v} a speed, both already written the reader's way; {t}, {a}, {b} are lengths of time. */
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const o = (one, other) => ({ one, other }), x = (other) => ({ other }), ar = (one, two, few, many) => ({ zero: many, one, two, few, many, other: many });
const A = {
  'הליכון': ['Treadmill', 'Laufband', 'Cinta de correr', 'Tapis de course', 'Tapis roulant', 'Esteira', 'トレッドミル', '跑步机', '跑步機', 'جهاز المشي'],
  'הליכה, עלייה וריצה': ['Walking, climbing and running', 'Gehen, bergauf und Laufen', 'Caminar, subir y correr', 'Marche, montée et course', 'Camminata, salita e corsa', 'Caminhada, subida e corrida', 'ウォーキング、上り、ランニング', '步行、爬坡和跑步', '步行、爬坡和跑步', 'مشي وصعود وجري'],
  'הליכה או ריצה לפי זמן': ['Walk or run for a set time', 'Gehen oder Laufen nach Zeit', 'Caminar o correr por tiempo', 'Marcher ou courir au temps', 'Camminare o correre a tempo', 'Caminhar ou correr por tempo', '時間を決めて歩く・走る', '按时间走或跑', '按時間走或跑', 'مشي أو جري لوقت محدد'],
  'אימון בודד': ['Single workout', 'Einzelnes Training', 'Un entrenamiento', 'Une séance', 'Un allenamento', 'Um treino', '1回のトレーニング', '单次训练', '單次訓練', 'تمرين واحد'],
  'תוכנית אימונים': ['Training plan', 'Trainingsplan', 'Plan de entrenamiento', 'Programme', 'Programma', 'Plano de treino', 'トレーニングプラン', '训练计划', '訓練計畫', 'خطة تمارين'],
  /* the workouts */
  'מהר ולאט': ['Fast and slow', 'Schnell und langsam', 'Rápido y lento', 'Vite et lentement', 'Veloce e lento', 'Rápido e devagar', '速く、ゆっくり', '快慢交替', '快慢交替', 'سريع وبطيء'],
  'גבעות קטנות': ['Small hills', 'Kleine Hügel', 'Colinas pequeñas', 'Petites collines', 'Piccole colline', 'Pequenas ladeiras', '小さな丘', '小山坡', '小山坡', 'تلال صغيرة'],
  'עלייה ארוכה, מתונה': ['Long, gentle climb', 'Langer, sanfter Anstieg', 'Subida larga y suave', 'Longue montée douce', 'Salita lunga e dolce', 'Subida longa e suave', '長くゆるやかな上り', '平缓的长坡', '平緩的長坡', 'صعود طويل وخفيف'],
  'הריצה הראשונה': ['First run', 'Der erste Lauf', 'Primera carrera', 'Première course', 'La prima corsa', 'Primeira corrida', 'はじめてのラン', '第一次跑步', '第一次跑步', 'الجري الأول'],
  'הליכה יפנית': ['Japanese walking', 'Japanisches Gehen', 'Caminata japonesa', 'Marche japonaise', 'Camminata giapponese', 'Caminhada japonesa', 'インターバル速歩', '日式快走', '日式快走', 'المشي الياباني'],
  'הר|הליכון': ['Mountain', 'Berg', 'Montaña', 'Montagne', 'Montagna', 'Montanha', '山', '登山', '登山', 'جبل'],
  'עלייה ארוכה': ['Long climb', 'Langer Anstieg', 'Subida larga', 'Longue montée', 'Salita lunga', 'Subida longa', '長い上り', '长坡', '長坡', 'صعود طويل'],
  'ריצה והליכה|הליכון': ['Run and walk', 'Laufen und Gehen', 'Correr y caminar', 'Course et marche', 'Corsa e camminata', 'Corrida e caminhada', 'ラン＆ウォーク', '跑走结合', '跑走結合', 'جري ومشي'],
  'סולם יורד': ['Down the ladder', 'Leiter abwärts', 'Escalera descendente', 'Échelle descendante', 'Scala a scendere', 'Escada descendente', 'だんだん短く', '递减阶梯', '遞減階梯', 'سلّم تنازلي'],
  'פסגות|הליכון': ['Peaks', 'Gipfel', 'Cumbres', 'Sommets', 'Vette', 'Picos', 'いくつもの頂上', '群峰', '群峰', 'قمم'],
  'העלייה התלולה': ['The steep climb', 'Der steile Anstieg', 'La subida empinada', 'La montée raide', 'La salita ripida', 'A subida íngreme', '急な上り', '陡坡', '陡坡', 'الصعود الحاد'],
  'הר גבוה': ['High mountain', 'Hoher Berg', 'Montaña alta', 'Haute montagne', 'Alta montagna', 'Montanha alta', '高い山', '高山', '高山', 'جبل عالٍ'],
  '4 על 4|הליכון': ['4 by 4', '4 mal 4', '4 por 4', '4 fois 4', '4 per 4', '4 por 4', '4分×4本', '4×4', '4×4', '٤ في ٤'],
  'דקה מהר, דקה לאט': ['A minute fast, a minute slow', 'Eine Minute schnell, eine langsam', 'Un minuto rápido, uno lento', 'Une minute vite, une lentement', 'Un minuto veloce, uno lento', 'Um minuto rápido, um devagar', '1分速く、1分ゆっくり', '一分钟快，一分钟慢', '一分鐘快，一分鐘慢', 'دقيقة سريعة، دقيقة بطيئة'],
  /* the plans */
  'להיכנס לכושר בהליכה': ['Get fit by walking', 'Fit werden durch Gehen', 'Ponerse en forma caminando', 'Se remettre en forme en marchant', 'Tornare in forma camminando', 'Entrar em forma caminhando', '歩いて体力をつける', '靠走路练出体能', '靠走路練出體能', 'لياقة أفضل بالمشي'],
  'לרוץ חצי שעה בלי לעצור': ['Run half an hour nonstop', 'Eine halbe Stunde am Stück laufen', 'Correr media hora sin parar', 'Courir une demi-heure sans s’arrêter', 'Correre mezz’ora senza fermarsi', 'Correr meia hora sem parar', '止まらずに30分走る', '连续跑半小时', '連續跑半小時', 'الجري نصف ساعة دون توقف'],
  'חצי שעה בעלייה תלולה': ['Half an hour up a steep climb', 'Eine halbe Stunde steil bergauf', 'Media hora de subida empinada', 'Une demi-heure en forte pente', 'Mezz’ora di salita ripida', 'Meia hora em subida íngreme', '急な上りを30分', '陡坡走半小时', '陡坡走半小時', 'نصف ساعة من الصعود الحاد'],
  'לרוץ מהר יותר': ['Run faster', 'Schneller laufen', 'Correr más rápido', 'Courir plus vite', 'Correre più veloce', 'Correr mais rápido', 'もっと速く走る', '跑得更快', '跑得更快', 'الجري أسرع'],
  'למי שלא התאמן הרבה זמן. בלי ריצה.': ['If you haven’t trained in a long time. No running.', 'Wenn du lange nicht trainiert hast. Ohne Laufen.', 'Si llevas mucho tiempo sin entrenar. Sin correr.', 'Si tu n’as pas fait de sport depuis longtemps. Sans courir.', 'Se non ti alleni da tanto tempo. Senza correre.', 'Para quem não treina há muito tempo. Sem corrida.', '長い間運動していない人に。走りません。', '适合很久没运动的人。不用跑。', '適合很久沒運動的人。不用跑。', 'لمن لم يتمرّن منذ مدة طويلة. دون جري.'],
  'למי שהיום לא רץ בכלל.': ['If you don’t run at all today.', 'Wenn du bisher gar nicht läufst.', 'Si hoy no corres nada.', 'Si tu ne cours pas du tout aujourd’hui.', 'Se oggi non corri affatto.', 'Para quem hoje não corre nada.', '今はまったく走っていない人に。', '适合现在完全不跑步的人。', '適合現在完全不跑步的人。', 'لمن لا يجري إطلاقًا اليوم.'],
  'למי שהולך בקלות ורוצה להתאמץ בלי לרוץ.': ['If walking is easy and you want to work harder without running.', 'Wenn dir Gehen leichtfällt und du dich ohne Laufen fordern willst.', 'Si caminar te resulta fácil y quieres esforzarte sin correr.', 'Si marcher est facile et que tu veux te dépasser sans courir.', 'Se camminare ti viene facile e vuoi faticare senza correre.', 'Para quem caminha com facilidade e quer se esforçar sem correr.', '歩くのは楽で、走らずに追い込みたい人に。', '适合走路轻松、想加强度又不想跑的人。', '適合走路輕鬆、想加強度又不想跑的人。', 'لمن يمشي بسهولة ويريد جهدًا أكبر دون جري.'],
  'למי שכבר רץ חצי שעה.': ['If you can already run half an hour.', 'Wenn du schon eine halbe Stunde läufst.', 'Si ya corres media hora.', 'Si tu cours déjà une demi-heure.', 'Se corri già mezz’ora.', 'Para quem já corre meia hora.', 'すでに30分走れる人に。', '适合已经能跑半小时的人。', '適合已經能跑半小時的人。', 'لمن يجري نصف ساعة بالفعل.'],
  'כמה הולכים מהר בכל אימון': ['Fast walking in each workout', 'Schnelles Gehen pro Training', 'Caminata rápida en cada entrenamiento', 'Marche rapide à chaque séance', 'Camminata veloce in ogni allenamento', 'Caminhada rápida em cada treino', '1回に速く歩く時間', '每次快走多久', '每次快走多久', 'المشي السريع في كل تمرين'],
  'כמה רצים בלי לעצור': ['Running without stopping', 'Laufen ohne Pause', 'Cuánto corres sin parar', 'Course sans s’arrêter', 'Corsa senza fermarsi', 'Corrida sem parar', '止まらずに走る時間', '连续跑多久', '連續跑多久', 'الجري دون توقف'],
  'באיזה שיפוע הולכים': ['The incline you walk at', 'Steigung beim Gehen', 'Inclinación a la que caminas', 'La pente à laquelle tu marches', 'La pendenza a cui cammini', 'Inclinação da caminhada', '歩くときの傾斜', '走多陡的坡', '走多陡的坡', 'درجة ميل المشي'],
  'כמה מהר רצים, ב{u}': ['How fast you run, in {u}', 'Lauftempo in {u}', 'A qué velocidad corres, en {u}', 'Ta vitesse de course, en {u}', 'A che velocità corri, in {u}', 'Velocidade da corrida, em {u}', '走る速さ（{u}）', '跑多快（{u}）', '跑多快（{u}）', 'سرعة الجري، {u}'],
  '{w} שבועות, {k} אימונים בשבוע, {m} דקות כל אימון': ['{w} weeks, {k} workouts a week, {m} minutes each', '{w} Wochen, {k} Trainings pro Woche, je {m} Minuten', '{w} semanas, {k} entrenamientos por semana, de {m} minutos', '{w} semaines, {k} séances par semaine, {m} minutes chacune', '{w} settimane, {k} allenamenti a settimana, {m} minuti ciascuno', '{w} semanas, {k} treinos por semana, {m} minutos cada', '{w}週間、週{k}回、1回{m}分', '{w}周，每周{k}次，每次{m}分钟', '{w}週，每週{k}次，每次{m}分鐘', '{w} أسابيع، {k} تمارين في الأسبوع، {m} دقيقة لكل تمرين'],
  '{w} שבועות, {k} אימונים בשבוע, {a} עד {b} דקות כל אימון': ['{w} weeks, {k} workouts a week, {a} to {b} minutes each', '{w} Wochen, {k} Trainings pro Woche, je {a} bis {b} Minuten', '{w} semanas, {k} entrenamientos por semana, de {a} a {b} minutos', '{w} semaines, {k} séances par semaine, {a} à {b} minutes chacune', '{w} settimane, {k} allenamenti a settimana, da {a} a {b} minuti', '{w} semanas, {k} treinos por semana, de {a} a {b} minutos', '{w}週間、週{k}回、1回{a}〜{b}分', '{w}周，每周{k}次，每次{a}到{b}分钟', '{w}週，每週{k}次，每次{a}到{b}分鐘', '{w} أسابيع، {k} تمارين في الأسبوع، من {a} إلى {b} دقيقة لكل تمرين'],
  'שבוע {n}': ['Week {n}', 'Woche {n}', 'Semana {n}', 'Semaine {n}', 'Settimana {n}', 'Semana {n}', '第{n}週', '第{n}周', '第{n}週', 'الأسبوع {n}'],
  'שבוע {w}, אימון {s}, {n} דקות': ['Week {w}, workout {s}, {n} minutes', 'Woche {w}, Training {s}, {n} Minuten', 'Semana {w}, entrenamiento {s}, {n} minutos', 'Semaine {w}, séance {s}, {n} minutes', 'Settimana {w}, allenamento {s}, {n} minuti', 'Semana {w}, treino {s}, {n} minutos', '第{w}週・{s}回目・{n}分', '第{w}周，第{s}次，{n}分钟', '第{w}週，第{s}次，{n}分鐘', 'الأسبوع {w}، التمرين {s}، {n} دقيقة'],
  'התוכנית שלך: שבוע {n} מתוך {m}': ['Your plan: week {n} of {m}', 'Dein Plan: Woche {n} von {m}', 'Tu plan: semana {n} de {m}', 'Ton programme : semaine {n} sur {m}', 'Il tuo programma: settimana {n} di {m}', 'Seu plano: semana {n} de {m}', 'あなたのプラン：全{m}週の第{n}週', '你的计划：第{n}周，共{m}周', '你的計畫：第{n}週，共{m}週', 'خطتك: الأسبوع {n} من {m}'],
  'סיימת את התוכנית': ['You finished the plan', 'Du hast den Plan geschafft', 'Has terminado el plan', 'Tu as terminé le programme', 'Hai finito il programma', 'Você concluiu o plano', 'プランを完走しました', '你完成了整个计划', '你完成了整個計畫', 'أنهيت الخطة'],
  '{n} מתוך {m} אימונים נעשו': ['{n} of {m} workouts done', '{n} von {m} Trainings erledigt', '{n} de {m} entrenamientos hechos', '{n} séances sur {m} faites', '{n} allenamenti su {m} fatti', '{n} de {m} treinos feitos', '{m}回中{n}回完了', '已完成{n}次，共{m}次', '已完成{n}次，共{m}次', 'أُنجز {n} من {m} تمارين'],
  'לאימון הראשון': ['To the first workout', 'Zum ersten Training', 'Al primer entrenamiento', 'Vers la première séance', 'Al primo allenamento', 'Para o primeiro treino', '最初のトレーニングへ', '开始第一次训练', '開始第一次訓練', 'إلى التمرين الأول'],
  'להתחיל את התוכנית מההתחלה': ['Start the plan over', 'Plan von vorn beginnen', 'Empezar el plan de nuevo', 'Recommencer le programme', 'Ricominciare il programma', 'Recomeçar o plano', 'プランを最初から始める', '从头开始这个计划', '從頭開始這個計畫', 'بدء الخطة من جديد'],
  'היה קשה מדי? עושים את אותו שבוע שוב.': ['Was it too hard? Do the same week again.', 'War es zu hart? Dann mach dieselbe Woche noch einmal.', '¿Fue demasiado? Repite la misma semana.', 'C’était trop dur ? Refais la même semaine.', 'Era troppo duro? Ripeti la stessa settimana.', 'Foi difícil demais? Repita a mesma semana.', 'きつすぎたら、同じ週をもう一度。', '太累了？把这一周再练一遍。', '太累了？把這一週再練一遍。', 'كان صعبًا جدًا؟ أعد الأسبوع نفسه.'],
  '{n} פעמים {t} מהר': [o('{t} fast, once', '{n} × {t} fast'), o('{t} schnell, einmal', '{n}-mal {t} schnell'), o('{t} rápido, una vez', '{n} veces {t} rápido'), o('{t} vite, une fois', '{n} fois {t} vite'), o('{t} veloce, una volta', '{n} volte {t} veloce'), o('{t} rápido, uma vez', '{n} vezes {t} rápido'), x('速く{t}を{n}回'), x('快走{t}，{n}次'), x('快走{t}，{n}次'), ar('{t} بسرعة، مرة واحدة', '{t} بسرعة، مرتان', '{t} بسرعة، {n} مرات', '{t} بسرعة، {n} مرة')],
  '{n} ריצות של {t}': [o('One run of {t}', '{n} runs of {t}'), o('Ein Lauf von {t}', '{n} Läufe von je {t}'), o('Una carrera de {t}', '{n} carreras de {t}'), o('Une course de {t}', '{n} courses de {t}'), o('Una corsa di {t}', '{n} corse di {t}'), o('Uma corrida de {t}', '{n} corridas de {t}'), x('{t}のランを{n}本'), x('跑{t}，{n}次'), x('跑{t}，{n}次'), ar('جري {t}، مرة واحدة', 'جري {t}، مرتان', 'جري {t}، {n} مرات', 'جري {t}، {n} مرة')],
  '{t} הליכה בין ריצה לריצה': ['{t} of walking between runs', '{t} Gehen zwischen den Läufen', '{t} caminando entre carreras', '{t} de marche entre les courses', '{t} di camminata tra le corse', '{t} de caminhada entre as corridas', 'ランの間に{t}歩く', '每次跑之间走{t}', '每次跑之間走{t}', 'مشي {t} بين جري وآخر'],
  'הליכה בין ריצה לריצה': ['Walking between runs', 'Gehen zwischen den Läufen', 'Caminata entre carreras', 'Marche entre les courses', 'Camminata tra le corse', 'Caminhada entre as corridas', 'ランの間は歩く', '每次跑之间走路', '每次跑之間走路', 'مشي بين جري وآخر'],
  '{t} לאט בין לבין': ['{t} slow in between', 'Dazwischen {t} langsam', '{t} lento entre medias', '{t} lentement entre deux', '{t} lento tra uno e l’altro', '{t} devagar no intervalo', '間に{t}ゆっくり', '中间慢走{t}', '中間慢走{t}', '{t} ببطء بينها'],
  '{t} בשיפוע {p}': ['{t} at {p} incline', '{t} bei {p} Steigung', '{t} con {p} de inclinación', '{t} à {p} de pente', '{t} al {p} di pendenza', '{t} com {p} de inclinação', '傾斜{p}で{t}', '坡度{p}，{t}', '坡度{p}，{t}', '{t} بميل {p}'],
  '{t} ריצה': ['{t} of running', '{t} Laufen', '{t} corriendo', '{t} de course', '{t} di corsa', '{t} de corrida', '{t}のラン', '跑{t}', '跑{t}', 'جري {t}'],
  '{t} הליכה': ['{t} of walking', '{t} Gehen', '{t} caminando', '{t} de marche', '{t} di camminata', '{t} de caminhada', '{t}のウォーキング', '走{t}', '走{t}', 'مشي {t}'],
  'ריצות של {list} דקות': ['Runs of {list} minutes', 'Läufe von {list} Minuten', 'Carreras de {list} minutos', 'Courses de {list} minutes', 'Corse di {list} minuti', 'Corridas de {list} minutos', '{list}分のラン', '分别跑{list}分钟', '分別跑{list}分鐘', 'جري لمدة {list} دقائق'],
  'הליכה, בלי לרוץ': ['Walking, no running', 'Gehen, nicht laufen', 'Caminando, sin correr', 'En marchant, sans courir', 'Camminando, senza correre', 'Caminhando, sem correr', '歩くだけ、走らない', '只走不跑', '只走不跑', 'مشي دون جري'],
  'בלי לעצור': ['Without stopping', 'Ohne Pause', 'Sin parar', 'Sans s’arrêter', 'Senza fermarsi', 'Sem parar', '止まらずに', '中途不停', '中途不停', 'دون توقف'],
  'בקצב נוח': ['At a comfortable pace', 'In angenehmem Tempo', 'A un ritmo cómodo', 'À une allure confortable', 'A un ritmo comodo', 'Em ritmo confortável', '楽なペースで', '以舒服的速度', '以舒服的速度', 'بإيقاع مريح'],
  /* the one sentence */
  'חוזרים {n} פעמים': [o('Once', 'Repeat {n} times'), o('Einmal', '{n}-mal'), o('Una vez', '{n} veces'), o('Une fois', '{n} fois'), o('Una volta', '{n} volte'), o('Uma vez', '{n} vezes'), x('{n}回くり返す'), x('重复{n}次'), x('重複{n}次'), ar('مرة واحدة', 'مرتان', '{n} مرات', '{n} مرة')],
  /* how long */
  'דקה|אורך': ['1 minute', '1 Minute', '1 minuto', '1 minute', '1 minuto', '1 minuto', '1分', '1分钟', '1分鐘', 'دقيقة'],
  'דקה וחצי|אורך': ['1.5 minutes', '1,5 Minuten', '1,5 minutos', '1,5 minute', '1,5 minuti', '1,5 minuto', '1分半', '1分半钟', '1分半鐘', 'دقيقة ونصف'],
  '2 וחצי דקות': ['2.5 minutes', '2,5 Minuten', '2,5 minutos', '2,5 minutes', '2,5 minuti', '2,5 minutos', '2分半', '2分半钟', '2分半鐘', 'دقيقتان ونصف'],
  '{t} דקות': ['{t} minutes', '{t} Minuten', '{t} minutos', '{t} minutes', '{t} minuti', '{t} minutos', '{t}', '{t}', '{t}', '{t} دقيقة'],
  'דקה|תווית': ['1 min', '1 Min.', '1 min', '1 min', '1 min', '1 min', '1分', '1分钟', '1分鐘', 'دقيقة'],
  'דקה וחצי|תווית': ['1.5 min', '1,5 Min.', '1,5 min', '1,5 min', '1,5 min', '1,5 min', '1分半', '1分半钟', '1分半鐘', 'دقيقة ونصف'],
  '{t} בכל שיפוע': ['{t} at each incline', '{t} pro Steigung', '{t} en cada inclinación', '{t} à chaque pente', '{t} a ogni pendenza', '{t} em cada inclinação', '各傾斜{t}', '每个坡度{t}', '每個坡度{t}', '{t} عند كل ميل'],
  '{a} עד {b}': ['{a} to {b}', '{a} bis {b}', '{a} a {b}', '{a} à {b}', 'da {a} a {b}', '{a} a {b}', '{a}〜{b}', '{a}到{b}', '{a}到{b}', '{a} إلى {b}'],
  /* what the floor does and what one does on it */
  'מהר|הליכון': ['fast', 'schnell', 'rápido', 'vite', 'veloce', 'rápido', '速く', '快', '快', 'سريع'],
  'לאט|הליכון': ['slow', 'langsam', 'lento', 'lentement', 'lento', 'devagar', 'ゆっくり', '慢', '慢', 'بطيء'],
  'במישור': ['flat', 'eben', 'en llano', 'à plat', 'in piano', 'no plano', '平ら', '平路', '平路', 'مستوٍ'],
  'ריצה רצופה': ['steady run', 'durchlaufen', 'carrera continua', 'course continue', 'corsa continua', 'corrida contínua', '走り続ける', '连续跑', '連續跑', 'جري متواصل'],
  'הליכה רצופה': ['steady walk', 'durchgehen', 'caminata continua', 'marche continue', 'camminata continua', 'caminhada contínua', '歩き続ける', '连续走', '連續走', 'مشي متواصل'],
  'הליכה קלה': ['Easy walk', 'Lockeres Gehen', 'Caminata suave', 'Marche facile', 'Camminata facile', 'Caminhada leve', '楽なウォーキング', '轻松走', '輕鬆走', 'مشي خفيف'],
  'הליכה מהירה': ['Fast walk', 'Schnelles Gehen', 'Caminata rápida', 'Marche rapide', 'Camminata veloce', 'Caminhada rápida', '速歩き', '快走', '快走', 'مشي سريع'],
  'עלייה|הליכון': ['Climb', 'Anstieg', 'Subida', 'Montée', 'Salita', 'Subida', '上り', '上坡', '上坡', 'صعود'],
  'קמ״ש': ['km/h', 'km/h', 'km/h', 'km/h', 'km/h', 'km/h', 'km/h', 'km/h', 'km/h', 'كم/س'],
  'מהירות': ['Speed', 'Tempo', 'Velocidad', 'Vitesse', 'Velocità', 'Velocidade', '速さ', '速度', '速度', 'السرعة'],
  'מהירות, {u}': ['Speed, {u}', 'Tempo, {u}', 'Velocidad, {u}', 'Vitesse, {u}', 'Velocità, {u}', 'Velocidade, {u}', '速さ（{u}）', '速度（{u}）', '速度（{u}）', 'السرعة، {u}'],
  'שיפוע|הליכון': ['Incline', 'Steigung', 'Inclinación', 'Pente', 'Pendenza', 'Inclinação', '傾斜', '坡度', '坡度', 'الميل'],
  'שיפוע, אחוזים': ['Incline, percent', 'Steigung, Prozent', 'Inclinación, por ciento', 'Pente, pour cent', 'Pendenza, per cento', 'Inclinação, por cento', '傾斜（パーセント）', '坡度（百分比）', '坡度（百分比）', 'الميل، بالمئة'],
  'שיפוע {p}': ['{p} incline', '{p} Steigung', '{p} inclinación', '{p} de pente', '{p} pendenza', '{p} inclinação', '傾斜{p}', '坡度{p}', '坡度{p}', 'ميل {p}'],
  'שיפוע {a} עד {b}': ['{a} to {b} incline', '{a} bis {b} Steigung', '{a} a {b} inclinación', '{a} à {b} de pente', 'pendenza {a}–{b}', '{a} a {b} inclinação', '傾斜{a}〜{b}', '坡度{a}到{b}', '坡度{a}到{b}', 'ميل {a} إلى {b}'],
  'בלי שיפוע': ['No incline', 'Ohne Steigung', 'Sin inclinación', 'Sans pente', 'Senza pendenza', 'Sem inclinação', '傾斜なし', '无坡度', '無坡度', 'دون ميل'],
  'עד {p}': ['Up to {p}', 'Bis {p}', 'Hasta {p}', 'Jusqu’à {p}', 'Fino al {p}', 'Até {p}', '{p}まで', '最高{p}', '最高{p}', 'حتى {p}'],
  /* hers */
  'הקצב שלי': ['My pace', 'Mein Tempo', 'Mi ritmo', 'Mon allure', 'Il mio ritmo', 'Meu ritmo', '自分のペース', '我的速度', '我的速度', 'إيقاعي'],
  'הליכה נוחה': ['Comfortable walk', 'Bequemes Gehen', 'Caminata cómoda', 'Marche confortable', 'Camminata comoda', 'Caminhada confortável', '楽に歩く速さ', '舒服的走路速度', '舒服的走路速度', 'مشي مريح'],
  'ריצה נוחה': ['Comfortable run', 'Bequemes Laufen', 'Carrera cómoda', 'Course confortable', 'Corsa comoda', 'Corrida confortável', '楽に走る速さ', '舒服的跑步速度', '舒服的跑步速度', 'جري مريح'],
  'השיפוע בהליכון שלי': ['My treadmill’s incline', 'Steigung meines Laufbands', 'Inclinación de mi cinta', 'La pente de mon tapis', 'La pendenza del mio tapis roulant', 'Inclinação da minha esteira', '私のトレッドミルの傾斜', '我的跑步机坡度', '我的跑步機坡度', 'ميل جهاز المشي لديّ'],
  '{what}: יותר': ['{what}: more', '{what}: mehr', '{what}: más', '{what} : plus', '{what}: più', '{what}: mais', '{what}：増やす', '{what}：增加', '{what}：增加', '{what}: أكثر'],
  '{what}: פחות': ['{what}: less', '{what}: weniger', '{what}: menos', '{what} : moins', '{what}: meno', '{what}: menos', '{what}：減らす', '{what}：减少', '{what}：減少', '{what}: أقل'],
  'לסגור': ['Close', 'Schließen', 'Cerrar', 'Fermer', 'Chiudi', 'Fechar', '閉じる', '收起', '收起', 'إغلاق'],
  /* while it runs */
  'מתחילים בחימום': ['Starting with a warm-up', 'Es geht mit dem Aufwärmen los', 'Empezamos con el calentamiento', 'On commence par l’échauffement', 'Si parte col riscaldamento', 'Começando pelo aquecimento', 'ウォームアップから', '先热身', '先熱身', 'نبدأ بالإحماء'],
  'בעוד {n}: {name}, {v}, שיפוע {p}': ['In {n}: {name}, {v}, {p} incline', 'In {n}: {name}, {v}, {p} Steigung', 'En {n}: {name}, {v}, {p} inclinación', 'Dans {n} : {name}, {v}, {p} de pente', 'Tra {n}: {name}, {v}, pendenza {p}', 'Em {n}: {name}, {v}, {p} inclinação', 'あと{n}：{name}、{v}、傾斜{p}', '{n}秒后：{name}，{v}，坡度{p}', '{n}秒後：{name}，{v}，坡度{p}', 'بعد {n}: {name}، {v}، ميل {p}'],
  'בעוד {n}: {name}, {v}': ['In {n}: {name}, {v}', 'In {n}: {name}, {v}', 'En {n}: {name}, {v}', 'Dans {n} : {name}, {v}', 'Tra {n}: {name}, {v}', 'Em {n}: {name}, {v}', 'あと{n}：{name}、{v}', '{n}秒后：{name}，{v}', '{n}秒後：{name}，{v}', 'بعد {n}: {name}، {v}'],
  'בהמשך: {name}, {v}, שיפוע {p}': ['Next: {name}, {v}, {p} incline', 'Danach: {name}, {v}, {p} Steigung', 'Luego: {name}, {v}, {p} inclinación', 'Ensuite : {name}, {v}, {p} de pente', 'Poi: {name}, {v}, pendenza {p}', 'Depois: {name}, {v}, {p} inclinação', '次：{name}、{v}、傾斜{p}', '接下来：{name}，{v}，坡度{p}', '接下來：{name}，{v}，坡度{p}', 'التالي: {name}، {v}، ميل {p}'],
  'בהמשך: {name}, {v}': ['Next: {name}, {v}', 'Danach: {name}, {v}', 'Luego: {name}, {v}', 'Ensuite : {name}, {v}', 'Poi: {name}, {v}', 'Depois: {name}, {v}', '次：{name}、{v}', '接下来：{name}，{v}', '接下來：{name}，{v}', 'التالي: {name}، {v}'],
  'לחבר את מפתח הבטיחות לבגד': ['Clip the safety key to your clothes', 'Sicherheitsschlüssel an die Kleidung klemmen', 'Engancha la llave de seguridad a tu ropa', 'Accroche la clé de sécurité à ton vêtement', 'Aggancia la chiave di sicurezza ai vestiti', 'Prenda a chave de segurança na roupa', '安全キーを服に付けてください', '把安全锁夹在衣服上', '把安全鎖夾在衣服上', 'ثبّت مفتاح الأمان على ملابسك'],
  'זה המקטע האחרון': ['This is the last part', 'Das ist der letzte Abschnitt', 'Este es el último tramo', 'C’est la dernière partie', 'Questo è l’ultimo tratto', 'Este é o último trecho', 'これが最後の区間です', '这是最后一段', '這是最後一段', 'هذا هو المقطع الأخير'],
  'סבב {n} מתוך {m}': ['Round {n} of {m}', 'Runde {n} von {m}', 'Ronda {n} de {m}', 'Tour {n} sur {m}', 'Giro {n} di {m}', 'Rodada {n} de {m}', '{m}回中{n}回目', '第{n}轮，共{m}轮', '第{n}輪，共{m}輪', 'الجولة {n} من {m}'],
  'עברו {t}': ['{t} done', '{t} geschafft', '{t} hechos', '{t} faites', '{t} fatti', '{t} feitos', '経過 {t}', '已过 {t}', '已過 {t}', 'مضى {t}'],
  'נשארו {t}': ['{t} left', 'Noch {t}', 'Quedan {t}', 'Reste {t}', 'Mancano {t}', 'Faltam {t}', '残り {t}', '还剩 {t}', '還剩 {t}', 'بقي {t}'],
  /* and after */
  'מהירות ממוצעת': ['Average speed', 'Durchschnittstempo', 'Velocidad media', 'Vitesse moyenne', 'Velocità media', 'Velocidade média', '平均の速さ', '平均速度', '平均速度', 'متوسط السرعة'],
  'מרחק ({u})': ['Distance ({u})', 'Distanz ({u})', 'Distancia ({u})', 'Distance ({u})', 'Distanza ({u})', 'Distância ({u})', '距離（{u}）', '距离（{u}）', '距離（{u}）', 'المسافة ({u})'],
  'המרחק לפי ההליכון': ['Distance on the treadmill', 'Distanz laut Laufband', 'Distancia según la cinta', 'Distance affichée par le tapis', 'Distanza sul tapis roulant', 'Distância na esteira', 'トレッドミルの表示距離', '跑步机显示的距离', '跑步機顯示的距離', 'المسافة حسب الجهاز'],
  'חישבנו מהמהירות ומהזמן. אם המסך של ההליכון מראה משהו אחר, אפשר לתקן כאן.': ['Worked out from the speed and the time. If the treadmill’s screen says something else, correct it here.', 'Aus Tempo und Zeit berechnet. Zeigt das Laufband etwas anderes, kannst du es hier korrigieren.', 'Calculada con la velocidad y el tiempo. Si la pantalla de la cinta dice otra cosa, corrígela aquí.', 'Calculée d’après la vitesse et le temps. Si l’écran du tapis indique autre chose, corrige ici.', 'Calcolata da velocità e tempo. Se lo schermo del tapis roulant dice altro, correggila qui.', 'Calculada pela velocidade e pelo tempo. Se a tela da esteira mostrar outra coisa, corrija aqui.', '速さと時間から計算しています。トレッドミルの表示と違うときは、ここで直せます。', '根据速度和时间算出。如果跑步机屏幕显示的不一样，可以在这里改。', '根據速度和時間算出。如果跑步機螢幕顯示的不一樣，可以在這裡改。', 'محسوبة من السرعة والوقت. إن أظهرت شاشة الجهاز شيئًا آخر، يمكنك تصحيحها هنا.'],
  'נשמר ביומן האימונים, ונספר בשבוע.': ['Saved in your workout log, and counted in your week.', 'Im Trainingstagebuch gespeichert und in deiner Woche gezählt.', 'Guardado en tu diario de entrenamientos y contado en tu semana.', 'Enregistré dans ton journal d’entraînement et compté dans ta semaine.', 'Salvato nel diario degli allenamenti e contato nella tua settimana.', 'Salvo no seu diário de treinos e contado na sua semana.', 'トレーニング記録に保存し、今週の回数に入れました。', '已存入训练记录，并计入本周。', '已存入訓練記錄，並計入本週。', 'حُفظ في سجل التمارين واحتُسب في أسبوعك.'],
  'נשמר ביומן האימונים, וסומן בתוכנית שלך.': ['Saved in your workout log, and ticked off in your plan.', 'Im Trainingstagebuch gespeichert und in deinem Plan abgehakt.', 'Guardado en tu diario de entrenamientos y marcado en tu plan.', 'Enregistré dans ton journal d’entraînement et coché dans ton programme.', 'Salvato nel diario degli allenamenti e segnato nel tuo programma.', 'Salvo no seu diário de treinos e marcado no seu plano.', 'トレーニング記録に保存し、プランにも印をつけました。', '已存入训练记录，并在计划中打勾。', '已存入訓練記錄，並在計畫中打勾。', 'حُفظ في سجل التمارين وأُشير إليه في خطتك.'],
};
const T = JSON.parse(fs.readFileSync('data/lang/_template.json', 'utf8'));
for (const k in A) { if (A[k].length !== 10) throw new Error(k + ': ' + A[k].length); if (!(k in T)) throw new Error('not a key of the app: ' + k); }
for (let i = 0; i < L.length; i++) {
  const f = 'data/lang/' + L[i] + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k in A) {
    const had = d[k];
    if (had !== undefined && JSON.stringify(had) !== JSON.stringify(A[k][i]) && !process.argv.includes('--force')) throw new Error(L[i] + ' already answers ' + k + ': ' + JSON.stringify(had));
    d[k] = A[k][i];
  }
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
/* Hebrew: who the plan is for. 'רצה' alone is also "wants", so hers goes around it */
const HE = {
  'he-f': { 'למי שלא התאמן הרבה זמן. בלי ריצה.': 'למי שלא התאמנה הרבה זמן. בלי ריצה.', 'למי שהיום לא רץ בכלל.': 'למי שעוד לא התחילה לרוץ.', 'למי שהולך בקלות ורוצה להתאמץ בלי לרוץ.': 'למי שהולכת בקלות ורוצה להתאמץ בלי לרוץ.', 'למי שכבר רץ חצי שעה.': 'למי שכבר מצליחה לרוץ חצי שעה.' },
  'he-x': { 'למי שלא התאמן הרבה זמן. בלי ריצה.': 'למי שלא התאמנו הרבה זמן. בלי ריצה.', 'למי שהיום לא רץ בכלל.': 'למי שהיום לא רצים בכלל.', 'למי שהולך בקלות ורוצה להתאמץ בלי לרוץ.': 'למי שהולכים בקלות ורוצים להתאמץ בלי לרוץ.', 'למי שכבר רץ חצי שעה.': 'למי שכבר רצים חצי שעה.', 'התוכנית שלך: שבוע {n} מתוך {m}': 'התוכנית שלכם: שבוע {n} מתוך {m}', 'סיימת את התוכנית': 'סיימתם את התוכנית', 'נשמר ביומן האימונים, וסומן בתוכנית שלך.': 'נשמר ביומן האימונים, וסומן בתוכנית שלכם.' },
};
for (const v in HE) {
  const f = 'data/' + v + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  Object.assign(d, HE[v]);
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log(Object.keys(A).length + ' keys, ' + L.length + ' languages');
