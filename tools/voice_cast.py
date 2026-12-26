"""Design one original voice per character from the description in script.json. No real person's voice is used.
usage: voice_cast.py <voice dir> <roles, e.g. N,D> <seeds, e.g. 1,2,3> -> <voice dir>/cast/N_1.wav ..."""
import json, sys, time, pathlib, numpy as np, soundfile as sf, mlx.core as mx
from mlx_audio.tts.utils import load
A = pathlib.Path(__file__).resolve().parent
V = pathlib.Path(sys.argv[1])
who = sys.argv[2].split(',')
seeds = [int(s) for s in sys.argv[3].split(',')]
S = json.loads((A.parent/'script.json').read_text())
(V/'cast').mkdir(parents=True, exist_ok=True)
t0 = time.time()
m = load(str(V/'voxcpm2'))
print('load %.1fs' % (time.time() - t0), flush=True)
for w in who:
    c = S['cast'][w]
    for s in seeds:
        mx.random.seed(s)
        t = time.time()
        r = next(m.generate(text=c['ref'], instruct=c['design'], inference_timesteps=10, cfg_value=2.0))
        a = np.array(r.audio).astype('float32').reshape(-1)
        sf.write(V/'cast'/f'{w}_{s}.wav', a, r.sample_rate)
        print(
            f'{w}_{s}: {len(a)/r.sample_rate:.1f}s audio in {time.time()-t:.1f}s, peak {abs(a).max():.2f}',
            flush=True
        )
