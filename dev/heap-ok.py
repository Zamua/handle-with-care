"""python3 dev/heap-ok.py out: may this build go to the test address? Played to the end, no errors, and the first second free and bright enough"""
import subprocess, sys, numpy as np
from PIL import Image
o = sys.argv[1]; L = open(o + '/look.txt').read(); bad = []
if 'errors 0' not in L or 'PAGE ERROR' in L or '\n404' in L: bad.append('errors')
if L.count('"won":true') < 2: bad.append('the last fight not won twice')
if 'mode end' not in L or ' finished' not in L or 'false at try' in L or 'NOT over' in L: bad.append('not played to the end')
subprocess.run(['ffmpeg', '-y', '-v', 'error', '-ss', '0.3', '-i', o + '/play.mp4', '-frames:v', '1', o + '/first.png'], check=True)
a = np.asarray(Image.open(o + '/first.png').convert('L'), float); h, w = a.shape; g, r = a[int(h * .55):int(h * .97), int(w * .05):int(w * .72)].mean(), a[int(h * .45):int(h * .6), int(w * .72):].mean()
print('first picture: ground %.1f, right side %.1f (round 3: 31, 29)' % (g, r))
if g < 42 or r < 38: bad.append('first picture too dark')
print('NOT OK: ' + ', '.join(bad) if bad else 'OK'); sys.exit(bool(bad))
