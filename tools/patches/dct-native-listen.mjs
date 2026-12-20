// node tools/patches/dct-native-listen.mjs [--reverse] - the microphone in סיום יום does nothing in the iPhone app (Asaf, 20 Dec,
//   TestFlight: "מקשיב" for 8 s, no permission prompt, no message). The native Dictation plugin is reached through the object
//   Capacitor injects (JSExport.swift), whose addListener returns { remove } - NOT a promise. dctStart called .then on it, which
//   threw before P.start() ran, from inside the click: so the recogniser was never asked, iOS never asked her, and no toast came.
//   Now either shape is accepted (Promise.resolve), and anything that throws on the way ends in the toast instead of silence.
//   Reverses byte for byte.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
let t = fs.readFileSync(F, 'utf8');
if (t.includes('\r\n')) throw new Error('dev/index.html is CRLF - convert to LF first');
const edits = [
  ["  if(P){\n    P.addListener('result',function(d){dctPut(s,(d&&d.text)||'');}).then(function(h){s.h.push(h);if(s.done)h.remove();});\n    P.addListener('end',function(){dctDone(s);}).then(function(h){s.h.push(h);if(s.done)h.remove();});\n    P.start({locale:APP_LOCALE}).catch(function(e){dctFail(s,/denied/i.test(String(e&&(e.code||e.message))));});\n    return;\n  }\n",
   "  if(P){\n    /* the shell's injected plugin hands back { remove } from addListener, a registered one a promise of it: take either\n       (20 Dec: .then on the plain object threw before start, so the iPhone app never asked and never listened) */\n    try{\n      Promise.resolve(P.addListener('result',function(d){dctPut(s,(d&&d.text)||'');})).then(function(h){s.h.push(h);if(s.done)h.remove();});\n      Promise.resolve(P.addListener('end',function(){dctDone(s);})).then(function(h){s.h.push(h);if(s.done)h.remove();});\n      P.start({locale:APP_LOCALE}).catch(function(e){dctFail(s,/denied/i.test(String(e&&(e.code||e.message))));});\n    }catch(e){dctFail(s,false);}\n    return;\n  }\n"],
];
for (const [a, b] of edits) {
  const [from, to] = REV ? [b, a] : [a, b];
  const n = t.split(from).length - 1;
  if (n !== 1) throw new Error((REV ? 'reverse' : 'apply') + ': anchor found ' + n + 'x: ' + from.slice(0, 80));
  t = t.replace(from, () => to);
}
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied');
