"""Compare two renders frame by frame: python3 tools/same.py old.mp4 new.mp4

Shows which shots changed, so an edit in one place cannot quietly break another one. Needs ffmpeg and numpy.
"""
import json
import pathlib
import subprocess
import sys

import numpy as np

SHOTS = json.loads((pathlib.Path(__file__).resolve().parent.parent/'assets/timeline.json').read_text())['shots']
W, H, FPS = 192, 108, 24


def frames(film):
    cmd = ['ffmpeg', '-v', 'error', '-i', film, '-vf', f'scale={W}:{H}', '-pix_fmt', 'gray', '-f', 'rawvideo', '-']
    pipe = subprocess.Popen(cmd, stdout=subprocess.PIPE).stdout
    while len(raw := pipe.read(W*H)) == W*H:
        yield np.frombuffer(raw, np.uint8).astype(float)


if __name__ == '__main__':
    if len(sys.argv) != 3:
        sys.exit(__doc__)
    a, b = (list(frames(f)) for f in sys.argv[1:])
    print(len(a), 'and', len(b), 'frames')
    diff = np.array([np.abs(p - q).mean() for p, q in zip(a, b)])
    for s in SHOTS:
        first = round(s['t0']*FPS)
        d = diff[first:first + round(s['dur']*FPS)]
        if len(d) and d.max() > .5:
            print(f"{s['id']:10} {(d > .5).sum()} of {len(d)} frames differ, most at {d.argmax()/FPS:.2f} s")
    print(f'mean difference {diff.mean():.3f} of 255')
