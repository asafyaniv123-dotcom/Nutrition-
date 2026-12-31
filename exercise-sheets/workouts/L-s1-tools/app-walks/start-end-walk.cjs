// node start-end-walk.cjs <url> <out dir> <lang,lang,…> [w=390] [h=797] - every kind of workout, from its first tap to its summary (29 Dec):
//   Mip's "Let's do it!" at the start, the summary at the end as a few short screens, the answers kept, and a treadmill walk,
//   a follow-along and a Tabata that the phone closed in the middle: still running after a reload, or straight to the summary.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path');
const [url, out, langs, w, h] = process.argv.slice(2), W = +w || 390, H = +h || 797; fs.mkdirSync(out, { recursive: true });
(async () => {
  const b = await chromium.launch(); let bad = 0, n = 0;
  const L = langs.split(','), one = async (lang, part) => {
    const c = await b.newContext({ viewport: { width: W, height: H }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 });
    await c.addInitScript((l) => { for (const p of ['', 'dev:']) { if (localStorage.getItem(p + 'app_onboarded')) continue; localStorage.setItem(p + 'app_onboarded', '1'); localStorage.setItem(p + 'app_lang', l); localStorage.setItem(p + 'greet_name', l === 'he' ? 'אסף' : 'Alex'); } }, lang);
    await c.route((u) => u.pathname.endsWith('/') || u.pathname.endsWith('index.html'), async (r) => { const q = await r.fetch(); let s = await q.text(); s = s.replaceAll('env(safe-area-inset-top)', '47px').replaceAll('env(safe-area-inset-top,0px)', '47px').replaceAll('env(safe-area-inset-bottom)', '34px').replaceAll('env(safe-area-inset-bottom,0px)', '34px'); await r.fulfill({ response: q, body: s }); });
    const p = await c.newPage(), fail = (a, x) => { bad++; console.log(lang, a, JSON.stringify(x)); };
    p.on('pageerror', (e) => fail('ERROR', e.message));
    const wait = (m) => p.waitForTimeout(m), un = () => p.evaluate(() => { document.querySelectorAll('#door,#splash').forEach((d) => d.remove()); [...document.body.children].forEach((d) => { if (/^DEV /.test(d.textContent)) d.style.opacity = 0; }); try { asetClose(); } catch (e) {} });
    const open = async () => { await p.goto(url); await wait(3300); await un(); };
    const hub = async () => { await p.evaluate(() => { if (currentModule !== 'fitness') enterModule('fitness'); _fitView = 'home'; renderFitness(); }); await wait(650); await un(); };
    const shot = (k) => p.screenshot({ path: path.join(out, lang + '-' + W + '-' + k + '.png') });
    const mip = async (k) => { n++; if (!await p.$('.fgo')) fail(k, 'no Let’s do it'); };
    const logs = () => p.evaluate(() => loadWorkoutLog().length);
    // the summary, screen by screen: each fits the phone, its button is in sight, one typeface, and an answer moves on by itself
    const end = async (k, ask) => { await wait(400); const S = await p.evaluate(() => _fitSummaryEntry && _fitView === 'summary' ? fsqSteps(_fitSummaryEntry) : []); if (!S.length) return fail(k, 'no summary'); if (S.includes('hard') !== ask) fail(k, 'questions ' + S);
      for (let i = 0; i < S.length; i++) { n++; await wait(S[i] === 'win' ? 3600 : 250); if (S[i] !== await p.evaluate(() => fsqNow(_fitSummaryEntry))) { fail(k, 'not at ' + S[i]); return; }
        const x = await p.evaluate(([he, s]) => { const o = [], r = document.querySelector('.wsq'), t = r.innerText + document.getElementById('hdr-title').innerText; if (/NaN|undefined|\bnull\b|Infinity|\{\w+\}/.test(t)) o.push('hole ' + t.slice(0, 200)); if (!he && /[\u05d0-\u05ea]/.test(t)) o.push('hebrew ' + t.match(/.{0,10}[\u05d0-\u05ea]+.{0,10}/)[0]);
          if (document.documentElement.scrollWidth > innerWidth) o.push('sideways'); if (scrollY) o.push('scrolled'); const N = r.querySelector('.wsq-n button').getBoundingClientRect(); if (N.bottom > innerHeight - 34 || N.top < 300) o.push('button ' + N.bottom);
          if (s === 'hard' || s === 'feel') { const L = [...r.querySelectorAll('.wsq-o,.wsh')].map((e) => e.getBoundingClientRect().bottom); if (Math.max(...L) > N.top - 4) o.push('under the button by ' + Math.round(Math.max(...L) - N.top)); }
          if (s === 'end' && (r.querySelectorAll('.ws-act button').length < 2 || !r.querySelector('#ws-no'))) o.push('note or links missing');
          const F = new Set([...r.querySelectorAll('*')].filter((e) => e.offsetWidth && e.innerText).map((e) => getComputedStyle(e).fontFamily)); if (F.size > 1) o.push([...F].join(' + '));
          r.querySelectorAll('.wsq-t,.wsq-o span,.wsh-st small,.wsh-st b,.wsh-w b,.wsh-w small,.wse-n b,.ws-h').forEach((e) => { const q = document.createRange(); q.selectNodeContents(e); const z = q.getBoundingClientRect(); if (z.left < 0 || z.right > innerWidth || e.scrollWidth > e.clientWidth + 1 && e.clientWidth) o.push('wide ' + e.innerText); });
          const A = [...r.querySelectorAll('.wsh-st>div')].map((e) => { const q = document.createRange(); q.selectNodeContents(e); return q.getBoundingClientRect(); }).sort((a, z) => a.left - z.left); A.forEach((q, j) => { if (j && q.left < A[j - 1].right - 1) o.push('stats touch'); }); return o; }, [lang === 'he', S[i]]); if (x.length) fail(k + ' ' + S[i], x);
        await shot(k + '-' + (i + 1) + S[i]);
        if (S[i] === 'hard' || S[i] === 'feel') { await p.locator('.wsq-o').nth(3).tap(); await wait(100); if (i === 1) await shot(k + '-tap'); await wait(450); }
        else if (i < S.length - 1) await p.locator('.wsq-n button').tap(); }
      if (ask) { const a = await p.evaluate(() => { const l = loadWorkoutLog().slice(-1)[0]; return [l.hard, l.feel]; }); if (a + '' !== '4,4') fail(k + ' answers', a);
        // back to the first one, and forward again without answering
        for (let i = 1; i < S.length; i++) { await p.evaluate(() => document.querySelector('.hdr-home').click()); await wait(120); } if (await p.evaluate(() => _fsq.i) !== 0) fail(k + ' back', await p.evaluate(() => _fsq.i)); } };
    const last = async () => { for (let i = 0; i < 6 && await p.evaluate(() => _fsq.i < fsqSteps(_fitSummaryEntry).length - 1); i++) { await p.locator('.wsq-n button').tap(); await wait(120); } };
    const out1 = async (k, want) => { await last(); await p.locator('.wsq-n .ws-fin').tap(); await wait(400); const v = await p.evaluate(() => currentModule ? currentModule + ' ' + _fitView : _fitView); if (v !== want) fail(k + ' way out', v); };
    await open(); await hub();
    // the treadmill
    const tread = async (id) => { await hub(); await p.evaluate(() => trdOpen()); await wait(250); await p.evaluate((i) => trdPick(i), id); await wait(200); await p.locator('.trd .tmz-go').tap(); await wait(250); };
    const back = (s) => p.evaluate((s) => { _trp.from -= s * 1000; trdTick(); }, s);
    if (part === 0) {
    await tread('g1'); await mip('treadmill'); await wait(450); await shot('0go'); await wait(1900); if (await p.$('.fgo')) fail('treadmill', 'Mip stays');
    const T = await p.evaluate(() => trdSum(_trp.q));
    await back(600); await p.evaluate(() => fitLiveSave(1)); const d0 = await p.evaluate(() => _trp.did.d);
    await open(); n++; const s1 = await p.evaluate(() => _trp && [trdEl(), _trp.did.d, !!document.querySelector('.trp')]); if (!s1 || s1[0] < 600 || s1[1] < d0 || !s1[2]) fail('treadmill after the phone closed it', s1 || 'gone');
    await back(T); await end('treadmill', true); if (await logs() !== 1) fail('treadmill log', await logs());
    const km = () => p.innerText('.wse-n b'), k0 = await km(); if (await p.$('.wse-n .trd-rb')) fail('distance', 'plus and minus before a tap'); await p.locator('.wse-ed').tap(); await wait(120); await shot('treadmill-fix'); { const f = await p.evaluate(() => [document.querySelector('.ws-fin').getBoundingClientRect().bottom, document.documentElement.scrollWidth > innerWidth, [...document.querySelectorAll('.wse-w *')].some((e) => e.getBoundingClientRect().right > innerWidth || e.getBoundingClientRect().left < 0)]); if (f[0] > H || f[1] || f[2]) fail('distance open', f); } await p.locator('.wse-n .trd-rb').nth(1).tap(); await wait(120); if (k0 === await km()) fail('distance', k0); await p.locator('.wse-n .trd-rb').nth(0).tap(); await wait(120); if (k0 !== await km()) fail('distance back', await km());
    await out1('treadmill', 'home');
    // from the diary
    await p.evaluate(() => { const l = loadWorkoutLog(); l[0].date -= 2 * 864e5; saveWorkoutLog(l); enterModule('fitness'); fitOpenSummary(0); }); await wait(300); await shot('old'); if (await p.$('.wsq-n') || !await p.$('.wse-h.on')) fail('old', 0);
    }
    if (part === 1) {
    // the walk ended while the phone had it closed
    await tread('w1'); await wait(2000); await back(300); await p.evaluate(() => { fitLiveSave(1); const k = 'fit_live', o = JSON.parse(localStorage.getItem(k)); o.p.from -= 3000e3; _trp = null; /* or leaving the page writes the live one over it */ localStorage.setItem(k, JSON.stringify(o)); });
    await open(); await end('treadmill-closed', true); if (await logs() !== 1) fail('closed log', await logs()); await p.reload(); await wait(3000); await un(); if (await p.evaluate(() => !!_trp || !!document.querySelector('.wse')) || await logs() !== 1) fail('twice', await logs());
    // every workout, a plan's too, ends on the home screen (Asaf, 31 Dec)
    await hub(); await p.evaluate(() => { trdPickPlan('p1'); trdPickWeek(0, 0); trdGo(); }); await wait(2200); await back(9000); await end('treadmill-plan', true); await out1('plan', 'home');
    }
    if (part === 2) {
    // follow-along, stretching, Tabata
    await hub(); await p.evaluate(() => new Promise((r) => exLoad(r))); await p.evaluate(() => { gtOpen(_t('אימון על זמן'), ['סקוואט', 'שכיבות סמיכה', 'פלאנק'].map((n) => ({ name: (exByName(n) || exAll()[5]).n, sets: 3 }))); }); await wait(200); await p.evaluate(() => gtGo()); await wait(200); await mip('follow'); await wait(2000);
    await p.evaluate(() => { _wtFrom -= 200e3; fitLiveSave(1); }); await open(); n++; if (!await p.evaluate(() => _wtPlan && _wtPlan.kind === 'follow' && !!_wtIv && wtAt(Date.now() - _wtFrom).phase !== 'prep')) fail('follow after the phone closed it', 0);
    await p.evaluate(() => { _wtFrom -= 9000e3; }); await wait(1900); await end('follow', true); const f = await p.evaluate(() => loadWorkoutLog().slice(-1)[0]); if (f.duration > 12) fail('follow length', f.duration); await out1('follow', 'home');
    await p.evaluate(() => stStart(exAll().filter((e) => e.st && exHasDemo(e)).slice(0, 5).map((e) => e.id).join(','))); await wait(300); await mip('stretch'); await wait(2300); const l0 = await logs(); await p.evaluate(() => { _wtFrom -= 9000e3; }); await wait(400); await p.evaluate(() => wtDone()); await end('stretch', false); if (await logs() !== l0) fail('stretch is logged', 1); await out1('stretch', 'home');
    }
    if (part === 3) {
    await p.evaluate(() => { _wtFull = true; wtPlanStart('tabata', 20, 10, 8, 10, []); }); await wait(200); await mip('tabata'); await wait(2300); await p.evaluate(() => { _wtFrom -= 242e3; }); await wait(300); await p.evaluate(() => wtDone()); await wait(300); await p.locator('.cf-ov .cf-yes, .cf-ov button').first().tap(); await end('tabata', true); await out1('tabata', 'home');
    // workouts with sets: a routine opens on Mip, and one written down after the fact does not
    await p.evaluate(() => { const t = loadTemplates(); t.push({ name: 'A', exercises: [{ name: exAll()[5].n, sets: 2, reps: 10 }] }); saveTemplates(t); startWorkout(t.length - 1); }); await wait(150); await mip('routine'); await wait(2400); await p.evaluate(() => fitCancel());
    await p.evaluate(() => { _fitLate = true; startWorkout(0); _fitLate = false; }); if (await p.$('.fgo')) fail('late', 'Mip'); await p.evaluate(() => fitCancel());
    }
    if (part === 4) {
    // ended after a few seconds: a summary all the same (Asaf, 29 Dec)
    await tread('g1'); await wait(2000); await p.evaluate(() => { _trp.from = Date.now() - 12e3; trdTick(); }); await p.locator('#trp .gt-end').tap(); await end('treadmill-short', true); if (await logs() !== 1) fail('short log', await logs()); await out1('short', 'home');
    await hub(); await p.evaluate(() => new Promise((r) => exLoad(r))); await p.evaluate(() => { gtOpen(_t('אימון על זמן'), [{ name: exAll()[5].n, sets: 3 }]); gtGo(); }); await wait(2200); await p.evaluate(() => { _wtFrom = Date.now() - (_wtPlan.prep + 12) * 1000; gtStop(); }); await end('follow-short', true); await out1('follow-short', 'home');
    await p.evaluate(() => { _wtFull = true; wtPlanStart('tabata', 20, 10, 8, 10, []); }); await wait(2200); await p.evaluate(() => { _wtFrom = Date.now() - 50e3; wtDone(); }); await end('tabata-short', false); await out1('tabata-short', 'home');
    // and one ended before its first second only closes
    await tread('g1'); await p.evaluate(() => trdFinish()); await wait(200); if (await p.$('.wse') || await logs() !== 2) fail('nothing done', await logs());
    }
    await c.close(); };
  // five parts that don't depend on each other, four pages at a time
  const jobs = L.flatMap((l) => [0, 1, 2, 3, 4].map((k) => [l, k])); let at = 0;
  await Promise.all([...Array(4)].map(async () => { while (at < jobs.length) { const [l, k] = jobs[at++]; await one(l, k).catch((e) => { bad++; console.log(l, 'WALK', k, e.message.slice(0, 300)); }); } }));
  console.log(n + ' checks, ' + bad + ' bad'); await b.close(); process.exit(bad ? 1 : 0);
})();
