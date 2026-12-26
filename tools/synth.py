"""Small sound kit shared by music.py, sfx.py and mix.py: oscillators, filters, drums, plucks, choir, organ, reverb, loudness."""
import os, pathlib, tempfile
for k in ('OMP_NUM_THREADS', 'VECLIB_MAXIMUM_THREADS', 'OPENBLAS_NUM_THREADS'):
    os.environ.setdefault(k, '2')
import numpy as np
from functools import lru_cache
from scipy.signal import butter, sosfilt, sosfiltfilt, lfilter, fftconvolve, resample_poly
SR = 48000
TAU = 2*np.pi


def workdir():
    """folder for half finished sound, set AUDIO_WORK to choose another one"""
    d = pathlib.Path(os.environ.get('AUDIO_WORK') or pathlib.Path(tempfile.gettempdir())/'anime-playbook-audio')
    d.mkdir(parents=True, exist_ok=True)
    return d


def digest(T):
    """fingerprint of everything in the timeline that the music follows; music.py stores it, mix.py compares it"""
    import json, hashlib
    use = ('glint', 'slam', 'stamp', 'button', 'tada', 'shutter')
    return hashlib.md5(
        json.dumps(
            [
                T['total'],
                [
                    [
                        s['id'],
                        s['t0'],
                        s['dur'],
                        [[l['id'], l['at'], l.get('words')] for l in s['lines']],
                        [[c['s'], c['at']] for c in s['cues'] if c['s'] in use]
                    ]
                    for s in T['shots']
                ]
            ]
        ).encode()
    ).hexdigest()


def db(x):
    return 10**(x/20)


def hz(m):
    return 440.0*2**((np.asarray(m, float) - 69)/12)


def ns(sec):
    return max(1, int(round(sec*SR)))


def tm(n):
    return np.arange(n)/SR


def rnd(seed):
    return np.random.default_rng(int(seed) % (2**32))


@lru_cache(512)
def _sos(kind, f, o):
    return butter(o, f, kind, fs=SR, output='sos')


def _f(f):
    return float(min(max(f, 8.0), SR*.48))


def lp(x, f, o=2):
    return sosfilt(_sos('low', _f(f), o), x, axis=0)


def hp(x, f, o=2):
    return sosfilt(_sos('high', _f(f), o), x, axis=0)


def bp(x, a, b, o=2):
    return sosfilt(_sos('band', (_f(a), _f(b)), o), x, axis=0)


def biq(x, kind, f, g=0., q=.8):
    A = 10**(g/40)
    w = TAU*_f(f)/SR
    c, s = np.cos(w), np.sin(w)
    al = s/(2*q)
    if kind == 'peak':
        b, a = [1 + al*A, -2*c, 1 - al*A], [1 + al/A, -2*c, 1 - al/A]
    elif kind == 'low':
        r = 2*np.sqrt(A)*al
        b, a = [A*((A + 1) - (A - 1)*c + r), 2*A*((A - 1) - (A + 1)*c), A*((A + 1) - (A - 1)*c - r)], [
            (A + 1) + (A - 1)*c + r,
            -2*((A - 1) + (A + 1)*c),
            (A + 1) + (A - 1)*c - r
        ]
    elif kind == 'high':
        r = 2*np.sqrt(A)*al
        b, a = [A*((A + 1) + (A - 1)*c + r), -2*A*((A - 1) + (A + 1)*c), A*((A + 1) + (A - 1)*c - r)], [
            (A + 1) - (A - 1)*c + r,
            2*((A - 1) - (A + 1)*c),
            (A + 1) - (A - 1)*c - r
        ]
    elif kind == 'reson':
        b, a = [al, 0, -al], [1 + al, -2*c, 1 - al]
    return lfilter(np.array(b)/a[0], np.array(a)/a[0], x, axis=0)


def pts(n, *p):
    """envelope through (seconds, value) points"""
    return np.interp(tm(n), [q[0] for q in p], [q[1] for q in p])


def expd(n, t60):
    return np.exp(-6.91*tm(n)/max(t60, 1e-4))


def fade(x, a=.002, b=.01):
    x = np.array(x, float)
    i, j = min(len(x), ns(a)), min(len(x), ns(b))
    w = (.5 - .5*np.cos(np.pi*np.arange(i)/i))
    v = (.5 + .5*np.cos(np.pi*(np.arange(j) + 1)/j))
    x[:i] *= w if x.ndim == 1 else w[:, None]
    x[-j:] *= v if x.ndim == 1 else v[:, None]
    return x


def adsr(n, a, d, s, r, gate):
    """gate in seconds; release runs after the gate"""
    t = tm(n)
    e = np.where(t < a, .5 - .5*np.cos(np.pi*np.minimum(t/a, 1)), s + (1 - s)*np.exp(-(t - a)/max(d, 1e-3)*3))
    g = np.interp(gate, t, e) if n > 1 else 1
    return np.where(t < gate, e, g*np.exp(-(t - gate)/max(r, 1e-3)*5))


def phase(f, n, ph=0.):
    return ph + np.cumsum(np.broadcast_to(np.asarray(f, float), (n,)))/SR


def sine(f, n, ph=0.):
    return np.sin(TAU*phase(f, n, ph))


def saw(f, n, ph=0.):
    f = np.broadcast_to(np.asarray(f, float), (n,))
    dt = f/SR
    p = phase(f, n, ph) % 1
    y = 2*p - 1
    a = p < dt
    t = p[a]/dt[a]
    y[a] -= t + t - t*t - 1
    b = p > 1 - dt
    t = (p[b] - 1)/dt[b]
    y[b] -= t*t + t + t + 1
    return y


def square(f, n, w=.5, ph=0.):
    return .5*(saw(f, n, ph) - saw(f, n, ph + w))


def tri(f, n, ph=0.):
    p = phase(f, n, ph) % 1
    return 4*np.abs(p - .5) - 1


def noise(n, seed=1, col='white'):
    x = rnd(seed).standard_normal(n)
    if col == 'white':
        return x*.33
    F = np.fft.rfft(x)
    f = np.maximum(np.fft.rfftfreq(n, 1/SR), 20)
    F *= f**(-.5 if col == 'pink' else -1)
    y = np.fft.irfft(F, n)
    return y/np.std(y)*.33


def loopnoise(n, seed, shape):
    """noise that repeats without a seam; shape(freqs) gives the spectrum"""
    f = np.fft.rfftfreq(n, 1/SR)
    r = rnd(seed)
    F = shape(np.maximum(f, 1.0))*np.exp(1j*TAU*r.random(len(f)))
    F[0] = 0
    y = np.fft.irfft(F, n)
    return y/np.std(y)


def tvlp(x, fc, cuts=(180, 420, 950, 2100, 4600, 9800)):
    """moving low-pass: blend of fixed filters, smooth and stable. fc = cutoff per sample"""
    k = np.interp(np.log(np.maximum(fc, 30)), np.log(cuts), np.arange(len(cuts)))
    y = np.zeros_like(x)
    for i, c in enumerate(cuts):
        w = np.clip(1 - np.abs(k - i), 0, 1)
        y += lp(x, c, 4)*(w if x.ndim == 1 else w[:, None]) if w.any() else 0
    return y


def pan(x, p):
    if x.ndim == 2:
        return x*np.array([min(1, 1 - p), min(1, 1 + p)])
    a = (p + 1)*np.pi/4
    return np.stack([x*np.cos(a), x*np.sin(a)], 1)*1.0


def mixin(out, x, t, g=1.):
    i = int(round(t*SR))
    if i < 0:
        x = x[-i:]
        i = 0
    m = min(len(x), len(out) - i)
    if m > 0:
        out[i:i+m] += x[:m]*g if x.ndim == out.ndim else x[:m, None]*g


# ---- loudness (ITU-R BS.1770) ----
_K1 = (
    np.array([1.53512485958697, -2.69169618940638, 1.19839281085285]),
    np.array([1, -1.69065929318241, .73248077421585])
)
_K2 = (np.array([1., -2, 1]), np.array([1, -1.99004745483398, .99007225036621]))


def kw(x):
    x = x if x.ndim == 2 else x[:, None]
    return lfilter(*_K2, lfilter(*_K1, x, axis=0), axis=0)


def lufs(x, gate=True):
    y = kw(x)**2
    y = y.sum(1) if y.shape[1] == 2 else y[:, 0]*2
    B, H = ns(.4), ns(.1)
    if len(y) < B:
        return -.691 + 10*np.log10(y.mean() + 1e-12)
    c = np.concatenate([[0], np.cumsum(y)])
    i = np.arange(0, len(y) - B + 1, H)
    z = (c[i+B] - c[i])/B
    l = -.691 + 10*np.log10(z + 1e-12)
    if not gate:
        return float(-.691 + 10*np.log10(z.mean() + 1e-12))
    m = l > -70
    if not m.any():
        return -120.
    r = -.691 + 10*np.log10(z[m].mean()) - 10
    m &= l > r
    return float(-.691 + 10*np.log10(z[m].mean()))


def lufs_max(x):
    y = (kw(x)**2).sum(1) if x.ndim == 2 else (kw(x)**2)[:, 0]*2
    B = min(len(y), ns(.4))
    c = np.concatenate([[0], np.cumsum(y)])
    return float(-.691 + 10*np.log10(((c[B:] - c[:-B])/B).max() + 1e-12))


def truepeak(x):
    return float(np.abs(resample_poly(x, 4, 1, axis=0)).max())


# ---- rooms ----
@lru_cache(16)
def room(rt=2.2, pre=.018, dark=.55, seed=3, early=1.):
    """stereo impulse response: early reflections, then noise that loses its top first"""
    n = ns(rt*1.15 + pre)
    r = rnd(seed)
    out = np.zeros((n, 2))
    t = tm(n)
    for a, b, k in (
        (60, 250, 1.12),
        (250, 900, 1.),
        (900, 2600, .82),
        (2600, 6000, .82*(1 - dark*.5)),
        (6000, 14000, .82*(1 - dark))
    ):
        out += bp(r.standard_normal((n, 2)), a, b, 2)*np.exp(-6.91*t/(rt*k))[:, None]*{
            60: .8,
            250: 1.,
            900: 1.,
            2600: .75,
            6000: .45
        }[a]
    out *= np.minimum(1, t/.012)[:, None]
    out = np.roll(out, ns(pre), 0)
    out[:ns(pre)] = 0
    out /= np.sqrt((out**2).sum(0)).mean()
    for i in range(14):
        d = ns(.006 + .055*(i/14)**1.3 + .004*r.random())
        s = r.random()
        out[d] += np.array([s, 1 - s])*early*.35*(1 - i/17)*(1 if r.random() > .4 else -1)
    return out


def verb(x, ir):
    x = x if x.ndim == 2 else np.stack([x, x], 1)
    return np.stack([fftconvolve(x[:, 0], ir[:, 0]), fftconvolve(x[:, 1], ir[:, 1])], 1)


# ---- pitched voices. each returns stereo or mono, gate = sounding time ----
def drift(n, seed, cents, rate=3.):
    k = max(4, int(n/SR*rate) + 4)
    r = rnd(seed).standard_normal(k)
    return 2**(np.interp(np.arange(n), np.linspace(0, n, k), r)*cents/1200)


def vib(n, depth, rate, delay=.25, ph=0.):
    t = tm(n)
    return 2**(depth*np.clip((t - delay)/.35, 0, 1)*np.sin(TAU*rate*t + ph)/1200)


def v_strings(f, gate, vel=.8, seed=1, att=.07, rel=.18, bright=1., voices=6):
    n = ns(gate + rel*1.6)
    L = np.zeros((n, 2))
    r = rnd(seed)
    for i in range(voices):
        w = saw(
            f*2**(r.normal(0, 7)/1200)*drift(n, seed*31 + i, 4)*vib(
                n,
                r.uniform(9, 17),
                r.uniform(4.9, 6.1),
                .12,
                r.random()*6
            ),
            n,
            r.random()
        )
        L += pan(w, -.75 + 1.5*i/(voices - 1))
    y = lp(hp(L, max(70, f*.7)), (1500 + 3600*vel)*bright, 2)
    y = biq(y, 'peak', 1100, -2.5, .9)
    return y*adsr(n, att, 1.2, .86, rel, gate)[:, None]*vel/voices**.5


def v_brass(f, gate, vel=.8, seed=1, att=.028, rel=.09, bright=1., voices=3):
    n = ns(gate + rel*1.8)
    r = rnd(seed)
    t = tm(n)
    sc = 2**(-45*np.exp(-t/.03)/1200)
    L = np.zeros((n, 2))
    for i in range(voices):
        L += pan(
            saw(
                f*sc*2**(r.normal(0, 5)/1200)*drift(n, seed*17 + i, 3)*vib(n, 9, 5.2, .35, r.random()*6),
                n,
                r.random()
            ),
            (-.5 + i/(voices - 1))*.8 if voices > 1 else 0
        )
    e = np.minimum(1, t/.05)*(.62 + .38*np.exp(-t/.16))
    fc = (500 + f*1.2 + (1300 + 3800*vel**1.6)*e)*bright
    y = tvlp(L, fc)
    y = biq(y, 'peak', 650, 2.5, 1.)
    return y*adsr(n, att, .7, .82, rel, gate)[:, None]*vel/voices**.5


VOW = {
    'ah': ((700, 110, 1.), (1150, 120, .55), (2750, 170, .22), (3400, 220, .16)),
    'oh': ((460, 90, 1.), (820, 100, .5), (2700, 170, .10), (3300, 220, .08)),
    'oo': ((330, 80, 1.), (720, 100, .22), (2500, 170, .035), (3300, 200, .03)),
    'eh': ((530, 90, 1.), (1750, 130, .5), (2500, 170, .28), (3400, 220, .16))
}


def v_choir(f, gate, vel=.8, seed=1, vow='ah', att=.14, rel=.3, singers=4):
    n = ns(gate + rel*1.8)
    r = rnd(seed)
    S = np.zeros((n, 2))
    for i in range(singers):
        x = saw(
            f*2**(r.normal(0, 11)/1200)*drift(n, seed*13 + i, 9, 4)*vib(
                n,
                r.uniform(14, 28),
                r.uniform(4.8, 6.),
                .1,
                r.random()*6
            ),
            n,
            r.random()
        )
        x = np.roll(x, ns(r.uniform(0, .02)))
        S += pan(x, -.7 + 1.4*r.random())
    S = lp(S, 5200, 2) + pan(bp(noise(n, seed + 5), 2200, 7000)*.10, 0)
    y = sum(biq(S, 'reson', F, 0, F/B)*g for F, B, g in VOW[vow]) + lp(S, max(220, f*1.1), 2)*.10
    return y*adsr(n, att, 1.5, .92, rel, gate)[:, None]*vel/singers**.5*2.2


def v_organ(f, gate, vel=.8, seed=1, full=1., rel=.12):
    n = ns(gate + rel*1.7)
    r = rnd(seed)
    y = np.zeros((n, 2))
    RK = ((.5, .8), (1, 1.), (2, .62), (3, .26*full), (4, .42), (6, .16*full), (8, .2*full))
    for k, (m, a) in enumerate(RK):
        F = f*m*2**(r.normal(0, 2.2)/1200)
        for h, b in enumerate((1, .42, .2, .1), 1):
            if F*h < 11000:
                y += pan(np.sin(TAU*F*h*tm(n) + r.random()*6), (-1)**k*.45)*a*b
    chiff = bp(noise(n, seed + 3), f*2, min(f*7, 12000))*expd(n, .09)*.35
    y += pan(chiff, 0)
    trem = 1 + .035*np.sin(TAU*5.6*tm(n))
    return y*(adsr(n, .022, 1, 1, rel, gate)*trem)[:, None]*vel*.4


@lru_cache(2048)
def _ks(f, n, t60, bri, seed, pos):
    P = SR/f
    b = .5 - .42*bri
    D = int(P - b - .02)
    s = P - b - D
    g = 10**(-3/(f*t60))
    c = np.convolve([1 - s, s], [1 - b, b])*g
    a = np.zeros(D + 3)
    a[0] = 1
    a[D:D+3] -= c
    x = np.zeros(n)
    m = int(P) + 1
    e = rnd(seed).uniform(-1, 1, m)
    e = lp(e, 1800 + 7500*bri, 1)
    k = max(1, int(m*pos))
    e = e - np.roll(e, k)*.75
    x[:min(m, n)] = e[:n]
    return lfilter([1.], a, x)


def v_pluck(f, gate, vel=.8, seed=1, t60=2.2, bri=.6, pos=.18, rel=.08):
    n = ns(gate + rel*2)
    y = _ks(round(float(f), 3), n, t60, bri*(.6 + .4*vel), seed % 7, pos).copy()
    return hp(y, 45)*adsr(n, .001, 9, 1, rel, gate)*vel*1.6


def v_gtr(fs, gate, vel=.9, seed=1, mute=False, drive=9., rel=.05):
    """distorted guitar, double tracked: fs = strings of the chord"""
    n = ns(gate + rel*2)
    out = []
    for ch in (0, 1):
        x = sum(
            _ks(
                round(f*2**((ch - .5)*7/1200), 3),
                n,
                .28 if mute else 3.2,
                .30 if mute else .62,
                seed % 5 + ch*7 + i,
                .11 + .03*ch
            )
            for i, f in enumerate(fs)
        )
        x = hp(x, 95, 2)
        x = biq(x, 'peak', 800, 4, .7)
        y = np.tanh(x*drive*(.7 + .5*vel) + .12) - .12
        y = np.tanh(y*1.6)
        y = lp(lp(y, 4300, 4), 6500, 2)
        y = biq(hp(y, 85, 2), 'peak', 2400, 4.5, 1.1)
        y = biq(y, 'peak', 420, -3, 1)
        out.append(y*adsr(n, .001, 9, 1, rel, gate))
    return np.stack(out, 1)*vel*.55


def v_lead(f, gate, vel=.8, seed=1, rel=.12, bend=0.):
    """singing overdriven lead guitar"""
    n = ns(gate + rel*2)
    t = tm(n)
    fr = f*2**((-abs(bend)*np.exp(-t/.05))/12)*vib(n, 32, 5.6, .22, 0)
    x = saw(fr, n)*.6 + square(fr*1.003, n, .4)*.4
    y = np.tanh(tvlp(x, 900 + 2600*np.exp(-t/.25) + 900)*3.2)
    y = biq(lp(hp(y, 160), 5200, 3), 'peak', 1500, 3, 1)
    return y*adsr(n, .012, 2, .9, rel, gate)*vel*.6


def v_bass(f, gate, vel=.8, seed=1, rel=.05, bri=1.):
    n = ns(gate + rel*2)
    t = tm(n)
    x = saw(f, n)*.55 + square(f*1.002, n, .3)*.25 + sine(f, n)*.8
    y = tvlp(x, (260 + 1700*vel*np.exp(-t/.11))*bri + f)
    return np.tanh(y*1.5)*adsr(n, .004, .6, .7, rel, gate)*vel*.7


def v_fmep(f, gate, vel=.8, seed=1, rel=.25):
    n = ns(gate + rel*2.2)
    t = tm(n)
    a = np.exp(-t*1.5)
    body = np.sin(TAU*f*t + (1.1*vel*np.exp(-t*3.2) + .15)*np.sin(TAU*f*t))
    tine = np.sin(TAU*f*t + .9*vel*np.exp(-t*9)*np.sin(TAU*f*14*t)) if f*14 < 20000 else body
    y = (body*.75 + tine*.35)*a
    p = .28*np.sin(TAU*4.6*t + seed)
    return np.stack([y*(1 - p), y*(1 + p)], 1)*adsr(n, .003, 9, 1, rel, gate)[:, None]*vel*.5


def v_pad(f, gate, vel=.8, seed=1, att=.35, rel=.6, fc=1500., voices=5):
    n = ns(gate + rel*1.6)
    r = rnd(seed)
    y = np.zeros((n, 2))
    t = tm(n)
    for i in range(voices):
        y += pan(
            saw(f*2**(r.normal(0, 8)/1200)*drift(n, seed*7 + i, 3, 1.5), n, r.random())*.7
            + tri(f*2**(r.normal(0, 5)/1200), n, r.random())*.5,
            -.8 + 1.6*i/(voices - 1)
        )
    y = lp(y, fc*(.7 + .5*vel), 2)
    return hp(y, 90)*adsr(n, att, 2, .9, rel, gate)[:, None]*vel/voices**.5


def v_arp(f, gate, vel=.8, seed=1, rel=.18):
    n = ns(gate + rel*2.2)
    t = tm(n)
    x = saw(f, n)*.5 + square(f*1.004, n, .32)*.5 + sine(f*2, n)*.2
    y = tvlp(x, 500 + (1800 + 3800*vel)*np.exp(-t/.09) + f)
    return y*adsr(n, .003, .5, .35, rel, gate)*vel*.6


def v_bell(f, dur=4., vel=.8, seed=1, kind='temple'):
    n = ns(dur)
    r = rnd(seed)
    y = np.zeros((n, 2))
    T = {
        'temple': (
                      (.5, 1., 1.), (1., .85, .72), (1.19, .3, .5), (1.52, .32, .4), (2.02, .38, .3), (2.67, .22, .2),
                      (3.02, .16, .16), (4.15, .12, .1), (5.5, .08, .06)
                  ),
        'church': (
                      (.5, .55, 1.), (1., 1., .8), (1.2, .6, .6), (1.5, .4, .5), (2., .75, .42), (2.5, .28, .28),
                      (3.01, .3, .22), (4.1, .2, .14), (5.4, .13, .1), (6.8, .08, .07)
                  )
    }[kind]
    for m, a, d in T:
        for q in (-1, 1):
            y += pan(
                np.sin(TAU*(f*m + q*.42*(1 + m*.2))*tm(n) + r.random()*6),
                q*.35
            )*a*.5*expd(n, dur*1.5*d)[:, None]
    hit = lp(noise(n, seed + 2), 900 if kind == 'temple' else 5200, 2)*expd(n, .07)*(.9 if kind == 'temple' else .5)
    return (y + pan(hit, 0))*fade(np.ones(n), .001, dur*.3)[:, None]*vel*.5


# ---- drums (mono unless noted) ----
def d_taiko(vel=1., seed=1, f=62., dur=1.):
    n = ns(dur)
    t = tm(n)
    r = rnd(seed)
    f *= 1 + .03*r.normal()
    y = (
        np.sin(TAU*np.cumsum(f*(1 + .95*np.exp(-t/.022)))/SR)*expd(n, .95)
        + .45*np.sin(TAU*np.cumsum(f*1.62*(1 + .5*np.exp(-t/.015)))/SR)*expd(n, .36)
        + .25*np.sin(TAU*f*2.45*t)*expd(n, .2)
    )
    s = bp(noise(n, seed), 160, 2600)*expd(n, .075)*1.5 + bp(noise(n, seed + 1), 2500, 8000)*expd(n, .018)*.7
    return fade(np.tanh((y + s*vel)*1.5*vel), .0006, .06)*.8


def d_sub(vel=1., f=38., dur=1.6, seed=1):
    n = ns(dur)
    t = tm(n)
    return fade(np.tanh(np.sin(TAU*np.cumsum(f*(1 + 1.5*np.exp(-t/.04)))/SR)*expd(n, dur*.9)*1.6), .001, .1)*vel*.8


def d_kick(vel=1., seed=1, dur=.4):
    n = ns(dur)
    t = tm(n)
    return fade(
        np.tanh(
            (
                np.sin(TAU*np.cumsum(48*(1 + 3.6*np.exp(-t/.012) + .7*np.exp(-t/.05)))/SR)*expd(n, .32)*1.5
                + hp(noise(n, seed), 2500)*expd(n, .012)*.8
            )*1.3
        ),
        .0004,
        .05
    )*vel*.85


def d_snare(vel=1., seed=1, dur=.35):
    n = ns(dur)
    t = tm(n)
    return fade(
        np.tanh(
            (
                np.sin(TAU*np.cumsum(188*(1 + .35*np.exp(-t/.012)))/SR)*expd(n, .16)
                + .5*np.sin(TAU*331*t)*expd(n, .1)
                + bp(noise(n, seed), 900, 9500)*expd(n, .24)*1.9
            )*1.2
        ),
        .0004,
        .05
    )*vel*.75


def d_hat(vel=1., seed=1, dur=.07):
    n = ns(dur)
    return fade(hp(noise(n, seed) + .3*square(5347., n)*square(8211., n), 7200, 4)*expd(n, dur*.9), .0004, .01)*vel*.6


def d_crash(vel=1., seed=1, dur=2.2):
    n = ns(dur)
    r = rnd(seed)
    y = np.stack([noise(n, seed), noise(n, seed + 1)], 1)*.8
    m = sum(square(f*(1 + .002*r.normal()), n) for f in (1187., 1735., 2411., 3323., 4307., 5539., 6763., 7919.))/8
    y = hp(y + m[:, None]*.55, 1900, 2)
    y = y*(.25*expd(n, .12) + .75*expd(n, dur*.95))[:, None]
    hi = hp(y, 7000)*expd(n, dur*.5)[:, None]
    return fade(y*.7 + hi*.5, .0006, .2)*vel*.7


def d_swell(vel=1., seed=1, dur=1.):
    return fade(d_crash(vel, seed, dur*1.15)[::-1][-ns(dur):], .02, .004)


def d_gong(vel=1., seed=1, dur=3.5, f=68.):
    n = ns(dur)
    r = rnd(seed)
    y = np.zeros((n, 2))
    t = tm(n)
    for i in range(46):
        m = 1 + (i/46)**1.6*26*(1 + .05*r.normal())
        F = f*m
        a = 1/(1 + i*.10)
        bl = .02 + .35*(i/46)
        y += pan(
            np.sin(TAU*F*t + r.random()*6)*a*(1 - np.exp(-t/bl))*expd(n, dur*1.5/(1 + i*.055)),
            r.uniform(-.8, .8)
        )
    y += np.stack([noise(n, seed), noise(n, seed + 1)], 1)*(np.minimum(t/.12, 1)*expd(n, dur*.5))[:, None]*.35
    return fade(
        y/9 + pan(d_taiko(1, seed, 52, min(dur, 1.)), 0)[:n] if len(d_taiko(1, seed, 52, min(dur, 1.))) == n else y/9,
        .001,
        dur*.3
    )*vel


def d_wood(vel=1., f=900., seed=1):
    n = ns(.16)
    t = tm(n)
    return fade(
        (
            np.sin(TAU*f*t)*expd(n, .07)
            + .5*np.sin(TAU*f*2.67*t)*expd(n, .03)
            + bp(noise(n, seed), 1200, 6000)*expd(n, .008)*.8
        ),
        .0004,
        .02
    )*vel*.7


def d_metal(vel=1., seed=1, dur=.5, f=310.):
    n = ns(dur)
    t = tm(n)
    r = rnd(seed)
    return fade(
        np.tanh(
            sum(
                np.sin(TAU*f*m*t + r.random()*6)*expd(n, dur/(1 + i*.4))/(1 + i*.3)
                for i, m in enumerate((1, 1.51, 2.24, 2.97, 4.18, 5.43, 7.1, 9.3))
            )*.55
            + hp(noise(n, seed), 1500)*expd(n, .03)*1.6
        ),
        .0004,
        .05
    )*vel*.6


def d_shaker(vel=1., seed=1, dur=.09):
    n = ns(dur)
    return fade(bp(noise(n, seed), 5200, 13000)*pts(n, (0, 0), (dur*.35, 1), (dur, 0))*1.3, .001, .01)*vel*.6
