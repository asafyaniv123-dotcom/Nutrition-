// usage: node exercise-sheets/workouts/L-s1-tools/rebuild-clips.mjs <run>:<n> ... [--dl] [--json=<report.json>]   (from the repo root; free, local)
//   $TEMP was emptied on 26 Dec: every trainer video and every sent.mp4 / small.mp4 is gone, while 08-clips.json still names them. This puts
//   them back at the SAME paths from the SAME recorded range (start, span, sent, covers), through the same ve-crop.py, then runs the same
//   checks as the clips stage again (workout-verify, text-scan, ve-count). It never writes 08-clips.json. --dl = only download.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process';
const T = process.env.TEMP, PY = path.join(T, 'rbg/Scripts/python.exe'), S = path.join(process.cwd(), 'tools/sheets'), FF = path.join(T, 'fftool/node_modules/ffmpeg-static/ffmpeg.exe');
const av = process.argv.slice(2), toks = av.filter((a) => !a.startsWith('--')), DL = av.includes('--dl'), JF = (av.find((a) => a.startsWith('--json=')) || '').slice(7);
const ff = (a) => execFileSync(FF, ['-v', 'error', '-y', ...a]), last = (s) => JSON.parse(String(s).trim().split('\n').pop()), py = (a) => execFileSync(PY, ['-I', ...a], { maxBuffer: 1 << 28, stdio: ['ignore', 'pipe', 'ignore'] });
const rep = JF && fs.existsSync(JF) ? JSON.parse(fs.readFileSync(JF, 'utf8')) : {};
for (const tok of toks) { try {
  const [run, n_] = tok.split(':'), n = +n_, O = path.join('exercise-sheets/workouts', run, 'w'), J = (f) => JSON.parse(fs.readFileSync(path.join(O, f), 'utf8'));
  const d = J('01-download.json').items.find((x) => x.n === n), c = J('08-clips.json').items.find((x) => x.n === n), notes = J('notes.json'), ov = J('07-overlay.json').items.find((x) => x.n === n) || { blank: [] };
  const M = path.join(T, 'yt-' + d.id); fs.mkdirSync(M, { recursive: true });
  let uhd = fs.readdirSync(M).find((f) => /^uhd\.(mp4|webm|mkv)$/.test(f));
  if (!uhd) { execFileSync(PY, ['-I', '-m', 'yt_dlp', '--no-playlist', '--no-progress', '-q', '-f', 'bestvideo', '-o', path.join(M, 'uhd.%(ext)s'), 'https://youtu.be/' + d.id], { stdio: ['ignore', 'inherit', 'inherit'] }); uhd = fs.readdirSync(M).find((f) => /^uhd\.(mp4|webm|mkv)$/.test(f)); }
  const src = path.join(M, uhd), info = (() => { try { execFileSync(FF, ['-i', src], { stdio: 'pipe' }); } catch (e) { return String(e.stderr); } })(), [UW, UH] = /(\d{3,4})x(\d{3,4})/.exec(info).slice(1).map(Number);
  if (UW !== d.uhd_size[0] || UH !== d.uhd_size[1]) console.log(`  ${tok}: source is ${UW}x${UH}, was ${d.uhd_size.join('x')}`);
  if (DL) { console.log('downloaded', tok, d.channel, UW + 'x' + UH); continue; }
  fs.mkdirSync(c.dir, { recursive: true }); const clip = path.join(c.dir, 'clip.mp4'), cov = (notes.cover || {})[n];
  const vf = [...ov.blank, ...(Array.isArray(cov) ? cov : [])].map(([x0, y0, x1, y1]) => { const X = Math.max(1, Math.floor(x0 * UW)), Y = Math.max(1, Math.floor(y0 * UH)); return `delogo=x=${X}:y=${Y}:w=${Math.min(UW - X - 2, Math.ceil((x1 - x0) * UW))}:h=${Math.min(UH - Y - 2, Math.ceil((y1 - y0) * UH))}`; })
    .concat(((notes.fill || {})[n] || []).map(([x0, y0, x1, y1, col]) => `drawbox=x=${Math.floor(x0 * UW)}:y=${Math.floor(y0 * UH)}:w=${Math.ceil((x1 - x0) * UW)}:h=${Math.ceil((y1 - y0) * UH)}:color=${col || '0x808080'}:t=fill`));
  ff(['-ss', c.start.toFixed(3), '-t', String(c.span), '-i', src, '-an', '-vf', [...vf, `setpts=${(c.sent / c.span).toFixed(5)}*PTS`, 'tpad=stop_mode=clone:stop_duration=0.3'].join(','), '-r', '25', '-t', String(c.sent), '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '16', clip]);
  const crop = last(py([path.join(S, 've-crop.py'), clip, c.sentF, '--headroom=0.15', ...(c.crop.kb_frames ? ['--kb'] : [])]));
  const ver = last(py([path.join(S, 'workout-verify.py'), c.sentF])), scan = last(py([path.join(S, 'text-scan.py'), c.sentF, '--json=' + path.join(c.dir, 'scan.json'), '--zoom=' + path.join(c.dir, 'scan.jpg')]));
  py([path.join(S, 've-count.py'), c.sentF, path.join(c.dir, 'count.jpg'), '--json=' + path.join(c.dir, 'count.json')]); const fig = JSON.parse(fs.readFileSync(path.join(c.dir, 'count.json'), 'utf8'));
  ff(['-i', c.sentF, '-vf', 'scale=540:-2', '-c:v', 'libx264', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', c.small]);
  ff(['-i', c.sentF, '-vf', 'fps=3,scale=426:-2,tile=4x3', '-frames:v', '1', path.join(c.dir, 'sheet.jpg')]);
  rep[tok] = { label: d.title, channel: d.channel, link: 'https://youtu.be/' + d.id, crop: crop.crop, crop_was: c.crop.crop, crop_ok: crop.check && crop.check.pass, text: ver.text, verify_ok: ver.pass, scan_hits: scan.hits, scan: (scan.boxes || []).map((b) => b.text), people: fig.multi_pose.length, bytes: fs.statSync(c.small).size };
  console.log('rebuilt', tok, JSON.stringify(rep[tok])); if (JF) fs.writeFileSync(JF, JSON.stringify(rep, null, 1));
} catch (e) { console.log('FAILED', tok, String(e.stderr || e.message).slice(0, 400)); } }
