/* fitcmd-server: /fitcmd, the fitness command line's reader (11 Dec; Asaf approved version 2 of
 * https://claude.ai/artifact/GZms7eNHD2bsWLdBX76N7F - "a user writes 'I want a full-body workout now, I
 * only have a 5 kg dumbbell', and a workout made exactly for that opens, and he only presses start").
 * The model only READS the sentence into a spec - what kind of thing it is, and for a workout the muscles,
 * equipment, weight, minutes, level and style. The app builds the workout itself from its own library
 * (tmzBuild / genPick), so nothing here names an exercise and nothing can invent one.
 * Run: node tools/patches/fitcmd-server.mjs [file] [--reverse]   (file defaults to push-server/src/worker.js)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'push-server/src/worker.js';
const PAIRS = [
  [`  '/beem', '/ask', '/estimate', '/see', '/vision', '/coach', '/week', '/analyze', '/off', '/health', '/recipe'];`,
   `  '/beem', '/ask', '/estimate', '/see', '/vision', '/coach', '/week', '/analyze', '/off', '/health', '/recipe', '/fitcmd'];`],
  [`    if (url.pathname === '/route' && req.method === 'POST') {`,
   `    /* /fitcmd: one sentence typed in the fitness area, read into what to do. A workout comes back as a
       SPEC; the app builds it from its own library. */
    if (url.pathname === '/fitcmd' && req.method === 'POST') {
      if (!env.AI_KEY) return json({ error: 'not configured' }, 503);
      let b;
      try { b = await req.json(); } catch { return json({ error: 'bad json' }, 400); }
      const q = String((b && b.q) || '').replace(/\\s+/g, ' ').trim().slice(0, 600);
      if (q.length < 2) return json({ error: 'nothing to read' }, 400);
      const lang = String((b && b.lang) || 'he').slice(0, 8);
      const today = /^\\d{4}-\\d{2}-\\d{2}$/.test(b && b.today) ? b.today : new Date().toISOString().slice(0, 10);
      const cap = Number(env.FITCMD_DAILY_CAP || 150);
      const ip = req.headers.get('CF-Connecting-IP') || 'unknown';
      const ipKey = 'fc:' + new Date().toISOString().slice(0, 10) + ':' + ip;
      const used = Number((await env.SUBS.get(ipKey)) || 0);
      if (used >= cap) return json({ error: 'too many for today' }, 429);
      await env.SUBS.put(ipKey, String(used + 1), { expirationTtl: 172800 });
      const wd = new Date(today + 'T12:00:00Z').toLocaleDateString('en-US', { weekday: 'long', timeZone: 'UTC' });
      const ACT = ['strength', 'cardio', 'walk', 'yoga', 'pilates', 'swim', 'cycle', 'hiit', 'dance', 'football', 'basketball', 'tennis',
        'padel', 'martial', 'boxing', 'climb', 'volley', 'surf', 'skate', 'iceskate', 'ski', 'ride', 'row', 'other', ''];
      const MUS = ['ארבע ראשי', 'ירך אחורית', 'ישבן', 'שוקיים', 'גב', 'חזה', 'כתפיים', 'יד אחורית', 'יד קדמית', 'ליבה'];
      const EQ = ['gym', 'db', 'kb', 'bar', 'band', 'bench', 'pullup', 'rope', 'ball', 'trx', 'step', 'mat'];
      const SYSTEM =
        'You read ONE sentence a person typed into the fitness area of a training app, and say what they\\n' +
        'want. You never answer them; you only fill the form.\\n\\n' +
        'kind:\\n' +
        '- log: they already DID an activity and want it recorded ("I ran 40 minutes yesterday").\\n' +
        '  activity = one of the ids below (strength for weights / gym work); minutes; days_ago (0 today,\\n' +
        '  1 yesterday, a weekday = the most recent such day before today); feel 1-5 if they said how it\\n' +
        '  felt (1 terrible, 3 ok, 5 great), else 0.\\n' +
        '- start: they want to train NOW, or want a workout made ("full body, 30 minutes, I only have a 5 kg\\n' +
        '  dumbbell", "legs", "a hard HIIT at home"). Fill the workout fields.\\n' +
        '- find: they look for an exercise or exercises ("squat", "exercises for the back"). query = the\\n' +
        '  exercise words as written, plus their usual English name; muscles = the muscles meant, if any.\\n' +
        '- steps: they walked N steps. steps = N.\\n' +
        '- other: it is not about fitness (food, a task, a feeling). area = nutrition, planning, endofday,\\n' +
        '  people, hobbies or journal.\\n\\n' +
        'Workout fields (kind start):\\n' +
        '- style: "clock" = a follow-along circuit on a timer; "sets" = sets and reps for chosen muscles.\\n' +
        '  Decide in this order, so the same words always get the same answer:\\n' +
        '  1. they ask for a timer, HIIT, a circuit, cardio, "on the clock" or "with me" -> clock;\\n' +
        '  2. they name a body part or a split (legs, chest+triceps, back, arms...) -> sets;\\n' +
        '  3. they ask for strength or size, or are at a gym, or have a barbell or machines -> sets;\\n' +
        '  4. otherwise (the whole body, a short session, at home) -> clock.\\n' +
        '- muscles: for "sets", from this list only: ' + MUS.join(', ') + '\\n' +
        '  (quads, hamstrings, glutes, calves, back, chest, shoulders, triceps, biceps, core). Full body = empty.\\n' +
        '  "legs" = the first four. Upper body = back, chest, shoulders, triceps, biceps.\\n' +
        '- groups: for "clock", from leg, push, pull, core, cardio; empty = the whole body.\\n' +
        '- equipment: what they HAVE, from: ' + EQ.join(', ') + ' (gym = a full gym; db = dumbbells; kb =\\n' +
        '  kettlebell; bar = barbell; band = resistance band; pullup = a pull-up bar; ball = gym ball). Body\\n' +
        '  weight is always there and is not listed. "Only a dumbbell" = [db]. Nothing said = [].\\n' +
        '- weight_kg: the load they said they have (5 for "a 5 kg dumbbell"; pounds converted), else 0.\\n' +
        '- minutes: as said, else 0. level: easy, mid or hard if said or clearly meant, else "".\\n' +
        '- goal: strength, size or endure if said, else "".\\n\\n' +
        'Activity ids: ' + ACT.filter(Boolean).join(', ') + '.\\n' +
        'Leave every field that does not apply empty, 0 or []. Choose other over a guess.\\n' +
        'Today is ' + wd + ' ' + today + '. The app is in language: ' + lang + '.';
      const SCHEMA = { type: 'object', additionalProperties: false,
        required: ['kind', 'activity', 'minutes', 'days_ago', 'feel', 'style', 'muscles', 'groups', 'equipment', 'weight_kg', 'level', 'goal', 'query', 'steps', 'area'],
        properties: {
          kind: { type: 'string', enum: ['log', 'start', 'find', 'steps', 'other'] },
          activity: { type: 'string', enum: ACT },
          minutes: { type: 'integer' }, days_ago: { type: 'integer' }, feel: { type: 'integer' },
          style: { type: 'string', enum: ['clock', 'sets', ''] },
          muscles: { type: 'array', items: { type: 'string', enum: MUS } },
          groups: { type: 'array', items: { type: 'string', enum: ['leg', 'push', 'pull', 'core', 'cardio'] } },
          equipment: { type: 'array', items: { type: 'string', enum: EQ } },
          weight_kg: { type: 'number' },
          level: { type: 'string', enum: ['easy', 'mid', 'hard', ''] },
          goal: { type: 'string', enum: ['strength', 'size', 'endure', ''] },
          query: { type: 'string' }, steps: { type: 'integer' },
          area: { type: 'string', enum: ['nutrition', 'planning', 'endofday', 'people', 'hobbies', 'journal', ''] },
        } };
      let r;
      try {
        r = await meterFetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'x-api-key': env.AI_KEY, 'anthropic-version': '2023-06-01',
            'anthropic-beta': 'server-side-fallback-2026-07-01' },
          body: JSON.stringify({ model: 'claude-opus-5-5', max_tokens: 1500, fallbacks: 'default',
            output_config: { effort: 'low', format: { type: 'json_schema', schema: SCHEMA } },
            system: SYSTEM, messages: [{ role: 'user', content: q }] }),
        }, M);
      } catch { return json({ error: 'could not reach the model' }, 502); }
      if (!r.ok) return json({ error: 'the model refused', status: r.status }, 502);
      let d;
      try { d = await r.json(); } catch { return json({ error: 'unreadable answer' }, 502); }
      if (d.stop_reason === 'refusal') return json({ ok: true, cmd: { kind: 'other', area: '' } });
      let o;
      try { o = JSON.parse(((d.content || []).filter((c) => c.type === 'text').map((c) => c.text).join(''))); } catch { return json({ error: 'unreadable answer' }, 502); }
      const int = (v, lo, hi) => { const n = Math.round(Number(v) || 0); return n < lo ? lo : n > hi ? hi : n; };
      const pick = (v, L) => (L.includes(v) ? v : '');
      const arr = (v, L) => (Array.isArray(v) ? v.filter((x, i) => L.includes(x) && v.indexOf(x) === i) : []);
      const cmd = { kind: pick(o.kind, ['log', 'start', 'find', 'steps', 'other']) || 'other',
        activity: pick(o.activity, ACT), minutes: int(o.minutes, 0, 600), days_ago: int(o.days_ago, 0, 60), feel: int(o.feel, 0, 5),
        style: pick(o.style, ['clock', 'sets']), muscles: arr(o.muscles, MUS), groups: arr(o.groups, ['leg', 'push', 'pull', 'core', 'cardio']),
        equipment: arr(o.equipment, EQ), weight_kg: Math.max(0, Math.min(300, Number(o.weight_kg) || 0)),
        level: pick(o.level, ['easy', 'mid', 'hard']), goal: pick(o.goal, ['strength', 'size', 'endure']),
        query: String(o.query || '').slice(0, 80), steps: int(o.steps, 0, 200000),
        area: pick(o.area, ['nutrition', 'planning', 'endofday', 'people', 'hobbies', 'journal']) };
      if (cmd.kind === 'steps' && !cmd.steps) cmd.kind = 'other';
      if (cmd.kind === 'log' && !cmd.activity) cmd.kind = 'other';
      return json({ ok: true, cmd });
    }

    if (url.pathname === '/route' && req.method === 'POST') {`],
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
