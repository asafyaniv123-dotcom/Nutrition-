// node prompt.mjs <id> - the exact prompt for move <id> of M0nREQKiAdo (KayKay, band, 15 Dec): the skill's base sentences with the
//   posture sentence from posture.json (body state first, every bend with its direction), then the equipment: the band sentence -
//   colour, where it is anchored, how it is held, taut and in one piece (Asaf, 15 Dec) - or the bare-floor sentence; then the one
//   single figure and 'plain sneakers' (she trains in white sneakers).
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const S = JSON.parse(fs.readFileSync(path.join(D,'posture.json'),'utf8'));
export const prompt = (id) => { const s = S[id]; if (!s) throw 'no posture for '+id;
  return 'The person in the video becomes the figure from the reference image: the same glowing amber translucent body, the same material, colour and shorts, the same smooth head. A smooth featureless head like a mannequin, a smooth rounded chin flowing into the neck. The whole room becomes the dark background of the reference image: the same dark floor with its warm reflection. One single figure alone in an empty dark space; the whole background is the plain dark floor of the reference image. The motion and the camera stay exactly as in the video. The figure keeps the same facing direction and camera angle as in the video. '
    + s.text + ' The movement is one complete repetition that ends in exactly the same pose and position it starts in, so the video plays as a seamless loop. '
    + (s.band ? s.gear : 'The figure works on the bare dark floor, using only its own body.') + ' The figure wears plain sneakers on both feet.'; };
if (process.argv[1] && process.argv[1].endsWith('prompt.mjs')) console.log(prompt(process.argv[2]));
