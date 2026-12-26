"""The orchestra: sections on the film timeline, Mac General MIDI instruments (dls_render) layered with synth.py voices."""
import json, os, re, subprocess, pathlib, sys, hashlib
from synth import *
import soundfile as sf
ROOT = pathlib.Path(__file__).resolve().parent.parent
WORK = workdir()
GM = dict(
    piano=0, bright=1, harpsi=6, celesta=8, glock=9, mbox=10, vibes=11, marimba=12, xylo=13, tbell=14, hammond=16,
    church=19, reedorg=20, harmonica=22, nylon=24, steel=25, jazzg=26, clean=27, muteg=28, over=29, dist=30, harmg=31,
    abass=32, fbass=33, pbass=34, fless=35, slap=36, violin=40, viola=41, cello=42, cbass=43, trem=44, pizz=45,
    harp=46, timp=47, strings=48, slow=49, sstr=50, choir=52, doo=53, orch=55, trumpet=56, tbone=57, tuba=58, mtpt=59,
    horn=60, brass=61, ssax=64, asax=65, tsax=66, bsax=67, oboe=68, ehorn=69, bassoon=70, clar=71, picc=72, flute=73,
    rec=74, pan=75, bottle=76, shaku=77, whistle=78, ocar=79, warm=89, halo=94, shami=106, koto=107, kalimba=108,
    tinkle=112
)
LOW = {'timp', 'tuba', 'cbass', 'abass', 'fbass', 'pbass', 'fless', 'slap', 'cello', 'bassoon', 'tbone', 'bsax'}
SEMI = dict(C=0, D=2, E=4, F=5, G=7, A=9, B=11)


def pit(s):
    m = re.fullmatch(r'([A-G])([#b]*)(-?\d)', s)
    assert m, s
    return 12*(int(m[3]) + 1) + SEMI[m[1]] + m[2].count('#') - m[2].count('b')


def ps(s):
    return [pit(q) for q in s.split('+')] if isinstance(s, str) else ([s] if np.isscalar(s) else list(s))


def mel(s, b=0., tr=0, mul=1.):
    """'E5:.5 G5+B5:1! -:.5 C5:.25,' -> (beat, length, pitches, accent). ! = accent, , = short, - = rest"""
    out = []
    for q in s.replace('|', ' ').split():
        n, d = q.split(':')
        ac = d.count('!') - .6*d.count('?')
        st = ',' in d
        d = float(re.sub(r'[!,?]', '', d))*mul
        if n != '-':
            out.append((b, d*(.45 if st else 1), [p + tr for p in ps(n)], ac))
        b += d
    return out


def arp(ch, pat, b, step, dur=None, ac=()):
    c = ps(ch)
    return [
        (b + i*step, dur or step, [c[k % len(c)] + 12*(k//len(c))], 1 if i in ac else 0)
        for i, k in enumerate(pat) if k is not None
    ]


TL = json.loads((ROOT/'assets/timeline.json').read_text())
SH = {s['id']: s for s in TL['shots']}
LN = {l['id']: l for s in TL['shots'] for l in s['lines']}
VJ = json.loads((ROOT/'assets/voice/voice.json').read_text())


def wd(line, text, default=.5, k=0):
    """absolute time when a word starts"""
    l = LN.get(line)
    if not l:
        return None
    W = l.get('words') or VJ[line]['words']
    hit = [w for w in W if re.sub(r'[^a-z0-9$]', '', w[0].lower()).startswith(text)]
    return l['at'] + (hit[k][1] if len(hit) > k else default*VJ[line]['dur'])


def cue(shot, name, default):
    """absolute time of an effect cue of a shot, else shot start + default"""
    for q in SH[shot]['cues']:
        if q['s'] == name:
            return q['at']
    return SH[shot]['t0'] + default


# ---------- calibration: every voice at the same loudness, so the score can be balanced in dB ----------
def dls(jobs, tag):
    if not jobs:
        return
    n = min(4, len(jobs))
    P = []
    exe = WORK/'dls_render'
    src = ROOT/'tools/dls_render.swift'
    if not exe.exists() or exe.stat().st_mtime < src.stat().st_mtime:
        subprocess.run(['swiftc', '-O', str(src), '-o', str(exe)], check=True)
    jobs = sorted(jobs, key=lambda j: -j['len'])
    for k in range(n):
        f = WORK/f'{tag}_{k}.json'
        f.write_text(json.dumps(dict(sr=SR, jobs=jobs[k::n])))
        P.append(subprocess.Popen([str(exe), str(f)], stdout=subprocess.DEVNULL))
    assert all(p.wait() == 0 for p in P), 'dls_render failed'


def calib():
    f = WORK/'calib.json'
    if f.exists():
        return json.loads(f.read_text())
    d = WORK/'cal'
    d.mkdir(exist_ok=True)
    J = (
        [
            dict(out=str(d/f'{k}.wav'), len=1.6, prog=p, drum=False, notes=[[.05, 1., 45 if k in LOW else 67, 100]])
            for k, p in GM.items()
        ]
        + [
            dict(out=str(d/f'kit{p}.wav'), len=1.6, prog=p, drum=True, notes=[[.05, .2, 36, 110], [.5, .2, 38, 110]])
            for p in (0, 8, 16, 25, 32, 40, 48)
        ]
    )
    dls(J, 'cal')
    C = {}
    for j in J:
        x, _ = sf.read(j['out'], always_2d=True)
        C[pathlib.Path(j['out']).stem] = -23 - lufs_max(x)
    f.write_text(json.dumps(C))
    return C


CAL = calib()
_SC = {}


def scal(fn, kw, drum):
    k = (
        fn.__name__,
        tuple(
            sorted(
                (a, str(b))
                for a, b in kw.items()
                if a in (
                    'vow', 'mute', 'bright', 'fc', 'bri', 'full', 'drive', 'kind', 'f', 'dur', 'voices', 'singers'
                )
            )
        )
    )
    if k not in _SC:
        y = (
            fn(1., **{a: b for a, b in kw.items()}) if drum
            else fn((110., 164.8, 220.), 1., **kw) if fn is v_gtr
            else fn(82.4 if fn is v_bass else 392., 1., **{a: b for a, b in kw.items() if a not in ('bend',)})
        )
        y = y if y.ndim == 2 else np.stack([y, y], 1)*.7071
        _SC[k] = -23 - lufs_max(np.concatenate([y, np.zeros((ns(.4), 2))]))
    return _SC[k]


SECTIONS = []
HITS = []
_IX = {s['id']: i for i, s in enumerate(TL['shots'])}


def shot_end(k):
    i = _IX[k] + 1
    return TL['shots'][i]['t0'] if i < len(TL['shots']) else TL['total']


class Sec:
    PRE = .1

    def __init__(
        s, a, b=None, beat=.5, grid=None, lufs=-18, peak=None, wet=.2, ir=(2.2, .018, .55), end='ring', tail=.45,
        start=0., fx=None, seed=1, name=None
    ):
        s.id = name or a
        s.t0 = SH[a]['t0'] + start
        s.t1 = shot_end(b or a)
        s.d = s.t1 - s.t0
        s.grid = grid or [(0, 0.), (1, beat)]
        s.lufs, s.peak, s.wet, s.ir, s.end, s.tail, s.fx = lufs, peak, wet, ir, end, tail, fx
        s.parts = []
        s.r = rnd(seed*977 + len(SECTIONS))
        s.n = 0
        SECTIONS.append(s)

    def T(s, b):
        g = s.grid
        for i in range(len(g) - 1):
            if b < g[i+1][0] or i == len(g) - 2:
                (x0, y0), (x1, y1) = g[i], g[i+1]
                return y0 + (b - x0)*(y1 - y0)/(x1 - x0)

    def rel(s, t):
        return t - s.t0

    def _ev(s, notes, sec, vel, leg, hum, strum, ramp):
        E = []
        notes = mel(notes) if isinstance(notes, str) else notes
        for i, (b, d, p, *ac) in enumerate(notes):
            ac = ac[0] if ac else 0
            t = b if sec else s.T(b)
            e = b + d if sec else s.T(b + d)
            j = 0 if (ac >= 1 or not hum) else float(np.clip(s.r.normal(0, .005), -.01, .01))*hum
            v = vel*(1 + .16*ac)*(1 + .05*s.r.normal())
            v *= ramp[0] + (ramp[1] - ramp[0])*clip01((t)/max(s.d, .01)) if ramp else 1
            for k, q in enumerate(ps(p)):
                E.append([t + j + k*strum, max(.03, (e - t)*leg - k*strum), q, v*(1 - .03*k*(strum > 0))])
        return E

    def gm(
        s, inst, notes, db_=0., pan_=0., send=1., vel=88, leg=.95, wide=0., hum=1, strum=0., oct=0, sec=0, env=None,
        eq=None, bend=None, cc=None, ramp=None, rng_=2
    ):
        E = [[a, d, p + 12*oct, min(127, v)] for a, d, p, v in s._ev(notes, sec, vel, leg, hum, strum, ramp)]
        for m in ((-1, 1) if wide else (0,)):
            f = WORK/'p'/f'{s.id}_{s.n}.wav'
            s.n += 1
            be = [[x[0] + s.PRE, x[1]] for x in (bend or [])]
            be = ([[0, m*.06]] if m and not be else [[a, v + m*.06] for a, v in be])
            job = dict(
                out=str(f),
                len=s.d + s.tail + s.PRE + .2,
                prog=GM[inst],
                drum=False,
                range=rng_,
                notes=[[max(0, a + s.PRE + (m*.004 if m else 0)), d, p, max(1, v*(1 + .04*m))] for a, d, p, v in E],
                bend=be,
                cc=[[a + s.PRE, k, v] for a, k, v in (cc or [])]
            )
            s.parts.append(('gm', job, db_ + CAL[inst] - (3 if wide else 0), pan_ + m*wide, send, env, eq))
        return s

    def kit(s, notes, kit=0, db_=0., send=.4, vel=100, sec=0, hum=1, env=None, eq=None, ramp=None, pan_=0.):
        """notes: list of (beat, drum number, velocity factor)"""
        N = []
        for b, d, *v in notes:
            t = b if sec else s.T(b)
            v = v[0] if v else 1.
            j = 0 if v >= 1 or not hum else float(np.clip(s.r.normal(0, .004), -.008, .008))
            g = ramp[0] + (ramp[1] - ramp[0])*clip01(t/max(s.d, .01)) if ramp else 1
            N.append([max(0, t + j + s.PRE), .12, d, min(127, vel*v*g*(1 + .05*s.r.normal()))])
        f = WORK/'p'/f'{s.id}_{s.n}.wav'
        s.n += 1
        s.parts.append(
            (
                'gm',
                dict(out=str(f), len=s.d + s.tail + s.PRE + .2, prog=kit, drum=True, notes=N),
                db_ + CAL[f'kit{kit}'],
                pan_,
                send,
                env,
                eq
            )
        )
        return s

    def sy(
        s, fn, notes, db_=0., pan_=0., send=1., vel=.8, leg=1., hum=1, strum=0., oct=0, sec=0, env=None, eq=None,
        ramp=None, chord=0, **kw
    ):
        E = s._ev(notes, sec, vel, leg, hum, 0 if chord else strum, ramp)
        s.parts.append(('sy', (fn, E, oct, chord, kw), db_ + scal(fn, kw, 0), pan_, send, env, eq))
        return s

    def dr(s, fn, times, db_=0., pan_=0., send=.5, sec=0, env=None, eq=None, hum=1, spread=0., **kw):
        """own drums at beats (or seconds): number or (time, velocity)"""
        E = [(t, 1.) if np.isscalar(t) else t for t in times]
        s.parts.append(
            (
                'dr',
                (
                    fn,
                    [
                        (
                            (t if sec else s.T(t)) + (0 if v >= 1 or not hum else float(s.r.normal(0, .003))),
                            v,
                            float(s.r.uniform(-spread, spread))
                        )
                        for t, v in E
                    ],
                    kw
                ),
                db_ + scal(fn, kw, 1),
                pan_,
                send,
                env,
                eq
            )
        )
        return s

    def mark(s, t, what):
        """remember a musical event for the picture: assets/audio/music_hits.txt"""
        HITS.append((s.t0 + t, what))
        return s

    def hit(s, t, size=1., low='D2', chord='D4+F4+A4', dur=.5, db_=0., orch=1, cym=1, choir=0, sub=1):
        """one big orchestral blow at t seconds after the start of the section"""
        s.mark(t, 'hit' if size < 1 else 'big hit')
        L = ps(low)[0]
        g = db_ + 20*np.log10(size)
        n = [(t, dur, chord, 1)]
        k = dict(sec=1, hum=0)
        s.dr(d_taiko, [(t, 1.), (t + .007, .85), (t + .013, .8)], g + 1, sec=1, spread=.55, send=.8)
        if sub:
            s.dr(d_sub, [t], g - 2, sec=1, send=.1)
        if cym:
            s.dr(d_crash, [(t, 1.)], g + (size - 1)*4, sec=1, send=.5)
        s.gm('timp', [(t, dur, [L if L < 50 else L - 12], 1)], g - 3, vel=118, **k).gm(
            'piano',
            [(t, dur, [L - 12, L], 1)],
            g - 5,
            vel=120,
            **k
        )
        if orch:
            s.gm('orch', [(t, min(dur, .5), [L + 24], 1)], g - 7, vel=115, **k)
            s.sy(v_brass, n, g - 3, vel=1., bright=1.15, **k)
            s.gm('tbone', [(t, dur, [L, L + 12], 1)], g - 4, vel=118, pan_=.25, **k)
            s.gm('strings', [(t, dur, [L, L + 12] + ps(chord), 1)], g - 3, vel=118, wide=.5, **k)
        if choir:
            s.sy(v_choir, [(t, dur*1.3, chord, 1)], g - 3, att=.03, **k)
        return s

    def raw(s, parts=None):
        n = ns(s.d + s.tail + .2)
        pre = ns(s.PRE)
        dry = np.zeros((n + pre, 2))
        wet = np.zeros((n + pre, 2))
        for kind, p, g, pn, send, env, eq in (s.parts if parts is None else parts):
            if kind == 'gm':
                x, _ = sf.read(p['out'], dtype='float64', always_2d=True)
                y = x[:n+pre]
                y = y if p['drum'] else pan(y.mean(1), pn)*1.414
                q = np.zeros((n + pre, 2))
                q[:len(y)] = y
                y = q
            elif kind == 'sy':
                fn, E, oc, chord, kw = p
                y = np.zeros((n + pre, 2))
                group = {}
                if chord:
                    for a, d, q, v in E:
                        group.setdefault((round(a, 3), round(d, 3)), []).append((q, v))
                    for (a, d), Q in group.items():
                        mixin(
                            y,
                            _st(
                                fn(
                                    [float(hz(q + 12*oc)) for q, _ in Q],
                                    d,
                                    vel=min(1.15, Q[0][1]),
                                    seed=int(a*977) + 3,
                                    **kw
                                ),
                                pn
                            ),
                            a + s.PRE
                        )
                else:
                    for i, (a, d, q, v) in enumerate(E):
                        mixin(
                            y,
                            _st(fn(float(hz(q + 12*oc)), d, vel=min(1.15, v), seed=i*7 + int(q), **kw), pn),
                            a + s.PRE
                        )
            else:
                fn, E, kw = p
                y = np.zeros((n + pre, 2))
                memo = {}
                for i, (a, v, pq) in enumerate(E):
                    k = (round(v, 2), i % 4)
                    memo.setdefault(k, None)
                    z = memo[k] if memo[k] is not None else fn(v, seed=i % 4 + 1, **kw)
                    memo[k] = z
                    mixin(y, _st(z, pn + pq), a + s.PRE)
            for e in eq or []:
                y = {
                    'hp': lambda: hp(y, e[1]),
                    'lp': lambda: lp(y, e[1]),
                    'peak': lambda: biq(y, 'peak', *e[1:]),
                    'high': lambda: biq(y, 'high', *e[1:]),
                    'low': lambda: biq(y, 'low', *e[1:])
                }[e[0]]()
            if env:
                y *= db(np.interp(tm(n + pre) - s.PRE, [q[0] for q in env], [q[1] for q in env]))[:, None]
            y *= db(g)
            dry += y
            wet += y*send
        return dry[pre:] + (verb(hp(wet, 170), room(*s.ir))[pre:pre+n]*s.wet if s.wet else 0)

    def render(s):
        n = ns(s.d + s.tail + .2)
        out = hp(s.raw(), 27)
        if s.fx:
            out = s.fx(out)
        m = int(round(s.t1*SR)) - int(round(s.t0*SR))
        lv = lufs(out[:m]) if s.peak is None else None
        out *= db(s.lufs - lv) if s.peak is None else db(s.peak)/np.abs(out[:m]).max()
        out = np.where(np.abs(out) > .6, np.sign(out)*(.6 + .36*np.tanh((np.abs(out) - .6)/.36)), out)
        if s.end == 'cut':
            k = ns(.014)
            out[m-k:m] *= np.linspace(1, 0, k)[:, None]
            out[m:] = 0
        elif s.end == 'damp':
            k = ns(.07)
            out[m-k:m] *= (.5 + .5*np.cos(np.pi*np.arange(k)/k))[:, None]
            out[m:] = 0
        else:
            k = ns(s.tail)
            out[m:m+k] *= (.5 + .5*np.cos(np.pi*np.arange(k)/k))[:, None]
            out[m+k:] = 0
        return out


def _st(y, p):
    return pan(y, p) if y.ndim == 1 else (pan(y, p) if p else y)


def clip01(v):
    return min(1., max(0., v))


def rock(b0, b1, kick=(0, .75, 1), snare=(.5, 1.5), hat=.25, crash=(), per=2., kn=36, sn=40, hn=42, v=1.):
    """drum pattern repeated every `per` beats"""
    N = []
    b = b0
    while b < b1 - 1e-6:
        for x in kick:
            N.append((b + x, kn, 1.*v))
        for x in snare:
            N.append((b + x, sn, 1.02*v))
        k = 0
        while k*hat < per - 1e-6:
            N.append((b + k*hat, hn, (.82 if k % 2 == 0 else .55)*v))
            k += 1
        b += per
    return [q for q in N if q[0] < b1 - 1e-6] + [(x, 49, 1.1) for x in crash]


def compose(out, total):
    (WORK/'p').mkdir(exist_ok=True)
    for f in (WORK/'p').glob('*.wav'):
        f.unlink()
    dls([p[1] for s in SECTIONS for p in s.parts if p[0] == 'gm'], 'job')
    M = np.zeros((ns(total), 2))
    rep = []
    from concurrent.futures import ThreadPoolExecutor
    with ThreadPoolExecutor(4) as ex:
        R = list(ex.map(lambda s: s.render(), SECTIONS))
    for s, y in zip(SECTIONS, R):
        mixin(M, y, s.t0)
        rep.append((s.id, s.t0, s.d, lufs(y[:ns(s.d)]), float(np.abs(y).max())))
    M = np.tanh(M*1.12)/np.tanh(1.12)*.98
    M = np.clip(M, -.985, .985)
    k = ns(.02)
    M[-k:] *= np.linspace(1, 0, k)[:, None]
    pathlib.Path(out).parent.mkdir(parents=True, exist_ok=True)
    tmp = pathlib.Path(out).with_suffix('.part.wav')
    sf.write(tmp, M.astype('float32'), SR, subtype='PCM_24')
    os.replace(tmp, out)
    pathlib.Path(out).with_suffix('.json').write_text(json.dumps(dict(timeline=digest(TL))))
    T = sorted(HITS)
    S = TL['shots']
    sh = lambda t: [q for q in S if q['t0'] <= t + .002][-1]
    (
        pathlib.Path(out)
        .with_name('music_hits.txt')
        .write_text(
            'What the music does, for the picture. Written by tools/music.py.\nshot        in shot   in film\n'
            + ''.join(f"{sh(t)['id']:10}{t-sh(t)['t0']:9.3f}{t:10.3f}  {w}\n" for t, w in T)
        )
    )
    return M, rep
