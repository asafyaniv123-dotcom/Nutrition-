/* machine-note: the one note of an exercise, on a machine, is about the machine and can carry a picture of it (Asaf, 31 Dec:
 * worn numbers, "hole 4 from the top"). Both stand beside the movement on the set screen; the picture is kept on the phone.
 * NOT in dev until Asaf approves the pictures. Before that: answer the four new strings in data/lang.
 * Run: node tools/patches/machine-note.mjs [file] [--reverse]   (after ex-names.mjs)
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [`.fw2-pane .fx-note{height:92px}
`,
   ".fw2-pane .fx-note{height:92px}\n/* on a machine: the words with the picture of it, a tap on the picture opens it whole */\n.fw2-mc{display:flex;align-items:center;gap:10px;width:100%;min-width:0}\n.fw2-mc .fw2-note{flex:1;min-width:0;width:auto;margin:0;padding:4px 0;font-size:16px;font-weight:800;line-height:1.25}\n.fw2-mc .fw2-note span{display:-webkit-box;text-wrap:balance;-webkit-line-clamp:3;-webkit-box-orient:vertical;overflow:hidden}\n.fw2-mp{flex:none;width:52px;height:52px;padding:0;border:none;border-radius:13px;overflow:hidden;background:var(--nu-ground);box-shadow:-2px -2px 5px var(--nu-lit),3px 3px 7px var(--nu-shade-soft);cursor:pointer}\n.fw2-mp img{width:100%;height:100%;object-fit:cover;display:block}\n.fw2-mn{display:flex;gap:10px;align-items:stretch}\n.fw2-mn .fx-note{flex:1;min-width:0;width:auto;height:112px;font-size:17px}\n.fw2-mw{position:relative;flex:none;width:112px;height:112px;border-radius:14px;overflow:hidden;background:var(--nu-ground);box-shadow:inset 2px 3px 6px var(--nu-shade-soft),inset -2px -2px 5px var(--nu-lit)}\n.fw2-mw label{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;height:100%;font-size:14px;font-weight:700;color:var(--ink);cursor:pointer;text-align:center}\n.fw2-mw i{width:58px;height:46px;background:center/contain no-repeat}\n.fw2-mw img{width:100%;height:100%;object-fit:cover;display:block}\n.fw2-mw button{position:absolute;top:0;inset-inline-end:0;width:44px;height:44px;border:none;background:none;padding:0;cursor:pointer}\n.fw2-mw button::before{content:'\\D7';display:grid;place-items:center;width:28px;height:28px;margin:auto;border-radius:50%;background:var(--card);color:var(--ink);font-size:18px;line-height:1}\n"],
  [`  try{localStorage.setItem(EXNOTE_KEY,JSON.stringify(o));}catch(e){}
}
`,
   `  try{localStorage.setItem(EXNOTE_KEY,JSON.stringify(o));}catch(e){}
}
/* ── THE MACHINE ITSELF ──
   The numbers on a pin machine wear off, so what is written there is "hole 4 from the top", and a picture
   says the rest. It is the same one note, not a second: on a machine it is about the machine, and a picture
   can stand beside it. The picture is in the photo store; here only its key, by the exercise's name. */
var EXPIC_KEY='fit_expics',EX_MACH=['מכונה','פולי','סמית׳','מכשיר אירובי'];   // i18n-exempt: the library's own values
function exIsMachine(name){
  var e=exByName(name),q=(e&&e.q)||[];
  return q.some(function(t){return EX_MACH.indexOf(t)>=0;});
}
function exPics(){try{return JSON.parse(localStorage.getItem(EXPIC_KEY))||{};}catch(e){return {};}}
function exPicGet(name){var v=exPics()[name];return typeof v==='string'?v:'';}
function exPicSet(name,key){
  var o=exPics(),was=o[name];
  if(key)o[name]=key;else delete o[name];
  try{localStorage.setItem(EXPIC_KEY,JSON.stringify(o));}catch(e){return;}
  if(was&&was!==key)photoDel(was);
}
function fw2PicAdd(input){
  var ex=_fitWorkout&&_fitWorkout.exercises[_fitWorkout.currentEx];if(!ex)return;
  fitPhotoCapture(input,function(key){exPicSet(ex.name,key);renderFitness();});
}
function fw2PicDrop(){
  var ex=_fitWorkout&&_fitWorkout.exercises[_fitWorkout.currentEx];if(!ex)return;
  exPicSet(ex.name,'');renderFitness();
}
`],
  [`  h+='</div><div class="fw2-row">'+_pill+'<button class="fw2-more" onclick="fw2Menu()" aria-label="'+esc(_t('עוד|תפריט'))+'">&#8943;</button></div></div>';
`,
   "  /* on a machine the note and the picture stand beside the movement, in room that was empty */\n  var _mc=exIsMachine(ex.name),_mp=_mc?exPicGet(ex.name):'',_mn=_mc?exNoteGet(ex.name):'',_mo=_fw2P==='note'&&_fw2Pi===ci;\n  h+='</div>';\n  if(!_mo&&(_mp||_mn))h+='<div class=\"fw2-mc\">'+(_mp?'<button class=\"fw2-mp\" onclick=\"photoOpen(\\''+esc(_mp)+'\\')\" aria-label=\"'+esc(_t('תמונה'))+'\">'+photoImg(_mp,'alt=\"\"')+'</button>':'')+\n    '<button class=\"fw2-note'+(_mn?' has':'')+'\" onclick=\"fw2NoteOpen()\"><span>'+(_mn?esc(_mn):'+ '+esc(_t('הערה על המכשיר')))+'</span></button></div>';\n  h+='<div class=\"fw2-row\">'+_pill+'<button class=\"fw2-more\" onclick=\"fw2Menu()\" aria-label=\"'+esc(_t('עוד|תפריט'))+'\">&#8943;</button></div></div>';\n"],
  [`  if(!(_fw2P==='note'&&_fw2Pi===ci))h+='<button class="fw2-note'+(_nt?' has':'')+'" onclick="fw2NoteOpen()">'+(_nt?esc(_nt):'+ '+esc(_t('הערה על התרגיל')))+'</button>';
`,
   `  if(!_mo&&!_mp&&!_mn)h+='<button class="fw2-note'+(_nt?' has':'')+'" onclick="fw2NoteOpen()">'+(_nt?esc(_nt):'+ '+esc(_mc?_t('הערה או תמונה של המכשיר'):_t('הערה על התרגיל')))+'</button>';
`],
  [`  t={tgt:_t('היעד לתרגיל'),gear:_t('הרכבת המשקל'),rest:_t('זמן מנוחה'),note:_t('הערה על התרגיל'),photo:_t('הוסף תמונה לאימון')}[k];
`,
   `  t={tgt:_t('היעד לתרגיל'),gear:_t('הרכבת המשקל'),rest:_t('זמן מנוחה'),note:exIsMachine(ex.name)?_t('הערה על המכשיר'):_t('הערה על התרגיל'),photo:_t('הוסף תמונה לאימון')}[k];
`],
  [`  else if(k==='rest')h+=restWheelVHTML()+'<button class="fw-rb go fx-go" onclick="restGo()">'+_t('התחל')+'</button>';
`,
   "  else if(k==='rest')h+=restWheelVHTML()+'<button class=\"fw-rb go fx-go\" onclick=\"restGo()\">'+_t('התחל')+'</button>';\n  else if(k==='note'&&exIsMachine(ex.name)){\n    var mp=exPicGet(ex.name);\n    h+='<div class=\"fw2-mn\"><textarea class=\"fx-note\" maxlength=\"200\" placeholder=\"'+esc(_t('חור 4 מלמעלה, מושב 3…'))+'\" oninput=\"fw2NoteIn(this.value)\">'+esc(exNoteGet(ex.name))+'</textarea><div class=\"fw2-mw\">'+\n      (mp?photoImg(mp,'alt=\"\" onclick=\"photoOpen(\\''+esc(mp)+'\\')\"')+'<button onclick=\"fw2PicDrop()\" aria-label=\"'+esc(_t('הסר תמונה'))+'\"></button>'\n         :'<label><i style=\"background-image:url('+liveBase()+'assets/rf-cam.webp)\" aria-hidden=\"true\"></i>'+esc(_t('הוסף תמונה'))+'<input type=\"file\" accept=\"image/*\" onchange=\"fw2PicAdd(this)\" style=\"display:none\"></label>')+'</div></div>';\n  }\n"],
  ["  R.push([_t('הערה על התרגיל'),'','fw2Pane(\\'note\\')']);\n",
   "  R.push([exIsMachine(ex.name)?_t('הערה על המכשיר'):_t('הערה על התרגיל'),'','fw2Pane(\\'note\\')']);\n"],
];

let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 300)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
