#!/usr/bin/env python3
"""python3 dev/voices/breath.py [file.mp3 ...]: how much of each line is voiced, whispered ones first (all of public/snd/voice without a name).
The first number is the share of loud moments with a real tone in them: a clear line has .9 or more, a whispered one .5 to .85 (many s and sh sounds also lower it). The second is hiss against tone in dB: above -15 sounds breathy, but shouting and the loudspeaker do too.
The user wants no whispering anywhere: quiet lines are spoken softly in a full voice. Needs numpy and pyworld."""
import glob, os, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
import numpy as np, pyworld as pw
def breath(f):
    b = subprocess.run(['ffmpeg', '-v', 'error', '-i', f, '-ac', '1', '-ar', '16000', '-f', 'f32le', '-'], capture_output=True).stdout
    x = np.frombuffer(b, np.float32).astype(float); f0, t = pw.harvest(x, 16000, f0_floor=60, f0_ceil=600); low = np.zeros(len(t)); high = np.zeros(len(t))
    for i, c in enumerate((t * 16000).astype(int)):
        w = x[max(0, c - 320):c + 320]
        if len(w) == 640: s = np.abs(np.fft.rfft(w * np.hanning(640))) ** 2; low[i] = s[3:48].sum(); high[i] = s[100:280].sum()
    loud = low > low.max() * .03; tone = pw.d4c(x, f0, t, 16000, threshold=.85)[:, 20] <= .95
    return f, tone[loud].mean(), np.median(10 * np.log10((high[loud] + 1e-9) / (low[loud] + 1e-9)))
if __name__ == '__main__':
    F = sys.argv[1:] or glob.glob(os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../public/snd/voice/*.mp3'))
    with ProcessPoolExecutor() as p:
        for f, v, h in sorted(p.map(breath, F, chunksize=8), key=lambda r: r[1]): print(f'{v:.2f} {h:4.0f}', os.path.basename(f))
