// node tools/patches/mip-retry.mjs [--reverse] - Mip comes back after a failed load (Asaf and users, 20 Dec: "Mip just
//   disappears, and sometimes shows like this" - the corner's ring of days with no Mip inside it). Two faults made one
//   failed load permanent for the life of the app:
//   1. beemKit() forgot a failed SCRIPT load but kept a failed READY (an image that did not arrive, a canvas iOS refused):
//      the rejected promise was handed to every later mount, so no Mip appeared anywhere until the app was killed.
//   2. beemHelpSky() wrote down "the sky is sun" BEFORE Mip arrived, so when he did not, the next call (every minute and on
//      every return to the app) saw the same sky and returned - the ring of days drawn, the corner empty, for good.
//   Now a failure is forgotten, the corner is filled whenever it is empty, and coming back online tries again.
//   Reverses byte for byte.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
let t = fs.readFileSync(F, 'utf8');
if (t.includes('\r\n')) throw new Error('dev/index.html is CRLF - convert to LF first');
const edits = [
  ["    sc.onload=function(){window.BeemKit.ready.then(function(){ok(window.BeemKit);},no);};\n    sc.onerror=function(){_beemP=null;no(new Error('beem'));};\n",
   "    /* a failure of either kind is forgotten, so the next mount tries again (20 Dec: one bad load hid him until the app was killed) */\n" +
   "    sc.onload=function(){window.BeemKit.ready.then(function(){ok(window.BeemKit);},function(e){_beemP=null;sc.remove();no(e);});};\n" +
   "    sc.onerror=function(){_beemP=null;sc.remove();no(new Error('beem'));};\n"],
  ["  if(want===prev)return;\n  _bhelp.sky=want;\n  beemKit().then(function(K){\n    if(!el.isConnected)return;\n",
   "  if(want===prev&&el.firstChild)return;   // the same sky, and he is in it - an empty corner is filled again\n  _bhelp.sky=want;\n  beemKit().then(function(K){\n    if(!el.isConnected)return;\n"],
  ["    },3600);\n  }).catch(function(){});\n}\n",
   "    },3600);\n  }).catch(function(){_bhelp.sky='';});   // he did not come: the next call tries again\n}\n"],
  ["  document.addEventListener('visibilitychange',function(){if(!document.hidden)beemHelpSky();});\n}\n",
   "  document.addEventListener('visibilitychange',function(){if(!document.hidden)beemHelpSky();});\n  addEventListener('online',beemHelpSky);\n}\n"],
];
for (const [a, b] of edits) {
  const [from, to] = REV ? [b, a] : [a, b];
  const n = t.split(from).length - 1;
  if (n !== 1) throw new Error((REV ? 'reverse' : 'apply') + ': anchor found ' + n + 'x: ' + from.slice(0, 80));
  t = t.replace(from, () => to);
}
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied');
