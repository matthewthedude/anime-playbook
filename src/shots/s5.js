// Episode 2: the oath, the search monks, attention, the free scroll.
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
  O = require('../cast/oath'),
  M = require('../cast/monk');
const { technique } = require('./s4');
const at = (g, x, y, s, f, r = 0) => {
  g.c.save();
  g.c.translate(x, y);
  g.c.rotate(r);
  g.c.scale(s, s);
  f();
  g.c.restore();
};
const blink = (t, seed = 1) => {
  const k = Math.floor(t / 2.3),
    u = t - k * 2.3 - 0.5 - hash(k + seed) * 1.2;
  return u > 0 && u < 0.16 ? (u < 0.05 || u > 0.12 ? 0.4 : 0) : 1;
};
const roof = () => still('roof', 2200, 1240, sets.roof);
// slam a big word
function slam(x, t, s, px, py, size, { col = '#fff', rot = 0, sx = 0.8, sw = 20, edge = '#1a0b10', align = 'center' } = {}) {
  if (t < 0) return;
  const k = clamp(t / 0.12),
    z = lerp(2.3, 1, ease.in(k)) + (t > 0.12 ? 0.06 * Math.exp(-(t - 0.12) * 14) * Math.cos(t * 55) : 0);
  x.save();
  x.globalAlpha = k;
  x.translate(px, py);
  x.rotate(rot);
  x.scale(z, z);
  text(x, s, 7, 9, size, { sx, align, col: 'rgba(0,0,0,.6)', stroke: 'rgba(0,0,0,.6)', sw });
  text(x, s, 0, 0, size, { sx, align, col, stroke: edge, sw });
  x.restore();
}
module.exports = add => {
  add(
    'roof',
    {
      look: { bloom: 0.55, vig: 0.4 },
      cues: [
        { s: 'wind_loop', at: 0, v: 0.4, dur: 2.3 },
        { s: 'whoosh', at: 0.5, v: 0.4 },
        { s: 'slam', at: 0.62, v: 0.7 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        z = lerp(1.0, 1.08, ease.io(t / k.d));
      x.save();
      cam(x, { z: lerp(1.02, 1.06, t / k.d), x: W / 2 + 70 - t * 14 });
      x.drawImage(roof(), -140, -90);
      x.restore();
      cel(
        x,
        {
          rim: [
            { col: '#ffc46a', dx: -6, dy: 4 },
            { col: '#ff7a4a', dx: 5, dy: 6, a: 0.55 },
          ],
          tint: [c => grad(c, 0, 200, 0, H, ['rgba(120,40,80,.10)', 'rgba(50,16,70,.34)'])],
        },
        (g2, c) => {
          cam(c, { z, y: H / 2 + 6 });
          c.translate(60, 96);
          c.scale(1.06, 1.06);
          E.draw(g2, { t: tt, wind: 1.1, ...k.lip('L17'), open: blink(t + 0.6), browIn: 0.7, tilt: -0.01 + Math.sin(tt * 1.3) * 0.008 });
        },
      );
      fx.embers(x, t, { n: 26, s: 1.1, wind: 220, up: 30, cols: ['#ffd27a'] });
      card.episode(x, t - 0.06, 'EPISODE 2', 'THE OATH', { d: 1.95, y: 140 });
      card.name(x, t - 0.55, 'ELON', 'founder. funder. future plaintiff.', { side: 'right', y: 780, size: 240 });
    },
  );
  add(
    'sam',
    {
      look: { bloom: 0.42, vig: 0.1, grain: 0.04 },
      cues: [
        { s: 'whoosh_short', at: 0, v: 0.5 },
        { s: 'sparkle', at: 0.08, v: 0.9 },
        { s: 'glint', at: 0.3, v: 0.6 },
        { s: 'slam', at: 0.62, v: 0.5 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        pop = ease.back(t / 0.24),
        z = lerp(1.0, 1.07, ease.io(t / k.d));
      x.save();
      cam(x, { z: lerp(1.08, 1, ease.io(t / k.d)) });
      x.drawImage(still('romance', 2050, 1160, sets.romance), -65, -40);
      x.restore();
      x.save();
      x.translate(W * 0.62, H * 0.5);
      fx.rays(x, 0, 0, t, { n: 14, cols: ['rgba(255,255,255,.34)', 'rgba(255,255,255,0)'], sp: 0.12 });
      x.restore();
      fx.bubbles(x, t, { n: 18, s: 1.2 });
      cel(x, { outline: ['#fff', 9], rim: [{ col: '#fff6e0', dx: -5, dy: 6 }], tint: ['rgba(255,190,200,.08)'] }, (g2, c) => {
        cam(c, { z, y: H / 2 });
        c.translate(lerp(1300, 1240, pop), 560);
        c.scale(1.62, 1.62);
        c.translate(-500, -300 - Math.abs(Math.sin(tt * 3)) * 2);
        S.draw(g2, {
          t: tt,
          wind: 0.8,
          shine: 1,
          blush: 1,
          mood: 'smile',
          ...k.lip('L18'),
          open: blink(t + 1.3, 5),
          brow: 0.5,
          tilt: 0.05 * Math.sin(tt * 1.6) + 0.03,
        });
      });
      fx.sparkles(x, t, { n: 18, size: 90, seed: 8 });
      fx.glint(x, 1090, 470, (t - 0.25) / 0.5, 260);
      card.name(x, t - 0.55, 'SAM', 'consistently candid*', { y: 760, size: 250 });
    },
  );
  add(
    'oath',
    {
      subs: 1,
      look: { bloom: 0.55, vig: 0.35 },
      cues: k => [
        { s: 'whoosh', at: 0.1, v: 0.5 },
        { s: 'slam', at: k.w('L19', 3) - 0.02, v: 0.9 },
        ...[4, 5, 7].map((n, i) => ({ s: 'taiko', at: k.w('L19', n) + 0.1, v: 0.8 + i * 0.1 })),
        { s: 'pen', at: k.w('L19', 9) + 0.35, v: 0.4 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        hit = k.word('L19', 3),
        u = ease.in(clamp((t - 0.06) / (t - hit - 0.06))),
        off = 1 - u,
        q = hit > 0 ? shake(t, 14 * Math.exp(-hit * 9)) : [0, 0],
        z = lerp(1.0, 1.06, ease.io(t / k.d));
      x.save();
      cam(x, { z: lerp(1.24, 1.3, t / k.d), x: W / 2, y: H / 2, sx: q[0], sy: q[1] });
      x.drawImage(roof(), -140, -150);
      x.restore();
      PT.glow(x, 960, 470, 1000, 'rgba(255,220,120,.9)', hit > 0 ? 1 : 0.5);
      x.save();
      fx.rays(x, 960, 470, t, { n: 20, cols: [`rgba(255,236,170,${hit > 0 ? 0.5 : 0.16})`, 'rgba(255,236,170,0)'], sp: 0.16 });
      x.restore();
      if (hit > 0 && hit < 0.3) fx.focus(x, t, { cx: 960, cy: 480, r0: 420, n: 100, col: 'rgba(255,255,255,.9)', w: 22 });
      cel(
        x,
        {
          rim: [
            { col: '#ffd070', dx: 0, dy: 8 },
            { col: '#ffb14a', dx: 7, dy: 2, a: 0.8 },
            { col: '#ffb14a', dx: -7, dy: 2, a: 0.8 },
          ],
          tint: ['rgba(255,120,40,.10)'],
        },
        (g2, c) => {
          cam(c, { z, y: H / 2, sx: q[0], sy: q[1] });
          c.translate(-12, 14);
          c.scale(1.15, 1.15);
          const p = hit > 0 ? 0.012 * Math.exp(-hit * 10) * Math.sin(hit * 60) : 0;
          at(g2, -760 * off, 60 * off, 1, () => O.sam(g2), p);
          at(g2, 860 * off, -90 * off, 1, () => O.elon(g2), -p);
          at(g2, -90 * off, 820 * off, 1, () => O.ilya(g2), p);
        },
      );
      if (hit > 0 && hit < 0.08) {
        x.fillStyle = 'rgba(255,255,255,.7)';
        x.fillRect(0, 0, W, H);
      }
      fx.embers(x, t, { n: 50, s: 1.5 });
      const w = n => k.word('L19', n);
      slam(x, w(4), 'OPEN*', 330, 250, 190, { rot: -0.06 });
      slam(x, w(5), 'NONPROFIT*', 1500, 300, 170, { rot: 0.05, sx: 0.72 });
      slam(x, w(7), 'FOR ALL HUMANITY*', W / 2, 860, 190, { col: '#ffe14d', sx: 0.74 });
      const f = clamp((w(9) - 0.3) / 0.1);
      if (f) {
        const s = '*terms may change without notice';
        x.save();
        x.globalAlpha = f;
        text(x, s, W / 2, 1010, 44, { font: 'Trebuchet MS', align: 'center', stroke: '#1a0b10', sw: 10 });
        x.restore();
      }
    },
  );
  add(
    'temple',
    {
      subs: 1,
      look: { bloom: 0.55, vig: 0.5 },
      cues: k => [
        { s: 'fire_loop', at: 0, v: 0.2, dur: 3.3 },
        { s: 'magic', at: 0.5, v: 0.5 },
        { s: 'paper', at: k.w('L20', 6) - 0.2, v: 0.8 },
        { s: 'eye_glow', at: k.w('L20', 6) + 0.1, v: 0.5 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        a = k.word('L20', 6),
        op = ease.out((a + 0.24) / 0.3),
        z = lerp(1.0, 1.22, ease.io(t / 2.2)) + (a > 0 ? 0.06 * ease.expo(a / 0.3) : 0),
        S2 = c => cam(c, { z, x: W / 2, y: lerp(560, 500, ease.io(t / 2.2)) });
      x.save();
      S2(x);
      x.drawImage(still('temple', 2100, 1180, sets.temple), -90, -50);
      PT.glow(x, 960, 470, 620, 'rgba(255,210,100,.75)', 0.7 + 0.3 * Math.sin(tt * 3) * 0.3);
      fx.rays(x, 960, 470, t, { n: 16, cols: [`rgba(255,226,140,${a > -0.2 ? 0.4 : 0.2})`, 'rgba(255,226,140,0)'], sp: 0.1, R: 1100 });
      x.restore();
      cel(x, { rim: [{ col: '#ffe28a', dx: 0, dy: 6 }] }, (g2, c) => {
        S2(c);
        [
          ['#5a8cff', '#2a4ab8'],
          ['#ff5a4a', '#a8231a'],
          ['#ffc83a', '#b8801a'],
          ['#4ac87a', '#1f7a44'],
        ].forEach(([m, d], i) =>
          at(g2, [505, 800, 1120, 1415][i], [215, 175, 175, 215][i], [0.92, 0.8, 0.8, 0.92][i], () => pr.lantern(g2, m, d, tt, i)),
        );
      });
      cel(
        x,
        {
          rim: [
            {
              col: '#ffc860',
              dx: -6,
              dy: 3,
              mask: c =>
                grad(c, 0, 0, W, 0, [
                  [0, '#000'],
                  [0.49, '#000'],
                  [0.5, 'rgba(0,0,0,0)'],
                  [1, 'rgba(0,0,0,0)'],
                ]),
            },
            {
              col: '#ffc860',
              dx: 6,
              dy: 3,
              mask: c =>
                grad(c, 0, 0, W, 0, [
                  [0, 'rgba(0,0,0,0)'],
                  [0.5, 'rgba(0,0,0,0)'],
                  [0.51, '#000'],
                  [1, '#000'],
                ]),
            },
          ],
          tint: ['rgba(40,14,20,.16)'],
        },
        (g2, c) => {
          S2(c);
          [
            [620, 838, 0.66, 1],
            [505, 868, 0.86, 2],
            [340, 912, 1.14, 3],
            [120, 985, 1.55, 0],
          ].forEach(([px, py, s, i], j) => {
            for (const m of [1, -1]) {
              c.save();
              c.translate(m > 0 ? px : 1920 - px, py);
              c.scale(m * s, s);
              M.draw(g2, { i: (i + (m < 0 ? 2 : 0)) % 4, t: tt + j });
              c.restore();
            }
          });
        },
      );
      cel(x, { glow: ['rgba(255,220,110,.95)', 60] }, (g2, c) => {
        S2(c);
        at(g2, 960, lerp(470, 330, clamp(op)) + Math.sin(tt * 2) * 8, 0.82, () => pr.scroll(g2, { t: tt, open: op > 0 ? op : 0 }));
      });
      fx.sparkles(x, t, { n: 14, size: 44, area: [560, 250, 800, 420], cols: ['#fff', '#ffe89a'] });
      if (a > 0) {
        if (a < 0.07) {
          x.fillStyle = 'rgba(255,255,255,.75)';
          x.fillRect(0, 0, W, H);
        }
        fx.focus(x, t, { cx: W / 2, cy: 640, r0: 700, n: 90, col: 'rgba(255,230,140,.7)', w: 18 });
        technique(x, a, 'ATTENTION', 'it is all you need', { y: 740, size: 250 });
      }
    },
  );
  // "the cat ate the fish because it was hungry"
  const WD = ['THE', 'CAT', 'ATE', 'THE', 'FISH', 'BECAUSE', 'IT', 'WAS', 'HUNGRY'],
    PO = i => (i < 5 ? [270 + i * 345, 232] : [440 + (i - 5) * 347, 612]),
    WT = [0.02, 0.82, 0.03, 0.02, 0.06, 0.02, 0, 0.02, 0.01];
  add(
    'attention',
    {
      look: { bloom: 0.55, vig: 0.45 },
      cues: k => [
        { s: 'flag', at: 0.02, v: 0.4 },
        { s: 'string_tense', at: k.w('L21', 2), v: 0.5 },
        { s: 'iris_open', at: k.w('L21', 7), v: 0.3 },
        { s: 'heartbeat', at: k.w('L21', 9), v: 0.7 },
        { s: 'magic', at: k.w('L21', 13) - 0.1, v: 0.8 },
        { s: 'glint', at: k.w('L21', 13) + 0.05, v: 0.7 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        look = k.word('L21', 2),
        ask = k.word('L21', 7),
        me = k.word('L21', 9),
        yes = k.word('L21', 13),
        z = lerp(1.0, 1.05, t / k.d) + 0.1 * ease.io((me + 0.2) / 0.5),
        cx = lerp(960, 900, ease.io((me + 0.2) / 0.5)),
        C = c => cam(c, { z, x: cx, y: lerp(480, 474, ease.io((me + 0.2) / 0.5)) });
      x.save();
      cam(x, { z: 1.12, r: t * 0.03 });
      x.drawImage(still('astral', 2200, 1300, sets.astral), -140, -110);
      x.restore();
      const sel = me > -0.25,
        V = i => {
          const [a, b] = PO(i);
          return [a, b + Math.sin(tt * 2 + i * 1.3) * 8];
        },
        dr = i => ease.back((t - 0.02 - i * 0.045) / 0.26);
      // strings
      x.save();
      C(x);
      if (!sel)
        for (let i = 0; i < 9; i++)
          for (let j = i + 1; j < 9; j++) {
            const u = clamp((look - (i + j) * 0.035) / 0.22);
            if (u <= 0) continue;
            const [a, b] = V(i),
              [c, d] = V(j),
              e = lerp(a, c, u),
              f = lerp(b, d, u),
              mx = (a + e) / 2,
              my = (b + f) / 2 + Math.sin(tt * 9 + i + j) * 9;
            g.line(
              4.4,
              [
                [a, b - 30, 0],
                [mx, my - 30, 0],
                [e, f - 30, 0],
              ],
              { a: 0, b: 0, col: `rgba(255,70,80,${0.35 + 0.4 * hash(i * 3 + j + Math.floor(tt * 6))})` },
            );
          }
      else {
        const [a, b] = V(6);
        WT.forEach((v, j) => {
          if (j === 6) return;
          const [c, d] = V(j),
            u = ease.out(clamp((me + 0.25 - j * 0.02) / 0.3)),
            e = lerp(a, c, u),
            f = lerp(b, d, u),
            hot = j === 1,
            w = 4 + v * 46,
            s = 20 * Math.sin(tt * 8 + j) * (hot ? 0.4 : 1);
          x.save();
          if (hot) {
            x.shadowColor = '#ffd23f';
            x.shadowBlur = 50;
          }
          g.line(
            hot ? lerp(6, w, clamp((me + 0.1) / 0.5)) : w,
            [
              [a, b - 30, 0],
              [(a + e) / 2 + s, (b + f) / 2 - 30, 0],
              [e, f - 30, 0],
            ],
            { a: 0, b: 0, col: hot ? '#ffd84a' : 'rgba(255,90,100,.75)' },
          );
          x.restore();
          if (hot && me > 0.2)
            for (let q = 0; q < 4; q++) {
              const p = (tt * 1.4 + q / 4) % 1;
              PT.glow(x, lerp(a, c, p), lerp(b, d, p) - 30, 60, 'rgba(255,255,230,.95)');
            }
        });
      }
      x.restore();
      const cell = list =>
        cel(x, { rim: [{ col: '#ffe9b0', dx: 4, dy: 5 }] }, (g2, c) => {
          C(c);
          for (const i of list) {
            const s = dr(i);
            if (s <= 0) continue;
            const [a, b] = V(i),
              tgt = sel ? (i === 6 ? 1 : 6) : Math.floor(hash(i * 3.3 + Math.floor((t + i * 0.11) * 3)) * 9),
              [p, q] = V(tgt),
              L = Math.hypot(p - a, q - b) || 1,
              hot = sel && (i === 6 || i === 1),
              pulse = hot ? 0.06 * Math.max(0, Math.sin(tt * 9)) : 0;
            at(
              g2,
              a,
              b,
              s * (0.86 + (hot ? 0.14 * ease.back((me + 0.2) / 0.3) : 0) + pulse),
              () =>
                pr.charm(g2, i === 6 && yes > 0.02 ? 'IT = CAT' : WD[i], {
                  eye: look < -0.12 ? 0 : clamp((look + 0.12 - i * 0.02) / 0.1) * (sel && !hot ? 0.55 : 1),
                  lx: ((p - a) / L) * (tgt === i ? 0 : 1),
                  ly: ((q - b) / L) * (tgt === i ? 0 : 1),
                  on: hot && (i === 6 || yes > -0.4),
                  dim: sel && !hot ? 0.52 : 0,
                  iris: hot ? '#ff9a1a' : '#d8291c',
                  col: i === 6 && yes > 0.02 ? '#b8281e' : 0,
                }),
              Math.sin(tt * 1.7 + i) * 0.03 + (hash(i) - 0.5) * 0.08,
            );
          }
        });
      cell([0, 2, 3, 4, 5, 7, 8]);
      cell([1, 6]);
      if (me > 0.25) {
        x.save();
        C(x);
        WT.forEach((v, j) => {
          if (j === 6 || (j !== 1 && j !== 4)) return;
          const u = ease.back((me - 0.25 - (j === 1 ? 0.2 : 0)) / 0.2);
          if (u <= 0) return;
          const [c, d] = V(j),
            px = c + (j === 1 ? 128 : -96),
            py = d - (j === 1 ? 128 : 118);
          x.save();
          x.translate(px, py);
          x.scale(u, u);
          text(x, j === 1 ? '93%' : '5%', 0, 22, j === 1 ? 110 : 62, {
            font: 'Trebuchet MS',
            align: 'center',
            col: j === 1 ? '#ffe14d' : '#ff9aa4',
            stroke: '#160a30',
            sw: 18,
          });
          x.restore();
        });
        x.restore();
      }
      if (yes > 0) fx.sparkles(x, t, { n: 14, size: 60, area: [380, 60, 700, 900], cols: ['#fff', '#ffe89a'] });
    },
  );
  // the scroll in a cardboard box
  const SL = [
    ['#7a4a9a', '#2f1c44', 'S'],
    ['#6f7148', '#2a2c1c', 'E'],
    ['#3f6aa8', '#1c2f55', 'J'],
    ['#d8d0cc', '#8a7f86', 'S'],
    ['#b8322c', '#56110f', 'D'],
    ['#2f8a86', '#123c3c', 'E'],
    ['#26242c', '#0e0d12', 'J'],
    ['#d88a2a', '#6a3c10', 'S'],
    ['#8a3a5a', '#3a1426', 'D'],
    ['#3a4a7a', '#161c38', 'E'],
    ['#5a8a4a', '#22381c', 'S'],
    ['#c06a9a', '#5a2444', 'J'],
  ];
  add(
    'free',
    {
      look: { bloom: 0.45, vig: 0.45 },
      cues: k => [
        { s: 'rain_loop', at: 0, v: 0.25, dur: 2.6 },
        { s: 'magic', at: 0, v: 0.4 },
        { s: 'whoosh_big', at: k.w('L22', 3) + 0.1, v: 0.7 },
        { s: 'scramble', at: k.w('L22', 4) - 0.1, v: 0.9 },
        { s: 'pop', at: k.w('L22', 4) + 0.28, v: 0.5 },
        { s: 'puff', at: k.w('L22', 4) + 0.34, v: 0.5 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        f = k.word('L22', 3),
        go = k.word('L22', 4),
        gone = go > 0.16,
        q = go > -0.12 && go < 0.3 ? shake(t, 9) : [0, 0],
        z = lerp(1.12, 1, ease.io(t / 1.4));
      const C = c => cam(c, { z, sx: q[0], sy: q[1] });
      x.save();
      C(x);
      x.drawImage(still('street', 2100, 1200, sets.street), -90, -60);
      if (!gone) PT.glow(x, 960, 470, 700, 'rgba(255,200,90,.7)');
      x.restore();
      cel(x, {}, (g2, c) => {
        C(c);
        at(g2, 960, 660, 1, () => pr.box(g2, 0));
        if (gone) {
          g2.line(3, '830,390 900,440 960,420', { col: 'rgba(255,255,255,.7)' });
          g2.line(3, '820,430 890,410 930,370', { col: 'rgba(255,255,255,.7)' });
        }
      });
      if (!gone)
        cel(x, { glow: ['rgba(255,214,100,.95)', 60] }, (g2, c) => {
          C(c);
          at(g2, 960, 440 + Math.sin(tt * 3) * 5, 0.96, () => pr.scroll(g2, { t: tt }), -0.03);
        });
      cel(x, { rim: [{ col: '#ffd890', dx: 0, dy: 6 }] }, (g2, c) => {
        C(c);
        at(g2, 960, 660, 1, () => pr.box(g2, 1));
        at(
          g2,
          960,
          700 + (go > 0 ? Math.sin(go * 40) * 8 * Math.exp(-go * 6) : 0),
          1,
          () => {
            g2.shape('#dcaa6e', '-232,-96! 226,-112! 238,84! -222,98!', 6);
            g2.fill('#b57d45', '-222,76! 236,62! 238,84! -222,98!');
            text(c, 'FREE', 0, 44, 156, { font: 'Marker Felt', align: 'center', col: '#1d1310', rot: -0.03 });
            g2.line(9, '-170,68 0,52 170,56', { a: 0.1, b: 0.3, col: '#1d1310' });
          },
          go > 0.3 ? 0.05 : 0,
        );
      });
      // hands from every side
      cel(x, { rim: [{ col: '#ffd890', dx: 0, dy: 5, a: 0.6 }] }, (g2, c) => {
        C(c);
        for (let i = 0; i < 12; i++) {
          const a = -Math.PI / 2 + ((i + 0.5) / 12) * Math.PI * 2 + (hash(i * 3) - 0.5) * 0.16,
            ex = Math.cos(a),
            ey = Math.sin(a),
            up = smooth(-0.1, 0.3, t - 0.35 - hash(i) * 0.5) * 0.2 + ease.back((f + 0.1 - hash(i * 7) * 0.22) / 0.3) * 0.5,
            back = ease.io((go - 0.2 - hash(i * 5) * 0.1) / 0.35),
            reach = up + (go > -0.1 ? 0.3 * ease.out((go + 0.1) / 0.14) : 0) - back * 0.62,
            R = lerp(1240, 330, reach),
            px = 960 + ex * R * 1.2,
            py = 520 + ey * R * 0.82,
            w = Math.sin(tt * 14 + i * 2) * 0.06 * (reach > 0.5 ? 1 : 0.4),
            [s0, s1, sk] = SL[i];
          at(
            g2,
            px,
            py,
            1.5 + 0.25 * hash(i * 9),
            () => {
              if (go > 0.16) at(g2, 6, -112, 0.36, () => pr.scroll(g2, { t: 0 }), 0.1);
              h.grab(g2, sk, { sleeve: s0, sleeveD: s1, L: 700 });
            },
            Math.atan2(520 - py, 960 - px) + Math.PI / 2 + w,
          );
        }
      });
      if (go > 0.1) fx.smoke(x, 960, 430, go - 0.1, { n: 12, r: 100, spread: 260, life: 0.4, col: '#f4e6cc', sh: '#c9a578' });
      if (go > 0.32) card.tag(x, go - 0.32, '0 left', { px: 872, y: 372 });
    },
  );
};
module.exports.slam = slam;
