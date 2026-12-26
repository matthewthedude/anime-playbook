"""All sound effects of the film, synthesized: python3 tools/sfx.py [names...]

Writes assets/audio/sfx/<name>.wav, 48 kHz, peak -3 dBFS. The sound starts at 0, *_loop files repeat without a seam."""
import os, sys, pathlib, time
from synth import *
import soundfile as sf
from scipy.signal import stft, istft
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT/'assets/audio/sfx'
LIB = pathlib.Path(os.environ.get('PIXABAY') or ROOT/'assets/audio/pixabay')  # optional recordings, see bun()
FX = {}
USED = {}


def fx(f):
    FX[f.__name__.rstrip('_')] = f
    return f


# ---------- tools ----------
def bun(name, for_):
    """a recording from Pixabay as an extra layer, cut to its first sound; None if the file is not there.
    Their licence does not let us pass the files on, every effect also works without them"""
    p = LIB/f'{name}.mp3'
    if not p.exists():
        return None
    x, sr = sf.read(p, dtype='float64', always_2d=True)
    x = resample_poly(x, 48000//np.gcd(48000, sr), sr//np.gcd(48000, sr), axis=0) if sr != SR else x
    m = np.abs(x).max(1)
    k = int(np.argmax(m > m.max()*.04))
    USED.setdefault(for_, []).append(name)
    return np.repeat(x, 2, 1)[max(0, k - 24):] if x.shape[1] == 1 else x[max(0, k - 24):]


def sweep(n, seed, fc, bw=.7):
    """noise through a band that moves; fc = [(s, Hz)...] or array, bw = width in octaves"""
    x = noise(n + 4096, seed)
    f, t, Z = stft(x, SR, nperseg=1024, noverlap=768)
    T = tm(n)
    c = np.interp(t, T, np.exp(pts(n, *[(a, np.log(b)) for a, b in fc])) if isinstance(fc, (list, tuple)) else fc)
    Z = Z*np.exp(-.5*(np.log2(np.maximum(f, 20)[:, None]/c[None])/bw)**2)
    y = istft(Z, SR, nperseg=1024, noverlap=768)[1][:n]
    return y/(np.sqrt(np.mean(y**2)) + 1e-9)*.3


def move(x, p0, p1):
    p = np.linspace(p0, p1, len(x))
    a = (p + 1)*np.pi/4
    return np.stack([x*np.cos(a), x*np.sin(a)], 1)


def st(x):
    return x if x.ndim == 2 else np.stack([x, x], 1)


def lay(dur, *parts):
    """parts = (sound, start, gain[, pan])"""
    out = np.zeros((ns(dur), 2))
    [
        mixin(out, pan(st(a) if q and q[0] == 0 else a, q[0] if q else 0) if a.ndim == 1 else a, t, g)
        for a, t, g, *q in parts
    ]
    return out


def wet(x, rt=1., mix=.25, dark=.5, tail=None, pre=.008):
    y = verb(hp(st(x), 120), room(rt, pre, dark))
    n = min(len(y), len(x) + ns(tail if tail is not None else rt*.8))
    z = np.zeros((n, 2))
    z[:len(x)] += st(x)[:n]
    return z + y[:n]*mix


def circ(x, H):
    F = np.fft.rfft(x, axis=0)
    f = np.maximum(np.fft.rfftfreq(len(x), 1/SR), 1.)
    h = H(f)
    return np.fft.irfft(F*(h if x.ndim == 1 else h[:, None]), len(x), axis=0)


def bnd(a, b, o=4):
    return lambda f: 1/np.sqrt(1 + (a/f)**(2*o))/np.sqrt(1 + (f/b)**(2*o))


def rs(f0, q):
    return lambda f: 1/np.sqrt(1 + (q*(f/f0 - f0/f))**2)


def cput(out, x, t, g=1.):
    """add with wrap around, for loops"""
    i = (int(t*SR) + np.arange(len(x))) % len(out)
    np.add.at(out, i, (st(x) if out.ndim == 2 else x)*g)


def slow(n, seed, k=9, lo=0., hi=1.):
    F = np.zeros(n//2 + 1, complex)
    r = rnd(seed)
    F[1:k] = r.standard_normal(k - 1) + 1j*r.standard_normal(k - 1)
    y = np.fft.irfft(F, n)
    y = (y - y.min())/(y.max() - y.min())
    return lo + (hi - lo)*y


def ln2(n, seed, H):
    return np.stack([loopnoise(n, seed, H), loopnoise(n, seed + 50, H)], 1)


def cverb(x, rt, mix):
    n = len(x)
    y = verb(np.concatenate([x, np.zeros((ns(rt*1.2), 2))]), room(rt, .01, .5))
    z = np.zeros((n, 2))
    [np.add.at(z, (np.arange(k, min(k + n, len(y)))) % n, y[k:k+n]) for k in range(0, len(y), n)]
    return x + z*mix


def modal(dur, f, modes, seed=1, t60=.4, hit=.4, hf=5000):
    n = ns(dur)
    r = rnd(seed)
    return (
        sum(np.sin(TAU*f*m*tm(n) + r.random()*6)*a*expd(n, t60*d) for m, a, d in modes)
        + bp(noise(n, seed), 700, hf)*expd(n, .012)*hit*3
    )


def form(x, F):
    return sum(biq(x, 'reson', f, 0, q)*g for f, q, g in F)


def glot(f, n, seed, rough=.0):
    r = lp(noise(n, seed), 60)*8
    return saw(np.maximum(20, f*(1 + rough*r)), n)


def grain(seed, dur=.004, lo=1500, hi=9000):
    n = ns(dur*3)
    return bp(noise(n, seed), lo, hi, 1)*expd(n, dur)


def rustle(dur, seed, rate, lo=1800, hi=9000, env=None):
    n = ns(dur)
    r = rnd(seed)
    y = np.zeros(n)
    [
        mixin(y, grain(seed*100 + i, r.uniform(.002, .012), lo, hi)*r.exponential(.5), r.random()*(dur - .02))
        for i in range(int(rate*dur))
    ]
    b = bp(noise(n, seed + 9), lo, hi)*.25
    return (y + b)*(pts(n, *env) if env else 1)


# ---------- movement ----------
@fx
def whoosh():
    n = ns(.55)
    e = pts(n, (0, 0), (.2, 1), (.26, .95), (.55, 0))**1.7
    a = sweep(n, 1, [(0, 420), (.22, 2300), (.55, 480)], .75)*e
    b = sweep(n, 2, [(0, 180), (.24, 700), (.55, 200)], .8)*e
    return move(a + b*.8, -.7, .7)


@fx
def whoosh_short():
    n = ns(.3)
    e = pts(n, (0, 0), (.085, 1), (.3, 0))**1.6
    return move(
        (
            sweep(n, 3, [(0, 900), (.09, 4200), (.3, 1100)], .6)
            + .6*sweep(n, 4, [(0, 300), (.1, 1200), (.3, 400)], .7)
        )*e,
        .5,
        -.5
    )


@fx
def whoosh_big():
    n = ns(1.35)
    e = pts(n, (0, 0), (.55, 1), (.62, 1), (1.35, 0))**1.9
    y = move(
        (
            sweep(n, 5, [(0, 160), (.58, 1500), (1.35, 180)], .95)
            + sweep(n, 6, [(0, 60), (.58, 260), (1.35, 70)], .7)*1.2
            + .5*sweep(n, 7, [(0, 900), (.55, 5200), (1.3, 900)], .7)
        )*e,
        -.8,
        .8
    )
    b = bun('whoosh-cinematic', 'whoosh_big')
    if b is not None:
        m = np.zeros((n, 2))
        c = b[ns(.35):ns(1.7)]
        m[:len(c)] = c[:n]
        y += m/np.abs(m).max()*.35*e[:, None]
    return y


@fx
def flag():
    n = ns(1.)
    y = np.zeros(n)
    t = .0
    r = rnd(8)
    i = 0
    while t < .85:
        d = r.uniform(.05, .09)
        m = ns(d)
        mixin(
            y,
            bp(noise(m, 20 + i), 140, 2600, 1)*np.sin(np.pi*np.arange(m)/m)**.7*(.6 + .7*r.random())
            + lp(noise(m, 60 + i), 220)*np.hanning(m)*2.,
            t
        )
        t += d*r.uniform(1., 1.35)
        i += 1
    return move(y*pts(n, (0, 1), (.6, .8), (1., 0)), -.2, .3)


@fx
def news_spin():
    y = np.zeros((ns(1.05), 2))
    T = [0, .2, .38, .54, .68, .81]
    for i, t in enumerate(T):
        m = ns(.2)
        w = (
            sweep(m, 30 + i, [(0, 500), (.08, 1500 + 220*i), (.2, 500)], .7)*np.hanning(m)
            + rustle(.2, 40 + i, 60)*np.hanning(m)*.35
        )
        mixin(y, pan(w, (-.5, .5)[i % 2]), t, .3 + .14*i)
    return y


@fx
def page_flip():
    n = ns(.38)
    return move(
        sweep(n, 11, [(0, 1100), (.16, 3800), (.38, 1700)], .8)*pts(
            n,
            (0, 0),
            (.05, .5),
            (.17, 1),
            (.22, .35),
            (.38, 0)
        )
        + rustle(.38, 12, 160, 2200, 10000, [(0, .3), (.18, 1), (.38, 0)])*.9
        + np.pad(lp(noise(ns(.05), 13), 900)*expd(ns(.05), .04)*1.6, (ns(.19), n - ns(.19) - ns(.05))),
        .4,
        -.4
    )


@fx
def paper():
    return move(
        rustle(.55, 14, 260, 1600, 9500, [(0, .2), (.03, 1), (.16, .45), (.26, .9), (.4, .3), (.55, 0)]),
        -.2,
        .2
    )


@fx
def scroll():
    n = ns(.85)
    return lay(
        .95,
        (
            move(
                rustle(.85, 15, 330, 900, 6500, [(0, .4), (.1, 1), (.7, .75), (.85, .1)])
                + sweep(n, 16, [(0, 700), (.8, 2400)], .6)*.45*pts(n, (0, 0), (.1, 1), (.7, .8), (.85, 0)),
                -.3,
                .3
            ),
            0,
            1
        ),
        (modal(.12, 420, ((1, 1, 1), (2.4, .4, .5)), 3, .08), .8, .5)
    )


# ---------- impacts ----------
def _imp(name):
    b = bun('impact-bass-1', name)
    return None if b is None else b[ns(.012):]


@fx
def slam():
    b = _imp('slam')
    y = lay(
        1.5,
        (d_taiko(1., 3, 58), 0, 1.),
        (d_taiko(1., 4, 74), .004, .6, .4),
        (d_sub(1., 40, 1.2), 0, .8),
        (bp(noise(ns(.2), 7), 300, 5200)*expd(ns(.2), .11), 0, 1.6),
        (d_crash(.8, 5, 1.2), 0, .35)
    )
    if b is not None:
        mixin(y, b/np.abs(b).max()*expd(len(b), .95)[:, None], 0, .5)
    return np.tanh(wet(y, 1.3, .28)*1.2)


@fx
def boom():
    n = ns(2.6)
    b = _imp('boom')
    r = lp(noise(n, 9, 'brown'), 260)*expd(n, 1.9)*2.2
    y = lay(
        2.6,
        (d_sub(1., 33, 2.4), 0, 1.),
        (r*pts(n, (0, 1), (.4, .6), (2.6, 0)), 0, .9),
        (d_taiko(1., 6, 44, 1.4), 0, .7),
        (lp(noise(ns(.3), 3), 1800)*expd(ns(.3), .2), 0, 1.4)
    )
    if b is not None:
        mixin(y, b/np.abs(b).max()*expd(len(b), 2.)[:, None], 0, .6)
    return np.tanh(wet(y*fade(np.ones(len(y)), .0005, .6)[:, None], 2., .2, .8)*1.15)


@fx
def taiko():
    return wet(lay(1.2, (d_taiko(1., 2, 60, 1.1), 0, 1.), (d_taiko(1., 5, 78, .8), .003, .35, .3)), 1.6, .3)


@fx
def stamp():
    n = ns(.45)
    return wet(
        lay(
            .45,
            (np.sin(TAU*np.cumsum(92*(1 + 1.4*np.exp(-tm(n)/.012)))/SR)*expd(n, .2), 0, 1.),
            (modal(.3, 240, ((1, 1, 1), (1.7, .5, .6), (2.9, .3, .4)), 5, .11, .7, 6500), 0, .8),
            (bp(noise(ns(.05), 8), 1200, 7500)*expd(ns(.05), .025), .002, 1.6),
            (rustle(.12, 9, 200)*.5, .09, .5)
        ),
        .5,
        .18
    )


@fx
def clunk():
    return wet(
        lay(
            .4,
            (
                modal(
                    .4,
                    176,
                    ((1, 1, 1), (2.32, .7, .7), (3.9, .5, .5), (6.1, .35, .35), (9.7, .2, .2)),
                    6,
                    .26,
                    .8
                ),
                0,
                1.
            ),
            (d_kick(.7, 2, .2), 0, .5)
        ),
        .5,
        .2
    )


@fx
def lever():
    return wet(
        lay(
            .7,
            *[
                (modal(.06, 1500 + i*70, ((1, 1, 1), (2.3, .5, .6)), i + 1, .03, .5), i*.045, .35 + .03*i)
                for i in range(6)
            ],
            (modal(.4, 150, ((1, 1, 1), (2.6, .7, .7), (4.4, .5, .5), (7.7, .3, .3)), 7, .24, 1.), .3, 1.),
            (d_kick(.8, 3, .2), .3, .6)
        ),
        .5,
        .2
    )


@fx
def gavel():
    return wet(
        lay(
            .5,
            (modal(.35, 480, ((1, 1, 1), (2.57, .6, .5), (4.9, .35, .3)), 3, .11, .9, 7000), 0, 1.),
            (modal(.25, 205, ((1, 1, 1), (1.9, .5, .7)), 4, .12, .2), 0, .9),
            (modal(.2, 500, ((1, 1, 1), (2.57, .5, .5)), 5, .07, .5), .115, .22)
        ),
        1.3,
        .3
    )


@fx
def snow_thud():
    n = ns(.9)
    return wet(
        lay(
            .9,
            (lp(noise(n, 4), 340, 3)*pts(n, (0, 0), (.012, 1), (.9, 1))*expd(n, .34)*3.2, 0, 1.),
            (np.sin(TAU*np.cumsum(58*(1 + np.exp(-tm(n)/.03)))/SR)*expd(n, .3), 0, .9),
            (sweep(n, 5, [(0, 2600), (.9, 1100)], .8)*pts(n, (0, 0), (.05, .7), (.3, .35), (.9, 0)), 0, .55)
        ),
        .5,
        .1
    )


@fx
def crash():
    r = rnd(7)
    P = [
        (
            modal(
                .5,
                r.uniform(240, 900),
                ((1, 1, 1), (1.62, .7, .7), (2.71, .6, .5), (4.3, .5, .35), (6.8, .4, .2)),
                10 + i,
                r.uniform(.12, .4),
                .9,
                8000
            ),
            t,
            a,
            r.uniform(-.8, .8)
        )
        for i, (t, a) in enumerate(
            [
                (0, 1.), (.01, .8), (.05, .7), (.11, .7), (.16, .5), (.24, .6), (.31, .4), (.4, .45), (.52, .3),
                (.63, .3), (.8, .2), (.95, .14)
            ]
        )
    ]
    n = ns(.5)
    return np.tanh(
        wet(
            lay(
                1.4,
                *P,
                (bp(noise(n, 8), 500, 8000)*expd(n, .3), 0, 1.8),
                (d_taiko(1, 3, 70, .8), 0, .7),
                (_shards(1.2, 20, 9), .03, .4)
            ),
            .9,
            .25
        )*1.1
    )


def _shards(dur, k, seed, lo=2600, hi=9500):
    r = rnd(seed)
    y = np.zeros((ns(dur), 2))
    for i in range(k):
        f = r.uniform(lo, hi)
        t = min(dur - .1, r.exponential(dur*.22))
        mixin(
            y,
            pan(
                modal(
                    .35,
                    f,
                    ((1, 1, 1), (1.41, .6, .7), (1.93, .4, .5)),
                    seed*50 + i,
                    r.uniform(.05, .3),
                    .25,
                    12000
                ),
                r.uniform(-.9, .9)
            ),
            t,
            r.uniform(.2, 1.)*np.exp(-t*2.2)
        )
    return y


@fx
def glass():
    n = ns(.12)
    return wet(
        lay(
            1.4,
            (bp(noise(n, 3), 2200, 14000)*expd(n, .07), 0, 2.2),
            (_shards(1.4, 46, 4), 0, .9),
            (_shards(1.3, 14, 5, 1500, 4200), .01, .7)
        ),
        .7,
        .2,
        .2
    )


# ---------- shine ----------
@fx
def glint():
    n = ns(1.05)
    t = tm(n)
    y = sum(
        np.sin(TAU*np.cumsum(f*(1 + .035*np.exp(-t/.03)))/SR + i)*a*expd(n, d)
        for i, (f, a, d) in enumerate(
            (
                (2637, .5, .8), (3951, 1., 1.), (3957, .8, 1.), (5274, .7, .75), (7902, .55, .6), (7915, .4, .55),
                (10548, .25, .35)
            )
        )
    )
    s = sweep(n, 6, [(0, 3000), (.09, 9800), (1., 8000)], .4)*pts(n, (0, 0), (.02, 1), (.1, .5), (.5, 0))
    return wet(lay(1.05, (y*(1 + .25*np.sin(TAU*11*t))*.35, 0, 1., -.1), (s, 0, 1., .15)), 1.3, .4, .1)


@fx
def sparkle():
    r = rnd(12)
    y = lay(
        1.5,
        *[
            (
                modal(.7, f*2**(r.normal(0, 4)/1200), ((1, 1, 1), (2.76, .35, .4), (5.4, .15, .2)), i, .5, .05),
                .02 + i*.055 + r.uniform(0, .02),
                .8 - .04*i,
                r.uniform(-.8, .8)
            )
            for i, f in enumerate(hz([96, 100, 103, 108, 107, 112, 108, 115, 112, 120]))
        ]
    )
    b = bun('sparkle', 'sparkle')
    y /= np.abs(y).max()
    if b is not None:
        mixin(y, b/np.abs(b).max(), 0, .8)
    return wet(y, 1.2, .25, .1, .4)


@fx
def magic():
    r = rnd(3)
    N = [74, 76, 78, 81, 83, 86, 88, 90, 93, 95, 98, 100, 102, 105]
    n = ns(1.2)
    return wet(
        lay(
            1.5,
            *[
                (
                    modal(.8, float(hz(m)), ((1, 1, 1), (2., .3, .7), (3.01, .25, .4), (5.4, .1, .2)), i, .55, .03),
                    i*.045,
                    .5 + .02*i,
                    -.7 + 1.4*i/13
                )
                for i, m in enumerate(N)
            ],
            (sweep(n, 4, [(0, 1500), (.65, 9000), (1.2, 10000)], .5)*pts(n, (0, 0), (.6, 1), (1.2, 0)), 0, .25)
        ),
        1.8,
        .4,
        .1
    )


@fx
def ding():
    return wet(
        modal(1.4, 1760, ((1, 1, 1), (1.003, .5, 1), (2.76, .45, .45), (5.4, .2, .2), (8.9, .08, .1)), 2, 1.2, .12),
        1.,
        .2
    )


@fx
def card_beep():
    b = lambda f, d: fade(
        (np.sin(TAU*f*tm(ns(d))) + .28*np.sin(TAU*3*f*tm(ns(d))) + .12*np.sin(TAU*5*f*tm(ns(d))))*.6,
        .003,
        .012
    )
    return wet(lay(.42, (b(1568, .075), 0, .9), (b(2093, .17), .105, 1.)), .4, .12)


@fx
def coin():
    M = ((1, 1, 1), (1.76, .8, .8), (2.68, .5, .55), (3.63, .3, .4))
    return wet(
        lay(
            .9,
            (modal(.8, 3150, M, 1, .55, .3, 14000), 0, 1.),
            (modal(.5, 3190, M, 2, .4, .3, 14000), .17, .5, .3),
            (modal(.4, 3130, M, 3, .3, .3, 14000), .275, .3, .35),
            (modal(.3, 3170, M, 4, .2, .3, 14000), .34, .18, .4)
        ),
        .7,
        .2,
        .2
    )


@fx
def cash():
    M = ((1, 1, 1), (1.004, .7, 1), (2.74, .5, .5), (5.2, .25, .25))
    return wet(
        lay(
            1.2,
            (modal(.2, 210, ((1, 1, 1), (2.7, .8, .6), (5.1, .5, .4)), 3, .08, 1.2), 0, .8),
            (modal(.1, 900, ((1, 1, 1), (2.2, .6, .6)), 4, .04, .8), .05, .5),
            (modal(1.1, 2093, M, 5, 1., .2, 12000), .105, 1., .1),
            (rustle(.25, 6, 200, 900, 5000, [(0, .3), (.2, 1), (.25, 0)]), .16, .35),
            (modal(.3, 170, ((1, 1, 1), (2.9, .6, .6)), 7, .1, .8), .4, .5),
            (_shards(.5, 9, 8, 3000, 7000), .42, .3)
        ),
        .8,
        .2
    )


@fx
def bell():
    return wet(st(v_bell(330., 3.4, 1., 3, 'church')), 2.2, .25, .5, .4)


@fx
def gong():
    return wet(st(d_gong(1., 4, 3.8)), 2.4, .3, .6, .4)


@fx
def flash():
    n = ns(.8)
    t = tm(n)
    return wet(
        lay(
            .8,
            (bp(noise(n, 2), 700, 12000)*expd(n, .16), 0, 1.8),
            (lp(noise(ns(.08), 3), 700)*expd(ns(.08), .05), 0, 2.),
            (
                np.sin(TAU*np.cumsum(5200 + 4800*(1 - np.exp(-t/.35)))/SR)*pts(n, (0, 0), (.05, 1), (.8, 0))**1.5,
                0,
                .16
            ),
            (_shards(.5, 8, 5, 5000, 11000), .02, .15)
        ),
        .6,
        .15
    )


# ---------- small things ----------
@fx
def pop():
    b = bun('pop', 'pop')
    if b is not None:
        return b[:ns(.4)]
    n = ns(.16)
    return np.sin(TAU*np.cumsum(np.linspace(320, 980, n))/SR)*expd(n, .09)


@fx
def button():
    b = bun('click', 'button')
    y = lay(
        .3,
        (modal(.2, 130, ((1, 1, 1), (2.4, .5, .6)), 3, .09, .3, 3000), .012, .9),
        (modal(.08, 1250, ((1, 1, 1), (2.6, .6, .5)), 4, .025, .8, 9000), 0, .6),
        (modal(.08, 1650, ((1, 1, 1), (2.4, .5, .5)), 5, .02, .7, 9000), .12, .3)
    )
    if b is not None:
        mixin(y, b/np.abs(b).max(), 0, .7)
    return wet(y, .35, .12)


@fx
def tick():
    return wet(
        modal(.09, 2350, ((1, 1, 1), (1.58, .7, .8), (2.9, .5, .5), (.42, .6, 1.2)), 2, .028, .7, 11000),
        .35,
        .15
    )


@fx
def shutter():
    c = lambda s, f, g: (modal(.07, f, ((1, 1, 1), (2.17, .7, .7), (3.8, .5, .5)), s, .025, 1.4, 11000), g)
    a, b, d = c(1, 780, 1.), c(2, 1150, .8), c(3, 620, .9)
    return wet(
        lay(
            .32,
            (a[0], 0, a[1]),
            (rustle(.07, 4, 500, 2500, 9000), .012, .35),
            (b[0], .066, b[1], .15),
            (d[0], .092, d[1], -.1),
            (d_kick(.4, 3, .1), .09, .35)
        ),
        .4,
        .15
    )


@fx
def pen():
    return move(_scrib(.62, 21, ((0, .11), (.14, .09), (.25, .13), (.41, .08), (.51, .1))), -.1, .15)


def _scrib(dur, seed, S):
    y = np.zeros(ns(dur))
    r = rnd(seed)
    for i, (t, d) in enumerate(S):
        n = ns(d)
        w = sweep(
            n,
            seed + i,
            [(0, r.uniform(2200, 3200)), (d*.5, r.uniform(3800, 5200)), (d, r.uniform(2500, 3500))],
            .55
        )
        mixin(
            y,
            w*np.sin(np.pi*np.arange(n)/n)**.6*(1 + .5*np.sin(TAU*r.uniform(55, 95)*tm(n)))
            + lp(noise(n, seed + 40 + i), 420)*np.hanning(n)*.5,
            t
        )
    return y


@fx
def pen_sign():
    return move(
        _scrib(.95, 31, ((0, .16), (.17, .07), (.25, .07), (.33, .07), (.41, .08), (.5, .3)))
        + np.pad(modal(.05, 1500, ((1, 1, 1), (2.4, .5, .5)), 3, .02, 1.)*.5, (ns(.86), ns(.95) - ns(.86) - ns(.05))),
        -.4,
        .5
    )


@fx
def typing():
    r = rnd(5)
    b = bun('key-press', 'typing')
    y = np.zeros((ns(1.25), 2))
    t = 0.
    i = 0
    while t < 1.1:
        if b is None:
            k = pan(modal(.08, r.uniform(900, 1500), ((1, 1, 1), (2.3, .6, .6)), i + 1, .03, 1.2, 9000), 0)
        else:
            m = r.uniform(.88, 1.14)
            s = b[:ns(.17)]
            k = np.stack([np.interp(np.arange(0, len(s) - 1, m), np.arange(len(s)), s[:, c]) for c in (0, 1)], 1)
        mixin(y, pan(k, r.uniform(-.3, .3)), t, r.uniform(.6, 1.))
        t += r.choice([.075, .09, .11, .16], p=[.35, .35, .2, .1])
        i += 1
    return y


@fx
def puff():
    n = ns(.42)
    return wet(
        sweep(n, 6, [(0, 520), (.08, 900), (.42, 260)], .9)*pts(n, (0, 0), (.018, 1), (.12, .5), (.42, 0))
        + np.sin(TAU*np.cumsum(np.linspace(190, 70, n))/SR)*expd(n, .12)*.5,
        .5,
        .15
    )


@fx
def step_wet():
    n = ns(.32)
    return wet(
        lay(
            .36,
            (modal(.15, 118, ((1, 1, 1), (2.2, .5, .6)), 2, .07, .6, 2500), 0, .9),
            (
                sweep(n, 3, [(0, 1400), (.05, 3600), (.32, 2300)], .8)*pts(n, (0, 0), (.03, 1), (.1, .4), (.32, 0)),
                .008,
                .8
            ),
            *[
                (np.sin(TAU*np.cumsum(np.linspace(f, f*1.7, ns(.03)))/SR)*np.hanning(ns(.03)), t, .22, p)
                for f, t, p in ((1300, .09, -.4), (1900, .13, .5), (1600, .19, .2), (2300, .24, -.3))
            ]
        ),
        .6,
        .2
    )


@fx
def leather():
    n = ns(.6)
    t = tm(n)
    f = 46*(1 + 1.1*np.sin(np.pi*t/.6)**1.3)*(1 + .12*lp(noise(n, 4), 20)*8)
    imp = np.maximum(0, saw(f, n))**14
    y = form(imp*(1 + .4*noise(n, 3)), ((620, 7, 1.), (1350, 9, .8), (2450, 10, .5), (3900, 9, .25)))
    return wet(
        y*pts(n, (0, 0), (.04, .7), (.2, 1), (.3, .35), (.42, .9), (.6, 0))
        + rustle(.6, 5, 90, 700, 3000)*.03*pts(n, (0, 0), (.2, 1), (.6, 0)),
        .4,
        .12
    )


# ---------- machines ----------
def _motor(dur, F, seed, lo, hi, g=1.):
    n = ns(dur)
    f = pts(n, *F)
    r = 1 + .03*lp(noise(n, seed), 30)*8
    return bp(
        saw(f*r, n)*.5
        + square(f*r*1.5, n, .3)*.35
        + np.sin(TAU*np.cumsum(f*7.02)/SR)*.25
        + noise(n, seed + 1)*.35*np.minimum(1, f/300),
        lo,
        hi
    )*g


@fx
def servo():
    n = ns(.38)
    return wet(
        _motor(.38, ((0, 160), (.05, 620), (.24, 740), (.38, 180)), 3, 380, 6500)*pts(
            n,
            (0, 0),
            (.012, 1),
            (.3, .9),
            (.38, 0)
        )
        + np.pad(modal(.05, 1100, ((1, 1, 1), (2.7, .5, .5)), 2, .02, 1.)*.3, (ns(.32), n - ns(.32) - ns(.05))),
        .4,
        .12
    )


@fx
def servo_big():
    n = ns(.95)
    return wet(
        lay(
            1.25,
            (
                _motor(.95, ((0, 50), (.12, 170), (.7, 215), (.95, 55)), 5, 90, 3600)*pts(
                    n,
                    (0, 0),
                    (.03, 1),
                    (.8, .95),
                    (.95, 0)
                ),
                0,
                1.
            ),
            (modal(.35, 140, ((1, 1, 1), (2.5, .7, .7), (4.6, .5, .45), (7.9, .3, .3)), 6, .2, .9), .9, .9)
        ),
        .7,
        .2
    )


@fx
def iris_open():
    n = ns(.6)
    return wet(
        lay(
            .75,
            *[
                (modal(.06, 1900 + 180*i, ((1, 1, 1), (1.8, .6, .7), (3.1, .4, .4)), i, .03, .7, 11000), i*.045, .35)
                for i in range(8)
            ],
            (
                _motor(.45, ((0, 300), (.4, 1150), (.45, 900)), 8, 600, 7000)*pts(
                    ns(.45),
                    (0, 0),
                    (.03, 1),
                    (.38, .8),
                    (.45, 0)
                ),
                0,
                .45
            ),
            (sweep(n, 9, [(0, 1800), (.4, 6500), (.6, 5000)], .6)*pts(n, (0, 0), (.35, 1), (.6, 0)), 0, .5),
            (modal(.2, 640, ((1, 1, 1), (2.4, .6, .6), (4.1, .4, .4)), 9, .07, .8), .4, .6)
        ),
        .5,
        .18
    )


@fx
def eye_glow():
    n = ns(1.2)
    t = tm(n)
    f = 110*2**(pts(n, (0, 0), (.45, 1.), (1.2, 1.05)))
    x = (saw(f, n) + saw(f*1.006, n) + square(f*2.01, n, .4)*.5)*.3
    y = tvlp(x, np.exp(pts(n, (0, np.log(200)), (.4, np.log(4200)), (1.2, np.log(700)))))
    return wet(
        lay(
            1.2,
            (y*pts(n, (0, 0), (.3, 1), (.5, .9), (1.2, 0)), 0, 1.),
            (np.sin(TAU*np.cumsum(f*12)/SR)*pts(n, (0, 0), (.4, .16), (1.2, 0)), 0, 1., .3),
            (np.sin(TAU*np.cumsum(f*16.03)/SR)*pts(n, (0, 0), (.45, .1), (1., 0)), 0, 1., -.3)
        ),
        1.2,
        .35,
        .3
    )


@fx
def power_down():
    n = ns(1.5)
    t = tm(n)
    f = 40 + 620*np.exp(-t/.42)
    x = saw(f, n)*.5 + square(f*.501, n, .4)*.4 + np.sin(TAU*np.cumsum(f*3)/SR)*.25
    return wet(
        lay(
            1.6,
            (tvlp(x, 150 + 5200*np.exp(-t/.4))*pts(n, (0, 0), (.01, 1), (1., .75), (1.5, 0)), 0, 1.),
            (modal(.3, 95, ((1, 1, 1), (2.5, .5, .6)), 4, .15, .6), 1.28, .7)
        ),
        .7,
        .2
    )


@fx
def charge():
    n = ns(1.4)
    t = tm(n)
    f = 90*2**(4.2*(t/1.4)**1.5)
    am = .6 + .4*np.sin(TAU*np.cumsum(6 + 30*(t/1.4)**2)/SR)
    return wet(
        lay(
            1.4,
            (
                (
                    saw(f, n)*.35 + np.sin(TAU*np.cumsum(f*2)/SR)*.5 + np.sin(TAU*np.cumsum(f*3.01)/SR)*.25
                )*am*pts(n, (0, 0), (1.3, 1), (1.4, 0))**.8,
                0,
                .8
            ),
            (sweep(n, 4, [(0, 300), (1.35, 7500), (1.4, 7500)], .6)*pts(n, (0, 0), (1.32, 1), (1.4, 0))**1.6, 0, .9)
        ),
        .8,
        .25
    )


@fx
def blast():
    n = ns(1.5)
    t = tm(n)
    y = saw(70 + 900*np.exp(-t/.13), n)*.5 + saw(71 + 905*np.exp(-t/.13), n)*.5
    return np.tanh(
        wet(
            lay(
                1.5,
                (tvlp(y, 500 + 7000*np.exp(-t/.25))*expd(n, 1.1), 0, .9),
                (sweep(n, 5, [(0, 4500), (.25, 1600), (1.5, 260)], 1.2)*expd(n, 1.2), 0, 2.2),
                (d_sub(1., 36, 1.4), 0, .9)
            ),
            1.3,
            .25
        )*1.3
    )


@fx
def steam():
    n = ns(1.2)
    return wet(
        lay(
            1.2,
            (
                sweep(n, 7, [(0, 3500), (.15, 7000), (1.2, 4200)], .9)*pts(n, (0, 0), (.02, 1), (.5, .7), (1.2, 0)),
                0,
                1.,
                -.2
            ),
            (
                sweep(n, 8, [(0, 2500), (.15, 5200), (1.2, 3000)], .8)*pts(n, (0, 0), (.03, .9), (.5, .6), (1.2, 0)),
                0,
                .8,
                .3
            )
        ),
        .6,
        .12
    )


@fx
def rocket():
    n = ns(2.8)
    r = lp(np.maximum(0, noise(n, 5) - .75), 3500)*6
    e = pts(n, (0, 0), (.06, 1), (.5, .8), (1.6, 1), (2.8, 0))
    return np.tanh(
        wet(
            lay(
                2.8,
                (
                    move(
                        (
                            sweep(n, 6, [(0, 700), (.3, 260), (1.8, 900), (2.8, 1500)], 1.4)*1.6
                            + lp(noise(n, 7, 'brown'), 160)*1.4
                            + r*.6
                        )*e,
                        -.2,
                        .3
                    ),
                    0,
                    1.
                ),
                (sweep(n, 9, [(0, 5000), (.5, 2600), (2.8, 5200)], .8)*e*.35, 0, 1., .2),
                (d_sub(1., 40, .9), 0, .6)
            ),
            1.4,
            .15,
            .7
        )*1.2
    )


@fx
def neon_buzz():
    n = ns(1.3)
    t = tm(n)
    g = np.repeat(rnd(6).choice([0, .25, 1., 1.], n//ns(.035) + 1), ns(.035))[:n]
    g = lp(np.where(t < .55, g, 1.), 120)
    y = bp(np.tanh((saw(120., n) + .6*saw(240.7, n))*2.5), 240, 7500)*.5 + hp(noise(n, 3), 5000)*.1
    return wet((y*(.8 + .2*np.sin(TAU*60*t)))*np.clip(g, 0, 1)*pts(n, (0, 1), (1., .8), (1.3, 0)), .35, .1)


# ---------- game show ----------
@fx
def buzzer():
    n = ns(.75)
    return wet(
        np.tanh(
            (square(116.5, n, .45) + square(123.5, n, .5)*.9 + saw(233.6, n)*.5)*1.4
        )*pts(n, (0, 0), (.006, 1), (.62, 1), (.75, 0))*.6,
        .5,
        .12
    )


@fx
def drumroll():
    T = np.arange(0, 1.32, .0295)
    r = rnd(4)
    return wet(
        lay(
            1.45,
            *[
                (
                    d_snare((.35 + .65*t/1.32)*(.85 + .3*r.random()), i % 6 + 1),
                    max(0, t + r.normal(0, .0015)),
                    1.,
                    .1*(-1)**i
                )
                for i, t in enumerate(T)
            ]
        ),
        .8,
        .2
    )


@fx
def tada():
    B = lambda t, d, N, g: [(v_brass(float(hz(m)), d, 1., m, bright=1.2), t, g*.5) for m in N]
    return wet(
        lay(
            1.15,
            *B(0, .085, (55, 62, 65, 71, 74, 77), .9),
            *B(.12, .8, (48, 60, 64, 67, 72, 76, 79), 1.),
            (d_crash(.8, 3, 1.1), .12, .7),
            (d_snare(1., 2), 0, .5),
            (d_kick(1.), .12, .8),
            *[(modal(.9, float(hz(m)), ((1, 1, 1), (2.76, .3, .4)), m, .8, .05), .12, .16) for m in (96, 100, 103)]
        ),
        1.1,
        .25
    )


@fx
def party_horn():
    n = ns(.75)
    t = tm(n)
    f = 392*2**(pts(n, (0, -.25), (.1, .25), (.55, .33), (.75, -.1)))*(1 + .012*np.sin(TAU*27*t))
    y = form(square(f, n, .22) + .3*noise(n, 3), ((760, 2.5, .6), (1650, 4, 1.), (2900, 4, .7), (4300, 4, .3)))
    return wet(
        y*pts(n, (0, 0), (.03, 1), (.6, .9), (.75, 0))*(1 + .3*np.sin(TAU*27*t)*pts(n, (0, 1), (.3, .2), (.75, .3)))
        + rustle(.75, 5, 120, 1500, 6000, [(0, 1), (.25, .3), (.75, 0)])*.15,
        .5,
        .15
    )


@fx
def confetti():
    n = ns(.12)
    r = rnd(8)
    return wet(
        lay(
            1.3,
            (bp(noise(n, 2), 300, 9000)*expd(n, .06), 0, 2.4),
            (np.sin(TAU*np.cumsum(np.linspace(240, 60, n))/SR)*expd(n, .08), 0, 1.),
            *[
                (
                    grain(100 + i, r.uniform(.003, .012), 2500, 11000),
                    .05 + r.exponential(.3),
                    r.uniform(.1, .5),
                    r.uniform(-.9, .9)
                )
                for i in range(120)
            ]
        ),
        .6,
        .2
    )


@fx
def deflate():
    n = ns(1.15)
    t = tm(n)
    f = pts(n, (0, 330), (.2, 290), (.7, 190), (1.15, 85))*(1 + .22*np.sin(TAU*np.cumsum(9 - 3*t)/SR))
    p = np.maximum(0, saw(f*(1 + .2*lp(noise(n, 6), 40)*8), n))**3
    y = (
        form(p - .2, ((540, 3, 1.), (1250, 4, .7), (2300, 4, .4)))*1.4
        + sweep(n, 4, [(0, 4200), (1.15, 1800)], .9)*.35
    )
    return wet(y*pts(n, (0, 0), (.02, 1), (.8, .7), (1.15, 0)), .35, .1)


@fx
def scramble():
    r = rnd(4)
    return wet(
        lay(
            .95,
            *[
                (
                    modal(
                        .1,
                        (240, 330)[i % 2]*r.uniform(.96, 1.05),
                        ((1, 1, 1), (1.6, .5, .6), (2.4, .3, .4)),
                        i + 1,
                        .06,
                        .35,
                        4000
                    ),
                    i*.058,
                    .6 + .03*i if i < 12 else .9,
                    .35*(-1)**i
                )
                for i in range(15)
            ],
            (sweep(ns(.4), 7, [(0, 700), (.2, 2600), (.4, 1200)], .7)*np.hanning(ns(.4)), .5, .5)
        ),
        .4,
        .12
    )


# ---------- creatures and people ----------
def _syl(f0, dur, F, seed, noise_=.08, glide=0., rough=.01):
    n = ns(dur)
    f = f0*2**(np.linspace(0, glide, n)/12)*drift(n, seed, 25, 6)
    x = glot(f, n, seed, rough) + noise(n, seed + 3)*noise_*6
    return form(x, F)*np.sin(np.pi*np.clip(np.arange(n)/n, 0, 1))**.55


VF = (
    ((700, 7, 1.), (1150, 9, .5), (2700, 14, .18)),
    ((480, 6, 1.), (850, 8, .45), (2600, 14, .1)),
    ((400, 6, 1.), (1900, 13, .35), (2600, 14, .22)),
    ((320, 5, 1.), (2250, 15, .22), (3000, 15, .14)),
    ((560, 6, 1.), (1650, 12, .4), (2500, 14, .2))
)


def _walla(n, seed, people, lo=95, hi=250, ln=(.09, .24), gap=(.01, .09), rest=.18, tilt=2600, st_=1.):
    r = rnd(seed)
    out = np.zeros((n, 2))
    D = n/SR
    for p in range(people):
        f0 = np.exp(r.uniform(np.log(lo), np.log(hi)))
        q = r.uniform(-.9, .9)*st_
        t = r.random()*D
        end = t + D - .15
        g = r.uniform(.4, 1.)
        i = 0
        while t < end:
            if r.random() < rest:
                t += r.uniform(.2, .6)
                continue
            d = r.uniform(*ln)
            F = [(f*r.uniform(.93, 1.08)*(1.12 if f0 > 170 else 1), k, a) for f, k, a in VF[r.integers(5)]]
            cput(
                out,
                pan(_syl(f0*2**(r.normal(0, 2)/12), d, F, seed*1000 + p*50 + i, .1, r.uniform(-3, 2)), q),
                t % D,
                g*r.uniform(.5, 1.)
            )
            t += d + r.uniform(*gap)
            i += 1
    return circ(out, bnd(120, tilt, 2))


@fx
def cough():

    def c(d, s, g):
        n = ns(d)
        e = pts(n, (0, 0), (.006, 1), (.05, .7), (d, 0))**1.3
        return form(
            (noise(n, s)*1.5 + glot(np.linspace(170, 120, n), n, s, .06)*.35),
            ((620, 3, 1.), (1350, 4, .8), (2600, 5, .55), (3900, 5, .3))
        )*e*g
    return wet(lay(.75, (c(.16, 3, 1.), 0, 1.), (c(.24, 5, .8), .27, 1.)), 1.5, .5, .5)


@fx
def crow():

    def c(d, s, f):
        n = ns(d)
        F = f*pts(n, (0, .88), (.05, 1.06), (d*.7, 1.), (d, .82))
        return form(
            glot(F, n, s, .09) + noise(n, s)*.9,
            ((1080, 6, 1.), (1620, 7, .9), (2550, 8, .55), (3700, 8, .3))
        )*pts(n, (0, 0), (.025, 1), (d*.75, .85), (d, 0))
    return wet(lay(1.35, (c(.36, 3, 455), 0, 1.), (c(.42, 5, 440), .6, .95)), 1.6, .3, .4)


@fx
def roar():
    n = ns(1.9)
    t = tm(n)
    f = pts(n, (0, 62), (.25, 96), (.9, 84), (1.9, 46))
    g = np.tanh(
        (glot(f, n, 3, .10) + .7*glot(f*.503, n, 5, .12) + noise(n, 4)*1.1)*(
            1 + .6*np.sin(TAU*np.cumsum(pts(n, (0, 24), (.4, 33), (1.9, 19)))/SR)
        )*1.6
    )
    y = form(g, ((310, 2.5, 1.), (720, 3, .9), (1350, 4, .55), (2600, 4, .3))) + lp(g, 170)*.6
    return np.tanh(wet(y*pts(n, (0, 0), (.09, .9), (.35, 1), (1.2, .75), (1.9, 0)), 2., .3, .6)*1.3)


@fx
def heartbeat():
    b = lambda f, s: np.sin(
        TAU*np.cumsum(f*(1 + .8*np.exp(-tm(ns(.3))/.02)))/SR
    )*expd(ns(.3), .17) + lp(noise(ns(.3), s), 160)*expd(ns(.3), .06)*1.5
    return lay(.85, (b(52, 1), 0, 1.), (b(62, 2), .24, .75))


@fx
def choir_hit():
    return wet(
        lay(
            1.1,
            *[(v_choir(float(hz(m)), .7, 1., m, 'ah', .012, .25), 0, .5) for m in (50, 57, 62, 65, 69, 74)],
            *[(v_organ(float(hz(m)), .6, .7, m), 0, .3) for m in (38, 50, 57)],
            (d_taiko(1., 3, 60, .9), 0, .7),
            (d_sub(1., 37, 1.), 0, .5)
        ),
        2.4,
        .4
    )


@fx
def string_tense():
    n = ns(1.9)
    t = tm(n)
    return wet(
        lay(
            1.9,
            *[
                (
                    v_strings(float(hz(m)), 1.6, .9, m, .05, .2)*(
                        (.55 + .45*np.sin(TAU*13.5*tm(ns(1.6 + .32)) + m))*pts(
                            ns(1.6 + .32),
                            (0, .35),
                            (1.5, 1),
                            (1.92, 1)
                        )
                    )[:, None],
                    0,
                    .5
                )
                for m in (77, 78, 83, 84)
            ],
            *[(v_strings(float(hz(m)), 1.6, .8, m, .2, .2), 0, .35) for m in (35, 36)]
        ),
        1.8,
        .35
    )


# ---------- weather ----------
@fx
def thunder():
    n = ns(3.4)
    r = rnd(9)
    c = sum(
        np.pad(bp(noise(ns(.25), 20 + i), 250, 7000)*expd(ns(.25), .09)*a, (ns(q), n - ns(q) - ns(.25)))
        for i, (q, a) in enumerate(((0, 1.), (.035, .8), (.07, 1.), (.13, .6), (.21, .45), (.33, .3)))
    )
    b = lp(noise(n, 4, 'brown'), 190, 2)*(.35 + .65*slow(n, 5, 26))*pts(n, (0, .5), (.1, 1), (1., .7), (3.4, 0))
    return np.tanh(
        wet(lay(3.4, (c, 0, 1.6, .1), (b, .02, 2.6, -.1), (d_sub(1., 34, 2.), .02, .7)), 2.6, .3, .7, .2)*1.15
    )


N4 = 4*SR


@fx
def fire_loop():
    r = rnd(1)
    y = (
        ln2(N4, 3, lambda f: bnd(40, 420, 2)(f)/f**.4)*.32*slow(N4, 4, 40, .55, 1.)[:, None]
        + ln2(N4, 6, bnd(350, 1500, 1))*.07*slow(N4, 8, 70, .1, 1.)[:, None]**2
    )
    for i in range(110):
        cput(
            y,
            pan(grain(i + 1, r.uniform(.0012, .006), r.uniform(700, 2500), 11000), r.uniform(-.8, .8)),
            r.random()*4,
            min(1.9, r.exponential(.42))
        )
    for i in range(9):
        cput(
            y,
            pan(modal(.05, r.uniform(500, 1200), ((1, 1, 1), (2.3, .6, .5)), i, .02, 1.2), r.uniform(-.6, .6)),
            r.random()*4,
            r.uniform(.3, .7)
        )
    return y


@fx
def wind_loop():
    y = ln2(N4, 5, lambda f: bnd(90, 700, 1)(f)/f**.5)*.16*slow(N4, 6, 6, .5, 1.)[:, None]
    for i, (f, q) in enumerate(((310, 7), (420, 9), (560, 10), (740, 12), (980, 13))):
        y += ln2(N4, 10 + i*3, rs(f, q))*(slow(N4, 30 + i, 6)**2.2)[:, None]*.2/(1 + i*.15)
    return y


@fx
def rain_loop():
    r = rnd(2)
    y = ln2(N4, 7, lambda f: bnd(900, 9000, 1)(f))*.13 + ln2(N4, 9, bnd(200, 900, 1))*.04
    for i in range(420):
        n = ns(r.uniform(.006, .016))
        f = r.uniform(1400, 5200)
        cput(
            y,
            pan(
                np.sin(TAU*np.cumsum(np.linspace(f, f*r.uniform(1.05, 1.5), n))/SR)*np.exp(-np.arange(n)/n*5),
                r.uniform(-1, 1)
            ),
            r.random()*4,
            r.exponential(.12)
        )
    return y


@fx
def cicada_loop():
    t = tm(N4)
    y = np.zeros((N4, 2))
    r = rnd(3)
    macro = np.interp(
        (t*1.) % 4,
        [0, .1, .5, .62, .75, 1.1, 1.22, 1.35, 1.7, 1.82, 1.95, 2.3, 2.42, 2.55, 3.3, 3.8, 4],
        [.12, 1, .9, .2, 1, .9, .2, 1, .9, .2, 1, .9, .3, 1, 1, .3, .12]
    )
    for ch, (off, g) in enumerate(((0, 1.), (1.5, .55))):
        m = np.roll(macro, int(off*SR))
        p = (.5 + .5*np.sin(TAU*(118 if ch == 0 else 104)*t))**3
        c = sum(
            np.sin(TAU*round(f*4)/4*t + r.random()*6)*a
            for f, a in (
                (3950 + ch*260, .6),
                (4310 + ch*260, 1.),
                (4760 + ch*250, .8),
                (5480 + ch*200, .4),
                (8600, .15)
            )
        )
        y += pan(c*p*m, -.5 + ch)*g*.3
    return y + circ(ln2(N4, 8, bnd(3800, 6500, 3)), bnd(100, 20000))*.045*(.6 + .4*np.sin(TAU*61*t))[:, None]


@fx
def wave_loop():
    n = 5*SR
    t = tm(n)
    y = np.zeros((n, 2))
    for off, g, s in ((0, 1., 1), (2.6, .6, 2)):
        u = (t - off) % 5
        a = np.interp(u, [0, 1., 1.5, 2.1, 5], [.05, .5, 1., .55, .05])
        h = np.interp(u, [0, 1.1, 1.6, 2.6, 5], [0, .15, 1., .45, 0])
        y += (
            ln2(n, 20 + s, lambda f: bnd(60, 600, 1)(f)/f**.35)*(a*g*.22)[:, None]
            + ln2(n, 30 + s, bnd(900, 7500, 1))*(h*g*.16)[:, None]
        )
    return y


@fx
def birds_loop():
    r = rnd(6)
    y = np.zeros((N4, 2))
    for b, (t0, f, k, d, gap, p) in enumerate(
        (
            (.1, 3600, 4, .07, .11, -.6),
            (1.35, 4700, 6, .045, .075, .5),
            (2.3, 2900, 2, .16, .24, -.2),
            (3.05, 3900, 5, .06, .1, .7),
            (.8, 5300, 3, .05, .09, .1),
            (1.95, 3400, 3, .09, .14, .85)
        )
    ):
        for i in range(k):
            n = ns(d)
            u = np.arange(n)/n
            F = f*(1 + .16*np.sin(np.pi*u*(1.5 + b % 2)) + .03*np.sin(TAU*28*tm(n)))*(1 + .02*i*(-1)**b)
            cput(
                y,
                pan((np.sin(TAU*np.cumsum(F)/SR) + .12*np.sin(2*TAU*np.cumsum(F)/SR))*np.hanning(n), p),
                t0 + i*gap,
                r.uniform(.5, .9)*(.55 if b > 3 else 1)
            )
    return cverb(y, 1.1, .3) + ln2(N4, 4, bnd(300, 3000, 1))*.006


# ---------- crowds and machines that run ----------
@fx
def crowd_loop():
    return cverb(_walla(N4, 3, 22, tilt=3800), .9, .2)


@fx
def murmur_loop():
    return cverb(_walla(N4, 7, 14, 85, 170, (.1, .28), (.02, .12), .22, 900), 1.3, .3)


@fx
def cheer_loop():
    r = rnd(5)
    y = _walla(N4, 9, 20, 180, 420, (.35, .9), (.02, .2), .05, 4600)
    for i in range(520):
        cput(
            y,
            pan(
                bp(noise(ns(.03), i + 1), r.uniform(700, 1200), r.uniform(2600, 5200), 1)*expd(ns(.03), .018),
                r.uniform(-1, 1)
            ),
            r.random()*4,
            r.uniform(.15, .5)
        )
    for t, f, p in ((.4, 2300, -.6), (1.9, 2700, .5), (3.1, 2100, .1)):
        n = ns(.5)
        cput(y, pan(np.sin(TAU*np.cumsum(f*(1 + .25*np.sin(np.pi*tm(n)/.5)))/SR)*np.hanning(n), p), t, .16)
    return cverb(y + ln2(N4, 11, bnd(500, 3200, 1))*.05*slow(N4, 12, 8, .6, 1.)[:, None], 1.6, .35)


@fx
def counter_loop():
    y = np.zeros((N4, 2))
    r = rnd(2)
    [
        cput(
            y,
            pan(
                modal(
                    .035,
                    1900*r.uniform(.95, 1.06),
                    ((1, 1, 1), (1.7, .6, .7), (3.1, .4, .4)),
                    i % 9 + 1,
                    .014,
                    .7,
                    10000
                ),
                r.uniform(-.15, .15)
            ),
            i*.05,
            r.uniform(.75, 1.)*(1.25 if i % 10 == 0 else 1)
        )
        for i in range(80)
    ]
    return y


@fx
def gear_loop():
    y = ln2(N4, 3, lambda f: rs(98, 9)(f) + .5*rs(196, 9)(f) + .18*bnd(300, 1500, 1)(f))*.07
    r = rnd(3)
    for i in range(8):
        cput(
            y,
            pan(modal(.3, 230, ((1, 1, 1), (2.41, .7, .7), (4.2, .5, .5), (6.6, .3, .3)), i % 4 + 1, .14, .8), .2),
            i*.5,
            1.
        )
    for i in range(32):
        cput(
            y,
            pan(
                modal(
                    .08,
                    720*(1.12 if i % 2 else 1),
                    ((1, 1, 1), (2.6, .6, .6), (4.9, .4, .4)),
                    i % 6 + 10,
                    .035,
                    .6
                ),
                -.3
            ),
            i*.125 + .06,
            .4
        )
    return cverb(y, .5, .15)


@fx
def fan_loop():
    t = tm(N4)
    tone = sum(
        np.sin(TAU*f*t + i)*a
        for i, (f, a) in enumerate(((95, .3), (190, .5), (380, .28), (570, .16), (761, .1), (1140, .05)))
    )
    return (
        ln2(N4, 4, lambda f: bnd(180, 2600, 1)(f)*(1 + 1.5*rs(620, 3)(f)))*.17
        + st(tone*(1 + .1*np.sin(TAU*1.5*t)))*.18
    )


@fx
def energy_loop():
    t = tm(N4)
    r = rnd(4)
    p = lambda f: 2*((f*t + (f*.37) % 1) % 1) - 1
    x = sum(circ(p(f), bnd(60, 1500, 2))*a for f, a in ((110, 1.), (110.75, .9), (165.25, .6), (220.5, .6), (55, .7)))
    y = (
        np.stack([x*(.7 + .3*np.sin(TAU*6*t)), x*(.7 + .3*np.sin(TAU*6*t + 1.6))], 1)*.2
        + st(np.sin(TAU*880*t)*(.5 + .5*np.sin(TAU*8*t))**2)*.05
    )
    for i in range(46):
        cput(
            y,
            pan(grain(i + 7, r.uniform(.002, .008), 2500, 12000), r.uniform(-.9, .9)),
            r.random()*4,
            r.exponential(.3)
        )
    return y


@fx
def spark_loop():
    r = rnd(8)
    y = np.zeros((N4, 2))
    t = tm(N4)
    for b in range(11):
        t0, d, p = r.random()*4, r.uniform(.05, .22), r.uniform(-.7, .7)
        n = ns(d)
        z = hp(np.tanh(saw(120., n)*3)*.35 + noise(n, b + 3)*1.1, 1300)*(
            rnd(b).random(n//200 + 1).repeat(200)[:n] > .45
        )
        cput(y, pan(fade(z, .001, .02), p), t0, r.uniform(.4, 1.))
        for i in range(int(r.integers(4, 12))):
            cput(
                y,
                pan(grain(b*20 + i, r.uniform(.001, .004), 3000, 14000), p + r.uniform(-.2, .2)),
                t0 + r.uniform(-.05, d + .25),
                r.uniform(.3, 1.4)
            )
    return y


def finish(name, x):
    x = st(np.asarray(x, float))
    x = x - x.mean(0)
    if name.endswith('_loop'):
        x = circ(x, lambda f: 1/np.sqrt(1 + (28/f)**6))
    else:
        x = hp(np.concatenate([np.zeros((8, 2)), x]), 24)
        m = np.abs(x).max(1)
        k = max(0, int(np.argmax(m > m.max()*.012)) - ns(.001))
        x = x[k:]
        m = np.abs(x).max(1)
        e = len(m) - int(np.argmax(m[::-1] > m.max()*.0035))
        x = fade(x[:min(len(x), e + ns(.03))], .0008, min(.12, len(x)/SR*.25))
    x = x*db(-3)/np.abs(x).max()
    return x[:, :1] if np.abs(x[:, 0] - x[:, 1]).max() < 1e-6 else x


NAMES = """
    whoosh whoosh_short whoosh_big slam boom taiko glint sparkle pop card_beep ding buzzer tick counter_loop
    stamp shutter flash paper page_flip news_spin pen scroll fire_loop wind_loop rain_loop thunder
    cicada_loop crow cough flag drumroll servo servo_big clunk lever gear_loop power_down neon_buzz snow_thud
    fan_loop iris_open eye_glow heartbeat energy_loop charge blast puff deflate party_horn spark_loop rocket
    crash gavel bell coin cash confetti cheer_loop crowd_loop murmur_loop typing scramble step_wet steam roar
    choir_hit gong magic string_tense leather button tada pen_sign glass birds_loop wave_loop
""".split()


if __name__ == '__main__':
    t0 = time.time()
    OUT.mkdir(parents=True, exist_ok=True)
    want = sys.argv[1:] or NAMES
    assert set(NAMES) <= set(FX), set(NAMES) - set(FX)
    rows = []
    for k in want:
        x = finish(k, FX[k]())
        assert np.isfinite(x).all(), k
        sf.write(OUT/f'{k}.wav', x.astype('float32'), SR, subtype='PCM_24')
        m = np.abs(x).max(1)
        rows.append((k, len(x)/SR, x.shape[1], int(np.argmax(m))/SR, lufs_max(x)))
    for k, d, c, p, l in rows:
        print(f'{k:14} {d:5.2f}s {c}ch  peak at {p:5.3f}s  {l:6.1f} LUFS')
    print(len(rows), 'effects in', round(time.time() - t0, 1), 's')
