"""Look for mistakes in a finished film: python3 tools/check.py out/film.mp4 [folder for the sheets]

The model that makes the film cannot watch or hear it, so it measures: format, loudness, single frames that
pop, long still stretches, uncovered borders, black first frames. It also writes two kinds of contact sheet
to look at: a frame every half second, and the first, second and last frame of every shot.
Needs ffmpeg, numpy and pillow.
"""
import json
import pathlib
import re
import subprocess
import sys
from concurrent.futures import ProcessPoolExecutor

import numpy as np
from PIL import Image, ImageDraw

ROOT = pathlib.Path(__file__).resolve().parent.parent
SHOTS = json.loads((ROOT/'assets/timeline.json').read_text())['shots']
FPS = 24


def frames(film, w, h, colour=False, fps=None):
    """all frames of the film, one after the other, as small arrays"""
    n = w*h*(3 if colour else 1)
    vf = (f'fps={fps},' if fps else '') + f'scale={w}:{h}:flags=area'
    cmd = ['ffmpeg', '-v', 'error', '-i', film, '-vf', vf, '-pix_fmt', 'rgb24' if colour else 'gray', '-f', 'rawvideo', '-']
    pipe = subprocess.Popen(cmd, stdout=subprocess.PIPE).stdout
    while len(raw := pipe.read(n)) == n:
        yield np.frombuffer(raw, np.uint8).reshape((h, w, 3) if colour else (h, w))


def where(t):
    s = next((s for s in reversed(SHOTS) if t >= s['t0'] - 1e-4), SHOTS[0])
    return f"{s['id']} at {t - s['t0']:.2f} s"


def container(film, _):
    show = 'stream=codec_name,width,height,pix_fmt,r_frame_rate,nb_frames,sample_rate,channels:format=duration,size'
    out = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', show, '-of', 'default=nw=1', film], capture_output=True, text=True)
    return ['format: ' + ' '.join(out.stdout.split())]


def loudness(film, _):
    cmd = ['ffmpeg', '-hide_banner', '-nostats', '-i', film, '-vn', '-af', 'ebur128=peak=true', '-f', 'null', '-']
    log = subprocess.run(cmd, capture_output=True, text=True).stderr
    i, r, p = (re.findall(k + r':\s+(-?[\d.]+)', log)[-1] for k in ('I', 'LRA', 'Peak'))
    return [f'sound: {i} LUFS (wanted -14), true peak {p} dB (at most -1), range {r} LU']


def pops(film, _):
    """a frame unlike both neighbours while the neighbours look alike; stretches where nothing moves"""
    a = np.stack(list(frames(film, 320, 180))).astype(np.int16)
    step = np.array([np.abs(a[i] - a[i - 1]).mean() for i in range(1, len(a))])
    over = np.array([np.abs(a[i + 1] - a[i - 1]).mean() for i in range(1, len(a) - 1)])
    out = [f'{len(a)} frames']
    for i in range(1, len(a) - 1):
        change = min(step[i - 1], step[i])
        if change > 5 and over[i - 1] < .45*change:
            out.append(f'single frame pops: {where(i/FPS)}')
    still = 0
    for i, v in enumerate(step, 1):
        if v >= .12 and still >= 14:
            out.append(f'nothing moves for {still/FPS:.2f} s before {where(i/FPS)}')
        still = still + 1 if v < .12 else 0
    return out


def borders(film, _):
    """a dark strip along one side that the picture next to it does not have"""
    hits, fps = {}, 8
    for n, a in enumerate(frames(film, 960, 540, fps=fps)):
        a = a.astype(float)
        for side, m in (('left', a.T), ('right', a.T[::-1]), ('top', a), ('bottom', a[::-1])):
            edge, inner = m[:2].mean(0), m[5:11].mean(0)
            if ((inner - edge > 26) & (edge < 40)).mean() > .3:
                hits.setdefault((where(n/fps).split()[0], side), []).append(n/fps)
    return [f'look at the {side} border: {where(v[0])} ({len(v)} samples)' for (_, side), v in hits.items()] or ['borders covered']


def cuts(film, folder):
    """first, second and last frame of every shot"""
    w, h, want, light = 320, 180, {}, {}
    for k, s in enumerate(SHOTS):
        a = round(s['t0']*FPS)
        for j, f in enumerate((a, a + 1, a + round(s['dur']*FPS) - 1)):
            want.setdefault(f, []).append((k, j))
    rows = (len(SHOTS) + 2)//3
    sheet = Image.new('RGB', (3*(3*w + 12), rows*(h + 16)), '#222')
    pen = ImageDraw.Draw(sheet)
    for n, a in enumerate(frames(film, w, h, colour=True)):
        for k, j in want.get(n, []):
            x, y = k//rows*(3*w + 12), k % rows*(h + 16)
            sheet.paste(Image.fromarray(a), (x + j*w, y + 14))
            pen.text((x + 4, y + 1), SHOTS[k]['id'], fill='white')
            light[k, j] = a.mean()
    sheet.save(folder/'cuts.png')
    dark = [SHOTS[k]['id'] for k in range(len(SHOTS)) if light[k, 0] < 12 or light[k, 0] < .5*light[k, 1]]
    return [f'first frame is dark: {d}' for d in dark] or ['first frames fine']


def overview(film, folder):
    """a frame every half second"""
    w, h, cols, rows = 480, 270, 6, 6
    small = list(frames(film, w, h, colour=True, fps=2))
    for k in range(0, len(small), cols*rows):
        sheet = Image.new('RGB', (cols*w, rows*h))
        for i, a in enumerate(small[k:k + cols*rows]):
            sheet.paste(Image.fromarray(a), (i % cols*w, i//cols*h))
        sheet.save(folder/f'overview_{k//(cols*rows) + 1}.png')
    return [f'sheets to look at: {folder}']


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    film = sys.argv[1]
    folder = pathlib.Path(sys.argv[2] if len(sys.argv) > 2 else ROOT/'out/check')
    folder.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor() as pool:
        for job in [pool.submit(f, film, folder) for f in (container, loudness, pops, borders, cuts, overview)]:
            print('\n'.join(job.result()))
