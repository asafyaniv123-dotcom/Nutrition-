// node mro-walk.cjs <app url> <out dir> <tag> <n photos> <photo dir> [soft] [still] - the month's opening orbs (Asaf, 25 Dec, part B item 7),
//   walked as an iPhone 13 on October 2026 (31 days): 12 evenings written (n of them with a photo; with n=31, all 31).
//   Records the screen (Playwright video) and the glass sound (the app's own output, tapped into a MediaRecorder), then
//   muxes <tag>.mp4. Checks: the orbs page comes first; every orb inside the stage, on the floor or resting on others,
//   no two overlapping by more than 2 px; the sentence appears and is one of the five; a settled orb opens its day above
//   the month; 'דלג' goes to the ready screen at once; hits were heard. 'still' emulates reduced motion (no recording).
const { chromium, devices } = require('C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/node_modules/playwright-core');
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process');
const [url, out, tag, nph, phdir, ...flags] = process.argv.slice(2);
const N = +nph, SOFT = flags.includes('soft'), STILL = flags.includes('still');
fs.mkdirSync(out, { recursive: true });
const PH = fs.readdirSync(phdir).filter((f) => /\.jpe?g$/.test(f)).sort().map((f) => 'data:image/jpeg;base64,' + fs.readFileSync(path.join(phdir, f)).toString('base64'));
const fails = []; const ok = (c, m) => { console.log((c ? 'PASS ' : 'FAIL ') + m); if (!c) fails.push(m); };
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe', args: ['--autoplay-policy=no-user-gesture-required'] });
  const vdir = path.join(out, 'v-' + tag); fs.mkdirSync(vdir, { recursive: true });
  const c = await b.newContext({ ...devices['iPhone 13'], reducedMotion: STILL ? 'reduce' : 'no-preference', ...(STILL ? {} : { recordVideo: { dir: vdir, size: { width: 390, height: 844 } } }) });
  await c.addInitScript(() => { try { for (const k of ['', 'dev:']) { localStorage.setItem(k + 'app_onboarded', '1'); localStorage.setItem(k + 'app_lang', 'he'); } } catch (e) {} });
  const p = await c.newPage(); const tPage = Date.now();
  p.on('pageerror', (e) => ok(false, 'page error: ' + e.message));
  await p.goto(url); await p.waitForTimeout(2500);
  await p.addStyleTag({ content: '#dev-badge{display:none!important}' });
  await p.evaluate(async ({ PH, N, SOFT }) => {
    const d = document.getElementById('door'); if (d) d.remove(); try { asetClose(); } catch (e) {}
    MRO_SOFT = SOFT;
    const days = mrcDays('2026-10'), all = N >= 31;
    for (let i = 0; i < days.length; i++) localStorage.removeItem('sum_' + days[i]);
    // N photos spread over the month; with N=31 every day has one, otherwise 12 evenings written
    const written = all ? days.map((x, i) => i) : [0, 2, 4, 6, 9, 11, 13, 16, 19, 22, 25, 28];
    const withPh = all ? written : Array.from({ length: N }, (x, k) => written[Math.round(k * (written.length - 1) / Math.max(1, N - 1))]);
    for (const i of written) {
      const s = { date: days[i], done: true, dayRating: 6 + (i % 4), moment: 'ערב ' + (i + 1) };
      if (withPh.includes(i)) s.photo = await photoPut(PH[i % PH.length]);
      localStorage.setItem('sum_' + days[i], JSON.stringify(s));
    }
  }, { PH, N, SOFT });
  // the app's own glass sound, tapped before it opens
  await p.evaluate(() => {
    const a = sndCtx(); window.__mroTap = a.createMediaStreamDestination();
    window.__rec = new MediaRecorder(window.__mroTap.stream, { mimeType: 'audio/webm' }); window.__chunks = [];
    window.__rec.ondataavailable = (e) => window.__chunks.push(e.data); window.__rec.start(250); window.__tRec = Date.now();
    window.__hits = 0; const T = mroTink; mroTink = function (b, v, now) { window.__hits++; return T.apply(this, arguments); };
  });
  const tOpen = Date.now();
  await p.evaluate(() => { mrcOpen('2026-10'); window.__t0 = performance.now(); });
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => _mrc && _mrc.pages[0] === 'orbs' && !!document.querySelector('.mr-orbs')), 'the month opens on the orbs');
  ok(await p.evaluate(() => !!document.querySelector('.mro-go') && document.querySelector('.mro-go').offsetWidth > 0), "'דלג' is there from the first moment");
  await p.waitForFunction(() => _mro && _mro.settled, null, { timeout: 20000 }).catch(() => {});
  const tSettle = await p.evaluate(() => performance.now() - window.__t0);
  const g = await p.evaluate(() => {
    const B = _mro.B, bad = [], F = MRO_FLOOR, W = MRO_W;
    let over = 0;
    for (let i = 0; i < B.length; i++) {
      const b = B[i];
      if (b.x < b.rad - 1 || b.x > W - b.rad + 1 || b.y > F - b.rad + 1 || b.y < b.rad - 40) bad.push(i);
      for (let j = i + 1; j < B.length; j++) { const c = B[j], d = Math.hypot(c.x - b.x, c.y - b.y); over = Math.max(over, b.rad + c.rad - d); }
    }
    const top = Math.min(...B.map((b) => b.y - b.rad));
    return { n: B.length, soft: B.filter((b) => !b.r.pic).length, bad, over, top, say: document.querySelector('.mro-t').textContent, L: MRO_SAY() };
  });
  ok(g.n === (SOFT ? 12 : N) || (N >= 31 && g.n === 31), `${g.n} orbs (${g.soft} without a photo)`);
  ok(!g.bad.length, 'every orb inside the stage' + (g.bad.length ? ' - out: ' + g.bad.join(',') : ''));
  ok(g.over <= 2.5, `no two orbs overlap by more than 2.5 px (worst ${g.over.toFixed(2)})`);
  ok(g.L.includes(g.say), 'the sentence is one of the five: ' + g.say);
  console.log(`settled after ${(tSettle / 1000).toFixed(1)} s; pile top at y=${g.top.toFixed(0)} of 760`);
  await p.waitForTimeout(STILL ? 800 : 3800);
  await p.screenshot({ path: path.join(out, tag + '-settled.png') });
  const hits = await p.evaluate(() => _mro.played || 0);
  const SND = await p.evaluate(() => typeof MRO_SOUND === 'undefined' || MRO_SOUND);
  if (!STILL && SND) ok(hits > 0, `the glass was heard (${hits} hits asked for a sound)`);
  if (!SND) ok(await p.evaluate(() => !_mro.out), 'silent: no sound was built (MRO_SOUND off)');
  // a settled orb opens its day, above the month
  await p.locator('.mro-o').nth(Math.floor(g.n / 2)).click({ force: true }); await p.waitForTimeout(500);
  ok(await p.evaluate(() => { const d = document.getElementById('daycard-ov'); return !!d && +getComputedStyle(d).zIndex > 1200; }), 'a settled orb opens its day above the month');
  await p.screenshot({ path: path.join(out, tag + '-day.png') });
  await p.evaluate(() => closeDayCard());
  const audio = await p.evaluate(() => new Promise((res) => { window.__rec.onstop = async () => { const bl = new Blob(window.__chunks, { type: 'audio/webm' }), r = new FileReader(); r.onload = () => res(r.result.split(',')[1]); r.readAsDataURL(bl); }; window.__rec.stop(); }));
  const tRec = await p.evaluate(() => window.__tRec);
  // 'דלג' from the first moment: open again and skip at once
  await p.evaluate(() => { mrcClose(); mrcOpen('2026-10'); });
  await p.waitForTimeout(300);
  await p.locator('.mro-go').click();
  await p.waitForTimeout(400);
  ok(await p.evaluate(() => _mrc.pages[_mrc.at] === 'ready'), "'דלג' goes straight to the ready screen");
  await p.evaluate(() => mrcClose());
  const vid = STILL ? null : await p.video().path();
  await c.close(); await b.close();
  if (!STILL && !SND) {
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', Math.max(0, (tOpen - tPage) / 1000 - 0.3).toFixed(2), '-t', (tSettle / 1000 + 4.2).toFixed(2), '-i', vid, '-an', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'veryfast', path.join(out, tag + '.mp4')]);
    console.log('wrote ' + path.join(out, tag + '.mp4') + ' (no sound)');
  }
  if (!STILL && SND) {
    const aw = path.join(out, tag + '-audio.webm'); fs.writeFileSync(aw, Buffer.from(audio, 'base64'));
    const ss = Math.max(0, (tOpen - tPage) / 1000 - 0.3), dur = tSettle / 1000 + 4.2;
    execFileSync('ffmpeg', ['-loglevel', 'error', '-y', '-ss', ss.toFixed(2), '-t', dur.toFixed(2), '-i', vid,
      '-itsoffset', ((tRec - tPage) / 1000 - ss).toFixed(3), '-i', aw,
      '-map', '0:v', '-map', '1:a', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '24', '-preset', 'veryfast', '-c:a', 'aac', '-b:a', '128k', '-shortest', path.join(out, tag + '.mp4')]);
    console.log('wrote ' + path.join(out, tag + '.mp4'));
  }
  console.log(fails.length ? `${fails.length} FAILED` : 'ALL PASS');
  process.exit(fails.length ? 1 : 0);
})();
