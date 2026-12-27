# usage: python -I erase-top-cable.py <edit.mp4> <outdir> --pivot=391,84 --box=393,60,660,480 [--ring=<px>]
#   Erase ONE straight cable that runs from a fixed pulley point to the hand (L-s1-gym1 12, Asaf res-b7: "only erase the top cable").
#   Per frame: the angle from the pivot whose thin bright ridge is strongest and unbroken; the ridge is followed from the pivot to the first
#   non-dark neighbourhood (the ring / hand / its glow). Only a band of +-4 px round it is refilled, from the two sides at +-6..8 px.
#   The mask never enters the PROTECTED zone: the amber body + the handle's metal, grown by --grow px. Writes <outdir>/%03d.png (lossless),
#   mask/%03d.png and erase.json: per frame the angle, the length, pixels changed, pixels changed OUTSIDE the band (must be 0) and inside
#   the protected zone (must be 0).
import sys, os, json, glob, subprocess, tempfile
import numpy as np, cv2
a=[x for x in sys.argv[1:] if not x.startswith('--')]; o=dict((x[2:]+'=').split('=')[:2] for x in sys.argv[1:] if x.startswith('--'))
src,out=a; px,py=map(float,o['pivot'].split(',')); grow=int(o.get('grow') or 3)
os.makedirs(out+'/mask',exist_ok=True); cap=cv2.VideoCapture(src); rep=[]; k=0; last=None
def ray(th,n): t=np.arange(n,dtype=np.float32); return (px+t*np.cos(th)).astype(np.float32),(py+t*np.sin(th)).astype(np.float32)
while True:
    ok,im=cap.read()
    if not ok: break
    k+=1; g=im.max(2).astype(np.float32); H,W=g.shape
    ridge=g-cv2.morphologyEx(cv2.GaussianBlur(g,(0,0),.6),cv2.MORPH_OPEN,np.ones((7,7),np.uint8))
    # bright things: the figure, its hand, the handle's metal and the ring - anything thick or strong
    thick=cv2.morphologyEx((g>60).astype(np.uint8),cv2.MORPH_OPEN,np.ones((3,3),np.uint8))
    thick[:, :int(px)+4]=0
    body=((im[...,2].astype(int)-im[...,0])>45).astype(np.uint8)          # amber, with its glow
    best=None
    lo,hi=(np.radians(35),np.radians(80)) if last is None else (last-np.radians(6),last+np.radians(6))
    for th in np.arange(lo,hi,np.radians(.05)):
        x,y=ray(th,230); v=cv2.remap(np.minimum(ridge,14),x[None],y[None],cv2.INTER_LINEAR)[0][14:]
        s=float(np.mean(v)+np.percentile(v,25))
        if best is None or s>best[0]: best=(s,th)
    th=best[1]; last=th
    # the cable bows a little and its exit moves: read the ridge ACROSS the ray, one smooth path (dynamic programming, 1 px a step)
    n=int(min(600,(W-1-px)/np.cos(th),(H-1-py)/np.sin(th))); nx0,ny0=-np.sin(th),np.cos(th); R=16; U=np.arange(n,dtype=np.float32); Q=np.arange(-R,R+1,dtype=np.float32)
    P=cv2.remap(np.minimum(ridge,14),(px+U[None]*np.cos(th)+Q[:,None]*nx0).astype(np.float32),(py+U[None]*np.sin(th)+Q[:,None]*ny0).astype(np.float32),cv2.INTER_LINEAR)-.03*np.abs(Q)[:,None]
    C=P.copy(); B=np.zeros(P.shape,int)
    for i in range(1,n):
        pad=np.pad(C[:,i-1],1,constant_values=-1e9); opts=np.stack([pad[:-2]-1.5,pad[1:-1],pad[2:]-1.5]); B[:,i]=opts.argmax(0)-1; C[:,i]+=opts.max(0)
    q=np.zeros(n,int); q[-1]=C[:,-1].argmax()
    # the end: the first bright thick thing met by the best path that reaches it
    near=cv2.dilate(thick,np.ones((3,3),np.uint8)); end=n-1
    for it in range(2):
        q[end]=C[:,end].argmax()
        for i in range(end,0,-1): q[i-1]=q[i]+B[q[i],i]
        cx=px+U*np.cos(th)+Q[q]*nx0; cy=py+U*np.sin(th)+Q[q]*ny0
        e=next((i for i in range(20,end) if near[int(round(cy[i])),int(round(cx[i]))]),end)
        if e==end: break
        end=e
    x,y=cx,cy; path_q=np.convolve(np.pad(Q[q][:end+1],4,mode='edge'),np.ones(9)/9,'valid')
    nx,ny=-np.sin(th),np.cos(th)
    yy,xx=np.mgrid[0:H,0:W].astype(np.float32); u=(xx-px)*np.cos(th)+(yy-py)*np.sin(th); d=(xx-px)*nx+(yy-py)*ny
    prot=(cv2.dilate(body,np.ones((2*grow+1,)*2,np.uint8))>0)|(cv2.dilate(thick,np.ones((3,3),np.uint8))>0)
    d=d-np.interp(u,np.arange(len(path_q)),path_q).astype(np.float32)      # distance from the path itself
    band=(np.abs(d)<=4)&(u>=3)&(u<=end)
    m=band&~prot&(xx>px+2.5)
    res=im.copy().astype(np.float32)
    acc=[]
    for sgn in(-1,1):
        s=0
        for q in(6,7,8):
            mx=(xx-(d-sgn*q)*nx).astype(np.float32); my=(yy-(d-sgn*q)*ny).astype(np.float32); s=s+cv2.remap(im.astype(np.float32),mx,my,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
        acc.append(s/3)
    w=((d+4)/8).clip(0,1)[...,None]; fill=acc[0]*(1-w)+acc[1]*w
    near_p=(xx-6*abs(nx)-6<px+1)[...,None]          # there the left side is the pillar: take the open side only
    fill=np.where(near_p,acc[0],fill)
    # never brighter than what stood there
    res[m]=np.minimum(fill,im.astype(np.float32))[m]
    r8=np.clip(np.rint(res),0,255).astype(np.uint8); diff=np.abs(r8.astype(int)-im).max(2)
    e2=max(30,end-6); X=(px+U[:e2]*np.cos(th)+path_q[:e2]*nx0).astype(np.float32)[None]; Y=(py+U[:e2]*np.sin(th)+path_q[:e2]*ny0).astype(np.float32)[None]
    hp=lambda z:cv2.remap(z-cv2.GaussianBlur(z,(0,0),4),X,Y,cv2.INTER_LINEAR)[0][8:]
    rx=hp(r8.max(2).astype(np.float32)); bx=hp(g)
    rep.append(dict(f=k,deg=round(float(np.degrees(th)),2),score=round(best[0],2),len=int(end),end=[round(float(x[end]),1),round(float(y[end]),1)],changed=int((diff>0).sum()),outside=int(((diff>0)&~band).sum()),in_protected=int(((diff>0)&prot).sum()),line_before=round(float(bx.mean()),2),line_after=round(float(rx.mean()),2),worst_after=round(float(np.convolve(rx,np.ones(12)/12,'valid').max()),2),bow=round(float(np.abs(path_q).max()),1)))
    cv2.imwrite(f'{out}/{k:03d}.png',r8); cv2.imwrite(f'{out}/mask/{k:03d}.png',(m*255).astype(np.uint8))
json.dump(rep,open(out+'/erase.json','w'))
print('worst line left',max(r['worst_after'] for r in rep),'min before',min(r['line_before'] for r in rep));print(len(rep),'frames; outside max',max(r['outside'] for r in rep),'protected max',max(r['in_protected'] for r in rep))
for r in rep[::8]: print(r)
