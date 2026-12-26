// The ending: seventy years, the machine speaks, four stares, the king of the pile, the arrow, the card.
const { Ink, lerp, clamp, smooth, hash, ease } = require('../ink');
const { W, H, still, cel, cam, grad, rgrad, text, width, shake } = require('../stage');
const { fx, T2 } = require('../fx');
const { sets } = require('../sets');
require('../sets2');
const PT = require('../paint');
const card = require('../cards');
const G = require('../cast/god'),
  Kg = require('../cast/king'),
  St = require('../cast/stare');
const { slam } = require('./s5');
const { at, flash, robot } = require('./s6');
const { crowd } = require('./s7');
const { crow } = require('./s3');
const poly = (x, p) => {
  x.beginPath();
  p.forEach(([a, b], i) => (i ? x.lineTo(a, b) : x.moveTo(a, b)));
  x.closePath();
};
// the giant above the clouds; o: open 0..1, night 0..1, cy camera height, z zoom, head state
function heaven(x, g, t, o) {
  const tt = T2(t),
    far = still('cloudF', 2050, 700, (c, q, w, h) => sets.clouds(c, q, w, h, 0)),
    near = still('cloudN', 2050, 600, (c, q, w, h) => sets.clouds(c, q, w, h, 1)),
    sky = still('heavens', 2050, 1160, sets.heavens),
    n = o.night || 0,
    y = o.y || 0,
    q = o.shake || [0, 0],
    z = o.z || 1,
    ex = 960,
    ey = 470;
  const C = (c, p) => cam(c, { z: 1 + (z - 1) * p, x: ex, y: lerp(H / 2, ey, clamp((z - 1) * 1.4)), sx: q[0] * p, sy: q[1] * p - y * p });
  x.save();
  C(x, 0.12 + 0.43 * clamp((z - 1) * 2));
  x.drawImage(sky, -65, -40);
  if (o.rays) {
    x.globalAlpha = o.rays;
    fx.rays(x, ex, ey, t, { n: 20, cols: ['rgba(255,236,170,.5)', 'rgba(255,236,170,0)'], sp: 0.12, R: 1900 });
    x.globalAlpha = 1;
  }
  x.restore();
  x.save();
  C(x, 0.75);
  x.drawImage(far, -65 + Math.sin(t * 0.3) * 20 - (o.part || 0) * 40, 400);
  x.restore();
  const N = n > 0 ? [`rgba(24,48,128,${0.4 * n})`] : [];
  cel(
    x,
    {
      rim:
        o.open > 0.5 || o.happy
          ? [
              { col: '#fff0b8', dx: 0, dy: 10 },
              { col: '#ffb06a', dx: -8, dy: 3, a: 0.8 },
            ]
          : [
              { col: '#d8e8ff', dx: 4, dy: 9 },
              { col: '#8fb6ff', dx: -7, dy: 2, a: 0.9 },
            ],
      tint: [...N, c => grad(c, 0, 640, 0, 980, ['rgba(120,50,120,0)', n > 0.5 ? 'rgba(18,24,80,.75)' : 'rgba(200,90,130,.55)'])],
    },
    (g2, c) => {
      C(c, 1);
      c.translate(ex, ey + 14 * Math.sin(tt * 1.6));
      if (o.sq) c.scale(1 + o.sq, 1 - o.sq);
      c.scale(0.94, 0.94);
      c.translate(-836, -374);
      G.draw(g2, { t: tt, ...o });
    },
  );
  if (o.open < 0.04 && !o.happy) {
    x.save();
    C(x, 1);
    x.globalCompositeOperation = 'screen';
    x.translate(ex, ey + 20 + 14 * Math.sin(tt * 1.6));
    x.scale(1, 0.1 + 0.12 * (o.leak || 0));
    PT.glow(x, 0, 0, 380, `rgba(255,150,50,${0.4 + 0.6 * (o.leak || 0)})`);
    x.restore();
  }
  if (o.extra) o.extra(C);
  x.save();
  C(x, 1.25);
  x.drawImage(near, -65 - Math.sin(t * 0.4) * 26, 640);
  x.restore();
  if (n > 0) {
    x.save();
    x.globalCompositeOperation = 'multiply';
    x.fillStyle = grad(x, 0, 0, 0, H, [`rgba(58,88,190,${0.74 * n})`, `rgba(76,112,206,${0.7 * n})`]);
    x.fillRect(0, 0, W, H);
    x.restore();
  }
  if (n > 0.3 && o.open < 0.5) {
    x.save();
    C(x, 1);
    x.globalCompositeOperation = 'screen';
    const l = o.leak || 0;
    x.translate(ex, ey + 14 * Math.sin(tt * 1.6) + 12);
    x.fillStyle = `rgba(255,170,70,${0.5 + 0.5 * l})`;
    x.beginPath();
    x.ellipse(0, 0, 150, 4 + 5 * l, 0, 0, 7);
    x.fill();
    x.scale(1, 0.16);
    PT.glow(x, 0, 0, 330, `rgba(255,140,40,${0.5 + 0.5 * l})`);
    x.restore();
  }
}
module.exports = (add, V, ART) => {
  // the whole history once more, in three breaths
  const CUTS = [
      ['beards', 1.35, '1956'],
      ['neuron', 2.6, '1958'],
      ['nudge', 2.3, '1986'],
      ['bedroom', 2.4, '2012'],
      ['attention', 2.5, '2017'],
    ],
    P4 = [
      ['wallet', 2.3, 2.23, 'elon leaves openai, 2018'],
      ['own', 2.15, 2.44, 'dario leaves openai, 2020'],
      ['fired', 2.3, 2.62, '“not consistently candid”'],
      ['letter', 5.1, 2.77, 'of his own letter, 2023'],
    ];
  add(
    'seventy',
    {
      look: { bloom: 0.45, vig: 0.4 },
      cues: [
        ...CUTS.map((q, i) => ({ s: 'shutter', at: i * 0.236, v: 0.5 })),
        { s: 'whoosh_short', at: 1.12, v: 0.6 },
        { s: 'wind_loop', at: 1.2, v: 0.6, dur: 1 },
        { s: 'whoosh_short', at: 1.38, v: 0.6 },
        ...P4.map(q => ({ s: 'stamp', at: q[2], v: 0.85 })),
      ],
    },
    (x, g, k) => {
      const { t, c } = k;
      if (t < 1.17) {
        const i = Math.min(4, Math.floor(t / 0.236)),
          u = t - i * 0.236,
          [id, t0, yr] = CUTS[i],
          z = 1.02 + 0.16 * Math.exp(-u * 13);
        x.save();
        cam(x, { z });
        ART.replay(x, id, t0 + u, c);
        x.restore();
        x.fillStyle = grad(x, 0, 520, 0, H, ['rgba(8,4,10,0)', 'rgba(8,4,10,.72)']);
        x.fillRect(0, 500, W, 580);
        const j = Math.exp(-u * 22) * 30;
        text(x, yr, 84, 868 - j, 330, { sx: 0.74, stroke: '#0d0909', sw: 20 });
        text(x, yr, 84, 868 - j, 330, { sx: 0.74, col: '#ffe14d' });
        flash(x, 0.7 * (1 - u / 0.07));
        return;
      }
      if (t < 2.18) {
        const a = ease.expo((t - 1.17) / 0.07),
          b = ease.expo((t - 1.41) / 0.07),
          zz = 1.04 + 0.05 * (t - 1.17),
          tilt = 150;
        x.save();
        cam(x, { z: zz + 0.2 * (1 - a) });
        ART.replay(x, 'winter', 0.3 + (t - 1.17) * 0.4, c);
        x.restore();
        const lab = (s, y, px, al, u) => {
          if (u <= 0) return;
          const v = lerp(1.7, 1, ease.in(u / 0.1));
          x.save();
          x.translate(px, 770);
          x.scale(v, v);
          x.globalAlpha = clamp(u / 0.05);
          text(x, s, 0, 0, 120, { sx: 0.8, align: al, stroke: '#0d1a30', sw: 16 });
          text(x, y, 0, 96, 84, { sx: 0.8, align: al, stroke: '#0d1a30', sw: 14, col: '#a9d4ff' });
          x.restore();
        };
        if (b > 0) {
          const X = lerp(W + 200, W / 2, b);
          x.save();
          poly(x, [
            [X + tilt / 2, 0],
            [W + 10, 0],
            [W + 10, H],
            [X - tilt / 2, H],
          ]);
          x.clip();
          x.translate(X - W / 2 + 330, 0);
          ART.replay(x, 'silence', 1.5 + (t - 1.41), c);
          x.restore();
          g.line(26, `${X + tilt / 2},-10 ${X - tilt / 2},${H + 10}`, { a: 0, b: 0, col: '#0a0d18' });
          g.line(9, `${X + tilt / 2},-10 ${X - tilt / 2},${H + 10}`, { a: 0, b: 0, col: '#fff' });
        }
        fx.snow(x, t, { n: 90, wind: -900, fall: 500, s: 2 });
        lab('WINTER #1', '1974', 90, 'left', t - 1.21);
        lab('WINTER #2', '1987', W - 90, 'right', t - 1.45);
        flash(x, 0.8 * (1 - (t - 1.17) / 0.08));
        flash(x, b > 0 ? 0.5 * (1 - (t - 1.41) / 0.08) : 0);
        return;
      }
      x.fillStyle = '#0a0608';
      x.fillRect(0, 0, W, H);
      const last = P4.filter(q => t >= q[2] - 0.04).pop(),
        q = last ? shake(t, 20 * Math.exp(-(t - last[2] + 0.04) * 12)) : [0, 0],
        z = 1 + 0.035 * (t - 2.18);
      x.save();
      cam(x, { z, sx: q[0], sy: q[1] });
      const PP = [
          [
            [-30, -30],
            [1000, -30],
            [952, 530],
            [-30, 556],
          ],
          [
            [1022, -30],
            [W + 30, -30],
            [W + 30, 502],
            [974, 529],
          ],
          [
            [-30, 578],
            [950, 552],
            [906, H + 30],
            [-30, H + 30],
          ],
          [
            [972, 551],
            [W + 30, 524],
            [W + 30, H + 30],
            [928, H + 30],
          ],
        ],
        OF = [
          [-30, -24, 0.54],
          [936, -24, 0.54],
          [-60, 536, 0.54],
          [920, 520, 0.54],
        ],
        SP = [
          [690, 420],
          [1640, 400],
          [664, 800],
          [1636, 780],
        ];
      P4.forEach(([id, t0, h], i) => {
        const u = t - h + 0.05;
        if (u < 0) return;
        const s = lerp(1.35, 1, ease.in(u / 0.08));
        x.save();
        x.globalAlpha = clamp(u / 0.05);
        const [cx, cy] = [i % 2 ? 1440 : 480, i > 1 ? 810 : 270];
        x.translate(cx, cy);
        x.scale(s, s);
        x.translate(-cx, -cy);
        poly(x, PP[i]);
        x.save();
        x.clip();
        x.translate(OF[i][0], OF[i][1]);
        x.scale(OF[i][2], OF[i][2]);
        card.hide = 1;
        ART.replay(x, id, t0, c);
        card.hide = 0;
        x.restore();
        poly(x, PP[i]);
        x.lineWidth = 9;
        x.strokeStyle = '#fff';
        x.stroke();
        if (u < 0.1) {
          x.fillStyle = `rgba(255,255,255,${0.8 * (1 - u / 0.1)})`;
          x.fill();
        }
        x.restore();
        card.stamp(x, u, `BETRAYAL #${i + 1}`, P4[i][3], { px: SP[i][0], y: SP[i][1], rot: -0.07, s: 0.7 });
      });
      x.restore();
    },
  );
  // it opens its eye
  add(
    'speaks',
    {
      look: k => (k.word('L42', 5) > 0 ? { bloom: 0.75, vig: 0.25 } : { bloom: 0.5, vig: 0.55 }),
      cues: k => [
        { s: 'wind_loop', at: 0, v: 0.6, dur: 1.35 },
        { s: 'gear_loop', at: 0.5, v: 0.4, dur: 0.85 },
        { s: 'iris_open', at: k.w('L42', 5) - 0.08, v: 1 },
        { s: 'blast', at: k.w('L42', 5), v: 0.7 },
        { s: 'energy_loop', at: k.w('L42', 5), v: 0.5, dur: 1.12 },
        { s: 'whoosh_short', at: 2.47, v: 0.7 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        w = n => k.word('L42', n),
        b = w(5) + 0.04,
        o = b < 0 ? 0 : ease.back(clamp(b / 0.22)),
        gold = clamp(b / 0.3),
        hold = Math.min(t, 2.6),
        zz = ease.expo((t - 2.47) / 0.12),
        up = 1 - ease.out(t / 1.25),
        z = lerp(1.02, 1.1, clamp(t / 2.4)) + 1.75 * zz,
        q = b > 0 ? shake(t, 22 * Math.exp(-b * 5) * (zz > 0 ? 0 : 1)) : shake(t, 2.5 * smooth(0.6, 1.3, t)),
        look = b < 0.35 ? [0, 0] : b < 0.62 ? [-0.8, 0.5] : b < 0.88 ? [0.8, 0.5] : [0, 0.1];
      heaven(x, g, hold, {
        open: clamp(o),
        night: 1 - gold,
        leak: clamp((t - 0.3) / 0.9) * (0.7 + 0.3 * Math.sin(t * 22)),
        y: -300 * up,
        z,
        shake: q,
        rays: gold,
        px: look[0],
        py: look[1],
        pupil: b < 0.1 ? 1.7 : lerp(1.5, zz > 0 ? 0.8 : 1, ease.out((b - 0.1) / 0.2)),
        dial: gold,
      });
      if (b > 0) {
        x.save();
        x.globalCompositeOperation = 'screen';
        PT.glow(x, 960, 470, 1150, `rgba(255,196,90,${0.16 + 0.7 * Math.exp(-b * 6)})`);
        x.restore();
        fx.embers(x, hold, { n: 46, up: 260, wind: 0, s: 1.5, col: ['#fff3c0', '#ffd46a', '#ff9a3c'] });
      }
      if (zz < 0.4) {
        x.save();
        x.translate(0, 210 * up + 420 * zz);
        crowd(new Ink(x), 992, 0.72, hold, {
          n: 17,
          seed: 4,
          col: b > 0 ? '#3a1438' : '#070d2a',
          rim: b > 0 ? '#ffc060' : '#4a68c8',
          phones: 0.62,
        });
        x.restore();
      }
      flash(x, b > 0 ? 0.95 * (1 - b / 0.16) : 0, '255,248,220');
    },
  );
  // ...and agrees
  add(
    'right',
    {
      look: { bloom: 0.6, vig: 0.12 },
      cues: k => [
        { s: 'magic', at: 0, v: 0.6 },
        { s: 'sparkle', at: 0.12, v: 0.6 },
        { s: 'pop', at: k.w('L43', 2) - 0.08, v: 1 },
        { s: 'party_horn', at: k.w('L43', 2) + 0.18, v: 0.5 },
        { s: 'confetti', at: k.w('L43', 2) + 0.04, v: 0.5 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        lv = k.lip('L43').lv || 0,
        w = n => k.word('L43', n),
        a = w(2) + 0.12,
        h = a < 0 ? 0 : ease.back(clamp(a / 0.26)),
        pop = ease.back(clamp(t / 0.22)),
        b = lv * 9;
      heaven(x, g, t, {
        open: 1,
        happy: 1,
        blush: 1,
        night: 0,
        z: lerp(1.16, 1.06, pop) + 0.012 * lv,
        rays: 0.8,
        bounce: b,
        sq: -0.012 * lv + 0.05 * Math.exp(-t * 9) * Math.cos(t * 40),
        extra: C => {
          x.save();
          x.globalCompositeOperation = 'soft-light';
          x.fillStyle = grad(x, 0, 0, 0, H, ['rgba(255,120,200,.5)', 'rgba(255,236,180,.45)']);
          x.fillRect(0, 0, W, H);
          x.restore();
          fx.bubbles(x, t, { n: 12, col: 'rgba(255,255,255,.28)' });
          if (h > 0)
            cel(x, { rim: { col: '#fff', dx: -5, dy: 6 }, outline: ['#fff', 5] }, (g2, c) => {
              C(c, 1);
              c.translate(960, 470);
              c.scale(0.94, 0.94);
              c.translate(-836, -374);
              c.translate(1310 - 14, 620 + (1 - h) * 620 + 24);
              c.rotate(0.1 * Math.sin(T2(t) * 11) * clamp(a * 3));
              c.scale(1.06, 1.06);
              c.translate(-1330, -600);
              G.flag(g2, { t: T2(t) });
            });
        },
      });
      fx.sparkles(x, t, { n: 20, size: 52, cols: ['#fff', '#fff6b8', '#ffd6ef'] });
      if (a > 0) fx.confetti(x, a, { n: 90 });
      flash(x, 0.9 * (1 - t / 0.1), '255,240,250');
    },
  );
  // nobody has anything to add
  add(
    'stare',
    {
      look: { bloom: 0.25, vig: 0.15, grain: 0.035 },
      cues: [
        { s: 'wind_loop', at: 0, v: 0.22, dur: 1.25 },
        { s: 'crow', at: 0.2, v: 0.8 },
        { s: 'crow', at: 0.68, v: 0.55 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        sky = still('bluesky', 2050, 1160, (c, q, w, h) => {
          PT.sky(c, w, h, ['#1f62c8', '#3f97e6', '#92d0f6', '#e6f6fb'], {
            y1: h * 0.9,
            a: 0.05,
            cols: ['#2a74d6', '#7cc4f2', '#1a56b8'],
            len: 600,
          });
          [
            [260, 900, 620, 420, 3],
            [980, 980, 760, 360, 8],
            [1700, 860, 700, 520, 5],
          ].forEach(([a, b, ww, hh, s]) =>
            PT.cumulus(c, a, b, ww, hh, { seed: s, cols: ['#7fa8dc', '#b9d6f2', '#eef7fd', '#ffffff'], lx: -0.5, ly: -0.8, n: 46 }),
          );
        });
      x.save();
      x.translate(-65 - t * 14, -40);
      x.drawImage(sky, 0, 0);
      x.restore();
      const cx = lerp(2120, -260, (t - 0.12) / 1.04);
      if (t > 0.12) {
        crow(x, cx, 150 + Math.sin(t * 7) * 12, -1, tt);
      }
      x.save();
      x.scale(1, 1);
      for (let i = 0; i < 6; i++) {
        const px = cx + 190 + i * 84;
        if (t > 0.12 && px < W + 60 && i < 6) {
          x.fillStyle = '#17141c';
          x.beginPath();
          x.arc(px, 156 + Math.sin(t * 7) * 6, 11, 0, 7);
          x.fill();
        }
      }
      x.restore();
      cel(
        x,
        { rim: { col: '#d8f0ff', dx: 0, dy: 6 }, tint: [c => grad(c, 0, 300, 0, H, ['rgba(20,50,120,0)', 'rgba(20,40,110,.34)'])] },
        (g2, c) => {
          c.translate(-8, 150);
          c.scale(1.156, 1.156);
          const bl = t > 0.74 && t < 0.87 ? 1 : 0;
          St.elon(g2, tt, bl);
          St.hinton(g2, tt, bl);
          St.dario(g2, tt, bl);
          St.sam(g2, tt, bl);
        },
      );
    },
  );
  // the one who sells the shovels
  const throne = (x, t, st = {}, u = 0) => {
    const R = [
        { col: '#ffe29a', dx: 0, dy: 7 },
        { col: '#ff8a4a', dx: 6, dy: 2, a: 0.8 },
      ],
      T = [c => grad(c, 0, 300, 0, H + 200, ['rgba(80,16,60,.08)', 'rgba(60,10,60,.55)'])],
      pl = c => {
        c.scale(1.148, 1.148);
        c.translate(0, 66);
      };
    cel(x, { rim: R, tint: T }, (g2, c) => {
      pl(c);
      Kg.pile(g2, t, u);
    });
    cel(x, { rim: R, tint: T }, (g2, c) => {
      pl(c);
      if (u) {
        c.translate(1040, 420);
        c.rotate(st.rot || 0);
        c.translate(-1040 + (st.dx || 0), -420 + (st.dy || 0));
      }
      Kg.body(g2, { t, ...st });
    });
  };
  add(
    'king',
    {
      look: { bloom: 0.6, vig: 0.35 },
      cues: k => [
        { s: 'wind_loop', at: 0, v: 0.25, dur: 2.5 },
        { s: 'whoosh', at: k.w('L44', 4) - 0.06, v: 0.7 },
        { s: 'cash', at: k.w('L44', 7), v: 1 },
        { s: 'coin', at: k.w('L44', 7) + 0.16, v: 0.6 },
        { s: 'clunk', at: 2.5, v: 1 },
        { s: 'puff', at: 2.66, v: 0.7 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        w = n => k.word('L44', n),
        lp = k.lip('L44'),
        o = ease.io((w(4) + 0.06) / 0.24),
        by = w(7),
        z = lerp(lerp(2.12, 2.24, t / 1.3), lerp(1.0, 1.04, clamp((t - 1.6) / 1.2)), o),
        slip = clamp((t - 2.5) / 0.36),
        q = slip > 0 ? shake(t, 3 + 9 * slip) : [0, 0],
        bg = still('sunset', 2050, 1160, sets.sunset);
      const C = (c, p) =>
        cam(c, { z: 1 + (z - 1) * p, x: lerp(1236, W / 2, o), y: lerp(330, H / 2, o), sx: q[0], sy: q[1], r: -0.05 * slip * slip });
      x.save();
      C(x, 0.6);
      x.drawImage(bg, -65, -40);
      x.restore();
      fx.bills(x, t, { n: 26, seed: 4, fall: 150, s: 0.8, wind: 60 });
      x.save();
      C(x, 1);
      throne(x, tt, {
        lv: lp.lv,
        wide: lp.wide,
        tilt: 0.03 * Math.sin(tt * 3),
        sip: Math.sin(tt * 2.2),
        open: slip > 0.3 ? 1 : 0.1,
        shock: slip > 0.5,
        brow: slip > 0.3 ? 1.2 : 0,
      });
      x.restore();
      if (by > 0) {
        fx.bills(x, by * 2.4, { n: 60, seed: 9, fall: 420, s: 1.5, wind: -40 });
        fx.glint(x, 1282, 232, by / 0.5, 330, '#fff6c0');
      }
      if (o > 0 && o < 1) fx.speed(x, t, { n: 50, rot: 0, cols: ['rgba(255,236,190,.6)'], a: Math.sin(o * Math.PI) });
    },
  );
  // a familiar arrow, then the small print
  add(
    'end',
    {
      look: k => (k.t < 0.9 ? { bloom: 0.3, vig: 0.6, grain: 0.07 } : { bloom: 0.3, vig: 0.3 }),
      cues: [
        { s: 'crash', at: 0, v: 0.8 },
        { s: 'whoosh_short', at: 0.06, v: 0.8 },
        { s: 'slam', at: 0.92, v: 0.9 },
        { s: 'pop', at: 1.5, v: 0.8 },
      ],
    },
    (x, g, k) => {
      const { t } = k;
      if (t < 0.9) {
        const bg = still('sunset', 2050, 1160, sets.sunset),
          z = lerp(1.12, 1.18, t / 0.9);
        x.save();
        cam(x, { z, x: 1040, y: 500, r: -0.05 });
        x.drawImage(bg, -65, -40);
        fx.bills(x, 1.3, { n: 40, seed: 9, fall: 420, s: 1.4 });
        throne(x, 0, { rot: 0.2, dx: -50, dy: 34, lv: 3, shock: 1, brow: 1.5, sip: 3 }, 0.46);
        fx.bills(x, 2.1, { n: 16, seed: 21, fall: 420, s: 2.4, clear: [1250, 330, 330] });
        x.restore();
        x.save();
        x.globalCompositeOperation = 'color';
        x.fillStyle = 'rgba(168,112,44,.92)';
        x.fillRect(0, 0, W, H);
        x.globalCompositeOperation = 'multiply';
        x.fillStyle = 'rgba(240,214,160,.8)';
        x.fillRect(0, 0, W, H);
        x.restore();
        const u = ease.expo((t - 0.04) / 0.2),
          px = lerp(-1300, 60, u);
        x.save();
        x.translate(px, 872);
        const A = [
          [0, 0],
          [150, -122],
          [150, -74],
          [1080, -74],
          [1080, 74],
          [150, 74],
          [150, 122],
        ];
        poly(
          x,
          A.map(([a, b]) => [a + 14, b + 14]),
        );
        x.fillStyle = 'rgba(0,0,0,.55)';
        x.fill();
        poly(x, A);
        x.fillStyle = grad(x, 0, 0, 1080, 0, ['#0d0805', '#2c1808', '#8a5418']);
        x.fill();
        x.lineWidth = 9;
        x.strokeStyle = '#fff';
        x.lineJoin = 'round';
        x.stroke();
        x.lineWidth = 4;
        x.strokeStyle = '#140c06';
        poly(x, [
          [-16, 0],
          [142, -142],
          [168, -92],
          [1098, -92],
          [1098, 92],
          [168, 92],
          [142, 142],
        ]);
        x.stroke();
        text(x, 'TO BE CONTINUED', 172, 36, 108, { sx: 0.84, italic: 1 });
        x.restore();
        flash(x, 0.9 * (1 - t / 0.1));
        return;
      }
      const u = t - 0.92;
      x.fillStyle = '#0b0608';
      x.fillRect(0, 0, W, H);
      x.save();
      const q = shake(t, 14 * Math.exp(-Math.max(0, u) * 10));
      x.translate(q[0], q[1]);
      x.save();
      x.globalAlpha = 0.16;
      x.drawImage(still('burst', W, H, sets.burst), 0, 0);
      x.restore();
      const c = (s, y, size, o) => text(x, s, W / 2, y, size, { align: 'center', ...o });
      const v = lerp(1.6, 1, ease.in(clamp(u / 0.1 + 0.2)));
      x.save();
      x.translate(W / 2, 400);
      x.scale(v, v);
      text(x, 'SATIRE', 0, 60, 380, { align: 'center', sx: 0.8, col: '#ffe14d', stroke: '#000', sw: 22 });
      x.restore();
      c('based on real events, unfortunately', 590, 72, { font: 'Trebuchet MS', a: clamp((u - 0.12) / 0.1) });
      c('no ceo was consulted', 690, 56, { font: 'Trebuchet MS', col: '#c8b8c0', a: clamp((u - 0.3) / 0.1) });
      c('written, drawn and animated in code by claude', 910, 46, { font: 'Trebuchet MS', col: '#ff8f6a', a: clamp((u - 0.5) / 0.1) });
      x.restore();
      const r = ease.back(clamp((t - 1.5) / 0.25));
      if (t > 1.5) {
        robot(g, 1716, lerp(1500, 1040, r), 0.35, { t: T2(t) });
      }
    },
  );
};
