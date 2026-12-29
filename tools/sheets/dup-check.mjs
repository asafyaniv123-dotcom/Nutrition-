// usage (repo root, free): node tools/sheets/dup-check.mjs <run:n> ... | --pools | --list=<names.txt> | --cards=<preview dir> | --test
//   THE DUPLICATE GATE: nothing the app already demonstrates is offered again. Every candidate is compared with every exercise that plays a
//   demo (EX_DEMO + EX_DEMO_OF in dev/index.html): Hebrew and English name, aliases, equipment, muscles, movement pattern and family.
//     BLOCKED  the same movement on the same equipment, and only the stance, angle, grip, side or tempo differs (or the candidate is the
//              held position of a movement that has a demo) - or on equipment that looks and moves alike (ALIKE below: Smith / barbell,
//              machine / cable on the same path; EZ / straight bar and dumbbell / kettlebell are one class already). No clip search, card or production.
//     near / clear  goes on, with the closest existing demo beside the trainer's clip on its card.
//   A block is lifted only by Asaf's own words, on the pool item: "notdup": {"why": "<his words, with the date>"}.
//   --list: one candidate per line, before any clip search: "English name | שם בעברית | kind+kind".   --pools: everything still waiting.
//   --cards: writes the closest demo into cards.json and copies its video beside the clips; refuses when a card is blocked.
//   Written to exercise-sheets/lists/dup-check.json with a stamp of the demo list. batch-page.mjs and card-page.mjs call requireDups() and
//   refuse a page whose items are missing there, blocked, or checked against an older list of demos.
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto'; import { pathToFileURL } from 'node:url'; import { execFileSync } from 'node:child_process';
const J = (f) => JSON.parse(fs.readFileSync(f, 'utf8')), OUT = 'exercise-sheets/lists/dup-check.json', WS = 'exercise-sheets/workouts';
export const POOLS = ['exercise-sheets/l100-pool.json', 'exercise-sheets/lists/pool-s1.json'];
const obj = (src, name) => { const m = new RegExp('var ' + name + '=(\\{[^}]*\\})').exec(src); if (!m) throw new Error(name + ' not found in dev/index.html'); return new Function('return ' + m[1])(); };

// ---- equipment: one class for what the movement is done with ----
const KIT = [['smith', /סמית|smith/i], ['landmine', /landmine|לנדמיין/i], ['trx', /trx|suspension|suspended/i], ['cable', /פולי|cable|pulley/i], ['machine', /מכונה|machine|hammer strength|pec ?deck|leg press/i],
  ['band', /גומי|מיני-בנד|\bband/i], ['bosu', /bosu/i], ['swissball', /כדור פיזיו|stability|swiss|ball-large/i], ['medball', /כדור כוח|medicine/i], ['barbell', /מוט(?! מתח)|barbell|\bez\b/i],
  ['free', /משקול|קטלבל|dumbbell|kettlebell/i], ['pullup-bar', /מתח|pull-?up-?bar|hanging/i], ['dip-bars', /מקבילים|dip-bars/i], ['rope', /חבל/], ['plate', /פלטה|plate/i]];
const kitOf = (name, q) => { const cls = (t) => (KIT.find(([, r]) => r.test(t)) || [])[0]; const inName = cls(name || '');
  if (['smith', 'landmine', 'trx'].includes(inName)) return inName;   // the tags say only 'machine' or 'barbell' for these
  const c = [...new Set((q || []).map(cls).filter(Boolean))], ord = KIT.map(([k]) => k); c.sort((a, b) => ord.indexOf(a) - ord.indexOf(b));
  if (c.includes('barbell') && c.includes('band')) return 'barbell+band'; return c[0] || inName || ((q || []).length ? 'body' : /bodyweight/i.test(name || '') ? 'body' : 'unknown'); };

// Equipment that looks and moves alike: to him the same movement on it is the same demo ("יש כבר הדגמה" on the Smith row, 28 Dec: x41 is a barbell row).
//   A band, a TRX, a plain body or free weights in place of a bar change the picture and stay another exercise.
//   machine / cable only where the body is in the same position (a seated adduction machine is not a standing cable adduction), and a lunge
//   only in the same direction (he approved the barbell reverse lunge beside the Smith lunge).
const ALIKE = [['smith', 'barbell'], ['machine', 'cable']];
const posOf = (name, kit) => { const t = String(name || '').toLowerCase(), m = /\b(seated|standing|lying|kneeling|bent[- ]over|chest[- ]supported|incline)\b/.exec(t); if (m) return m[1].replace('-', ' ');
  return /adduct|abduct|kickback/.test(t) ? (kit === 'cable' ? 'standing' : 'seated') : ''; };
const dirOf = (name) => { const t = String(name || '').toLowerCase(); return !/lunge/.test(t) ? '' : /reverse|step[- ]?back|backward/.test(t) ? 'reverse' : /walking/.test(t) ? 'walking' : /side|lateral/.test(t) ? 'side' : 'forward'; };
const alike = (a, an, b, bn) => { if (!ALIKE.some((p) => p.includes(a) && p.includes(b) && a !== b) || dirOf(an) !== dirOf(bn)) return false;
  if (a === 'smith' || b === 'smith') return true; const x = posOf(an, a), y = posOf(bn, b); return !x || !y || x === y; };

// ---- the movement: the name with the equipment and the small variations taken away ----
const SAME = [[/\bpress[- ]ups?\b/g, 'push up'], [/\bhanging l[- ]?sits?\b/g, 'hanging leg raise'], [/\b(push|pull|sit|step|chin|get|roll|v)[- ]?(up|down|out)s?\b/g, '$1$2'], [/\bchinup\b/g, 'pullup'], [/\brdl'?s?\b/g, 'romanian deadlift'],
  [/\b(glute[- ]ham (raise|developer)|ghr|ghd|nordic( ham(string)?)?( curls?)?)s?\b/g, 'nordic'], [/\b(military|overhead|shoulder) press\b/g, 'shoulderpress'], [/\b(bench|chest) press\b/g, 'chestpress'],
  [/\bsuspended lunges?\b/g, 'splitsquat'], [/\bleg press\b/g, 'legpress'], [/\bleg extensions?\b/g, 'legext'], [/\bbox squats?\b/g, 'boxsquat'], [/\b(leg|knee) raises?\b/g, '$1raise'], [/\bknees?[- ]to[- ]chest\b/g, 'kneechest'],
  [/\b(incline|decline)( dumbbell| barbell)? press\b/g, 'chestpress'], [/\b(seated|standing)( dumbbell| barbell)? press\b/g, 'shoulderpress'], [/\b(hamstring|leg) curls?\b/g, 'legcurl'], [/\b(rear|front)[- ]foot[- ]elevated\b|\b[rf]fe\b|\bbulgarian\b/g, ' '], [/\bsplit squats?\b/g, 'splitsquat'], [/\bwood ?chop(per)?s?\b/g, 'woodchop'],
  [/\b(back|hip) extension\b|\bhyperextension\b/g, 'backext'], [/\breverse backext\b/g, 'reversehyper'], [/\breverse hyper\b/g, 'reversehyper'], [/\blandmine (rotation|twist)s?\b/g, 'landmine twist'], [/\b(reverse|rear delt) (fly|flye|pec deck)s?\b/g, 'reardeltfly'],
  [/\b(forward|reverse|walking|back|step[- ]back) (lunge)s?\b/g, 'lunge'], [/\bside lunge\b/g, 'lateral lunge'], [/\bhip thrusts?\b/g, 'hipthrust'], [/\bglute bridges?\b/g, 'glutebridge'], [/\bfront squats?\b/g, 'frontsquat'],
  [/\breverse crunch(es)?\b/g, 'reversecrunch'], [/\boblique (cable )?crunch(es)?\b/g, 'crunch'], [/\bcalf raises?\b/g, 'calfraise'], [/\b(assisted) (squat)\b/g, '$2'], [/\bnegatives?\b/g, ' ']];
const SMALL = /\b(feet|foot|heels?|forward|elevated|half|tall|kneeling|standing|seated|lying|prone|supine|flat|incline|inclined|decline|declined|single|one|two|double|arm|arms|leg|legs|sa|sl|alternating|alternate|wide|narrow|close|neutral|overhand|underhand|grip|stance|staggered|sumo|b|bent|over|offset|left|right|side to side|paused?|tempo|deficit|slow|strict|down|knee|to|supported|chest supported|lat focused|assisted|parallel|low to high|high to low)\b/g;
const NOISE = /\b(barbell|smith|machine|cable|dumbbells?|kettlebells?|landmine|trx|suspension|bands?|banded|mini|resistance|stability|swiss|medicine|ball|bosu|ez|bar|bench|box|rope|plate|with|on|the|a|an|from|of|in|and|w|exercises?|demo(nstration)?|library|how|do|it|to|quick|guide|instructional|video|male|female|strength|conditioning|training|bodyweight|pilates|hold|holds|hover|isometric)\b/g;
const clean = (s) => { let t = String(s || '').toLowerCase().split(/\s\|\s|\/\/| - | ‐ /)[0]; if (/^\s*(\d+|how to:?)\s*$/.test(t)) t = String(s).toLowerCase().split(/\s\|\s/)[1] || t;
  t = t.replace(/^how to:?/, ' ').replace(/[^a-z0-9' -]/g, ' '); for (const [r, x] of SAME) t = t.replace(r, x); return t; };
// one leg changes the movement where the body balances on it; elsewhere it is the same movement done one side at a time
const BALANCE = (t) => (/\b(single|one)[- ]leg(ged)?\b|\bsl\b/.test(t) && /romanian deadlift|squat|hipthrust|glutebridge/.test(t) ? ['1leg'] : []);
const words = (t) => t.replace(/-/g, ' ').replace(NOISE, ' ').split(/\s+/).map((w) => (w.length > 3 ? w.replace(/(ch|s)es$/, '$1').replace(/([^s])s$/, '$1') : w)).filter(Boolean);
export const coreOf = (name) => { const t = clean(name); return [...new Set([...words(t.replace(/-/g, ' ').replace(SMALL, ' ')), ...BALANCE(t)])].sort(); };
const isHold = (name) => /\b(hold|holds|hover|isometric)\b/i.test(name || '');
const eqSet = (a, b) => a.length > 0 && a.length === b.length && a.every((x) => b.includes(x));
const heb = (s) => String(s || '').replace(/[֑-ׇ׳'"״]/g, '').trim();

export function loadDemos(R = '.') {
  const src = fs.readFileSync(path.join(R, 'dev/index.html'), 'utf8'), own = obj(src, 'EX_DEMO'), of = obj(src, 'EX_DEMO_OF'), lib = J(path.join(R, 'data/exercises.json')).exercises;
  const list = lib.filter((e) => own[e.id] || of[e.id]).map((e) => ({ id: e.id, plays: own[e.id] ? e.id : of[e.id], he: e.n, en: e.en, aka: e.aka || [], q: e.q || [], m: e.m || [], m2: e.m2 || [], pt: e.pt, f: e.f,
    kit: kitOf(e.en, e.q), cores: [e.en, ...(e.aka || []).filter((a) => /^[\x20-\x7e]+$/.test(a))].map(coreOf).filter((c) => c.length) }));
  const stamp = crypto.createHash('sha1').update(list.map((e) => e.id + e.en + e.q).join()).digest('hex').slice(0, 12);
  return { lib, list, stamp };
}

// c: {key, en, he, kinds, q, m, m2, pt, f, notdup}
export function check(c, D) {
  const kit = kitOf(c.en, [...(c.q || []), ...(c.kinds || [])]), core = coreOf(c.en), hold = isHold(c.en), mine = new Set([...(c.m || []), ...(c.m2 || [])]);
  const df = (w) => Math.log(1 + D.list.length / (1 + D.list.filter((e) => e.cores.some((k) => k.includes(w))).length)), sum = (ws) => ws.reduce((x, w) => x + df(w), 0);   // a rare word ('y') says more than a common one ('squat')
  const rows = D.list.map((e) => {
    const sameKit = e.kit === kit || kit === 'unknown',   // a name without its equipment cannot prove it is another exercise
      sameName = (heb(c.he) && [e.he, ...e.aka].some((x) => heb(x) === heb(c.he))) || (c.en && e.en.toLowerCase() === c.en.toLowerCase());
    const moves = e.cores.some((k) => eqSet(k, core)), all = [...new Set(e.cores.flat())], common = core.filter((w) => all.includes(w));
    const muscle = mine.size ? [...e.m].filter((x) => mine.has(x)).length / Math.max(1, e.m.length) : null, pattern = c.pt && e.pt ? c.pt === e.pt : null, family = c.f ? c.f === e.f : null;
    const twin = !sameKit && alike(kit, c.en, e.kit, e.en);
    const agree = muscle !== 0;   // the names meet and the working muscles do not: two exercises with one word
    const held = hold && core.filter((w) => w !== 'plank').length > 0 && core.filter((w) => w !== 'plank').every((w) => all.includes(w));
    let why = null;
    {
      if ((sameName || moves) && sameKit && agree) why = kit === 'unknown' ? 'אותה תנועה (לא נכתב באיזה ציוד)' : 'אותה תנועה באותו ציוד';
      else if ((sameName || moves) && twin && agree) why = 'אותה תנועה בציוד שנראה ונע אותו דבר';
      else if (held && agree) why = 'החזקה של תנוחה שכבר מופיעה בהדגמה';
    }
    const score = sum(common) / Math.max(.01, sum([...new Set([...core, ...all])])) + (moves ? .6 : 0) + (sameName ? .6 : 0) + (sameKit ? .25 : twin ? .15 : e.kit === 'body' && kit === 'band' ? .1 : 0) + (muscle || 0) * .3 + (pattern ? .15 : 0) + (family ? .25 : 0) + (held ? .4 : 0);
    return { e, why, score, cmp: { same_movement: moves || sameName, same_equipment: sameKit, alike_equipment: twin, muscles: muscle === null ? null : +muscle.toFixed(2), same_pattern: pattern, same_family: family } };
  }).sort((a, b) => (!!b.why - !!a.why) || b.score - a.score);
  const card = (r) => ({ id: r.e.id, plays: r.e.plays, he: r.e.he, en: r.e.en, kit: r.e.q.join(' + '), score: +r.score.toFixed(2), ...r.cmp, video: `assets/exdemo/${r.e.plays}.mp4` });
  const top = rows[0], blocked = !!top.why && !c.notdup;
  return { he: c.he || '', en: c.en, kit, movement: core.join(' '), verdict: blocked ? 'BLOCKED' : top.cmp.same_movement ? 'near' : 'clear', why: top.why ? (c.notdup ? 'הותר במילים של אסף: ' + (c.notdup.why || c.notdup) : `${top.why}: ${top.e.id} ${top.e.he}`) : '',
    closest: card(top), also: rows.slice(1, 4).map(card) };
}

// a candidate from its run: the library row it fills (its names, muscles, family), else its own notes and match
export function candidate(key, D, pool = POOLS.flatMap((f) => (fs.existsSync(f) ? J(f).items : []))) {
  const [run, x] = key.split(':'), n = +x, w = `${WS}/${run}/w/`, rd = (f) => (fs.existsSync(w + f) ? J(w + f) : {}), N = rd('notes.json'), m = (rd('04-match.json').items || []).find((i) => i.n === n) || {}, p = pool.find((i) => i.key === key) || {};
  if (!m.n && !p.key) throw new Error(key + ': no such item');
  const tags = p.tags || (N.tags || {})[n] || {}, lib = D.lib.find((e) => e.id === (p.lib_id || (N.lib_id || {})[n])), label = [m.label, p.label].find((l) => /[a-z]{3}/i.test(l || '')) || '';
  return { key, en: lib ? lib.en : label, he: (lib && lib.n) || p.he || '', kinds: (N.kinds || {})[n] || m.kinds || p.kinds || [], q: lib ? lib.q : tags.q, m: lib ? lib.m : tags.m, m2: lib ? lib.m2 : tags.m2, pt: lib ? lib.pt : tags.pt, f: lib && lib.f, lib_id: lib && lib.id, notdup: p.notdup };
}
export const waiting = (i) => !i.produced && !['in_dev', 'rejected', 'dropped', 'dup', 'withdrawn', 'replaced_by', 'off'].some((k) => i[k]);

const blank = { _: 'dup-check.mjs: every candidate against every exercise that plays a demo; demos = the stamp of the demo list it was checked against', items: {} };
// checks the keys and writes them down; returns {key: verdict}
export function recordDups(keys, D = loadDemos()) {
  const pool = POOLS.flatMap((f) => J(f).items), S = fs.existsSync(OUT) ? J(OUT) : blank, res = {};
  for (const k of keys) { res[k] = check(candidate(k, D, pool), D); S.items[k] = { ...res[k], demos: D.stamp, at: new Date().toISOString().slice(0, 16) + 'Z' }; }
  fs.writeFileSync(OUT, JSON.stringify(S, null, 1) + '\n'); return res;
}
export function requireDups(keys) {
  const D = loadDemos(), S = fs.existsSync(OUT) ? J(OUT) : { items: {} }, bad = [];
  for (const k of keys) { const v = S.items[k];
    if (!v) bad.push(`${k}: not checked against the existing demos`); else if (v.demos !== D.stamp) bad.push(`${k}: checked against an older list of demos`);
    else if (v.verdict === 'BLOCKED') bad.push(`${k}: the app already shows it - ${v.closest.id} ${v.closest.en}`); else if (!fs.existsSync(v.closest.video)) bad.push(`${k}: ${v.closest.video} is missing`); }
  if (bad.length) throw new Error('duplicate gate (node tools/sheets/dup-check.mjs <run:n> ...):\n  ' + bad.join('\n  '));
  return Object.fromEntries(keys.map((k) => [k, S.items[k]]));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const a = process.argv.slice(2), opt = Object.fromEntries(a.filter((x) => x.startsWith('--')).map((x) => { const [k, ...v] = x.slice(2).split('='); return [k, v.join('=') || true]; })), D = loadDemos();
  const line = (k, v) => console.log(`${v.verdict.padEnd(7)} ${k} ${v.en} [${v.movement} / ${v.kit}] -> ${v.closest.id} ${v.closest.en}${v.why ? ' | ' + v.why : ''}`);
  if (opt.test) {   // batches 10 and 12 as Asaf decided them, 28 Dec: what he said we already have must be blocked, a new movement must not
    const T = [['L-s1-gym4b:2', 'BLOCKED', ['x132']], ['L-s1-gym1c:1', 'BLOCKED', ['x156']], ['L-l100-w2:37', 'BLOCKED', ['x363', 'x487']], ['L-s1-fix1:4', 'BLOCKED', ['x183']], ['L-l100-w2:3', 'BLOCKED', ['x188']], ['L-l100-w2:6', 'open'], ['L-l100-w2:11', 'open'], ['L-s1-fix3:2', 'open'], ['L-l100-w1:22', 'open'], ['L-s1-gym3:3', 'open'],
      ['L-s1-gym1:18', 'BLOCKED', ['x41']],   // batch 12, 28 Dec: the Smith row
      ['L-s2-nodemo:1', 'open'], ['L-s2-nodemo:5', 'open'], ['L-s2-nodemo:8', 'open'], ['L-s2-nodemo:9', 'open']];
    D.list = D.list.filter((d) => +d.id.slice(1) < 523 && !['x77', 'x126', 'x255', 'x356'].includes(d.id));   // the demos of that morning: x523-x526 are batch 10 itself, the four are batch 12
    let bad = 0; for (const [k, want, ids] of T) { const v = check({ ...candidate(k, D), notdup: undefined }, D), ok = want === 'BLOCKED' ? v.verdict === want && ids.includes(v.closest.id) : v.verdict !== 'BLOCKED'; if (!ok) bad++; process.stdout.write(ok ? 'ok   ' : 'FAIL '); line(k, v); }
    console.log(bad ? bad + ' failed' : 'all as he decided'); process.exit(bad ? 1 : 0);
  }
  if (opt.list) { let b = 0; for (const l of fs.readFileSync(opt.list, 'utf8').split(/\r?\n/).filter((x) => x.trim() && !x.startsWith('#'))) { const old = /^(.*?)\s*\((?:\d+,\s*)?(.*)\):\s*https/.exec(l), [en, he, kinds] = old ? [old[1], old[2], ''] : l.replace(/:?\s*https\S+/, '').split('|').map((x) => x.trim()), v = check({ en, he, kinds: (kinds || '').split('+').filter(Boolean) }, D); if (v.verdict === 'BLOCKED') b++; line('-', v); }
    console.log(b + ' blocked: no clip search for them'); process.exit(0); }
  const pool = POOLS.flatMap((f) => J(f).items); let keys = a.filter((x) => !x.startsWith('--'));
  if (opt.pools) keys = pool.filter(waiting).map((i) => i.key);
  const cf = opt.cards && path.join(opt.cards, 'cards.json'), C = cf && J(cf); if (C) keys = C.items.map((i) => `${i.run}:${i.n}`);
  if (!keys.length) { console.error(fs.readFileSync(new URL(import.meta.url), 'utf8').split('\n')[0]); process.exit(1); }
  const res = recordDups(keys, D); for (const k of keys) line(k, res[k]);
  const b = keys.filter((k) => res[k].verdict === 'BLOCKED'); console.log(`\n${keys.length} checked against ${D.list.length} demos: ${b.length} blocked, ${keys.length - b.length} go on`);
  if (C) { requireDups(keys);
    for (const i of C.items) { const c = res[`${i.run}:${i.n}`].closest, f = `demo-${c.plays}.mp4`; execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', c.video, '-an', '-c:v', 'copy', '-movflags', '+faststart', path.join(opt.cards, f)]);
      i.closest = { id: c.id, he: c.he, en: c.en, kit: c.kit, video: f }; }
    fs.writeFileSync(cf, JSON.stringify(C, null, 1) + '\n'); console.log('closest demo beside every clip: ' + cf); }
}
