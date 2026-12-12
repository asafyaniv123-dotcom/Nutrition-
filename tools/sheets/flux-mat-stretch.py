# usage: python flux-mat-stretch.py <character/EARLY-mat.png> <x374/end.png> <out.png> - the material crop for a STRETCH /
#   mobility frame (the teal figure): the amber EARLY-mat (smooth head, torso, shorts) re-coloured to the teal of the approved
#   side bend x374. The shipped one is character/STRETCH-mat.png. First version (13 Dec) cropped x374 itself, and its head has a
#   full face, so x377 came out with a face in profile; the face-free head lives only in the EARLY frames.
import sys
import numpy as np
from PIL import Image

mat = np.array(Image.open(sys.argv[1]).convert('RGB')).astype(np.float32)
ref = np.array(Image.open(sys.argv[2]).convert('RGB')).astype(np.float32)
lum = ref.mean(axis=2)
teal = np.median(ref[lum > np.percentile(lum, 97)], axis=0)        # the colour of x374's lit body
l = mat.max(axis=2, keepdims=True) / 255.0                            # the material's light, any hue
bg = np.median(ref[lum < np.percentile(lum, 30)], axis=0)
out = bg * (1 - l) + teal * l * 1.08
Image.fromarray(np.clip(out, 0, 255).astype(np.uint8)).save(sys.argv[3])
print('ok', sys.argv[3], 'teal', teal.round())
