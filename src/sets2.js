// Sets of the last episode: court, summit stage, data centre, balcony, heavens, the pile.
const { Ink, lerp, clamp, hash } = require('./ink');
const { grad, rgrad, text } = require('./stage');
const PT = require('./paint');
const { sets } = require('./sets');
const GOLD = ['#6a3c10', '#f6cf72', '#b5761f', '#ffe9a6', '#8a5214'];
const flute = (x, px, w, y0, y1, cols, k = 26) => {
  x.fillStyle = '#0d080c';
  x.fillRect(px - 7, y0, w + 14, y1 - y0);
  x.fillStyle = grad(x, px, 0, px + w, 0, cols);
  x.fillRect(px, y0, w, y1 - y0);
  const n = Math.max(2, Math.round(w / k));
  for (let i = 1; i < n; i++) {
    const q = px + (w * i) / n;
    x.fillStyle = 'rgba(8,3,6,.55)';
    x.fillRect(q - 3, y0, 6, y1 - y0);
    x.fillStyle = 'rgba(255,226,190,.2)';
    x.fillRect(q + 3, y0, 3, y1 - y0);
  }
};
const disc = (x, a, b, r, col) => {
  x.beginPath();
  x.arc(a, b, r, 0, 7);
  x.fillStyle = col;
  x.fill();
};
// flowers for the stage front
const lily = (g, x, y, s, r = 0) =>
  g.at(x, y, s, r, () => {
    for (const o of [30, 0])
      for (let i = 0; i < 3; i++)
        g.at(0, 0, 1, ((o * 2 + i * 120) * Math.PI) / 180, () => {
          g.shape('#fbf4ec', '0,8! -26,-26 -24,-70 0,-108! 24,-70 26,-26', 4);
          g.fill('#dcc6cf', '0,4! 20,-28 20,-66 0,-108! 8,-60');
          g.line(2.4, '0,-10 0,-80', { a: 0.1, b: 0.6, col: '#b98fa0' });
        });
    for (let i = 0; i < 6; i++) {
      const a = i * 1.047 + 0.4;
      g.line(3, `0,0 ${Math.cos(a) * 26},${Math.sin(a) * 26}`, { a: 0.1, b: 0.1, col: '#8aa04a' });
      g.oval('#d8862a', Math.cos(a) * 30, Math.sin(a) * 30, 6, 4, a);
    }
  });
const rose = (g, x, y, s, r = 0) =>
  g.at(x, y, s, r, () => {
    g.shape('#b81e2c', '-58,10 -60,-26 -34,-54 0,-60 36,-54 60,-24 56,14 34,46 0,56 -36,44', 4.4);
    for (const q of [
      '-58,10! -40,26 -10,30 8,18! -14,44 -40,40',
      '56,14! 40,30 10,34 -4,22! 20,48 40,36',
      '-34,-54! -44,-24 -30,0! -52,-10 -56,-30',
      '36,-54! 46,-22 30,2! 56,-8 58,-28',
    ])
      g.fill('#7a1020', q);
    g.line(3.6, '-40,-30 -20,-46 10,-44 30,-24 26,2 6,16 -16,10 -26,-8 -14,-26 6,-26 14,-10 2,0 -8,-8', { a: 0.1, b: 0.2 });
    g.line(3.4, '-58,4 -44,26 -12,32 14,20', { a: 0.2, b: 0.3 });
    g.line(3.4, '56,8 42,30 10,36 -6,26', { a: 0.2, b: 0.3 });
    g.fill('#e8505a', '-22,-46! 6,-52 26,-40! 4,-44');
  });
const leaf = (g, x, y, s, r, c = '#3f7a3f') =>
  g.at(x, y, s, r, () => {
    g.shape(c, '0,0! 34,-24 78,-20 116,0! 78,18 34,18', 4);
    g.fill('rgba(0,20,10,.35)', '4,2! 60,4 116,0! 78,18 34,18');
    g.line(2.4, '6,0 60,-2 110,0', { a: 0.1, b: 0.4 });
  });
Object.assign(sets, {
  flute,
  lily,
  rose,
  leaf,
  // the sky when a billionaire is angry
  wrath(x, g, w, h) {
    PT.sky(x, w, h, ['#12061c', '#3a0c2c', '#8a1c2c', '#e2561c', '#ffb04a'], {
      y1: h * 0.84,
      a: 0.07,
      cols: ['#5a1030', '#0c0414', '#c83a1c'],
      len: 520,
    });
    x.save();
    x.translate(w / 2, h * 0.16);
    for (let i = 0; i < 150; i++) {
      const a = hash(i * 1.7) * 6.283,
        d = 190 + 900 * hash(i * 2.9),
        L = 0.18 + 0.4 * hash(i * 4.1);
      x.globalAlpha = 0.5 + 0.4 * hash(i * 6.3);
      x.strokeStyle = ['#1c0820', '#5c1230', '#b8301c', '#ff8a3a', '#2c0c28'][Math.floor(hash(i * 5.3) * 5)];
      x.lineWidth = 8 + (40 * hash(i * 7.9) * d) / 900;
      x.lineCap = 'round';
      x.beginPath();
      x.ellipse(0, 0, d, d * 0.42, 0, a, a + L);
      x.stroke();
    }
    x.restore();
    x.globalAlpha = 1;
    PT.glow(x, w / 2, h * 0.16, 760, 'rgba(255,190,90,.7)');
    PT.city(x, h * 0.86, w, {
      n: 26,
      h0: 40,
      h1: 230,
      cols: ['#1c0a1e', '#260c22', '#14061a'],
      lit: 0.1,
      cell: 14,
      seed: 12,
      win: ['#ff8a3a', '#ffb04a'],
    });
    g.shape(
      grad(x, 0, h * 0.82, 0, h, ['#3c1626', '#12060f']),
      `-20,${h * 0.87}! ${w * 0.1},${h * 0.84}! ${w * 0.2},${h * 0.87}! ${w * 0.34},${h * 0.83}! ${w * 0.47},${h * 0.86}! ${w * 0.6},${h * 0.83}! ${w * 0.74},${h * 0.87}! ${w * 0.88},${h * 0.835}! ${w + 20},${h * 0.87}! ${w + 20},${h + 20}! -20,${h + 20}!`,
      6,
    );
    for (let i = 0; i < 16; i++) {
      const a = w * (0.04 + i * 0.062),
        b = h * 0.87;
      g.line(
        7,
        `${w / 2 + (a - w / 2) * 0.5},${b} ${lerp(w / 2, a, 0.74) + 20 * hash(i)},${b + 50} ${a - 14},${b + 90} ${a + 30 * (hash(i * 3) - 0.5)},${h}`,
        { a: 0.1, b: 0.1, col: i % 2 ? '#ff8a3a' : '#0c040c' },
      );
    }
  },
  // courtroom: the clock hangs behind the judge like a halo
  court(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, 0, h, ['#1d2338', '#434c6a', '#262c46']);
    x.fillRect(0, 0, w, h);
    PT.brush(x, 300, [0, 0, w, h], ['#6a7598', '#161a2c', '#4c5676'], { ang: 1.57, len: 280, w: 44, a: 0.1 });
    for (let i = 0; i < 8; i++) {
      const a = w * (0.185 + i * 0.08);
      x.strokeStyle = 'rgba(8,10,22,.7)';
      x.lineWidth = 7;
      x.strokeRect(a, h * 0.05, w * 0.068, h * 0.62);
      x.strokeStyle = 'rgba(170,186,228,.2)';
      x.lineWidth = 3;
      x.strokeRect(a + 11, h * 0.05 + 11, w * 0.068 - 22, h * 0.62 - 22);
    }
    const cx = 1065,
      cy = 366,
      R = 352;
    PT.glow(x, cx, cy, R * 2.1, 'rgba(255,212,140,.42)');
    disc(x, cx + 10, cy + 16, R + 48, 'rgba(8,8,18,.5)');
    disc(x, cx, cy, R + 46, '#120c10');
    disc(x, cx, cy, R + 38, grad(x, cx - R, cy - R, cx + R, cy + R, GOLD));
    disc(x, cx, cy, R + 14, '#120c10');
    disc(x, cx, cy, R + 7, grad(x, cx + R, cy - R, cx - R, cy + R, GOLD));
    disc(x, cx, cy, R - 4, '#120c10');
    disc(x, cx, cy, R - 9, rgrad(x, cx, cy, 0, R, ['#fff8e2', '#f1e0b8', '#d8bc88']));
    x.save();
    x.translate(cx, cy);
    for (let i = 0; i < 60; i++) {
      x.save();
      x.rotate((i * Math.PI) / 30);
      x.fillStyle = '#1b1210';
      x.fillRect(i % 5 ? -2 : -5, -R + 18, i % 5 ? 4 : 10, i % 5 ? 16 : 28);
      x.restore();
    }
    x.strokeStyle = '#8a5a24';
    x.lineWidth = 4;
    x.beginPath();
    x.arc(0, 0, R - 112, 0, 7);
    x.stroke();
    'XII I II III IIII V VI VII VIII IX X XI'.split(' ').forEach((s, i) => {
      x.save();
      x.rotate((i * Math.PI) / 6);
      x.font = '700 72px "Times New Roman"';
      x.textAlign = 'center';
      x.fillStyle = '#1b1210';
      x.scale(0.8, 1);
      x.fillText(s, 0, -R + 104);
      x.restore();
    });
    x.restore();
    for (const m of [0, 1]) {
      x.save();
      if (m) {
        x.translate(w, 0);
        x.scale(-1, 1);
      }
      flute(x, -20, 240, 0, h, ['#1a0c0c', '#6a3a28', '#9a6040', '#54291c', '#200e0c']);
      flute(x, 262, 74, 0, h, ['#1a0c0c', '#8a5236', '#3a1a14'], 24);
      x.fillStyle = '#120a0c';
      x.fillRect(-20, h * 0.075, 380, 70);
      x.fillStyle = grad(x, 0, h * 0.08, 0, h * 0.08 + 58, GOLD);
      x.fillRect(-20, h * 0.08, 374, 56);
      x.fillStyle = 'rgba(40,16,6,.5)';
      for (let i = 0; i < 12; i++) x.fillRect(i * 32 - 6, h * 0.08 + 12, 16, 32);
      x.fillStyle = 'rgba(255,214,150,.5)';
      x.fillRect(329, 0, 5, h);
      x.restore();
    }
    x.fillStyle = '#120a0c';
    x.fillRect(0, 0, w, 40);
    x.fillStyle = grad(x, 0, 0, 0, 34, ['#3a1c14', '#a87044', '#4a2418']);
    x.fillRect(0, 0, w, 32);
  },
  // the bench in front of the judge
  bench(x, g, w, h) {
    x.fillStyle = '#0d080a';
    x.fillRect(0, 0, w, h);
    x.fillStyle = grad(x, 0, 0, 0, 74, ['#e8a878', '#a8623e', '#5a2c1c']);
    x.fillRect(0, 8, w, 62);
    x.fillStyle = grad(x, 0, 70, 0, h, ['#6a3422', '#3a1a14', '#1c0c0c']);
    x.fillRect(0, 78, w, h);
    PT.brush(x, 160, [0, 80, w, h - 80], ['#9a5a3a', '#2a100c', '#7a4028'], { len: 420, w: 14, da: 0.03, a: 0.14 });
    for (let i = 0; i < 9; i++) {
      const a = 40 + (i * w) / 9,
        q = w / 9 - 60;
      x.fillStyle = 'rgba(8,2,4,.6)';
      x.fillRect(a, 112, q, h);
      x.fillStyle = grad(x, 0, 120, 0, h, ['#7a4028', '#2a120e']);
      x.fillRect(a + 9, 121, q - 18, h);
      x.fillStyle = 'rgba(255,200,150,.35)';
      x.fillRect(a + 9, 121, q - 18, 5);
    }
    x.fillStyle = 'rgba(255,240,214,.8)';
    x.fillRect(0, 10, w, 5);
  },
  // summit stage
  stage(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, 0, h, ['#14102e', '#2f1f5c', '#4a2350']);
    x.fillRect(0, 0, w, h);
    PT.brush(x, 240, [w * 0.12, 0, w * 0.76, h * 0.8], ['#5a3aa0', '#171033', '#7a3a80'], { len: 420, w: 60, a: 0.08 });
    x.save();
    x.beginPath();
    x.rect(0, 0, w, h);
    x.clip();
    const P = [];
    for (let i = 0; i < 46; i++) P.push([w * (0.14 + 0.72 * hash(i * 1.7 + 3)), h * (0.02 + 0.6 * hash(i * 2.9 + 5))]);
    x.strokeStyle = 'rgba(170,190,255,.22)';
    x.lineWidth = 3;
    P.forEach((a, i) =>
      P.forEach((b, j) => {
        if (j > i && Math.hypot(a[0] - b[0], a[1] - b[1]) < 230) {
          x.beginPath();
          x.moveTo(...a);
          x.lineTo(...b);
          x.stroke();
        }
      }),
    );
    P.forEach(([a, b], i) => {
      disc(x, a, b, 8 + 8 * hash(i), 'rgba(190,210,255,.55)');
    });
    x.restore();
    PT.glow(x, w / 2, h * 0.2, 900, 'rgba(140,120,255,.35)');
    text(x, 'AI SUMMIT', w / 2, 250, 190, { align: 'center', sx: 0.74, col: '#fff', stroke: '#1a1038', sw: 18, track: 10 });
    text(x, 'NEW DELHI, 2026', w / 2, 322, 54, { align: 'center', font: 'Trebuchet MS', col: '#ffd98a', track: 8 });
    for (const [a, r] of [
      [0.24, 0.34],
      [0.4, 0.12],
      [0.6, -0.12],
      [0.76, -0.34],
    ]) {
      x.save();
      x.globalCompositeOperation = 'screen';
      x.translate(w * a, -20);
      x.rotate(r);
      x.fillStyle = grad(x, 0, 0, 0, h * 1.1, ['rgba(255,240,205,.5)', 'rgba(255,220,170,0)']);
      x.beginPath();
      x.moveTo(-18, 0);
      x.lineTo(18, 0);
      x.lineTo(180, h * 1.1);
      x.lineTo(-180, h * 1.1);
      x.fill();
      x.restore();
    }
    sets.curtain(x, -40, -20, w * 0.17, h + 40, { n: 9, sw: -46 });
    sets.curtain(x, w * 0.85, -20, w * 0.19, h + 40, { n: 9, sw: 46 });
    sets.curtain(x, -40, -30, w + 80, 120, { n: 34, sw: 0 });
    x.fillStyle = '#120a0c';
    x.fillRect(0, 84, w, 14);
    x.fillStyle = grad(x, 0, 86, 0, 96, ['#ffe9a6', '#b5761f']);
    x.fillRect(0, 86, w, 10);
    for (let i = 0; i < w / 14; i++) {
      x.fillStyle = i % 2 ? '#f0bf58' : '#b5761f';
      x.fillRect(i * 14, 96, 11, 30 + 6 * Math.sin(i * 0.7));
    }
  },
  // flowers and drape along the front of the stage
  garland(x, g, w, h) {
    const y = h * 0.42;
    g.shape('#8a1420', `-20,${y}! ${w + 20},${y}! ${w + 20},${h + 20}! -20,${h + 20}!`, 6);
    for (let i = 0; i < 9; i++) {
      const a = (i * w) / 8.4 - 40;
      g.fill(
        '#c4242e',
        `${a},${y + 40}! ${a + 60},${y + 130} ${a + 120},${y + 160} ${a + 200},${y + 40}! ${a + 130},${y + 230} ${a + 60},${y + 210}`,
      );
      g.line(5, `${a},${y + 44} ${a + 60},${y + 140} ${a + 124},${y + 160} ${a + 200},${y + 44}`, { a: 0.1, b: 0.1 });
    }
    x.fillStyle = '#120a0c';
    x.fillRect(0, y + 14, w, 24);
    x.fillStyle = grad(x, 0, y + 16, 0, y + 36, ['#ffe9a6', '#b5761f']);
    x.fillRect(0, y + 17, w, 18);
    for (let i = 0; i < 70; i++)
      leaf(
        g,
        (hash(i * 1.9) * 1.1 - 0.05) * w,
        y - 30 + 80 * (hash(i * 3.7) - 0.5),
        0.8 + 0.7 * hash(i * 5),
        -Math.PI * hash(i * 7.3),
        ['#3f7a3f', '#2c5c36', '#5a9a4a'][i % 3],
      );
    for (let i = 0; i < 27; i++) {
      const a = ((i + 0.5 + (hash(i * 4) - 0.5) * 0.4) * w) / 27,
        b = y - 14 - 56 * hash(i * 6.1);
      (i % 2 ? rose : lily)(g, a, b, (i % 2 ? 0.95 : 0.72) + 0.2 * hash(i * 8), hash(i * 2.3) * 2);
    }
    for (let i = 0; i < 22; i++) {
      const a = hash(i * 9.1) * w,
        b = y - 70 * hash(i * 3.3) + 10;
      g.oval('#14110f', a, b, 13, 13);
      g.oval(i % 2 ? '#ffd98a' : '#f7b0c4', a, b, 9.5, 9.5);
    }
  },
  // rented: one supercomputer
  colossus(x, g, w, h) {
    PT.sky(x, w, h, ['#070817', '#161a3c', '#33305e', '#6a4a6a'], {
      y1: h * 0.86,
      a: 0.06,
      cols: ['#3a3f7a', '#060714', '#544a84'],
      len: 480,
    });
    PT.strato(x, [-100, h * 0.1, w + 200, h * 0.3], 9, ['#10132c', '#252a56', '#4a4e86'], { w: 70, len: 620, seed: 7, lit: 1 });
    const F = (q, a, b, o) =>
      sets.facade(x, q, a, b, {
        cols: ['#ffb45a', '#ff8a3a', '#ffd98a', '#ff6a3a'],
        dark: '#0a0b1a',
        wall: '#1a1b34',
        gx: 0.3,
        gy: 0.32,
        ...o,
      });
    F(
      [
        [w * 0.3, h * 0.1],
        [w * 0.7, h * 0.1],
        [w * 0.74, h * 0.86],
        [w * 0.26, h * 0.86],
      ],
      26,
      30,
      { lit: 0.3, seed: 3, wall: '#17182f' },
    );
    F(
      [
        [-w * 0.06, -h * 0.2],
        [w * 0.2, h * 0.02],
        [w * 0.23, h * 0.9],
        [-w * 0.06, h * 0.98],
      ],
      14,
      30,
      { lit: 0.32, seed: 1 },
    );
    F(
      [
        [w * 0.8, h * 0.02],
        [w * 1.06, -h * 0.2],
        [w * 1.06, h * 0.98],
        [w * 0.77, h * 0.9],
      ],
      14,
      30,
      { lit: 0.32, seed: 2 },
    );
    F(
      [
        [w * 0.2, h * 0.16],
        [w * 0.26, h * 0.19],
        [w * 0.27, h * 0.88],
        [w * 0.21, h * 0.88],
      ],
      4,
      26,
      { lit: 0.4, seed: 5 },
    );
    F(
      [
        [w * 0.74, h * 0.19],
        [w * 0.8, h * 0.16],
        [w * 0.79, h * 0.88],
        [w * 0.73, h * 0.88],
      ],
      4,
      26,
      { lit: 0.4, seed: 6 },
    );
    x.fillStyle = grad(x, 0, h * 0.84, 0, h, ['#3a2c4c', '#120f22']);
    x.fillRect(0, h * 0.85, w, h * 0.15);
    PT.glow(x, w / 2, h * 0.82, 1000, 'rgba(255,150,80,.3)');
  },
  // balcony over the crowd, burning window behind
  balcony(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, w, 0, ['#2a1826', '#4a2a30', '#2a1018']);
    x.fillRect(0, 0, w, h);
    PT.brush(x, 320, [0, 0, w, h], ['#7a4a48', '#1a0c14', '#54303a'], { ang: 1.57, len: 300, w: 40, a: 0.1 });
    for (const [a, b, s] of [
      [0.05, 0.1, 1],
      [0.21, 0.13, 2],
      [0.37, 0.1, 3],
    ]) {
      x.fillStyle = '#0c0810';
      x.fillRect(w * a - 8, -10, w * b + 16, h * 0.72);
      sets.facade(
        x,
        [
          [w * a, 0],
          [w * (a + b), 0],
          [w * (a + b), h * 0.7],
          [w * a, h * 0.7],
        ],
        9,
        24,
        { lit: 0.26, seed: s, wall: '#171022', dark: '#0d0914', cols: ['#ffb45a', '#ff8a3a', '#ffd98a'], frame: '#0c0810' },
      );
    }
    const cx = 1500,
      cy = 330,
      R = 500;
    disc(x, cx, cy, R + 66, '#120709');
    disc(x, cx, cy, R + 54, grad(x, cx - R, cy, cx + R, cy, ['#8a5240', '#4a2622', '#2a1214']));
    disc(x, cx, cy, R + 14, '#120709');
    x.save();
    x.beginPath();
    x.arc(cx, cy, R, 0, 7);
    x.clip();
    x.fillStyle = rgrad(x, cx, cy, 40, R, ['#fff0b8', '#ffc25a', '#f7852a', '#c8401a']);
    x.fillRect(cx - R, cy - R, R * 2, R * 2);
    for (let i = 0; i < 120; i++) {
      const a = hash(i * 1.7) * 6.28,
        d = R * Math.sqrt(hash(i * 3.1)),
        q = 40 + 70 * hash(i * 5.3);
      x.globalAlpha = 0.34;
      disc(x, cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.9, q, ['#ffd98a', '#e2560f', '#ff9a3c', '#b8300f'][i % 4]);
    }
    x.globalAlpha = 1;
    PT.brush(x, 120, [cx - R, cy - R, R * 2, R * 2], ['#fff0c0', '#d84a14', '#ffb04a'], { len: 200, w: 30, da: 0.3, a: 0.2 });
    x.strokeStyle = '#2a0f0c';
    for (const [q, l] of [
      [R * 0.3, 14],
      [R * 0.66, 12],
      [R - 4, 18],
    ]) {
      x.lineWidth = l;
      x.beginPath();
      x.arc(cx, cy, q, 0, 7);
      x.stroke();
    }
    for (let i = 0; i < 20; i++) {
      const a = (i / 20) * 6.2832;
      x.lineWidth = 11;
      x.beginPath();
      x.moveTo(cx + Math.cos(a) * R * 0.3, cy + Math.sin(a) * R * 0.3);
      x.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
      x.stroke();
    }
    x.restore();
    PT.glow(x, cx, cy, 1100, 'rgba(255,150,60,.34)');
    for (const [a, k] of [
      [0.0, 96],
      [0.165, 74],
      [0.335, 74],
      [0.49, 96],
    ]) {
      flute(x, w * a, k, 0, h * 0.8, ['#1a0e16', '#6a4644', '#a87a66', '#4a2c30', '#1a0c12'], 24);
      x.fillStyle = '#120a0e';
      x.fillRect(w * a - 18, 60, k + 36, 40);
      x.fillStyle = grad(x, w * a, 0, w * a + k, 0, ['#4a2c30', '#c8987a', '#4a2c30']);
      x.fillRect(w * a - 12, 65, k + 24, 30);
    }
    // galleries with people on them
    for (const [y, x0, x1, s] of [
      [h * 0.47, 0, w * 0.47, 1],
      [h * 0.66, 0, w * 0.5, 1.35],
    ]) {
      for (let i = 0; i < 26; i++) {
        const px = x0 + ((i + 0.5 + (hash(i * 3 + s) - 0.5) * 0.7) * (x1 - x0)) / 26,
          k = s * (0.8 + 0.3 * hash(i * 5));
        g.at(px, y, k, 0, () => {
          g.fill('#0d0710', '-20,0! -18,-34 0,-46 18,-34 20,0!');
          g.oval('#0d0710', 0, -56, 12, 14);
          if (hash(i * 7.7 + s) > 0.45) g.line(8, `14,-30 22,-62 ${18 + 8 * hash(i)},-90`, { a: 0, b: 0.2, col: '#0d0710' });
          g.line(2.6, '-12,-62 0,-71 11,-62', { a: 0.2, b: 0.2, col: '#ffb45a' });
        });
      }
      x.fillStyle = '#120a0e';
      x.fillRect(x0, y - 8, x1 - x0, 20);
      x.fillStyle = grad(x, 0, y - 6, 0, y + 8, ['#d8a888', '#6a4040']);
      x.fillRect(x0, y - 5, x1 - x0, 12);
      x.fillStyle = '#3a2028';
      x.fillRect(x0, y + 62 * s, x1 - x0, 12);
      for (let i = 0; i < (x1 - x0) / (30 * s); i++) {
        x.fillStyle = i % 2 ? '#7a504c' : '#4a2c32';
        x.fillRect(x0 + i * 30 * s, y + 10, 12 * s, 54 * s);
      }
    }
    for (const [a, b] of [
      [0.13, 0.4],
      [0.3, 0.42],
      [0.13, 0.59],
      [0.3, 0.6],
    ]) {
      x.fillStyle = '#120a0e';
      x.fillRect(w * a - 4, h * b, 8, 80);
      disc(x, w * a, h * b - 14, 25, '#120a0e');
      disc(x, w * a, h * b - 14, 20, '#fff2c0');
      PT.glow(x, w * a, h * b - 14, 190, 'rgba(255,200,110,.7)');
    }
  },
  // marble balustrade with a red drape (foreground)
  balustrade(x, g, w, h) {
    const S = ['#f0dccb', '#b89484', '#6a4a4c'];
    for (let i = 0; i < 15; i++) {
      const a = 60 + (i * w) / 15;
      g.shape(
        grad(x, a - 34, 0, a + 34, 0, S),
        `${a - 26},96! ${a + 26},96! ${a + 18},130 ${a + 38},190 ${a + 40},230 ${a + 18},276! ${a + 28},300! ${a - 28},300! ${a - 18},276! ${a - 40},230 ${a - 38},190 ${a - 18},130`,
        5,
      );
    }
    g.shape(grad(x, 0, 296, 0, 380, S), `-20,296! ${w + 20},296! ${w + 20},${h + 20}! -20,${h + 20}!`, 6);
    g.shape(grad(x, 0, 30, 0, 104, ['#fff4e4', '#d8b8a4', '#7a5654']), `-20,36! ${w + 20},36! ${w + 20},104! -20,104!`, 6);
    x.fillStyle = 'rgba(255,190,110,.8)';
    x.fillRect(0, 36, w, 7);
    x.fillStyle = 'rgba(60,20,24,.45)';
    x.fillRect(0, 84, w, 6);
    PT.brush(x, 60, [0, 40, w, 50], ['#a87a6a', '#fff0e0'], { len: 200, w: 5, da: 0.1, a: 0.3 });
    const a = w * 0.45,
      b = w * 0.93,
      m = (a + b) / 2,
      D = `${a},70! ${lerp(a, m, 0.5)},240 ${m},286 ${lerp(b, m, 0.5)},240 ${b},70! ${b + 10},150 ${lerp(b, m, 0.35)},330 ${m},400 ${lerp(a, m, 0.35)},330 ${a - 10},150!`;
    g.shape('#c4301e', D, 6);
    g.clip(D, () => {
      for (let i = 0; i < 7; i++) {
        const u = i / 7;
        g.fill(
          i % 2 ? '#7a1610' : '#e85a2a',
          `${lerp(a, m, u * 0.3)},${80 + i * 34}! ${m},${300 + i * 16} ${lerp(b, m, u * 0.3)},${80 + i * 34}! ${m},${318 + i * 16}`,
        );
      }
    });
    for (let i = 0; i < 48; i++) {
      const u = i / 47,
        px = lerp(a - 6, b + 6, u),
        py = 150 + 246 * Math.sin(Math.PI * u) ** 0.8;
      g.line(9, `${px},${py} ${px},${py + 38}`, { a: 0.1, b: 0.3, col: i % 2 ? '#ffd873' : '#c8841f' });
    }
    for (const q of [a, b]) {
      disc(x, q, 76, 47, '#120a0c');
      disc(x, q, 76, 40, grad(x, q - 40, 40, q + 40, 110, GOLD));
      disc(x, q, 76, 25, '#8a5214');
      disc(x, q, 76, 20, '#ffd873');
      g.shape('#d8962c', `${q - 20},120! ${q + 20},120! ${q + 30},230! ${q - 30},230!`, 4);
      for (let i = -2; i < 3; i++) g.line(3, `${q + i * 7},126 ${q + i * 11},228`, { a: 0, b: 0, col: '#8a5214' });
    }
  },
  // above the clouds
  heavens(x, g, w, h) {
    PT.sky(x, w, h, ['#140a34', '#3a1a66', '#8a3a86', '#ff8a6a', '#ffd08a'], {
      y1: h * 0.8,
      a: 0.06,
      cols: ['#5a2a8a', '#12082c', '#c85a8a'],
      len: 560,
    });
    require('./fx').fx.stars(x, 1, { n: 200, seed: 11 });
    x.globalAlpha = 1;
    PT.glow(x, w / 2, h * 0.42, 1150, 'rgba(255,190,130,.75)');
    for (let i = 0; i < 26; i++) {
      const a = (-Math.PI * (i + 0.5)) / 26,
        r0 = 300,
        r1 = 1500;
      x.fillStyle = `rgba(255,226,180,${i % 2 ? 0.07 : 0.15})`;
      x.beginPath();
      x.moveTo(w / 2 + Math.cos(a - 0.03) * r0, h * 0.5 + Math.sin(a - 0.03) * r0);
      x.lineTo(w / 2 + Math.cos(a - 0.06) * r1, h * 0.5 + Math.sin(a - 0.06) * r1);
      x.lineTo(w / 2 + Math.cos(a + 0.06) * r1, h * 0.5 + Math.sin(a + 0.06) * r1);
      x.lineTo(w / 2 + Math.cos(a + 0.03) * r0, h * 0.5 + Math.sin(a + 0.03) * r0);
      x.fill();
    }
    PT.strato(x, [-100, h * 0.06, w + 200, h * 0.24], 9, ['#3a1c5c', '#8a3f86', '#ff9a8a'], { w: 60, len: 640, seed: 3, lit: 1 });
  },
  // sea of clouds, painted on clear cel: far or near
  clouds(x, g, w, h, near = 0) {
    const c = near ? ['#4a2a70', '#a05a98', '#ffb0a0', '#ffe6c8'] : ['#6a3a86', '#c06a9a', '#ffbf9a', '#fff0d0'];
    for (let i = 0; i < 9; i++)
      PT.cumulus(
        x,
        ((i + 0.5 + (hash(i * 3 + near) - 0.5) * 0.5) * w) / 9,
        h * (near ? 0.92 : 0.74),
        w * ((near ? 0.27 : 0.2) + 0.08 * hash(i * 5)),
        h * (near ? 0.3 + 0.14 * hash(i * 7 + near) : 0.44 + 0.3 * hash(i * 7 + near)),
        { seed: i * 3 + near * 53, cols: c, lx: 0, ly: -0.9, n: 40 },
      );
    if (near)
      for (let i = 0; i < 12; i++)
        PT.cumulus(x, ((i + 0.5) * w) / 12, h * 1.02, w * (0.17 + 0.05 * hash(i * 3.1)), h * (0.42 + 0.2 * hash(i * 9.1)), {
          seed: i * 5 + 91,
          cols: c,
          lx: 0,
          ly: -0.9,
          n: 44,
        });
    x.fillStyle = grad(x, 0, h * 0.6, 0, h, [near ? 'rgba(74,42,112,0)' : 'rgba(106,58,134,0)', near ? '#4a2a70' : '#6a3a86']);
    x.fillRect(0, h * 0.6, w, h * 0.4);
  },
  // sunset for the richest man on the hill
  sunset(x, g, w, h) {
    PT.sky(x, w, h, ['#3a1450', '#a02c5a', '#ff6a3c', '#ffc25a', '#fff0b0'], {
      y1: h * 0.82,
      a: 0.06,
      cols: ['#d8406a', '#5a1a5c', '#ffa04a'],
      len: 620,
    });
    disc(x, w / 2, h * 0.46, 330, 'rgba(255,240,180,.35)');
    disc(x, w / 2, h * 0.46, 290, '#fff3c0');
    PT.glow(x, w / 2, h * 0.46, 1100, 'rgba(255,200,100,.7)');
    PT.strato(x, [-100, h * 0.08, w + 200, h * 0.5], 16, ['#7a1f56', '#d8485a', '#ffc27a'], { w: 54, len: 760, seed: 6, lit: 1 });
    PT.city(x, h * 0.84, w, { n: 34, h0: 40, h1: 190, cols: ['#5a1a4a', '#4a1444', '#6a2050'], lit: 0.3, cell: 12, seed: 9 });
    x.fillStyle = grad(x, 0, h * 0.84, 0, h, ['#5a1a4a', '#260a2c']);
    x.fillRect(0, h * 0.84 - 2, w, h * 0.16 + 4);
  },
});
module.exports = { sets };
