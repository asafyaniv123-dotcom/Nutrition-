// node tools/lang-new-eq.mjs - the three kit items added by tools/patches/tmz-new-eq.mjs (17 Dec) in every shipped language.
//   English is the original. The mini-band is its own item beside 'Band' (a short closed loop), so every language keeps the two apart.
//   Run after the patch, then node tools/build-lang-template.mjs --check.
import fs from 'node:fs';
const K = ['מיני-בנד', 'סליידרים', 'כיסא'];
const T = {
  en: ['Mini band', 'Sliders', 'Chair'],
  de: ['Miniband', 'Gleitscheiben', 'Stuhl'],
  es: ['Minibanda', 'Discos deslizantes', 'Silla'],
  fr: ['Mini-élastique', 'Disques de glisse', 'Chaise'],
  it: ['Mini band', 'Dischi scorrevoli', 'Sedia'],
  pt: ['Mini band', 'Discos deslizantes', 'Cadeira'],
  ja: ['ミニバンド', 'スライダー', '椅子'],
  'zh-Hans': ['迷你弹力带', '滑盘', '椅子'],
  'zh-Hant': ['迷你彈力帶', '滑盤', '椅子'],
  ar: ['حلقة مطاطية صغيرة', 'أقراص انزلاق', 'كرسي'],
};
for (const [l, v] of Object.entries(T)) {
  const f = 'data/lang/' + l + '.json'; if (!fs.existsSync(f)) throw new Error('no ' + f);
  const d = JSON.parse(fs.readFileSync(f, 'utf8'));
  K.forEach((k, i) => { d[k] = v[i]; });
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
}
console.log(K.length + ' keys in ' + Object.keys(T).length + ' languages');
