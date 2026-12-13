// The six holds of 3guGRzS1oLA (14 Dec): the frozen FLUX prompts, with ONE sentence per frame changed - where the hands are.
// flux-prompt-noeq.txt puts both palms on the floor and flux-prompt-stretch.txt puts them on the front knee (x377); here the
// hands are overhead (42), reaching forward (62) or holding a foot (102), so each frame says where its own hands are, and the
// stretch prompt takes the no-equipment wording. Writes prompts.json. Usage: node prompts.mjs
import fs from 'fs';
const teal = h => `Inside the mask: the same person, in exactly the same pose, rendered as a translucent glowing teal figure in the material of Image 2. Male athletic build, broad shoulders, flat chest, mid-thigh shorts, as in Image 2: transparent teal mid-thigh athletic shorts with one straight waistband, smooth stylized chest like the approved figure, no nipples, the smooth head of Image 2 without hair or face details, teal sneakers, bare wrists with no watch or wristband. This exercise uses no equipment: ${h}, with no dumbbell, weight or object anywhere. No bright glow spots on the body. The same stance, the same torso angle, the same height. Outside the mask nothing changes.`;
const amber = h => `Inside the mask: the same person, in exactly the same pose, rendered as a translucent glowing amber figure in the material of Image 2. Male athletic build, broad shoulders, flat chest, mid-thigh shorts, as in Image 2: transparent amber mid-thigh athletic shorts with one straight waistband, smooth stylized chest like the approved figure, no nipples, the smooth head of Image 2 without hair or face details, amber sneakers, bare wrists with no watch or wristband. This exercise uses no equipment: ${h}, with no dumbbell, weight or object anywhere. The same stance, the same torso angle, the same height. Outside the mask nothing changes.`;
const P = {
  12: ['teal', 'both palms rest flat and empty on the bare floor under the shoulders exactly where they are in Image 1'],
  42: ['amber', 'both arms reach forward and up beside the ears with the hands open and empty, exactly where they are in Image 1'],
  62: ['amber', 'both arms reach straight forward at shoulder height beside the legs with the hands open and empty, exactly where they are in Image 1'],
  75: ['teal', 'both palms rest flat and empty on the bare floor in front of the chest exactly where they are in Image 1'],
  102: ['teal', 'both hands hold the foot of the straight front leg exactly where they are in Image 1'],
  105: ['teal', 'both palms rest flat and empty on the bare floor beside the hips exactly where they are in Image 1'],
};
const out = {};
for (const [n, [c, h]] of Object.entries(P)) out[n] = { colour: c, prompt: (c === 'teal' ? teal : amber)(h) };
fs.writeFileSync(new URL('./prompts.json', import.meta.url), JSON.stringify(out, null, 1));
console.log(JSON.stringify(out));
