"""Transcribe and measure recorded lines: wrong words, length, pitch, silence, clipping.
usage: voice_check.py <voice dir> <cast|takes> -> writes <dir>/<kind>.json"""
import json, re, sys, pathlib, numpy as np, soundfile as sf
from scipy.signal import resample_poly
A = pathlib.Path(__file__).resolve().parent
V = pathlib.Path(sys.argv[1])
kind = sys.argv[2]
S = json.loads((A.parent/'script.json').read_text())
from mlx_audio.stt.utils import load_model
m = load_model(str(V/'whisper'))
NUM = {
    '1956':'nineteen fifty six', '2012':'twenty twelve', '20':'twenty', '150':'a hundred and fifty', '70':'seventy',
    'ai':'a i', 'ipo':'i p o', '10':'ten', '2':'two', '5':'five', '4':'four', '$20':'twenty dollars',
    '$150':'a hundred and fifty'
}


def words(t):
    t = t.lower().replace('a.i.', 'a i').replace('i.p.o.', 'i p o').replace("'", '').replace('’', '')
    w = re.findall(r'[a-z]+|\$?\d+', t)
    return ' '.join(NUM.get(x, x) for x in w).split()


def wer(a, b):
    d = list(range(len(b) + 1))
    for i, x in enumerate(a, 1):
        p, d[0] = d[0], i
        for j, y in enumerate(b, 1):
            p, d[j] = d[j], min(d[j] + 1, d[j-1] + 1, p + (x != y))
    return d[-1]/max(1, len(a))


def measure(f):
    x, sr = sf.read(f)
    x = x if x.ndim == 1 else x.mean(1)
    y = resample_poly(x, 1, sr//16000).astype('float32')
    fr, hop = 640, 160
    fr = 960
    win = np.hanning(fr)
    wa = np.correlate(win, win, 'full')[fr-1:]
    n = max(1, (len(y) - fr)//hop)
    e = np.array([np.sqrt(np.mean(y[i*hop:i*hop+fr]**2)) for i in range(n)])
    v = e > max(e.max()*0.06, 1e-4)
    on = np.where(v)[0]
    f0 = []
    for i in on[::3]:
        s = y[i*hop:i*hop+fr]
        s = (s - s.mean())*win
        a = np.correlate(s, s, 'full')[fr-1:]
        a = a/max(a[0], 1e-9)/(wa/wa[0] + 1e-6)
        lo, hi = 16000//520, 16000//65
        c = a[lo:hi]
        k = lo + int(np.where(c > 0.92*c.max())[0][0])
        while k + 1 < hi and a[k+1] > a[k]:
            k += 1
        if a[k] > 0.5:
            f0.append(16000/k)
    f0 = np.array(f0 or [0])
    gaps = np.diff(on)*hop/16000 if len(on) > 1 else np.array([0])
    return y, dict(
        dur=round(len(x)/sr, 2),
        start=round(on[0]*hop/16000, 2),
        end=round((on[-1]*hop + fr)/16000, 2),
        gap=round(float(gaps.max()), 2),
        f0=int(np.median(f0)),
        spread=round(float(np.percentile(f0, 85)/max(1, np.percentile(f0, 15))), 2),
        peak=round(float(abs(x).max()), 2),
        clip=int((abs(x) > 0.995).sum())
    )


L = {l['id']: l for l in S['lines']}
res = {}
for f in sorted((V/kind).glob('*.wav')):
    y, r = measure(f)
    key = f.stem.split('_')[0]
    want = S['cast'][key]['ref'] if kind == 'cast' else L[key]['text']
    r['who'] = key if kind == 'cast' else L[key]['who']
    if r['who'] == 'T':
        r.update(wer=None, heard='(Japanese, not checked)')
    else:
        import mlx.core as mx
        t = m.generate(mx.array(y)).text.strip()
        r.update(wer=round(wer(words(want), words(t)), 2), heard=t)
    res[f.stem] = r
    print(
        f"{f.stem:7} {r['who']} {r['end']-r['start']:5.2f}s gap {r['gap']:.2f} f0 {r['f0']:3d} spread {r['spread']:.2f} peak {r['peak']:.2f} wer {r['wer']} | {r['heard'][:90]}",
        flush=True
    )


(V/f'{kind}.json').write_text(json.dumps(res, indent=1, ensure_ascii=False))
