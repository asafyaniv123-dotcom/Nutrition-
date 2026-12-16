// node tools/patches/list-skip-failed.mjs [--reverse] - 16 Dec, the first list run: YouTube refused one link ("Sign in to confirm
//   you're not a bot", scs5XcsZuc8) and the whole list stopped. Now a link is tried twice (the second after 20 s); one that still
//   fails is recorded in dl.failed, shown on the gate page with the reason, and the rest go on. SRC/SCAN find a move by its n
//   (its place in the list), not by array position, since a failed link leaves a gap.
import fs from 'node:fs';
const rev = process.argv.includes('--reverse'), f = 'tools/sheets/workout.mjs';
const reps = [
  [`const SRC = (n) => (LIST ? dl.items[n - 1] : dl), SCAN = (n) => (LIST ? scan.items[n - 1] : scan);`,
   `const SRC = (n) => (LIST ? dl.items.find((d) => d.n === n) : dl), SCAN = (n) => (LIST ? scan.items.find((d) => d.n === n) : scan);`],
  [`    const items = await pool(LINKS, async (L, i) => { const M = path.join(T, 'yt-' + L.id); fs.mkdirSync(M, { recursive: true });`,
   `    const failed = [], get = (args) => { try { execFileSync(PY, args, { stdio: ['ignore', 'inherit', 'pipe'] }); return null; } catch (e) { return String(e.stderr || e.message).split('\\n').find((l) => /ERROR/.test(l)) || 'failed'; } };
    const all = await pool(LINKS, async (L, i) => { const M = path.join(T, 'yt-' + L.id); fs.mkdirSync(M, { recursive: true });`],
  [`      if (!fnd('uhd')) execFileSync(PY, ['-I', ...YT, '-f', 'bestvideo', '--write-info-json', '-o', path.join(M, 'uhd.%(ext)s'), 'https://youtu.be/' + L.id], { stdio: 'inherit' });
      if (!fnd('light')) execFileSync(PY, ['-I', ...YT, '-f', 'bv*[height<=720][ext=mp4]/bv*[height<=720]', '-o', path.join(M, 'light.%(ext)s'), 'https://youtu.be/' + L.id], { stdio: 'inherit' });`,
   `      for (const [stem, fmt, extra] of [['uhd', 'bestvideo', ['--write-info-json']], ['light', 'bv*[height<=720][ext=mp4]/bv*[height<=720]', []]]) {
        if (fnd(stem)) continue; const args = ['-I', ...YT, '-f', fmt, ...extra, '-o', path.join(M, stem + '.%(ext)s'), 'https://youtu.be/' + L.id];
        let err = get(args); if (err) { await new Promise((r) => setTimeout(r, 20000)); err = get(args); }
        if (err) { log(\`  \${i + 1}. \${L.id} NOT downloaded: \${err.slice(0, 120)}\`); failed.push({ n: i + 1, id: L.id, url: 'https://youtu.be/' + L.id, why: err.slice(0, 300) }); return null; } }`],
  [`    }, 2);
    const long = items.filter((d) => d.duration > 30);`,
   `    }, 2), items = all.filter(Boolean);
    const long = items.filter((d) => d.duration > 30);`],
  [`description: '', items, checked: new Date().toISOString().slice(0, 10) };`, `description: '', items, failed, checked: new Date().toISOString().slice(0, 10) };`],
  [`\${LIST ? \`<p><b>רשימה:</b> \${structure.moves.length} סרטונים, תרגיל אחד בכל אחד.`,
   `\${LIST ? \`\${(dl.failed || []).length ? \`<div class="ex"><b>\${dl.failed.length} קישורים לא ירדו:</b><ul>\${dl.failed.map((x) => \`<li>\${x.n}. <a href="\${esc(x.url)}">\${esc(x.id)}</a> - <span dir="ltr">\${esc(x.why)}</span></li>\`).join('')}</ul></div>\` : ''}<p><b>רשימה:</b> \${structure.moves.length} סרטונים, תרגיל אחד בכל אחד.`],
];
let s = fs.readFileSync(f, 'utf8'); const crlf = s.includes('\r\n'); if (crlf) s = s.replace(/\r\n/g, '\n');
for (const [a, b] of rev ? [...reps].reverse() : reps) { const [x, y] = rev ? [b, a] : [a, b]; const k = s.split(x).length - 1;
  if (k !== 1) throw new Error('anchor found ' + k + ' times: ' + x.slice(0, 80)); s = s.replace(x, () => y); }
fs.writeFileSync(f, crlf ? s.replace(/\n/g, '\r\n') : s); console.log((rev ? 'reversed ' : 'patched ') + f);
