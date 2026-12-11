/* beem-proof: a second read of every Hebrew answer before it reaches her (11 Dec; Asaf: "make Mip work
 * perfectly", and keep the model he has). Rules in the prompt took the battery from 33 to 49 clean of 56, and
 * what was left is what a small model does under rules: "אתה יכולה" to a woman, "יום חסות" for the grace day,
 * "הגיר" for the gear - and the last two are words no detector can list in advance. So the same model reads
 * its own answer once more as a proofreader with one job: the person's form of address, words that are not
 * natural Hebrew, English, markdown. Everything in quotation marks is a label and stays as it is. A proof that
 * comes back empty, or far shorter or longer than the answer, is thrown away and the answer goes as written,
 * so the second read can only ever help. Only a final answer is read: a turn that asks for a tool is not.
 * The guide also names the grace day and the gear the way the app does.
 * Run: node tools/patches/beem-proof.mjs [file] [--reverse]   (file defaults to push-server/src/worker.js)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'push-server/src/worker.js';

const PAIRS = [
  [`- Streak: a day counts only when its summary is finished; today stays open until then. One missed day uses the grace day and the streak continues; a second missed day in a row resets it. The grace day comes back after 7 summaries in a row.`,
   `- Streak ("רצף"): a day counts only when its summary is finished; today stays open until then. One missed day uses the grace day ("יום חסד") and the streak continues; a second missed day in a row resets it. The grace day comes back after 7 summaries in a row.`],
  [`- The ☰ button (top) opens "מה במעקב":`, `- The ☰ button (top) opens "מה במעקב" (it has the gear, "גלגל השיניים", for settings):`],
  [`      if (!out) {
        return (r && !r.ok)
          ? json({ error: 'the model refused', status: r.status, detail, gem_why: gemWhy }, 502)
          : json({ error: 'could not reach the model', gem_why: gemWhy }, 502);
      }
      return json({ ok: true, stop_reason: out.stop_reason || '', content: Array.isArray(out.content) ? out.content : [] });
    }

    /* the chat that does: see ACT_READS / ACT_WRITES */`,
   `      if (!out) {
        return (r && !r.ok)
          ? json({ error: 'the model refused', status: r.status, detail, gem_why: gemWhy }, 502)
          : json({ error: 'could not reach the model', gem_why: gemWhy }, 502);
      }
      /* a final Hebrew answer is proofread once (see beemProof); a tool turn is not */
      if (lang === 'Hebrew' && Array.isArray(out.content) && out.content.length && out.content.every((c) => c && c.type === 'text')) {
        const said = out.content.map((c) => c.text || '').join('\\n').trim();
        const fixed = said ? await beemProof(env, said, form) : null;
        if (fixed) out = Object.assign({}, out, { content: [{ type: 'text', text: fixed }] });
      }
      return json({ ok: true, stop_reason: out.stop_reason || '', content: Array.isArray(out.content) ? out.content : [] });
    }

    /* the chat that does: see ACT_READS / ACT_WRITES */`],
  [`const BEEM_SCREENS = {`,
   `/* THE PROOFREADER. Same model, temperature 0, one job; it returns null whenever its answer cannot be
   trusted, and the caller then sends the original. */
async function beemProof(env, text, form) {
  if (!env.AI_KEY || !text) return null;
  const F = {
    f: ['a woman: feminine singular ("את", "לחצי", "תוכלי", "שמרי")', '"אתה", masculine verbs ("לחץ", "תוכל"), plurals ("תשנו", "לחצו")'],
    m: ['a man: masculine singular ("אתה", "לחץ", "תוכל", "שמור")', 'feminine ("לחצי", "תוכלי") and plural ("תשנו", "לחצו") verbs'],
    x: ['someone who asked to be addressed in the PLURAL: every word addressed to them is plural, as to a group ("אתם", "לחצו", "בחרו", "תוכלו", "שמרו", "כשתסיימו")', 'any singular address ("אתה", "את", "לחץ", "לחצי", "תוכל", "תוכלי") - turn each one into the plural'],
    '': ['one person whose form of address is unknown: impersonal forms only ("אפשר ללחוץ", "צריך לבחור", "בוחרים")', 'any verb or pronoun addressed to them in a gender ("אתה", "את", "לחץ", "לחצי", "תסיים", "תוכלי")'],
  }[form || ''];
  const sys = 'You proofread one short Hebrew answer that Mip, the helper inside an app, wrote to ' + F[0] + '.\\n' +
    'Return the same answer with ONLY these fixed:\\n' +
    '1. Every word addressed to the person in exactly that form; never ' + F[1] + '. Third-person words about things stay as they are ("היא תיפתח", "המשימה תיכנס").\\n' +
    '2. A word that is not real Hebrew, or not what an Israeli would naturally write, becomes the plain natural word: a tap is "ללחוץ"; the grace day is "יום חסד"; the settings gear is "גלגל השיניים".\\n' +
    '3. An English word becomes Hebrew, except Apple, Google, EMOM, Tabata, QR, Better and Me.\\n' +
    '4. No markdown: no asterisks, no #.\\n' +
    'Everything inside quotation marks is a label in the app: copy it exactly, even if its form differs. Keep the meaning, the order and the length. Add nothing and explain nothing. If nothing needs fixing, return the answer unchanged. Output only the answer.';
  try {
    const r = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'x-api-key': env.AI_KEY, 'anthropic-version': '2023-06-01' },
      body: JSON.stringify({ model: 'claude-haiku-4-5-20251001', max_tokens: 800, temperature: 0, system: sys,
        messages: [{ role: 'user', content: text }] }),
    });
    if (!r.ok) return null;
    const j = await r.json();
    const t = ((j && j.content) || []).filter((c) => c.type === 'text').map((c) => c.text).join('\\n').trim();
    if (!t || j.stop_reason !== 'end_turn') return null;
    if (t.length < text.length * 0.6 || t.length > text.length * 1.5) return null;
    return t.replace(/\\*\\*/g, '');
  } catch { return null; }
}
const BEEM_SCREENS = {`],
];
let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 300)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
