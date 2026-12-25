// node tools/add-keys-rfm-notes.mjs - 'לזכור' as notes (Asaf, 25 Dec, part B item 6): the fold's 'more' and the undo bar's line.
// Run it only once tools/patches/rfm-notes.mjs is in dev/index.html - before that the two answers are stale and --check fails.
import fs from 'fs';
const put = (f, K) => { const raw = fs.readFileSync(f, 'utf8'), ind = (raw.match(/\n( +)"/) || [0, '  '])[1].length, d = JSON.parse(raw); Object.assign(d, K); fs.writeFileSync(f, JSON.stringify(d, null, ind) + (raw.endsWith('\n') ? '\n' : '')); };
const K = ['עוד|טקסט מקופל', 'הרגע נמחק'];
const A = {
  en: ['More', 'Moment deleted'],
  de: ['Mehr', 'Moment gelöscht'],
  es: ['Más', 'Momento eliminado'],
  fr: ['Plus', 'Moment supprimé'],
  it: ['Altro', 'Momento eliminato'],
  pt: ['Mais', 'Momento apagado'],
  ja: ['続きを読む', '瞬間を削除しました'],
  'zh-Hans': ['展开', '已删除这个瞬间'],
  'zh-Hant': ['展開', '已刪除這個瞬間'],
  ar: ['المزيد', 'حُذفت اللحظة'],
};
for (const [l, v] of Object.entries(A)) {
  if (v.length !== K.length) throw new Error(l);
  put(`data/lang/${l}.json`, Object.fromEntries(K.map((k, i) => [k, v[i]])));
}
console.log('done');
