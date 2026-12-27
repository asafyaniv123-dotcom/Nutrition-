import sys; sys.path.insert(0,'.')
from scene import *
az,el=math.radians(48),math.radians(13); S=2.3; N=760
for p in R:
    reset(N,N,64); M=mats(); lights(); plate(p,0,M['P'],M['A']); cam(az,el,S,(0,0,0)); out(f'pl/p{p}.png')
# the sleeve end, from the hole outwards; the shaft and collar, up to 0
reset(N,N,64); M=mats(); lights(); lathe([(0,.108),(.50,.108),(.53,.085),(.53,.001)],[M['S'],M['S'],M['S']]); cam(az,el,S,(0,0,0)); out('pl/end.png')
reset(N,N,64); M=mats(); lights(); lathe([(-1.6,.06),(-.13,.06),(-.13,.15),(-.11,.17),(-.02,.17),(0,.15),(0,.001)],[M['S'],M['K'],M['K'],M['K'],M['K'],M['K']]); cam(az,el,S,(0,0,0)); out('pl/shaft.png')
