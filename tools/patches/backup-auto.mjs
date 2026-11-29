/* Automatic backup, the app's engine (29 Nov; Asaf: "of course automatic", Apple + Google, videos and
 * health included). No screen yet - the settings section and the restore offer go on a review page first.
 *  - bkApplyData: the import loop lifted out of applyImport, so a cloud restore merges exactly as a file does.
 *  - bkaSignIn(provider, idToken): the server's session and key; then restore what is in the cloud
 *    (merge - adds only what is missing) and reload if anything came back.
 *  - bkaRun(): encrypt and send what changed. The records are one gzipped blob, sent when their hash moves;
 *    each photo and video once, by its IndexedDB key. Runs 8 s after opening, when the app goes to the
 *    background (at most every 2 minutes) and every 30 minutes while open.
 *  - What goes: everything a file backup takes, and health too (encrypted). Never the steps token, the
 *    session or the key. Dev writes under dev/, so a sandbox can never come back over the real thing.
 *  - The session and the key are added to BACKUP_SKIP: an exported file would otherwise carry the key to
 *    the whole cloud copy in plain text.
 * Run: node tools/patches/backup-auto.mjs [file] [--reverse]
 */
import fs from 'node:fs';
const args = process.argv.slice(2), rev = args.includes('--reverse');
const file = args.find((a) => !a.startsWith('--')) || 'dev/index.html';

const PAIRS = [
  [String.raw`var BACKUP_SKIP={steps_token:1,last_export:1,health_v1:1};   // health stays on the device`,
   String.raw`var BACKUP_SKIP={steps_token:1,last_export:1,health_v1:1,bk_session:1,bk_state:1};   // health stays on the device; the cloud key never travels in a file`],
  [String.raw`function applyImport(mode){
  var o=_pendingImport;if(!o)return;
  var data=o.data,keys=Object.keys(data),i,k,n=0;
  if(mode==='replace'){`,
   String.raw`function applyImport(mode){
  var o=_pendingImport;if(!o)return;
  var n=bkApplyData(o.data,mode,BACKUP_SKIP);
  if(typeof prsRebuild==='function')prsRebuild();
  closeImport();
  // Pictures ride in the file separately and go back into the photo store.
  var jobs=[];
  if(o.photos&&typeof o.photos==='object'){
    Object.keys(o.photos).forEach(function(pk){
      if(typeof o.photos[pk]==='string')jobs.push(photoPutKeyed(pk,o.photos[pk]));
    });
  }
  showToast(''+_t('✓ יובאו {n} פריטים',{n:n}));
  // Half the app caches its data in module variables; a reload is the honest
  // way to make every screen read the new state.
  Promise.all(jobs).then(function(){setTimeout(function(){location.reload();},600);});
}
/* the records half of an import, shared by a file and the cloud: replace clears first; merge adds what
   is missing and merges what both sides hold. Returns how many keys it wrote. */
function bkApplyData(data,mode,skip){
  var keys=Object.keys(data||{}),i,k,n=0;
  if(mode==='replace'){`],
  [String.raw`    for(j=0;j<localStorage.length;j++){k=localStorage.key(j);if(k&&!BACKUP_SKIP[k])mine.push(k);}`,
   String.raw`    for(j=0;j<localStorage.length;j++){k=localStorage.key(j);if(k&&!skip[k])mine.push(k);}`],
  [String.raw`    k=keys[i];
    if(BACKUP_SKIP[k])continue;
    if(typeof data[k]!=='string')continue;`,
   String.raw`    k=keys[i];
    if(skip[k])continue;
    if(typeof data[k]!=='string')continue;`],
  [String.raw`    try{localStorage.setItem(k,data[k]);n++;}catch(e){}
  }
  if(typeof prsRebuild==='function')prsRebuild();
  closeImport();
  // Pictures ride in the file separately and go back into the photo store.
  var jobs=[];
  if(o.photos&&typeof o.photos==='object'){
    Object.keys(o.photos).forEach(function(pk){
      if(typeof o.photos[pk]==='string')jobs.push(photoPutKeyed(pk,o.photos[pk]));
    });
  }
  showToast(''+_t('✓ יובאו {n} פריטים',{n:n}));
  // Half the app caches its data in module variables; a reload is the honest
  // way to make every screen read the new state.
  Promise.all(jobs).then(function(){setTimeout(function(){location.reload();},600);});
}`,
   String.raw`    try{localStorage.setItem(k,data[k]);n++;}catch(e){}
  }
  return n;
}

/* ── THE AUTOMATIC BACKUP (29 Nov) ──
   Everything above is a file she has to remember to make. This is the copy that makes itself: signed in
   with Apple or Google, the app sends what changed to the server, ENCRYPTED HERE with the account's key
   (AES-GCM; the server keeps the key in a different store from the blobs), and a new phone - or the App
   Store build after the Safari one - signs in and gets it all back: the records, every photo, every
   daily video, the calendar whole.

   A blob is [flag][12-byte IV][ciphertext]; flag 2 means the plaintext was gzipped. A video's plaintext
   is its MIME type, a newline, then its bytes. Names: records, p/<key>, v/<key>; dev/ in front in dev. */
var BKA_SERVER=SYNC_SERVER,BKA_SESSION='bk_session',BKA_STATE='bk_state';
var BKA_AUTO_SKIP={steps_token:1,last_export:1,bk_session:1,bk_state:1};   // health goes, encrypted (Asaf, 29 Nov)
var BKA_NAME=/^[A-Za-z0-9_-]{1,48}$/,_bkaBusy=false;
function bkaSess(){try{return JSON.parse(localStorage.getItem(BKA_SESSION)||'null');}catch(e){return null;}}
function bkaState(){try{var s=JSON.parse(localStorage.getItem(BKA_STATE)||'null');return s&&s.sent?s:{sent:{}};}catch(e){return {sent:{}};}}
function bkaStateSave(s){try{localStorage.setItem(BKA_STATE,JSON.stringify(s));}catch(e){}}
function bkaPre(){return window.__DEV__?'dev/':'';}
function bkaKey(){
  var s=bkaSess();if(!s||!s.key)return Promise.reject(new Error('signed out'));
  if(bkaKey._k&&bkaKey._for===s.key)return Promise.resolve(bkaKey._k);
  return crypto.subtle.importKey('raw',bkUnB64(s.key),'AES-GCM',false,['encrypt','decrypt'])
    .then(function(k){bkaKey._k=k;bkaKey._for=s.key;return k;});
}
function bkaGz(bytes,on){
  var S=on?window.CompressionStream:window.DecompressionStream;
  if(!S)return Promise.resolve(null);
  return new Response(new Blob([bytes]).stream().pipeThrough(new S('gzip'))).arrayBuffer().then(function(b){return new Uint8Array(b);});
}
function bkaSeal(bytes,gz){
  return (gz?bkaGz(bytes,true):Promise.resolve(null)).then(function(z){
    var data=z||bytes,iv=crypto.getRandomValues(new Uint8Array(12));
    return bkaKey().then(function(k){return crypto.subtle.encrypt({name:'AES-GCM',iv:iv},k,data);}).then(function(ct){
      var out=new Uint8Array(13+ct.byteLength);out[0]=z?2:1;out.set(iv,1);out.set(new Uint8Array(ct),13);return out;});
  });
}
function bkaOpen(buf){
  var b=new Uint8Array(buf);
  return bkaKey().then(function(k){return crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(1,13)},k,b.slice(13));})
    .then(function(p){p=new Uint8Array(p);return b[0]===2?bkaGz(p,false).then(function(u){if(!u)throw new Error('gzip');return u;}):p;});
}
function bkaFetch(method,name,body){
  var s=bkaSess();if(!s)return Promise.reject(new Error('signed out'));
  return fetch(BKA_SERVER+'/backup/'+name,{method:method,headers:{Authorization:'Bearer '+s.s},body:body}).then(function(r){
    if(r.status===401){var st=bkaState();st.err='signed out';bkaStateSave(st);throw new Error('signed out');}
    if(!r.ok)throw new Error('backup '+r.status);
    return r;});
}
function bkaCollect(){
  var out={},i,k;
  for(i=0;i<localStorage.length;i++){k=localStorage.key(i);if(!k||BKA_AUTO_SKIP[k])continue;try{out[k]=localStorage.getItem(k);}catch(e){}}
  return out;
}
function bkaIdbKeys(){
  return idbStore('readonly').then(function(st){
    if(!st)return [];
    return new Promise(function(res){var rq;try{rq=st.getAllKeys();}catch(e){return res([]);}
      rq.onsuccess=function(){res((rq.result||[]).map(String));};rq.onerror=function(){res([]);};});
  });
}
function bkaHash(s){return crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)).then(function(b){return bkB64(b);});}
/* send what changed; resolves true when everything is up */
function bkaRun(){
  if(!bkaSess()||_bkaBusy||navigator.onLine===false)return Promise.resolve(false);
  _bkaBusy=true;
  var st=bkaState(),pre=bkaPre(),body=JSON.stringify(bkaCollect());
  return bkaHash(body).then(function(h){
    if(h===st.rec)return;
    return bkaSeal(new TextEncoder().encode(body),true).then(function(b){return bkaFetch('PUT','o/'+pre+'records',b);})
      .then(function(){st.rec=h;bkaStateSave(st);});
  }).then(bkaIdbKeys).then(function(keys){
    var todo=keys.filter(function(k){return !st.sent[k]&&BKA_NAME.test(k);});
    return todo.reduce(function(p,k){return p.then(function(){
      return photoGet(k).then(function(v){
        if(typeof v==='string')return bkaSeal(new TextEncoder().encode(v),false).then(function(b){return bkaFetch('PUT','o/'+pre+'p/'+k,b);});
        if(v&&typeof v.arrayBuffer==='function')return v.arrayBuffer().then(function(ab){
          var m=new TextEncoder().encode((v.type||'video/mp4')+'\n'),all=new Uint8Array(m.length+ab.byteLength);
          all.set(m,0);all.set(new Uint8Array(ab),m.length);
          return bkaSeal(all,false).then(function(b){return bkaFetch('PUT','o/'+pre+'v/'+k,b);});});
      }).then(function(){st.sent[k]=1;bkaStateSave(st);});
    });},Promise.resolve());
  }).then(function(){st.last=Date.now();st.err='';bkaStateSave(st);_bkaBusy=false;return true;},
    function(e){st.err=String(e&&e.message||e);bkaStateSave(st);_bkaBusy=false;return false;});
}
/* bring back what the cloud has and this phone lacks; resolves the number of things restored */
function bkaRestore(){
  var pre=bkaPre(),st=bkaState(),n=0;
  return bkaFetch('GET','list').then(function(r){return r.json();}).then(function(j){
    var items=(j.items||[]).map(function(x){return x.n;}).filter(function(nm){return nm.indexOf(pre)===0&&(pre||nm.indexOf('dev/')!==0);});
    var rec=items.indexOf(pre+'records')>=0?bkaFetch('GET','o/'+pre+'records').then(function(r){return r.arrayBuffer();}).then(bkaOpen).then(function(b){
      var o=JSON.parse(new TextDecoder().decode(b));n+=bkApplyData(o,'merge',BKA_AUTO_SKIP);
      if(typeof prsRebuild==='function')prsRebuild();}):Promise.resolve();
    return rec.then(bkaIdbKeys).then(function(have){
      var hv={};have.forEach(function(k){hv[k]=1;});
      return items.filter(function(nm){var k=nm.slice(pre.length+2);return /^[pv]\//.test(nm.slice(pre.length))&&!hv[k];}).reduce(function(p,nm){return p.then(function(){
        var kind=nm.charAt(pre.length),k=nm.slice(pre.length+2);
        return bkaFetch('GET','o/'+nm).then(function(r){return r.arrayBuffer();}).then(bkaOpen).then(function(b){
          if(kind==='p')return photoPutKeyed(k,new TextDecoder().decode(b));
          var nl=b.indexOf(10),blob=new Blob([b.slice(nl+1)],{type:new TextDecoder().decode(b.slice(0,nl))});
          return idbStore('readwrite').then(function(s){if(s)try{s.put(blob,k);}catch(e){}});
        }).then(function(){st.sent[k]=1;bkaStateSave(st);n++;});
      });},Promise.resolve());
    });
  }).then(function(){return n;});
}
/* after Apple or Google has answered: the session, then what the cloud already holds, then a backup */
function bkaSignIn(provider,idToken){
  return fetch(BKA_SERVER+'/backup/auth',{method:'POST',headers:{'Content-Type':'application/json'},
    body:JSON.stringify({provider:provider,token:idToken})}).then(function(r){return r.json().then(function(j){if(!r.ok||!j.ok)throw new Error(j.error||('auth '+r.status));return j;});})
    .then(function(j){
      try{localStorage.setItem(BKA_SESSION,JSON.stringify({s:j.session,key:j.key,provider:provider,at:Date.now()}));}catch(e){}
      bkaStateSave({sent:{}});
      return (j.fresh?Promise.resolve(0):bkaRestore()).then(function(n){return bkaRun().then(function(){return n;});});
    });
}
/* this phone stops backing up; the copy in the cloud stays */
function bkaSignOut(){
  var p=bkaSess()?bkaFetch('DELETE','session').catch(function(){}):Promise.resolve();
  return p.then(function(){try{localStorage.removeItem(BKA_SESSION);localStorage.removeItem(BKA_STATE);}catch(e){}});
}
/* the account and everything in the cloud - Apple requires it to be possible from inside the app */
function bkaDeleteAll(){
  return bkaFetch('DELETE','all').then(function(){try{localStorage.removeItem(BKA_SESSION);localStorage.removeItem(BKA_STATE);}catch(e){}});
}
(function(){
  if(typeof document==='undefined')return;
  setTimeout(function(){bkaRun();},8000);
  setInterval(function(){bkaRun();},30*60000);
  document.addEventListener('visibilitychange',function(){
    if(document.visibilityState==='hidden'&&Date.now()-(bkaState().last||0)>120000)bkaRun();});
})();`],
];

let s = fs.readFileSync(file, 'utf8');
const list = rev ? PAIRS.map(([a, b]) => [b, a]).reverse() : PAIRS;
for (const [from, to] of list) {
  if (!from) { console.error('empty anchor'); process.exit(1); }
  const n = s.split(from).length - 1;
  if (n !== 1) { console.error('anchor found ' + n + ' times:\n' + from.slice(0, 200)); process.exit(1); }
  s = s.replace(from, () => to);
}
fs.writeFileSync(file, s);
console.log((rev ? 'reversed ' : 'applied ') + list.length + ' pairs to ' + file);
