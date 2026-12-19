// node icon-cut.cjs <in.png> <out.png> [margin=0.14] - cut a generated equipment icon to the picker's frame (140:78, saved 280x156):
//   the object's box = pixels that differ from the ground (per row, from its two ends) by more than 14, plus a margin, widened to 140:78,
//   and the ground re-tinted to the set's #e9e7e3 by a per-channel gain so the tile matches the sixteen beside it. Runs in Chrome's canvas.
const { chromium } = require('C:/Users/asafy/AppData/Local/Temp/claude/6f550a463564c2b9/33acf6d3-5afe-5f9f-af48-b542f46d5a6f/scratchpad/node_modules/playwright-core');
const fs = require('fs');
const [inp, out, mg, box] = process.argv.slice(2);   // box "x0,y0,x1,y1": the object by eye, when the ground is a vignette the scan cannot read
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe' }); const p = await b.newPage();
  const data = 'data:image/png;base64,' + fs.readFileSync(inp).toString('base64');
  const r = await p.evaluate(async ({ data, mg, box }) => {
    const im = new Image(); im.src = data; await im.decode();
    const W = im.width, H = im.height, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    const d = x.getImageData(0, 0, W, H).data, px = (i, j) => { const k = (j * W + i) * 4; return [d[k], d[k + 1], d[k + 2]]; };
    let g = [0, 0, 0], n = 0; for (const [i, j] of [[5, 5], [W - 6, 5], [5, H - 6], [W - 6, H - 6], [W >> 1, 5]]) { const q = px(i, j); g = g.map((v, t) => v + q[t]); n++; } g = g.map((v) => v / n);
    let x0 = W, y0 = H, x1 = 0, y1 = 0;
    for (let j = 0; j < H; j += 2) for (let i = 0; i < W; i += 2) { const q = px(i, j), L = px(5, j), R = px(W - 6, j), u = i / W, e = L.map((v, t) => v * (1 - u) + R[t] * u); if (Math.abs(q[0] - e[0]) + Math.abs(q[1] - e[1]) + Math.abs(q[2] - e[2]) > 42) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; } }
    if (box) [x0, y0, x1, y1] = box.split(",").map(Number);
    let bw = x1 - x0, bh = y1 - y0, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, m = 1 + 2 * mg; bw *= m; bh *= m;
    if (bw / bh > 140 / 78) bh = bw * 78 / 140; else bw = bh * 140 / 78;
    const o = document.createElement('canvas'); o.width = 280; o.height = 156; const ox = o.getContext('2d');
    ox.fillStyle = 'rgb(' + g.map(Math.round).join(',') + ')'; ox.fillRect(0, 0, 280, 156);
    ox.drawImage(c, cx - bw / 2, cy - bh / 2, bw, bh, 0, 0, 280, 156);
    const od = ox.getImageData(0, 0, 280, 156), T = [233, 231, 227], gain = T.map((v, t) => v / g[t]);
    for (let k = 0; k < od.data.length; k += 4) for (let t = 0; t < 3; t++) od.data[k + t] = Math.min(255, od.data[k + t] * gain[t]);
    ox.putImageData(od, 0, 0);
    return { url: o.toDataURL('image/png'), box: [x0, y0, x1, y1], ground: g.map(Math.round) };
  }, { data, mg: +(mg || 0.14), box });
  fs.writeFileSync(out, Buffer.from(r.url.split(',')[1], 'base64')); console.log(out, 'box', r.box.join(','), 'ground', r.ground.join(','));
  await b.close();
})();
