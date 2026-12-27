/* The words of tools/patches/ai-cap.mjs (27 Dec 2026) in every shipped language.   node tools/lang-ai-cap.mjs */
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const A = {
  'נגמר ה־AI של שבוע הניסיון. כל השאר ממשיך לעבוד, וה־AI חוזר כשהמנוי מתחיל.': [
    'You’ve used the AI included in your free week. Everything else keeps working, and the AI returns when your subscription starts.',
    'Die KI aus deiner Gratiswoche ist aufgebraucht. Alles andere läuft weiter, und die KI ist wieder da, sobald dein Abo beginnt.',
    'Ya has usado la IA incluida en tu semana gratis. Todo lo demás sigue funcionando, y la IA vuelve cuando empiece tu suscripción.',
    'Tu as utilisé l’IA comprise dans ta semaine gratuite. Tout le reste continue de fonctionner, et l’IA revient au début de ton abonnement.',
    'Hai usato l’IA inclusa nella settimana gratuita. Tutto il resto continua a funzionare, e l’IA torna quando inizia l’abbonamento.',
    'Você já usou a IA incluída na sua semana grátis. Todo o resto continua funcionando, e a IA volta quando a assinatura começar.',
    '無料期間に含まれるAIを使い切りました。ほかの機能はそのまま使え、AIはサブスクリプションが始まると再開します。',
    '免费试用周包含的 AI 已用完。其他功能照常使用，订阅开始后 AI 会恢复。',
    '免費試用週包含的 AI 已用完。其他功能照常使用，訂閱開始後 AI 會恢復。',
    'انتهى الذكاء الاصطناعي المتاح في أسبوعك المجاني. كل شيء آخر يعمل كالمعتاد، ويعود الذكاء الاصطناعي عند بدء اشتراكك.'],
  'נגמר ה־AI של החודש. כל השאר ממשיך לעבוד.': [
    'You’ve used this month’s AI. Everything else keeps working.', 'Die KI für diesen Monat ist aufgebraucht. Alles andere läuft weiter.',
    'Ya has usado la IA de este mes. Todo lo demás sigue funcionando.', 'Tu as utilisé l’IA de ce mois. Tout le reste continue de fonctionner.',
    'Hai usato l’IA di questo mese. Tutto il resto continua a funzionare.', 'Você já usou a IA deste mês. Todo o resto continua funcionando.',
    '今月分のAIを使い切りました。ほかの機能はそのまま使えます。', '本月的 AI 已用完。其他功能照常使用。', '本月的 AI 已用完。其他功能照常使用。',
    'انتهى الذكاء الاصطناعي المتاح لهذا الشهر. كل شيء آخر يعمل كالمعتاد.'],
  'בשבוע הזה ה־AI מוגבל לכ־{n} פעולות, וכל השאר פתוח.': [
    'During that week the AI is limited to about {n} uses, and everything else is open.', 'In dieser Woche ist die KI auf etwa {n} Nutzungen begrenzt, alles andere ist offen.',
    'Durante esa semana la IA se limita a unos {n} usos, y todo lo demás está abierto.', 'Pendant cette semaine, l’IA est limitée à environ {n} utilisations, et tout le reste est ouvert.',
    'In quella settimana l’IA è limitata a circa {n} utilizzi, e tutto il resto è aperto.', 'Nessa semana a IA é limitada a cerca de {n} usos, e todo o resto fica liberado.',
    'この期間中、AIの利用は約{n}回までです。ほかの機能はすべて使えます。', '试用期间 AI 限用约 {n} 次，其他功能全部开放。', '試用期間 AI 限用約 {n} 次，其他功能全部開放。',
    'خلال هذا الأسبوع يقتصر استخدام الذكاء الاصطناعي على نحو {n} مرة، وكل شيء آخر متاح.'],
};
L.forEach((l, i) => { const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const [k, v] of Object.entries(A)) { if (v.length !== L.length) throw new Error(k); d[k] = v[i]; }
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n'); });
console.log('ok');
