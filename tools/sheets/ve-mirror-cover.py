# usage: python -I ve-mirror-cover.py <clip.mp4> <out.mp4> --poly=x,y;x,y;... [--margin=60] [--rgb=226,226,226] [--png=<mask.png>]
#   A mirror the trainer works in front of, before the video edit (Asaf, 14 Dec, Pamela Reif AnYl6Nk9GOA): the model may turn
#   her reflection into a second figure. First choice is a crop that leaves the mirror out (ve-crop.py, edge check). Only when
#   no crop can do that, this covers - in ONE flat colour, the same in every frame - the part of the mirror polygon her body
#   never enters in ANY frame of the clip: the union over all frames of MediaPipe's segmentation mask and thick lines between
#   her 33 points, grown by --margin px. Inside that margin nothing is touched, ever, whatever is there - what is left of the
#   reflection near her stays (an eraser that worked frame by frame took her own hand for the reflection's, 17, 14 Dec).
#   Nothing is inpainted, nothing is decided per frame. Prints JSON: frames, share of the mirror covered, the cover's bbox.
import sys, os, json, subprocess, numpy as np, cv2, mediapipe as mp
from mediapipe.tasks.python import vision, BaseOptions
a = [x for x in sys.argv[1:] if not x.startswith('--')]; o = dict(x[2:].split('=',1) for x in sys.argv[1:] if x.startswith('--') and '=' in x)
src, dst = a; margin = int(o.get('margin', 60)); rgb = tuple(int(v) for v in o.get('rgb','226,226,226').split(','))
poly = np.array([[int(v) for v in p.split(',')] for p in o['poly'].split(';')], np.int32)
st = json.loads(subprocess.run(['ffprobe','-v','error','-select_streams','v:0','-show_entries','stream=width,height,r_frame_rate','-of','json',src],capture_output=True,text=True).stdout)['streams'][0]
W, H, fps = st['width'], st['height'], st['r_frame_rate']
raw = subprocess.run(['ffmpeg','-v','error','-i',src,'-f','rawvideo','-pix_fmt','rgb24','-'], capture_output=True).stdout
fr = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP']+'/mp/pose.task'),
    running_mode=vision.RunningMode.IMAGE, output_segmentation_masks=True, num_poses=1))
BONES = [(11,12),(11,23),(12,24),(23,24),(11,13),(13,15),(15,17),(15,19),(15,21),(12,14),(14,16),(16,18),(16,20),(16,22),(23,25),(25,27),(27,29),(27,31),(29,31),(24,26),(26,28),(28,30),(28,32),(30,32),(0,11),(0,12)]
# A frame MediaPipe misses is retried at low confidence, then with the mirror greyed FOR DETECTION ONLY (the reflection is a
#   second person and can make it give up). Still missed: that frame takes the body of its nearest read frames on both sides,
#   grown by a second margin - her body moves continuously, and a 30 fps neighbour plus 2x margin holds it. More than 3
#   consecutive misses, or more than 10% of the clip: refuse, nothing written.
lm2 = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.environ['TEMP']+'/mp/pose.task'),
    running_mode=vision.RunningMode.IMAGE, output_segmentation_masks=True, num_poses=1, min_pose_detection_confidence=0.2, min_pose_presence_confidence=0.2))
mir0 = np.zeros((H, W), np.uint8); cv2.fillPoly(mir0, [poly], 1)
def read(f):
    for det, img in ((lm, f), (lm2, f)):
        r = det.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(img)))
        if r.pose_landmarks: return r
    g = f.copy(); g[mir0 == 1] = 128
    r = lm2.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(g)))
    return r if r.pose_landmarks else None
per = []; retried = 0
for f in fr:
    r = read(f); m = np.zeros((H, W), np.uint8)
    if r is None: per.append(None); continue
    if r.segmentation_masks: m |= (r.segmentation_masks[0].numpy_view().reshape(H, W) > 0.2).astype(np.uint8)
    P = [(int(q.x*W), int(q.y*H)) for q in r.pose_landmarks[0]]
    for i, j in BONES: cv2.line(m, P[i], P[j], 1, 60)
    for q in P: cv2.circle(m, q, 40, 1, -1)
    per.append(m)
miss = [i for i, m in enumerate(per) if m is None]; run_ = 0; longest = 0
for i in range(len(per)): run_ = run_ + 1 if per[i] is None else 0; longest = max(longest, run_)
if longest > 3 or len(miss) > 0.1 * len(per): print(json.dumps({'error': f'{len(miss)} frames without her pose (longest run {longest}) - not covered, nothing written'})); sys.exit(1)
k2 = cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*margin+1, 2*margin+1))
body = np.zeros((H, W), np.uint8)
for m in per:
    if m is not None: body |= m
for i in miss:
    lo = next((per[j] for j in range(i-1, -1, -1) if per[j] is not None), None); hi = next((per[j] for j in range(i+1, len(per)) if per[j] is not None), None)
    for m in (lo, hi):
        if m is not None: body |= cv2.dilate(m, k2)
missed = len(miss)
safe = cv2.dilate(body, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (2*margin+1, 2*margin+1)))
mir = np.zeros((H, W), np.uint8); cv2.fillPoly(mir, [poly], 1)
cover = (mir == 1) & (safe == 0)
out = fr.copy(); out[:, cover] = rgb
subprocess.run(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r',fps,'-i','-','-an','-c:v','libx264','-pix_fmt','yuv420p','-crf','18',dst], input=out.tobytes(), check=True)
if 'png' in o:
    v = fr[0].copy(); v[cover] = (v[cover]*0.3 + np.array([255,0,0])*0.7).astype(np.uint8); v[(safe == 1) & (mir == 1)] = (v[(safe == 1) & (mir == 1)]*0.6 + np.array([0,200,0])*0.4).astype(np.uint8)
    cv2.imwrite(o['png'], cv2.cvtColor(v, cv2.COLOR_RGB2BGR))
ys, xs = np.nonzero(cover)
print(json.dumps({'frames': len(fr), 'missed_frames': missed, 'covered_share_of_mirror': round(float(cover.sum() / max(1, mir.sum())), 3),
                  'cover_bbox': [int(xs.min()), int(ys.min()), int(xs.max()), int(ys.max())] if len(xs) else None}))
