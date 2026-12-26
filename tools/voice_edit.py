"""Cut, speed up and level the chosen takes; write lip shapes per frame and word times.
usage: voice_edit.py <voice dir> [line ids]  -> assets/voice/Lxx.wav + voice.json"""
import json, sys, pathlib, subprocess, numpy as np, soundfile as sf
from scipy.signal import resample_poly, butter, sosfiltfilt
A = pathlib.Path(__file__).resolve().parent
V = pathlib.Path(sys.argv[1])
O = A.parent/'assets/voice'
S = json.loads((A.parent/'script.json').read_text())
FPS = 24
# the best take of every line, chosen with voice_check.py
PICK = """
    L01_1 L02_4 L03_1 L04_2 L05_2 L06_2 L07_2 L08_3 L09_2 L10_1 L11_2 L12_1 L13_1 L14_2
    L15_1 L16_2 L17_2 L18_2 L19_1 L20_2 L21_2 L22_1 L23_1 L24_1 L25_2 L27_1 L28_1 L29_1
    L30_2 L31_2 L32_2 L33_1 L34_2 L35_1 L36_1 L37_1 L38_2 L39_3 L40_3 L41_2 L42_1 L43_1
    L44_2
"""
PICK = dict(p.split('_') for p in PICK.split())
SPEED = {'N': 1.17, 'D': 1.04, 'S': 1.04, 'E': 1.06, 'J': 1.06, 'H': 1.08, 'T': 1.06, 'Q': 1.0, 'R': 1.0}
from mlx_audio.stt.utils import load_model
import mlx.core as mx
m = load_model(str(V/'whisper'))
ONLY = sys.argv[2:]
out = json.loads((O/'voice.json').read_text()) if ONLY else {}
for l in S['lines']:
    if ONLY and l['id'] not in ONLY:
        continue
    i = l['id']
    x, sr = sf.read(V/'takes'/f'{i}_{PICK[i]}.wav')
    x = x if x.ndim == 1 else x.mean(1)
    h = int(sr*.01)
    e = np.array([np.sqrt(np.mean(x[k:k+h*2]**2)) for k in range(0, len(x) - h*2, h)])
    th = e.max()*.035
    on = np.where(e > th)[0]
    a, b = max(0, on[0]*h - int(.03*sr)), min(len(x), on[-1]*h + int((.32 if i == 'L09' else .12)*sr))
    x = x[a:b]
    # shorten pauses that are too long, keep the comic ones natural
    e = np.array([np.sqrt(np.mean(x[k:k+h*2]**2)) for k in range(0, len(x) - h*2, h)])
    q = e < th
    keep = np.ones(len(x), bool)
    k = 0
    MAXP = .29 if l['who'] == 'N' else .33
    while k < len(q):
        if q[k]:
            j = k
            while j < len(q) and q[j]:
                j += 1
            if (j - k)*.01 > MAXP:
                c = int((k + j)/2*h)
                w = int(((j - k)*.01 - MAXP)*sr/2)
                keep[c-w:c+w] = False
            k = j
        k += 1
    y = x[keep]
    cut = np.where(np.diff(keep.astype(int)) == -1)[0]
    f = np.linspace(0, 1, int(.012*sr))
    y[:len(f)] *= f
    y[-int(.06*sr):] *= np.linspace(1, 0, int(.06*sr))
    tmp = O/f'{i}.tmp.wav'
    sf.write(tmp, y, sr)
    sp = {'L27': 1.25, 'L41': 1.2}.get(i, SPEED[l['who']])
    # faster, but at the same pitch
    speed = f'highpass=f=70,atempo={sp}'
    subprocess.run(
        ['ffmpeg', '-v', 'error', '-y', '-i', tmp, '-af', speed, '-ar', '48000', '-ac', '1', O/f'{i}.wav'], check=True
    )
    tmp.unlink()
    y, sr = sf.read(O/f'{i}.wav')
    e = np.sqrt(np.mean(y[np.abs(y) > .01]**2))
    y = y*(10**(-19/20)/e)
    pk = np.abs(y).max()
    y = np.tanh(y/max(pk, .9)*1.15)*.86 if pk > .9 else y
    sf.write(O/f'{i}.wav', y, sr, subtype='PCM_16')
    z = resample_poly(y, 1, 3).astype('float32')
    r16 = 16000
    n = int(np.ceil(len(z)/r16*FPS))
    o, w = [], []
    lo = sosfiltfilt(butter(4, [250, 1000], 'band', fs=r16, output='sos'), z)
    hi = sosfiltfilt(butter(4, [1700, 3200], 'band', fs=r16, output='sos'), z)
    vo = sosfiltfilt(butter(4, [90, 3500], 'band', fs=r16, output='sos'), z)
    for k in range(n):
        s = slice(int((k - .35)*r16/FPS) if k else 0, int((k + 1.15)*r16/FPS))
        g = lambda u: float(np.sqrt(np.mean(u[s]**2) + 1e-12))
        o.append(g(vo))
        w.append(g(hi)/(g(lo) + 1e-6))
    o = np.array(o)
    o = np.clip((o/np.percentile(o, 92) - .10)/.85, 0, 1)**.8
    w = np.array(w)
    act = o > .15
    md, dv = np.median(w[act]), np.std(np.log(w[act] + 1e-6)) + .1
    w = np.clip(np.log(w + 1e-6) - np.log(md + 1e-6), -1.6*dv, 1.6*dv)/(1.6*dv)
    ws = []
    if l['who'] != 'T':
        g = m.generate(mx.array(z), word_timestamps=True, language='en')
        for sgm in g.segments:
            ws += [[q['word'].strip(), round(q['start'], 2), round(q['end'], 2)] for q in (sgm.get('words') or [])]
    out[i] = dict(
        who=l['who'],
        dur=round(len(y)/sr, 3),
        o=[round(float(v), 2) for v in o],
        w=[round(float(v), 2) for v in w],
        words=ws,
        sub=l.get('sub', '')
    )
    print(i, l['who'], out[i]['dur'], ' '.join(f'{a}@{b}' for a, b, _ in ws), flush=True)


(O/'voice.json').write_text(json.dumps(out, ensure_ascii=False))
print('total', round(sum(v['dur'] for v in out.values()), 1))
