// Title card and episode 1, part one: ten scientists.
const { Ink, lerp, clamp, smooth, hash, ease } = require('../ink');
const { W, H, still, cel, cam, grad, rgrad, text, width, shake } = require('../stage');
const { fx, T2 } = require('../fx');
const { sets } = require('../sets');
const PT = require('../paint');
const card = require('../cards');
const pr = require('../cast/props');
const D = require('../cast/dario'),
  S = require('../cast/sam'),
  E = require('../cast/elon'),
  J = require('../cast/jensen'),
  Hn = require('../cast/hinton'),
  Rb = require('../cast/robot'),
  Sc = require('../cast/sci');
// logo letters: size per letter, gradient fill, white then black outline
function logo(x, list, px, py, size, { cols = ['#fff36b', '#ff9a1f', '#e8202a'], rot = -0.05, k = 1, gap = -2 } = {}) {
  x.save();
  x.translate(px, py);
  x.rotate(rot);
  x.scale(k, k);
  x.transform(1, 0, -0.1, 1, 0, 0);
  x.lineJoin = 'round';
  x.textBaseline = 'alphabetic';
  const f = q => {
    x.font = `900 ${size * q}px "Hiragino Sans"`;
  };
  let w = 0;
  const pos = list.map(([s, q, dy = 0]) => {
    f(q);
    const a = w;
    w += x.measureText(s).width + gap;
    return [s, q, dy, a];
  });
  for (const [mode, sw] of [
    ['#12060c', 58],
    ['#ffffff', 34],
    ['#12060c', 13],
  ])
    for (const [s, q, dy, a] of pos) {
      f(q);
      x.strokeStyle = mode;
      x.lineWidth = sw;
      x.strokeText(s, a - w / 2, dy * size);
    }
  const gr = x.createLinearGradient(0, -size * 0.95, 0, size * 0.12);
  cols.forEach((c, i) => gr.addColorStop(i / (cols.length - 1), c));
  for (const [s, q, dy, a] of pos) {
    f(q);
    x.fillStyle = gr;
    x.fillText(s, a - w / 2, dy * size);
  }
  x.save();
  x.globalCompositeOperation = 'source-atop';
  x.restore();
  x.restore();
}
// the row of ten seen from the steps. mode: young | old
const ROW = [
  [0, 0],
  [1, 0],
  [2, 0],
  [3, 1],
  [4, 0],
  [5, 0],
  [6, 1],
  [7, 1],
  [8, 1],
  [9, 1],
];
function row(g, t, o = {}) {
  const L = [...ROW.keys()].sort((a, b) => (a % 2) - (b % 2));
  for (const i of L) {
    const [w, f] = ROW[i],
      back = i % 2 === 0;
    g.c.save();
    g.c.translate(960 + (i - 4.5) * 181, back ? 455 : 490);
    const z = back ? 0.62 : 0.69;
    g.c.scale(z, z);
    g.c.translate(0, Math.sin(t * 2 + i) * 2);
    Sc.draw(g, { i: w, flip: f, t: t + i, ...o, ...(o.each ? o.each(i) : {}) });
    g.c.restore();
  }
}
const plan = (g, x, ticks) => {
  pr.board(g, 620, 560);
  PT.chalk(x, 'SUMMER PLAN', -270, -190, 62, { col: '#f6f3e4' });
  g.line(6, '-272,-168 -60,-162 250,-170', { col: '#e8e6d8', a: 0.1, b: 0.2 });
  [
    ['language', '#f1f0e6'],
    ['learning', '#f1f0e6'],
    ['creativity', '#f1f0e6'],
    ['lunch', '#ffe38a'],
  ].forEach(([s, c], i) => {
    const y = -92 + i * 98;
    g.edge(6, `-262,${y - 40}! -212,${y - 42}! -210,${y + 6}! -262,${y + 8}!`, { col: '#e8e6d8' });
    PT.chalk(x, s, -180, y, 58, { col: c });
    if (ticks && i === 3) g.line(12, `-262,${y - 24} -238,${y} -186,${y - 66}`, { a: 0.1, b: 0.1, col: '#ffe38a' });
  });
};
module.exports = add => {
  add(
    'title',
    {
      look: { bloom: 0.3, vig: 0.2, grain: 0.035 },
      cues: [
        { s: 'whoosh', at: 0, v: 0.6 },
        { s: 'slam', at: 0.28, v: 0.9 },
        { s: 'boom', at: 1.32, v: 0.8 },
        { s: 'slam', at: 2.32, v: 1 },
        { s: 'glint', at: 2.75, v: 0.7 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        q = t > 2.3 ? shake(t - 2.3, 16 * Math.exp(-(t - 2.3) * 7)) : t > 0.3 ? shake(t, 12 * Math.exp(-(t - 0.3) * 8)) : [0, 0];
      x.save();
      x.translate(q[0], q[1]);
      x.save();
      x.translate(W / 2, H / 2);
      x.rotate(t * 0.05);
      x.scale(1.2, 1.2);
      x.translate(-W / 2, -H / 2);
      x.drawImage(still('burst', W, H, sets.burst), 0, 0);
      x.restore();
      // five slanted panels
      const sk = 150,
        w = 424,
        PN = [
          [
            '#e0561b',
            '#ffb03a',
            g2 => {
              g2.c.translate(192, 430);
              g2.c.scale(0.78, 0.78);
              g2.c.translate(-716, -300);
              D.draw(g2, { t: tt, eyes: 'glare', glow: 0.8, wind: 0.8, smile: 1, brow: -0.3, browIn: 0.7 });
            },
          ],
          [
            '#129c9a',
            '#8be8d2',
            g2 => {
              g2.c.translate(196, 440);
              g2.c.scale(1.16, 1.16);
              g2.c.translate(-500, -270);
              S.draw(g2, { t: tt, wind: 0.7, shine: 1 });
            },
          ],
          [
            '#3a2f8f',
            '#8f86ff',
            g2 => {
              g2.c.translate(170, 430);
              g2.c.scale(1.12, 1.12);
              g2.c.translate(-660, -220);
              E.draw(g2, { t: tt, wind: 1, arms: 0 });
            },
          ],
          [
            '#1e6b2e',
            '#a5f08a',
            g2 => {
              g2.c.translate(190, 430);
              g2.c.scale(1.42, 1.42);
              g2.c.translate(-822, -190);
              J.draw(g2, { t: tt, openJ: 0 });
            },
          ],
          [
            '#7d5a1c',
            '#ffd98a',
            g2 => {
              g2.c.translate(150, 460);
              g2.c.scale(0.92, 0.92);
              g2.c.translate(-880, -330);
              Hn.draw(g2, { t: tt, wind: 0.8, lit: 0 });
            },
          ],
        ],
        ord = [2, 0, 4, 1, 3];
      PN.forEach(([c0, c1, dr], i) => {
        const u = ease.expo((t - ord[i] * 0.045) / 0.2),
          dy = (1 - u) * (i % 2 ? 1300 : -1300),
          px = -96 + i * (w - 2);
        x.save();
        x.translate(0, dy);
        x.beginPath();
        x.moveTo(px + sk, -10);
        x.lineTo(px + sk + w - 12, -10);
        x.lineTo(px + w - 12, H + 10);
        x.lineTo(px, H + 10);
        x.closePath();
        x.clip();
        x.fillStyle = grad(x, 0, 0, 0, H, [c1, c0]);
        x.fillRect(px - 20, 0, w + sk + 40, H);
        fx.tone(x, { col: 'rgba(255,255,255,.22)', r: 10, gap: 26, a: 0, b: H * 0.7, x0: px, x1: px + w + sk, inv: 1 });
        x.translate(px + 70, 0);
        x.scale(lerp(1.15, 1, ease.out(t / 1.4)), lerp(1.15, 1, ease.out(t / 1.4)));
        dr(new Ink(x));
        x.restore();
        x.save();
        x.translate(0, dy);
        g.line(13, `${px + sk + w - 6},-10 ${px + w - 6},${H + 10}`, { a: 0, b: 0, col: '#12060c' });
        g.line(5, `${px + sk + w + 3},-10 ${px + w + 3},${H + 10}`, { a: 0, b: 0, col: '#fff' });
        x.restore();
      });
      // title
      const a = clamp((t - 1.28) / 0.12),
        b = clamp((t - 2.26) / 0.13);
      if (a > 0) {
        x.fillStyle = `rgba(16,6,14,${0.34 * a})`;
        x.fillRect(-40, 0, W + 80, H);
        g.fill(
          'rgba(16,6,14,.86)',
          `-60,${lerp(470, 372, a)}! ${W + 60},${lerp(470, 262, a)}! ${W + 60},${lerp(480, b ? 770 : 560, a)}! -60,${lerp(480, b ? 880 : 670, a)}!`,
        );
      }
      if (b > 0) {
        x.save();
        fx.focus(x, t, { cx: W / 2, cy: 610, r0: 560, n: 90, col: 'rgba(255,240,200,.55)', w: 16 });
        x.restore();
      }
      if (a > 0)
        logo(
          x,
          [
            ['AI', 1.2],
            ['が', 0.74],
            ['人類', 1.2],
            ['を', 0.74],
            ['滅', 1.42, 0.04],
            ['ぼすので', 0.74],
          ],
          W / 2,
          520,
          150,
          { k: lerp(2.4, 1, ease.in(a)), cols: ['#ffffff', '#d9e8ff', '#8fb2ff'] },
        );
      if (b > 0)
        logo(
          x,
          [
            ['AI', 1.22],
            ['会社', 1.22],
            ['を', 0.78],
            ['始', 1.1],
            ['めました！', 0.82],
          ],
          W / 2 + 14,
          748,
          174,
          { k: lerp(2.6, 1, ease.in(b)) },
        );
      const c = ease.expo((t - 2.6) / 0.3);
      if (t > 2.6) {
        x.save();
        x.translate(W / 2, 905);
        x.rotate(-0.05);
        const s = 'AI WILL DESTROY HUMANITY, SO I STARTED AN AI COMPANY',
          wd = width(x, s, 50, { font: 'Trebuchet MS' }) + 70;
        x.beginPath();
        x.rect((-wd / 2) * c, -60, wd * c, 90);
        x.clip();
        x.fillStyle = '#12060c';
        x.fillRect(-wd / 2, -50, wd, 74);
        text(x, s, 0, 6, 50, { font: 'Trebuchet MS', align: 'center', col: '#fff' });
        x.restore();
      }
      fx.glint(x, 1586, 560, (t - 2.75) / 0.6, 330);
      x.restore();
      if (t < 0.1 || (t > 0.28 && t < 0.36) || (t > 2.38 && t < 2.45)) {
        x.fillStyle = 'rgba(255,255,255,.75)';
        x.fillRect(0, 0, W, H);
      }
    },
  );
  add(
    'ten',
    {
      look: { bloom: 0.38, vig: 0.3 },
      cues: [
        { s: 'cicada_loop', at: 0, v: 0.5, dur: 7 },
        { s: 'whoosh', at: 1.36, v: 0.7 },
        { s: 'flag', at: 1.5, v: 0.4 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        out = ease.expo(clamp((t - 1.42) / 0.2)),
        z = lerp(lerp(2.5, 2.35, t / 1.42), lerp(1, 1.09, ease.io((t - 1.6) / 2.6)), out),
        px = lerp(lerp(430, 1490, ease.io(clamp(t / 1.5))), W / 2, out),
        py = lerp(452, H / 2 + lerp(0, -14, clamp((t - 1.6) / 2.6)), out);
      x.save();
      cam(x, { z: 1 + (z - 1) * 0.45, x: lerp(W / 2, px, 0.5), y: lerp(H / 2 - 30, py, 0.4) });
      if (out < 0.9) x.filter = 'blur(3px)';
      x.drawImage(
        still('campus', 2100, 1200, (c, q, w, h) => sets.campus(c, q, w, h, 0)),
        -90,
        -110,
      );
      x.filter = 'none';
      x.restore();
      cel(
        x,
        {
          rim: [{ col: '#fff3cf', dx: 4, dy: 5 }],
          tint: ['rgba(255,214,150,.07)', c => grad(c, 0, 300, 0, H, ['rgba(255,240,200,.1)', 'rgba(20,30,80,.3)'])],
        },
        (g2, c) => {
          cam(c, { z, x: px, y: py + 6 });
          row(g2, tt, { each: i => ({ lx: Math.sin(tt * 0.9 + i) > 0.3 ? 0.6 : 0, open: Math.sin(tt * 1.7 + i * 2.1) > 0.97 ? 0.1 : 1 }) });
        },
      );
      if (out > 0 && out < 1) fx.speed(x, t, { n: 40, cols: ['rgba(255,255,255,.6)'], a: Math.sin(out * Math.PI) });
      // drifting leaves
      for (let i = 0; i < 9; i++) {
        const u = (tt * 0.22 + hash(i * 2.2)) % 1,
          px = hash(i) * W + u * 420,
          py = -40 + u * 1200;
        x.save();
        x.translate(px, py);
        x.rotate(tt * 2 + i);
        x.fillStyle = i % 2 ? '#a5c957' : '#4f8a3c';
        x.beginPath();
        x.ellipse(0, 0, 17, 8 * Math.abs(Math.cos(tt * 3 + i)) + 1, 0, 0, 7);
        x.fill();
        x.restore();
      }
      card.episode(x, t - 1.5, 'EPISODE 1', 'ONE SUMMER', { d: 2.7, y: 130 });
    },
  );
  const mid = (x, k, old) => {
    const { t } = k,
      tt = T2(t),
      z = old ? lerp(1.06, 1, ease.io(t / k.d)) : lerp(1, 1.06, ease.io(t / k.d));
    x.save();
    cam(x, { z: 1.5 * z, x: 1060, y: 470 });
    x.filter = 'blur(3px)';
    x.drawImage(
      still('campus' + old, 2100, 1200, (c, q, w, h) => sets.campus(c, q, w, h, old)),
      -90,
      -110,
    );
    x.restore();
    cel(
      x,
      {
        rim: [{ col: old ? '#dfe8ff' : '#fff3cf', dx: 5, dy: 6 }],
        tint: old
          ? ['rgba(90,110,170,.30)', c => grad(c, 0, 300, 0, H, ['rgba(0,0,0,0)', 'rgba(20,26,60,.4)'])]
          : ['rgba(255,214,150,.07)', c => grad(c, 0, 300, 0, H, ['rgba(255,240,200,.1)', 'rgba(20,30,80,.28)'])],
      },
      (g2, c) => {
        cam(c, { z, y: H / 2 });
        for (const [i, px, py, sc, f] of [
          [7, 960, 500, 1.18, 1],
          [5, 250, 520, 1.28, 0],
          [4, 610, 560, 1.36, 0],
        ]) {
          c.save();
          c.translate(px, py);
          c.scale(sc, sc);
          Sc.draw(g2, {
            i,
            flip: f,
            t: tt + i,
            old,
            beard: 760,
            glare: !old && i === 4 && t > 0.9 && t < 1.9,
            brow: old ? Math.sin(tt * 30 + i) * 0.8 : 0,
            open: old ? 0.75 : 1,
          });
          c.restore();
        }
        if (old) {
          c.save();
          c.translate(262, 520 - 268 * 1.28);
          c.scale(1.25, 1.25);
          const hop = Math.abs(Math.sin(tt * 5)) * 5;
          g2.shape('#6b4a30', '-66,30 -50,8 0,14 50,6 70,28 40,44 -40,46', 4);
          g2.shape(
            '#5b7fb0',
            `-34,${10 - hop} -26,${-22 - hop} 6,${-34 - hop} 26,${-20 - hop} 48,${-14 - hop}! 30,${-6 - hop} 22,${14 - hop} -10,${24 - hop} -62,${26 - hop}!`,
            4,
          );
          g2.oval('#111', 14, -20 - hop, 3.6, 3.6);
          g2.fill('#e2a52c', `26,${-20 - hop}! 48,${-14 - hop}! 27,${-9 - hop}!`);
          c.restore();
        }
        c.save();
        c.translate(1500, 520);
        c.rotate(0.02);
        plan(g2, c, old);
        c.restore();
        if (old)
          for (const [a, b, r, q] of [
            [1168, 212, 190, 0],
            [1832, 212, 170, 1.57],
          ]) {
            c.save();
            c.translate(a, b);
            c.rotate(q);
            c.strokeStyle = 'rgba(240,244,255,.75)';
            c.lineWidth = 2;
            for (let i = 0; i < 5; i++) {
              const an = (i / 4) * 1.57;
              c.beginPath();
              c.moveTo(0, 0);
              c.lineTo(Math.cos(an) * r, Math.sin(an) * r);
              c.stroke();
            }
            for (let j = 1; j < 6; j++) {
              c.beginPath();
              for (let i = 0; i < 5; i++) {
                const an = (i / 4) * 1.57,
                  d = ((r * j) / 5.4) * (1 - 0.06 * (i % 2));
                i
                  ? c.quadraticCurveTo(Math.cos(an - 0.2) * d * 0.86, Math.sin(an - 0.2) * d * 0.86, Math.cos(an) * d, Math.sin(an) * d)
                  : c.moveTo(d, 0);
              }
              c.stroke();
            }
            c.restore();
          }
      },
    );
    if (old) fx.snow(x, t, { n: 90, wind: 160, fall: 130, s: 1.5, a: 0.85 });
  };
  add('summer', { look: { bloom: 0.38, vig: 0.3 }, cues: [{ s: 'glint', at: 0.85, v: 0.8 }] }, (x, g, k) => {
    mid(x, k, 0);
    fx.glint(x, 610 + 18, 560 - 176, (k.t - 0.85) / 0.5, 340);
  });
  add(
    'beards',
    {
      look: { bloom: 0.25, vig: 0.5 },
      cues: [
        { s: 'slam', at: 0, v: 0.7 },
        { s: 'wind_loop', at: 0, v: 0.6, dur: 2.4 },
      ],
    },
    (x, g, k) => {
      mid(x, k, 1);
      if (k.t < 0.05) {
        x.fillStyle = 'rgba(255,255,255,.8)';
        x.fillRect(0, 0, W, H);
      }
      const a = clamp((k.t - 0.75) / 0.12);
      if (a) {
        x.save();
        x.globalAlpha = a;
        text(x, '70 YEARS LATER', W - 90, 150, 104, { sx: 0.66, align: 'right', stroke: '#0d0909', sw: 13 });
        x.restore();
      }
    },
  );
};
