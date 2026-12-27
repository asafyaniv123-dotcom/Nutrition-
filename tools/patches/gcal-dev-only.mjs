// gcal-dev-only.mjs [--reverse] - the Google Calendar connection shows in dev only (Asaf, 27 Dec: "להסתיר בינתיים").
// The Google Cloud setup is not done, so in the stable app the button, the sheet and the sync stay hidden. Nothing stored is
// deleted: whoever connected gets it back with the flag. When the setup is ready: GCAL_ON=true, and a line in the privacy page.
import fs from 'fs';
const F='dev/index.html',rev=process.argv.includes('--reverse');
const P=[
 ["var GCAL_SCOPE='https://www.googleapis.com/auth/calendar.events',","var GCAL_ON=!!window.__DEV__;     // dev only until the Google Cloud setup is done (Asaf, 27 Dec)\nvar GCAL_SCOPE='https://www.googleapis.com/auth/calendar.events',"],
 ["function gcalConn(){return gcalGet('gcal_conn',null);}","function gcalConn(){return GCAL_ON?gcalGet('gcal_conn',null):null;}"],
 ["function gcalCanGoogle(){try{return !!bkaCfg()","function gcalCanGoogle(){try{return GCAL_ON&&!!bkaCfg()"],
 ["function gcalBtnHTML(){\n","function gcalBtnHTML(){\n  if(!GCAL_ON)return '';\n"],
 ["function gcalOnDay(){\n","function gcalOnDay(){\n  if(!GCAL_ON)return;\n"],
];
let s=fs.readFileSync(F,'utf8');
for(const [o,n] of P){const [from,to]=rev?[n,o]:[o,n];const c=s.split(from).length-1;if(c!==1)throw new Error('anchor x'+c+': '+from.slice(0,50));s=s.replace(from,()=>to);}
fs.writeFileSync(F,s);console.log(rev?'reversed':'applied');
