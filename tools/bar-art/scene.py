# The porcelain bar of the set screen (assets/fit/bar). Python 3.11 with bpy 5.0.1: mkdir pl; python discs.py; python gear.py,
# then the pngs to webp: discs, shaft, end 560px, bell and stack 420, face 200. The placing is plateArtHTML in the app.
import bpy, math, sys, time
from mathutils import Vector
def reset(w,h,samples=48):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s=bpy.context.scene; s.render.engine='CYCLES'; s.cycles.device='CPU'; s.cycles.samples=samples; s.cycles.use_denoising=True
    s.render.film_transparent=True; s.render.resolution_x=w; s.render.resolution_y=h; s.render.image_settings.color_mode='RGBA'
    s.view_settings.view_transform='Standard'; s.render.threads_mode='FIXED'; s.render.threads=4
    wd=bpy.data.worlds.new('w'); s.world=wd; wd.use_nodes=True; b=wd.node_tree.nodes['Background']; b.inputs[0].default_value=(.93,.91,.88,1); b.inputs[1].default_value=.55
    return s
def mat(n,c,rough=.35,metal=0,coat=.3):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*c,1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.2
    return m
def lathe(prof,m,x=0,seg=160):
    # prof: list of (axial, radius); axis = X. m per segment
    v=[];f=[];mi=[]
    n=len(prof)
    for i in range(seg):
        a=2*math.pi*i/seg
        for (d,r) in prof: v.append((d,r*math.cos(a),r*math.sin(a)))
    for i in range(seg):
        j=(i+1)%seg
        for k in range(n-1):
            f.append((i*n+k,i*n+k+1,j*n+k+1,j*n+k)); mi.append(k)
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f); me.update()
    o=bpy.data.objects.new('l',me); bpy.context.collection.objects.link(o); o.location.x=x
    ms=m if isinstance(m,list) else [m]*(n-1)
    u=[]
    for q in ms:
        if q not in u: u.append(q); me.materials.append(q)
    for p in me.polygons: p.material_index=u.index(ms[mi[p.index]]); p.use_smooth=True
    bpy.context.view_layer.objects.active=o; o.select_set(True)
    bpy.ops.object.modifier_add(type='EDGE_SPLIT') if False else None
    b=o.modifiers.new('b','BEVEL'); b.width=.004; b.segments=2; b.limit_method='ANGLE'; b.angle_limit=.6
    w=o.modifiers.new('w','WEIGHTED_NORMAL'); w.keep_sharp=False
    return o
# radius and thickness by weight (metres-ish, drawn so a 1.25 is still an object)
R={25:.98,20:.90,15:.80,10:.69,5:.56,2.5:.45,1.25:.37}
T={25:.25,20:.225,15:.20,10:.18,5:.15,2.5:.125,1.25:.11}
def plate(p,x,M,acc):
    r=R[p];t=T[p];h=.115
    g=.028   # dish depth
    a=r*.80; b=max(h+.10,r*.36)
    # soft lips: every edge is a quarter turn
    def q(cx,cy,rr,a0,a1,n=7): return [(cx+rr*math.cos(math.radians(a0+(a1-a0)*i/n)),cy+rr*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
    e=min(.045,t*.3); w=.026*(r/.98)**.5
    prof=[(0,h),(0,r-e)]+q(e,r-e,e,180,90)+q(t-e,r-e,e,90,0)
    i0=len(prof); prof+=[(t,a+w),(t-.014,a+w*.6),(t-.014,a-w*.6),(t,a-w)]
    if a-b>.2:
        prof+=q(t-.03,a-w-.03,.03,0,-70,5)+[(t-g-.012,max(a-w-.11,b+.02)),(t-g-.012,min(b+.10,max(a-w-.11,b+.02)))]+q(t-.03,b+.03,.03,-70+140,0,1)[-1:]+[(t,b),(t,h+.02),(t-.02,h),(0,h)]
    else: prof+=q(t-.02,a-w-.02,.02,0,-70,5)+[(t-.02,a-w-.05),(t-.02,b),(t-.02,h),(0,h)]
    ms=[M]*(len(prof)-1)
    for k in (i0,i0+1,i0+2): ms[k]=acc
    return lathe(prof,ms,x)
def lights(scale=1):
    def ar(loc,size,e,c=(1,1,1),tgt=(0,0,0)):
        l=bpy.data.lights.new('a','AREA'); l.size=size; l.energy=e; l.color=c
        o=bpy.data.objects.new('a',l); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
    ar((-1.0,-3.5,5.5),2.6,235,(1,.97,.92)); ar((5,-2.5,4.2),2.2,215,(1,.98,.95)); ar((-4,-2,-1),3,25)
def cam(az,el,scale,tgt):
    c=bpy.data.cameras.new('c'); c.type='ORTHO'; c.ortho_scale=scale
    o=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(o)
    d=Vector((math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)))
    o.location=Vector(tgt)+d*12; o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o
def mats():
    return dict(P=mat('porc',(.90,.875,.835),.42,0,.35),A=mat('amb',(.83,.40,.07),.4,0,.3),S=mat('steel',(.62,.60,.57),.3,.85,0),K=mat('collar',(.74,.71,.67),.35,.6,.2))
def bar_side(M,x0,length,plates,gap):
    lathe([(x0-1.2,0.001),(x0-1.2,.058),(x0-.12,.058),(x0-.12,.17),(x0,.17),(x0,.108),(x0+length,.108),(x0+length,.001)],[M['S'],M['S'],M['K'],M['K'],M['K'],M['S'],M['S']])
    x=x0+.02
    for p in plates: plate(p,x,M['P'],M['A']); x+=T[p]+gap
    return x
def out(f):
    t=time.time(); bpy.context.scene.render.filepath=f; bpy.ops.render.render(write_still=True); print('done',f,round(time.time()-t,1),flush=True)
