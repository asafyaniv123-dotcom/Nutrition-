import sys; sys.path.insert(0,'.')
from scene import *
# one disc face on, a flat cap so a number can stand on it
reset(440,440,64); M=mats(); lights(); r=.98;e=.05;w=.02;a=r*.82;t=.2
prof=[(0,.01),(0,r-e)]+q(e,r-e,e,180,90)+q(t-e,r-e,e,90,0); i0=len(prof)
prof+=[(t,a+w),(t-.014,a+w*.6),(t-.014,a-w*.6),(t,a-w)]+q(t-.03,a-w-.03,.03,0,-70,5)+[(t-.04,a-w-.10),(t-.04,.0005)]
ms=[M['P']]*(len(prof)-1)
for k in (i0,i0+1,i0+2): ms[k]=M['A']
lathe(prof,ms); cam(math.radians(90),0,2.06*r,(0,0,0)); out('pl/face.png')

# dumbbell
s=reset(760,760,64); M=mats(); lights()
for x in (-.62,.62):
    r=.52;e=.06;L=.30
    q=lambda cx,cy,rr,a0,a1,n=7:[(cx+rr*math.cos(math.radians(a0+(a1-a0)*i/n)),cy+rr*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
    prof=[(-L,.001),(-L,.28),(-L+.012,.30),(-L+.012,.335),(-L,.355),(-L,r-e)]+q(-L+e,r-e,e,180,90)+q(L-e,r-e,e,90,0)+[(L,.355),(L-.012,.335),(L-.012,.30),(L,.28),(L,.001)]
    n=len(prof); ms=[M['P']]*(n-1)
    for k in (1,2,3,n-5,n-4,n-3): ms[k]=M['A']
    lathe(prof,ms,x)
lathe([(-.4,.085),(-.2,.1),(0,.108),(.2,.1),(.4,.085)],M['S'])
cam(math.radians(38),math.radians(16),2.5,(0,0,0)); out('pl/bell.png')
# stack
s=reset(760,760,64); M=mats(); lights()
def box(c,d,m,b=.03):
    bpy.ops.mesh.primitive_cube_add(size=1,location=c); o=bpy.context.object; o.scale=d; bpy.ops.object.transform_apply(scale=True)
    o.data.materials.append(m); k=o.modifiers.new('b','BEVEL'); k.width=b; k.segments=5
    for p in o.data.polygons:p.use_smooth=True
    o.modifiers.new('w','WEIGHTED_NORMAL')
for i in range(8):
    z=-.80+i*.205; box((0,0,z+(.13 if i>4 else 0)),(1.05,.62,.18),M['P'])
for x in (-.28,.28):
    bpy.ops.mesh.primitive_cylinder_add(radius=.045,depth=2.5,location=(x,0,.12)); bpy.context.object.data.materials.append(M['S']); [setattr(p,'use_smooth',True) for p in bpy.context.object.data.polygons]
bpy.ops.mesh.primitive_cylinder_add(radius=.035,depth=.5,location=(0,-.42,.02),rotation=(math.pi/2,0,0)); bpy.context.object.data.materials.append(M['A'])
bpy.ops.mesh.primitive_uv_sphere_add(radius=.075,location=(0,-.68,.02)); bpy.context.object.data.materials.append(M['A']); [setattr(p,'use_smooth',True) for p in bpy.context.object.data.polygons]
cam(math.radians(-32),math.radians(16),2.9,(0,0,.08)); out('pl/stack.png')
