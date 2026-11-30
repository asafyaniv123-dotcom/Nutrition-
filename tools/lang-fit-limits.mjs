/* The two sentences of the limits promise, rewritten for option B (30 Nov 2026,
 * tools/patches/fit-limits.mjs), in every shipped language and in Hebrew's feminine and plural
 * forms; the two sentences they replace are removed everywhere.
 *   node tools/lang-fit-limits.mjs */
import fs from 'fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const OLD = ['לא כדי להסתיר תרגילים — כדי שיהיה רשום, ושתדע למה לשים לב.',
  'רשום, ולא מסתיר שום תרגיל. אם משהו ברשימה לא מתאים לך — תחליף אותו.'];
const K1 = 'התוכנית תעדיף תרגילים שלא מעמיסים על זה, ותשאיר תרגיל כזה רק כשאין לו תחליף.';
const K2 = 'התוכנית מעדיפה תרגילים שלא מעמיסים על זה. אם בכל זאת משהו לא מתאים לך — תחליף אותו.';
const A = {
  [K1]: [
    'Your plan will favour exercises that don’t load it, and keep one that does only when there’s nothing to replace it.',
    'Dein Plan bevorzugt Übungen, die es nicht belasten, und behält eine belastende nur, wenn es keinen Ersatz gibt.',
    'Tu plan preferirá ejercicios que no lo carguen y solo mantendrá uno que sí lo haga cuando no haya con qué sustituirlo.',
    'Ton programme privilégiera les exercices qui ne le sollicitent pas, et n’en gardera un qui le sollicite que s’il n’a pas de remplaçant.',
    'Il tuo piano preferirà esercizi che non lo caricano e ne terrà uno che lo carica solo se non c’è un’alternativa.',
    'Seu plano vai preferir exercícios que não sobrecarregam isso e só manterá um que sobrecarrega quando não houver substituto.',
    'プランでは負担のかからない種目を優先し、代わりがない場合にだけ負担のかかる種目を残します。',
    '计划会优先选择不给这里增加负担的动作，只有在没有替代动作时才会保留会加重负担的动作。',
    '計畫會優先選擇不給這裡增加負擔的動作，只有在沒有替代動作時才會保留會加重負擔的動作。',
    'ستفضّل خطتك التمارين التي لا تُجهده، ولن تُبقي تمرينًا يُجهده إلا إذا لم يكن له بديل.',
  ],
  [K2]: [
    'Your plan favours exercises that don’t load it. If something still doesn’t suit you, swap it.',
    'Dein Plan bevorzugt Übungen, die es nicht belasten. Wenn dir trotzdem etwas nicht passt, tausch es aus.',
    'Tu plan prefiere ejercicios que no lo carguen. Si aun así algo no te va bien, cámbialo.',
    'Ton programme privilégie les exercices qui ne le sollicitent pas. Si quelque chose ne te convient toujours pas, remplace-le.',
    'Il tuo piano preferisce esercizi che non lo caricano. Se comunque qualcosa non fa per te, sostituiscilo.',
    'Seu plano prefere exercícios que não sobrecarregam isso. Se mesmo assim algo não servir para você, troque.',
    'プランでは負担のかからない種目を優先しています。それでも合わないものがあれば、入れ替えてください。',
    '计划会优先选择不给这里增加负担的动作。如果仍有不适合你的，就换掉它。',
    '計畫會優先選擇不給這裡增加負擔的動作。如果仍有不適合你的，就換掉它。',
    'تفضّل خطتك التمارين التي لا تُجهده. وإن بقي شيء لا يناسبك، فاستبدله.',
  ],
};
for (let i = 0; i < L.length; i++) {
  const f = 'data/lang/' + L[i] + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k of OLD) delete d[k];
  for (const k in A) d[k] = A[k][i];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
/* Hebrew: K1 has no verb that turns; K2 does */
const HE = { 'he-f': 'התוכנית מעדיפה תרגילים שלא מעמיסים על זה. אם בכל זאת משהו לא מתאים לך — תחליפי אותו.',
  'he-x': 'התוכנית מעדיפה תרגילים שלא מעמיסים על זה. אם בכל זאת משהו לא מתאים לכם — תחליפו אותו.' };
for (const v in HE) {
  const f = 'data/' + v + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const k of OLD) delete d[k];
  d[K2] = HE[v];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log('ok');
