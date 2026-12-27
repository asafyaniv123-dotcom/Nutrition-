// mro-mute.mjs [--reverse] - the opening orbs fall in silence for now (Asaf, 27 Dec: "בלי צליל כרגע, ואני אמצא לו כבר צליל אחר").
// The chime stays in the file behind MRO_SOUND, so a new sound is one flag and one function away; the haptic knock stays.
import fs from 'fs';
const F='dev/index.html',rev=process.argv.includes('--reverse');
const P=[
 ['var MRO_SOFT=false;','var MRO_SOUND=false;     // the falling orbs are silent until Asaf picks their sound (27 Dec)\nvar MRO_SOFT=false;'],
 ['function mroPrime(){\n  var a=sndCtx();','function mroPrime(){\n  if(!MRO_SOUND)return;\n  var a=sndCtx();'],
 ['  var a=sndCtx();if(!a)return;\n  try{\n    var out=mroOut(a)','  var a=MRO_SOUND&&sndCtx();\n  if(a)try{\n    var out=mroOut(a)'],
];
let s=fs.readFileSync(F,'utf8');
for(const [o,n] of P){const [from,to]=rev?[n,o]:[o,n];const c=s.split(from).length-1;if(c!==1)throw new Error('anchor x'+c+': '+from.slice(0,50));s=s.replace(from,()=>to);}
fs.writeFileSync(F,s);console.log(rev?'reversed':'applied');
