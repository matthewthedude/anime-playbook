"""Original score of the film, written in code. Reads assets/timeline.json, writes assets/audio/music.wav.
usage: music.py [out.wav]    themes: VILLAIN, JINGLE, OPENING, OATH, SLEAZE"""
import time
T00 = time.time()
from band import *
R0 = lambda shot: SH[shot]['t0']
LAT = lambda line, shot: LN[line]['at'] - R0(shot)

# ================================================================ themes
def villain(s, h, big=1.):
    """organ, choir and low strings around the turn F E C# D. grid: beat 0 and beat 1 are the two blows"""
    a, b = s.T(0), s.T(1)
    org = 'D2+D3+F3+A3+D4+F4:1! Eb2+Eb3+G3+Bb3+Eb4+G4:1! C#2+C#3+G3+Bb3+E4+G4:1 D2+D3+F3+A3+D4+F4+A4:1.6!'
    turn = mel('Eb3:.25 G3:.25 | E3:.25 C#3:.25 E3:.25 G3:.25 | F3:.25! E3:.25 C#3:.25 D3:.85!', 1.5)
    (
        s.gm('trem', [(0, s.d, 'D2+A2+D3')], -6, sec=1, wide=.5, env=[(0, -16), (a, -3), (s.d, 0)])
        .sy(v_choir, [(0, a + .05, 'D3+A3')], -9, sec=1, vow='oo', env=[(0, -14), (a, 0)])
        .dr(d_swell, [max(0, a - .42)], -9, sec=1, dur=min(.42, a) if a > .1 else .1)
    )
    (
        s.sy(v_organ, org, -1, leg=.985, hum=0, send=1.3)
        .gm('church', org, -5, hum=0, send=1.3)
        .sy(v_choir, 'D4+F4+A4:1! Eb4+G4+Bb4:1! E4+G4+Bb4:1 F4+A4+D5:1.6!', -4, vow='ah', att=.05, hum=0, send=1.4)
        .gm('choir', 'D4+A4:1 Eb4+Bb4:1 E4+Bb4:1 F4+D5:1.6', -7, wide=.4)
    )
    (
        s.gm('cello', turn, 6, pan_=.3, vel=108)
        .gm('cbass', turn, 1, oct=-1, pan_=.45)
        .gm('bassoon', turn, 1, pan_=-.2, vel=104)
        .sy(v_strings, turn, 2, att=.03)
        .gm('tbone', turn, -1, vel=96)
        .gm(
            'harpsi',
            arp('Eb4+G4+Bb4+Eb5', (3, 2, 1, 0, 1, 2, 3, 2), 1, .125)
            + arp('E4+G4+Bb4+C#5', (3, 2, 1, 0, 1, 2, 3, 2), 2, .125)
            + arp('D4+F4+A4+D5', (3, 2, 1, 0, 1, 2, 3, 4, 3, 2, 1, 0), 3, .125),
            -4,
            pan_=-.45
        )
    )
    L = min(.6, s.T(2) - b - .03)
    s.hit(a, .8*big, 'D2', 'D4+F4+A4', min(.6, b - a - .03), 1, choir=1).hit(
        b, 1.*big, 'Eb2', 'Eb4+G4+Bb4', L, 2, choir=L > .4
    )
    return s


def jingle(shot, b, lu, last, sweet=0, end='cut', tail=.3, b0=0):
    """little shop jingle in C; its last note (beat 4) falls on `last` seconds; b0 = start later in the tune"""
    b = min(b, (last - .02)/(4 - b0))
    s = Sec(shot, grid=[(b0, last - (4 - b0)*b), (4, last)], lufs=lu, wet=.17, ir=(1.2, .01, .4), end=end, tail=tail)
    F = lambda m, o=0: [
        (q, d, [p + 12*o for p in ps(c)], a) for q, d, c, a in (mel(m) if isinstance(m, str) else m) if q >= b0 - 1e-6
    ]
    m = 'E5:.5 G5:.5 C6:.75! D6:.25 A5:.5 C6:.5 B5:.5 D6:.5 E6:1.3!'
    (
        s.gm('glock', F(m), 0, vel=94, leg=1.5)
        .gm('celesta', F(m), -4, leg=1.4, pan_=.2)
        .gm('ocar', F(m), -8 if not sweet else -5, leg=.9, pan_=-.15)
        .gm('pizz', F(m, -1), -5)
    )
    (
        s.gm('pizz', F('C3:.5! -:.5 E3:.5 -:.5 F3:.5! -:.5 G3:.5 -:.5 C3:.5!'), 0, pan_=.1)
        .gm('abass', F('C2:.5! -:.5 E2:.5 -:.5 F2:.5! -:.5 G2:.5 -:.5 C2:.6!'), -3)
        .gm(
            'nylon',
            F('-:.5 E4+G4+C5:.4 -:.6 G4+C5+E5:.4 -:.6 A4+C5+F5:.4 -:.6 F4+B4+D5:.4 -:.1 E4+G4+C5+E5:1.2'),
            -5,
            pan_=-.4,
            strum=.012
        )
        .gm('pizz', F('-:.5 E4+G4:.4, -:.6 G4+C5:.4, -:.6 A4+C5:.4, -:.6 F4+B4:.4,'), -4, pan_=-.3)
    )
    s.kit(
        [
            q
            for q in [(0, 81), (2, 81, .8), (4, 81)]
            + [(q + .5, 76, .8) for q in range(4)]
            + [(q, 54, .7) for q in (1, 3)]
            + [(4, 80, .9)]
            if q[0] >= b0
        ],
        0,
        -6,
        vel=84
    )
    if sweet:
        (
            s.gm('strings', F('C4+E4+G4:1 C4+E4+G4:1 C4+F4+A4:1 B3+F4+G4:1 C4+G4+E5:1.8'), -7, wide=.5)
            .sy(v_choir, F('E4+G4:2 F4+A4:1 F4+G4:1 E4+G4+C5:1.8'), -8, vow='oo')
            .gm('harp', arp('C4+E4+G4', range(12), 4, .13, .8), -5, pan_=.35)
        )
    return s


O = 'G5:.75! F#5:.25 G5:.5 A5:.5 | B5:1! A5:.5 F#5:.5 | G5:.5! A5:.5 B5:.5 D6:.5 | E6:1.5!'
OC = ['C', 'D', 'B', 'D', 'C', 'D', 'E']
OV = ['E4+G4+C5', 'D4+A4+D5', 'F#4+B4+D5', 'F#4+A4+D5', 'G4+C5+E5', 'A4+D5+F#5', 'G#4+B4+E5']
OB = ['C2', 'D2', 'B1', 'F#2', 'C2', 'D2', 'E2']
OP = ['C3+G3+C4', 'D3+A3+D4', 'B2+F#3+B3', 'D3+A3+D4', 'C3+G3+C4', 'D3+A3+D4', 'E3+B3+E4']


def opening(s, tr=0, b0=0, n=7, last=1.5, bells=0, choir=1, guitar=1, drums=1, hits=(0, 2, 4, 6), power=1.):
    """the hero theme: C D | Bm D/F# | C D | E, tune on brass with violins and guitar above. b0..n = which chords are played"""
    B = [b for b in range(b0, n)]
    L = lambda b: last if b == 6 else 1.
    cut = lambda v: [(b - b0, d, p, a) for b, d, p, a in v if b0 - 1e-6 <= b < n]
    m = cut(mel(O, 0, tr))
    X = lambda V, o=0: [(b - b0, L(b), [q + tr + o for q in ps(V[b])], 1 if b in hits else 0) for b in B]
    (
        s.gm('trumpet', [(b, d, [q - 12 for q in p], a) for b, d, p, a in m], 5, pan_=-.2, vel=106)
        .gm('brass', [(b, d, [q - 12 for q in p], a) for b, d, p, a in m], 2, pan_=.15, vel=106)
        .sy(v_brass, [(b, d, [q - 12 for q in p], a) for b, d, p, a in m], 2, bright=1.1)
        .gm('strings', m, 0, wide=.5)
        .sy(v_strings, m, -1, att=.03)
        .gm('picc', m, -8, pan_=.3)
    )
    if guitar:
        s.sy(v_lead, m, -1, pan_=.1, send=1.2)
    s.gm('horn', X(OV), -4, wide=.35).gm('tbone', X(OP), -5, pan_=.3).gm('strings', X(OV), -7, wide=.65)
    s.gm(
        'sstr',
        [
            q
            for b in B
            for q in arp(
                '+'.join(OV[b].split('+')),
                (0, 1, 2, 1, 2, 1, 0, 1) if b < 6 else (2, 1, 0, 1, 2, 1, 0, 1, 2, 1, 0, 1),
                b - b0,
                .125
            )
        ],
        -7,
        wide=.4
    )
    if tr:
        s.parts[-1][1]['notes'] = [[a, d, p + tr, v] for a, d, p, v in s.parts[-1][1]['notes']]
        s.parts[-2][1]['notes'] = [[a, d, p + tr, v] for a, d, p, v in s.parts[-2][1]['notes']]
    ba = [
        (b - b0 + k*.25, .22 if b < 6 else last, [pit(OB[b]) + tr], 1 if k == 0 else 0)
        for b in B
        for k in range(4 if b < 6 else 1)
    ]
    s.gm('pbass', ba, 0).sy(v_bass, ba, -4)
    if guitar:
        g = X(OP)
        s.sy(v_gtr, [(b, d if b == 6 - b0 else .46, p, 1) for b, d, p, a in g], -2, chord=1, hum=0, send=.5).sy(
            v_gtr,
            [(b + .5, .44, p, 0) for b, d, p, a in g if b != 6 - b0],
            -5,
            chord=1,
            send=.5
        )
    if choir:
        s.sy(v_choir, X(OV), -8, att=.05, vow='ah').gm('choir', X(OV), -10, wide=.5)
    if bells:
        s.gm(
            'tbell',
            [(b, 1.5, [q - 12 for q in p][:1], 1) for b, d, p, a in m if a],
            -4,
            pan_=-.35
        ).gm('glock', m, -9, pan_=.4)
    e = (6 if n > 6 else n) - b0
    if drums:
        (
            s.kit(
                rock(0, e, (0, .375, 1, 1.25), (.5, 1.5), .125, [b - b0 for b in hits if b0 <= b < n]),
                16,
                4,
                vel=112
            )
            .dr(d_kick, [q + x for q in range(int(e)) for x in (0,)], 3)
            .dr(d_snare, [q + .5 for q in range(int(e))], 1)
            .kit([(e - .5 + k*.125, d, 1.) for k, d in enumerate((48, 47, 45, 43))], 16, -1, vel=118)
        )
    for b in hits:
        if b0 <= b < n:
            s.hit(
                s.T(b - b0),
                power*(.75 + .04*b),
                OB[b] if not tr else [pit(OB[b]) + tr],
                [q + tr for q in ps(OV[b])],
                .42 if b < 6 else last*.45,
                -2 if b < 6 else 1,
                orch=b in (0, 6)
            )
    return s


def oath_tune(tr=0, b=0):
    return mel('A4:.5 D5:1.25! E5:.25 F#5:.75! E5:.25 D5:.5 A5:1.5!', b, tr)


def sleaze(
    s,
    tag=0,
    sax='B4:.25! D5:.25 E5:.5! G5:.25 F#5:.125 E5:.125 D5:.25 B4:.25 A#4:.125 A4:.125 G4:.25 E4:.5 | -:.25 G4:.25 A4:.25 A#4:.25 B4:1.2!',
    n=4.5
):
    """slow funk in E for the man who sells to all sides"""
    sx = mel(sax)
    be = (
        [[s.T(b) + k*.03, -1.6*(1 - k/4)] for b, d, p, a in sx if a for k in range(5)]
        + [[s.T(sx[-1][0]) + .32 + k*.03, .35*np.sin(k*.98)] for k in range(24)]
    )
    be = sorted(be, key=lambda q: q[0])
    (
        s.gm('tsax', sx, 4, bend=be, vel=104, send=1.2, leg=.93)
        .sy(v_lead, sx, -12, oct=0, pan_=.1)
        .gm(
            'slap',
            [
                q
                for q in mel(
                    'E2:.25! -:.25 E3:.125 E2:.125 -:.25 | D3:.25 E3:.25 -:.125 G2:.125 G#2:.25 | A2:.25! -:.25 A3:.125 A2:.125 -:.25 | B2:.25 D3:.25 D#3:.25 B2:.25 | E2:.6! '
                )
                if q[0] < n
            ],
            1,
            vel=108
        )
    )
    s.gm(
        'muteg',
        [(b + .25*k, .1, 'D4+G4+B4', 0) for b in range(int(n)) for k in ((1, 2, 3) if b % 2 else (0, 2, 3))],
        -6,
        pan_=-.45,
        hum=1
    ).gm(
        'jazzg',
        [(b, .3, 'E3+G#3+D4+G4', 0) for b in (0, 2)] + [(b + .5, .2, 'E3+G#3+D4+G4', 0) for b in (1, 3) if b < n],
        -3,
        pan_=.45,
        strum=.008
    )
    (
        s.gm('hammond', 'E3+G#3+D4:2 A3+C#4+G4:1 B3+D#4+A4:1 E3+G#3+D4+G4:.7', -10, wide=.4)
        .kit(
            [
                q
                for b in range(0, int(n) + 1, 2)
                for q in (
                    (b, 36), (b + .625, 36, .75), (b + 1.375, 36, .8), (b + .5 + 0, 37, .5), (b + 1, 38, 1.),
                    (b + .875, 38, .28), (b + 1.625, 38, .3)
                )
            ]
            + [(k*.125, 42, .75 if k % 4 == 0 else .4) for k in range(int(n*8))],
            8,
            0,
            vel=104
        )
        .kit([(1, 39, .8), (3, 39, .8)], 0, -8)
    )
    if tag:
        b = n - .5
        (
            s.gm('brass', [(b, .16, 'G#4+B4+D5+G5', 1)], 1, vel=118)
            .sy(v_brass, [(b, .15, 'G#4+D5+G5', 1)], 0)
            .dr(d_kick, [b], 0)
            .kit([(b, 49, .8), (b, 38, 1.)], 8, 0)
        )
    return s


# ================================================================ the film, shot by shot
s = Sec(
    'dario',
    grid=[(0, cue('dario', 'glint', .44) - R0('dario')), (1, cue('dario', 'slam', 1.21) - R0('dario'))],
    lufs=-16.5,
    wet=.36,
    ir=(2.9, .02, .6),
    end='cut'
)
villain(s, 1)
jingle('twenty', .355, -18.5, 1.44, end='cut')

# title card: pick-up fill, then the hero theme on the three title blows
s = Sec('title', grid=[(0, .3), (2, 1.35), (4, 2.35), (6, 3.34)], lufs=-14.5, wet=.22, ir=(1.9, .015, .5), tail=.35)
(
    s.dr(d_swell, [0.], -4, sec=1, dur=.3)
    .kit([(.02, 48, 1.), (.09, 47, 1.), (.16, 45, 1.), (.23, 43, 1.1)], 16, 1, sec=1, vel=118)
    .gm('brass', [(.05, .1, 'B4'), (.13, .1, 'B4'), (.21, .1, 'D5')], -1, sec=1)
)
opening(s, last=1.2)

# 1956: a warm summer that never gets its last chord
s = Sec(
    'ten',
    'summer',
    grid=[(0, 0.), (9.9, SH['beards']['t0'] - R0('ten'))],
    lufs=-20.5,
    wet=.26,
    ir=(2.0, .02, .6),
    end='cut'
)
tune = 'F#5:1.5 E5:.25 F#5:.25 | B5:1 A5:.5 F#5:.5 | A5:1 D5:.5 F#5:.5 | G5:1 F#5:.5 E5:.5 | E5:.5 D5:.5 E5:.5 G5:.45'
ac = [
    ('D3+A3+D4+F#4+A4', 0, 2), ('G2+D3+B3+D4+F#4', 2, 2), ('F#2+C#3+A3+C#4+E4', 4, 1), ('B2+F#3+A3+D4+F#4', 5, 1),
    ('E3+G3+D4+F#4+B4', 6, 2), ('A2+E3+A3+D4+G4', 8, 1), ('A2+E3+G3+C#4+G4', 9, .9)
]
(
    s.gm('flute', tune, 0, vel=84, pan_=-.15, ramp=(.92, 1.08))
    .gm('violin', tune, -4, oct=-1, wide=.3, vel=78)
    .sy(v_strings, tune, -8, oct=-1, att=.12)
    .gm(
        'nylon',
        [
            q
            for c, b, d in ac
            for q in arp(c, (0, 1, 2, 3, 4, 3, 2, 1) if d == 2 else (0, 2, 3, 4), b, .25, .9) if q[0] < 9.85
        ],
        -1,
        pan_=.3,
        vel=80
    )
    .gm(
        'steel',
        [
            q
            for c, b, d in ac
            for q in arp(c, (None, 3, None, 4, None, 3, None, 2) if d == 2 else (None, 3, None, 2), b, .25, .7)
            if q[0] < 9.85
        ],
        -7,
        pan_=-.45
    )
)
(
    s.gm('slow', [(b, d, '+'.join(c.split('+')[2:]), 0) for c, b, d in ac], -6, wide=.6, vel=74)
    .gm('abass', [(b, d*.9, [ps(c)[0] if ps(c)[0] < 48 else ps(c)[0] - 12], 0) for c, b, d in ac], -3)
    .gm(
        'harp',
        arp('D4+F#4+A4+D5', range(8), 0, .07, 1.2)
        + arp('G4+B4+D5+F#5', range(6), 2, .08, 1.)
        + arp('E4+G4+B4+D5', range(6), 6, .08, 1.),
        -7,
        pan_=-.35
    )
    .kit([(0, 81, .6), (2, 81, .5), (4, 80, .5), (6, 81, .5), (8, 81, .5)], 0, -10)
    .gm('horn', 'F#4:2 D4:2 C#4:1 D4:1 B3:2 A3:1 G3:.9', -11, vel=70)
)

# seventy years later: one temple bell and wind
s = Sec('beards', lufs=-24, wet=.5, ir=(3.6, .03, .6), tail=.5)
s.mark(.015, 'temple bell')
s.sy(v_bell, [(.015, 2.8, 'G#2', 1)], 0, sec=1, hum=0, vel=1.)
w = ns(s.d + .5)
s.parts.append(
    (
        'dr',
        (
            lambda v, seed=1, **k: pan(
                bp(noise(w, 11, 'pink'), 260, 900)*(.5 + .5*np.sin(np.linspace(-1.2, 5, w)))*.22
                + bp(noise(w, 12), 1400, 2300)*(np.maximum(0, np.sin(np.linspace(-1.5, 4.6, w))))**2*.05,
                0
            ),
            [(0, 1., 0)],
            {}
        ),
        2,
        0,
        .4,
        None,
        None
    )
)

# the neuron: curious plucks, clues step upwards, a yes and a no
s = Sec('neuron', beat=.5, lufs=-20.5, wet=.16, ir=(1.1, .01, .45), tail=.2)
a, u, c, v, y, n = Q = [
    s.rel(wd('L07', q, k))
    for q, k in (('adds', .4), ('up', .45), ('clues', .5), ('votes', .67), ('yes', .8), ('no', .9))
]
B = lambda x: x/.5
e = int(B(a)*2)/2
[s.mark(*q) for q in zip(Q, ('clue 1', 'clue 2', 'clue 3', 'suspense', 'YES sting', 'NO wah'))]
(
    s.gm(
        'pizz',
        [q for q in mel('F2:.5! C3:.5 A3:.5 C3:.5 D2:.5! A2:.5 F3:.5 A2:.5 G2:.5! D3:.5 Bb3:.5 D3:.5') if q[0] < e],
        0,
        pan_=.15
    )
    .gm(
        'pizz',
        [
            q
            for q in mel('C5:.5! A4:.25 C5:.25 F5:.5 E5:.5 D5:.5! C5:.25 D5:.25 A4:1 Bb4:.5 A4:.25 Bb4:.25 D5:.5')
            if q[0] < e
        ],
        -1,
        pan_=-.25
    )
    .gm(
        'clar',
        [
            q
            for q in mel('C5:.5! A4:.25 C5:.25 F5:.5 E5:.5 D5:.5! C5:.25 D5:.25 A4:1 Bb4:.5 A4:.25 Bb4:.25 D5:.5')
            if q[0] < e
        ],
        -8,
        oct=-1,
        pan_=-.1
    )
)
s.gm(
    'vibes',
    [
        (b, .8, k, 0)
        for b, k in ((.5, 'A4+C5+E5'), (1.5, 'A4+C5+E5'), (2.5, 'F4+A4+C5'), (3.5, 'F4+A4+C5'), (4.5, 'G4+Bb4+D5'))
        if b < e
    ],
    -4,
    pan_=.35,
    vel=70
).kit([(b*.5, 76 if b % 2 else 77, .8 if b % 4 == 0 else .5) for b in range(int(e*2))], 0, -5, vel=80)
for k, (t, ch) in enumerate(((a, 'F4+A4+C5+F5'), (u, 'G4+Bb4+D5+G5'), (c, 'A4+C5+E5+A5'))):
    N = [(t + i*.045, .5, [p], 1) for i, p in enumerate(ps(ch))]
    (
        s.gm('vibes', N, 0 + k, sec=1, hum=0, pan_=.2, vel=96)
        .gm('marimba', N, -1 + k, sec=1, hum=0, pan_=-.2)
        .gm('glock', N[-1:], -3 + k, sec=1, hum=0)
        .gm('pizz', [(t, .2, [ps(ch)[0] - 24], 1)], 1, sec=1, hum=0)
    )


(
    s.gm('trem', [(v - .5, y - v + .42, 'C4+E4+Bb4')], -6, sec=1, wide=.5, env=[(v - .5, -10), (y - .08, 1)])
    .kit([(t, 76 if i % 2 else 77, 1.) for i, t in enumerate(np.arange(v + .28, y - .08, .16))], 0, -3, sec=1)
    .kit([(t, 76, 1.) for t in np.arange(y + .02 + .18, n - .05, .12)], 0, -9, sec=1)
)
(
    s.gm('trumpet', [(y, .28, 'F5+A5+C6', 1)], 0, sec=1, hum=0)
    .gm('glock', [(y, .6, 'F5+C6+F6', 1)], 2, sec=1, hum=0)
    .gm('pizz', [(y, .2, 'F3+F4+A4+C5', 1)], 2, sec=1, hum=0)
    .kit([(y, 38, .7), (y, 81, 1.)], 0, -3, sec=1)
)
f = [[n + .05 + i*.02, -1.5*(i/12)**1.5] for i in range(13)]
(
    s.gm('tuba', [(n, .42, 'F#2', 1)], 1, sec=1, hum=0, bend=f)
    .gm('tbone', [(n, .42, 'C3+F#3', 1)], 0, sec=1, hum=0, bend=f)
    .gm('mtpt', [(n, .4, 'C4+Eb4+F#4', 1)], -1, sec=1, hum=0, bend=f)
    .gm('timp', [(n, .4, 'F#2', 1)], 0, sec=1, hum=0)
)

# newsreel march, seven beats, squeezed through an old projector speaker
s = Sec(
    'papers',
    beat=SH['papers']['dur']/7,
    lufs=-18.5,
    wet=.12,
    ir=(.9, .008, .4),
    end='cut',
    fx=lambda x: np.tanh(lp(hp(x, 190, 2), 5200, 3)*1.0)
)
m = 'F5:.5! D5:.25 F5:.25 Bb5:1! | A5:.5 G5:.25 A5:.25 F5:.5 C5:.25 F5:.25 | G5:.5! Eb5:.25 G5:.25 C6:.5! A5:.5 | Bb5:1!'
(
    s.gm('trumpet', m, 0, vel=104)
    .gm('trumpet', [(b, d, [q - {0: 4, 1: 3}[int(b*2) % 2] for q in p], a) for b, d, p, a in mel(m)], -5, pan_=.25)
    .gm('brass', m, -3, oct=-1)
    .sy(v_brass, m, -4)
    .gm('picc', m, -5, oct=1, pan_=-.3)
    .gm('tuba', 'Bb2:.5! -:.5 F2:.5 -:.5 F2:.5! -:.5 A2:.5 -:.5 C3:.5! -:.5 F2:.5 -:.5 Bb2:.5!', -1, leg=.8)
    .gm(
        'tbone',
        '-:.5 D4+F4:.3 -:.7 D4+F4:.3 -:.7 C4+Eb4:.3 -:.7 C4+Eb4:.3 -:.7 Eb4+G4:.3 -:.7 C4+Eb4:.3',
        -4,
        pan_=-.3
    )
    .gm('horn', '-:.5 Bb3+D4:.3 -:.7 Bb3+D4:.3 -:.7 A3+C4:.3 -:.7 A3+C4:.3 -:.7 G3+C4:.3 -:.7 A3+C4:.3', -5, pan_=.4)
)
s.kit(
    [
        q
        for b in range(7)
        for q in (
            (b, 38, .95),
            (b + .25, 38, .4),
            (b + .375, 38, .45),
            (b + .5, 38, .75),
            (b + .75, 38, .5),
            (b + .875, 38, .55)
        )
    ]
    + [(b + .5*k, 36, .9 if k == 0 else .5) for b in range(7) for k in (0, 1)]
    + [(0, 59, 1.), (4, 59, .9), (6, 59, .8)],
    48,
    0,
    vel=104
).dr(d_snare, [(b + k*.5, .8 if k == 0 else .55) for b in range(7) for k in (0, 1)], -9)

# "Left!": roll, then ta-da on the word
s = Sec('left', lufs=-14.5, wet=.12, ir=(.7, .008, .45), end='damp')
t = cue('left', 'tada', LAT('L09', 'left') - .12) - s.t0 + .12
s.mark(0, 'snare roll').mark(t, 'ta-DA')
(
    s.kit([(q, 38, .55 + .45*q/t) for q in np.arange(0, t - .13, .034)], 48, 2, sec=1, vel=116, hum=0)
    .dr(d_snare, [(q, .5 + .45*q/t) for q in np.arange(0, t - .13, .034)], -5, sec=1, hum=0)
    .kit([(t - .12, 38, .8), (t, 38, 1.1), (t, 49, .9)], 48, 0, sec=1, hum=0)
)
(
    s.gm('trumpet', [(t - .12, .08, 'C5+Eb5+A5', 1), (t, .84, 'D5+F5+Bb5', 1)], 1, sec=1, hum=0, vel=112)
    .gm('brass', [(t - .12, .08, 'F4+A4', 1), (t, .84, 'F4+Bb4+D5', 1)], 0, sec=1, hum=0, vel=112)
    .sy(v_brass, [(t - .12, .08, 'F4+A4+Eb5', 1), (t, .84, 'Bb3+F4+Bb4+D5', 1)], 0, sec=1, hum=0)
    .gm('strings', [(t, .85, 'Bb3+D4+F4+Bb5+D6', 1)], -2, sec=1, wide=.5, hum=0)
    .gm('glock', [(t, .8, 'Bb5+D6+F6', 1)], -3, sec=1, hum=0)
)
s.hit(t, .95, 'Bb1', 'Bb3+D4+F4', .4, 1, cym=0)

# the winter: a music box, money falls twice
s = Sec('winter', lufs=-21, wet=.36, ir=(3.2, .025, .55), tail=.4)
w = s.rel(wd('L11', 'twice', .2))
s.mark(w, 'falling hit').mark(w + .45, 'falling hit')
s.gm(
    'mbox',
    [(0., .5, 'E6', 0), (.28, .5, 'D6', 0), (.56, .5, 'C6', 0)]
    + [
        (w + 1.1 + q*.36, .9, p, 0)
        for q, p in ((0, 'A5'), (1, 'B5'), (2, 'C6'), (3, 'E6'), (4, 'D6'), (4.7, 'B5'), (5.5, 'G#5'), (6.4, 'A5'))
    ],
    1,
    sec=1,
    vel=84
).gm(
    'mbox',
    [(0., 1., 'A4+E5'), (w + 1.1, 1., 'F4+C5'), (w + 1.1 + 1.08, 1., 'D4+A4'), (w + 1.1 + 1.8, 1., 'E4+B4')],
    -5,
    sec=1,
    vel=70,
    pan_=.2
)
f = lambda t: [[t + .02 + i*.02, -5*(i/16)**1.3] for i in range(17)] + [[t + .43, -5]]
for k, (t, lo, ch) in enumerate(((w, 'A2', 'A3+C4+E4'), (w + .45, 'F2', 'F3+Ab3+C4'))):
    (
        s.gm('tbone', [(t, .42, lo, 1)], 2, sec=1, hum=0, bend=f(t), rng_=12, vel=118)
        .gm('brass', [(t, .4, ch, 1)], 1, sec=1, hum=0, bend=f(t), rng_=12, vel=114)
        .gm('timp', [(t, .5, lo, 1)], 2, sec=1, hum=0, vel=120)
        .gm('piano', [(t, .6, [ps(lo)[0] - 12, ps(lo)[0]], 1)], 0, sec=1, hum=0, vel=118)
        .dr(d_taiko, [t], 2 + k, sec=1)
        .dr(d_sub, [t], 0 + k, sec=1)
    )


(
    s.gm(
        'cello',
        [(0, w, 'A2'), (w + 1., 1.05, 'F2+C3'), (w + 2.05, .75, 'D2+A2'), (w + 2.8, 1.2, 'E2+B2')],
        -2,
        sec=1,
        vel=80
    )
    .sy(v_strings, [(w + .9, s.d - w - .9, 'E6+A5')], -13, sec=1, att=.6, env=[(w + .9, -8), (s.d, 0)])
    .gm('viola', [(w + 1.1, 1.2, 'A3+C4'), (w + 2.3, 1.9, 'G#3+D4')], -7, sec=1, vel=70, wide=.3)
)

# Hinton walks on: horn over tremolo strings
s = Sec('hinton', beat=SH['hinton']['dur']/3, lufs=-17.5, wet=.34, ir=(2.8, .02, .5), end='cut')
(
    s.gm('trem', 'Bb3+D4+F4+Bb4:1 C4+E4+G4+C5:1 D4+F#4+A4+D5:1', -1, wide=.6, env=[(0, -9), (s.d, 2)])
    .sy(v_strings, 'Bb3+F4+D5:1 C4+G4+E5:1 D4+A4+F#5:1', -4, env=[(0, -9), (s.d, 1)])
    .gm('horn', 'D4:.5! F4:.5 | G4:.5! E4:.5 | A4:.33! D5:.67!', 3, wide=.25, vel=104, ramp=(.85, 1.1))
    .sy(v_brass, 'D4:.5! F4:.5 | G4:.5! E4:.5 | A4:.33! D5:.67!', -2, bright=.75, ramp=(.7, 1.1))
    .gm('cbass', 'Bb1:1 C2:1 D2:1', 0)
    .gm('cello', 'Bb2:1 C3:1 D3:1', -2)
)
(
    s.gm(
        'timp',
        [(q, .1, 'D2' if q > 1.45 else 'A2', 0) for q in np.arange(.72, s.d - .02, .055)],
        -1,
        sec=1,
        env=[(.7, -12), (s.d, 2)],
        hum=.4
    )
    .dr(d_swell, [s.d - 1.3], -3, sec=1, dur=1.3)
    .sy(v_choir, 'F4+Bb4:1 G4+C5:1 A4+D5+F#5:1', -5, env=[(0, -9), (s.d, 1)])
)

# training: the hero theme in minor, one layer more in every bar
s = Sec('nudge', 'loop', lufs=-15.5, wet=.17, ir=(1.6, .012, .45), tail=.16, end='ring')
nu, lo, la = s.rel(wd('L13', 'nudge', .44)), R0('loop') - s.t0, s.d - .17
s.grid = [(0, 0.), (6, nu), (14, lo), (20, la)]
G = lambda r, b, n, acc=(0,): [(b + k*.5, .42 if k in acc else .2, r, 1 if k in acc else 0) for k in range(n)]
E, A = 'E2+B2+E3', None
chug = [
    x
    for r, b, n in (
        (E, 0, 4), (E, 2, 4), ('G2+D3+G3', 4, 2), ('D3+A3+D4', 5, 2), ('C3+G3+C4', 6, 4), ('D3+A3+D4', 8, 4),
        (E, 10, 4), ('G2+D3+G3', 12, 2), ('D3+A3+D4', 13, 2), ('F#2+C#3+F#3', 14, 4), ('D3+A3+D4', 16, 2),
        ('E3+B3+E4', 17, 2), ('F#2+C#3+F#3', 18, 2), ('G#2+G#3', 19, 2)
    )
    for x in G(r, b, n)
]
s.sy(v_gtr, [q for q in chug if not q[3]], 2, chord=1, mute=True, send=.4).sy(
    v_gtr,
    [q for q in chug if q[3]],
    2,
    chord=1,
    hum=0,
    send=.5
)
ba = [
    (b + k, .22, [ps(r)[0] - (0 if ps(r)[0] < 44 else 12)], a if k == 0 else 0)
    for b, d, r, a in chug
    for k in (0, .25)
]
s.gm('pbass', ba, -1).sy(v_bass, ba, -3)
v1 = mel('E4:.5! G4:.5 B4:1 A4:.5 G4:.5 F#4:1', 2)
v2 = mel('G5:.75! F#5:.25 G5:.5 A5:.5 | B5:1! A5:.5 F#5:.5 | G5:.5! A5:.5 B5:.5 D6:.5 | E6:1! D6:.5 B5:.5', 6)
v3 = mel('A5:.75! G#5:.25 A5:.5 B5:.5 | C#6:1! B5:.5 G#5:.5 | A5:.5! B5:.5 C#6:.5 E6:.5 | F#6:.8!', 14)
dn = lambda v: [(b, d, [q - 12 for q in p], a) for b, d, p, a in v]
(
    s.gm('horn', v1, 0, wide=.3, vel=100)
    .sy(v_brass, v1 + dn(v2), -1)
    .gm('trumpet', dn(v2 + v3), 3, pan_=-.2, vel=106)
    .gm('brass', dn(v3), -1, pan_=.2, vel=108)
    .sy(v_lead, v2 + v3, -3, pan_=.12, send=1.2)
    .gm('strings', v3 + [q for q in v2 if q[0] >= 10], -2, wide=.5)
)
s.gm(
    'sstr',
    [
        q
        for c, b, n in (
            ('E4+G4+B4', 6, 0), ('E4+G4+C5', 6, 8), ('F#4+A4+D5', 8, 8), ('E4+G4+B4', 10, 8), ('D4+G4+B4', 12, 4),
            ('D4+F#4+A4', 13, 4), ('F#4+A4+C#5', 14, 8), ('F#4+A4+D5', 16, 4), ('G#4+B4+E5', 17, 4),
            ('F#4+A4+C#5', 18, 4), ('G#4+B4+E5', 19, 4)
        )
        for q in arp(c, [(0, 1, 2, 1)[k % 4] for k in range(n)], b, .25)
    ],
    -4,
    wide=.55,
    vel=92
).sy(
     v_choir,
     'E4+G4+B4:4 F#4+A4+C#5:2 F#4+A4+D5:1 G#4+B4+E5:1 A4+C#5+F#5:1 B4+E5+G#5:1 A#4+C#5+F#5:.8!'.replace(
         'E4+G4+B4:4',
         '-:10 E4+G4+B4:2 D4+G4+B4:1 D4+F#4+A4:1'
     ),
     -7,
     att=.06
 )
s.sy(
    v_arp,
    [
        q
        for c, b, n in (('E4+G4+B4', 0, 24), ('C4+E4+G4', 6, 8), ('D4+F#4+A4', 8, 8), ('E4+G4+B4', 10, 16))
        for q in arp(c, [(0, 1, 2, 3, 2, 1)[k % 6] for k in range(n)], b, .25)
    ],
    -9,
    pan_=-.3,
    send=1.2
)
(
    s.kit(
        [(k*.5, 42, .8 if k % 2 == 0 else .55) for k in range(12)]
        + [(k, 36, .95) for k in (0, 1, 2, 3, 4, 5)]
        + [(3, 38, .7), (5, 38, .8), (5.5, 38, .8), (5.75, 38, .95)]
        + rock(6, 20, (0, .75, 1), (.5, 1.5), .25, (6, 10, 14, 16, 18, 20), 2)
        + [(q + x, 40, .9) for q in (13,) for x in (.5, .75)]
        + [(19 + k*.125, d, 1.05) for k, d in enumerate((48, 48, 47, 47, 45, 45, 43, 43))],
        16,
        3,
        vel=112
    )
    .dr(d_kick, list(range(6, 20)), 2)
    .dr(d_snare, [q + .5 for q in range(6, 20)], 0)
    .dr(d_taiko, [14, 15.5, 16, 17.5, 18, 18.5, 19, 19.25, 19.5, 19.75], -1, spread=.5)
)
(
    s.hit(nu, 1., 'C2', 'E4+G4+C5', .5, 2)
    .hit(lo, .8, 'F#1', 'F#4+A4+C#5', .4, 0)
    .hit(la, 1.1, 'F#1', 'A#4+C#5+F#5', .3, 3)
)

# the bedroom: night synths, then wonder
s = Sec('bedroom', lufs=-20, wet=.34, ir=(2.6, .02, .5), tail=.35)
L, z = s.rel(wd('L15', 'learns', .74)), s.rel(wd('L15', 'see', .86))
s.mark(L, 'swell begins').mark(z, 'wonder chord')
P = [(0, L*.5, 'A2+E3+C#4+G#4+B4'), (L*.5, L*.5, 'F#2+C#3+A3+E4+G#4')]
s.sy(v_pad, P, -2, sec=1, fc=1500, att=.12).gm('warm', P, -6, sec=1, wide=.5, vel=70)
q = L/12
(
    s.sy(
        v_fmep,
        [(k*q, q*2.2, [p], 0) for k, p in enumerate(ps('E5+G#5+B5+G#5+C#6+B5+G#5+E5+F#5+G#5+B5+E6'))],
        2,
        sec=1,
        vel=.62,
        send=1.3
    )
    .gm('vibes', [(k*q*2, q*3, [p], 0) for k, p in enumerate(ps('B5+E5+G#5+B5+A5+C#6'))], -9, sec=1, pan_=.4, vel=60)
    .sy(
        v_arp,
        [(k*q/2, q*.5, [p - 12], 0) for k in range(24) for p in [ps('A4+E5+B4+C#5+E5+B4')[k % 6]]],
        -13,
        sec=1,
        pan_=-.4,
        send=1.4
    )
    .gm('fless', [(0, L*.45, 'A2'), (L*.5, L*.45, 'F#2')], -3, sec=1)
)
(
    s.sy(
        v_strings,
        [(L - .25, z - L + .27, 'B3+F#4+A4+D5'), (z, s.d - z + .3, 'E3+B3+G#4+B4+F#5', 1)],
        0,
        sec=1,
        att=.2,
        env=[(L - .25, -14), (z, 2), (s.d, 1)]
    )
    .sy(
        v_choir,
        [(L - .2, z - L + .22, 'F#4+A4+D5'), (z, s.d - z + .3, 'G#4+B4+E5+G#5', 1)],
        -5,
        sec=1,
        att=.04,
        env=[(L - .2, -14), (z, 2), (s.d, 1)]
    )
    .dr(d_swell, [max(0, z - 1.1)], -4, sec=1, dur=1.1)
    .gm(
        'harp',
        [
            (z - .62 + k*.045, .9, [p], 0)
            for k, p in enumerate(ps('E4+F#4+G#4+B4+C#5+E5+F#5+G#5+B5+C#6+E6+F#6+G#6+B6'))
        ],
        0,
        sec=1,
        vel=92,
        pan_=.2
    )
    .gm(
        'glock',
        [(z + k*.09, .8, [p], 1 if k == 0 else 0) for k, p in enumerate(ps('E6+B6+G#6+B6+E7+B6+G#6'))],
        4,
        sec=1,
        hum=0
    )
    .gm('horn', [(z, s.d - z, 'E3+B3', 1)], -5, sec=1, wide=.3)
    .gm('timp', [(z, 1, 'E2', 1)], 3, sec=1)
    .dr(d_sub, [z], -1, sec=1)
    .dr(d_crash, [z], 1, sec=1)
    .gm('piano', [(z, 1.2, 'E2+E3+B3+G#4+E5', 1)], 2, sec=1)
)
s = Sec('jensen', beat=SH['jensen']['dur']/4.5, lufs=-17, wet=.14, ir=(1.0, .012, .5), end='cut')
sleaze(s, tag=1)

# the oath: piano, a sparkle for Sam, then three vows
s = Sec('roof', 'oath', lufs=-17.5, wet=.3, ir=(2.6, .02, .55), tail=.4, end='ring')
T1, T2 = R0('sam') - s.t0, R0('oath') - s.t0
op, no, fo = [s.rel(wd('L19', q, k)) for q, k in (('open', .32), ('non', .48), ('for', .73))]
s.grid = [(0, 0.), (4, T1), (8, T2), (10, op), (11, no), (13, fo), (15, s.d)]
pn = [
    q
    for c, b in (('D3+A3+E4+F4+A4', 0), ('D3+A3+E4+F4+A4', 1), ('Bb2+F3+D4+F4+A4', 2), ('C3+G3+E4+G4+C5', 3))
    for q in arp(c, (0, 1, 2, 3, 4, 3, 2, 1)[:4] if b % 2 else (0, 1, 2, 3), b, .25, .9)
]
(
    s.gm('piano', pn, 0, vel=80, env=[(0, -2), (T1, 1)])
    .gm('piano', 'A4:1.5! G4:.5 F4:1 E4:.5 G4:.5', 0, oct=1, vel=84)
    .gm(
        'cello',
        'A3:1.5! G3:.5 F3:1 E3:.5 G3:.5',
        1,
        vel=88,
        pan_=.2,
        bend=[[.3 + k*.03, .12*np.sin(k*1.05)] for k in range(60)]
    )
    .gm('slow', 'D3+A3+F4:2 Bb2+F3+D4:1 C3+G3+E4:1', -4, wide=.6, vel=72)
    .sy(v_strings, 'A3+D4:2 F3+D4:1 G3+E4:1', -7, att=.2)
)
s.gm(
    'harp',
    [
        (T1 - .02 + k*.028, .8, [p], 0)
        for k, p in enumerate(ps('D4+E4+F#4+G4+A4+B4+C#5+D5+E5+F#5+G5+A5+B5+C#6+D6+F#6+A6'))
    ],
    1,
    sec=1,
    vel=94,
    wide=.3
)
tw = mel('D6:.5! C#6:.25 D6:.25 E6:.5 C#6:.5 | A5:.5! C#6:.5 B5:.5 D6:.5', 4)
(
    s.gm('flute', tw, 3, vel=92)
    .gm('celesta', tw, 1, leg=1.4)
    .gm(
        'glock',
        [
            q
            for c, b in (('G5+B5+D6+F#6', 4), ('G5+A5+C#6+E6', 5), ('F#5+A5+C#6+E6', 6), ('F#5+B5+D6+A6', 7))
            for q in arp(c, (0, 1, 2, 3, 2, 3, 1, 2), b, .125, .5)
        ],
        -6,
        pan_=.35
    )
    .gm(
        'strings',
        [(4, 1, 'G3+D4+B4'), (5, 1, 'A3+E4+C#5'), (6, 1, 'F#3+C#4+A4'), (7, 1, 'B3+D4+F#4+A4')],
        -3,
        wide=.6
    )
    .gm('abass', [(4, .9, 'G2'), (5, .9, 'G2'), (6, .9, 'F#2'), (7, .9, 'B2')], -3)
    .gm(
        'nylon',
        [
            q
            for c, b in (('G3+D4+F#4+B4', 4), ('A3+E4+G4+C#5', 5), ('F#3+C#4+E4+A4', 6), ('B3+F#4+A4+D5', 7))
            for q in arp(c, (0, 1, 2, 3), b, .25, .7)
        ],
        -5,
        pan_=-.35
    )
    .kit([(4, 81, .8), (6, 81, .6), (4.5, 80, .5), (5.5, 80, .5), (6.5, 80, .5), (7.5, 80, .5)], 0, -9)
)
(
    s.gm('strings', [(8, 1, 'G3+B3+D4+G4'), (9, 1, 'A3+C#4+E4+A4')], -1, wide=.6, env=[(T2, -6), (op, 2)])
    .sy(v_strings, [(8, 1, 'G3+D4+B4'), (9, 1, 'A3+E4+C#5')], -3, env=[(T2, -8), (op, 2)])
    .gm(
        'timp',
        [(q, .1, 'A2', 0) for q in np.arange(T2 + .25, op - .03, .06)],
        -3,
        sec=1,
        env=[(T2, -12), (op, 1)],
        hum=.4
    )
    .dr(d_swell, [max(0, op - .8)], -4, sec=1, dur=.8)
    .gm(
        'piano',
        [q for c, b in (('G3+D4+G4+B4', 8), ('A3+E4+A4+C#5', 9)) for q in arp(c, (0, 1, 2, 3), b, .25, .6)],
        -3
    )
)
ho = mel('D5:1! E5:1! G5:.5 E5:.5 | F#5:1! A5:1.2!', 10)
(
    s.gm('horn', [(b, d, [q - 12 for q in p], a) for b, d, p, a in ho], 2, wide=.3, vel=106)
    .gm('trumpet', ho, -1, vel=104, pan_=-.2)
    .sy(v_brass, [(b, d, [q - 12 for q in p], a) for b, d, p, a in ho], -1)
    .gm('strings', ho, 0, oct=1, wide=.5)
    .gm('strings', [(10, 1, 'Bb3+D4+F4+Bb4'), (11, 2, 'C4+E4+G4+C5'), (13, 2.3, 'D4+F#4+A4+D5')], -1, wide=.6)
    .sy(v_choir, [(10, 1, 'D4+F4+Bb4', 1), (11, 2, 'E4+G4+C5', 1), (13, 2.3, 'F#4+A4+D5', 1)], -3, att=.05)
    .gm('cbass', [(10, 1, 'Bb1'), (11, 2, 'C2'), (13, 2.3, 'D2')], 0)
    .gm('harp', arp('D4+F#4+A4', range(12), 13, .09, .9), -4)
    .gm('glock', arp('D5+F#5+A5', (0, 1, 2, 3, 4, 5), 13, .12, .8), -7)
)
s.hit(op, .8, 'Bb1', 'D4+F4+Bb4', .5, 1).hit(no, .95, 'C2', 'E4+G4+C5', .6, 3).hit(fo, 1.1, 'D2', 'F#4+A4+D5', 1.0, 3)

# the temple: flute, koto, monks, the gong falls on "Attention"
s = Sec('temple', lufs=-19, wet=.42, ir=(3.2, .025, .5), tail=.5)
g = s.rel(wd('L20', 'attention', .74))
s.mark(g, 'gong')
(
    s.sy(v_choir, [(0, g, 'D2+A2'), (g, s.d - g + .4, 'D2+A2+D3', 1)], -3, sec=1, vow='oo', att=.3)
    .gm(
        'koto',
        [(.02 + k*.055, 1., [p], 1 if k == 0 else 0) for k, p in enumerate(ps('D4+Eb4+G4+A4+D5+Eb5'))]
        + [
            (1.1, .6, 'A4'),
            (1.25, .6, 'Bb4'),
            (1.42, .8, 'D5'),
            (1.75, .6, 'Eb5'),
            (1.92, .6, 'D5'),
            (2.08, .7, 'A4')
        ],
        0,
        sec=1,
        vel=98,
        pan_=.35
    )
    .sy(
        v_pluck,
        [(1.1, .6, 'A4'), (1.25, .6, 'Bb4'), (1.42, .8, 'D5'), (1.75, .6, 'Eb5'), (1.92, .6, 'D5'), (2.08, .7, 'A4')],
        -5,
        sec=1,
        bri=.8,
        pan_=.3
    )
)
s.gm(
    'shaku',
    [(.42, .95, 'A5', 1), (1.4, .16, 'Bb5'), (1.56, .3, 'A5'), (1.88, .42, 'G5'), (g, s.d - g + .2, 'D5', 1)],
    2,
    sec=1,
    vel=100,
    pan_=-.25,
    bend=[[.42 + k*.025, -1.8*(1 - k/6)] for k in range(7)]
         + [[.8 + k*.03, .28*np.sin(k*.95)*min(1, k/8)] for k in range(18)]
         + [[1.35, 0]]
         + [[1.9, 0], [2.2, -.9], [g - .01, 0]]
         + [[g + .3 + k*.03, .3*np.sin(k*.95)] for k in range(20)]
)
(
    s.dr(
        d_taiko,
        [(.02, 1.), (.9, .7), (1.5, .75), (1.9, .8), (2.1, .85)]
        + [(t, .7) for t in np.arange(max(2.2, g - .22), g - .03, .07)],
        0,
        sec=1,
        spread=.4,
        send=1.2
    )
    .dr(d_wood, [(.62, .5), (1.2, .5)], -10, sec=1, f=1150., send=1.4)
    .dr(d_gong, [(g, 1.)], 5, sec=1, hum=0, dur=3.2, send=.8)
    .dr(d_taiko, [(g, 1.), (g + .01, .9)], 3, sec=1, spread=.5)
    .dr(d_sub, [g], 0, sec=1)
    .gm(
        'koto',
        [(g + k*.03, 1.2, [p], 1 if k == 0 else 0) for k, p in enumerate(ps('D3+A3+D4+Eb4+A4+D5'))],
        1,
        sec=1,
        vel=112
    )
)

# attention: nothing touches the ground
s = Sec('attention', lufs=-20.5, wet=.45, ir=(3.4, .03, .4), tail=.4)
a, dd, me = s.rel(wd('L21', 'asks', .56)), s.rel(wd('L21', 'do', .75)), s.rel(wd('L21', 'me', .93))
CH = [
    (0, a*.5, 'G3+D4+F#4+A4+B4', 'G2'),
    (a*.5, a*.5, 'A3+C#4+E4+G4+B4', 'G2'),
    (a, dd - a, 'F#3+C#4+E4+A4+B4', 'F#2'),
    (dd, me - dd, 'E3+G3+D4+F#4+B4', 'E2'),
    (me, s.d - me + .4, 'G3+D4+F#4+A4+C#5', 'A2')
]
st = .115
for t, d, c, lo in CH:
    N = [
        (t + k*st, st*4, [q], 0)
        for k in range(int(d/st + .5))
        for q in [([*ps(c), *[p + 12 for p in ps(c)]])[(0, 2, 4, 6, 8, 7, 5, 3)[k % 8]]]
    ]
    (
        s.gm('harp', N, 0, sec=1, vel=80, wide=.35)
        .sy(v_pluck, N, -6, sec=1, bri=.5, pan_=-.3)
        .gm('kalimba', N[::2], -8, sec=1, oct=1, pan_=.4, vel=70)
        .sy(v_choir, [(t, d + .05, c.split('+', 1)[1])], -4, sec=1, vow='oo', att=.2)
        .gm('slow', [(t, d + .05, c)], -8, sec=1, wide=.6, vel=66)
        .gm('fless', [(t, d, lo)], -5, sec=1)
    )


(
    s.gm(
        'violin',
        [
            (a*.5, a*.5, 'F#5'),
            (a, dd - a, 'A5'),
            (dd, (me - dd)*.5, 'G5'),
            (dd + (me - dd)*.5, (me - dd)*.5, 'F#5'),
            (me, s.d - me + .3, 'B5', 1)
        ],
        -1,
        sec=1,
        vel=86,
        pan_=.15,
        bend=[[a + k*.03, .16*np.sin(k*1.02)*min(1, k/10)] for k in range(int((s.d - a)/.03))]
    )
    .gm('glock', [(t, 1., [ps(c)[-1] + 24], 0) for t, d, c, lo in CH], -8, sec=1)
    .dr(d_swell, [max(0, me - 1.)], -10, sec=1, dur=1.)
)

# free: tiptoe, then everybody runs
s = Sec('free', lufs=-19, wet=.13, ir=(1., .01, .45), end='cut')
f = s.rel(wd('L22', 'free', .76))
s.mark(f, 'scramble starts')
q = f/8
N = [
    (k*q, q*.5, p, 1 if k % 2 == 0 else 0) for k, p in enumerate(('D3', 'F3', 'G#3', 'A3', 'C#3', 'E3', 'G3', 'G#3'))
]
(
    s.gm('pizz', N, 0, sec=1, pan_=-.1)
    .gm('bassoon', N, -1, sec=1, leg=.7, pan_=.2)
    .gm('pizz', [(t, d, [ps(p)[0] + 24], a) for t, d, p, a in N[1::2]], -4, sec=1, pan_=-.35)
    .gm('mtpt', [(4*q, q*.6, 'E5+G5'), (6*q, q*.6, 'Eb5+Gb5')], -6, sec=1)
    .kit([((k + .5)*q, 77 if k % 2 else 76, .7) for k in range(8)] + [(k*q, 42, .5) for k in range(8)], 0, -4, sec=1)
)
r = .052
X = [
    (f + k*r, r, [p], 1 if k % 4 == 0 else 0)
    for k, p in enumerate((74, 75, 76, 77, 78, 79, 80, 81, 82, 81, 82, 83, 84, 85, 86, 87, 88, 89, 90))
    if f + k*r < s.d
]
(
    s.gm('xylo', X, 1, sec=1, hum=0)
    .gm('sstr', [(t, d, [p[0] - 12], a) for t, d, p, a in X], -1, sec=1, wide=.4)
    .gm('tuba', [(f + k*r*2, r*1.4, 'D2' if k % 2 == 0 else 'A2', 0) for k in range(10) if f + k*r*2 < s.d], 0, sec=1)
    .kit([(f + k*r, 38, .9 if k % 2 == 0 else .55) for k in range(18) if f + k*r < s.d] + [(f, 49, 1.)], 0, 0, sec=1)
    .gm('trumpet', [(f, .12, 'D5+F5+A5', 1)], -1, sec=1, hum=0)
    .gm('timp', [(f, .3, 'D2', 1)], 1, sec=1, hum=0)
)

# demand: storm riff, cut dead
s = Sec('demand', beat=.232, lufs=-14.5, wet=.2, ir=(1.8, .012, .5), end='cut')
rf = 'D2+A2+D3:1! D2+A2+D3:.5, D2+A2+D3:.5, F2+C3+F3:1! D2+A2+D3:.5, D2+A2+D3:.5, G#2+D#3+G#3:1! G2+D3+G3:1 F2+C3+F3:.5 Eb2+Bb2+Eb3:.5 D2+A2+D3:1!'
N = mel(rf)
(
    s.sy(v_gtr, [q for q in N if q[1] > .45], 7, chord=1, send=.4, hum=.5)
    .sy(v_gtr, [q for q in N if q[1] <= .45], 5, chord=1, mute=True, send=.3)
    .gm('pbass', [(b, d, [ps(p)[0] - 12 if ps(p)[0] > 40 else ps(p)[0]], a) for b, d, p, a in N], 0)
    .sy(v_bass, [(b, d, [ps(p)[0] - 12], a) for b, d, p, a in N], -2)
)
(
    s.sy(v_choir, 'D4+F4+A4:2! F4+Ab4+C5:2! G#4+B4+D#5:1! G4+B4+D5:1 F4+A4+C5:1 D4+F4+A4+D5:1.3!', -3, att=.03)
    .gm('choir', 'D4+F4+A4:2 F4+Ab4+C5:2 G#4+B4+D#5:1 G4+B4+D5:1 F4+A4+C5:1 D4+F4+A4:1.3', -4, wide=.4)
    .gm('trem', [(0, s.d, 'D4+D5+A5')], -5, sec=1, wide=.6, env=[(0, -6), (s.d, 3)])
    .gm('brass', 'D4+A4:.5! -:1.5 F4+C5:.5! -:1.5 G#4+D#5:.5! -:2.5 D4+A4+D5:1!', 0, vel=112)
    .kit(
        [(k*.5, 36, .9 if k % 2 == 0 else .7) for k in range(16)]
        + [(1, 40, 1.), (3, 40, 1.), (5, 40, 1.), (6.5, 40, .9), (7, 40, 1.)]
        + [(k, 46 if k % 2 else 42, .8) for k in range(8)]
        + [(0, 49, 1.1), (4, 57, 1.), (7, 49, 1.)],
        16,
        4,
        vel=116
    )
    .dr(d_taiko, [0, 2, 4, 5, 6, 6.5, 7], 0, spread=.5)
    .hit(0, 1., 'D2', 'D4+F4+A4', .4, 2)
)

# wallet: harmonica in the rain, stamp
s = Sec('wallet', lufs=-20, wet=.3, ir=(2.4, .02, .55), tail=.35)
h = cue('wallet', 'stamp', 1.75) - s.t0
q = h/8
(
    s.gm(
        'harmonica',
        [(.05, q*1.9, 'E5', 1), (2*q, q, 'D5'), (3*q, q*1.9, 'C5', 1), (5*q, q, 'B4'), (6*q, q*1.75, 'A4', 1)],
        1,
        sec=1,
        vel=92,
        bend=[[.05 + k*.03, -.9*(1 - k/5)] for k in range(6)]
             + [[3*q + .1 + k*.03, .22*np.sin(k*.9)] for k in range(12)]
             + [[6*q + k*.03, .25*np.sin(k*.9)] for k in range(int(q*1.7/.03))]
    )
    .gm(
        'steel',
        [(k*q, q*2.2, [p], 0) for k, p in enumerate(ps('A2+E3+A3+C4+F2+C3+E3+B3'))],
        0,
        sec=1,
        pan_=.25,
        vel=82
    )
    .gm(
        'nylon',
        [(k*q + q/2, q*1.6, [p], 0) for k, p in enumerate(ps('E4+C4+E4+C4+A3+C4+G#3+E4'))],
        -4,
        sec=1,
        pan_=-.3,
        vel=70
    )
    .gm('cello', [(0, 4*q, 'A2'), (4*q, 4*q - .03, 'F2')], -6, sec=1, vel=66)
)
s.hit(h, 1., 'A1', 'A3+C4+E4+A4', .55, 7)

# scaling: the same bar a third higher and bigger, four times
s = Sec('scaling', lufs=-16, wet=.24, ir=(2.2, .015, .5), end='cut')
a, b = s.rel(wd('L27', 'law', .23)), s.rel(wd('L27', 'smarter', .84))
HT = [a + (b - a)*k/3 for k in range(4)]
st = (b - a)/3/8
(
    s.gm(
        'pizz',
        [(t, st*.6, [p], 0) for k, t in enumerate(np.arange(0, a - .02, st)) for p in [ps('C3+G3+C4+G3')[k % 4]]],
        -3,
        sec=1
    )
    .gm('tuba', [(0, a*.45, 'C2'), (a*.5, a*.45, 'B1')], -5, sec=1)
    .gm('trem', [(0, a, 'C4+G4')], -8, sec=1, wide=.5, env=[(0, -10), (a, 0)])
)
for k, t in enumerate(HT):
    tr = 3*k
    e = HT[k+1] if k < 3 else s.d + .02
    g = -5 + k*2.2
    C = [48 + tr, 51 + tr, 55 + tr, 60 + tr]
    (
        s.gm(
            'sstr',
            [(t + i*st, st*.8, [C[(0, 1, 2, 3, 2, 1, 2, 3)[i % 8]] + 12], 0) for i in range(int((e - t)/st + .3))],
            g - 1,
            sec=1,
            wide=.5
        )
        .gm(
            'horn',
            [
                (t, (e - t)*.5, [C[0] + 12], 1),
                (t + (e - t)*.5, (e - t)*.25, [C[1] + 12]),
                (t + (e - t)*.75, (e - t)*.24, [C[2] + 12])
            ],
            g + 4,
            sec=1,
            wide=.3,
            vel=108
        )
        .gm(
            'tuba',
            [(t, (e - t)*.45, [C[0] - 24 if k < 3 else C[0] - 24], 1), (t + (e - t)*.5, (e - t)*.45, [C[0] - 24], 0)],
            g + 2,
            sec=1,
            vel=112
        )
        .gm('tbone', [(t, (e - t)*.95, [C[0] - 12, C[2] - 12], 1)], g, sec=1)
        .sy(v_brass, [(t, (e - t)*.95, [C[0], C[1], C[2]], 1)], g - 2, sec=1)
        .dr(d_taiko, [t + (e - t)*x for x in (.5, .75, .875)[:1+min(2, k)]], g, sec=1, spread=.4)
    )
    s.hit(t, .7 + .16*k, [36 + tr if tr < 6 else 24 + tr], C[:3], .45, g + 3, orch=k > 1, cym=k > 0, choir=k > 1)
    if k > 1:
        s.sy(v_choir, [(t, e - t, C[:3], 1)], g - 4, sec=1, att=.05)


# worry: one note too high, a heart too fast
s = Sec('worry', lufs=-20.5, wet=.34, ir=(2.6, .02, .5), end='ring', tail=.2)
s.mark(.05, 'heartbeat every .5 s')
(
    s.gm('trem', [(0, s.d, 'E5+F5+B5')], -2, sec=1, wide=.6, env=[(0, -12), (s.d, 3)])
    .sy(v_strings, [(0, s.d, 'B2+C3')], -3, sec=1, att=.3, env=[(0, -4), (s.d, 2)])
    .gm('violin', [(.1, .9, 'B5'), (1., .9, 'C6')], -6, sec=1, wide=.3, vel=70)
    .gm(
        'timp',
        [
            (t, .1, 'B1' if i % 2 == 0 else 'B1', 1 if i % 2 == 0 else 0)
            for i, t in enumerate(x + y for x in np.arange(.05, s.d - .2, .5) for y in (0, .16))
        ],
        0,
        sec=1,
        vel=84
    )
    .dr(
        d_sub,
        [(t + y, .8 if y == 0 else .5) for t in np.arange(.05, s.d - .2, .5) for y in (0, .16)],
        -2,
        sec=1,
        f=44.,
        dur=.3
    )
    .gm('cello', mel('F3:.5 E3:.5 C#3:.5 D3:1.2', 0, 0), -4, vel=70)
    .gm('harp', [(1.35, .5, 'F4+B4+E5')], -8, sec=1)
)

# own: the villain is back, now for real
s = Sec('own', lufs=-15, wet=.34, ir=(2.7, .02, .55), end='cut')
a, b, h = LAT('L29', 'own'), s.rel(wd('L29', 'own', .45)), cue('own', 'stamp', SH['own']['dur'] - .62) - s.t0
s.grid = [(0, a), (1, b), (3, h)]
villain(s, 1, 1.05)
s.hit(h, 1.15, 'D2', 'F4+A4+D5', .7, 7, choir=1).kit(
    [(t, 38, .3 + .5*(t - b)/(h - b)) for t in np.arange(h - .42, h - .05, .05)],
    48,
    -9,
    sec=1
)

# release: something very heavy walks in; the middle is thinner so the rule can be heard
s = Sec('release', beat=SH['release']['dur']/8, lufs=-16.5, wet=.3, ir=(2.6, .02, .55), end='ring', tail=.2)
s.mark(0, f"march, one step every {SH['release']['dur']/8:.3f} s")
os_ = 'C2:1! C2:.5 Db2:.5 | C2:.5! G1:.5 Eb2:.5 D2:.5 | '*4
th = s.rel(wd('L30', 'it', .5))
ev = [(0, 0), (th - .1, 0), (th + .1, -6), (s.d - .6, -5), (s.d, 1)]
(
    s.gm('tuba', os_, 2, vel=108, env=ev)
    .gm('tbone', os_, 0, oct=1, vel=104, env=ev, pan_=.2)
    .sy(v_brass, os_, -1, oct=1, bright=.7, env=ev)
    .gm('cbass', os_, -1, env=ev)
    .sy(v_bass, os_, -4, env=ev)
)
(
    s.gm('horn', 'C4:1.5! Eb4:.5 | F#4:1! F4:1 | -:1.5 Eb4:.5 | D4:1 Db4:1', 1, wide=.35, vel=104, env=ev)
    .sy(v_choir, 'C4+Eb4+G4:2! C4+F#4+A4:2 C4+Eb4+G4:2 Db4+F4+Ab4:2', -2, vow='oh', env=ev)
    .gm('trem', 'C5+Eb5:4 Db5+F5:4', -7, wide=.6, env=ev)
    .dr(d_taiko, [(b, 1. if b % 2 == 0 else .75) for b in range(8)], 1, spread=.5, env=ev)
    .dr(d_sub, [0, 2, 4, 6], -1, env=ev)
    .gm('timp', 'C2:1! C2:.5 G2:.5 '*4, 0, env=ev)
    .kit([(0, 59, 1.), (2, 57, .8)], 48, -2)
    .hit(0, 1., 'C2', 'C4+Eb4+G4', .6, 2)
)

# please: a music box that smiles with too many teeth
s = Sec('please', beat=.345, lufs=-20.5, wet=.3, ir=(2.2, .02, .4), tail=.3)
p = s.rel(wd('L31', 'please', .8))
s.mark(p, 'sweet chord').mark(p + .46, 'one wrong note')
s.grid = [(0, .02), (6, p)]
m = 'E6:.5 G6:.5 C7:.5 B6:.5 G6:.5 E6:.5 | F6:.5 A6:.5 G#6:.5 A6:.5 F6:.5 D#6:.5 |'
(
    s.gm('mbox', m, 1, vel=86, leg=1.8)
    .gm('mbox', m, -6, vel=70, leg=1.8, pan_=.4, bend=[[0, .38]])
    .gm('celesta', 'C5+E5:1 G5:.5 C5+E5:1 G5:.5 C5+F5:1 A5:.5 B4+F5:1 G#5:.5', -5, vel=70, pan_=-.25)
    .gm('tinkle', 'C4:1.5 A3:1.5 F3:1.5 G3:1.5', -8)
    .sy(v_strings, [(0, p, 'C3+F#3')], -13, sec=1, att=.8)
    .sy(v_choir, [(.4, p - .4, 'C5+G5')], -13, sec=1, vow='oo', att=.5)
)
(
    s.gm(
        'mbox',
        [(p + k*.07, 1.2, [q], 1 if k == 0 else 0) for k, q in enumerate(ps('C5+G5+C6+E6+G6+C7'))]
        + [(p + .46, 1.2, 'F#6', 1)],
        2,
        sec=1
    )
    .gm('glock', [(p, 1., 'C6+E6+G6', 1), (p + .46, .8, 'F#6', 0)], -3, sec=1, hum=0)
    .gm('strings', [(p, s.d - p, 'C4+E4+G4+C5', 1)], -5, sec=1, wide=.5)
    .kit([(p, 81, 1.)], 0, -6, sec=1)
)

# fired: council organ, a breath, the button
s = Sec('fired', lufs=-17, wet=.38, ir=(3., .02, .55), tail=.3)
f = s.rel(wd('L32', 'fires', .52))
h = cue('fired', 'button', f) - s.t0
stop = h - .17
ch = ['C3+G3+C4+Eb4+G4', 'Ab2+Ab3+C4+Eb4+Ab4', 'F2+F3+Ab3+C4+F4', 'G2+G3+B3+D4+F4']
q = stop/4
N = [(k*q, q, c, 1 if k == 0 else 0) for k, c in enumerate(ch)]
(
    s.sy(v_organ, N, 0, sec=1, leg=.97, rel=.04)
    .gm('church', N, -4, sec=1)
    .sy(v_choir, [(t, d, '+'.join(c.split('+')[2:])) for t, d, c, a in N], -3, sec=1, vow='oh', rel=.05)
    .gm('cello', [(k*q/2, q/2, [p], 0) for k, p in enumerate(ps('C3+B2+Ab2+C3+F2+Ab2+G2+B2'))], -4, sec=1)
    .gm(
        'timp',
        [(t, .06, 'G2', 0) for t in np.arange(stop - .4, stop - .02, .05)],
        -3,
        sec=1,
        env=[(stop - .4, -10), (stop, 1)]
    )
)
s.fx = lambda x, a=stop, b=h: x*np.interp(tm(len(x)), [0, a, a + .03, b - .004, b], [1, 1, 0, 0, 1])[:, None]
s.hit(h, 1.1, 'C2', 'C4+Eb4+F#4', .42, 5, choir=1)
s.mark(stop, 'music stops')

# five days: tick tick tick tick tick, ta-da
s = Sec('five', lufs=-18, wet=.14, ir=(1., .01, .4), end='ring', tail=.15)
h = (
    cue('five', 'tada', R0('five') + s.d - .54) - s.t0 + .12 if any(q['s'] == 'tada' for q in SH['five']['cues'])
    else s.d - .42
)
q = (h - .2)/5
N = [(.04 + k*q, q*.5, [60 + 2*k], 1) for k in range(5)]
[s.mark(a[0], 'tick') for a in N]
s.mark(h, 'ta-DA')
(
    s.dr(d_wood, [(t, 1.) for t, *_ in N], 2, sec=1, f=1050.)
    .dr(d_wood, [(t + q/2, .55) for t, *_ in N], 0, sec=1, f=780.)
    .gm('pizz', N, 0, sec=1, hum=0)
    .gm('xylo', [(t, d, [p[0] + 12], a) for t, d, p, a in N], -3, sec=1, hum=0)
    .gm('bassoon', N, -5, oct=-1, sec=1, hum=0)
)
(
    s.gm('trumpet', [(h - .12, .09, 'D5+F5+B5', 1), (h, .34, 'E5+G5+C6', 1)], 1, sec=1, hum=0)
    .gm('mtpt', [(h - .12, .09, 'B4', 1), (h, .34, 'C5', 1)], 0, sec=1, hum=0)
    .gm('tuba', [(h - .12, .09, 'G2', 1), (h, .34, 'C2', 1)], 1, sec=1, hum=0)
    .gm('glock', [(h, .5, 'C6+E6+G6', 1)], 0, sec=1, hum=0)
    .gm('oboe', [(h, .36, 'E5+C6', 1)], -3, sec=1, bend=[[h + k*.025, .5*np.sin(k*1.4)] for k in range(14)])
    .kit([(h - .12, 38, .7), (h, 38, 1.), (h, 55, 1.), (h, 36, 1.), (h + .18, 56, .6)], 0, 0, sec=1)
)

# letter: heaven, then the factory behind it
s = Sec('letter', lufs=-17.5, wet=.28, ir=(2.6, .02, .4), tail=.12, end='ring')
f = s.rel(wd('L34', 'that', .5))
q = f/4
CH = ['F3+C4+F4+A4+C5', 'Bb3+D4+F4+Bb4+D5', 'F3+C4+F4+A4+C5', 'C3+C4+E4+G4+Bb4']
env = [(0, -1), (f - .02, -1), (f + .01, -60)]
(
    s.gm(
        'harp',
        [
            (
                k*q + i*q/8,
                min(.8, q - i*q/8 + .08),
                [([*ps(c), *[p + 12 for p in ps(c)]])[(0, 1, 2, 3, 4, 7, 8, 9)[i]]],
                0
            )
            for k, c in enumerate(CH)
            for i in range(8)
        ],
        1,
        sec=1,
        vel=84,
        wide=.35,
        env=env
    )
    .sy(
        v_choir,
        [(k*q, q*1.02, '+'.join(c.split('+')[1:])) for k, c in enumerate(CH)],
        1,
        sec=1,
        vow='ah',
        att=.15,
        env=env
    )
    .gm('slow', [(k*q, q, c) for k, c in enumerate(CH)], -4, sec=1, wide=.6, vel=70, env=env)
    .gm(
        'flute',
        [(0, 1.5*q, 'C6', 1), (1.5*q, q*.5, 'Bb5'), (2*q, 1.2*q, 'A5'), (3.2*q, .75*q, 'G5')],
        -4,
        sec=1,
        vel=80,
        env=env
    )
    .gm('glock', [(k*q, .9, [ps(c)[-1] + 12], 0) for k, c in enumerate(CH)], -5, sec=1, env=env)
    .gm('church', [(0, f - .03, 'F3+F4+C5')], -13, sec=1, env=env)
)
b = .235
n = int((s.d - f)/b)
I = [(f + k*b, k) for k in range(n)]
ln = ps('F1+F1+F#1+F1+G#1+F1+F#1+E1+F1+F1+F#1+C2')
(
    s.dr(d_kick, [t for t, k in I if k % 2 == 0], 8, sec=1)
    .dr(
        d_metal,
        [(t, 1. if k % 4 == 2 else .5) for t, k in I if k % 2 == 0 or k % 8 == 5],
        4,
        sec=1,
        dur=.4,
        spread=.6,
        f=290.
    )
    .dr(d_metal, [(t, .7) for t, k in I if k % 4 == 3], 0, sec=1, dur=.18, f=720., spread=.7)
    .dr(d_snare, [t for t, k in I if k % 4 == 2], 5, sec=1)
    .dr(d_hat, [(f + k*b/2, .8 if k % 2 else .5) for k in range(2*n)], -4, sec=1)
)
(
    s.sy(v_bass, [(t, b*.85, [ln[k % 12] + 12], 1 if k % 4 == 0 else 0) for t, k in I], 3, sec=1, bri=1.6)
    .sy(
        v_gtr,
        [(t, b*.8, [ln[k % 12] + 12, ln[k % 12] + 19], 0) for t, k in I],
        2,
        sec=1,
        chord=1,
        mute=True,
        send=.3
    )
    .gm(
        'tbone',
        [
            (f + 4*b*j, b*2.5, c, 1)
            for j, c in enumerate(('F2+C3+F3', 'F#2+C#3+F#3', 'G#2+D#3+G#3')) if f + 4*b*j < s.d
        ],
        -2,
        sec=1,
        vel=112
    )
    .sy(
        v_brass,
        [
            (f + 4*b*j, b*2.5, c, 1)
            for j, c in enumerate(('F3+G#3+C4', 'F#3+A3+C#4', 'G#3+B3+D#4')) if f + 4*b*j < s.d
        ],
        0,
        sec=1
    )
    .sy(
        v_organ,
        [
            (f + 4*b*j, b*4, c, 0)
            for j, c in enumerate(('F3+G#3+C4+F4', 'F#3+A3+C#4+F#4', 'G#3+B3+D#4+G#4')) if f + 4*b*j < s.d
        ],
        -5,
        sec=1
    )
    .hit(f, 1., 'F1', 'F3+G#3+C4', .4, 4)
)

# attack: riser, battle, everything stops one frame before the judge speaks
s = Sec('attack', lufs=-14.5, wet=.22, ir=(2., .015, .5), end='cut')
L = s.rel(wd('L35', 'lawsuit', .77))
a0 = LAT('L35', 'attack')
q = L/12
s.grid = [(0, 0.), (12, L)]
root = [40, 40, 41, 41, 43, 43, 44, 44, 45, 45, 47, 47]
w = ns(L)
rz = lambda v, seed=1, **k: pan(
    tvlp(
        noise(w, 5)*1.2 + saw(np.geomspace(90, 760, w), w)*.35 + saw(np.geomspace(90.7, 768, w), w)*.35,
        np.geomspace(260, 9000, w)
    )*np.linspace(0, 1, w)**2.2,
    0
)
s.parts.append(('dr', (rz, [(0., 1., 0)], {}), -10, 0, .5, None, None))
(
    s.gm(
        'sstr',
        [(b*.25, .2, [root[int(b*.25)] + 12 + (0, 12, 7, 12)[b % 4]], 1 if b % 4 == 0 else 0) for b in range(48)],
        4,
        wide=.5,
        ramp=(.6, 1.15)
    )
    .sy(
        v_gtr,
        [
            (b*.5, .4, [root[int(b*.5)], root[int(b*.5)] + 7, root[int(b*.5)] + 12], 1 if b % 2 == 0 else 0)
            for b in range(24)
        ],
        2,
        chord=1,
        mute=True,
        ramp=(.55, 1.1),
        send=.3
    )
    .sy(
        v_bass,
        [(b*.5, .45, [root[int(b*.5)] - 12 if root[int(b*.5)] > 42 else root[int(b*.5)]], 0) for b in range(24)],
        -2,
        ramp=(.6, 1.1)
    )
    .gm(
        'tbone',
        mel('E3:1.5! D3:.5 F3:1.5! E3:.5 | G3:1.5! F3:.5 G#3:1.5! F#3:.5 | A3:1! C4:1 B3:1! D#4:1'),
        1,
        vel=112,
        ramp=(.75, 1.15)
    )
    .gm(
        'horn',
        mel('E4:1.5! D4:.5 F4:1.5! E4:.5 | G4:1.5! F4:.5 G#4:1.5! F#4:.5 | A4:1! C5:1 B4:1! D#5:1'),
        4,
        wide=.3,
        vel=108,
        ramp=(.7, 1.15)
    )
    .sy(
        v_brass,
        mel('E4:1.5! D4:.5 F4:1.5! E4:.5 | G4:1.5! F4:.5 G#4:1.5! F#4:.5 | A4:1! C5:1 B4:1! D#5:1'),
        -1,
        ramp=(.6, 1.15)
    )
)
(
    s.sy(
        v_choir,
        'E4+G4+B4:2! F4+A4+C5:2! G4+Bb4+D5:2! G#4+B4+D#5:2! A4+C5+E5:2! B4+D#5+F#5:2!',
        -4,
        att=.05,
        ramp=(.55, 1.15)
    )
    .gm('choir', 'E4+B4:2 F4+C5:2 G4+D5:2 G#4+D#5:2 A4+E5:2 B4+F#5:2', -5, wide=.5, ramp=(.6, 1.15))
    .dr(
        d_taiko,
        [(b, 1.) for b in range(0, 12, 2)]
        + [(b + .5, .7) for b in range(4, 12)]
        + [(b, .8) for b in range(5, 12, 2)]
        + [(b + .25, .6) for b in range(8, 12)]
        + [(b + .75, .7) for b in range(8, 12)],
        1,
        spread=.6
    )
    .kit(
        [(b*.5, 42, .7) for b in range(8, 24)]
        + [(b, 40, 1.) for b in (5, 7, 9, 10, 11)]
        + [(11 + k*.125, 40, .7 + .05*k) for k in range(8)]
        + [(b, 36, 1.) for b in range(12)]
        + [(0, 49, 1.), (4, 57, 1.), (8, 49, 1.)],
        16,
        4,
        vel=112
    )
    .dr(d_swell, [max(0, L - 1.5)], -1, sec=1, dur=1.5)
)
(
    s.gm('trumpet', [(L, s.d - L, 'E5+G5+B5', 1)], 2, sec=1, hum=0, vel=118)
    .sy(v_choir, [(L, s.d - L, 'E4+G4+B4+E5+G5', 1)], -2, sec=1, att=.02, hum=0)
    .gm(
        'sstr',
        [(L + k*q/4, q/5, [(76, 79, 83, 88)[k % 4]], 0) for k in range(int((s.d - L)/(q/4)))],
        0,
        sec=1,
        wide=.5
    )
    .sy(v_gtr, [(L, s.d - L, 'E2+B2+E3', 1)], 1, sec=1, chord=1)
    .dr(d_taiko, [L + k*q/2 for k in range(int((s.d - L)/(q/2)))], 1, sec=1, spread=.6)
    .hit(L, 1.3, 'E1', 'E4+G4+B4', .8, 5, choir=1)
)
s = Sec('late', peak=-5.5, wet=.3, ir=(1.8, .015, .7), tail=.1, end='ring')
s.hit(.012, 1., 'D2', 'D3+A3+D4', .22, 0, orch=0, cym=0)

# hands: two men, one photo, no hands
s = Sec('hands', lufs=-20, wet=.4, ir=(2.9, .03, .5), tail=.15, end='ring')
ph = cue('hands', 'shutter', SH['hands']['dur'] - .32) - s.t0
q = (ph - .35)/10
tw = [
    (.04, 2*q, 'E3', 1), (2*q, q, 'B3'), (3*q, q, 'A3'), (4*q, 1.6*q, 'G3', 1), (5.6*q, .4*q, 'F#3'),
    (6*q, q, 'E3', 1), (7*q, q, 'D3'), (8*q, 2*q, 'B2', 1)
]
tr = lambda x: x*(1 - .55*(.5 + .5*np.sin(TAU*6.3*tm(len(x)))))[:, None]
(
    s.gm(
        'clean',
        tw,
        3,
        sec=1,
        vel=112,
        leg=1.1,
        bend=[[t + k*.02, .22*np.sin(k*.75)] for t, d, p, *a in tw if d > 1.5*q for k in range(4, 24)]
    )
    .sy(v_pluck, tw, 0, sec=1, bri=.9, t60=3.5, leg=1.1)
    .gm('harmg', [(0, 2*q, 'E5')], -10, sec=1)
    .gm('tbell', [(.02, 3., 'E4', 1), (6*q, 2., 'E4', 0)], -3, sec=1, pan_=.35)
    .gm(
        'whistle',
        [(2.2*q, 1.7*q, 'B5', 1), (4*q, .8*q, 'E6'), (4.8*q, .8*q, 'D6'), (5.6*q, 2*q, 'B5')],
        -5,
        sec=1,
        pan_=-.2,
        vel=78,
        bend=[[2.2*q + k*.02, -1.2*(1 - k/7)] for k in range(8)]
             + [[2.2*q + .2 + k*.03, .25*np.sin(k*.95)] for k in range(20)]
    )
    .sy(v_strings, [(0, ph - .35, 'E6+F6')], -14, sec=1, att=1., env=[(0, -8), (ph - .35, 2)])
    .gm('timp', [(q*k, .2, 'E2', 0) for k in (0, 2, 4, 6, 7, 8, 8.5, 9, 9.25, 9.5, 9.75)], -4, sec=1, vel=80)
    .kit([(q*(k + 1), 70, .8) for k in range(9)], 0, -8, sec=1)
)
s.fx = lambda x, a=ph - .35: x*np.interp(tm(len(x)), [0, a, a + .05], [1, 1, 0])[:, None]
s.mark(ph - .35, 'music stops')

# evil: three accusing blows, then lift music; the same tune goes on, thinner, under the detector
s = Sec('evil', 'detector', lufs=-18.5, wet=.2, ir=(1.7, .015, .5), tail=.25)
c, e, th = s.rel(wd('L38', 'dario', .15)), s.rel(wd('L38', 'evil', .38)), s.rel(wd('L38', 'then', .6))
D1 = R0('detector') - s.t0
s.mark(th, 'lounge bossa starts, beat .46 s')
(
    s.hit(.02, .8, 'G1', 'G3+Bb3+D4', .45, 1)
    .hit(c, .9, 'Ab1', 'Ab3+C4+Eb4', .5, 2)
    .hit(e, 1.1, 'C2', 'C4+Eb4+F#4+A4', .6, 4, choir=1)
    .gm('trem', [(c + .1, e - c - .12, 'Ab3+C4+Eb4')], 1, sec=1, wide=.5, env=[(c, -8), (e, 1)])
    .gm('pizz', [(t, .1, 'Ab2', 0) for t in np.arange(c + .24, e - .1, .24)], 1, sec=1)
)
BO = .46
CB = ['F3+A3+C4+E4', 'F3+B3+D4+E4', 'E3+G3+B3+D4', 'G3+C#4+E4+A#4']
BL = [('D2', 'A2'), ('G2', 'D2'), ('C2', 'G2'), ('A2', 'E2')]
nb = (s.d - .4 - th)/BO
G = lambda N, b1=99: [(th + b*BO, d*BO, p, *a) for b, d, p, *a in N if -1e-6 <= b < min(nb, b1)]
n1 = (D1 - th)/BO
(
    s.gm(
        'nylon',
        G(
            [
                (b + x, d, CB[int(b//2) % 4], 0)
                for b in np.arange(0, nb + 4, 4)
                for x, d in ((0, .4), (1, .3), (1.5, .4), (2.5, .3), (3, .3))
            ]
        ),
        9,
        sec=1,
        vel=88,
        strum=.006,
        pan_=-.25,
        leg=.9
    )
    .gm(
        'abass',
        G(
            [
                (b + x, d, BL[int(b//2) % 4][k], 0)
                for b in np.arange(0, nb + 2, 2)
                for x, d, k in ((0, .9, 0), (.75, .2, 1), (1., .9, 1))
            ]
        ),
        7,
        sec=1,
        vel=92
    )
    .dr(d_shaker, [(th + x*BO/4, (.9, .45, .6, .45)[x % 4]) for x in range(int(nb*4))], -2, sec=1, pan_=.35)
    .kit(
        [(t, 37, .7) for t, *_ in G([(z + q, 0, 0) for z in range(0, 40, 4) for q in (0, .75, 1.5, 2.5, 3.25)])]
        + [(t, 36, .5) for t, *_ in G([(z + q, 0, 0) for z in range(0, 40, 2) for q in (0, .75)])],
        0,
        3,
        sec=1,
        vel=88
    )
)
BM = 'A5:1.5! G5:.5 E5:1 F5:1 | E5:1.5! D5:.5 B4:1 C#5:1'
(
    s.gm('flute', G(mel(BM), n1), 11, sec=1, vel=92, pan_=.12)
    .gm(
        'vibes',
        G([(b, 1.8, CB[int(b//2) % 4], 0) for b in np.arange(0, 40, 2)], n1),
        2,
        sec=1,
        oct=1,
        pan_=.4,
        vel=70
    )
    .gm(
        'slow',
        G([(b, 2, CB[int(b//2) % 4], 0) for b in np.arange(0, 40, 2)], n1),
        0,
        sec=1,
        wide=.6,
        vel=66,
        env=[(D1 - .05, 0), (D1 + .2, -60)]
    )
    .gm('vibes', [(s.d - .36, .5, 'E5+A5+C6')], 7, sec=1, vel=76)
)

# the biggest listing in history: the hero theme belongs to the villain now
s = Sec('ipo', grid=[(0, .04), (6, 3.05)], lufs=-14, wet=.27, ir=(2.4, .018, .5), tail=.1, end='ring')
opening(s, tr=2, last=2.9, bells=1, power=1.05)
(
    s.gm('horn', [(6.6, 2.2, 'C#4+F#4+A#4', 0)], -2, wide=.4)
    .gm('strings', [q for q in arp('F#5+A#5+C#6', (0, 1, 2, 3, 2, 1)*4, 6.5, .125) if q[0] < 8.8], -5, wide=.5)
    .kit([(b, 59, .8) for b in (6.5, 7.5)] + [(6.5 + k*.125, 38, .5 + .02*k) for k in range(18)], 48, -4)
)

# seventy years: one blow, two blows, four blows
s = Sec('seventy', lufs=-15.5, wet=.26, ir=(2.2, .015, .5), end='ring', tail=.1)
a, b, c = LAT('L41', 'seventy'), s.rel(wd('L41', 'two', .36)), s.rel(wd('L41', 'four', .67))
HS = [(a, 0), (b, 1), (b + .24, 2), (c, 3), (c + .21, 4), (c + .39, 5), (c + .54, 6)]
CR = [
    'D3+A3+D4+F4', 'Eb3+Bb3+Eb4+G4', 'E3+B3+E4+G4', 'F3+C4+F4+Ab4', 'F#3+C#4+F#4+A4', 'G3+D4+G4+Bb4', 'G#3+D#4+G#4+C5'
]
for t, k in HS:
    s.hit(
        t,
        .75 + .06*k,
        [38 + k if k < 4 else 26 + k],
        CR[k],
        min(.5, HS[k+1][0] - t - .02) if k < 6 else .5,
        1 + k*.5,
        orch=k in (0, 3, 6),
        choir=k in (0, 6),
        cym=k in (0, 1, 3, 6)
    )


N = np.arange(a + .3, s.d, .115)
(
    s.gm(
        'sstr',
        [(t, .09, [50 + int(7*(t - a)/(s.d - a)) + (0, 12, 7, 12)[i % 4]], 0) for i, t in enumerate(N)],
        0,
        sec=1,
        wide=.5,
        env=[(a, -9), (s.d, 2)]
    )
    .gm('trem', [(a, b - a, 'D4+A4+D5'), (b, c - b, 'E4+G4+E5')], -4, sec=1, wide=.6, env=[(a, -8), (c, 2)])
    .kit([(t, 38, .35 + .6*(t - c)/(s.d - c)) for t in np.arange(c + .7, s.d, .05)], 48, -2, sec=1)
    .dr(d_swell, [max(0, s.d - 1.1)], -3, sec=1, dur=1.1)
)

# the machine speaks: up and up, and hold your breath
s = Sec('speaks', lufs=-15.5, wet=.4, ir=(3.2, .02, .5), end='cut')
p = s.rel(wd('L42', 'speaks', .6))
stop = s.d - .24
q = p/3
CH = [
    (0, q, 'Ab2+Eb3+Ab3+C4+Eb4+Ab4'),
    (q, q, 'Bb2+F3+Bb3+D4+F4+Bb4'),
    (2*q, q, 'Bb2+F3+C4+Eb4+F4+C5'),
    (p, stop - p, 'C2+C3+G3+C4+E4+G4+C5+E5', 1)
]
ev = [(0, -9), (p, 0), (stop, 3)]
(
    s.sy(v_organ, CH, 0, sec=1, env=ev)
    .gm('church', CH, -5, sec=1, env=ev)
    .sy(v_choir, [(t, d, '+'.join(c.split('+')[2:]), *a) for t, d, c, *a in CH], 1, sec=1, att=.1, env=ev)
    .gm('choir', [(t, d, '+'.join(c.split('+')[3:]), *a) for t, d, c, *a in CH], -4, sec=1, wide=.5, env=ev)
    .gm('strings', [(t, d, '+'.join(c.split('+')[2:]), *a) for t, d, c, *a in CH], -3, sec=1, wide=.6, env=ev)
    .gm('horn', [(0, q, 'Eb4'), (q, q, 'F4'), (2*q, q, 'G4'), (p, stop - p, 'C5', 1)], 0, sec=1, wide=.3, env=ev)
    .gm('trumpet', [(p, stop - p, 'G5+C6', 1)], -2, sec=1, env=ev)
    .gm(
        'timp',
        [(t, .08, 'C2', 0) for t in np.arange(.2, stop, .055) if abs(t - p) > .08],
        -4,
        sec=1,
        env=[(0, -14), (p - .05, -2), (p + .3, -8), (stop, 2)],
        hum=.4
    )
    .dr(d_swell, [max(0, stop - 2.2)], 0, sec=1, dur=min(2.2, stop))
    .gm('tbell', [(p, 1.5, 'C5', 1)], -3, sec=1)
    .hit(p, 1.1, 'C2', 'E4+G4+C5', .8, 6)
)
s.fx = lambda x, a=stop: x*np.interp(tm(len(x)), [0, a, a + .035], [1, 1, 0])[:, None]
s.mark(stop, 'music stops')
s_last = wd('L43', 'right', .42) - R0('right')
jingle('right', .4, -18, s_last, sweet=1, end='damp', b0=2)
SECTIONS[-1].gm(
    'celesta',
    [(s_last + .55 + k*.11, .7, [p], 0) for k, p in enumerate(ps('G5+C6+E6+G6'))],
    -4,
    sec=1
).gm('glock', [(s_last + .99, .8, 'C7', 0)], -5, sec=1)
s = Sec('king', beat=SH['king']['dur']/4.8, lufs=-16.5, wet=.14, ir=(1.0, .012, .5), end='ring', tail=.12)
sleaze(s, tag=1, n=4.5)

# end card: last two bars of the hero theme, final blow, ring out
s = Sec('end', grid=[(0, .02), (2, .92)], lufs=-15, wet=.34, ir=(2.8, .02, .5), tail=.0, end='cut')
opening(s, b0=4, last=3.2, bells=1, hits=(4, 6), power=1.1)
d = s.d
s.fx = lambda x: x*np.interp(tm(len(x)), [0, d - 1.25, d - .03], [1, 1, 0])[:, None]**1.5


if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else str(ROOT/'assets/audio/music.wav')
    M, rep = compose(out, TL['total'])
    for i, t, d, l, p in rep:
        print(f'{i:10} {t:7.2f} {d:5.2f}s  {l:6.1f} LUFS  peak {p:.2f}')
    print('music', round(len(M)/SR, 3), 's', round(lufs(M), 1), 'LUFS, built in', round(time.time() - T00, 1), 's')
