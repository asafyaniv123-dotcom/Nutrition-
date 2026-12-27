// node tools/patches/mrc-orbs.mjs [--reverse] - the month opens with falling memory orbs (Asaf, 25 Dec, part B item 7).
//   - a glass orb for every day of the month that has a photo (the summary's, the vlog's cover, or a 'לזכור' moment's),
//     falling one after another in the day's order, with gravity; they collide, roll and stack until the screen fills;
//   - our own physics (no library): circles, gravity, walls, a floor, impulses along the normal, rolling from the travel;
//   - a soft sound as each orb lands, made with Web Audio (no files): every orb one note of a pentatonic scale (big
//     ones low), so the landings make a chime and not a clatter - redone 27 Dec after Asaf heard the first ('צורם'); through the app's own context, so the sound setting and the
//     silent switch ('ambient') are obeyed; a light haptic on a strong hit, where the platform has one;
//   - 'דלג' from the first moment; once they settle, one of five opening sentences (picked at random) and 'המשך';
//   - a settled orb opens its day; with reduced motion the same pile is worked out at once and simply appears;
//   - a page of its own before the ready screen ('orbs'), shown only when the month has a photo. MRO_SOFT (off) would add
//     a soft orb without a photo for an evening that has none - the review page shows both.
//   Reverses byte for byte.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
let t = fs.readFileSync(F, 'utf8');
if (t.includes('\r\n')) throw new Error('dev/index.html is CRLF - convert to LF first');

const JS = `/* ── THE MONTH OPENS: MEMORY ORBS (25 Dec, Asaf) ──
   Before the ready screen, the month's photographs fall in as glass orbs - one a day, in the day's order - and pile up
   until the screen is full; then one sentence. Our own physics, small on purpose: circles under gravity, walls and a
   floor, two orbs that overlap are pushed apart by their masses (the area) and exchange an impulse along the line
   between their centres; an orb turns by the distance it travels, which is what reads as rolling. Everything is in the
   stage's own 360 x 760, so the pile is the same on every phone. A landing sounds one soft note of a scale (see
   the sound, below). The drop is seeded by the month, so 'reduce motion' can work the same pile out at once and show it. */
var MRO_SOFT=false;      // an evening without a photo as a soft orb too - off: only days with a photo (Asaf approved, 27 Dec)
var MRO_W=360,MRO_FLOOR=660,MRO_G=2300;
var _mro=null;
function mroSeed(s){var h=2166136261,i;for(i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}
  return function(){h+=0x6D2B79F5;var x=Math.imul(h^h>>>15,1|h);x^=x+Math.imul(x^x>>>7,61|x);return((x^x>>>14)>>>0)/4294967296;};}
function mroList(o){
  return o.rows.filter(function(r){return r.on&&(r.pic||MRO_SOFT);});
}
// the bodies: a radius that fills about half the stage between them, each a little different, and when it falls
function mroBodies(o,list){
  var rnd=mroSeed(o.ym),n=list.length,area=MRO_W*MRO_FLOOR*0.45;
  var r0=Math.max(34,Math.min(64,Math.sqrt(area/(n*Math.PI)))),gap=Math.max(140,Math.min(420,4200/n));
  return list.map(function(r,i){
    var rad=r0*(r.pic?0.88+rnd()*0.24:0.72+rnd()*0.14);
    return {r:r,rad:rad,m:rad*rad,x:rad+rnd()*(MRO_W-2*rad),y:-rad-8,vx:(rnd()-0.5)*120,vy:60+rnd()*80,a:rnd()*30-15,
      t0:i*gap,on:false,hit:0};
  });
}
/* one step of h seconds; calls hit(body, speed) for an impact worth hearing */
function mroStep(B,h,hit,now){
  var i,j,b,c,dx,dy,d,s,nx,ny,ov,vn,J,e,it,tx,ty,vt,k,first;
  for(i=0;i<B.length;i++){
    b=B[i];if(!b.on)continue;
    b.vy+=MRO_G*h;b.x+=b.vx*h;b.y+=b.vy*h;b.a+=b.vx*h/b.rad*57.3;
  }
  /* six passes over the contacts: the first bounces and is heard, the rest only stop what still pushes into
     another orb - which is what lets a pile of thirty stand without sinking into itself */
  for(it=0;it<6;it++){
    first=it===0;
    for(i=0;i<B.length;i++){
      b=B[i];if(!b.on)continue;
      for(j=i+1;j<B.length;j++){
        c=B[j];if(!c.on)continue;
        dx=c.x-b.x;dy=c.y-b.y;s=b.rad+c.rad;d=dx*dx+dy*dy;
        if(d>=s*s||d===0)continue;
        d=Math.sqrt(d);nx=dx/d;ny=dy/d;ov=(s-d)*0.9;e=b.m+c.m;
        b.x-=nx*ov*c.m/e;b.y-=ny*ov*c.m/e;c.x+=nx*ov*b.m/e;c.y+=ny*ov*b.m/e;
        vn=(c.vx-b.vx)*nx+(c.vy-b.vy)*ny;
        if(vn>=0)continue;
        if(first&&-vn>140)hit(b.rad<c.rad?b:c,-vn,now);
        J=-(first&&-vn>60?1.32:1)*vn/(1/b.m+1/c.m);
        b.vx-=J/b.m*nx;b.vy-=J/b.m*ny;c.vx+=J/c.m*nx;c.vy+=J/c.m*ny;
        // friction along the contact, so a pile holds instead of sliding forever
        tx=-ny;ty=nx;vt=(c.vx-b.vx)*tx+(c.vy-b.vy)*ty;k=vt*0.12;
        b.vx+=tx*k*c.m/e;b.vy+=ty*k*c.m/e;c.vx-=tx*k*b.m/e;c.vy-=ty*k*b.m/e;
      }
    }
    for(i=0;i<B.length;i++){
      b=B[i];if(!b.on)continue;
      if(b.x<b.rad){b.x=b.rad;if(b.vx<0){if(first&&-b.vx>140)hit(b,-b.vx*0.7,now);b.vx=first?-b.vx*0.4:0;}}
      if(b.x>MRO_W-b.rad){b.x=MRO_W-b.rad;if(b.vx>0){if(first&&b.vx>140)hit(b,b.vx*0.7,now);b.vx=first?-b.vx*0.4:0;}}
      if(b.y>MRO_FLOOR-b.rad){b.y=MRO_FLOOR-b.rad;if(b.vy>0){if(first&&b.vy>140)hit(b,b.vy,now);b.vy=first&&b.vy>60?-b.vy*0.3:0;b.vx*=0.97;}}
    }
  }
  for(i=0;i<B.length;i++){b=B[i];if(b.on&&b.vx*b.vx+b.vy*b.vy<1600){b.vx*=0.86;b.vy*=0.92;}}
}
function mroFast(B){var m=0;B.forEach(function(b){if(b.on)m=Math.max(m,Math.abs(b.vx),Math.abs(b.vy));});return m;}
/* the whole fall worked out without drawing it: the same pile, for 'reduce motion' */
function mroSettle(B){
  var t=0,h=1/240,quiet=0;
  while(t<20000){
    B.forEach(function(b){if(!b.on&&t>=b.t0)b.on=true;});
    mroStep(B,h,function(){},t);t+=h*1000;
    if(B[B.length-1].on){quiet=mroFast(B)<30?quiet+h*1000:0;if(quiet>400)break;}
  }
}
/* ── the sound ── (rewritten 27 Dec: Asaf, on the first one - "צורם ולא כיפי". It was a bright glass ping with a click of
   noise on every touch, high and hard.) Now each orb owns one note of a pentatonic scale - the big ones low, the small
   ones high - so whatever order they land in, the notes agree with each other, like a wind chime. A note is soft: a
   rounded sine with a quiet octave above it, a slow-ish attack (no click), a long gentle decay, through a low-pass and a
   little room. The first time an orb lands is the one you hear; later bumps are fainter, and a nudge is silent. */
var MRO_SCALE=[392,440,523.25,587.33,659.25,783.99,880,1046.5,1174.66];   // G major pentatonic, G4 to D6
function mroPrime(){
  var a=sndCtx();if(!a)return;
  try{var s=a.createBufferSource();s.buffer=a.createBuffer(1,1,22050);s.connect(a.destination);s.start(0);}catch(e){}
}
function mroOut(a){
  if(_mro&&_mro.out&&_mro.out.context===a)return _mro.out;
  var g=a.createGain(),lp=a.createBiquadFilter(),dry=a.createGain(),wet=a.createGain(),cv=a.createConvolver(),k=a.createDynamicsCompressor();
  g.gain.value=1;lp.type='lowpass';lp.frequency.value=3200;lp.Q.value=0.4;
  dry.gain.value=0.8;wet.gain.value=0.32;
  // a small room, made on the spot: two seconds of decaying noise, a little different in each ear
  var len=Math.round(a.sampleRate*1.8),ir=a.createBuffer(2,len,a.sampleRate),ch,i,d;
  for(ch=0;ch<2;ch++){d=ir.getChannelData(ch);for(i=0;i<len;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/len,3.2);}
  cv.buffer=ir;
  k.threshold.value=-18;k.ratio.value=4;k.attack.value=0.005;k.release.value=0.2;
  g.connect(lp);lp.connect(dry);lp.connect(cv);cv.connect(wet);dry.connect(k);wet.connect(k);k.connect(a.destination);
  if(_mro){_mro.out=g;if(_mro.tap)k.connect(_mro.tap);}
  return g;
}
// each orb its note: rank by size (the biggest lowest), a step of chance so neighbours in size do not all match
function mroNotes(B){
  var ix=B.map(function(b,i){return i;}).sort(function(x,y){return B[y].rad-B[x].rad;}),n=MRO_SCALE.length;
  ix.forEach(function(i,k){var s=Math.round(k/Math.max(1,B.length-1)*(n-1)+(Math.random()-0.5)*2);B[i].note=MRO_SCALE[Math.max(0,Math.min(n-1,s))];});
}
function mroTink(b,v,now){
  if(!_mro||!sndOn())return;
  var landed=!b.heard;
  if(v<(landed?120:420))return;                       // a nudge is silent; after the landing only a real knock is heard
  if(now-b.hit<200||now-_mro.lastHit<70)return;
  b.hit=now;b.heard=1;_mro.lastHit=now;_mro.played=(_mro.played||0)+1;
  var a=sndCtx();if(!a)return;
  try{
    var out=mroOut(a),t=a.currentTime+0.01,amt=Math.min(1,v/1400),f=b.note||660;
    var vol=(landed?0.16:0.06)*(0.45+0.55*amt),len=0.9+0.9*amt;
    var pan=a.createStereoPanner?a.createStereoPanner():null,bus=a.createGain();
    bus.gain.value=vol;
    if(pan){pan.pan.value=Math.max(-0.5,Math.min(0.5,(b.x/MRO_W-0.5)));bus.connect(pan);pan.connect(out);}else bus.connect(out);
    [[1,1,1],[2,0.16,0.55],[3,0.05,0.3]].forEach(function(p){
      var o=a.createOscillator(),g=a.createGain();
      o.type='sine';o.frequency.value=f*p[0]*(0.998+Math.random()*0.004);
      g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(p[1],t+0.012);
      g.gain.exponentialRampToValueAtTime(0.0001,t+len*p[2]);
      o.connect(g);g.connect(bus);o.start(t);o.stop(t+len*p[2]+0.05);
    });
  }catch(e){}
  if(v>950&&now-_mro.lastBuzz>260){_mro.lastBuzz=now;try{appHaptic();}catch(e){}}
}
function mroOrbHTML(b,i){
  var u=b.r.pic?mrcPicUrl(b.r):'';
  return '<button type="button" class="mro-o'+(u?'':' soft')+'" data-i="'+i+'" aria-label="'+esc(mrcDayLong(b.r))+'"'+
    ' style="width:'+(b.rad*2).toFixed(1)+'px;height:'+(b.rad*2).toFixed(1)+'px;transform:translate3d(-999px,-999px,0)">'+
    (u?'<span class="mro-i"><img src="'+esc(u)+'" alt=""></span>':'<span class="mro-i"></span>')+'</button>';
}
function mroPaint(B,els){
  for(var i=0;i<B.length;i++){
    var b=B[i];if(!b.on)continue;
    els[i].style.transform='translate3d('+(b.x-b.rad).toFixed(2)+'px,'+(b.y-b.rad).toFixed(2)+'px,0)';
    els[i].firstChild.style.transform='rotate('+b.a.toFixed(1)+'deg)';
  }
}
var MRO_SAY=function(){return [
  _t('רגע לזכור את הרגעים היפים שממלאים את היומיום. חלקם היו ברורים, ולחלקם היה צריך לעצור כדי להבחין.'),
  _t('הרגעים היפים מתחבאים ביומיום. צריך רק לפקוח עיניים.'),
  _t('חודש שלם, יום אחרי יום. זה מה שנשאר ממנו.'),
  _t('לא כל יום היה מיוחד. אבל בכל יום היה משהו.'),
  _t('ככה נראה החודש שלך, כשמסתכלים מקרוב.')];};
function mroDone(pg){
  if(!_mro||_mro.settled)return;
  _mro.settled=true;
  pg.classList.add('settled');
  // the photographs turn upright as the orbs come to rest: a day upside down is a day you cannot read
  var still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  [].forEach.call(pg.querySelectorAll('.mro-i'),function(el){if(!still)el.style.transition='transform 1.1s cubic-bezier(.3,.7,.25,1)';el.style.transform='rotate(0deg)';});
  var s=pg.querySelector('.mro-t'),L=MRO_SAY();
  s.textContent=L[_mro.say%L.length];s.hidden=false;
  mrcWords(s,90);
  var g=pg.querySelector('.mro-go');g.textContent=_t('המשך');
}
function mroStart(pg,o){
  var list=mroList(o),B=mroBodies(o,list),w=pg.querySelector('.mro-w'),i,still;
  still=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  _mro={B:B,settled:false,lastHit:-1e9,lastBuzz:-1e9,out:null,tap:window.__mroTap||null,say:Math.floor(Math.random()*5)};
  if(window.__mroSay!=null)_mro.say=window.__mroSay;
  mroNotes(B);
  w.innerHTML=B.map(mroOrbHTML).join('');
  var els=[].slice.call(w.children);
  els.forEach(function(el,k){el.onclick=function(){if(_mro&&_mro.settled)openDayCard(B[k].r.ds);};});
  if(still){mroSettle(B);mroPaint(B,els);mroDone(pg);return;}
  var t0=performance.now(),quiet=0,last=B.length?B[B.length-1].t0:0;
  mrcLoop(function(now,dt){
    if(!_mro||_mro.settled)return;
    var el=now-t0,k;
    for(k=0;k<B.length;k++)if(!B[k].on&&el>=B[k].t0)B[k].on=true;
    var n=Math.max(1,Math.ceil(dt/4.2)),h=dt/1000/n;
    for(k=0;k<n;k++)mroStep(B,h,mroTink,now);
    mroPaint(B,els);
    if(el>last){quiet=mroFast(B)<30?quiet+dt:0;if(quiet>450||el>last+2800)mroDone(pg);}
  });
}
`;

const PAGE = `/* 0 - the orbs: the month's photographs fall in as glass orbs and fill the screen, then one sentence */
orbs:{ground:'glow',html:function(o){
  return '<div class="mro-w"></div><div class="mro-t mr-wd" hidden></div>'+
    '<button class="mro-go" onclick="mrcGo(1)">'+_t('דלג')+'</button>';
},start:function(pg,o){mroStart(pg,o);}},

`;

const CSS = `/* 0 - the orbs: clear glass with the day's photograph inside, a gloss on top, the app's warm ground behind */
.mr-orbs .mro-w{position:absolute;inset:0}
.mro-o{position:absolute;left:0;top:0;padding:0;border:0;border-radius:50%;background:rgba(255,250,240,.35);cursor:pointer;will-change:transform;
  box-shadow:0 10px 18px -6px rgba(110,80,40,.32),0 2px 4px rgba(110,80,40,.12)}
.mro-i{position:absolute;inset:0;border-radius:50%;overflow:hidden;display:block}
.mro-i img{width:100%;height:100%;object-fit:cover;display:block;transform:scale(1.12);opacity:.94}
.mro-o::after{content:"";position:absolute;inset:0;border-radius:50%;pointer-events:none;
  background:radial-gradient(ellipse 46% 34% at 32% 24%,rgba(255,255,255,.92) 0,rgba(255,255,255,.38) 40%,rgba(255,255,255,0) 72%),
    radial-gradient(circle at 70% 82%,rgba(255,255,255,.5) 0,rgba(255,255,255,0) 18%),
    radial-gradient(circle at 50% 50%,rgba(255,255,255,0) 60%,rgba(255,244,222,.32) 78%,rgba(120,90,50,.28) 100%);
  box-shadow:inset 0 0 0 1px rgba(255,255,255,.62),inset 0 -6px 14px rgba(255,236,200,.35)}
.mro-o.soft{background:radial-gradient(circle at 40% 36%,rgba(255,248,232,.9),rgba(246,222,176,.55) 60%,rgba(232,206,160,.45))}
.mro-t{position:absolute;top:84px;inset-inline:30px;z-index:4;text-align:center;font-size:21px;font-weight:800;line-height:1.38;color:#4a3a22;
  text-shadow:0 0 18px rgba(253,236,198,.95),0 0 4px rgba(253,236,198,.9)}
.mro-go{position:absolute;bottom:26px;left:50%;transform:translateX(-50%);z-index:5;border:0;border-radius:999px;padding:12px 26px;
  font-family:inherit;font-size:15px;font-weight:800;color:#4a3a22;background:rgba(255,250,240,.7);
  -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);box-shadow:0 6px 18px rgba(110,80,40,.2),inset 0 0 0 1px rgba(255,255,255,.7);cursor:pointer}
.mr-orbs.settled .mro-go{color:#fff;background:#171310;box-shadow:0 12px 26px rgba(23,19,16,.32)}
/* a day opened from the month sits above it */
body:has(#mrc) .daycard-ov{z-index:1300}
`;

const edits = [
  ["/* a function, not a table: every _t below runs when a page is drawn, never at load */\n",
   JS + "/* a function, not a table: every _t below runs when a page is drawn, never at load */\n"],
  ["function mrcPageDefs(){return {\n", "function mrcPageDefs(){return {\n" + PAGE],
  ["  var p=['ready','tray'];\n", "  var p=(mroList(o).length?['orbs']:[]).concat(['ready','tray']);\n"],
  ["  if(id!=='ready')\n    h+='<div class=\"mr-nav\">", "  if(id!=='ready'&&id!=='orbs')\n    h+='<div class=\"mr-nav\">"],
  ["  usageMark({lb:1});\n  try{if((localStorage.getItem('mo_seen')", "  usageMark({lb:1});\n  mroPrime();   // the tap that opens the month is the one iOS lets the glass sound in on\n  try{if((localStorage.getItem('mo_seen')"],
  ["/* 1 - ready: the binder's dish", CSS + "/* 1 - ready: the binder's dish"],
];
for (const [x, y] of edits) {
  const [from, to] = REV ? [y, x] : [x, y];
  const n = t.split(from).length - 1;
  if (n !== 1) throw new Error((REV ? 'reverse' : 'apply') + ': anchor found ' + n + 'x: ' + from.slice(0, 80));
  t = t.replace(from, () => to);
}
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied');
