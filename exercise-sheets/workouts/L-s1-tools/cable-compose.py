# usage: python -I cable-compose.py <loop frames before> <loop frames after erase> <out frames>   - after erase-top-cable.py + ve-loop.py --frames
#   The final loop = the loop Asaf saw, pixel for pixel, except where the cable was: the erased version is taken only outside the figure and the
#   handle (amber or bright, grown 3 px) and only where the two differ. Prints what changed, and asserts 0 px inside the figure + handle.
import sys,glob,os,numpy as np,cv2
a,b,o=sys.argv[1:];os.makedirs(o,exist_ok=True);tot=[];bad=0;area=[]
for p in sorted(glob.glob(a+'/*.png')):
    A=cv2.imread(p).astype(int);B=cv2.imread(b+'/'+os.path.basename(p)).astype(int)
    body=((A[...,2]-A[...,0])>45).astype(np.uint8);metal=cv2.morphologyEx((A.max(2)>75).astype(np.uint8),cv2.MORPH_OPEN,np.ones((2,2),np.uint8))
    prot=(cv2.dilate(body,np.ones((7,7),np.uint8))|cv2.dilate(metal,np.ones((3,3),np.uint8)))>0
    m=(np.abs(A-B).max(2)>0)&~prot; C=np.where(m[...,None],B,A);d=np.abs(C-A).max(2)
    tot.append(int((d>0).sum()));bad+=int(((d>0)&prot).sum());area.append(int(prot.sum()));cv2.imwrite(o+'/'+os.path.basename(p),C.astype(np.uint8))
print('frames',len(tot),'changed px per frame',min(tot),'-',max(tot),'of 291600; inside body+handle:',bad,'(protected px per frame',min(area),'-',max(area),')')
sys.exit(1 if bad else 0)
