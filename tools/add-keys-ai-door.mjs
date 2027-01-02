/* The one consent screen at the start (2 Jan). NOT COMPLETE: the privacy text itself is translated once Asaf approves the Hebrew
   (and its he-x forms; 'היומן' etc.). Run build-lang-template --check after. Safe to run again. */
import fs from 'node:fs';
const L = ['en', 'de', 'es', 'fr', 'it', 'pt', 'ja', 'zh-Hans', 'zh-Hant', 'ar'];
const T = `ה־AI כבוי|The AI is off|Die KI ist aus|La IA está desactivada|L’IA est désactivée|L’IA è disattivata|A IA está desligada|AIはオフです|AI 已关闭|AI 已關閉|الذكاء الاصطناعي متوقف
להדליק|Turn on|Einschalten|Activar|Activer|Attiva|Ligar|オンにする|开启|開啟|تشغيل`.split('\n').map((r) => r.split('|'));
L.forEach((l, i) => {
  const f = 'data/lang/' + l + '.json', d = JSON.parse(fs.readFileSync(f, 'utf8'));
  for (const r of T) { if (r.length !== 11) throw new Error(r.length + ': ' + r[0]); if (!(r[0] in d)) d[r[0]] = r[i + 1]; }
  fs.writeFileSync(f, JSON.stringify(d, null, 2) + '\n');
});
