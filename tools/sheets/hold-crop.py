# usage: python -I hold-crop.py <full.png> <ref.png> <pose.task> - crop one video frame around the MediaPipe pose box (18% margin, more head room) for a FLUX hold frame (3guGRzS1oLA, 14 Dec)
import sys, numpy as np
from PIL import Image
import mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
im = Image.open(sys.argv[1]).convert('RGB'); W, H = im.size
det = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=sys.argv[3])))
r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.array(im)))
lm = r.pose_landmarks[0]
xs = [p.x*W for p in lm]; ys = [p.y*H for p in lm]
x0, x1, y0, y1 = min(xs), max(xs), min(ys), max(ys)
bw, bh = x1-x0, y1-y0; m = 0.18*max(bw, bh)
box = (max(0, int(x0-m)), max(0, int(y0-m-0.12*max(bw,bh))), min(W, int(x1+m)), min(H, int(y1+m*0.6)))
im.crop(box).save(sys.argv[2]); print(box)
