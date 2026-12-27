# needs numpy, pillow, scipy
# python3 tools/build-body-map.py - the muscle pictures (assets/muscles/*.jpg, one body, one muscle lit in each) taken apart:
#   assets/body/body-front.webp and body-back.webp, the unlit body on nothing, and one light per muscle on nothing, all on one frame,
#   so any set of muscles can be lit together on one body (the empty workout's screen, 27 Dec).
import os
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd
S, D = 'assets/muscles/', 'assets/body/'
V = {'front': ['abductors', 'abs', 'adductors', 'biceps', 'chest', 'forearm', 'obliques', 'quads', 'shoulders'],
     'back': ['back', 'calves', 'glutes', 'hamstrings', 'lats', 'lowerback', 'traps', 'triceps']}
os.makedirs(D, exist_ok=True)
for view, names in V.items():
    im = [Image.open(S + n + '.jpg').convert('RGB') for n in names]
    A = np.stack([np.asarray(i.resize((i.width * 2, i.height * 2), Image.LANCZOS)).astype(np.float32) for i in im])
    warm = A[..., 0] - A[..., 2]                      # the light is the only yellow thing
    warm = np.stack([nd.gaussian_filter(w, 1.2) for w in warm])
    off = (warm - warm.min(0) < 5)[..., None]          # the pictures where this point is not lit; their mean is also cleaner than any one
    base = (A * off).sum(0) / off.sum(0)
    bg = np.median(A[:, :20, :20].reshape(-1, 3), 0)
    diff = np.abs(base - bg).max(-1)
    lab, n = nd.label(diff > 9)
    solid = nd.binary_fill_holes(lab == (np.argmax(nd.sum(np.ones_like(lab), lab, range(1, n + 1))) + 1))
    solid = nd.binary_opening(solid, iterations=2)
    al = np.asarray(Image.fromarray((nd.binary_erosion(solid, iterations=2) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(1.4))).astype(np.float32) / 255
    ys, xs = np.where(solid); x0, x1, y0, y1 = xs.min() - 4, xs.max() + 5, ys.min() - 4, ys.max() + 5
    print(view, 'bg', bg, 'box', x0, x1, y0, y1)
    def save(rgb, a, f):
        im = np.dstack([rgb, a * 255]).clip(0, 255).astype(np.uint8)[y0:y1, x0:x1]
        Image.fromarray(im, 'RGBA').save(D + f, quality=82, method=6); print(f, im.shape, os.path.getsize(D + f))
    save(base, al, 'body-' + view + '.webp')
    for i, m in enumerate(names):
        w = nd.gaussian_filter(np.clip((warm[i] - warm.min(0) - 9) / 34, 0, 1), 1.4) * al
        save(A[i], w, m + '.webp')
