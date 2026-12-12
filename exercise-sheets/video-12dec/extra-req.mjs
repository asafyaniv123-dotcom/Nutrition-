// node exercise-sheets/video-12dec/extra-req.mjs <dir>... - the generate_image_batch requests for extra.mjs frames, from extra-media.json
//   (refs) and extra-jobs.json (each frame's base = the job that drew the previous frame). x364/b = its new frame 1. Writes $TEMP/b3/req.json.
import fs from 'node:fs';
import { F } from './extra.mjs';
const H = 'exercise-sheets/video-12dec/';
const m = JSON.parse(fs.readFileSync(H + 'extra-media.json', 'utf8')), j = JSON.parse(fs.readFileSync(H + 'extra-jobs.json', 'utf8'));
const AMBER = '6a142118-cf4f-49b5-a0c0-7e45722aff8b', TEAL = 'd5a5da53-6b92-4af0-94c3-5ce4ed4f8447';
const out = process.argv.slice(2).map((dir, i) => {
  let medias, pf;
  if (dir === 'x364/b') { medias = [AMBER, m['x364/b/ref-1']]; pf = 'prompt-frame1.txt'; }
  else if (dir === 'x377/peak') { medias = [j['x377.v2'], m['x377/ref-end'], TEAL]; pf = 'prompt-frame2.txt'; }
  else { const f = F.find((x) => x.dir === dir); if (!j[f.job]) throw new Error(dir + ': base job ' + f.job + ' not drawn yet'); medias = [j[f.job], m[f.ref], AMBER]; pf = 'prompt-frame2.txt'; }
  if (medias.some((v) => !v)) throw new Error(dir + ': missing media');
  return { index: i, params: { model: 'gpt_image_2_6', quality: 'medium', resolution: '2k', aspect_ratio: '1:1', use_unlim: false,
    medias: medias.map((value) => ({ value, role: 'image_references' })), prompt: fs.readFileSync(`exercise-sheets/${dir}/${pf}`, 'utf8') } };
});
fs.writeFileSync(process.env.TEMP + '/b3/req.json', JSON.stringify(out));
console.log(out.map((o) => o.params.medias.map((x) => x.value.slice(0, 8)).join(',')).join(' | '));
