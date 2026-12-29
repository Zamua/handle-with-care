"""What of Big Tilly is solid, for the rules: python3 bake/tilly_ground.py -> src/places/dawn/tilly_ground.js"""
import sys, os, json; import numpy as np; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); from worldkit import noise
exec(open(os.path.dirname(os.path.abspath(__file__)) + '/tilly_isles.py').read()); L = []; ST = 2.4
for k, I in enumerate(ISLES):
    ax, az = I['a']; nx, nz = int(2 * ax / ST) + 1, int(2 * az / ST) + 1; X, Z = np.meshgrid(np.linspace(-ax, ax, nx), np.linspace(-az, az, nz), indexing='ij'); R = np.maximum(np.hypot(X / ax, Z / az), 1.); L.append(dict(a=[ax, az], n=[nx, nz], h=[int(round(v * 100)) for v in isle_h(k, X / R, Z / R).ravel()]))
from tilly import SP, IW, IU, ID
S = [[z, round(float(IW(z)), 2), round(float(IU(z)), 2), round(float(ID(z)), 2)] for _, z in SP]
open('src/places/dawn/tilly_ground.js', 'w').write('// made by bake/tilly_ground.py: the heights of the three islands in centimetres over her back, and how wide her body is along her back bone, how high and how deep (z, half width, up, down)\nexport const HZ = %s, ISLES = %s, BODY = %s;\n' % (HZ, json.dumps(L, separators=(',', ':')), json.dumps(S))); print(os.path.getsize('src/places/dawn/tilly_ground.js'))
