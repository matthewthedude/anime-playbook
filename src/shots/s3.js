// Episode 1, part two: one neuron, the press, the winter, the man who stayed.
const { Ink, lerp, clamp, smooth, hash, ease } = require('../ink');
const { W, H, still, cel, cam, grad, rgrad, text, width, shake } = require('../stage');
const { fx, T2 } = require('../fx');
const { sets } = require('../sets');
const PT = require('../paint');
const card = require('../cards');
const pr = require('../cast/props');
const Rb = require('../cast/robot'),
  Hn = require('../cast/hinton');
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
// clue icons
const icon = [
  g => {
    for (const m of [-1, 1]) {
      g.shape('#e8883a', `${m * 16},50! ${m * 34},-60! ${m * 96},40! ${m * 80},66! ${m * 20},66!`, 6);
      g.fill('#f0b49a', `${m * 34},36! ${m * 42},-24! ${m * 74},36!`);
    }
  },
  g => {
    g.fill('#d06a62', '-22,-16! 22,-16! 0,10!');
    g.line(6, '0,10 -8,30 -30,34');
    g.line(6, '0,10 8,30 30,34');
    for (const m of [-1, 1]) for (const q of [-20, 4, 28]) g.line(6, `${m * 40},${q * 0.5} ${m * 104},${q}`, { a: 0.05, b: 0.7 });
  },
  g => {
    g.shape('#8a6a4c', '-86,-30! -60,-54 -20,-50 10,-30 60,-18! 72,-6 60,10! 14,14 0,20 40,34 58,36! 44,54 0,56 -50,44 -86,20!', 6);
    g.oval(g.ink, 62, -10, 11, 9);
    g.oval(g.ink, -10, -22, 6, 7);
    g.shape('#5c4330', '-70,-50! -40,-44 -30,0 -50,24 -74,6', 5);
    for (const q of ['82,-34 104,-50', '92,4 118,4', '82,40 102,56']) g.line(7, q, { a: 0, b: 0.6 });
  },
];
// reporters seen from behind
function crowd(g, t, { still: st = 0, flash = 0, cam: cm = 1, y = 1080, col = ['#1d1413', '#2a1c19'] } = {}) {
  for (let r = 0; r < 2; r++)
    for (let i = 0; i < 11; i++) {
      const x = -40 + i * 200 + (r ? 0 : 100),
        yy = y - 10 + r * 66 + (st ? 0 : Math.sin(t * 7 + i * 2 + r) * 6),
        k = 1 + r * 0.22,
        c = col[(i + r) % 2];
      g.c.save();
      g.c.translate(x, yy);
      g.c.scale(k, k);
      g.shape(c, '-96,80! -90,-6 -58,-38 -30,-46! -28,-66 28,-66 30,-46! 58,-38 90,-6 96,80!', 4);
      g.shape(c, '-40,-104 -44,-76 -30,-48 0,-40 30,-48 44,-76 40,-104', 4);
      if (hash(i * 3.7 + r) > 0.28) {
        g.shape(c, '-74,-104! -40,-118 0,-122 40,-118 74,-104! 40,-96 0,-92 -40,-96', 4);
        g.shape(c, '-44,-116! -40,-158 -18,-166 0,-158 20,-166 40,-156 44,-116! 0,-108', 4);
        g.line(7, '-43,-118 0,-110 43,-118', { a: 0, b: 0, col: '#4a2a22' });
      } else g.shape(c, '-46,-90! -48,-130 -20,-152 16,-152 46,-130 46,-90! 30,-60 -30,-60', 4);
      if (cm && hash(i * 5.1 + r * 2) > 0.62) {
        g.shape('#30303a', '52,-150! 128,-150! 128,-96! 52,-96!', 4);
        g.oval('#8f959c', 90, -176, 24, 24);
        g.oval(flash && hash(Math.floor(t * 8) * 1.7 + i) > 0.6 ? '#fff' : '#c9ced4', 90, -176, 18, 18);
      }
      g.c.restore();
    }
}
const flashes = (x, t, n = 3, y = [760, 960]) => {
  for (let i = 0; i < n; i++) {
    const k = Math.floor(t * 9 + i * 0.37),
      a = hash(k * 3.3 + i * 7),
      u = (t * 9 + i * 0.37) % 1;
    if (hash(k * 1.9 + i) > 0.45) {
      const px = 80 + a * (W - 160),
        py = lerp(y[0], y[1], hash(k * 5.1 + i));
      PT.glow(x, px, py, 260 * (1 - u), 'rgba(255,255,255,.95)');
      fx.star(x, px, py, 150 * (1 - u), '#fff', a, 0.06);
    }
  }
};
function crow(x, px, py, s, t) {
  const g = new Ink(x),
    f = Math.sin(t * 9);
  x.save();
  x.translate(px, py);
  x.scale(s, s);
  g.shape('#17141c', '-90,6! -50,-16 10,-26 60,-22 84,-10! 104,-6! 84,6 40,22 -20,20 -60,16 -110,24!', 4);
  g.shape('#e2a52c', '84,-10! 116,-4! 84,4!', 3);
  g.oval('#fff', 66, -12, 5, 5);
  g.oval('#17141c', 67, -12, 2.4, 2.4);
  g.shape('#241f2b', `20,-14! 0,${-70 * f} -40,${-104 * f}! -56,${-60 * f}! -60,${-76 * f}! -70,${-34 * f}! -40,4!`, 4);
  x.restore();
}
// front page that lands on the pile
const PAPER = {};
function paper(x, head, sub, s = 1) {
  const key = 'np' + head,
    c = still(key, 900, 1120, (c, g) => {
      c.fillStyle = '#e9e0c9';
      c.fillRect(0, 0, 900, 1120);
      PT.brush(c, 140, [0, 0, 900, 1120], ['#c9b990', '#fff8e6', '#b5a47c'], { len: 200, w: 40, a: 0.08 });
      const T = (q, y, z, o = {}) => text(c, q, 450, y, z, { align: 'center', col: '#1b1613', font: 'Times New Roman', ...o });
      T('THE DAILY FUTURE', 104, 92, { sx: 0.86, font: 'Times New Roman' });
      c.fillStyle = '#1b1613';
      c.fillRect(40, 128, 820, 5);
      c.fillRect(40, 138, 820, 2);
      T('JULY 8, 1958   ·   FIVE CENTS   ·   LATE CITY EDITION', 170, 25, { w: 400 });
      c.fillRect(40, 186, 820, 3);
      const L = head.split('|'),
        z = L.length > 1 ? 172 : 250;
      L.forEach((q, i) => {
        const w0 = width(c, q, z);
        T(q, 186 + z * 0.92 + i * z * 0.92, z, { sx: Math.min(1, 800 / w0) });
      });
      const y0 = 214 + z * 0.92 * L.length + 24;
      T(sub, y0 + 24, 40, { italic: true, w: 400 });
      const py = y0 + 54,
        ph = 1060 - py;
      c.fillStyle = '#6d655a';
      c.fillRect(250, py, 400, ph);
      c.save();
      c.beginPath();
      c.rect(250, py, 400, ph);
      c.clip();
      c.fillStyle = '#b5ab98';
      for (let i = 0; i < 12; i++) {
        c.save();
        c.translate(450, py + ph * 0.5);
        c.rotate((i / 6) * Math.PI);
        c.beginPath();
        c.moveTo(0, 0);
        c.lineTo(600, -60);
        c.lineTo(600, 60);
        c.fill();
        c.restore();
      }
      const k = ph / 1300;
      robot(g, 450, py + ph + 260 * k, k * 1.05, {
        t: 0,
        armL: [130, 20],
        armR: [130, 20],
        pal: { a: '#e8e0cf', aS: '#8a8174', b: '#a89c88', bS: '#5a5145', bL: '#d8cfbd' },
        wires: 0,
      });
      c.globalCompositeOperation = 'color';
      c.fillStyle = '#8a8070';
      c.fillRect(250, py, 400, ph);
      c.restore();
      c.lineWidth = 4;
      c.strokeStyle = '#1b1613';
      c.strokeRect(250, py, 400, ph);
      c.fillStyle = 'rgba(27,22,19,.55)';
      for (const cx of [48, 668])
        for (let i = 0; i < Math.floor(ph / 15); i++) c.fillRect(cx, py + i * 15, 184 * (hash(i * 3 + cx) > 0.86 ? 0.55 : 1), 6);
    });
  x.save();
  x.scale(s, s);
  x.shadowColor = 'rgba(0,0,0,.55)';
  x.shadowBlur = 40;
  x.shadowOffsetY = 16;
  x.drawImage(c, -450, -560);
  x.restore();
}
const press = (x, k, z = 1, y = H / 2) => {
  x.save();
  cam(x, { z, y });
  x.drawImage(still('press', 2000, 1130, sets.press), -40, -25);
  x.restore();
};
module.exports = add => {
  add(
    'neuron',
    {
      look: { bloom: 0.34, vig: 0.45 },
      cues: k => [
        { s: 'servo', at: 0.15, v: 0.4 },
        { s: 'ding', at: k.w('L07', 8), v: 0.5 },
        { s: 'ding', at: k.w('L07', 10), v: 0.55, rate: 1.12 },
        { s: 'flag', at: k.w('L07', 13) - 0.04, v: 0.7 },
        { s: 'buzzer', at: k.w('L07', 14), v: 0.3 },
        { s: 'flag', at: k.w('L07', 15) - 0.04, v: 0.7 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        w = n => k.word('L07', n),
        A = w(8),
        B = w(10),
        Y = w(13),
        C = w(14),
        N = w(15),
        z = lerp(1.5, 1, ease.io((t - 1.35) / 0.6)),
        cx = lerp(1330, W / 2, ease.io((t - 1.35) / 0.6)),
        cy = lerp(520, H / 2, ease.io((t - 1.35) / 0.6));
      x.save();
      cam(x, { z: lerp(1, 1.03, t / k.d) * lerp(1.2, 1, ease.io((t - 1.35) / 0.6)) });
      x.drawImage(still('machine', 2000, 1130, sets.machine), -40, -25);
      x.restore();
      PT.beam(x, 1440, -60, 60, 1440, 1000, 330, 'rgba(255,240,200,1)', 0.5);
      const lit = [A > 0 && C < 0, B > 0 && C < 0, C > 0.02],
        sum = C > 0.16 ? -4 : B > 0.22 ? 5 : A > 0.22 ? 3 : 0,
        WT = [16, 11, 24],
        COL = ['#ffd23f', '#ffd23f', '#ff4f3c'],
        ys = [215, 505, 795],
        yes = Y > -0.04 && N < -0.04,
        no = N > -0.04,
        v = C > 0.16 ? 0.06 : B > 0.22 ? 1 : A > 0.22 ? 0.72 : 0.4;
      x.save();
      cam(x, { z, x: cx, y: cy });
      const X0 = 505,
        sx = 905,
        sy = 470;
      if (t > 1.6)
        ys.forEach((y, i) => {
          const p = [
            [X0, y, 0],
            [X0 + 120, y + 10, 0],
            [sx - 210, lerp(y, sy, 0.8), 0],
            [sx - 118, sy + (i - 1) * 46, 0],
          ];
          g.line(WT[i] + 10, p, { a: 0, b: 0, col: '#0a0f12' });
          g.line(WT[i], p, { a: 0, b: 0, col: lit[i] ? COL[i] : '#4c5c60' });
          const u0 = [A, B, C][i],
            u = u0 / 0.22;
          if (u > 0 && u < 1.1) {
            const a = clamp(u),
              q =
                a < 0.33
                  ? [lerp(p[0][0], p[1][0], a * 3), lerp(p[0][1], p[1][1], a * 3)]
                  : a < 0.75
                    ? [lerp(p[1][0], p[2][0], (a - 0.33) / 0.42), lerp(p[1][1], p[2][1], (a - 0.33) / 0.42)]
                    : [lerp(p[2][0], p[3][0], (a - 0.75) * 4), lerp(p[2][1], p[3][1], (a - 0.75) * 4)];
            PT.glow(x, q[0], q[1], 120, i === 2 ? 'rgba(255,90,60,1)' : 'rgba(255,230,120,1)');
            g.oval('#fff', q[0], q[1], 17, 17);
          }
        });
      if (t > 1.6) {
        const o = [
          [sx + 118, sy, 0],
          [sx + 190, sy - 20, 0],
          [1190, 430, 0],
          [1262, 470, 0],
        ];
        g.line(26, o, { a: 0, b: 0, col: '#0a0f12' });
        g.line(15, o, { a: 0, b: 0, col: yes || (B > 0.22 && C < 0.16) ? '#ffd23f' : no || C > 0.16 ? '#ff4f3c' : '#4c5c60' });
      }
      x.restore();
      cel(x, { rim: [{ col: '#d8fff4', dx: 4, dy: 5, a: 0.8 }] }, (g2, c) => {
        cam(c, { z, x: cx, y: cy });
        ys.forEach((y, i) => {
          const pop = ease.back((t - 1.3 - i * 0.12) / 0.3);
          if (t < 1.3 + i * 0.12) return;
          at(
            g2,
            300,
            y,
            pop,
            () => {
              pr.photo(g2, 330, 236, lit[i] ? '#fff2c4' : '#93a9a8', () => {
                c.save();
                c.translate(0, -14);
                icon[i](g2);
                c.restore();
              });
              text(c, ['EARS', 'WHISKERS', 'BARKS'][i], 0, 86, 40, { font: 'Trebuchet MS', align: 'center', col: '#17110c' });
            },
            (i - 1) * 0.025,
          );
          g2.oval(g2.ink, X0, y, 36, 36);
          g2.oval(lit[i] ? COL[i] : '#54666a', X0, y, 29, 29);
          g2.oval('rgba(255,255,255,.7)', X0 - 9, y - 10, 9, 7);
          text(c, ['+3', '+2', '−9'][i], X0 + 92, i ? y - 40 : y + 78, 60, {
            font: 'Trebuchet MS',
            align: 'center',
            col: i === 2 ? '#ff8a78' : '#ffe38a',
            stroke: '#0a0f12',
            sw: 10,
          });
        });
        if (t > 1.6)
          at(
            g2,
            sx,
            sy,
            ease.back((t - 1.6) / 0.3) *
              (1 + 0.08 * Math.max(0, 1 - Math.min(...[A - 0.22, B - 0.22, C - 0.16].filter(q => q > 0).concat(9)) * 6)),
            () => {
              g2.shape('#c0923f', '-124,-104! 124,-104! 134,104! -134,104!', 7);
              g2.fill('#6d4a25', '-124,74! 130,74! 134,104! -134,104!');
              g2.shape('#1b0f0a', '-98,-76! 98,-76! 100,52! -100,52!', 5);
              c.shadowColor = '#ff7a2a';
              c.shadowBlur = 30;
              text(c, (sum > 0 ? '+' : sum < 0 ? '−' : '') + Math.abs(sum), 0, 34, 122, { font: 'Menlo', align: 'center', col: '#ffb45a' });
              c.shadowBlur = 0;
              text(c, 'SUM', 0, 98, 25, { font: 'Trebuchet MS', align: 'center', col: '#ffe9b8' });
            },
          );
        const a = yes ? ease.back((Y + 0.04) / 0.2) : 0,
          b = no ? ease.back((N + 0.04) / 0.2) : 0;
        robot(g2, 1440, 1004, 0.56, {
          t: tt,
          look: t < 1.3 ? [Math.sin(tt * 3) * 0.4, 0] : [-1, yes || no ? 0.1 : -0.1 + Math.sin(tt * 2) * 0.2],
          bob: 0.8,
          dials: [v, v * 0.9 + 0.05, v * 0.8 + 0.1],
          armL: a ? [lerp(14, 158, a), 10] : [14, 0],
          armR: b ? [lerp(14, 158, b), 10] : [14, 0],
          flagL: a > 0.2 ? { text: 'YES', col: '#2f9e57', dir: -1 } : 0,
          flagR: b > 0.2 ? { text: 'NO', col: '#d8352a' } : 0,
          pop: yes || no ? 0.2 * Math.max(0, 1 - (yes ? Y : N) * 5) : 0,
          eye: yes ? 'happy' : 'lens',
          lid: t > 0.9 && t < 1.02 ? 0.9 : 0,
          nod: no ? Math.sin(N * 22) * 0.05 * Math.exp(-N * 3) : 0,
        });
      });
      if (t > 1.75) {
        const u = ease.back((t - 1.75) / 0.25);
        x.save();
        x.translate(760, 92);
        x.scale(u, u);
        const s = 'IS IT A CAT?',
          wd = width(x, s, 84) * 0.8 + 90;
        x.fillStyle = '#0a0f12';
        x.fillRect(-wd / 2 - 7, -65, wd + 14, 128);
        x.fillStyle = '#f3e6c8';
        x.fillRect(-wd / 2, -58, wd, 114);
        text(x, s, 0, 28, 84, { sx: 0.8, align: 'center', col: '#1b1613' });
        x.restore();
      }
      if (t > 0.25 && t < 1.45) {
        const u = ease.expo((t - 0.25) / 0.2) * clamp((1.45 - t) / 0.1);
        x.save();
        x.globalAlpha = u;
        g.line(7, '690,330 780,330 860,390', { a: 0, b: 0.1, col: '#fff' });
        text(x, '1 NEURON', 676, 372, 150, { sx: 0.7, align: 'right', stroke: '#0d0909', sw: 14 });
        x.restore();
      }
    },
  );
  add(
    'papers',
    {
      look: { bloom: 0.15, vig: 0.35, grain: 0.045 },
      cues: k => [
        { s: 'news_spin', at: 0, v: 0.7 },
        { s: 'slam', at: 0.3, v: 0.5 },
        { s: 'slam', at: k.w('L08', 6), v: 0.7 },
        { s: 'slam', at: k.w('L08', 7), v: 0.7 },
        { s: 'slam', at: k.w('L08', 10), v: 0.9 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t);
      x.fillStyle = grad(x, 0, 0, W, H, ['#3a2418', '#6a452c', '#2a1810']);
      x.fillRect(0, 0, W, H);
      PT.floor(x, 0, W, H, { n: 12, cols: ['#6a452c', '#5a3a24'], line: '#2a1810', vy: -4000, spread: 1.2 });
      const q = shake(
        t,
        7 *
          Math.max(
            0,
            ...[0.3, 6, 7, 10].map((n, i) => {
              const u = i ? k.word('L08', n) : t - n;
              return u > 0 ? Math.exp(-u * 14) : 0;
            }),
          ),
      );
      x.translate(q[0], q[1]);
      const L = [
        [-9, t / 0.3, 'MACHINE|LEARNS BY ITSELF', 'the Navy expects great things', 960, 560, 0.06, 7],
        [0, k.word('L08', 6) / 0.16 + 1, 'IT WILL|WALK', 'cobblers celebrate', 520, 590, -0.13, 1],
        [0, k.word('L08', 7) / 0.16 + 1, 'IT WILL|TALK', 'and reproduce itself, says report', 1430, 570, 0.12, -1],
        [0, k.word('L08', 10) / 0.18 + 1, 'IT WILL BE|CONSCIOUS', '“of its existence”', 960, 560, -0.03, 0.6],
      ];
      for (const [, u, h, s, px, py, r, sp] of L) {
        if (u <= 0) continue;
        const a = clamp(u),
          z = lerp(sp > 5 ? 0.02 : 2.4, 1, sp > 5 ? a : ease.in(a));
        x.save();
        x.globalAlpha = clamp(a * 3);
        x.translate(px, py);
        x.rotate(r + (1 - a) * sp * (sp > 5 ? 1 : 0.5));
        paper(x, h, s, 0.92 * z);
        x.restore();
      }
      if (k.word('L08', 10) > 0.15) card.tag(x, k.word('L08', 10) - 0.15, 'a real claim from 1958', { px: W - 610, y: 70 });
    },
  );
  add(
    'left',
    {
      look: { bloom: 0.4, vig: 0.5 },
      cues: k => [
        { s: 'flash', at: 0.05, v: 0.4 },
        { s: 'flag', at: k.at('L09'), v: 0.8 },
        { s: 'choir_hit', at: k.at('L09'), v: 0.7 },
        { s: 'flash', at: k.at('L09') + 0.1, v: 0.6 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        u = k.at('L09'),
        a = ease.back(u / 0.18),
        q = u > 0 ? shake(t, 10 * Math.exp(-u * 8)) : [0, 0];
      x.translate(q[0], q[1]);
      press(x, k, u > 0 ? 1.34 : 1.2, 520);
      if (u > 0) fx.focus(x, t, { cx: W / 2, cy: 520, r0: 560, n: 110, col: 'rgba(255,240,200,.85)', w: 18 });
      cel(x, { rim: [{ col: '#fff1cf', dx: 0, dy: 7 }], glow: u > 0 ? ['rgba(255,230,160,.8)', 60] : null }, g2 =>
        robot(g2, 985, 1090, 0.73, {
          t: tt,
          look: [0, 0],
          armL: u > 0 ? [lerp(10, 160, a), 6] : [10, -8 * Math.abs(Math.sin(tt * 14))],
          armR: u > 0 ? [60, 50] : [10, 0],
          flagL: u > 0 ? { text: 'LEFT', col: '#d8352a', dir: -1 } : 0,
          talk: u > 0 && u < 0.5 ? 0.5 + 0.5 * Math.sin(tt * 40) : 0,
          squash: u > 0 ? -0.05 * Math.exp(-u * 9) : 0.05 * smooth(0, 0.28, t),
          pop: u > 0 ? 0.5 * Math.exp(-u * 6) : 0,
          dials: u > 0 ? [1, 1, 1] : [0.2, 0.3, 0.2],
        }),
      );
      cel(x, {}, g2 => crowd(g2, tt, { flash: 1 }));
      flashes(x, t, u > 0 ? 6 : 3);
    },
  );
  add(
    'silence',
    {
      look: { bloom: 0.25, vig: 0.55 },
      cues: k => [
        { s: 'cough', at: 0.32, v: 0.35 },
        { s: 'crow', at: 0.5, v: 0.5 },
        { s: 'crow', at: 1.5, v: 0.35 },
        { s: 'flag', at: k.w('L10', 5), v: 0.5 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        r = k.word('L10', 5),
        a = ease.back(r / 0.2);
      press(x, k, lerp(1.0, 1.05, t / k.d));
      cel(x, { rim: [{ col: '#fff1cf', dx: 0, dy: 5 }] }, g2 =>
        robot(g2, 960, 925, 0.47, {
          t: tt,
          eye: 'happy',
          armL: [lerp(160, 14, r > 0 ? clamp(r / 0.15) : 0), 6],
          armR: r > 0 ? [lerp(20, 160, a), 6] : [20, 20],
          flagL: r < 0.02 ? { text: 'LEFT', col: '#d8352a', dir: -1 } : 0,
          flagR: r > 0 ? { text: 'RIGHT', col: '#2f6fd8' } : 0,
          dials: [1, 1, 1],
        }),
      );
      x.fillStyle = 'rgba(10,6,20,.28)';
      x.fillRect(0, 0, W, H);
      cel(x, {}, g2 => crowd(g2, 0, { still: 1, y: 1090 }));
      const u = (t - 0.45) / 2.3;
      if (u > 0 && u < 1) {
        const px = lerp(-140, W + 200, u),
          py = 188 + Math.sin(tt * 5) * 10;
        crow(x, px, py, 0.85, tt);
        for (let i = 1; i < 7; i++) {
          if (px - 110 - i * 62 < 60) continue;
          new Ink(x).oval('#17141c', px - 100 - i * 62, py + 4 + Math.sin(tt * 5 - i * 0.4) * 10, 10, 10);
          new Ink(x).oval('#fff', px - 100 - i * 62, py + 4 + Math.sin(tt * 5 - i * 0.4) * 10, 6.4, 6.4);
        }
      }
    },
  );
  add(
    'winter',
    {
      look: { bloom: 0.45, vig: 0.5 },
      cues: k => [
        { s: 'wind_loop', at: 0, v: 0.55, dur: 5 },
        { s: 'neon_buzz', at: 0, v: 0.4 },
        { s: 'power_down', at: k.w('L11', 2) + 0.12, v: 0.8 },
        { s: 'power_down', at: k.w('L11', 3), v: 1 },
        { s: 'snow_thud', at: k.w('L11', 3) + 0.5, v: 0.9 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        h1 = k.word('L11', 2) - 0.12,
        h2 = k.word('L11', 3),
        on =
          h1 < 0
            ? hash(Math.floor(t * 20)) > 0.06
              ? 1
              : 0.5
            : h2 < 0
              ? h1 < 0.34
                ? 0
                : hash(Math.floor(t * 24) * 3) > 0.45
                  ? 0.85
                  : 0.1
              : 0,
        z = lerp(1, 1.09, ease.io(t / k.d));
      x.save();
      cam(x, { z, x: 985, y: 560 });
      x.drawImage(still('ruin', 2000, 1130, sets.ruin), -40, -25);
      const fall = h2 > 0.06 ? Math.min(1, ((h2 - 0.06) / 0.42) ** 2) : 0,
        bn = h2 > 0.5 ? Math.exp(-(h2 - 0.5) * 9) * Math.abs(Math.sin((h2 - 0.5) * 18)) * 16 : 0,
        tilt = h1 > 0 ? -0.09 * clamp(h1 / 0.1) - fall * 0.12 : 0;
      x.save();
      x.translate(960, lerp(230, 742, fall) - bn);
      x.rotate(tilt);
      const wd = width(x, 'AI FUNDING', 176, { font: 'Futura' }) + 110;
      if (!fall) {
        g.line(5, `${-wd / 2 + 60},-84 ${-wd / 2 + 40},-330`, { a: 0, b: 0 });
        g.line(5, `${wd / 2 - 60},-84 ${wd / 2 - 40},-330`, { a: 0, b: 0 });
      }
      g.shape('#2a2550', `${-wd / 2},-92! ${wd / 2},-92! ${wd / 2},92! ${-wd / 2},92!`, 7);
      x.save();
      if (on) {
        x.shadowColor = '#ff3f7a';
        x.shadowBlur = 60 * on;
      }
      text(x, 'AI FUNDING', 0, 62, 176, {
        font: 'Futura',
        align: 'center',
        col: on ? `rgba(255,${Math.round(150 + 90 * on)},${Math.round(190 + 50 * on)},1)` : '#4a4478',
        stroke: on ? `rgba(255,60,120,${on})` : '#1d1a3e',
        sw: 9,
      });
      x.restore();
      x.restore();
      if (on) PT.glow(x, 960, 260, 760, `rgba(255,70,140,${0.5 * on})`);
      if (h1 > 0 && h1 < 0.3)
        for (let i = 0; i < 14; i++) {
          const a = hash(i) * 6.28,
            r = 60 + h1 * 900 * hash(i * 3);
          fx.star(x, 1300 + Math.cos(a) * r, 220 + Math.sin(a) * r * 0.6 + h1 * h1 * 900, 18, '#ffe9a0', a, 0.2);
        }
      if (fall === 1 && h2 < 1.6)
        fx.smoke(x, 960, 800, h2 - 0.47, { n: 16, r: 90, col: '#f4f5fd', sh: '#c3c4ea', ink: 'rgba(0,0,0,0)', spread: 620, life: 1 });
      // the machine, forgotten
      x.restore();
      cel(x, { rim: [{ col: '#ffd3d8', dx: 5, dy: 4 }], tint: ['rgba(70,64,150,.38)'] }, (g2, c) => {
        cam(c, { z, x: 985, y: 560 });
        at(g2, 1440, 930, 0.54, () => {
          c.translate(-558, -1130);
          Rb.draw(g2, {
            t: tt,
            legs: 0,
            eye: 'lens',
            lid: lerp(0.3, 0.62, smooth(0, 3, t)),
            look: [-0.5, t < 1.2 ? -0.7 : 0.5],
            armL: [26, 40],
            armR: [18, 6],
            nod: 0.05 + 0.02 * Math.sin(tt * 2),
            dials: [0.1, 0.05, 0.1],
          });
          Rb.sitLegs(g2);
          g2.shape(
            '#f2f5fb',
            '330,250! 340,196 420,120 500,88 560,60 640,84 720,130 780,200 800,262! 740,230 700,262 640,218 580,250 520,212 450,250 400,222',
            5,
          );
        });
        g2.shape('#6a4a34', '1010,700! 1030,700! 1036,980! 1012,980!', 4);
        at(
          g2,
          1022,
          720,
          1,
          () => {
            g2.shape('#c9a274', '-176,-70! 168,-84! 180,66! -168,78!', 5);
            text(c, 'WILL THINK', 0, -10, 58, { font: 'Marker Felt', align: 'center', col: '#241a14', rot: -0.04 });
            text(c, 'FOR FOOD', 2, 50, 58, { font: 'Marker Felt', align: 'center', col: '#241a14', rot: -0.04 });
          },
          -0.05,
        );
        g2.shape(
          '#dfe2f6',
          '820,1110! 880,1010 960,960 1040,930 1150,948 1230,916 1330,940 1430,918 1560,940 1690,906 1790,950 1880,1040 1930,1110!',
          0,
        );
      });
      if (h1 > 0)
        [
          ['1974', h1, 770],
          ['1987', h2, 1100],
        ].forEach(([s, u, px]) => {
          if (u > 0) {
            const a = clamp(u / 0.1);
            x.save();
            x.translate(px, 500);
            const q = lerp(1.8, 1, ease.in(a));
            x.scale(q, q);
            text(x, s, 0, 0, 130, { sx: 0.7, align: 'center', a, col: '#e8f1ff', stroke: '#1d1a4a', sw: 16 });
            x.restore();
          }
        });
      fx.snow(x, t, { n: Math.round(lerp(90, 260, clamp((t - 1.5) / 2))), wind: lerp(200, 900, clamp((t - 1.5) / 2)), fall: 240, s: 1.7 });
    },
  );
  add(
    'hinton',
    {
      look: { bloom: 0.5, vig: 0.5 },
      cues: [
        { s: 'wind_loop', at: 0, v: 0.8, dur: 2.4 },
        { s: 'whoosh', at: 0.5, v: 0.5 },
        { s: 'slam', at: 0.62, v: 0.7 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        z = lerp(1.0, 1.08, ease.io(t / k.d));
      x.save();
      cam(x, { z: lerp(1.02, 1.05, t / k.d) });
      x.drawImage(still('peaks', 2000, 1130, sets.peaks), -40 - t * 12, -25);
      x.restore();
      fx.snow(x, t, { n: 200, wind: -1500, fall: 300, s: 1.3, seed: 4, a: 0.7 });
      PT.glow(x, 1430, 700, 900, 'rgba(255,170,70,.75)');
      cel(
        x,
        {
          rim: [
            { col: '#ffca6a', dx: -6, dy: 2 },
            { col: '#9fbcf0', dx: 5, dy: 6, a: 0.7 },
          ],
        },
        (g2, c) => {
          cam(c, { z, y: H / 2 });
          const st = Math.sin(tt * 3.6);
          c.translate(330, 60 + Math.abs(st) * 12);
          c.rotate(st * 0.008);
          c.scale(1.02, 1.02);
          Hn.draw(g2, { t: tt, wind: 1.3 });
        },
      );
      fx.snow(x, t, { n: 150, wind: -2300, fall: 420, s: 2.6, seed: 9 });
      card.name(x, t - 0.55, 'HINTON', 'everyone quit. he didn’t.', { y: 800, size: 230 });
    },
  );
};

module.exports.crow = crow;
