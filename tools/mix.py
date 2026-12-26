"""Final mix: voices + music + effects from assets/timeline.json.   usage: mix.py out.wav <from> <to> [-v]   (-v prints the levels of every line)
The whole film is always mixed once (a few seconds) and kept; a part is a slice of it, so level, ducking and limiter are the same in every render."""
import json, sys, os, pathlib, hashlib, time
from synth import *
import soundfile as sf
R = pathlib.Path(__file__).resolve().parent.parent
TF = R/'assets/timeline.json'
T = json.loads(TF.read_text())
A = R/'assets/audio'
WORK = workdir()
SCORE = A/('music.wav' if (A/'music.wav').exists() else 'music.flac')  # a new score by music.py, or the finished one
TARGET, CEIL = -14., -1.25  # LUFS of the film; true peak after the limiter in dB (measured again below)
VOICE = -15.5  # LUFS of a spoken line in the mix before the bus
MUSIC = -2.5  # dB on the score

# wanted voice-over-music in LU, 9.5 elsewhere
OVER = dict(
    title=6., demand=7., attack=7., own=7.5, oath=7.5, ipo=7.5, nudge=8.5, loop=8.5, speaks=8., left=13., fired=12.,
    five=15.
)

# reverb time, amount
ROOM = dict(
    dario=(1.7, .16), title=(1.9, .2), winter=(1.6, .1), hinton=(.8, .08), roof=(.7, .05), oath=(1.5, .12),
    temple=(2.2, .16), attention=(2.2, .16), demand=(1.2, .13), no=(1., .12), own=(1.7, .16), please=(1., .1),
    fired=(1.6, .14), attack=(1.3, .12), late=(1.6, .18), speaks=(2.2, .16), seventy=(1.4, .1)
)
CUT = {'dario', 'demand', 'own', 'attack', 'left'}  # here the echo of the voice stops dead with the picture

# dB, loud and quiet lines
LIFT = dict(
    title=1., dario=.5, left=.5, demand=1.5, attack=1., own=.5, seventy=.5, right=.5, silence=-1., winter=-.5,
    bedroom=-1., attention=-1., please=-.5, free=-.5
)

# trims on top of the automatic level
FXDB = dict(
    slam=2., boom=2., thunder=2., crash=1., blast=2., gavel=5., stamp=4., shutter=3., button=2., clunk=3., lever=2.,
    confetti=4., tick=0., pen=-5., pen_sign=-3., paper=-3., page_flip=-2., typing=-3., leather=-4., whoosh=-2.,
    whoosh_short=-3., sparkle=-3., ding=-2., card_beep=-2., cicada_loop=-3., neon_buzz=-4., heartbeat=3.
)


def warn(*a):
    print('mix.py: WARNING', *a, file=sys.stderr)


def files():
    return [
        TF,
        SCORE,
        *[R/f"assets/voice/{l['id']}.wav" for s in T['shots'] for l in s['lines']],
        *[A/f'sfx/{n}.wav' for n in sorted({c['s'] for s in T['shots'] for c in s['cues']})],
        pathlib.Path(__file__),
        pathlib.Path(__file__).with_name('synth.py')
    ]


def key():
    return hashlib.md5(
        json.dumps(
            [[str(f), f.stat().st_size, f.stat().st_mtime_ns] if f.exists() else [str(f)] for f in files()]
        ).encode()
    ).hexdigest()[:16]


def load(f):
    x, sr = sf.read(f, dtype='float64', always_2d=True)
    return x if sr == SR else resample_poly(x, SR, sr, axis=0)


def env(x, w=.02, h=480):
    """rms in dB every 10 ms"""
    e = (x**2).mean(1) if x.ndim == 2 else x**2
    c = np.concatenate([[0], np.cumsum(e)])
    k = ns(w)//2
    i = np.arange(0, len(e), h)
    a, b = np.maximum(0, i - k), np.minimum(len(e), i + k)
    return 10*np.log10((c[b] - c[a])/(b - a) + 1e-10)


def smooth(x, up, down, h=.01):
    """one pole with different speed for rising and falling"""
    a, b = np.exp(-h/up), np.exp(-h/down)
    y = np.empty_like(x)
    q = x[0]
    for i, v in enumerate(x):
        k = a if v > q else b
        q = k*q + (1 - k)*v
        y[i] = q
    return y


def curve(c, n, h=480):
    return np.interp(np.arange(n), np.arange(len(c))*h, c)


def voices(n):
    bus, out, L = np.zeros(n), np.zeros((n, 2)), []
    for s in T['shots']:
        for l in s['lines']:
            f = R/f"assets/voice/{l['id']}.wav"
            if not f.exists():
                warn('no voice file', f.name)
                continue
            x = load(f).mean(1)
            x = biq(hp(x, 85, 2), 'peak', 260, -1.5, .9)
            x = biq(x, 'peak', 3300, 2., .8)
            g = VOICE - lufs(x)
            x = x*db(np.clip(g, -12, 12))
            e = env(x, .03)
            th = -19.
            gr = -smooth(np.maximum(0, e - th)*(1 - 1/2.5), .004, .09)
            x = x*db(curve(gr, len(x)))
            x = x*db(VOICE + LIFT.get(s['id'], 0.) - lufs(x))
            i = ns(l['at']) if l['at'] > 0 else 0
            m = min(len(x), n - i)
            if m <= 0:
                continue
            bus[i:i+m] += x[:m]
            L.append((s['id'], l['id'], i, i + m))
            rt, mix = ROOM.get(s['id'], (.45, .045))
            w = verb(hp(np.concatenate([x[:m], np.zeros(ns(rt))]), 220), room(rt, .016, .55))[:m+ns(rt)]*mix
            e = ns(s['t0'] + s['dur']) - i
            q = ns(.01 if s['id'] in CUT else .4)
            if 0 < e < len(w):
                z = np.zeros(len(w))
                z[:e] = 1
                k = min(q, len(w) - e)
                z[e:e+k] = np.linspace(1, 0, k)
                w = w*z[:, None]
            mixin(out, w, i/SR)
    out += st2(bus)
    return bus, out, L


def st2(x):
    return np.stack([x, x], 1)


def effects(n, act):
    one, loops = np.zeros((n, 2)), np.zeros((n, 2))
    lib, miss = {}, set()
    for s in T['shots']:
        for c in s['cues']:
            k = c['s']
            if k not in lib:
                f = A/f'sfx/{k}.wav'
                if not f.exists():
                    if k not in miss:
                        warn(f'effect "{k}" ({s["id"]}) does not exist, skipped')
                        miss.add(k)
                    continue
                x = load(f)
                x = np.repeat(x, 2, 1) if x.shape[1] == 1 else x
                lib[k] = x*db(min(0, (-21 if k.endswith('_loop') else -14.5) - lufs_max(x)) + FXDB.get(k, 0))
            x = lib[k]
            r = float(c.get('rate') or 1)
            lp_ = k.endswith('_loop')
            d = c.get('dur')
            if r != 1:
                q = np.arange(0, len(x) - (0 if lp_ else 1), r)
                y = np.vstack([x, x[:1]])
                x = np.stack([np.interp(q, np.arange(len(y)), y[:, j]) for j in (0, 1)], 1)
            if lp_:
                m = ns(d or 2.)
                x = np.tile(x, (m//len(x) + 1, 1))[:m]
                x = fade(x, min(.12, m/SR*.25), min(.25, m/SR*.3))
            elif d and ns(d) < len(x):
                x = fade(x[:ns(d)], .0005, min(.08, d*.4))
            p = float(c.get('pan') or 0)
            v = c.get('v', 1.)
            v = 1. if v is None else float(v)
            x = x*np.array([np.cos((p + 1)*np.pi/4), np.sin((p + 1)*np.pi/4)])*2**.5 if p else x
            mixin(loops if lp_ else one, x, c['at'], v**1.3)
    return one*db(-2.*act)[:, None] + loops*db(-4.5*act)[:, None]


def split(x):
    """low / presence / rest, zero phase, they add up to the original"""
    n = len(x)
    f = np.maximum(np.fft.rfftfreq(n, 1/SR), 1)
    lo = 1/(1 + (f/230)**4)
    pr = 1/(1 + (950/f)**4)/(1 + (f/4600)**4)
    X = np.fft.rfft(x, axis=0)
    a, b = np.fft.irfft(X*lo[:, None], n, axis=0), np.fft.irfft(X*pr[:, None], n, axis=0)
    return a, b, x - a - b


def limiter(x, ceil):
    """look-ahead limiter on the 4x oversampled peak"""
    h = 48
    n = len(x)//h*h
    pk = np.abs(x).max(1)
    up = np.abs(resample_poly(x, 4, 1, axis=0)).max(1)[:len(x)*4].reshape(-1, 4).max(1)
    b = np.maximum(pk, up)[:n].reshape(-1, h).max(1)
    need = np.minimum(0, 20*np.log10(ceil/np.maximum(b, 1e-6)))
    from scipy.ndimage import minimum_filter1d
    need = minimum_filter1d(need, 7)
    q = 0.
    g = np.empty_like(need)
    k = np.exp(-1/70.)
    for i, v in enumerate(need):
        q = v if v < q else v + (q - v)*k
        g[i] = q
    g = np.convolve(np.pad(g, 2, 'edge'), np.ones(5)/5, 'valid')
    return x*db(np.interp(np.arange(len(x)), np.arange(len(g))*h + h/2, g))[:, None], g


def build(verbose=False):
    n = ns(T['total'])
    vb, vox, L = voices(n)
    mf = SCORE
    mus = np.zeros((n, 2))
    if mf.exists():
        m = load(mf)
        mus[:min(n, len(m))] = m[:n]*db(MUSIC)
        try:
            if json.loads(mf.with_suffix('.json').read_text())['timeline'] != digest(T):
                warn('the music was made for an older timeline, write it again: tools/music.py')
        except Exception as e:
            warn('cannot check the age of the music', e)
    else:
        warn('no music, run tools/music.py')
    # speech activity: on 80 ms early, bridges gaps under half a second, lets go slowly
    e = env(vb, .03)
    on = e > -42
    k = np.flatnonzero(on)
    for a, b in zip(k[:-1], k[1:]):
        on[a:b] = True if b - a <= 50 else on[a:b]
    act = np.zeros(len(e))
    act[on] = 1.
    act = np.convolve(act, np.ones(17), 'full')[8:8+len(e)] > 0
    act = smooth(act.astype(float), .045, .22)
    low, pre, rest = split(mus)
    want = np.full(len(e), 8.)
    marg = np.full(len(e), 9.)
    LV = {}
    for sid, lid, a, b in L:
        V, M = lufs(vox[a:b]), lufs(mus[a:b])
        o = OVER.get(sid, 9.5)
        d = float(np.clip(M - V + o, 5., max(14., o + 2)))
        LV[lid] = d
        want[max(0, a//480 - 8):b//480+30] = d
        marg[max(0, a//480 - 8):b//480+30] = o - .5
    want = np.convolve(np.pad(want, 6, 'edge'), np.ones(13)/13, 'valid')
    duck = act*want
    ve = np.convolve(
        np.pad(np.maximum.reduce([np.roll(env(vb, .08), q) for q in range(-14, 15, 2)]), 3, 'edge'),
        np.ones(7)/7,
        'valid'
    )
    me = env(pre + rest, .05) - duck
    extra = smooth(np.clip(me - ve + marg, 0, 9.)*act, .02, .12)
    dc = curve(duck, n)
    g1, g2, g3 = db(-dc*.72), db(-dc - 3.2*curve(act, n) - curve(extra, n)), db(-dc - curve(extra, n)*.8)
    mus = low*g1[:, None] + pre*g2[:, None] + rest*g3[:, None]
    fxs = effects(n, curve(act, n))
    mix = vox + mus + fxs
    gl = env(mix, .06)
    comp = -smooth(np.maximum(0, gl + 17.)*.35, .02, .16)
    c = curve(comp, n)
    mix = mix*db(c)[:, None]
    mix = np.tanh(mix*.9)/.9*.98 + mix*.02
    g = TARGET - lufs(mix)
    for _ in range(4):
        out, gr = limiter(mix*db(g), db(CEIL))
        l = lufs(out)
        g += TARGET - l
        if abs(l - TARGET) < .05:
            break
    k = ns(.004)
    out[-k:] *= np.linspace(1, 0, k)[:, None]
    info = dict(lufs=lufs(out), gain=g, limiter=float(gr.min()), glue=float(comp.min()))
    if verbose:
        for sid, lid, a, b in L:
            V, M, F = lufs(vox[a:b]), lufs(mus[a:b]), lufs(fxs[a:b])
            print(
                f'{sid:10}{lid}  voice {V:6.1f}  music {M:6.1f}  (duck {LV[lid]:4.1f})  voice over music {V-M:5.1f} LU   effects {F:6.1f}'
            )
    return out.astype('float32'), info, (vox, mus, fxs, db(c + g))


if __name__ == '__main__':
    t0 = time.time()
    dst, a, b = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
    pathlib.Path(dst).resolve().parent.mkdir(parents=True, exist_ok=True)
    f = WORK/f'mix_{key()}.npy'
    full = '-v' in sys.argv
    if f.exists() and not full:
        x = np.load(f, mmap_mode='r')
    else:
        x, info, _ = build(full)
        [q.unlink(missing_ok=True) for q in WORK.glob('mix_*.npy') if time.time() - q.stat().st_mtime > 900]
        tmp = WORK/f'part_{os.getpid()}.npy'
        np.save(tmp, x)
        os.replace(tmp, f)
        print(
            f"mix: {info['lufs']:.2f} LUFS, true peak {20*np.log10(truepeak(x)):.2f} dBTP, limiter at most {info['limiter']:.1f} dB, {time.time()-t0:.1f} s"
        )
    i, j = int(round(a*SR)), int(round(b*SR))
    y = np.zeros((max(1, j - i), 2), 'float32')
    s = x[max(0, i):max(0, min(j, len(x)))]
    y[max(0, -i):max(0, -i)+len(s)] = s
    sf.write(dst, y, SR, subtype='PCM_24')
