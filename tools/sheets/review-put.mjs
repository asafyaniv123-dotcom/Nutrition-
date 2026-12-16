// node tools/sheets/review-put.mjs <file.html> <video> - put one self-contained review page on the review server (16 Dec: every
//   page sent to Asaf goes there, so his clicks are saved and review-save.mjs can keep them in the repo). PUT /review/p/<video>/<file>
//   with REVIEW_BASE and REVIEW_KEY from the environment; prints the link WITHOUT the key (he has the cookie from his first link).
import fs from 'node:fs'; import path from 'node:path';
const [file, video] = process.argv.slice(2), B = process.env.REVIEW_BASE, K = process.env.REVIEW_KEY;
if (!file || !video || !B || !K) { console.error('usage: REVIEW_BASE=.. REVIEW_KEY=.. review-put.mjs <file.html> <video>'); process.exit(2); }
const name = path.basename(file), body = fs.readFileSync(file);
const r = await fetch(`${B}/review/p/${video}/${name}`, { method: 'PUT', headers: { Authorization: 'Bearer ' + K }, body });
if (!r.ok) { console.error('PUT ' + r.status + ' ' + await r.text()); process.exit(1); }
const g = await fetch(`${B}/review/p/${video}/${name}`, { headers: { Authorization: 'Bearer ' + K } });
const back = Buffer.from(await g.arrayBuffer());
if (!back.equals(body)) { console.error('read back differs: ' + back.length + ' vs ' + body.length); process.exit(1); }
console.log(`${B}/review/p/${video}/${name}`);
