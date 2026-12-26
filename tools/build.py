"""Build the film: python3 tools/build.py out/film.mp4 [crf]

Every shot is rendered by its own process, several at a time, and kept in out/.cache.
A shot is drawn again only when its code, its voice lines or its length change, so after a small
edit the whole film is ready in seconds. Needs node, ffmpeg and a plain Python 3.
JOBS=4 python3 tools/build.py ... renders four shots at a time.
"""
import concurrent.futures as cf
import hashlib
import json
import os
import pathlib
import re
import subprocess
import sys
import time

ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, CACHE, AUDIO = ROOT/'src', ROOT/'out/.cache', ROOT/'assets/audio'
FPS = 24


def run(*cmd, **kw):
    return subprocess.run([str(c) for c in cmd], cwd=ROOT, check=True, **kw)


def fingerprint(timeline):
    """changes when a shot, a spoken line or a sound cue moves"""
    return hashlib.md5(json.dumps(json.loads(json.dumps(timeline), parse_float=lambda f: round(float(f), 3))).encode()).hexdigest()


def shot_keys(timeline, crf):
    """one name per shot that changes when anything the shot depends on changes"""
    voice = json.loads((ROOT/'assets/voice/voice.json').read_text())
    files = sorted(SRC.glob('shots/*.js'))
    home = {name: f for f in files for name in re.findall(r"add\(\s*'(\w+)'", f.read_text())}
    engine = b''.join(f.read_bytes() for f in sorted([*SRC.glob('*.js'), *SRC.glob('cast/*.js')]) if f.name != 'board.js')
    keys = {}
    for s in timeline['shots']:
        # the last scenes show moments of earlier shots again, so they depend on all of them
        own_file = home.get(s['id'])  # None: not drawn yet, the shot shows its name
        replays = own_file and 'ART.replay' in own_file.read_text()
        code = b''.join(f.read_bytes() for f in files) if replays else own_file.read_bytes() if own_file else b''
        lines = voice if replays else [voice[l['id']] for l in s['lines']]
        own = {k: v for k, v in s.items() if k not in ('t0', 'cues')}
        keys[s['id']] = hashlib.md5(engine + code + crf.encode() + json.dumps([own, lines]).encode()).hexdigest()[:10]
    return keys


def render(job):
    name, first, count, out, crf = job
    part = out.with_suffix('.part.mp4')
    run('node', 'src/render.js', 'mp4', part, first, first + count, crf, stdout=subprocess.DEVNULL)
    part.rename(out)


def sound(timeline):
    """the finished soundtrack if it belongs to this timeline, otherwise a new mix"""
    note = AUDIO/'soundtrack.json'
    if note.exists() and json.loads(note.read_text())['timeline'] == fingerprint(timeline):
        return AUDIO/'soundtrack.m4a', ['-c:a', 'copy'], 'finished soundtrack'
    cues = {c['s'] for s in timeline['shots'] for c in s['cues']}
    missing = sorted(c for c in cues if not (AUDIO/f'sfx/{c}.wav').exists())
    if missing:
        run(sys.executable, 'tools/sfx.py', *missing, stdout=subprocess.DEVNULL)
    mix = CACHE/'mix.wav'
    info = run(sys.executable, 'tools/mix.py', mix, 0, timeline['total'], capture_output=True, text=True).stdout.strip()
    # Apple's encoder keeps the peaks where they are, the one inside ffmpeg may overshoot
    has_apple = ' aac_at ' in run('ffmpeg', '-hide_banner', '-encoders', capture_output=True, text=True).stdout
    return mix, ['-c:a', 'aac_at' if has_apple else 'aac', '-b:a', '256k'], info or 'new mix'


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    out, crf, start = pathlib.Path(sys.argv[1]).resolve(), (sys.argv[2:] or ['17'])[0], time.time()
    CACHE.mkdir(parents=True, exist_ok=True)
    out.parent.mkdir(parents=True, exist_ok=True)
    run('node', 'src/render.js', 'info', 'assets/timeline.json', stdout=subprocess.DEVNULL)
    timeline = json.loads((ROOT/'assets/timeline.json').read_text())
    keys = shot_keys(timeline, crf)
    jobs = [
        (s['id'], round(s['t0']*FPS), round(s['dur']*FPS), CACHE/f"{s['id']}-{keys[s['id']]}.mp4", crf)
        for s in timeline['shots']
    ]
    todo = sorted((j for j in jobs if not j[3].exists()), key=lambda j: -j[2])  # long ones first
    with cf.ThreadPoolExecutor(int(os.environ.get('JOBS') or max(2, (os.cpu_count() or 4)*2//3))) as pool:
        for n, job in enumerate(pool.map(lambda j: (render(j), j)[1], todo), 1):
            print(f'\r{n} of {len(todo)} shots', end='', flush=True)
    for old in set(CACHE.glob('*.mp4')) - {j[3] for j in jobs}:
        old.unlink()
    (CACHE/'list.txt').write_text(''.join(f"file '{j[3].name}'\n" for j in jobs))
    audio, codec, info = sound(timeline)
    run(
        'ffmpeg', '-v', 'error', '-y', '-f', 'concat', '-safe', '0', '-i', CACHE/'list.txt', '-i', audio,
        '-map', '0:v', '-map', '1:a', '-c:v', 'copy',
        '-bsf:v', 'h264_metadata=colour_primaries=1:transfer_characteristics=1:matrix_coefficients=1',
        *codec, '-map_metadata', '-1', '-movflags', '+faststart', out,
    )
    print(
        f"\r{len(todo)} of {len(jobs)} shots rendered, {timeline['total']:.2f} s of film, "
        f'{out.stat().st_size/1e6:.0f} MB, built in {time.time() - start:.0f} s, sound: {info}'
    )


if __name__ == '__main__':
    main()
