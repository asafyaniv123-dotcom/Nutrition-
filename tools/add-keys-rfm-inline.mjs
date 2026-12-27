// node tools/add-keys-rfm-inline.mjs - the recording's two lines, and the four answers the moments' tile and sheet no longer ask (27 Dec).
import fs from 'fs';
const K = ['כותב את מה שאמרת', 'לא הצלחתי לתמלל. לחיצה כאן, וננסה שוב.'];
const GONE = ['{n} רגעים מהיום', 'רגעים קטנים מהיום. הם יחכו כאן כשמסכמים את היום.'];
const A = {
  en: ['Writing down what you said', "I couldn't write that down. Tap here to try again."],
  de: ['Schreibt auf, was du gesagt hast', 'Das konnte ich nicht aufschreiben. Tippe hier, um es noch einmal zu versuchen.'],
  es: ['Escribiendo lo que dijiste', 'No pude escribirlo. Toca aquí para intentarlo de nuevo.'],
  fr: ['J’écris ce que tu as dit', 'Je n’ai pas pu l’écrire. Touche ici pour réessayer.'],
  it: ['Scrivo quello che hai detto', 'Non sono riuscito a scriverlo. Tocca qui per riprovare.'],
  pt: ['Escrevendo o que você disse', 'Não consegui escrever. Toque aqui para tentar de novo.'],
  ja: ['話した内容を書き起こしています', '書き起こせませんでした。ここをタップしてもう一度お試しください。'],
  'zh-Hans': ['正在写下你说的话', '没能写下来。点这里再试一次。'],
  'zh-Hant': ['正在寫下你說的話', '沒能寫下來。點這裡再試一次。'],
  ar: ['أكتب ما قلته', 'لم أتمكن من كتابته. اضغط هنا للمحاولة مرة أخرى.'],
};
for (const [l, v] of Object.entries(A)) {
  const f = `data/lang/${l}.json`, raw = fs.readFileSync(f, 'utf8'), ind = (raw.match(/\n( +)"/) || [0, '  '])[1].length, d = JSON.parse(raw);
  K.forEach((k, i) => { d[k] = v[i]; });
  GONE.forEach((k) => { delete d[k]; });
  fs.writeFileSync(f, JSON.stringify(d, null, ind) + (raw.endsWith('\n') ? '\n' : ''));
}
console.log('done');
