// Episode 3, part one: control, the wallet, the scaling law, Dario turns.
const { Ink, lerp, clamp, smooth, hash, ease } = require('../ink');
const { W, H, still, cel, cam, grad, rgrad, text, width, shake } = require('../stage');
const { fx, T2 } = require('../fx');
const { sets } = require('../sets');
const PT = require('../paint');
const card = require('../cards');
const pr = require('../cast/props');
const { h } = require('../hands');
const E = require('../cast/elon'),
  S = require('../cast/sam'),
  D = require('../cast/dario'),
  Rb = require('../cast/robot'),
  L = require('../cast/leave');
const { technique } = require('./s4');
const { slam } = require('./s5');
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
const flash = (x, a, col = '255,255,255') => {
  if (a > 0) {
    x.fillStyle = `rgba(${col},${a})`;
    x.fillRect(0, 0, W, H);
  }
};
// speech bubble, tail to the lower left/right
function bubble(x, s, px, py, size, { k = 1, tail = [0, 90], font = 'Trebuchet MS', col = '#17110c', bg = '#fff' } = {}) {
  if (k <= 0) return;
  const g = new Ink(x);
  x.save();
  x.translate(px, py);
  x.scale(k, k);
  const w = width(x, s, size, { font }) / 2 + size * 0.7,
    hh = size * 0.95;
  g.shape(
    bg,
    `${-w},0 ${-w * 0.8},${-hh * 0.8} 0,${-hh} ${w * 0.8},${-hh * 0.8} ${w},0 ${w * 0.8},${hh * 0.8} 0,${hh} ${-w * 0.8},${hh * 0.8}`,
    7,
  );
  g.fill(bg, [
    [tail[0] * 0.5 - 20, hh * 0.7, 1],
    [tail[0], tail[1] + hh * 0.3, 1],
    [tail[0] * 0.5 + 26, hh * 0.7, 1],
  ]);
  g.line(
    7,
    [
      [tail[0] * 0.5 - 22, hh * 0.9, 0],
      [tail[0], tail[1] + hh * 0.3, 1],
      [tail[0] * 0.5 + 28, hh * 0.88, 0],
    ],
    { a: 0.04, b: 0.04 },
  );
  text(x, s, 0, size * 0.35, size, { font, align: 'center', col });
  x.restore();
}
module.exports = add => {
  add(
    'demand',
    {
      look: { bloom: 0.45, vig: 0.5 },
      cues: k => [
        { s: 'thunder', at: 0, v: 0.8 },
        { s: 'rain_loop', at: 0, v: 0.5, dur: 1.95 },
        { s: 'whoosh_big', at: k.w('L23', 0) - 0.1, v: 0.7 },
        { s: 'thunder', at: k.w('L23', 2), v: 0.6 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        u = ease.back((t - 0.28) / 0.26),
        c2 = k.word('L23', 2),
        z = lerp(1, 1.08, ease.io(t / k.d)),
        q = c2 > 0 ? shake(t, 9 * Math.exp(-c2 * 7)) : [0, 0];
      x.save();
      cam(x, { z: lerp(1.02, 1.08, t / k.d), sx: q[0], sy: q[1] });
      x.drawImage(still('storm', 2100, 1180, sets.storm), -90, -50);
      x.restore();
      const arm = c => {
          const s = lerp(0.34, 1.16, clamp(u, 0, 1.08));
          c.translate(lerp(820, 470, clamp(u)), lerp(820, 600, clamp(u)) + Math.sin(tt * 4) * 4);
          c.scale(s, s);
          c.translate(-520, -560);
        },
        bolt = t < 0.16 || (c2 > -0.04 && c2 < 0.3);
      if (bolt) {
        fx.bolt(x, 1500, -30, 1700, 760, { seed: t < 0.2 ? 3 : 8 + Math.floor(c2 * 12), w: 18 });
        fx.bolt(x, 260, -30, 90, 620, { seed: 14, w: 11 });
      }
      fx.rain(x, t, { n: 120, a: 0.4 });
      cel(
        x,
        {
          rim: [
            { col: '#9cc4ff', dx: -6, dy: 5 },
            { col: bolt ? '#fff' : '#6a8fd8', dx: 6, dy: 4, a: 0.8 },
          ],
          tint: [bolt ? 'rgba(170,205,255,.16)' : 'rgba(20,34,90,.30)'],
        },
        (g2, c) => {
          cam(c, { z, y: H / 2, sx: q[0], sy: q[1] });
          c.translate(400, 60);
          c.scale(1.1, 1.1);
          E.draw(g2, { t: tt, wind: 1.5, arms: 0, ...k.lip('L23'), browIn: 1, brow: -0.2, tilt: 0.015 });
          if (t > 0.24) {
            c.setTransform(1, 0, 0, 1, 0, 0);
            cam(c, { z, y: H / 2, sx: q[0], sy: q[1] });
            arm(c);
            g2.shape('#2a252b', '500,500! 540,452 640,420 760,440 900,520 1060,640! 1100,900! 900,900 760,820 680,700! 650,640 620,580', 7);
            for (const q2 of [
              '560,470! 700,520 860,640 1000,820! 940,860! 820,700 660,580',
              '640,430! 780,480 940,580 1060,700! 1060,640! 900,520 760,440',
            ])
              g2.fill('#110e10', q2);
            g2.shape('#110e10', '500,500! 540,470 600,500 640,570 650,640! 600,600 540,560', 6);
          }
        },
      );
      // arm coming at the viewer
      if (t > 0.24)
        cel(
          x,
          {
            rim: [
              { col: '#dce9ff', dx: -5, dy: 6 },
              { col: '#8fb4f0', dx: 5, dy: 4, a: 0.7 },
            ],
            tint: [bolt ? 'rgba(190,215,255,.12)' : 'rgba(20,34,90,.16)'],
          },
          (g2, c) => {
            cam(c, { z, y: H / 2, sx: q[0], sy: q[1] });
            arm(c);
            h.reach(g2, 'E');
          },
        );
      fx.rain(x, t, { n: 60, a: 0.6, len: 170, w: 3.4, seed: 6 });
      if (bolt) flash(x, t < 0.08 ? 0.75 : c2 > 0 && c2 < 0.08 ? 0.6 : 0.12, '215,230,255');
      card.episode(x, t - 0.1, 'EPISODE 3', 'THE BETRAYALS', { d: 1.7, y: 140 });
    },
  );
  add('no', { look: { bloom: 0.2, vig: 0.4 }, cues: [{ s: 'rain_loop', at: 0, v: 0.35, dur: 1.3 }] }, (x, g, k) => {
    const { t } = k,
      tt = T2(t);
    x.save();
    cam(x, { z: 1.5, x: 1000, y: 360 });
    x.filter = 'blur(4px)';
    x.drawImage(still('storm', 2100, 1180, sets.storm), -90, -50);
    x.filter = 'none';
    x.restore();
    x.fillStyle = 'rgba(120,140,170,.35)';
    x.fillRect(0, 0, W, H);
    fx.rain(x, t, { n: 90, a: 0.4 });
    cel(
      x,
      {
        rim: [
          { col: '#dce9ff', dx: 5, dy: 0 },
          { col: '#dce9ff', dx: -5, dy: 0 },
        ],
        tint: ['rgba(70,96,140,.26)'],
      },
      (g2, c) => {
        cam(c, { z: lerp(1, 1.03, t / k.d) });
        c.translate(960, 520);
        c.scale(1.29, 1.29);
        c.translate(-850, -505);
        S.draw(g2, { front: 1, t: tt, wet: 1, ...k.lip('L24'), open: t > 0.12 && t < 0.22 ? 0.1 : 1 });
      },
    );
    fx.rain(x, t, { n: 70, a: 0.55, len: 150, w: 3, seed: 6 });
  });
  add(
    'wallet',
    {
      look: { bloom: 0.5, vig: 0.5 },
      cues: k => [
        { s: 'rain_loop', at: 0, v: 0.5, dur: 2.5 },
        ...[0.12, 0.62, 1.12].map(a => ({ s: 'step_wet', at: a, v: 0.5 })),
        { s: 'coin', at: k.w('L25', 4), v: 0.6 },
        { s: 'stamp', at: 1.75, v: 1 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        z = lerp(1.06, 1.0, ease.io(t / k.d)),
        q = t > 1.75 ? shake(t, 9 * Math.exp(-(t - 1.75) * 9)) : [0, 0],
        C = c => {
          cam(c, { z, x: W / 2 + 10, sx: q[0], sy: q[1] });
        };
      x.save();
      C(x);
      x.drawImage(still('square', 2100, 1180, sets.square), -90, -50);
      x.restore();
      fx.rain(x, t, { n: 120, a: 0.4, ang: 0.22 });
      cel(x, { rim: [{ col: '#ffb45a', dx: 6, dy: 5 }], tint: ['rgba(20,30,80,.20)'] }, (g2, c) => {
        C(c);
        const w = lerp(1.2, 1.04, t / k.d);
        c.translate(1450 + t * 26, 860 - t * 12);
        c.scale(w, w);
        c.translate(-1270, -712);
        L.elon(g2, { t: tt, step: tt * 6.2 });
      });
      cel(x, { rim: [{ col: '#ffb45a', dx: -6, dy: 4 }], tint: ['rgba(24,34,84,.22)'] }, (g2, c) => {
        C(c);
        c.translate(30, 0);
        c.scale(1.18, 1.18);
        const o = Math.sin(tt * 2) * 2;
        c.translate(0, o);
        L.sam(g2, { t: tt, reach: smooth(0, 0.5, t) * 0.5 + Math.sin(tt * 12) * 0.1 });
      });
      fx.splash(x, t, { n: 46, y0: 800 });
      fx.rain(x, t, { n: 80, a: 0.6, len: 160, w: 3.2, seed: 6, ang: 0.22 });
      card.stamp(x, t - 1.75, 'BETRAYAL #1', 'elon leaves openai, 2018', { px: 1400, y: 800, rot: -0.07, s: 1.08 });
    },
  );
  add(
    'scaling',
    {
      look: k => (k.word('L27', 6) > -0.05 ? { bloom: 0.22, vig: 0.15 } : { bloom: 0.3, vig: 0.4 }),
      cues: k => [
        { s: 'pen', at: 0.2, v: 0.4 },
        { s: 'glint', at: k.w('L27', 3), v: 0.7 },
        { s: 'slam', at: k.w('L27', 5) - 0.02, v: 0.7 },
        ...[6, 8, 10, 12].map((n, i) => ({ s: i === 3 ? 'boom' : 'pop', at: k.w('L27', n), v: 0.5 + i * 0.16, rate: 1.2 - i * 0.15 })),
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        w = n => k.word('L27', n),
        mk = w(6);
      if (mk < -0.05) {
        const z = lerp(1, 1.05, t / 1.9),
          C = c => cam(c, { z }),
          law = w(3);
        x.save();
        C(x);
        x.drawImage(still('chalk', W + 60, H + 40, sets.chalk), -30, -20);
        const wh = '#f3f1e2';
        g.line(8, '250,170! 250,760! 1130,760!', { a: 0, b: 0, col: wh });
        g.line(8, '236,196 250,166 264,196', { a: 0, b: 0, col: wh });
        g.line(8, '1104,746 1134,760 1104,774', { a: 0, b: 0, col: wh });
        PT.chalk(x, 'MISTAKES', 214, 610, 58, { col: wh, rot: -Math.PI / 2 });
        PT.chalk(x, 'SIZE', 560, 836, 58, { col: wh });
        const u = clamp((t - 0.18) / 0.75);
        [
          [330, 262],
          [470, 334],
          [600, 396],
          [740, 470],
          [880, 540],
          [1010, 604],
        ].forEach(([a, b], i) => {
          if (u > i / 6) {
            g.line(9, `${a - 16},${b - 16} ${a + 16},${b + 16}`, { a: 0.1, b: 0.1, col: wh });
            g.line(9, `${a + 16},${b - 16} ${a - 16},${b + 16}`, { a: 0.1, b: 0.1, col: wh });
          }
        });
        const v = clamp((t - 0.45) / 0.5);
        if (v)
          g.line(
            13,
            [
              [290, 240, 0],
              [lerp(290, 1090, v), lerp(240, 646, v), 0],
            ],
            { a: 0.02, b: 0.02, col: '#ffe14d' },
          );
        if (v === 1) {
          PT.chalk(x, 'every single time', 560, 316, 54, { col: '#ffe14d', rot: 0.02 });
        }
        x.restore();
        cel(x, { rim: [{ col: '#fff4d8', dx: 5, dy: 6 }] }, (g2, c) => {
          C(c);
          c.translate(1540, 560);
          c.scale(1.04, 1.04);
          c.translate(-760, -330);
          D.draw(g2, {
            t: tt,
            lab: 1,
            eyes: 'open',
            open: 1.15,
            lx: -0.9,
            brow: 0.9,
            browIn: -0.4,
            lv: law > 0 ? 2 : 0,
            mood: 'smile',
            smile: 1,
            tilt: law > 0 ? -0.03 : 0.02,
            wind: 0.15,
          });
        });
        fx.glint(x, 1452, 470, (law - 0.02) / 0.5, 240);
        technique(x, w(5) + 0.05, 'SCALING LAW', 0, { y: 620, size: 230 });
        return;
      }
      // four sizes on a chart
      const X = [230, 545, 985, 1560],
        SZ = [0.17, 0.29, 0.47, 0.86],
        q = w(12) > 0 ? shake(t, 13 * Math.exp(-w(12) * 6)) : [0, 0],
        z = lerp(1.05, 1, ease.io(mk / 1.8));
      x.save();
      cam(x, { z, sx: q[0], sy: q[1] });
      x.drawImage(still('grid', 2050, 1160, sets.grid), -65, -40);
      fx.rays(x, 1560, 560, t, { n: 14, cols: [`rgba(255,255,255,${w(12) > 0 ? 0.4 : 0})`, 'rgba(255,255,255,0)'], sp: 0.2 });
      x.fillStyle = '#b8502a';
      x.fillRect(-60, 800, W + 120, 400);
      x.fillStyle = '#7a2c14';
      x.fillRect(-60, 800, W + 120, 9);
      x.restore();
      const on = [w(6), w(8), w(10), w(12)];
      cel(x, { outline: ['#fff', 8], rim: [{ col: '#fff', dx: 4, dy: 6 }] }, (g2, c) => {
        cam(c, { z, sx: q[0], sy: q[1] });
        X.forEach((px, i) => {
          if (on[i] < 0) return;
          const s = ease.back(on[i] / 0.24);
          at(g2, px, 814, s, () =>
            robot(g2, 0, 0, SZ[i], {
              t: tt + i,
              look: [i === 0 ? Math.sin(tt * 9) : -0.2, i === 3 ? 0.5 : 0],
              eye: 'lens',
              lid: i === 0 ? 0.25 : 0,
              dials: [i * 0.33, i * 0.33, i * 0.33],
              armL: i === 3 ? [36, 60] : [14, 0],
              armR: i === 2 ? [20, 100] : [14, 0],
              bob: 0.5,
              glow: i === 3 ? 0.8 : 0,
            }),
          );
        });
      });
      x.save();
      cam(x, { z, sx: q[0], sy: q[1] });
      X.forEach((px, i) => {
        if (on[i] < 0) return;
        text(x, ['S', 'M', 'L', 'XL'][i], px, 890, [74, 80, 88, 96][i], { align: 'center', sx: 0.8, stroke: '#3a120a', sw: 12 });
        if (i !== 2 || on[3] < 0.1)
          bubble(
            x,
            ['1 + 1 = 3', '1 + 1 = 2', 'E = mc²', 'we need to talk'][i],
            [232, 540, 965, 1190][i],
            [512, 372, 150, 96][i],
            [46, 52, 62, 66][i],
            {
              k: ease.back((on[i] - (i === 3 ? 0.02 : 0.1)) / 0.22),
              tail: i === 3 ? [170, 70] : [10, 60],
              bg: i === 3 ? '#1d0d12' : '#fff',
              col: i === 3 ? '#ffd23f' : '#17110c',
            },
          );
      });
      x.restore();
    },
  );
  add(
    'worry',
    {
      look: { bloom: 0.5, vig: 0.55 },
      cues: k => [
        { s: 'string_tense', at: 0, v: 0.7 },
        { s: 'eye_glow', at: 0.15, v: 0.6 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        z = lerp(1.0, 1.08, ease.io(t / k.d)),
        p = 0.75 + 0.25 * Math.sin(tt * 6);
      x.save();
      cam(x, { z: 1.12 + (0.03 * t) / k.d, x: 900 });
      x.drawImage(still('lab', 2000, 1130, sets.lab), -40, -25);
      x.restore();
      PT.glow(x, 120, 60, 1300, `rgba(255,60,30,${0.62 * p})`);
      PT.beam(x, -60, -60, 60, 1100, 1000, 460, 'rgba(255,80,40,1)', 0.3 * p);
      cel(
        x,
        {
          rim: [
            { col: '#ff6a3c', dx: 9, dy: 6 },
            { col: '#5a7ac0', dx: -6, dy: 5, a: 0.6 },
          ],
          tint: [c => grad(c, 0, 0, W, 0, ['rgba(255,60,20,.20)', 'rgba(20,20,60,.32)'])],
        },
        (g2, c) => {
          cam(c, { z, y: H / 2 });
          c.translate(1090, 610);
          c.scale(1.5, 1.5);
          c.translate(-760, -330);
          D.draw(g2, {
            t: tt,
            lab: 1,
            eyes: 'open',
            open: 1.1,
            lx: -0.8 + Math.sin(tt * 20) * 0.04,
            ly: -0.7,
            brow: 0.9,
            browIn: -1.1,
            ...k.lip('L28'),
            tilt: 0.06,
            pitch: -0.3,
            wind: 0.1,
          });
          const d = (t * 0.7) % 1;
          g2.c.globalAlpha = 1 - d * 0.4;
          g2.shape('#bfe2f6', `${826},${196 + d * 60}! ${840},${222 + d * 60} ${826},${240 + d * 60} ${812},${222 + d * 60}`, 3.4);
          g2.c.globalAlpha = 1;
        },
      );
    },
  );
  add(
    'own',
    {
      look: k => (k.word('L29', 3) > 0 ? { bloom: 0.55, vig: 0.4 } : { bloom: 0.35, vig: 0.65 }),
      cues: k => [
        { s: 'glint', at: 0.42, v: 1 },
        { s: 'flash', at: k.w('L29', 3) - 0.02, v: 0.5 },
        { s: 'fire_loop', at: k.w('L29', 3), v: 0.7, dur: 1.4 },
        { s: 'flag', at: k.w('L29', 3), v: 0.8 },
        { s: 'stamp', at: k.w('L29', 3) + 0.26, v: 1 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        o = k.word('L29', 3),
        m = k.lip('L29');
      if (o < 0) {
        const z = lerp(1.02, 1.12, ease.in(t / 1.27)),
          gl = t > 0.42;
        x.save();
        cam(x, { z: 1.2, x: 900 });
        x.drawImage(still('lab', 2000, 1130, sets.lab), -40, -25);
        x.restore();
        x.fillStyle = 'rgba(8,4,16,.55)';
        x.fillRect(0, 0, W, H);
        cel(
          x,
          {
            rim: [{ col: '#ff6a3c', dx: 9, dy: 6 }],
            tint: [c => grad(c, 0, 300, 0, H, [`rgba(10,4,20,${gl ? 0.3 : 0.2})`, 'rgba(10,4,20,.7)'])],
          },
          (g2, c) => {
            cam(c, { z, y: H / 2 });
            c.translate(1010, 620);
            c.scale(1.9, 1.9);
            c.translate(-745, -330);
            D.draw(g2, {
              t: tt,
              lab: 1,
              eyes: gl ? 'glare' : 'open',
              glow: 1.2,
              open: 0.8,
              ly: 0.4,
              brow: -0.4,
              browIn: 0.7,
              ...m,
              mood: gl ? 'smile' : 'plain',
              smile: gl ? 1 : 0,
              tilt: 0.03,
              pitch: 0.25,
              wind: 0.1,
            });
          },
        );
        fx.glint(x, 975, 440, (t - 0.42) / 0.55, 520);
        return;
      }
      const z = lerp(1.1, 1.0, ease.expo(o / 0.5)) + 0.03 * o,
        q = o < 0.5 ? shake(t, 12 * Math.exp(-o * 8)) : [0, 0],
        bg = still('hall', 2300, 1300, (c, q2, w, h2) => sets.hall(c, q2, w, h2, 1150, 470));
      x.save();
      cam(x, { z: z * 1.03, sx: q[0], sy: q[1] });
      x.drawImage(bg, -190, -120);
      x.globalCompositeOperation = 'screen';
      fx.rays(x, 960, 350, t, { n: 14, cols: ['rgba(255,170,70,.34)', 'rgba(255,170,70,0)'], sp: 0.3 });
      x.restore();
      fx.focus(x, t, { cx: 940, cy: 420, r0: 620, n: 90, col: 'rgba(255,190,90,.45)', w: 16 });
      cel(
        x,
        {
          rim: [
            { col: '#ffb654', dx: 8, dy: 5 },
            { col: '#ff8f35', dx: -8, dy: 4 },
          ],
          tint: [c => grad(c, 0, 420, 0, 1080, ['rgba(40,6,4,0)', 'rgba(24,4,4,.6)'])],
        },
        (g2, c) => {
          cam(c, { z, y: H / 2 + 10, sx: q[0], sy: q[1] });
          c.translate(66, 70);
          c.scale(1.2, 1.2);
          D.draw(g2, {
            t: tt * 1.3,
            eyes: 'glare',
            glow: 1.2,
            ...m,
            lv: Math.max(m.lv, o < 0.3 ? 2 : 0),
            mood: 'smile',
            smile: 1,
            brow: -0.5,
            browIn: 1,
            tilt: -0.05,
            wind: 2.2,
            light: null,
          });
        },
      );
      fx.papers(x, t + 1, { n: 12, seed: 21, s: 1.4, wind: -900, fall: 120, col: '#e0a468', back: '#7d4728' });
      x.save();
      x.beginPath();
      x.rect(0, 0, W, H);
      x.ellipse(960, 400, 320, 390, 0, 0, 7, true);
      x.clip('evenodd');
      fx.embers(x, t, { n: 90, s: 1.7, up: 300 });
      x.restore();
      flash(x, o < 0.1 ? 0.8 * (1 - o / 0.1) : 0, '255,220,170');
      card.stamp(x, o - 0.26, 'BETRAYAL #2', 'dario leaves openai, 2020', { px: 1480, y: 800, rot: -0.08, s: 1.08 });
    },
  );
};
Object.assign(module.exports, { bubble, robot, at, flash });
