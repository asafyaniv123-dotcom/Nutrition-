// once: every video on a review page gets its first frame as a poster, and a tap anywhere plays what the phone refused to (28 Dec)
import fs from 'node:fs';
const D = 'tools/sheets/';
function patch(f, pairs) { const raw = fs.readFileSync(D + f, 'utf8'), crlf = raw.includes('\r\n'); let s = raw.replace(/\r\n/g, '\n');
  for (const [a, b] of pairs) { if (s.split(a).length !== 2) throw new Error(f + ': anchor found ' + (s.split(a).length - 1) + ' times: ' + a.slice(0, 70)); s = s.replace(a, () => b); }
  fs.writeFileSync(D + f, crlf ? s.replace(/\n/g, '\r\n') : s); }
patch('review-kit.mjs', [
["export const TAGS = ['רגליים'", `import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
// posters(html, dir) - every <video> gets its first frame as a poster, embedded in the page (28 Dec: an iPhone in Low Power Mode
//   refuses play() before a touch, and the first card stayed black). dir = the folder that holds the page's videos. A video that
//   is not there stays without a poster and is named in the console. Running it twice changes nothing.
export function posters(html, dir) {
  const made = {};
  const one = (nm) => { if (nm in made) return made[nm]; const f = path.join(dir, decodeURIComponent(nm)); if (!fs.existsSync(f)) { console.warn('no poster, missing: ' + nm); return made[nm] = ''; }
    const j = execFileSync('ffmpeg', ['-nostdin', '-v', 'error', '-i', f, '-frames:v', '1', '-vf', 'scale=480:-2', '-q:v', '5', '-f', 'image2pipe', '-c:v', 'mjpeg', '-'], { maxBuffer: 1 << 24 });
    if (!j.length) { console.warn('no poster, no frame: ' + nm); return made[nm] = ''; }
    return made[nm] = 'data:image/jpeg;base64,' + j.toString('base64'); };
  return html.replace(/<video\\b(?![^>]*\\sposter=)([^>]*?\\s(?:data-)?src="([^"?#]+)[^"]*"[^>]*)>/g, (m, at, src) => { if (/^(https?:|data:|blob:)/.test(src)) return m; const p = one(src); return p ? \`<video poster="\${p}"\${at}>\` : m; });
}
// PLAY_ON_TOUCH - the other half, for pages without cards: any touch or click plays every paused autoplay video in view.
export const PLAY_ON_TOUCH = \`<script>(function(){function go(){[].forEach.call(document.querySelectorAll('video[autoplay]'),function(v){if(!v.paused||!v.currentSrc)return;
var r=v.getBoundingClientRect();if(!r.width||r.bottom<0||r.top>innerHeight)return;var p=v.play();if(p&&p['catch'])p['catch'](function(){});});}
['touchstart','touchend','click'].forEach(function(t){addEventListener(t,go,{capture:true,passive:true});});})();</script>\`;
export const TAGS = ['רגליים'`],
["paint();\n/* his marks live on the server", `paint();
/* his marks live on the server`],
["  const html = `<div class=\"sw-top\">", "  let html = `<div class=\"sw-top\">"],
["<div class=\"sw-end\" id=\"sw-end\"></div>`;\n", "<div class=\"sw-end\" id=\"sw-end\"></div>`;\n  if (opts.dir) html = posters(html, opts.dir);   // the folder of the page's videos: each opens on its own first frame, never on black\n"],
["v.src=v.dataset.src;try{v.play();}catch(e){}}else{", "v.src=v.dataset.src;start1(v);}else{"],
["function play(i){cards.forEach(", `function start1(v){try{var p=v.play();if(p&&p['catch'])p['catch'](function(){});}catch(e){}}
/* a phone in Low Power Mode refuses play() before a touch: the first touch or click anywhere plays the card on screen */
function kick(){if(cur<N)[].forEach.call(cards[cur].querySelectorAll('video'),function(v){if(v.paused){if(!v.src&&v.dataset.src)v.src=v.dataset.src;start1(v);}});}
['touchstart','touchend','click'].forEach(function(t){addEventListener(t,kick,{capture:true,passive:true});});
function play(i){cards.forEach(`]
]);
patch('results-swipe.mjs', [["import { swipeKit } from", "import { swipeKit } from"], ["cards, fix: true, yes: 'להכניס ל-dev',", "cards, dir, fix: true, yes: 'להכניס ל-dev',"]]);
patch('batch-page.mjs', [["import { voidBlock }", "import { voidBlock, posters, PLAY_ON_TOUCH }"], ["fs.writeFileSync(pf, html); files.push(pf);", "fs.writeFileSync(pf, posters(html, dir).replace('</html>', () => PLAY_ON_TOUCH + '</html>')); files.push(pf);"]]);
patch('workout.mjs', [["import { reviewKit } from './review-kit.mjs';", "import { reviewKit, posters, PLAY_ON_TOUCH } from './review-kit.mjs';"], ["const page = path.join(pageDir, 'gate.html'); fs.writeFileSync(page, html);", "const page = path.join(pageDir, 'gate.html'); fs.writeFileSync(page, posters(html, pageDir) + PLAY_ON_TOUCH);"]]);
patch('workout-after.mjs', [["const page = path.join(pageDir, 'products.html'); fs.writeFileSync(page, html);", "const { posters, PLAY_ON_TOUCH } = await import('./review-kit.mjs'), page = path.join(pageDir, 'products.html'); fs.writeFileSync(page, posters(html, pageDir) + PLAY_ON_TOUCH);"]]);
