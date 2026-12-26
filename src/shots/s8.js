// Final episode: the attack, the court, the photo, the rent, the detector, the bell.
const { Ink, lerp, clamp, smooth, hash, ease } = require('../ink');
const { W, H, still, cel, cam, grad, rgrad, text, width, shake } = require('../stage');
const { fx, T2 } = require('../fx');
const { sets } = require('../sets');
require('../sets2');
const PT = require('../paint');
const card = require('../cards');
const D = require('../cast/dario'),
  E = require('../cast/elon'),
  S = require('../cast/sam'),
  JD = require('../cast/judge'),
  arm = require('../cast/judge2'),
  E2 = require('../cast/elon2'),
  G = require('../cast/stagey'),
  F = require('../cast/finale');
const { technique } = require('./s4');
const { slam } = require('./s5');
const { at, flash } = require('./s6');
const { crowd } = require('./s7');
const GOLDR = [
  { col: '#ffe08a', dx: 0, dy: 9 },
  { col: '#ff7a3a', dx: -5, dy: 4, a: 0.7 },
];
// flash bulbs in a crowd of cameras
const bulbs = (x, t, L, { every = 0.37, s = 1 } = {}) =>
  L.forEach(([px, py], i) => {
    const u = ((t + i * 0.613 * every * 2.7) % (every * L.length * 0.55)) / 0.2;
    if (u < 1) {
      PT.glow(x, px, py, 260 * s, `rgba(220,232,255,${0.9 * (1 - u)})`);
      fx.star(x, px, py, 210 * s * (1 - u * 0.6), '#fff', 0.3 + i, 0.05, 6);
    }
  });
const shooter = (g, x, y, s, f = 1, seed = 0) =>
  at(g, x, y, s, () => {
    g.c.scale(f, 1);
    g.shape('#23222f', '-120,260! -112,120 -66,78 0,66 66,78 112,120 120,260!', 5);
    g.shape('#d9a47c', '-26,40! 26,40! 26,78 -26,78!', 3);
    g.shape(['#2a2024', '#4a3226', '#1c1a22'][seed % 3], '-62,20! -70,-40 -40,-84 0,-92 44,-84 70,-40 62,20! 40,50! -40,50!', 5);
    g.shape('#e4b28a', '-46,0! -20,-22 30,-22 48,0! 48,34 30,60 0,66 -30,60 -48,34', 4);
    g.shape('#15141c', '-66,-26! 66,-26! 66,44! -66,44!', 5);
    g.shape('#15141c', '-34,-26! -26,-46! 26,-46! 34,-26!', 4);
    g.oval('#3a3a48', 0, 10, 31, 31);
    g.oval('#0c0c14', 0, 10, 22, 22);
    g.oval('#6a7ab0', -7, 3, 8, 7);
    g.shape('#d8dcea', '-40,-92! 40,-92! 40,-50! -40,-50!', 4);
    for (const m of [1, -1]) g.shape('#e4b28a', `${m * 56},-6! ${m * 84},-14 ${m * 92},20 ${m * 78},52 ${m * 52},44!`, 4);
  });
module.exports = add => {
  add(
    'attack',
    {
      look: k => (k.word('L35', 7) > -0.1 ? { bloom: 0.7, vig: 0.3 } : { bloom: 0.55, vig: 0.5 }),
      cues: k => [
        { s: 'wind_loop', at: 0, v: 0.5, dur: 3.7 },
        { s: 'charge', at: 0.1, v: 0.9 },
        { s: 'energy_loop', at: 0.3, v: 0.7, dur: 3.4 },
        { s: 'thunder', at: 0.74, v: 0.6 },
        { s: 'whoosh_short', at: k.w('L35', 2) - 0.06, v: 0.6 },
        { s: 'taiko', at: k.w('L35', 5), v: 0.9 },
        { s: 'taiko', at: k.w('L35', 5) + 0.2, v: 0.9 },
        { s: 'taiko', at: k.w('L35', 5) + 0.4, v: 1 },
        { s: 'taiko', at: k.w('L35', 5) + 0.6, v: 1 },
        { s: 'slam', at: k.w('L35', 7), v: 1 },
        { s: 'blast', at: k.w('L35', 7) + 0.02, v: 1 },
        { s: 'rocket', at: k.w('L35', 7) + 0.02, v: 0.8, dur: 0.9 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        w = n => k.word('L35', n),
        sky = still('wrath', 2100, 1180, sets.wrath),
        b = w(5) + 0.14,
        c0 = w(7) + 0.1;
      if (b < 0) {
        // hands to the sky
        const u = ease.io(t / 1.9),
          z = lerp(1.0, 1.1, u),
          q = shake(t, lerp(2, 9, u)),
          r = lerp(70, 262, u) * (1 + 0.03 * Math.sin(tt * 30)),
          cy = Math.min(236, 424 - r * 1.3),
          Cc = c => {
            cam(c, { z, y: 600, sx: q[0], sy: q[1] });
          };
        x.save();
        Cc(x);
        x.drawImage(sky, -90, -50);
        fx.rays(x, 960, cy, t, { n: 16, cols: ['rgba(255,210,120,.26)', 'rgba(255,210,120,0)'], sp: 0.5 });
        F.rocks(g, t, { n: 12, seed: 3, hole: 520, s: 0.7 });
        x.restore();
        cel(
          x,
          { rim: GOLDR, tint: [c => grad(c, 0, 200, 0, H, ['rgba(255,170,60,.20)', 'rgba(60,8,30,.30)', 'rgba(16,2,20,.62)'])] },
          (g2, c) => {
            Cc(c);
            c.translate(960 - 520 * 1.04, 1150 - 900 * 1.04);
            c.scale(1.04, 1.04);
            E2.charge(g2, {
              t: tt,
              browIn: 1,
              brow: 0.1,
              open: 0.9,
              ly: -0.6,
              lv: t > 0.7 ? 3 : 0,
              grin: t > 0.7 ? 0 : { h: 0.3, up: 0.1 },
            });
          },
        );
        x.save();
        Cc(x);
        F.ball(x, 960, cy, r, t);
        const kk = Math.floor(t * 12);
        for (const [hx, hy, sd] of [
          [600, 262, 1],
          [1236, 262, 2],
        ])
          if (hash(kk + sd * 9) > 0.35)
            fx.bolt(x, 960 + ((hx - 960) * r) / 420, cy + 20, hx, hy, { seed: kk + sd, w: 9, col: '#fff', glow: '#ffb04a', j: 50 });
        if (hash(kk * 3.1) > 0.55)
          fx.bolt(
            x,
            960 + (hash(kk) < 0.5 ? -1 : 1) * r * 0.9,
            cy + r * 0.3,
            960 + (hash(kk) < 0.5 ? -1 : 1) * (560 + 330 * hash(kk * 1.7)),
            930,
            { seed: kk, w: 13, col: '#fff', glow: '#ff8a3a', j: 90, n: 11 },
          );
        F.rocks(g, t + 3, { n: 9, seed: 8, hole: 560, s: 1.35 });
        x.restore();
        fx.papers(x, t * 1.6, { n: 9, seed: 5, s: 0.9, wind: 90, fall: -170, col: '#ffe2b0', back: '#c07a40' });
        if (w(2) < 0) card.episode(x, t - 0.04, 'FINAL EPISODE', 'THE SHOWDOWN', { d: 0.84 });
        technique(x, w(2) + 0.02, 'ULTIMATE ATTACK', '', { y: 740, size: 160 });
        return;
      }
      if (c0 < 0) {
        // the price
        const z = lerp(1.0, 1.1, b / 1.3),
          G4 = ['$150', ',000', ',000', ',000'],
          n = Math.min(4, 1 + Math.floor((w(5) + 0.02) / 0.2)),
          last = w(5) + 0.02 - (n - 1) * 0.2,
          q = shake(t, 5 + 16 * Math.exp(-Math.max(0, last) * 14));
        x.fillStyle = grad(x, 0, 0, 0, H, ['#ffd25a', '#f2691c', '#7a1420', '#1c0618']);
        x.fillRect(0, 0, W, H);
        x.save();
        fx.rays(x, 960, -260, t, { n: 22, cols: ['rgba(255,244,190,.4)', 'rgba(255,244,190,0)'], sp: 0.3, R: 2200 });
        fx.speed(x, t, {
          n: 70,
          dir: -1,
          rot: Math.PI / 2,
          y0: -500,
          y1: H + 500,
          cols: ['rgba(255,240,190,.5)', 'rgba(255,170,70,.55)'],
          len: 560,
          w: 9,
          sp: 3600,
        });
        x.restore();
        cel(
          x,
          {
            rim: [
              { col: '#fff0b0', dx: 0, dy: 11 },
              { col: '#ff9a3a', dx: -7, dy: 5, a: 0.8 },
            ],
            tint: [c => grad(c, 0, 220, 0, H, ['rgba(255,190,70,.24)', 'rgba(90,10,24,.22)', 'rgba(16,2,18,.6)'])],
          },
          (g2, c) => {
            cam(c, { z, x: 760, sx: q[0], sy: q[1] });
            c.translate(150, 236);
            c.scale(1.24, 1.24);
            E.draw(g2, {
              t: tt,
              arms: 0,
              wind: 2,
              browIn: 1,
              brow: 0.2,
              open: 0.8,
              ly: -0.3,
              lx: 0.4,
              grin: { h: 0.34 + 0.06 * Math.sin(tt * 20), up: 0.2 },
              tilt: -0.06,
            });
          },
        );
        F.rocks(g, t, { n: 10, seed: 21, hole: 640, s: 1.1 });
        const sz = 262,
          sx = 0.82,
          ws = G4.map(s => width(x, s, sz) * sx),
          tot = ws.reduce((a, q) => a + q, 0);
        let px = 960 - tot / 2;
        G4.forEach((s, i) => {
          const a = w(5) + 0.02 - i * 0.2;
          if (a >= 0) {
            const e = lerp(2.2, 1, ease.in(clamp(a / 0.09)));
            x.save();
            x.translate(px + ws[i] / 2 + q[0] * 0.4, 250 + q[1] * 0.4);
            x.scale(e, e);
            x.globalAlpha = clamp(a / 0.05);
            text(x, s, 9, 11, sz, { align: 'center', sx, col: 'rgba(60,0,10,.8)' });
            text(x, s, 0, 0, sz, { align: 'center', sx, col: '#fff', stroke: '#3a0610', sw: 22 });
            x.restore();
          }
          px += ws[i];
        });
        flash(x, b < 0.06 ? 0.8 : 0, '255,240,200');
        return;
      }
      // here it comes
      const a = c0,
        u = clamp(a / 0.98),
        v = ease.in(u),
        r = lerp(150, 1500, v * u),
        q = shake(t, 10 + 26 * u);
      x.save();
      cam(x, { z: 1.08, sx: q[0], sy: q[1] });
      x.drawImage(sky, -90, -50);
      x.restore();
      cel(x, { rim: GOLDR, tint: ['rgba(120,30,10,.35)'] }, (g2, c) => {
        c.translate(960 - 520 * 0.62 + q[0], 1120 - 900 * 0.62 + q[1]);
        c.scale(0.62, 0.62);
        E2.charge(g2, { t: tt, browIn: 1, open: 0.9, lv: 3 });
      });
      fx.speed(x, t, { n: 40, dir: 1, cols: ['rgba(255,220,150,.35)'], len: 500, w: 7 });
      F.ball(x, 960 + q[0], lerp(330, 540, v) + q[1], r, t);
      fx.papers(x, t * 5, { n: 16, seed: 9, s: 1.5, wind: 700, fall: 900, col: '#fff2d0', back: '#d89a5a' });
      fx.focus(x, t, { r0: lerp(760, 560, u), n: 110, col: 'rgba(60,4,10,.85)', w: 16 });
      const s = lerp(1, 1.5, v);
      slam(x, w(7), 'LAWSUIT', 960 + q[0], 640 + q[1], 330 * s, { col: '#fff', edge: '#7a0c12', align: 'center' });
      flash(x, Math.max(a < 0.08 ? 1 - a / 0.08 : 0, u > 0.9 ? (u - 0.9) * 10 : 0), '255,250,230');
    },
  );
  add(
    'late',
    {
      look: k => (k.t < 0.95 ? { bloom: 0.4, vig: 0.45 } : { bloom: 0.15, vig: 0.1, grain: 0.03 }),
      cues: [
        { s: 'whoosh_short', at: 0.22, v: 0.7 },
        { s: 'gavel', at: 0.38, v: 1 },
        { s: 'deflate', at: 0.95, v: 0.9 },
        { s: 'stamp', at: 1.12, v: 1 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t);
      if (t < 0.95) {
        const deg = t < 0.2 ? lerp(-4, -14, ease.io(t / 0.2)) : lerp(-14, 73, ease.in(clamp((t - 0.2) / 0.18))),
          hit = t - 0.38,
          q = hit > 0 ? shake(t, 24 * Math.exp(-hit * 8)) : [0, 0],
          z = lerp(1.02, 1.07, t / 0.95) + (hit > 0 ? 0.04 * Math.exp(-hit * 9) : 0),
          Cc = c => cam(c, { z, x: 990, y: 480, sx: q[0], sy: q[1] });
        x.save();
        Cc(x);
        x.drawImage(still('court', 2050, 1160, sets.court), -65, -40);
        g.at(1000, 326, 1, 0.52, () => g.shape('#1b1210', '-11,40! -8,-262! 0,-306! 8,-262! 11,40!', 3));
        g.at(1000, 326, 1, 0.06, () => g.shape('#1b1210', '-15,40! -12,-190! 0,-236! 12,-190! 15,40!', 3));
        x.restore();
        cel(
          x,
          {
            rim: [
              { col: '#ffdf9a', dx: 0, dy: 8 },
              { col: '#8fa6e8', dx: -5, dy: 3, a: 0.7 },
            ],
            tint: [c => grad(c, 0, 0, 0, H, ['rgba(30,40,90,.08)', 'rgba(14,16,48,.34)'])],
          },
          (g2, c) => {
            Cc(c);
            c.scale(1.148, 1.148);
            JD.robe(g2, {});
            JD.head(g2, { t: tt, brow: -1, dy: hit > 0 ? 8 * Math.exp(-hit * 7) : -3, ...k.lip('L36') });
          },
        );
        x.save();
        Cc(x);
        x.drawImage(still('bench', 2050, 420, sets.bench), -65, 782);
        g.shape('#5a2c1c', '760,812! 780,790 1040,790 1060,812! 1050,838 770,838', 5);
        g.fill('#c07a55', '782,800! 1038,800! 1030,806! 790,806!');
        if (hit > 0 && hit < 0.25) {
          fx.burst(x, 912, 790, 330 * ease.out(hit / 0.12), {
            n: 16,
            col: '#fff6d8',
            w: 6,
            sy: 0.5,
            inner: 0.55,
            seed: Math.floor(t * 12),
          });
          for (let i = 0; i < 12; i++) {
            const a = (-Math.PI * (i + 0.5)) / 12,
              d = 160 + 900 * hit * (0.5 + hash(i));
            g.shape(
              '#a8623e',
              `${912 + Math.cos(a) * d - 12},${780 + Math.sin(a) * d * 0.6}! ${912 + Math.cos(a) * d + 14},${770 + Math.sin(a) * d * 0.6}! ${912 + Math.cos(a) * d + 4},${796 + Math.sin(a) * d * 0.6}!`,
              3,
            );
          }
        }
        x.restore();
        cel(x, { rim: [{ col: '#ffdf9a', dx: 0, dy: 8 }], tint: ['rgba(14,16,48,.12)'] }, (g2, c) => {
          Cc(c);
          c.scale(1.148, 1.148);
          arm(g2, deg);
        });
        if (hit > 0) fx.focus(x, t, { r0: 620 + 500 * hit, n: 90, col: '#fff', w: 12, a: clamp(1 - hit * 3), cy: 620 });
        flash(x, hit > 0 && hit < 0.05 ? 0.7 : 0);
        return;
      }
      const a = t - 0.95;
      x.fillStyle = grad(x, 0, 0, 0, H, ['#6f82b8', '#aebcdc', '#e6ebf5']);
      x.fillRect(0, 0, W, H);
      for (let i = 0; i < 70; i++) {
        const px = (i * W) / 69 + (hash(i) - 0.5) * 16;
        g.line(3 + 4 * hash(i * 3), `${px},-10 ${px},${120 + 330 * hash(i * 7.1) * (0.5 + Math.abs(px - 960) / 1100)}`, {
          a: 0,
          b: 0.8,
          col: 'rgba(36,42,104,.55)',
        });
      }
      x.fillStyle = 'rgba(255,255,255,.55)';
      x.beginPath();
      x.ellipse(700, 880, 400, 62, 0, 0, 7);
      x.fill();
      cel(x, { outline: ['#fff', 9], tint: ['rgba(60,70,150,.10)'] }, (g2, c) => {
        const s = 1.1 * (1 + 0.05 * Math.exp(-a * 10) * Math.cos(a * 40));
        c.translate(700 - 232 * s, 880 - 716 * s);
        c.scale(s, s);
        E2.chibi(g2, { t: tt, sweat: a > 0.2 });
      });
      if (a < 0.3) F.ball(x, 706, 112, lerp(58, 14, a / 0.3), t);
      fx.smoke(x, 706, 108, a - 0.2, { n: 8, r: 34, spread: 150, life: 0.55, col: '#ffffff', sh: '#c4cde2' });
      card.stamp(x, a - 0.14, 'TOO LATE', 'musk v. openai, may 2026', { px: 1370, y: 440, rot: -0.08, s: 1.25 });
    },
  );
  // the stage, used three times
  const wide = (x, g, tt, t, { gap = 0, shut = 0 } = {}) => {
    const bg = still('summit', 2050, 1160, sets.stage);
    x.drawImage(bg, -65, -40);
    const T = ['#9a2a2a', '#2a4a8a', '#2f6a4a', '#8a6a2a', '#6a2a7a', '#2a6a7a'];
    [
      [40, 1],
      [280, 2],
      [1650, 5],
      [1890, 6],
    ].forEach(([px, i]) =>
      G.suit(g, px, 850 + 10 * hash(i), 0.8, {
        tie: T[i % 6],
        hair: ['#2a2024', '#5a4a44', '#1c1a22', '#8a8088'][i % 4],
        col: ['#2c2c3c', '#33313a', '#243048'][i % 3],
        t: tt,
        seed: i,
      }),
    );
    cel(
      x,
      {
        rim: [
          { col: '#ffe6b0', dx: 0, dy: 7 },
          { col: '#b48cff', dx: 6, dy: 3, a: 0.6 },
        ],
        tint: ['rgba(40,20,80,.10)'],
      },
      (g2, c) => {
        const m = Math.sin(tt * 26) * 1.6;
        c.save();
        c.translate(600, 640);
        c.scale(1.08, 1.08);
        c.translate(-480, -500);
        S.draw(g2, { t: tt, lv: 0, mood: 'pout', brow: -0.5, browIn: -1.1, open: 0.72, lx: -0.9, blush: 0, wind: 0.1 });
        c.restore();
        c.save();
        c.translate(1362, 610);
        c.scale(-0.88, 0.88);
        c.translate(-860, -470);
        D.draw(g2, { t: tt, eyes: 'glare', glow: 0.8, brow: -0.4, browIn: 0.6, wind: 0.1 });
        c.restore();
      },
    );
    cel(x, { rim: [{ col: '#ffe6b0', dx: 0, dy: 6 }], tint: ['rgba(40,20,80,.08)'] }, (g2, c) => {
      const m = k => Math.sin(tt * 40 + k) * 2.4;
      c.save();
      c.translate(908 - gap + m(0), 372);
      c.scale(0.5, 0.5);
      c.translate(-460, -200);
      G.fistSam(g2);
      c.restore();
      c.save();
      c.translate(1030 + gap + m(2), 372);
      c.scale(0.5, 0.5);
      c.translate(-1220, -200);
      G.fistDario(g2);
      c.restore();
    });
    x.drawImage(still('garland', 2050, 420, sets.garland), -65, 742);
  };
  add(
    'hands',
    {
      look: k => (k.word('L37', 10) > 0 ? { bloom: 0.2, vig: 0.4 } : { bloom: 0.45, vig: 0.4 }),
      cues: k => [
        { s: 'crowd_loop', at: 0, v: 0.4, dur: 3.1 },
        { s: 'whoosh', at: k.w('L37', 6) - 0.12, v: 0.7 },
        { s: 'string_tense', at: k.w('L37', 6) - 0.06, v: 0.6 },
        { s: 'spark_loop', at: k.w('L37', 6), v: 0.6, dur: 1.3 },
        { s: 'shutter', at: k.w('L37', 10) - 0.06, v: 1 },
        { s: 'flash', at: k.w('L37', 10) - 0.02, v: 0.9 },
        { s: 'pen', at: k.w('L37', 10) + 0.38, v: 0.9 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        w = n => k.word('L37', n),
        B = w(6) + 0.1,
        Cn = w(10) + 0.02;
      if (B < 0) {
        const z = lerp(1.0, 1.08, ease.io(t / 1.8));
        x.save();
        cam(x, { z, y: 560 });
        wide(x, g, tt, t, { gap: 30 });
        x.restore();
        fx.confetti(x, t, { n: 50, seed: 3, s: 0.8, cols: ['#ffd23f', '#ffe9a6', '#f0bf58'] });
        bulbs(x, t, [
          [160, 960],
          [520, 990],
          [1380, 985],
          [1760, 950],
        ]);
        return;
      }
      if (Cn < 0) {
        const a = B,
          z = lerp(1.02, 1.12, a / 1.4),
          near = ease.io((w(8) + 0.05) / 0.3) * (1 - ease.expo((w(8) - 0.34) / 0.16)),
          q = shake(t, 3 + 6 * near);
        x.save();
        cam(x, { z: z * 1.25 });
        x.filter = 'blur(7px)';
        x.drawImage(still('summit', 2050, 1160, sets.stage), -65, -200);
        x.filter = 'none';
        x.restore();
        x.fillStyle = 'rgba(20,10,40,.35)';
        x.fillRect(0, 0, W, H);
        const kk = Math.floor(t * 12),
          f1 = [690 + near * 120, 330],
          f2 = [1262 - near * 120, 330];
        cel(
          x,
          {
            rim: [
              { col: '#cfe0ff', dx: -8, dy: 3 },
              { col: '#ffca8a', dx: 6, dy: 7, a: 0.8 },
            ],
            tint: [c => grad(c, 0, 200, 0, H, ['rgba(120,150,255,.12)', 'rgba(20,8,40,.38)'])],
          },
          (g2, c) => {
            cam(c, { z, sx: q[0], sy: q[1] });
            c.translate(near * 120 + Math.sin(tt * 44) * 3, 0);
            c.scale(1.148, 1.148);
            G.fistSam(g2);
          },
        );
        cel(
          x,
          {
            rim: [
              { col: '#cfe0ff', dx: 8, dy: 3 },
              { col: '#ffca8a', dx: -6, dy: 7, a: 0.8 },
            ],
            tint: [c => grad(c, 0, 200, 0, H, ['rgba(120,150,255,.12)', 'rgba(20,8,40,.38)'])],
          },
          (g2, c) => {
            cam(c, { z, sx: -q[0], sy: q[1] });
            c.translate(-near * 120 + Math.sin(tt * 47 + 1) * 3, 0);
            c.scale(1.148, 1.148);
            G.fistDario(g2);
          },
        );
        x.save();
        cam(x, { z, sx: q[0], sy: q[1] });
        for (let i = 0; i < 2 + (near > 0.5 ? 2 : 0); i++)
          fx.bolt(x, f1[0] + 6, f1[1] + 40 * i - 20, f2[0] - 6, f2[1] + 50 * hash(kk + i) - 20, {
            seed: kk * 3 + i,
            w: i ? 8 : 18,
            col: '#fff',
            glow: '#5a7aff',
            j: i ? 44 : 30,
            n: 9,
          });
        PT.glow(x, 976, 340, 420, `rgba(120,150,255,${0.35 + 0.3 * hash(kk)})`);
        x.restore();
        for (const [px, m] of [
          [330, -1],
          [1610, 1],
        ])
          for (let i = 0; i < 3; i++)
            g.line(
              5,
              `${px + m * i * 24},${330 + i * 12} ${px + m * (i * 24 + 20 + 8 * Math.sin(tt * 40))},${430} ${px + m * i * 24},${530 - i * 12}`,
              { a: 0.3, b: 0.3, col: 'rgba(255,246,226,.85)' },
            );
        fx.confetti(x, t, { n: 26, seed: 7, s: 1.5, cols: ['#ffd23f', '#ffe9a6', '#f0bf58'] });
        return;
      }
      // the photo everybody saw
      const a = Cn,
        kx = ease.expo(a / 0.3),
        rot = lerp(-0.16, -0.035, kx),
        z = lerp(1.25, 0.655, kx);
      x.fillStyle = '#3a2620';
      x.fillRect(0, 0, W, H);
      PT.brush(x, 60, [0, 0, W, H], ['#4a3228', '#2a1a16', '#5a3e30'], { len: 900, w: 60, da: 0.04, a: 0.25 });
      x.save();
      x.translate(960, 432);
      x.rotate(rot);
      x.scale(z, z);
      x.fillStyle = 'rgba(0,0,0,.45)';
      x.fillRect(-1000, -560, 2050, 1290);
      x.fillStyle = '#f6f0e4';
      x.fillRect(-1010, -590, 2020, 1290);
      x.save();
      x.beginPath();
      x.rect(-960, -540, 1920, 1010);
      x.clip();
      x.translate(-960, -560);
      wide(x, g, 1, 1, { gap: 30 });
      x.fillStyle = 'rgba(255,226,170,.12)';
      x.fillRect(0, 0, W, H + 40);
      x.restore();
      text(x, 'AI SUMMIT, NEW DELHI, FEB 2026', -930, 600, 78, { font: 'Marker Felt', w: 400, col: '#2a2430' });
      const m = clamp((a - 0.4) / 0.28);
      if (m > 0) {
        x.strokeStyle = '#e0201c';
        x.lineWidth = 20;
        x.lineCap = 'round';
        x.beginPath();
        for (let i = 0; i <= 40 * m; i++) {
          const q = -2.2 + (i / 40) * 6.9;
          const px = 0 + 10 + Math.cos(q) * (232 + i * 0.7),
            py = -130 + Math.sin(q) * (215 + i * 0.5);
          i ? x.lineTo(px, py) : x.moveTo(px, py);
        }
        x.stroke();
      }
      if (a > 0.7) text(x, 'so close', 400, 640, 176, { font: 'Marker Felt', w: 400, col: '#e0201c', rot: -0.05 });
      x.restore();
      flash(x, a < 0.16 ? 1 - a / 0.16 : 0);
    },
  );
  add(
    'evil',
    {
      look: k => (k.word('L38', 5) > -0.08 ? { bloom: 0.5, vig: 0.4 } : { bloom: 0.45, vig: 0.35 }),
      cues: k => [
        { s: 'whoosh', at: 0.02, v: 0.6 },
        { s: 'whoosh_big', at: k.w('L38', 4) - 0.4, v: 0.7 },
        { s: 'slam', at: k.w('L38', 4), v: 1 },
        { s: 'cash', at: k.w('L38', 5) - 0.02, v: 0.9 },
        { s: 'shutter', at: k.w('L38', 5) + 0.16, v: 0.7 },
        { s: 'shutter', at: k.w('L38', 5) + 0.5, v: 0.6 },
        { s: 'glint', at: k.w('L38', 6) + 0.06, v: 0.8 },
        { s: 'shutter', at: k.w('L38', 9) - 0.1, v: 0.6 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        w = n => k.word('L38', n),
        B = w(5) + 0.06;
      if (B < 0) {
        const p = w(4) + 0.06,
          hit = clamp((p + 0.1) / 0.1),
          z = lerp(1.0, 1.06, t / 2),
          q = p > 0 ? shake(t, 20 * Math.exp(-p * 6)) : shake(t, 2.5),
          fs = lerp(lerp(0.72, 0.8, ease.io(t / 1.4)), 1.16, ease.back(hit, 1));
        x.fillStyle = '#7a0f16';
        x.fillRect(0, 0, W, H);
        x.save();
        cam(x, { z, sx: q[0], sy: q[1] });
        PT.brush(x, 90, [-100, 0, W + 200, H], ['#c8281f', '#3a060c', '#e2461c', '#5a0a12'], {
          len: 1500,
          w: 90,
          da: 0.05,
          a: 0.5,
          ang: -0.12,
          seed: 2 + Math.floor(t * 8),
        });
        x.restore();
        fx.rays(x, 1010, 560, t, { n: 20, cols: ['rgba(20,2,6,.42)', 'rgba(20,2,6,0)'], sp: 0.2 });
        cel(
          x,
          {
            rim: [
              { col: '#ffb45a', dx: 7, dy: 5 },
              { col: '#ff4a3a', dx: -6, dy: 4, a: 0.7 },
            ],
            tint: [c => grad(c, 0, 200, 0, H, ['rgba(120,10,16,.10)', 'rgba(40,2,8,.42)'])],
          },
          (g2, c) => {
            cam(c, { z, sx: q[0], sy: q[1] });
            c.translate(250, 40);
            c.scale(1.12, 1.12);
            E.draw(g2, {
              t: tt,
              arms: 0,
              wind: 1.8,
              browIn: 1,
              brow: -0.1,
              open: 0.9,
              lv: p > -0.1 ? 3 : w(1) > 0 ? Math.floor(t * 8) % 3 : 1,
            });
          },
        );
        cel(x, { rim: [{ col: '#ffb45a', dx: 9, dy: 8 }], tint: ['rgba(90,8,12,.10)'], glow: ['rgba(20,0,4,.8)', 30] }, (g2, c) => {
          cam(c, { z, sx: q[0] * 1.6, sy: q[1] * 1.6 });
          c.translate(790, 660);
          c.scale(1.148 * fs, 1.148 * fs);
          c.translate(-640, -540);
          const O = '430,470! 300,470 120,520 -60,600 -420,760! -420,1300! 260,1200 380,980 470,800 560,790! 470,700';
          g2.shape('#332c36', O, 8);
          g2.clip(O, () => {
            for (const y of [
              '430,500! 200,540 -100,680 -420,900! -420,1000! -60,800 220,660 420,640!',
              '460,740! 300,840 120,1000 -100,1180! 60,1230 300,1080 500,800!',
            ])
              g2.fill('#14110f', y);
          });
          E2.fist(g2);
        });
        if (p > -0.1) fx.focus(x, t, { cx: 960, cy: 560, r0: 640, n: 120, col: 'rgba(20,2,6,.9)', w: 18 });
        flash(x, p > 0 && p < 0.07 ? 0.7 : 0);
        slam(x, w(4), 'EVIL!', 1555, 330, 300, { rot: -0.08 });
        return;
      }
      // the deal
      const a = B,
        z = lerp(1.05, 1.0, ease.out(a / 0.7)),
        beat = Math.abs(Math.sin((a * Math.PI) / 0.92)) * 5,
        sg = w(9);
      x.save();
      cam(x, { z });
      x.drawImage(still('colossus', 2050, 1160, sets.colossus), -65, -40);
      x.restore();
      x.save();
      cam(x, { z: 1 + (z - 1) * 1.5 });
      [
        [120, 800, 0.9, 1, 1],
        [1800, 790, 0.95, -1, 4],
      ].forEach(([p, b, s, f, i]) => shooter(g, p, b, s, f, i));
      bulbs(
        x,
        t,
        [
          [120, 740],
          [1800, 730],
        ],
        { every: 0.5 },
      );
      x.restore();
      // sign lowered from above
      const dn = ease.back((a - 0.06) / 0.3);
      x.save();
      cam(x, { z });
      x.translate(892, lerp(-260, 138, dn));
      x.rotate(Math.sin(tt * 2.2) * 0.012);
      x.scale(0.86, 0.86);
      g.line(9, '-250,-400 -250,-70', { a: 0, b: 0 });
      g.line(9, '250,-400 250,-70', { a: 0, b: 0 });
      g.shape('#f6f0e4', '-360,-84! 360,-84! 360,112! -360,112!', 7);
      x.fillStyle = '#c21f1a';
      x.fillRect(-344, 22, 688, 76);
      text(x, 'COLOSSUS 1', 0, 6, 92, { font: 'Impact', w: 400, align: 'center', col: '#17110c', track: 6 });
      text(x, sg > -0.05 ? 'RENTED' : 'FOR RENT', 0, 82, 64, { font: 'Impact', w: 400, align: 'center', col: '#fff', track: 8 });
      x.restore();
      const lit = [
          { col: '#dfe6ff', dx: 6, dy: 6 },
          { col: '#ffa04a', dx: -6, dy: 4, a: 0.8 },
        ],
        sh = [c => grad(c, 0, 240, 0, H, ['rgba(40,30,90,.10)', 'rgba(14,8,36,.40)'])],
        kr = -0.05 + Math.sin(tt * 3.4) * 0.012;
      cel(x, { rim: lit, tint: sh }, (g2, c) => {
        cam(c, { z });
        c.save();
        c.translate(1500, 500 - beat);
        c.scale(0.9, 0.9);
        c.translate(-860, -470);
        D.draw(g2, { t: tt, eyes: 'glare', glow: 0.9, smile: 1, brow: 0.1, browIn: 0.3, wind: 0.2, tilt: 0.03 });
        c.restore();
        c.save();
        c.translate(-240, 170 + beat);
        c.scale(1.03, 1.03);
        E.draw(g2, { t: tt, arms: 0, wind: 0.2, browIn: -0.1, brow: 0.5, open: 0.8, grin: { h: 0.2, up: -0.16 }, tilt: 0.02 });
        c.restore();
      });
      cel(x, { rim: [{ col: '#fff3c0', dx: 5, dy: 6 }], tint: ['rgba(60,20,10,.06)'], glow: ['rgba(8,2,14,.75)', 22] }, (g2, c) => {
        cam(c, { z });
        G.key(g2, 540, 660 + beat * 0.6, 0.98, kr);
        at(
          g2,
          540,
          660 + beat * 0.6,
          0.98,
          () => {
            const grip = (px, m, sk, nl) => {
              c.save();
              c.translate(px, 0);
              c.scale(m, 1);
              c.rotate(Math.PI / 2);
              c.scale(0.44, 0.44);
              c.translate(-256, -432);
              F.fingers(g2, sk, nl);
              c.restore();
            };
            grip(170, 1, '#d99a6c', '#efb98e');
            grip(610, -1, '#d99a62', '#f0bd86');
          },
          kr,
        );
      });
      fx.glint(x, 1130, 612, (w(6) - 0.02) / 0.5, 420);
      fx.sparkles(x, t, { n: 7, seed: 4, size: 40, area: [460, 520, 1000, 260], cols: ['#fff', '#fff6b8'] });
      cel(x, { tint: ['rgba(30,16,50,.10)'] }, (g2, c) => {
        cam(c, { z });
        c.translate(960, 866 + Math.sin(tt * 13) * 8);
        c.scale(1.02, 1.02);
        c.translate(-750, -790);
        G.shakeHands(g2);
      });
    },
  );
  add(
    'detector',
    {
      look: { bloom: 0.45, vig: 0.45 },
      cues: k => [
        { s: 'crowd_loop', at: 0, v: 0.35, dur: 2.4 },
        { s: 'shutter', at: 0.1, v: 0.6 },
        { s: 'shutter', at: 0.55, v: 0.6 },
        { s: 'servo', at: k.w('L39', 2) - 0.1, v: 0.4 },
        { s: 'clunk', at: k.w('L39', 6) + 0.34, v: 1 },
        { s: 'puff', at: k.w('L39', 6) + 0.42, v: 0.6 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        w = n => k.word('L39', n),
        op = ease.in(clamp((w(6) - 0.22) / 0.16)),
        push = ease.io((w(6) - 0.02) / 0.35),
        z = lerp(1.0, 1.04, t / 1.6) + 0.34 * push,
        bg = still('press2', 2050, 1160, (c, q, w0, h0) => {
          c.fillStyle = grad(c, 0, 0, 0, h0, ['#0c1024', '#1c2348', '#2c2748']);
          c.fillRect(0, 0, w0, h0);
          PT.brush(c, 160, [0, 0, w0, h0], ['#2f3a74', '#080a1a', '#443a6a'], { len: 420, w: 60, a: 0.09 });
          for (let i = 0; i < 16; i++) {
            c.globalAlpha = 0.8;
            shooter(q, ((i + 0.5) * w0) / 16 + 30 * Math.sin(i * 3), 760 + 70 * hash(i * 3), 0.62 + 0.12 * hash(i), i % 2 ? 1 : -1, i);
          }
          c.globalAlpha = 1;
          c.fillStyle = 'rgba(10,12,34,.5)';
          c.fillRect(0, 0, w0, h0);
        });
      const Cc = (c, m = 1) => cam(c, { z: 1 + (z - 1) * m, x: lerp(960, 620, push), y: lerp(540, 640, push) });
      x.save();
      cam(x, { z: 1.03 + 0.16 * push, x: lerp(960, 850, push), y: lerp(540, 570, push) });
      x.filter = 'blur(3px)';
      x.drawImage(bg, -65, -40);
      x.filter = 'none';
      bulbs(
        x,
        t,
        [
          [260, 640],
          [900, 600],
          [1300, 660],
          [1700, 620],
          [600, 700],
        ],
        { every: 0.22, s: 1.2 },
      );
      x.restore();
      cel(
        x,
        {
          rim: [
            { col: '#dfe6ff', dx: 7, dy: 5 },
            { col: '#8aa0ff', dx: -6, dy: 4, a: 0.7 },
          ],
          tint: [c => grad(c, 0, 240, 0, H, ['rgba(40,50,120,.10)', 'rgba(10,10,40,.42)'])],
        },
        (g2, c) => {
          Cc(c, 0.9);
          c.translate(560, 110);
          c.scale(1.1, 1.1);
          E.draw(g2, { t: tt, arms: 0, wind: 0.25, browIn: 0.1, brow: 0.5 + 0.2 * Math.sin(tt * 4), open: 0.9, lx: 0.3, ...k.lip('L39') });
        },
      );
      cel(x, { rim: [{ col: '#dfe6ff', dx: 6, dy: 6 }], tint: ['rgba(20,24,70,.10)'] }, (g2, c) => {
        Cc(c, 1.1);
        G.mic(g2, 1440, 930, 1.05, -0.42, 1);
        G.mic(g2, 1610, 900, 1.0, -0.5, 0);
        G.mic(g2, 1780, 960, 1.1, -0.36, 1);
      });
      cel(x, { rim: [{ col: '#eef2ff', dx: 8, dy: 6 }], tint: ['rgba(30,34,90,.06)'], glow: ['rgba(4,4,16,.8)', 26] }, (g2, c) => {
        Cc(c, 1.15);
        c.translate(60 + Math.sin(tt * 2) * 5, 60 + Math.sin(tt * 2.6) * 4);
        c.scale(1.22, 1.22);
        c.rotate(-0.03);
        G.detector(g2, { t: tt, needle: 0.015 * Math.abs(Math.sin(tt * 9)), lid: op });
      });
      if (op >= 1) {
        const a = w(6) - 0.38;
        x.save();
        Cc(x, 1.15);
        fx.smoke(x, 660, 800, a, { n: 7, r: 40, spread: 170, life: 0.5, col: '#d8d4cc', sh: '#a09a94' });
        F.moth(g, 690 + a * 260, 770 - a * 420 + Math.sin(tt * 16) * 16, 1.05, t);
        x.restore();
      }
      if (push < 0.1) card.tag(x, t - 0.16, 'actual quote', { px: 1590, y: 96 });
    },
  );
  add(
    'ipo',
    {
      look: k => (k.word('L40', 9) > -0.12 ? { bloom: 0.5, vig: 0.35 } : { bloom: 0.45, vig: 0.5 }),
      cues: k => [
        { s: 'fire_loop', at: 0, v: 0.3, dur: 2.3 },
        { s: 'buzzer', at: k.w('L40', 7) - 0.3, v: 0.5 },
        { s: 'whoosh_big', at: k.w('L40', 9) - 0.42, v: 0.8 },
        { s: 'flag', at: k.w('L40', 9) - 0.06, v: 0.7 },
        { s: 'bell', at: k.w('L40', 12), v: 1 },
        { s: 'confetti', at: k.w('L40', 12) + 0.02, v: 1 },
        { s: 'cheer_loop', at: k.w('L40', 9) - 0.05, v: 0.9, dur: 2.05 },
        { s: 'bell', at: k.w('L40', 12) + 0.8, v: 0.7 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        w = n => k.word('L40', n),
        B = w(9) + 0.12;
      if (B < 0) {
        // he did warn everyone
        const z = lerp(1.0, 1.08, ease.io(t / 2.4)),
          sg = ease.back((w(2) + 0.1) / 0.24),
          dg = w(8) + 0.06,
          q = dg > 0 ? shake(t, 9 * Math.exp(-dg * 8)) : [0, 0];
        x.save();
        cam(x, { z, sx: q[0], sy: q[1] });
        x.drawImage(
          still('hall3', 2050, 1160, (c, q0, w0, h0) => {
            sets.hall(c, q0, w0, h0, 1420, 420);
            c.fillStyle = 'rgba(30,8,24,.45)';
            c.fillRect(0, 0, w0, h0);
          }),
          -65,
          -40,
        );
        x.restore();
        fx.papers(x, t + 1, { n: 8, seed: 14, s: 0.9, wind: -140, fall: 70, col: '#d8a070', back: '#6d3a22', line: '#7a4526' });
        cel(
          x,
          {
            rim: [
              { col: '#ffb654', dx: 7, dy: 5 },
              { col: '#ff8f35', dx: -6, dy: 4 },
            ],
            tint: [c => grad(c, 0, 420, 0, H, ['rgba(40,6,4,0)', 'rgba(24,4,14,.66)']), 'rgba(255,120,40,.05)'],
          },
          (g2, c) => {
            cam(c, { z, sx: q[0], sy: q[1] });
            c.translate(1330, 520);
            c.scale(1.16, 1.16);
            c.translate(-860, -470);
            D.draw(g2, { t: tt, eyes: 'glare', glow: 0.7, brow: 0.1, browIn: -0.5, wind: 0.5, tilt: 0.03, pitch: 0.1 });
          },
        );
        if (sg > 0) {
          x.save();
          cam(x, { z: 1 + (z - 1) * 1.6, sx: q[0] * 1.4, sy: q[1] * 1.4 });
          const s = dg > 0 ? 1 + 0.08 * Math.exp(-dg * 9) : 1;
          F.hazard(g, 470, lerp(-400, 440, sg), 1.18 * s, -0.05 + 0.06 * Math.exp(-w(2) * 3) * Math.sin(t * 20), 1, c => {
            c.save();
            c.translate(0, -52);
            c.scale(0.8, 0.8);
            g.shape('#17110c', '-84,-150! 84,-150! 96,-132! 96,-20! 84,-4! -84,-4! -96,-20! -96,-132!', 3);
            g.fill('#ffc928', '-76,-132! 76,-132! 76,-24! -76,-24!');
            g.oval('#17110c', -36, -80, 20, 24);
            g.oval('#17110c', 36, -80, 20, 24);
            g.line(12, '0,-150 0,-196', { a: 0, b: 0 });
            g.oval('#17110c', 0, -204, 15, 15);
            c.restore();
            text(c, 'TOO', 0, 10, 66, { font: 'Impact', w: 400, align: 'center', col: '#17110c', track: 4 });
            text(c, 'DANGEROUS', 0, 88, 82, { font: 'Impact', w: 400, align: 'center', col: '#17110c', track: 2, sx: 0.86 });
            text(c, 'KEEP OUT', 0, 142, 46, { font: 'Impact', w: 400, align: 'center', col: '#c21f1a', track: 2 });
          });
          if (dg > 0) fx.focus(x, t, { cx: 470, cy: 440, r0: 460, n: 70, col: 'rgba(255,214,60,.8)', w: 13, a: clamp(1 - dg * 2.2) });
          x.restore();
        }
        fx.embers(x, t, { n: 50, s: 1.2 });
        return;
      }
      // and then
      const a = B,
        z = lerp(1.34, 1.0, ease.expo(a / 0.55)) + (0.03 * a) / 2,
        r = w(12),
        sw = r > -0.3 ? Math.sin((r + 0.02) * 5.6) * 0.2 * Math.exp(-Math.max(0, r) * 0.5) : 0,
        pull = r > -0.3 ? Math.sin((r + 0.02) * 5.6) : 0,
        q = r > 0 ? shake(t, 12 * Math.exp(-r * 5)) : [0, 0],
        Cc = (c, m = 1) => cam(c, { z: 1 + (z - 1) * m, x: 1040, y: 500, sx: q[0], sy: q[1] });
      x.save();
      Cc(x, 0.8);
      x.drawImage(still('balcony', 2050, 1160, sets.balcony), -65, -40);
      fx.rays(x, 1435, 290, t, { n: 18, cols: ['rgba(255,210,120,.20)', 'rgba(255,210,120,0)'], sp: 0.12 });
      x.restore();
      const lit = [
        { col: '#ffc26a', dx: -7, dy: 6 },
        { col: '#ff8a3a', dx: 6, dy: 4, a: 0.8 },
      ];
      cel(x, { rim: [{ col: '#fff2c0', dx: 5, dy: 6 }] }, (g2, c) => {
        Cc(c);
        c.translate(16, 74);
        c.scale(0.86, 0.86);
        G.rope(
          g2,
          [
            [518 + sw * 260, 236 + Math.abs(sw) * 40],
            [690, 380 + pull * 24],
            [(716 - 16) / 0.86, (464 - 74 + pull * 46) / 0.86],
          ],
          24,
        );
        G.bell(g2, sw);
      });
      cel(x, { rim: lit, tint: [c => grad(c, 0, 240, 0, 900, ['rgba(60,10,10,.04)', 'rgba(30,4,14,.42)'])] }, (g2, c) => {
        Cc(c);
        c.save();
        c.translate(1370, 400);
        c.scale(0.8, 0.8);
        c.translate(-860, -470);
        D.draw(g2, { t: tt, eyes: r > 0.1 ? 'happy' : 'glare', glow: 0.9, smile: 1, brow: 0.5, browIn: -0.1, wind: 1.2, tilt: 0.06 });
        c.restore();
        c.save();
        c.translate(0, 20 + pull * 46);
        c.scale(1.04, 1.04);
        F.ropeArm(g2, () =>
          G.rope(
            g2,
            [
              [826, 100],
              [806, 158],
              [752, 300],
              [688, 428],
              [662, 560],
              [654, 700],
            ],
            22,
          ),
        );
        c.restore();
      });
      x.save();
      Cc(x, 1.1);
      x.drawImage(still('balustrade', 2050, 420, sets.balustrade), -65, 640);
      x.restore();
      fx.papers(x, t * 1.4, { n: 8, seed: 31, s: 1, wind: 200, fall: 160, col: '#fff2d8', back: '#e0b080' });
      fx.confetti(x, t, { n: r > 0 ? 150 : 30, seed: 5, s: 1.1, cols: ['#ff8a3a', '#ffd23f', '#fff2c0', '#c4301e', '#ffb45a'] });
      x.save();
      Cc(x, 1.3);
      crowd(g, 968, 0.86, tt, { n: 17, seed: 14, col: '#1a0c14', rim: '#ffb45a', phones: 0.4 });
      x.restore();
      flash(x, r > 0 && r < 0.07 ? 0.7 : 0, '255,240,200');
      slam(x, r, 'LARGEST IPO EVER', 800, 640, 176, { rot: -0.04 });
      if (r > 0.45) card.tag(x, r - 0.45, 'nasdaq: ant, nov 2026', { px: 180, y: 700 });
    },
  );
};
