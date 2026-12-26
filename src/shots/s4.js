// Episode 1, part three: training, the bedroom, the merchant.
const { Ink, lerp, clamp, smooth, hash, ease } = require('../ink');
const { W, H, still, cel, cam, grad, rgrad, text, width, shake } = require('../stage');
const { fx, T2 } = require('../fx');
const { sets } = require('../sets');
const PT = require('../paint');
const card = require('../cards');
const pr = require('../cast/props');
const Rb = require('../cast/robot'),
  Hn = require('../cast/hinton'),
  J = require('../cast/jensen');
const at = (g, x, y, s, f, r = 0) => {
  g.c.save();
  g.c.translate(x, y);
  g.c.rotate(r);
  g.c.scale(s, s);
  f();
  g.c.restore();
};
const robot = (g, x, y, s, st) =>
  at(g, x, y, s, () => {
    g.c.translate(-558, -1350);
    Rb.draw(g, st);
  });
const cross = (g, s, k) => {
  if (k <= 0) return;
  const z = lerp(2, 1, ease.in(clamp(k / 0.1))) * s;
  at(g, 0, 0, z, () => {
    for (const [a, b] of [['-110,-104 -20,-10 112,108', '112,-108 10,10 -108,104']])
      for (const q of [a, b]) {
        g.line(58, q, { a: 0.06, b: 0.06, col: '#12080a' });
        g.line(38, q, { a: 0.06, b: 0.06, col: '#e8322a' });
      }
  });
};
const tick = (g, s, k) => {
  if (k <= 0) return;
  const z = lerp(2, 1, ease.in(clamp(k / 0.1))) * s;
  at(g, 0, 0, z, () => {
    const q = '-110,0! -36,84! 122,-104!';
    g.line(62, q, { a: 0.05, b: 0.05, col: '#0c1a10' });
    g.line(40, q, { a: 0.05, b: 0.05, col: '#3ccf6a' });
  });
};
// technique name: letters cut across the frame
function technique(x, t, big, small, { y = 300, size = 210, d = 9, col = '#ffe14d', rot = -0.05 } = {}) {
  if (t < 0 || t > d) return;
  const k = ease.expo(t / 0.22),
    o = clamp((d - t) / 0.1);
  x.save();
  x.globalAlpha = o;
  x.translate(W / 2, y);
  x.rotate(rot);
  x.fillStyle = 'rgba(12,8,10,.88)';
  const hh = size * 0.62 * k;
  x.fillRect(-W, -hh, W * 2, hh * 2);
  x.fillStyle = col;
  x.fillRect(-W, -hh - 8, W * 2, 8);
  x.fillRect(-W, hh, W * 2, 8);
  const w = width(x, big, size),
    sx = Math.min(0.8, 1720 / w);
  text(x, big, lerp(900, 0, k), size * (small ? 0.2 : 0.32), size, { sx, align: 'center', col: '#fff', stroke: col, sw: 5 });
  if (small) text(x, small, lerp(-700, 0, k), size * 0.5, 46, { font: 'Trebuchet MS', align: 'center', col });
  x.restore();
}
// pictures the machine is shown
const PIC = [
  ['CAT', '#9fc48a', (g, t) => at(g, 0, 118, 0.4, () => pr.cat(g, { t }))],
  [
    'DOG',
    '#8fb6d8',
    g =>
      at(g, 0, 8, 1.15, () => {
        g.shape('#a8794c', '-60,-70! -30,-92 30,-92 60,-70! 74,-10 56,60 0,96 -56,60 -74,-10', 5);
        g.shape('#6b4526', '-62,-74! -100,-60 -112,10 -88,50! -66,10', 5);
        g.shape('#6b4526', '62,-74! 100,-60 112,10 88,50! 66,10', 5);
        g.fill('#f0dcc0', '-34,10 0,-10 34,10 40,54 0,84 -40,54');
        g.oval(g.ink, -28, -22, 9, 11);
        g.oval(g.ink, 28, -22, 9, 11);
        g.oval(g.ink, 0, 18, 17, 12);
        g.line(5, '0,28 0,44 -22,52');
        g.line(5, '0,44 22,52');
      }),
  ],
  [
    'FOX',
    '#e0c98a',
    g =>
      at(g, 0, 10, 1.15, () => {
        g.shape('#e0641e', '-104,-104! -88,-20 -60,30 0,98! 60,30 88,-20 104,-104! 44,-62 0,-68 -44,-62', 5);
        g.fill('#fff3e2', '-90,-22! -40,0 -8,60 0,96! 8,60 40,0 90,-22! 60,34 0,98! -60,34');
        g.line(7, '-54,-20 -36,-30 -20,-18');
        g.line(7, '54,-20 36,-30 20,-18');
        g.oval(g.ink, 0, 88, 13, 11);
      }),
  ],
];
module.exports = add => {
  add(
    'nudge',
    {
      look: { bloom: 0.4, vig: 0.5 },
      cues: k => [
        { s: 'fire_loop', at: 0, v: 0.25, dur: 5 },
        { s: 'flag', at: k.w('L13', 2), v: 0.6 },
        { s: 'buzzer', at: k.w('L13', 5) - 0.12, v: 0.7 },
        { s: 'whoosh_big', at: k.w('L13', 6) - 0.1, v: 0.6 },
        { s: 'slam', at: k.w('L13', 6), v: 0.7 },
        ...[0, 1, 2, 3, 4, 5].map(i => ({ s: 'tick', at: k.w('L13', 6) + 0.3 + i * 0.17, v: 0.6, rate: 1 + i * 0.06 })),
        { s: 'buzzer', at: k.w('L13', 9) + 0.3, v: 0.45 },
        { s: 'ding', at: k.w('L13', 12) - 0.02, v: 0.8 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        w = n => k.word('L13', n),
        g1 = w(2),
        bad = w(5) + 0.12,
        nu = w(6) + 0.06,
        g2t = w(9),
        bad2 = w(9) - 0.3,
        g3 = w(12) + 0.06,
        m = k.lip('L13'),
        cut = nu > 0 && g2t < 0;
      if (cut) {
        // every wire gets a little nudge
        x.fillStyle = grad(x, 0, 0, 0, H, ['#2a0f10', '#7a2c14', '#2a0f10']);
        x.fillRect(0, 0, W, H);
        fx.speed(x, t, { n: 70, cols: ['rgba(255,190,90,.55)', 'rgba(255,120,50,.5)'], len: 1300, w: 10, dir: 1 });
        const c = ['#d8352a', '#2f6fd8', '#ffd23f', '#3ccf6a', '#ff8a2e', '#e8e0d0'],
          q = shake(t, 6 * Math.exp(-nu * 6));
        x.translate(q[0], q[1]);
        cel(x, { rim: [{ col: '#ffd08a', dx: 4, dy: 5 }] }, (g3x, cc) => {
          for (let i = 0; i < 6; i++) {
            const u = nu - 0.3 - i * 0.17,
              a = ease.back(u / 0.16),
              y = 442 + i * 78,
              w0 = [30, 14, 24, 12, 36, 18][i],
              w1 = [18, 26, 34, 22, 20, 32][i],
              wd = lerp(w0, w1, clamp(a)),
              v0 = [0.9, 0.2, 0.5, -0.3, 1.1, 0.1][i],
              v1 = [0.4, 0.7, 0.9, 0.1, 0.5, 0.8][i],
              wob = u > 0 ? Math.sin(u * 50) * 14 * Math.exp(-u * 9) : 0,
              kx = 560 + (i % 2) * 720,
              p = [
                [-60, y, 0],
                [300, y + 10 + wob, 0],
                [kx, y, 0],
                [1500, y - 10 - wob, 0],
                [W + 60, y, 0],
              ];
            g3x.line(wd + 14, p, { a: 0, b: 0 });
            g3x.line(wd, p, { a: 0, b: 0, col: c[i] });
            g3x.line(
              wd * 0.22,
              p.map(z => [z[0], z[1] - wd * 0.24, 0]),
              { a: 0, b: 0, col: 'rgba(255,255,255,.65)' },
            );
            at(g3x, kx, y, 1 + (u > 0 ? 0.25 * Math.exp(-u * 10) : 0), () => {
              g3x.oval(g3x.ink, 0, 0, 54, 54);
              g3x.oval('#c0923f', 0, 0, 47, 47);
              g3x.oval('#6d4a25', 5, 7, 37, 37);
              g3x.oval('#e8c878', 0, 0, 33, 33);
              const an = lerp(-2.4, 0.3, (lerp(v0, v1, clamp(a)) + 0.4) / 1.6);
              g3x.line(11, `0,0 ${Math.cos(an - 0.5) * 40},${Math.sin(an - 0.5) * 40}`, { a: 0, b: 0 });
            });
            const v = lerp(v0, v1, clamp(a));
            text(cc, (v < 0 ? '−' : '+') + Math.abs(v).toFixed(1), kx + 74, y - 22, 52, {
              font: 'Menlo',
              col: '#fff',
              stroke: '#14080a',
              sw: 12,
            });
          }
        });
        technique(x, nu, 'BACKPROPAGATION', 'find every wire that was wrong. nudge it.', { y: 210, size: 200 });
        return;
      }
      const z = lerp(1, 1.04, t / k.d);
      x.save();
      cam(x, { z });
      x.drawImage(still('cabin', 2000, 1130, sets.cabin), -40, -25);
      x.restore();
      const f3 = g3 > 0,
        f2 = g2t > 0.0 && !f3,
        f1 = g1 > 0 && nu < 0,
        wr = (f1 && bad > 0) || (f2 && bad2 > 0);
      cel(
        x,
        { rim: [{ col: '#ffc070', dx: -5, dy: 5 }], tint: [c => grad(c, 0, 0, W, 0, ['rgba(40,16,40,.26)', 'rgba(255,140,50,.05)'])] },
        (g2, c) => {
          cam(c, { z });
          g2.shape('#7a5230', '176,560! 200,560! 120,1090! 92,1090!', 5);
          g2.shape('#7a5230', '400,560! 424,560! 510,1090! 482,1090!', 5);
          const W0 = f3 ? [18, 26, 34, 22] : g2t > 0 ? [18, 26, 30, 20] : [30, 14, 24, 12],
            cc = ['#d8352a', '#2f6fd8', '#ffd23f', '#3ccf6a'];
          for (let i = 0; i < 4; i++) {
            const p = [
              [470, 300 + i * 74, 0],
              [590, 330 + i * 70 + Math.sin(tt * 3 + i) * 5, 0],
              [690, 520 + i * 18, 0],
              [790, 500 + i * 26, 0],
            ];
            g2.line(W0[i] * 0.8 + 9, p, { a: 0, b: 0 });
            g2.line(W0[i] * 0.8, p, { a: 0, b: 0, col: cc[i] });
          }
          at(
            g2,
            300,
            410,
            1.42,
            () =>
              pr.photo(g2, 270, 300, '#9fc48a', () =>
                at(g2, 0, 132, 0.43, () => pr.cat(g2, { t: tt, blink: Math.sin(tt * 1.3) > 0.97 ? 0 : 1 })),
              ),
            -0.03,
          );
          const up = f1 ? ease.back(g1 / 0.2) : f2 ? ease.back(g2t / 0.18) : f3 ? ease.back(g3 / 0.2) : 0;
          robot(g2, 900, 1010, 0.55, {
            t: tt,
            look: up ? [0.2, 0.1] : [-1, -0.1],
            armL: [20, 10],
            armR: up ? [lerp(14, 158, up), 8] : [14, 0],
            flagR: up > 0.2 ? { text: f1 ? 'DOG' : f2 ? 'FOX' : 'CAT', col: f3 ? '#2f9e57' : '#7a6a5c' } : 0,
            eye: f3 && g3 > 0.1 ? 'happy' : 'lens',
            lid: wr ? 0.35 : 0,
            sweat: wr,
            dials: f3 ? [1, 1, 1] : wr ? [0.1, 0.15, 0.1] : [0.5, 0.6, 0.5],
            bob: 0.6,
            pop: f3 ? 0.3 * Math.exp(-g3 * 6) : 0,
            squash: wr ? 0.03 : 0,
          });
          c.save();
          c.translate(2282, 322);
          c.scale(-0.76, 0.76);
          Hn.draw(g2, { t: tt, wind: 0.06, ...m, blink: 1 });
          c.restore();
          if (f1) at(g2, 1222, 300, 0.95, () => cross(g2, 1, bad));
          if (f2) at(g2, 1222, 300, 0.95, () => cross(g2, 1, bad2));
          if (f3) at(g2, 1330, 236, 0.72, () => tick(g2, 1, g3 - 0.12));
        },
      );
      if (f3) fx.sparkles(x, t, { n: 12, size: 50, area: [620, 120, 620, 420] });
    },
  );
  add(
    'loop',
    {
      look: { bloom: 0.3, vig: 0.3 },
      cues: k => [
        { s: 'counter_loop', at: 0, v: 0.5, dur: 1.6 },
        { s: 'ding', at: k.w('L14', 5), v: 0.9 },
        { s: 'confetti', at: k.w('L14', 5), v: 0.5 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        end = k.word('L14', 5),
        done = end > 0,
        u = clamp(t / (t - end)),
        n = done ? 1000000 : Math.floor(Math.pow(10, u * 6));
      x.fillStyle = done ? grad(x, 0, 0, 0, H, ['#ffe27a', '#ffb03a']) : grad(x, 0, 0, 0, H, ['#16365a', '#2a6a8a', '#16365a']);
      x.fillRect(0, 0, W, H);
      if (done) fx.rays(x, W / 2, 620, t, { n: 16, cols: ['rgba(255,255,255,.4)', 'rgba(255,255,255,0)'], sp: 0.3 });
      else fx.speed(x, t, { n: 80, cols: ['rgba(255,255,255,.35)', 'rgba(120,220,255,.4)'], len: 1500, w: 12, sp: 7000 });
      // flying pictures
      if (!done) {
        const sp = 900 + 3400 * u;
        for (let i = 0; i < 9; i++) {
          const pos = i * 330 + t * sp,
            X = (pos % (330 * 9)) - 420,
            id = i + Math.floor(pos / (330 * 9)) * 9,
            pic = PIC[Math.floor(hash(id * 3.7) * 3)],
            ok = hash(id * 5.3) < u * 1.05,
            y = 330 + (id % 2) * 24;
          if (X > W + 300) continue;
          at(
            g,
            X,
            y,
            1,
            () => {
              pr.photo(g, 290, 290, pic[1], () => pic[2](g, 0));
              if (X > 900) at(g, 90, 90, 0.55, () => (ok ? tick(g, 1, 1) : cross(g, 1, 1)));
            },
            (hash(id) - 0.5) * 0.16,
          );
        }
      }
      cel(x, { outline: ['#12080a', 7], rim: [{ col: '#fff', dx: 5, dy: 6 }] }, g2 =>
        robot(g2, W / 2, done ? 1190 : 1240, 0.8, {
          t: tt,
          look: done ? [0, 0] : [Math.sin(tt * 26), -0.5],
          eye: done ? 'happy' : 'lens',
          armL: done ? [150, 20] : [30, 60 + 30 * Math.sin(tt * 30)],
          armR: done ? [150, 20] : [30, 60 - 30 * Math.sin(tt * 30)],
          bob: done ? 0.3 : 2,
          sweat: !done && u > 0.3,
          dials: done ? [1, 1, 1] : [hash(k.f), hash(k.f + 1), hash(k.f + 2)],
          pop: done ? 0.5 * Math.exp(-end * 5) : 0,
          flagR: done ? { text: 'CAT', col: '#2f9e57' } : 0,
        }),
      );
      if (done) fx.confetti(x, t, { n: 90 });
      const s = n.toLocaleString('en-US');
      text(x, 'TRY', 90, 890, 70, { sx: 0.8, stroke: '#0d0909', sw: 12 });
      text(x, s, 230, 890, 150, { sx: 0.74, stroke: '#0d0909', sw: 16, col: done ? '#fff' : '#ffe14d' });
    },
  );
  add(
    'bedroom',
    {
      look: k => (k.word('L15', 7) > 0 ? { bloom: 0.5, vig: 0.55 } : { bloom: 0.5, vig: 0.4 }),
      cues: k => [
        { s: 'fan_loop', at: 0, v: 0.45, dur: 3 },
        { s: 'iris_open', at: k.w('L15', 8) - 0.15, v: 0.8 },
        { s: 'eye_glow', at: k.w('L15', 9), v: 0.6 },
        { s: 'magic', at: k.w('L15', 11) - 0.1, v: 0.6 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        b = k.word('L15', 7);
      if (b < 0) {
        const u = ease.io(t / (t - b)),
          px = lerp(760, 1080, u),
          z = lerp(1.22, 1.06, u),
          S = q => cam(q, { z, x: px, y: lerp(600, 560, u) });
        x.save();
        S(x);
        x.drawImage(still('bedroom', 2200, 1240, sets.bedroom), -100, -70);
        x.restore();
        cel(
          x,
          {
            rim: [
              { col: '#ff9a4a', dx: 6, dy: 3 },
              { col: '#8fa0ff', dx: -5, dy: 5, a: 0.7 },
            ],
            tint: ['rgba(70,30,110,.30)'],
          },
          (g2, c) => {
            S(c);
            robot(g2, 1180, 1050, 0.58, {
              t: tt,
              legs: 0,
              eye: 'off',
              shutter: 0,
              nod: 0.06 + 0.015 * Math.sin(tt * 2),
              armL: [24, 12],
              armR: [24, 12],
              dials: [0.1, 0.2, 0.1],
            });
            at(g2, 1180, 1050, 0.58, () => {
              c.translate(-558, -1350);
              Rb.sitLegs(g2, { y: 40 });
            });
          },
        );
        cel(x, {}, (g2, c) => {
          S(c);
          g2.shape('#17131f', '110,300! 640,280! 660,1080! 90,1080!', 7);
          g2.fill('#241c30', '136,326! 616,308! 632,1050! 118,1050!');
          c.save();
          c.shadowColor = '#ff7a2a';
          c.shadowBlur = 40;
          for (let i = 0; i < 2; i++) J.gpu(g2, 380, 500 + i * 280, 440, 200, -0.02, t * 1.6, 3 + i, 1);
          c.restore();
          for (let i = 0; i < 2; i++) {
            g2.line(16, `600,${470 + i * 280} 700,${520 + i * 230} 830,${690 + i * 60} 900,${620 + i * 70}`, { a: 0, b: 0 });
            g2.line(9, `600,${470 + i * 280} 700,${520 + i * 230} 830,${690 + i * 60} 900,${620 + i * 70}`, {
              a: 0,
              b: 0,
              col: ['#e2a52c', '#c9362c'][i],
            });
          }
          g2.line(6, '110,300! 640,280! 660,1080!', { a: 0, b: 0, col: '#ff8a3c' });
        });
        PT.glow(x, 960 + (380 - px) * z, 700, 520, 'rgba(255,120,40,.45)');
        card.episode(x, t - 0.05, 'A BEDROOM IN TORONTO', '2012', { d: 2.6, y: 130 });
        return;
      }
      const o = clamp((b + 0.1 - 0.15) / 0.55),
        op = ease.io(o),
        gl = smooth(0.5, 1.1, b),
        z = lerp(1.0, 1.1, ease.io(b / 1.6));
      x.fillStyle = '#2c1d4c';
      x.fillRect(0, 0, W, H);
      cel(x, { rim: [{ col: '#ff9a4a', dx: 8, dy: 4 }], tint: [`rgba(60,25,100,${0.34 * (1 - gl * 0.7)})`] }, (g2, c) => {
        cam(c, { z });
        at(g2, W / 2, H / 2, 2.62, () => {
          c.translate(-558, -408);
          Rb.draw(g2, {
            t: tt,
            wires: 1,
            shutter: op,
            glow: gl * 1.4,
            pupil: 0,
            flat: 1,
            dials: [1, 1, 1],
            reflect: (X, Y) => {
              const a = smooth(0.55, 0.95, b);
              if (a) {
                c.save();
                c.globalAlpha = a;
                at(g2, X, Y + 128, 0.4, () => pr.cat(g2, { t: tt, blink: b > 1.12 && b < 1.24 ? 0 : 1 }));
                c.globalAlpha = a * 0.28;
                g2.oval('#ffb03a', X, Y, 148, 155);
                c.restore();
              }
            },
          });
        });
      });
      if (gl) {
        PT.glow(x, W / 2, H / 2, 900, `rgba(255,190,80,${0.5 * gl})`);
        fx.sparkles(x, t, { n: 16, size: 60, cols: ['#fff', '#ffe9b0'] });
      }
    },
  );
  add(
    'jensen',
    {
      look: { bloom: 0.5, vig: 0.5 },
      cues: [
        { s: 'rain_loop', at: 0, v: 0.35, dur: 2.8 },
        { s: 'leather', at: 0.05, v: 0.7 },
        { s: 'glint', at: 0.3, v: 0.7 },
        { s: 'slam', at: 0.62, v: 0.7 },
        { s: 'fan_loop', at: 0.2, v: 0.3, dur: 2.5 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        op = ease.back((tt - 0.06) / 0.22),
        z = lerp(1.0, 1.07, ease.io(t / k.d));
      x.save();
      cam(x, { z: lerp(1, 1.04, t / k.d) });
      x.drawImage(still('alley', 2000, 1130, sets.alley), -40, -25);
      x.restore();
      fx.rain(x, t, { n: 90, col: '#9dffb0', a: 0.35 });
      if (op > 0.3) PT.glow(x, 1200, 700, 900, `rgba(90,255,90,${0.4 * clamp(op)})`);
      cel(x, { rim: [{ col: '#9bff7a', dx: -5, dy: 5 }] }, (g2, c) => {
        cam(c, { z, y: H / 2 + 10 });
        c.translate(1180, 80);
        c.scale(1.16, 1.16);
        c.translate(-822, 0);
        J.draw(g2, { t: tt, openJ: clamp(op, 0, 1.05), lit: 1, wind: 0.3, ...k.lip('L16'), tilt: Math.sin(tt * 2) * 0.015 });
      });
      fx.glint(x, 1120, 262, (t - 0.3) / 0.5, 300);
      fx.rain(x, t, { n: 60, col: '#d8ffe0', a: 0.5, len: 130, w: 3, seed: 7 });
      card.name(x, t - 0.55, 'JENSEN', 'sells to all sides', { y: 800, size: 230 });
      if (t > 1.0) card.tag(x, t - 1.0, 'actual quote', { px: 96, y: 540 });
    },
  );
};
module.exports.technique = technique;
module.exports.PIC = PIC;
