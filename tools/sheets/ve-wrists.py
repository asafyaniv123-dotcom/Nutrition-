# usage: python -I ve-wrists.py <video> - per 0.1 s: y of left/right wrist and elbow (MediaPipe, 0..1, smaller = higher). Does an alternating result hold BOTH sides? (Asaf, 15 Dec, M0nREQKiAdo 2)
import sys, subprocess, numpy as np, mediapipe as mp, os
from mediapipe.tasks.python import vision, BaseOptions
src = sys.argv[1]; W, H = 640, 360
raw = subprocess.run(['ffmpeg','-v','error','-i',src,'-vf',f'fps=10,scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
fr = np.frombuffer(raw,np.uint8).reshape(-1,H,W,3)
lm = vision.PoseLandmarker.create_from_options(vision.PoseLandmarkerOptions(base_options=BaseOptions(model_asset_path=os.path.join(os.environ['TEMP'],'mp','pose.task'))))
for i,f in enumerate(fr):
    r = lm.detect(mp.Image(image_format=mp.ImageFormat.SRGB, data=np.ascontiguousarray(f)))
    if not r.pose_landmarks: print(f'{i/10:.1f} -'); continue
    p = r.pose_landmarks[0]
    print(f'{i/10:.1f} Lwr {p[15].y:.2f} Rwr {p[16].y:.2f} Lel {p[13].y:.2f} Rel {p[14].y:.2f} vis {p[15].visibility:.1f}/{p[16].visibility:.1f}')
