// node rfm-shots.cjs <app url> <out dir> <tag> - Asaf, 25 Dec: "תיבת 'לזכור' עם שורה אחת, שלוש ושש, בעברית ובאנגלית, עם המקלדת פתוחה."
//   iPhone 13 with the keyboard's height taken off the viewport (844 - 336), the box focused, 1 / 3 / 6 lines in he and en.
//   Measures, for each, whether any microphone button overlaps the box's text area (the content box, padding excluded),
//   and whether the box shows all of its text (scrollHeight <= clientHeight). Screenshots <tag>-<lang>-<lines>.png.
const { chromium, devices } = require('C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/node_modules/playwright-core');
const fs = require('fs'), path = require('path');
const [url, out, tag] = process.argv.slice(2); fs.mkdirSync(out, { recursive: true });
const TXT = {
  he: ['ישבנו בסטארבקס ודיברנו.', 'ישבנו בסטארבקס ודיברנו שם שעה על הכל, על העבודה, על הילדים ועל הטיול שאנחנו מתכננים לאביב, וצחקנו המון.', 'ישבנו בסטארבקס ודיברנו שם שעה על הכל, על העבודה, על הילדים ועל הטיול שאנחנו מתכננים לאביב. היא סיפרה לי שהיא מתחילה ללמוד ציור, ואני הבטחתי לבוא לתערוכה הראשונה שלה. בדרך הביתה עצרנו לקנות פרחים, וזה היה הרגע הכי שקט של היום.'],
  en: ['We sat at Starbucks and talked.', 'We sat at Starbucks and talked for an hour about everything, work, the kids and the trip we are planning for spring, and we laughed a lot.', 'We sat at Starbucks and talked for an hour about everything, work, the kids and the trip we are planning for spring. She told me she is starting a painting class, and I promised to come to her first show. On the way home we stopped to buy flowers, and it was the quietest moment of the day.'],
};
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' });
  const res = [];
  for (const lang of ['he', 'en']) {
    const c = await b.newContext({ ...devices['iPhone 13'], viewport: { width: 390, height: 508 } });
    await c.addInitScript((lang) => { try { for (const k of ['', 'dev:']) { localStorage.setItem(k + 'app_onboarded', '1'); localStorage.setItem(k + 'app_lang', lang); } } catch (e) {}
      window.SpeechRecognition = window.webkitSpeechRecognition = class { start() {} stop() {} }; }, lang);
    const p = await c.newPage();
    await p.goto(url); await p.waitForTimeout(2500);
    await p.evaluate(() => { const d = document.getElementById('door'); if (d) d.remove(); try { asetClose(); } catch (e) {} enterModule('endofday'); });
    await p.waitForTimeout(600);
    for (const [i, n] of [[0, 1], [1, 3], [2, 6]]) {
      await p.evaluate(() => document.getElementById('rfm').scrollIntoView({ block: 'center' })); await p.waitForTimeout(400);
      await p.evaluate((t) => { const a = document.getElementById('rfm-in'); a.value = t; a.dispatchEvent(new Event('input', { bubbles: true })); a.focus(); a.setSelectionRange(t.length, t.length); }, TXT[lang][i]);
      await p.waitForTimeout(1000);   // the corner microphone is placed on a 700 ms tick
      const m = await p.evaluate(() => {
        const a = document.getElementById('rfm-in'), cs = getComputedStyle(a), r = a.getBoundingClientRect();
        const lh = parseFloat(cs.lineHeight), lines = Math.round((a.scrollHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom)) / lh);
        const tx = { l: r.left + parseFloat(cs.paddingLeft), r: r.right - parseFloat(cs.paddingRight), t: r.top, b: r.bottom };
        const over = [...document.querySelectorAll('.dct')].filter((d) => d.offsetWidth).some((d) => { const q = d.getBoundingClientRect(); return !(q.right <= tx.l || q.left >= tx.r || q.bottom <= tx.t || q.top >= tx.b); });
        return { lines, over, hidden: a.scrollHeight > a.clientHeight + 1, mics: [...document.querySelectorAll('.dct')].filter((d) => d.offsetWidth).length };
      });
      res.push({ tag, lang, want: n, ...m });
      const box = await p.locator('#rfm').boundingBox();
      await p.screenshot({ path: path.join(out, `${tag}-${lang}-${n}.png`), clip: box ? { x: 0, y: Math.max(0, box.y), width: 390, height: Math.min(508 - Math.max(0, box.y), box.height) } : undefined });
      await p.evaluate(() => { const a = document.getElementById('rfm-in'); a.value = ''; });
    }
    await c.close();
  }
  for (const r of res) console.log(`${r.tag} ${r.lang} ${r.want} line(s): ${r.lines} drawn, microphones ${r.mics}, over the text: ${r.over ? 'YES' : 'no'}, text hidden: ${r.hidden ? 'YES' : 'no'}`);
  await b.close();
  process.exit(res.some((r) => r.over || r.hidden) ? 1 : 0);
})();
