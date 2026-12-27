// vlog-cam-open.mjs [--reverse] - the vlog said 'המצלמה לא נפתחה' on Asaf's iPhone (27 Dec, dev).
// The sheet asked once, for camera and microphone together, and any failure of either ended in the black fallback box - with the
// reason thrown away. It now lets go of the microphone first when dictation holds it, asks again, then asks for less (a plain
// microphone, then the picture alone and says so), closes a camera that opens after the sheet was closed, drops the black box
// from the fallback, and in dev writes the browser's own reason under the message.
import fs from 'fs';
const F='dev/index.html',rev=process.argv.includes('--reverse');
const P=[
[`  vlogMsg(''+_t('מפעיל מצלמה')+'&hellip;');
  vlogGetCam().then(function(){
    vlogLive();
    vlogCountCams();
    vlogMsg(_t('עד {n} שניות. ההקלטה נעצרת לבד.',{n:VLOG_MAX}));`,
`  vlogMsg(''+_t('מפעיל מצלמה')+'&hellip;');
  var sheet=document.getElementById('vl-ov');
  vlogOpenCam().then(function(){
    /* closed, or opened anew, while the phone was still asking: this camera belongs to nobody */
    if(sheet!==document.getElementById('vl-ov')){if(!document.getElementById('vl-ov'))vlogCamOff();return;}
    vlogLive();
    vlogCountCams();
    vlogMsg((_vlAudio?'':_t('המיקרופון לא זמין כרגע, אז הסרטון יוקלט בלי קול.')+'<br>')+
      _t('עד {n} שניות. ההקלטה נעצרת לבד.',{n:VLOG_MAX}));`],
[`  },function(err){
    var n=err&&err.name;
    vlogFallback(`,
`  },function(err){
    if(sheet!==document.getElementById('vl-ov'))return;
    var n=err&&err.name;
    _vlWhy=(n||'?')+(err&&err.message?': '+err.message:'');
    vlogFallback(`],
[`/* Opening one camera. The microphone is asked for once and kept across a`,
`/* ── OPENING IT, WITH A SECOND CHANCE ──
   One request asks for the picture and the sound together, so a microphone
   that is busy takes the camera down with it - and on an iPhone it is busy
   for a moment after dictation ends. So: let go of the microphone, ask, and
   when the phone says anything but "no", ask again and then ask for less.
   A plain no, or no camera at all, is an answer and is not asked twice. */
var _vlWhy='',_vlMute=false;   // _vlMute: this clip opened without a microphone, so switching cameras does not ask for one
function vlogOpenCam(){
  _vlWhy='';_vlMute=false;
  var held=false,wait=function(ms){return new Promise(function(r){setTimeout(r,ms);});};
  if(_dct){dctStop();held=true;}
  if(_micState==='listening'){micStop();held=true;}
  var asks=[undefined,undefined,'plain','none'],i=0;
  function go(){
    return vlogGetCam(asks[i]).then(function(){_vlMute=!_vlAudio;},function(e){
      var n=e&&e.name;
      if(n==='NotAllowedError'||n==='NotFoundError'||++i>=asks.length||!document.getElementById('vl-ov'))throw e;
      return wait(500).then(go);
    });
  }
  return (held?wait(700):Promise.resolve()).then(go);
}
/* Opening one camera. The microphone is asked for once and kept across a`],
[`function vlogGetCam(){
  var wantAudio=!_vlAudio;`,
`function vlogGetCam(snd){
  if(_vlAudio&&_vlAudio.readyState==='ended')_vlAudio=null;
  var wantAudio=!_vlAudio&&snd!=='none'&&!_vlMute;`],
[`    audio:wantAudio?{
      echo`,`    audio:wantAudio?snd==='plain'?true:{
      echo`],
[`  var fv=document.getElementById('vl-video');if(fv)fv.style.display='block';
  vlogMsg((why?why+'<br>':'')+''+_t('אפשר להקליט במצלמה של הטלפון, עד {n} שניות.',{n:VLOG_MAX}));`,
`  /* nothing to show, so no black box where a picture should be; vlogSetSrc and vlogLive bring the stage back */
  var fs=document.querySelector('.vl-stage');if(fs)fs.style.display='none';
  vlogMsg((why?why+'<br>':'')+''+_t('אפשר להקליט במצלמה של הטלפון, עד {n} שניות.',{n:VLOG_MAX})+
    (_vlWhy&&document.getElementById('dev-badge')?'<br><small dir="ltr">'+esc(_vlWhy)+'</small>':''));`],
[`  var c=document.getElementById('vl-canvas'),v=document.getElementById('vl-video');
  if(c){c.style.display='block';`,
`  var c=document.getElementById('vl-canvas'),v=document.getElementById('vl-video'),sg=document.querySelector('.vl-stage');
  if(sg)sg.style.display='';
  if(c){c.style.display='block';`],
[`  try{v.srcObject=null;}catch(e){}
  v.style.display='block';`,
`  try{v.srcObject=null;}catch(e){}
  var sg=document.querySelector('.vl-stage');if(sg)sg.style.display='';
  v.style.display='block';`],
];
let t=fs.readFileSync(F,'utf8');
for(const [a,b] of rev?[...P].reverse():P){const [x,y]=rev?[b,a]:[a,b],n=t.split(x).length-1;if(n!==1)throw new Error(n+'x: '+x.slice(0,90));t=t.replace(x,()=>y);}
fs.writeFileSync(F,t);console.log(rev?'reversed':'applied');
