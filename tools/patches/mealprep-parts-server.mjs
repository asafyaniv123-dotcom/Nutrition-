/* mealprep-parts-server: /parts, a dish in her own words broken into what it needs (14 Dec; Asaf: "if I
 * wrote chicken with rice it should know I need chicken and rice; shakshuka means eggs and more - when there
 * is no recipe, Olimei understands it and builds the shopping list"). One call per week at most: the phone
 * keeps every dish's answer by its name, and asks only about dishes it has never seen.
 * Per ONE serving, so the phone multiplies by how many times the dish is planned; one name per ingredient
 * across the dishes of a call, and the names it already knows are passed in, so eggs from shakshuka and eggs
 * from an omelette land on one line. Pantry staples (salt, oil, spices) are marked, not counted.
 * A Pro route: in PRO_ROUTES, like every route that calls a model.
 * Run: node tools/patches/mealprep-parts-server.mjs [file] [--reverse]   (file defaults to push-server/src/worker.js)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'push-server/src/worker.js';
const PAIRS = [
  [`'/off', '/health', '/recipe', '/fitcmd'];`,
   `'/off', '/health', '/recipe', '/fitcmd', '/parts'];`],
  [`const PRO_ROUTES = ['/coach', '/see', '/vision', '/plan', '/week', '/beem', '/act', '/transcribe', '/say', '/recipe', '/analyze', '/ask', '/estimate'];`,
   `const PRO_ROUTES = ['/coach', '/see', '/vision', '/plan', '/week', '/beem', '/act', '/transcribe', '/say', '/recipe', '/analyze', '/ask', '/estimate', '/parts'];`],
  [`    if (url.pathname === '/see' && req.method === 'POST') {`,
   `    if (url.pathname === '/parts' && req.method === 'POST') {
      /* MEAL PREP'S SHOPPING LIST (14 Dec 2026): dishes written in her own words, each broken into the
         ingredients one serving needs, in the reader's language. Nothing is saved here. */
      if (!env.AI_KEY && !env.GEMINI_KEY) return json({ error: 'not configured' }, 503);
      let b;
      try { b = await req.json(); } catch { return json({ error: 'bad json' }, 400); }
      const LANG = langName(b && b.lang);
      const one = (v, n) => String(v == null ? '' : v).replace(/\\s+/g, ' ').trim().slice(0, n);
      const dishes = (Array.isArray(b && b.dishes) ? b.dishes : []).map((d) => one(d, 80)).filter(Boolean).slice(0, 40);
      if (!dishes.length) return json({ error: 'nothing to read' }, 400);
      const known = (Array.isArray(b && b.known) ? b.known : []).map((d) => one(d, 40)).filter(Boolean).slice(0, 120);

      const cap = Number(env.PARTS_DAILY_CAP || 30);
      const ip = req.headers.get('CF-Connecting-IP') || 'unknown';
      const ipKey = 'pt:' + new Date().toISOString().slice(0, 10) + ':' + ip;
      const used = Number((await env.SUBS.get(ipKey)) || 0);
      if (used >= cap) return json({ error: 'too many for today' }, 429);
      await env.SUBS.put(ipKey, String(used + 1), { expirationTtl: 172800 });

      const SYSTEM =
        'You help someone plan a week of home cooking. They wrote the dishes they plan to eat in their own words,\\n' +
        'with no recipe. For each dish, list what has to be BOUGHT to make ONE adult serving of it, the way an\\n' +
        'ordinary home cook makes it. The answer becomes a shopping list.\\n' +
        '\\n' +
        'Rules:\\n' +
        '- LANGUAGE: every ingredient name and every unit is written in ' + LANG + ', whatever language the\\n' +
        '  dish was written in - never in English unless ' + LANG + ' is English. Write them as a shopping list in\\n' +
        '  ' + LANG + ' would: short, the everyday word, plural where a shop would use it.\\n' +
        '- The SAME ingredient must have the SAME name in every dish. If a name in the known list fits, use it\\n' +
        '  exactly as written there.\\n' +
        '- q is the amount for ONE serving, a number. u is its unit in ' + LANG + ': grams for meat, fish, rice,\\n' +
        '  pasta, cheese and the like, written the way ' + LANG + ' writes grams (Hebrew גרם, Arabic غ, Japanese g); a count for things bought whole (eggs,\\n' +
        '  onions, tomatoes, peppers, apples, pitas) with u "" (empty); ml for liquids. Never cups or spoons.\\n' +
        '- A food that is bought ready (yogurt, an apple, a granola bar, bread) is its own single ingredient,\\n' +
        '  q 1 and u "" - or bread counted in slices, with the word for slices as u.\\n' +
        '- staple: true for what a kitchen usually already has - salt, pepper, oil, olive oil, dried spices,\\n' +
        '  sugar, flour in small amounts, vinegar, soy sauce. Staples get q 0 and u "".\\n' +
        '- At most 10 ingredients per dish; leave out water and garnish.\\n' +
        '- If a line is not food at all, give it an empty list.\\n' +
        '\\n' +
        'Return JSON only, no other text, in this shape, one entry per dish in the order given:\\n' +
        '{"dishes":[{"i":0,"parts":[{"t":"","q":0,"u":"","staple":false}]}]}';
      const ASK = 'Answer in ' + LANG + '.\\n' + (known.length ? 'Known ingredient names: ' + known.join(' | ') + '\\n\\n' : '') +
        'The dishes:\\n' + dishes.map((d, i) => i + '. ' + d).join('\\n') + '\\n\\nReturn the JSON.';
      let r, out = '';
      try {
        r = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-api-key': env.AI_KEY, 'anthropic-version': '2023-06-01' },
          body: JSON.stringify({ model: 'claude-sonnet-5', max_tokens: 4000, system: SYSTEM,
            messages: [{ role: 'user', content: ASK }] }),
        });
      } catch { r = null; }
      if (r && r.ok) {
        let d = null; try { d = await r.json(); } catch { d = null; }
        out = d ? (d.content || []).map((c) => c.text || '').join('').trim() : '';
      }
      if (!out) { const g = await geminiAsk(SYSTEM, [{ text: ASK }], 4000, false); if (g) out = g; }
      if (!out) return json({ error: 'could not reach the model' }, 502);
      let o = null;
      try { o = JSON.parse(firstJson(out.replace(/^\`\`\`(?:json)?|\`\`\`$/g, '')) || 'null'); } catch { o = null; }
      if (!o || !Array.isArray(o.dishes)) return json({ ok: false, why: 'no answer' });
      /* rebuilt field by field: it reaches a list she shares */
      const res = {};
      o.dishes.forEach((d, n) => {
        const i = Number.isInteger(d && d.i) && d.i >= 0 && d.i < dishes.length ? d.i : n;
        if (i >= dishes.length) return;
        res[dishes[i]] = (Array.isArray(d && d.parts) ? d.parts : []).slice(0, 12).map((p) => {
          const q = Number(p && p.q);
          return { t: one(p && p.t, 60), q: isFinite(q) && q > 0 ? Math.min(Math.round(q * 100) / 100, 5000) : 0,
            u: one(p && p.u, 16), s: !!(p && p.staple) };
        }).filter((p) => p.t);
      });
      return json({ ok: true, parts: res });
    }

    if (url.pathname === '/see' && req.method === 'POST') {`],
];
let s = fs.readFileSync(file, 'utf8');
for (const [a, b] of PAIRS) {
  const [from, to] = rev ? [b, a] : [a, b];
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor count ' + n + ': ' + from.slice(0, 80)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + PAIRS.length + ' pairs to ' + file);
