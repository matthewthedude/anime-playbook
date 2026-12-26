"""Record several takes of every line in the designed voice of its character.
usage: voice_takes.py <voice dir> <N=1,D=2,...cast seed per role> <seeds> [only line ids]"""
import json, sys, time, pathlib, shutil, numpy as np, soundfile as sf, mlx.core as mx
from mlx_audio.tts.utils import load
A = pathlib.Path(__file__).resolve().parent
V = pathlib.Path(sys.argv[1])
pick = dict(p.split('=') for p in sys.argv[2].split(','))
seeds = [int(s) for s in sys.argv[3].split(',')]
only = set(sys.argv[4].split(',')) if len(sys.argv) > 4 else None
S = json.loads((A.parent/'script.json').read_text())
m = load(str(V/'voxcpm2'))
(V/'takes').mkdir(exist_ok=True)
for l in sorted(S['lines'], key=lambda l: (l['who'], l['id'])):
    if l['who'] not in pick or (only and l['id'] not in only):
        continue
    for s in seeds:
        if shutil.disk_usage('/').free < 7e8:
            sys.exit('stopped: less than 0.7 GB of disk left')
        out = V/'takes'/f"{l['id']}_{s}.wav"
        mx.random.seed(1000*s + int(l['id'][1:]))
        t = time.time()
        r = next(
            m.generate(
                text=l['text'],
                instruct=l.get('style') or None,
                ref_audio=str(V/'cast'/f"{l['who']}_{pick[l['who']]}.wav"),
                inference_timesteps=10,
                cfg_value=2.0,
                max_tokens=140
            )
        )
        a = np.array(r.audio).astype('float32').reshape(-1)
        sf.write(out, a, r.sample_rate)
        print(f"{out.stem} {l['who']} {len(a)/r.sample_rate:.1f}s in {time.time()-t:.1f}s", flush=True)
