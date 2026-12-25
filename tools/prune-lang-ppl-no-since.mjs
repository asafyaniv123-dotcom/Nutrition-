// node tools/prune-lang-ppl-no-since.mjs - the answers dev no longer asks for after ppl-no-since (25 Dec). Safe for the stable app:
// it reads stable/data/lang, a snapshot only release.sh writes, so these leave her phone with the code that used them.
import fs from 'fs';
const K = ['הכי מזמן', 'כל כמה זמן תזכורת?', 'תזכורת עדינה כשמזמן לא דיברתם', 'כאן שומרים את מי שחשוב: מה קורה איתו, ימי הולדת, ומתי דיברתם לאחרונה.',
  'דיברנו לפני {n} ימים', 'לפי שם, מקום או תפקיד, או לפי מי שהכי הרבה זמן לא דיברתם.', 'שם רושמים שיחה, זיכרונות ותאריכים חשובים.', 'שם, מה הוא בשבילך, וכל כמה זמן לדבר איתו. כשעובר זמן, אני מזכיר.', 'נרשום שדיברתם רק אם תשתמש באחד מאלה.'];
const files = fs.readdirSync('data/lang').filter((f) => /^[a-z]{2}(-Han[st])?\.json$/.test(f)).map((f) => 'data/lang/' + f).concat(['data/he-f.json', 'data/he-x.json']);
for (const f of files) {
  const raw = fs.readFileSync(f, 'utf8'), ind = (raw.match(/\n( +)"/) || [0, '  '])[1].length, d = JSON.parse(raw); let n = 0;
  for (const k of K) if (k in d) { delete d[k]; n++; }
  fs.writeFileSync(f, JSON.stringify(d, null, ind) + (raw.endsWith('\n') ? '\n' : '')); console.log(f, n);
}
