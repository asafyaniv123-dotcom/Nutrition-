// node prompt.mjs <n> - the exact prompt for move n of AnYl6Nk9GOA (Pamela Reif, 14 Dec): the skill's base sentences (figure, head,
//   room, motion, facing, loop) with the posture sentence from posture.json, the no-equipment sentence and her feet: she trains in
//   sneakers, so "plain sneakers" (Asaf, 14 Dec), not the barefoot sentence of the BOSU and pilates rounds. The "one single figure"
//   sentence is Asaf's (14 Dec): she works in front of a mirror, and the reflection must not come back as a second figure.
import fs from 'fs'; import path from 'path';
const D = path.dirname(new URL(import.meta.url).pathname.replace(/^\/(\w:)/,'$1'));
const S = JSON.parse(fs.readFileSync(path.join(D,'posture.json'),'utf8'));
const n = process.argv[2], s = S[n]; if (!s) throw 'no posture for '+n;
export const BASE = 'The person in the video becomes the figure from the reference image: the same glowing amber translucent body, the same material, colour and shorts, the same smooth head. A smooth featureless head like a mannequin, a smooth rounded chin flowing into the neck. The whole room becomes the dark background of the reference image: the same dark floor with its warm reflection. One single figure alone in an empty dark space; the whole background is the plain dark floor of the reference image. The motion and the camera stay exactly as in the video. The figure keeps the same facing direction and camera angle as in the video. {POSTURE} The movement is one complete repetition that ends in exactly the same pose and position it starts in, so the video plays as a seamless loop. The figure works on the bare dark floor, using only its own body. The figure wears plain sneakers on both feet.';
console.log(BASE.replace('{POSTURE}', s.text));
