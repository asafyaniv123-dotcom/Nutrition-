# usage: python -I camera-motion.py <clip.mp4>...   how far the camera moves in a clip (under 0.1% = on a stand; FoRxs67AMR0, rejected for it, reads 4.0%)
import cv2,sys,numpy as np
# camera motion: ORB matches of each sampled frame to the middle frame, RANSAC similarity (the background wins) -> shift % of width, zoom %
for p in sys.argv[1:]:
    c=cv2.VideoCapture(p);fps=c.get(5);f=[]
    while 1:
        ok,x=c.read()
        if not ok:break
        f.append(cv2.cvtColor(x,cv2.COLOR_BGR2GRAY))
    h,w=f[0].shape;o=cv2.ORB_create(2500);m=len(f)//2
    k0,d0=o.detectAndCompute(f[m],None);bf=cv2.BFMatcher(cv2.NORM_HAMMING,True);r=[]
    for i in range(0,len(f),max(1,int(fps/2))):
        k,d=o.detectAndCompute(f[i],None)
        if d is None or len(k)<30:continue
        q=bf.match(d,d0);a=np.float32([k[z.queryIdx].pt for z in q]);b=np.float32([k0[z.trainIdx].pt for z in q])
        M,inl=cv2.estimateAffinePartial2D(a,b,ransacReprojThreshold=2)
        if M is None or inl.sum()<25:continue
        ctr=M@np.array([w/2,h/2,1]);r.append((i/fps,(ctr[0]-w/2)/w*100,(ctr[1]-h/2)/h*100,(np.hypot(M[0,0],M[1,0])-1)*100))
    r=np.array(r);print(p[-15:-4],w,h,round(fps,2),'range x%% %.2f y%% %.2f zoom%% %.2f'%tuple(np.ptp(r[:,1:],axis=0)),'n',len(r))
