/* Planning by voice (31 Dec): the texts of tools/patches/say-plan/keys.tsv, and the two that count, go into every language.
 * Safe to run again: node tools/add-keys-say-plan.mjs */
import fs from 'fs';
const N = { 'להכניס הכול': {"en": {"one": "Add", "other": "Add all"}, "de": {"one": "Eintragen", "other": "Alles eintragen"}, "es": {"one": "Añadir", "other": "Añadir todo"}, "fr": {"one": "Ajouter", "other": "Tout ajouter"}, "it": {"one": "Aggiungi", "other": "Aggiungi tutto"}, "pt": {"one": "Adicionar", "other": "Adicionar tudo"}, "ja": "すべて追加", "zh-Hans": "全部添加", "zh-Hant": "全部加入", "ar": {"one": "إضافة", "other": "إضافة الكل"}},
 'הבנתי {n} דברים': {
  en: { one: 'Got one thing', other: 'Got {n} things' }, de: { one: 'Eine Sache verstanden', other: '{n} Dinge verstanden' }, es: { one: 'Entendí una cosa', other: 'Entendí {n} cosas' },
  fr: { one: "J'ai compris une chose", other: "J'ai compris {n} choses" }, it: { one: 'Ho capito una cosa', other: 'Ho capito {n} cose' }, pt: { one: 'Entendi uma coisa', other: 'Entendi {n} coisas' },
  ja: '{n}件わかりました', 'zh-Hans': '听到了 {n} 件事', 'zh-Hant': '聽到了 {n} 件事', ar: { one: 'فهمت شيئًا واحدًا', two: 'فهمت شيئين', few: 'فهمت {n} أشياء', many: 'فهمت {n} شيئًا', other: 'فهمت {n} شيء' } },
'{n} צעדים': {
  en: { one: '{n} step', other: '{n} steps' }, de: { one: '{n} Schritt', other: '{n} Schritte' }, es: { one: '{n} paso', other: '{n} pasos' }, fr: { one: '{n} pas', other: '{n} pas' },
  it: { one: '{n} passo', other: '{n} passi' }, pt: { one: '{n} passo', other: '{n} passos' }, ja: '{n}歩', 'zh-Hans': '{n} 步', 'zh-Hant': '{n} 步',
  ar: { one: 'خطوة واحدة', two: 'خطوتان', few: '{n} خطوات', many: '{n} خطوة', other: '{n} خطوة' } } };
const AR = { few: 'تذكير قبل {n} دقائق', many: 'تذكير قبل {n} دقيقة', other: 'تذكير قبل {n} دقيقة' };   // 5 and 10 against 15 and 30
const [head, ...R] = fs.readFileSync(new URL('./patches/say-plan/keys.tsv', import.meta.url), 'utf8').trim().split('\n').map((l) => l.split('\t'));
head.slice(1).forEach((l, i) => {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const r of R) { if (r.length !== head.length || !r[i + 1]) throw new Error(l + ': ' + r[0]); d[r[0]] = l === 'ar' && r[0].startsWith('תזכורת {n}') ? AR : r[i + 1]; }
  delete d['להוסיף את כל אלה?'];   // the old card's question, no longer asked
  for (const k in N) d[k] = N[k][l];
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
});
