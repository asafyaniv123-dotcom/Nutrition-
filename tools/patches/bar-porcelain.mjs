// node tools/patches/bar-porcelain.mjs [--reverse] - the bottom bar (Better | book | Me) in the app's porcelain (Asaf, 20 Dec, on
//   review/bar-porcelain: "כן אהבתי את הלחצנים", then "כן, הסרגל עם הספר הזה ל-dev" for the redone book). One tray sunk into the
//   ground, the two pills raised out of it; the one you are in is pressed in, with a soft amber light inside it. The book is the
//   approved render's own disc (tools/patches/bar-porcelain-book-lo/hi.webp, cut as a circle - the book alone could not be cut from
//   ivory porcelain cleanly), so it is drawn exactly as he chose it. It is split into its shade and its light, laid over the ground, so it is the
//   screen's own porcelain on every screen (IMG_6527: a white disc stood out on golden hour's beige). One block, after every area's own bar rules; the :not(#tbp-0)
//   lifts it above all eleven of them without touching them. Reverses byte for byte.
import fs from 'node:fs';
const F = 'dev/index.html', REV = process.argv.includes('--reverse');
let t = fs.readFileSync(F, 'utf8');
if (t.includes('\r\n')) throw new Error('dev/index.html is CRLF - convert to LF first');
const img = (k) => 'data:image/webp;base64,' + fs.readFileSync(new URL('./bar-porcelain-book-' + k + '.webp', import.meta.url)).toString('base64');
const lo = img('lo'), hi = img('hi');
const P = 'html body:not(#tbp-0)';
const block =
`/* ── THE BAR IN PORCELAIN (20 Dec, review/bar-porcelain) ──
   One tray sunk into the ground, Better and Me raised out of it, the book a raised disc between them (the approved render's own
   disc, so it is drawn as he chose it). The area you are in is pressed in and lit from inside: no colour on the surface, only
   light in the channel. Last of the bar rules, and :not(#tbp-0) lifts it above every area's own copy. */
${P} .tabbar{align-items:center;gap:10px;padding:12px 22px max(26px,calc(env(safe-area-inset-bottom) + 12px));
  background:none!important;border-top:none!important;box-shadow:none!important;-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
${P} .tabbar::before{content:"";position:absolute;inset:4px 12px max(16px,calc(env(safe-area-inset-bottom) + 4px));border-radius:40px;
  background:var(--nu-ground,#e9e7e3)!important;
  box-shadow:inset 4px 5px 11px var(--nu-shade,rgba(176,168,156,.44)),inset -4px -4px 10px var(--nu-lit,rgba(255,255,255,.95)),
    0 1px 0 var(--nu-lit,rgba(255,255,255,.95))!important}
${P} .tb{position:relative;z-index:1;min-height:52px;border-radius:26px;padding:0 6px;font-size:17px;font-weight:800;
  color:var(--nu-ink,#4a453f)!important;background:var(--nu-ground,#e9e7e3)!important;
  box-shadow:-4px -4px 9px var(--nu-lit,rgba(255,255,255,.95)),5px 6px 13px var(--nu-shade-soft,rgba(176,168,156,.28))!important;
  transition:box-shadow .28s ease,background .28s ease}
${P} .tb.on{background:radial-gradient(ellipse 70% 80% at 50% 58%,rgba(255,214,158,.55),rgba(255,214,158,0) 72%),var(--nu-ground,#e9e7e3)!important;
  box-shadow:inset 3px 4px 8px var(--nu-shade,rgba(176,168,156,.44)),inset -3px -3px 7px var(--nu-lit,rgba(255,255,255,.95)),
    inset 0 0 14px 2px rgba(255,196,120,.32)!important}
${P} .tb-j{position:relative;z-index:1;width:60px;height:60px;margin:0;border:none!important;border-radius:50%;
  /* the disc IS the screen's own ground, shaped by the render's light: its shade multiplied in, its light screened on
     (20 Dec, IMG_6527: one white disc 'so white' on golden hour's beige) */
  background:url(${hi}) center/cover no-repeat,url(${lo}) center/cover no-repeat,var(--nu-ground,#e9e7e3)!important;
  background-blend-mode:screen,multiply;
  box-shadow:-4px -4px 10px var(--nu-lit,rgba(255,255,255,.95)),5px 7px 16px var(--nu-shade,rgba(176,168,156,.44))!important;
  transition:box-shadow .28s ease,transform .15s}
${P} .tb-j svg{display:none}
${P} .tb-j.on{box-shadow:-2px -2px 6px var(--nu-lit,rgba(255,255,255,.95)),2px 3px 8px var(--nu-shade,rgba(176,168,156,.44)),
    0 0 16px 3px rgba(255,196,120,.45)!important}
`;
const anchor = 'html body.mod-journal .tb-j{background:var(--nu-ground);color:var(--nu-muted);border:none;\n  box-shadow:-4px -4px 10px var(--nu-lit),5px 7px 16px var(--nu-shade)}\n';
const edits = [[anchor, anchor + block]];
for (const [a, b] of edits) {
  const [from, to] = REV ? [b, a] : [a, b];
  const n = t.split(from).length - 1;
  if (n !== 1) throw new Error((REV ? 'reverse' : 'apply') + ': anchor found ' + n + 'x: ' + from.slice(0, 80));
  t = t.replace(from, () => to);
}
fs.writeFileSync(F, t); console.log(REV ? 'reversed' : 'applied');
