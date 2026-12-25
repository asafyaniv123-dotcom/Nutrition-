// node tools/add-keys-mrc-orbs.mjs - the month's opening orbs (Asaf, 25 Dec, part B item 7): his five opening sentences.
// English first, written as an original; every other language from the English. Run it only once
// tools/patches/mrc-orbs.mjs is in dev/index.html - before that the answers are stale and --check fails.
import fs from 'fs';
const put = (f, K) => { const raw = fs.readFileSync(f, 'utf8'), ind = (raw.match(/\n( +)"/) || [0, '  '])[1].length, d = JSON.parse(raw); Object.assign(d, K); fs.writeFileSync(f, JSON.stringify(d, null, ind) + (raw.endsWith('\n') ? '\n' : '')); };
const K = ['רגע לזכור את הרגעים היפים שממלאים את היומיום. חלקם היו ברורים, ולחלקם היה צריך לעצור כדי להבחין.', 'הרגעים היפים מתחבאים ביומיום. צריך רק לפקוח עיניים.', 'חודש שלם, יום אחרי יום. זה מה שנשאר ממנו.', 'לא כל יום היה מיוחד. אבל בכל יום היה משהו.', 'ככה נראה החודש שלך, כשמסתכלים מקרוב.'];
const A = {
  en: ['A moment to remember the beautiful moments that fill the everyday. Some were obvious, and some you had to stop to notice.', 'The beautiful moments hide in the everyday. You only have to open your eyes.', 'A whole month, day after day. This is what remains of it.', 'Not every day was special. But every day had something.', 'This is what your month looks like, up close.'],
  de: ['Ein Moment, um dich an die schönen Momente zu erinnern, die den Alltag füllen. Manche waren offensichtlich, für andere musstest du innehalten, um sie zu bemerken.', 'Die schönen Momente verstecken sich im Alltag. Man muss nur die Augen öffnen.', 'Ein ganzer Monat, Tag für Tag. Das ist es, was von ihm bleibt.', 'Nicht jeder Tag war besonders. Aber jeder Tag hatte etwas.', 'So sieht dein Monat aus, wenn man genau hinschaut.'],
  es: ['Un momento para recordar los momentos bonitos que llenan el día a día. Algunos eran evidentes, y para otros tuviste que detenerte a mirar.', 'Los momentos bonitos se esconden en el día a día. Solo hay que abrir los ojos.', 'Un mes entero, día tras día. Esto es lo que queda de él.', 'No todos los días fueron especiales. Pero cada día tuvo algo.', 'Así se ve tu mes, de cerca.'],
  fr: ['Un instant pour se souvenir des beaux moments qui remplissent le quotidien. Certains étaient évidents, pour d’autres il fallait s’arrêter pour les remarquer.', 'Les beaux moments se cachent dans le quotidien. Il suffit d’ouvrir les yeux.', 'Un mois entier, jour après jour. Voilà ce qu’il en reste.', 'Chaque jour n’était pas exceptionnel. Mais chaque jour avait quelque chose.', 'Voici ton mois, vu de près.'],
  it: ['Un momento per ricordare i momenti belli che riempiono la quotidianità. Alcuni erano evidenti, per altri bisognava fermarsi per accorgersene.', 'I momenti belli si nascondono nella quotidianità. Basta aprire gli occhi.', 'Un mese intero, giorno dopo giorno. Ecco cosa ne resta.', 'Non tutti i giorni sono stati speciali. Ma ogni giorno ha avuto qualcosa.', 'Ecco il tuo mese, visto da vicino.'],
  pt: ['Um momento para lembrar os momentos bonitos que enchem o dia a dia. Alguns eram óbvios, e para outros foi preciso parar para perceber.', 'Os momentos bonitos se escondem no dia a dia. Basta abrir os olhos.', 'Um mês inteiro, dia após dia. É isto que fica dele.', 'Nem todo dia foi especial. Mas todo dia teve alguma coisa.', 'É assim que o seu mês fica, visto de perto.'],
  ja: ['毎日を満たしていた、すてきな瞬間を思い出すひととき。はっきり分かるものもあれば、立ち止まって初めて気づけたものもあった。', 'すてきな瞬間は、毎日の中に隠れている。目を開くだけでいい。', 'まるごとひと月、一日一日。残ったのは、これ。', '毎日が特別だったわけじゃない。でも、どの日にも何かがあった。', '近くで見ると、あなたのひと月はこんなふう。'],
  'zh-Hans': ['花一点时间，回想那些填满日常的美好瞬间。有些一目了然，有些要停下来才能发现。', '美好的瞬间藏在日常里。只需要睁开眼睛。', '整整一个月，一天又一天。留下来的，就是这些。', '不是每一天都很特别。但每一天都有点什么。', '凑近看，你的这个月就是这样。'],
  'zh-Hant': ['花一點時間，回想那些填滿日常的美好瞬間。有些一目了然，有些要停下來才能發現。', '美好的瞬間藏在日常裡。只需要睜開眼睛。', '整整一個月，一天又一天。留下來的，就是這些。', '不是每一天都很特別。但每一天都有點什麼。', '湊近看，你的這個月就是這樣。'],
  ar: ['لحظة لتتذكر اللحظات الجميلة التي تملأ الأيام العادية. بعضها كان واضحًا، وبعضها احتاج إلى أن تتوقف لتلاحظه.', 'اللحظات الجميلة تختبئ في الأيام العادية. يكفي أن تفتح عينيك.', 'شهر كامل، يومًا بعد يوم. هذا ما بقي منه.', 'لم يكن كل يوم مميزًا. لكن كل يوم كان فيه شيء ما.', 'هكذا يبدو شهرك عن قرب.'],
};
for (const [l, v] of Object.entries(A)) {
  if (v.length !== K.length) throw new Error(l);
  put(`data/lang/${l}.json`, Object.fromEntries(K.map((k, i) => [k, v[i]])));
}
// the plural voice ('אחר' speaks in אתם): only the line that says 'your' needs its own form
put('data/he-x.json', { 'ככה נראה החודש שלך, כשמסתכלים מקרוב.': 'ככה נראה החודש שלכם, כשמסתכלים מקרוב.' });
console.log('done');
