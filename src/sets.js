// Painted backgrounds. Each is painted once with loose brush strokes, then the camera moves over it.
const { Ink, lerp, clamp, smooth, hash } = require('./ink');
const { W, H, grad, rgrad, text } = require('./stage');
const brush = (x, n, area, cols, { len = 160, w = 26, ang = 0, da = 0.5, a = 0.06, seed = 1 } = {}) => {
  x.save();
  x.lineCap = 'round';
  for (let i = 0; i < n; i++) {
    const px = area[0] + area[2] * hash(i * 1.3 + seed),
      py = area[1] + area[3] * hash(i * 2.7 + seed * 3),
      r = ang + (hash(i * 3.1 + seed) - 0.5) * 2 * da,
      L = len * (0.4 + hash(i * 4.3 + seed));
    x.globalAlpha = a * (0.4 + hash(i * 5.9));
    x.strokeStyle = cols[Math.floor(hash(i * 7.7 + seed) * cols.length)];
    x.lineWidth = w * (0.3 + hash(i * 6.1));
    x.beginPath();
    x.moveTo(px, py);
    x.quadraticCurveTo(
      px + Math.cos(r) * L * 0.5 + (hash(i) - 0.5) * 30,
      py + Math.sin(r) * L * 0.5 + (hash(i + 2) - 0.5) * 30,
      px + Math.cos(r) * L,
      py + Math.sin(r) * L,
    );
    x.stroke();
  }
  x.restore();
};
const sets = {
  // throne hall with a burning rose window; cx, cy = centre of the window
  hall(x, g, w, h, cx = w * 0.5, cy = h * 0.4) {
    x.fillStyle = grad(x, 0, 0, 0, h, ['#2a0f0c', '#4a1a10', '#1a0909']);
    x.fillRect(0, 0, w, h);
    brush(x, 500, [0, 0, w, h], ['#6e2814', '#1a0808', '#8a3618', '#2c100c'], { ang: 1.57, len: 260, w: 40, a: 0.09 });
    const lead = '#160706',
      C = ['#ffb347', '#ff932e', '#f3701b', '#ffd27a', '#e2560f', '#ffc25e'],
      cell = (r0, r1, n, off, k) => {
        for (let i = 0; i < n; i++) {
          const a0 = ((i + off) / n) * 6.2832,
            a1 = ((i + 1 + off) / n) * 6.2832,
            am = (a0 + a1) / 2;
          x.beginPath();
          x.moveTo(cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0);
          x.lineTo(cx + Math.cos(a0) * r1, cy + Math.sin(a0) * r1);
          x.quadraticCurveTo(cx + Math.cos(am) * r1 * 1.13, cy + Math.sin(am) * r1 * 1.13, cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1);
          x.lineTo(cx + Math.cos(a1) * r0, cy + Math.sin(a1) * r0);
          x.closePath();
          x.fillStyle = C[Math.floor(hash(i * 3.7 + k * 11) * C.length)];
          x.fill();
          x.lineWidth = 9;
          x.strokeStyle = lead;
          x.stroke();
        }
      };
    x.fillStyle = lead;
    x.beginPath();
    x.arc(cx, cy, 640, 0, 7);
    x.fill();
    cell(420, 560, 32, 0.5, 3);
    cell(250, 410, 16, 0, 2);
    cell(110, 245, 16, 0.5, 1);
    for (let i = 0; i < 16; i++) {
      const a = (i / 16) * 6.2832;
      x.beginPath();
      x.arc(cx + Math.cos(a) * 415, cy + Math.sin(a) * 415, 34, 0, 7);
      x.fillStyle = '#ffe2a0';
      x.fill();
      x.lineWidth = 8;
      x.stroke();
    }
    x.beginPath();
    x.arc(cx, cy, 112, 0, 7);
    x.fillStyle = '#fff2c4';
    x.fill();
    x.stroke();
    x.fillStyle = rgrad(x, cx, cy, 0, 640, ['rgba(255,246,205,.75)', 'rgba(255,200,110,.18)', 'rgba(120,30,5,.45)']);
    x.beginPath();
    x.arc(cx, cy, 600, 0, 7);
    x.fill();
    x.lineWidth = 26;
    x.strokeStyle = '#120605';
    x.beginPath();
    x.arc(cx, cy, 612, 0, 7);
    x.stroke();
    x.lineWidth = 6;
    x.strokeStyle = '#7a2c12';
    x.beginPath();
    x.arc(cx, cy, 632, 0, 7);
    x.stroke();
    for (const m of [0, 1]) {
      x.save();
      if (m) {
        x.translate(w, 0);
        x.scale(-1, 1);
      }
      for (const [px, pw, c0, c1] of [
        [0, 210, '#0d0506', '#2a0f0b'],
        [300, 110, '#1a0908', '#54200f'],
      ]) {
        x.fillStyle = grad(x, px, 0, px + pw, 0, [c0, c1]);
        x.fillRect(px, 0, pw, h);
        x.fillStyle = 'rgba(255,150,60,.5)';
        x.fillRect(px + pw - 7, 0, 7, h);
        for (let k = 1; k < 4; k++) {
          x.fillStyle = 'rgba(0,0,0,.35)';
          x.fillRect(px + (pw * k) / 4, 0, 7, h);
        }
      }
      x.restore();
    }
  },
  pastel(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, w, h, ['#ffd9ec', '#ffeec9', '#c9f3ff', '#e4d6ff']);
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 26; i++) {
      x.save();
      x.translate(w / 2, h * 0.55);
      x.rotate((i / 13) * Math.PI);
      x.fillStyle = i % 2 ? 'rgba(255,255,255,.32)' : 'rgba(255,190,225,.18)';
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(2000, -240);
      x.lineTo(2000, 0);
      x.fill();
      x.restore();
    }
  },
};
module.exports = { sets, brush };
const PT = require('./paint');
Object.assign(sets, {
  // white college hall on a summer day; old = the same place seventy winters later
  campus(x, g, w, h, old) {
    const S = old ? ['#5d6f8c', '#93a3b8', '#c9cfd8'] : ['#2f86cf', '#6db8e6', '#d6eef5'];
    PT.sky(x, w, h, S, { y1: h * 0.8, a: old ? 0.06 : 0.04 });
    if (!old) {
      PT.cumulus(x, w * 0.16, h * 0.5, 760, 420, { seed: 4 });
      PT.cumulus(x, w * 0.9, h * 0.46, 820, 460, { seed: 9 });
      PT.strato(x, [0, 20, w, 200], 7, ['rgba(255,255,255,.35)', 'rgba(255,255,255,.5)', '#ffffff'], { w: 26, len: 520, seed: 3 });
    } else {
      PT.strato(x, [0, 0, w, 520], 26, ['#6b7690', '#8590a6', '#a8b0c0'], { w: 90, len: 900, seed: 8 });
    }
    const cx = w / 2,
      A = old ? '#a9b0c0' : '#f3efe4',
      B = old ? '#7c849b' : '#c3c8dc',
      C = old ? '#5a617a' : '#8f98bd',
      L = old ? '#3b4058' : '#565f86',
      by = h * 0.86,
      x0 = cx - 800,
      x1 = cx + 800;
    x.fillStyle = B;
    x.fillRect(x0, h * 0.3, 1600, by - h * 0.3);
    x.fillStyle = C;
    x.fillRect(x0, h * 0.3, 1600, 60); // wall in the shade of the porch
    for (let i = 0; i < 7; i++) {
      const px = x0 + 130 + i * 223;
      x.fillStyle = L;
      x.fillRect(px - 46, h * 0.4, 92, 260);
      x.fillStyle = old ? '#20243a' : '#2e3a63';
      x.fillRect(px - 38, h * 0.408, 76, 244);
      x.fillStyle = old ? 'rgba(160,170,200,.18)' : 'rgba(190,225,255,.5)';
      for (const [a, b] of [
        [-38, 0],
        [4, 0],
        [-38, 84],
        [4, 84],
        [-38, 168],
        [4, 168],
      ])
        x.fillRect(px + a + 2, h * 0.408 + b + 2, 30, 72);
      if (old && i % 3 === 1) {
        x.fillStyle = '#0f1222';
        x.fillRect(px - 38, h * 0.408 + 84, 34, 76);
      }
      g.line(
        4,
        [
          [px - 46, h * 0.4, 1],
          [px + 46, h * 0.4, 1],
          [px + 46, h * 0.4 + 260, 1],
          [px - 46, h * 0.4 + 260, 1],
          [px - 46, h * 0.4, 1],
        ],
        { a: 0, b: 0, col: '#23263c' },
      );
    }
    const pd = `${x0 - 60},${h * 0.24}! ${cx},${h * 0.02}! ${x1 + 60},${h * 0.24}!`;
    g.shape(A, pd, 6);
    g.fill(B, `${x0 + 90},${h * 0.222}! ${cx},${h * 0.062}! ${x1 - 90},${h * 0.222}!`);
    g.fill(C, `${cx},${h * 0.062}! ${x1 - 90},${h * 0.222}! ${cx + 120},${h * 0.222}!`);
    g.oval('#23263c', cx, h * 0.165, 52, 52);
    g.oval(old ? '#2a2f48' : '#46548a', cx, h * 0.165, 45, 45);
    g.line(5, `${cx},${h * 0.165 - 45} ${cx},${h * 0.165 + 45}`, { a: 0, b: 0, col: A });
    g.line(5, `${cx - 45},${h * 0.165} ${cx + 45},${h * 0.165}`, { a: 0, b: 0, col: A });
    x.fillStyle = A;
    x.fillRect(x0 - 60, h * 0.24, 1720, 62);
    x.fillStyle = B;
    x.fillRect(x0 - 60, h * 0.24 + 42, 1720, 20);
    g.line(5, `${x0 - 60},${h * 0.24} ${x1 + 60},${h * 0.24}`, { a: 0, b: 0, col: '#23263c' });
    g.line(5, `${x0 - 60},${h * 0.24 + 62} ${x1 + 60},${h * 0.24 + 62}`, { a: 0, b: 0, col: '#23263c' });
    for (let i = 0; i < 6; i++) {
      const px = x0 + 20 + i * 312,
        q = `${px - 40},${h * 0.3}! ${px + 40},${h * 0.3}! ${px + 50},${by}! ${px - 50},${by}!`;
      g.fill(A, q);
      g.fill(B, `${px + 6},${h * 0.3}! ${px + 40},${h * 0.3}! ${px + 50},${by}! ${px + 12},${by}!`);
      g.fill(C, `${px + 28},${h * 0.3}! ${px + 40},${h * 0.3}! ${px + 50},${by}! ${px + 36},${by}!`);
      for (const k of [-24, -8, 10, 26])
        g.line(2.4, `${px + k},${h * 0.33} ${px + k * 1.2},${by}`, { a: 0, b: 0, col: 'rgba(60,66,110,.35)' });
      g.edge(5, q);
      x.fillStyle = A;
      x.fillRect(px - 58, h * 0.295, 116, 26);
      x.fillStyle = B;
      x.fillRect(px - 58, h * 0.295 + 16, 116, 10);
      if (old) g.line(5, `${px - 20},${h * 0.4} ${px - 4},${h * 0.45} ${px - 16},${h * 0.5} ${px + 6},${h * 0.58}`, { col: '#3b4058' });
    }
    for (let i = 0; i < 5; i++) {
      const y = by + i * 36;
      x.fillStyle = i % 2 ? B : A;
      x.fillRect(x0 - 160 - i * 50, y, 1920 + i * 100, 40);
      x.fillStyle = C;
      x.fillRect(x0 - 160 - i * 50, y + 28, 1920 + i * 100, 10);
    }
    if (!old) {
      PT.trunk(
        x,
        [
          [90, h, 0],
          [130, h * 0.7, 0],
          [90, h * 0.4, 0],
          [180, h * 0.1, 0],
        ],
        90,
      );
      PT.trunk(
        x,
        [
          [w - 90, h, 0],
          [w - 120, h * 0.7, 0],
          [w - 60, h * 0.35, 0],
          [w - 170, h * 0.1, 0],
        ],
        80,
      );
      PT.leaves(x, 120, h * 0.16, 420, 300, { seed: 3, n: 1300, s: 19 });
      PT.leaves(x, w - 90, h * 0.14, 440, 290, { seed: 7, n: 1300, s: 19 });
      PT.leaves(x, 20, h * 0.74, 260, 150, { seed: 12, n: 600, s: 17 });
      PT.leaves(x, w - 10, h * 0.76, 270, 150, { seed: 15, n: 600, s: 17 });
      x.save();
      x.globalCompositeOperation = 'screen';
      x.fillStyle = rgrad(x, w * 0.2, 0, 0, w * 0.8, ['rgba(255,240,190,.42)', 'rgba(255,240,190,0)']);
      x.fillRect(0, 0, w, h);
      x.restore();
    } else {
      for (const m of [0, 1]) {
        x.save();
        if (m) {
          x.translate(w, 0);
          x.scale(-1, 1);
        }
        const T = (a, w0, d) => {
          g.line(w0, a, { a: 0, b: 0.8, col: '#1d1a26' });
          if (d)
            for (let i = 1; i < a.length - 1; i++)
              for (const s of [-1, 1]) {
                const L = w0 * 3.2 * (1 - (i / a.length) * 0.5);
                T(
                  [
                    [...a[i]],
                    [a[i][0] + s * L * 0.8, a[i][1] - L * 0.7, 0],
                    [a[i][0] + s * L * 1.6, a[i][1] - L * (0.9 + 0.5 * hash(i + d)), 0],
                  ],
                  w0 * 0.42,
                  d - 1,
                );
              }
        };
        T(
          [
            [60, h, 0],
            [110, h * 0.74, 0],
            [80, h * 0.5, 0],
            [150, h * 0.28, 0],
            [120, h * 0.06, 0],
            [170, -60, 0],
          ],
          84,
          3,
        );
        x.restore();
      }
      for (let i = 0; i < 5; i++) {
        x.fillStyle = 'rgba(240,244,252,.92)';
        x.fillRect(x0 - 160 - i * 50, by + i * 36 - 7, 1920 + i * 100, 12);
      }
      g.fill(
        '#eef2fa',
        `${x0 - 70},${h * 0.245}! ${cx - 200},${h * 0.085} ${cx},${h * 0.01}! ${cx},${h * 0.035}! ${cx - 210},${h * 0.115} ${x0 - 40},${h * 0.262}!`,
      );
      g.fill(
        '#dfe5f2',
        `${cx},${h * 0.01}! ${cx + 220},${h * 0.09} ${x1 + 70},${h * 0.245}! ${x1 + 40},${h * 0.262}! ${cx + 220},${h * 0.118} ${cx},${h * 0.035}!`,
      );
    }
  },
  // rays of colour behind the title
  burst(x, g, w, h) {
    x.fillStyle = '#1a0f2e';
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * 6.2832;
      x.fillStyle = i % 2 ? '#ff8a1f' : '#ffc53a';
      x.beginPath();
      x.moveTo(w / 2, h / 2);
      x.lineTo(w / 2 + Math.cos(a) * 1500, h / 2 + Math.sin(a) * 1500);
      x.lineTo(w / 2 + Math.cos(a + 6.2832 / 40) * 1500, h / 2 + Math.sin(a + 6.2832 / 40) * 1500);
      x.fill();
    }
    x.fillStyle = rgrad(x, w / 2, h / 2, 60, 1000, ['rgba(255,246,190,.95)', 'rgba(255,170,40,.25)', 'rgba(150,20,60,.75)']);
    x.fillRect(0, 0, w, h);
  },
});
// one cabinet of an old computer
const rack = (
  x,
  g,
  a,
  b,
  w,
  h,
  {
    seed = 1,
    c = ['#8f9c98', '#6d7a79', '#4a5557'],
    ink = '#141618',
    reels = 1,
    lamps = ['#ffb54a', '#ff5a3c', '#7fe0a0', '#fff1c0'],
    lit = 1,
    snow = 0,
  } = {},
) => {
  g.fill(c[0], `${a},${b}! ${a + w},${b}! ${a + w},${b + h}! ${a},${b + h}!`);
  x.fillStyle = c[1];
  x.fillRect(a + w * 0.82, b, w * 0.18, h);
  x.fillStyle = c[2];
  x.fillRect(a, b + h - 26, w, 26);
  x.fillStyle = 'rgba(255,255,255,.18)';
  x.fillRect(a + 6, b + 6, w - 12, 7);
  const m = w * 0.09,
    iw = w - m * 2;
  let y = b + h * 0.05;
  if (reels) {
    const ph = Math.min(h * 0.4, iw * 0.92);
    g.fill('#23282b', `${a + m},${y}! ${a + m + iw},${y}! ${a + m + iw},${y + ph}! ${a + m},${y + ph}!`);
    for (const k of [0.27, 0.73]) {
      const cx = a + m + iw * k,
        cy = y + ph * 0.42,
        r = iw * 0.2;
      g.oval(ink, cx, cy, r + 4, r + 4);
      g.oval('#c9c4b6', cx, cy, r, r);
      g.oval('#6b4a38', cx, cy, r * 0.74, r * 0.74);
      g.oval('#c9c4b6', cx, cy, r * 0.3, r * 0.3);
      for (let i = 0; i < 3; i++) {
        const q = i * 2.09 + seed;
        g.oval('#23282b', cx + Math.cos(q) * r * 0.52, cy + Math.sin(q) * r * 0.52, r * 0.13, r * 0.13);
      }
    }
    g.line(3, `${a + m + iw * 0.27},${y + ph * 0.82} ${a + m + iw * 0.5},${y + ph * 0.92} ${a + m + iw * 0.73},${y + ph * 0.82}`, {
      a: 0,
      b: 0,
      col: '#8a6a50',
    });
    y += ph + h * 0.04;
  }
  while (y < b + h - 60) {
    const t = Math.floor(hash(y * 0.13 + seed * 7) * 3),
      ph = [54, 40, 66][t];
    if (t === 0) {
      x.fillStyle = c[1];
      x.fillRect(a + m, y, iw, ph);
      for (let i = 0; i < Math.floor(iw / 22); i++)
        for (let j = 0; j < 2; j++) {
          const on = lit && hash(i * 3.3 + j * 7 + y + seed) > 0.45;
          g.oval(ink, a + m + 13 + i * 22, y + 15 + j * 24, 7, 7);
          g.oval(on ? lamps[Math.floor(hash(i + j * 3 + y) * lamps.length)] : '#3a3f40', a + m + 13 + i * 22, y + 15 + j * 24, 5, 5);
        }
    } else if (t === 1) {
      for (let i = 0; i < 4; i++) {
        x.fillStyle = ink;
        x.fillRect(a + m, y + i * 10, iw, 4);
      }
    } else {
      x.fillStyle = '#d8d2bf';
      const r = 22;
      for (const k of [0.2, 0.5, 0.8]) {
        g.oval(ink, a + m + iw * k, y + 32, r + 3, r + 3);
        g.oval('#e8e2cd', a + m + iw * k, y + 32, r, r);
        g.line(
          3,
          `${a + m + iw * k},${y + 40} ${a + m + iw * k + Math.cos(-1.57 + (hash(k + y) - 0.5) * 2) * 18},${y + 40 + Math.sin(-1.57 + (hash(k + y) - 0.5) * 2) * 18}`,
          { a: 0, b: 0.4 },
        );
      }
    }
    y += ph + 16;
  }
  g.edge(5, `${a},${b}! ${a + w},${b}! ${a + w},${b + h}! ${a},${b + h}!`, { col: ink });
  if (snow)
    g.shape(
      '#f2f5fb',
      `${a - 8},${b + 4}! ${a - 4},${b - 14} ${a + w * 0.25},${b - 26} ${a + w * 0.55},${b - 18} ${a + w * 0.8},${b - 28} ${a + w + 8},${b - 8} ${a + w + 8},${b + 8}! ${a + w * 0.8},${b + 16} ${a + w * 0.7},${b + 34} ${a + w * 0.6},${b + 12} ${a + w * 0.3},${b + 20} ${a + w * 0.2},${b + 10}`,
      3,
    );
};
const curtain = (x, a, b, w, h, { cols = ['#5a0f14', '#8e1a1d', '#c4312c'], n = 9, sw = 0 } = {}) => {
  for (let i = 0; i < n; i++) {
    const px = a + (i / n) * w,
      k = w / n;
    x.fillStyle = grad(
      x,
      px,
      0,
      px + k,
      0,
      [cols[0], cols[1], [0.62, cols[2]], cols[0]]
        .map((c, j) => (Array.isArray(c) ? c : [[0, 0.3, 0, 1][j], c]))
        .sort((p, q) => p[0] - q[0]),
    );
    x.beginPath();
    x.moveTo(px, b);
    x.lineTo(px + k + 1, b);
    x.quadraticCurveTo(px + k + 1 + Math.sin(i) * 8, b + h * 0.5, px + k + 1 + (sw * i) / n, b + h);
    x.quadraticCurveTo(px + k / 2, b + h + 18, px + (sw * i) / n, b + h);
    x.closePath();
    x.fill();
  }
};
Object.assign(sets, {
  rack,
  curtain,
  // laboratory with a wall of machines, 1958
  machine(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, 0, h, ['#12323a', '#1d4a50', '#143038']);
    x.fillRect(0, 0, w, h);
    PT.brush(x, 260, [0, 0, w, h * 0.8], ['#2a6a6a', '#0f2a32', '#347a74'], { ang: 1.57, len: 240, w: 40, a: 0.07 });
    for (let i = 0; i < 9; i++)
      rack(x, g, -40 + i * 238, h * 0.2 + (i % 3 === 1 ? 26 : 0), 224, h * 0.62, {
        seed: i + 2,
        c: ['#4f6f70', '#3a5658', '#223638'],
        reels: i % 2 === 0,
        ink: '#0a1417',
      });
    x.fillStyle = 'rgba(6,22,28,.5)';
    x.fillRect(0, 0, w, h);
    for (const [a, b] of [
      [0.1, 0.06],
      [0.36, 0.03],
      [0.62, 0.05],
      [0.86, 0.04],
    ]) {
      const p = [
        [-40, h * b, 0],
        [w * (a - 0.05), h * (b + 0.1), 0],
        [w * a, h * (b + 0.02), 0],
        [w * (a + 0.2), h * (b + 0.14), 0],
        [w + 40, h * b, 0],
      ];
      g.line(15, p, { a: 0, b: 0, col: '#071215' });
      g.line(
        5,
        p.map(q => [q[0], q[1] - 3, 0]),
        { a: 0, b: 0, col: '#2c5054' },
      );
    }
    PT.floor(x, h * 0.81, w, h, { n: 14, cols: ['#2a3f44', '#1a2b30'], line: '#0a1417', rows: 7, vy: h * 0.55, spread: 4 });
    PT.glow(x, w * 0.5, h * 0.5, w * 0.55, 'rgba(120,230,220,.22)');
  },
  // press hall 1958
  press(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, 0, h, ['#1c0c0c', '#3a1a16', '#1c0e0c']);
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 6; i++)
      rack(x, g, w * 0.19 + i * w * 0.105, h * 0.2, w * 0.1, h * 0.5, {
        seed: i + 11,
        c: ['#a89c88', '#877a68', '#54493f'],
        reels: i % 3 !== 1,
        ink: '#1a0f0c',
      });
    x.fillStyle = 'rgba(30,10,4,.35)';
    x.fillRect(0, 0, w, h * 0.72);
    PT.floor(x, h * 0.7, w, h, { n: 16, cols: ['#7a4a2a', '#8b5632'], line: '#3a1d10', vy: h * 0.35, spread: 3 });
    x.fillStyle = '#2a120b';
    x.fillRect(0, h * 0.695, w, 9);
    PT.beam(x, w * 0.5, -80, 90, w * 0.5, h * 0.9, w * 0.3, 'rgba(255,236,190,1)', 0.55);
    x.save();
    x.globalCompositeOperation = 'screen';
    x.fillStyle = 'rgba(255,226,160,.38)';
    x.beginPath();
    x.ellipse(w / 2, h * 0.82, w * 0.26, h * 0.085, 0, 0, 7);
    x.fill();
    x.restore();
    curtain(x, -20, -20, w * 0.2, h * 0.95, { n: 7, sw: -40 });
    curtain(x, w * 0.82, -20, w * 0.2, h * 0.95, { n: 7, sw: 40 });
    curtain(x, -20, -20, w + 40, h * 0.15, { n: 26 });
    x.fillStyle = '#d9a441';
    for (let i = 0; i < w / 26; i++) {
      x.beginPath();
      x.ellipse(i * 26 + 10, h * 0.135, 5, 17, 0, 0, 7);
      x.fill();
    }
    x.fillRect(0, h * 0.118, w, 7);
  },
  // abandoned machines under snow at dusk
  ruin(x, g, w, h) {
    PT.sky(x, w, h, ['#27285a', '#5a4f9a', '#b48ac6', '#f0b9b4'], { y1: h * 0.72, a: 0.05, cols: ['#8f7fd0', '#3a3a7a', '#e0a8c8'] });
    PT.strato(x, [0, h * 0.16, w, h * 0.4], 14, ['#4a4488', '#7a6bb2', '#e8b2c6'], { w: 46, len: 760, seed: 5, lit: 1 });
    PT.glow(x, w * 0.78, h * 0.6, 560, 'rgba(255,190,170,.5)');
    g.fill(
      '#8f88c4',
      `0,${h * 0.66}! ${w * 0.2},${h * 0.6} ${w * 0.36},${h * 0.65} ${w * 0.55},${h * 0.58} ${w * 0.75},${h * 0.64} ${w},${h * 0.59}! ${w},${h}! 0,${h}!`,
    );
    g.fill('#b9b6e2', `0,${h * 0.7}! ${w * 0.3},${h * 0.66} ${w * 0.6},${h * 0.7} ${w},${h * 0.66}! ${w},${h}! 0,${h}!`);
    for (const [a, b, bw, bh, r, s] of [
      [-60, 0.17, 250, 0.66, -0.02, 3],
      [200, 0.24, 230, 0.58, 0.025, 5],
      [430, 0.36, 220, 0.42, -0.05, 8],
      [w - 560, 0.4, 210, 0.36, 0.06, 13],
      [w - 330, 0.22, 240, 0.56, -0.03, 17],
      [w - 80, 0.3, 240, 0.52, 0.02, 21],
    ]) {
      x.save();
      x.translate(a, h * b);
      x.rotate(r);
      rack(x, g, 0, 0, bw, h * bh, { seed: s, c: ['#6a6a9c', '#50507f', '#34345c'], lit: 0, ink: '#17163a', snow: 1 });
      x.restore();
    }
    for (const [a, b, c, d, k] of [
      [-40, 0.1, 0.34, 0.03, 34],
      [0.3, 0.0, 0.52, 0.16, 26],
      [0.6, 0.12, 0.8, 0.02, 26],
      [0.72, 0.03, 1.02, 0.12, 36],
      [0.08, 0.0, 0.13, 0.3, 30],
      [0.9, 0.0, 0.86, 0.32, 30],
    ]) {
      const p = [
        [a < 0 ? a : a * w, b * h, 1],
        [c * w, d * h, 1],
      ];
      g.line(k, p, { a: 0, b: 0.15, col: '#1f1e44' });
      g.line(
        k * 0.3,
        p.map(q => [q[0], q[1] - k * 0.38, 1]),
        { a: 0.05, b: 0.2, col: '#eef1fb' },
      );
    }
    g.fill(
      '#dfe2f6',
      `0,${h * 0.82}! ${w * 0.12},${h * 0.76} ${w * 0.3},${h * 0.8} ${w * 0.5},${h * 0.775} ${w * 0.7},${h * 0.81} ${w * 0.88},${h * 0.765} ${w},${h * 0.8}! ${w},${h}! 0,${h}!`,
    );
    g.fill(
      '#b3b4e0',
      `0,${h * 0.92}! ${w * 0.2},${h * 0.87} ${w * 0.45},${h * 0.93} ${w * 0.7},${h * 0.88} ${w},${h * 0.92}! ${w},${h}! 0,${h}!`,
    );
    PT.brush(x, 160, [0, h * 0.77, w, h * 0.2], ['#ffffff', '#c3c5ea', '#f4d6da'], {
      ang: 0.02,
      da: 0.12,
      len: 260,
      w: 16,
      a: 0.16,
      seed: 6,
    });
  },
  // night blizzard in the mountains
  peaks(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, 0, h, ['#0d1430', '#22345e', '#51699a']);
    x.fillRect(0, 0, w, h);
    PT.brush(x, 260, [0, 0, w, h * 0.7], ['#3a5288', '#0f1838', '#6f88b8'], { ang: 0.25, da: 0.2, len: 520, w: 60, a: 0.08 });
    const pk = (px, py, s, c) => {
      g.fill(
        c[0],
        `${px},${py}! ${px + s * 0.34},${py + s * 0.4}! ${px + s * 0.5},${py + s * 0.5}! ${px + s},${py + s}! ${px - s},${py + s}! ${px - s * 0.52},${py + s * 0.46}! ${px - s * 0.3},${py + s * 0.34}!`,
      );
      g.fill(
        c[1],
        `${px},${py}! ${px - s * 0.3},${py + s * 0.34}! ${px - s * 0.52},${py + s * 0.46}! ${px - s},${py + s}! ${px - s * 0.3},${py + s}! ${px - s * 0.2},${py + s * 0.6}! ${px - s * 0.05},${py + s * 0.42}! ${px - s * 0.08},${py + s * 0.2}!`,
      );
      g.fill(
        c[2],
        `${px},${py}! ${px + s * 0.16},${py + s * 0.19}! ${px + s * 0.08},${py + s * 0.26}! ${px + s * 0.14},${py + s * 0.4}! ${px + s * 0.02},${py + s * 0.32}! ${px - s * 0.05},${py + s * 0.42}! ${px - s * 0.08},${py + s * 0.2}!`,
      );
    };
    pk(w * 0.2, h * 0.2, 620, ['#2c3f6e', '#7f97c8', '#4a609a']);
    pk(w * 0.86, h * 0.1, 760, ['#273963', '#768ec0', '#435890']);
    pk(w * 0.55, h * 0.34, 520, ['#33477a', '#8ba2d0', '#5068a2']);
    x.fillStyle = 'rgba(110,135,185,.35)';
    x.fillRect(0, 0, w, h);
    g.fill(
      '#a9bbe0',
      `0,${h * 0.84}! ${w * 0.25},${h * 0.74} ${w * 0.5},${h * 0.82} ${w * 0.8},${h * 0.72} ${w},${h * 0.8}! ${w},${h}! 0,${h}!`,
    );
    g.fill('#7d92c2', `0,${h * 0.94}! ${w * 0.3},${h * 0.86} ${w * 0.6},${h * 0.95} ${w},${h * 0.87}! ${w},${h}! 0,${h}!`);
  },
});
Object.assign(sets, {
  // Hinton's workshop: planks, shelves, a stove, warm light
  cabin(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, 0, h, ['#2a1610', '#5a331f', '#331b12']);
    x.fillRect(0, 0, w, h);
    for (let i = 0; i < 9; i++) {
      const y = i * h * 0.085;
      x.fillStyle = i % 2 ? 'rgba(255,170,90,.05)' : 'rgba(0,0,0,.08)';
      x.fillRect(0, y, w, h * 0.085);
      g.line(4, `-10,${y} ${w * 0.5},${y + 3} ${w + 10},${y}`, { a: 0, b: 0, col: '#1c0d08' });
    }
    PT.brush(x, 380, [0, 0, w, h * 0.76], ['#7a4a2c', '#2a140d', '#8f5a34'], { len: 340, w: 20, da: 0.03, a: 0.12 });
    // window with snow outside
    x.fillStyle = '#160b07';
    x.fillRect(w * 0.41, h * 0.1, 330, 330);
    x.fillStyle = grad(x, 0, h * 0.1, 0, h * 0.1 + 330, ['#1c2c58', '#4a659c']);
    x.fillRect(w * 0.41 + 18, h * 0.1 + 18, 294, 294);
    for (let i = 0; i < 46; i++) {
      x.fillStyle = 'rgba(255,255,255,.75)';
      x.beginPath();
      x.arc(w * 0.41 + 26 + 278 * hash(i), h * 0.1 + 26 + 278 * hash(i * 3), 1.6 + 3 * hash(i * 5), 0, 7);
      x.fill();
    }
    x.fillStyle = '#eef2fb';
    x.beginPath();
    x.ellipse(w * 0.41 + 165, h * 0.1 + 326, 160, 40, 0, Math.PI, 0);
    x.fill();
    x.fillStyle = '#160b07';
    x.fillRect(w * 0.41 + 158, h * 0.1, 14, 330);
    x.fillRect(w * 0.41, h * 0.1 + 158, 330, 14);
    g.line(
      8,
      [
        [w * 0.41, h * 0.1, 1],
        [w * 0.41 + 330, h * 0.1, 1],
        [w * 0.41 + 330, h * 0.1 + 330, 1],
        [w * 0.41, h * 0.1 + 330, 1],
        [w * 0.41, h * 0.1, 1],
      ],
      { a: 0, b: 0, col: '#6b3f25' },
    );
    // shelves with old parts
    for (const [a, b, c] of [
      [w * 0.02, h * 0.2, 360],
      [w * 0.02, h * 0.42, 360],
      [w * 0.62, h * 0.16, 700],
      [w * 0.62, h * 0.4, 700],
    ]) {
      x.fillStyle = '#160b07';
      x.fillRect(a, b + 18, c, 14);
      x.fillStyle = '#8a5530';
      x.fillRect(a, b, c, 18);
      for (let i = 0; i < c / 58; i++) {
        const px = a + 12 + i * 56,
          t = Math.floor(hash(px + b) * 4),
          ht = 50 + 46 * hash(px * 2 + b);
        if (t === 0) {
          x.fillStyle = ['#7a2c22', '#2f5548', '#8a6a2c', '#3a3f66'][i % 4];
          x.fillRect(px, b - ht, 22, ht);
          x.fillStyle = ['#94503a', '#3f6e5e', '#a5823a', '#4a5080'][i % 4];
          x.fillRect(px + 24, b - ht * 0.86, 20, ht * 0.86);
        } else if (t === 1) {
          g.shape('#b07a2e', `${px},${b}! ${px + 4},${b - ht * 0.7} ${px + 22},${b - ht} ${px + 40},${b - ht * 0.7} ${px + 44},${b}!`, 3);
          g.fill('#ffd98a', `${px + 14},${b - ht * 0.3} ${px + 22},${b - ht * 0.75} ${px + 30},${b - ht * 0.3}`);
        } else if (t === 2) {
          x.fillStyle = '#5a5f66';
          x.fillRect(px, b - ht * 0.7, 46, ht * 0.7);
          g.oval('#e8dcc0', px + 23, b - ht * 0.4, 14, 14);
          g.line(3, `${px + 23},${b - ht * 0.4} ${px + 32},${b - ht * 0.4 - 9}`, { a: 0, b: 0 });
        }
      }
    }
    PT.floor(x, h * 0.77, w, h, { n: 14, cols: ['#4a2918', '#5a3420'], line: '#1c0d08', vy: h * 0.5, spread: 3 });
    x.fillStyle = '#1c0d08';
    x.fillRect(0, h * 0.762, w, 14);
    PT.glow(x, w * 0.74, h * 0.55, w * 0.55, 'rgba(255,160,70,.55)');
    PT.glow(x, w * 0.1, h * 0.8, w * 0.3, 'rgba(255,110,40,.3)');
  },
  // teenager's bedroom, 2012, night
  bedroom(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, w, h * 0.7, ['#3a1f52', '#53286a', '#2c1d4c']);
    x.fillRect(0, 0, w, h);
    PT.brush(x, 260, [0, 0, w, h * 0.76], ['#7a3f92', '#231440', '#5f2f7a'], { ang: 1.57, len: 260, w: 46, a: 0.08 });
    // window: moon, roofs
    const a = w * 0.6,
      b = h * 0.07,
      ww = 420,
      wh = 400;
    x.fillStyle = '#150d28';
    x.fillRect(a - 18, b - 18, ww + 36, wh + 36);
    x.fillStyle = grad(x, 0, b, 0, b + wh, ['#101a4a', '#3a3f8c', '#8a5aa8']);
    x.fillRect(a, b, ww, wh);
    x.save();
    x.beginPath();
    x.rect(a, b, ww, wh);
    x.clip();
    for (let i = 0; i < 50; i++) {
      x.fillStyle = '#fff';
      x.globalAlpha = 0.3 + 0.7 * hash(i);
      x.fillRect(a + ww * hash(i * 3), b + wh * 0.6 * hash(i * 5), 2.4, 2.4);
    }
    x.globalAlpha = 1;
    PT.glow(x, a + 300, b + 110, 230, 'rgba(230,220,255,.75)');
    g.oval('#fbf4dc', a + 300, b + 110, 50, 50);
    g.oval('#e2d6bc', a + 288, b + 98, 10, 8);
    g.oval('#e2d6bc', a + 314, b + 122, 13, 10);
    PT.city(x, b + wh, ww, { x0: a, n: 9, h0: 30, h1: 130, cols: ['#1a1440', '#231a50'], lit: 0.35, cell: 13 });
    x.restore();
    x.fillStyle = '#6b4a94';
    x.fillRect(a + ww / 2 - 7, b, 14, wh);
    x.fillRect(a, b + wh * 0.52, ww, 12);
    x.fillStyle = '#8662b4';
    x.fillRect(a - 40, b + wh + 14, ww + 80, 22);
    for (const m of [0, 1]) {
      x.save();
      if (m) {
        x.translate(2 * a + ww, 0);
        x.scale(-1, 1);
      }
      for (let i = 0; i < 4; i++) {
        x.fillStyle = ['#3f2a78', '#5a3f9c', '#4a328a', '#2f1f60'][i];
        x.beginPath();
        x.moveTo(a - 100 + i * 34, b - 40);
        x.lineTo(a - 64 + i * 34, b - 40);
        x.quadraticCurveTo(a - 60 + i * 20, b + wh * 0.5, a - 86 + i * 22, b + wh + 60);
        x.lineTo(a - 116 + i * 24, b + wh + 60);
        x.fill();
      }
      x.restore();
    }
    // posters
    const post = (px, py, pw, ph, r, c, f) => {
      x.save();
      x.translate(px, py);
      x.rotate(r);
      x.fillStyle = '#120a20';
      x.fillRect(-pw / 2 - 4, -ph / 2 - 4, pw + 8, ph + 8);
      x.fillStyle = c;
      x.fillRect(-pw / 2, -ph / 2, pw, ph);
      f(pw, ph);
      x.restore();
    };
    post(w * 0.33, h * 0.22, 230, 310, -0.03, '#e8a02e', (pw, ph) => {
      for (let i = 0; i < 12; i++) {
        x.fillStyle = 'rgba(200,50,30,.55)';
        x.save();
        x.rotate((i / 6) * 3.1416);
        x.beginPath();
        x.moveTo(0, 0);
        x.lineTo(160, -20);
        x.lineTo(160, 20);
        x.fill();
        x.restore();
      }
      g.shape(
        '#2a1a3a',
        '-60,150! -50,40 -70,0 -30,-30 -26,-70 -40,-100! -10,-84 0,-90 10,-84 40,-100! 26,-70 30,-30 70,0 50,40 60,150!',
        4,
      );
      g.fill('#ff5a3c', '-20,-58! 20,-58! 12,-46! -12,-46!');
    });
    post(w * 0.46, h * 0.17, 170, 220, 0.04, '#2f8f9c', (pw, ph) => {
      g.oval('#f6d8a8', 0, -20, 44, 50);
      g.shape('#5a2f7a', '-60,-10! -56,-70 0,-96 56,-70 60,-10! 44,-40 30,-50! 20,-34 0,-54! -14,-34 -34,-50! -44,-36', 4);
      g.shape('#e85a7a', '-60,110! -40,40 0,30 40,40 60,110!', 4);
      g.oval(g.ink, -16, -16, 6, 9);
      g.oval(g.ink, 16, -16, 6, 9);
    });
    // string lights
    const L = [];
    for (let i = 0; i <= 14; i++) L.push([(w * i) / 14, h * 0.035 + Math.sin((i / 14) * 9.4) ** 2 * 60, 0]);
    g.line(4, L, { a: 0, b: 0, col: '#140a24' });
    L.forEach((p, i) => {
      PT.glow(x, p[0], p[1] + 14, 70, ['rgba(255,190,90,.8)', 'rgba(255,110,150,.7)', 'rgba(120,200,255,.7)'][i % 3]);
      g.oval(['#ffe2a0', '#ffb0c8', '#c8ecff'][i % 3], p[0], p[1] + 14, 8, 11);
    });
    // bed on the right
    g.shape(
      '#241542',
      `${w * 0.66},${h * 0.58}! ${w * 0.7},${h * 0.52} ${w * 0.86},${h * 0.5} ${w + 40},${h * 0.52}! ${w + 40},${h}! ${w * 0.64},${h}!`,
      5,
    );
    g.shape(
      '#5f4f9e',
      `${w * 0.64},${h * 0.64}! ${w * 0.7},${h * 0.575} ${w * 0.8},${h * 0.565} ${w * 0.9},${h * 0.59} ${w + 40},${h * 0.56}! ${w + 40},${h * 0.82}! ${w * 0.9},${h * 0.84} ${w * 0.78},${h * 0.8} ${w * 0.66},${h * 0.84} ${w * 0.62},${h * 0.78}!`,
      5,
    );
    for (const q of [
      [0.68, 0.66, 0.76, 0.72, 0.7, 0.8],
      [0.8, 0.6, 0.84, 0.7, 0.8, 0.79],
      [0.9, 0.62, 0.93, 0.7, 0.96, 0.8],
    ])
      g.line(20, `${w * q[0]},${h * q[1]} ${w * q[2]},${h * q[3]} ${w * q[4]},${h * q[5]}`, { col: '#43367c' });
    g.shape(
      '#d8c8ec',
      `${w * 0.84},${h * 0.55}! ${w * 0.86},${h * 0.49} ${w * 0.94},${h * 0.47} ${w + 30},${h * 0.49}! ${w + 30},${h * 0.57}! ${w * 0.92},${h * 0.58}`,
      5,
    );
    // floor and rug
    x.fillStyle = '#1a0f2c';
    x.fillRect(0, h * 0.77, w * 0.64, h * 0.23);
    PT.floor(x, h * 0.77, w, h, { n: 14, cols: ['#3a2350', '#432a5c'], line: '#1a0f2c', vy: h * 0.5, spread: 3 });
    g.shape(
      '#a03a6a',
      `${w * 0.22},${h * 0.9}! ${w * 0.28},${h * 0.83} ${w * 0.5},${h * 0.81} ${w * 0.74},${h * 0.84} ${w * 0.8},${h * 0.92} ${w * 0.7},${h * 1.01} ${w * 0.4},${h * 1.02} ${w * 0.24},${h * 0.98}`,
      5,
    );
    g.shape(
      '#c9577f',
      `${w * 0.28},${h * 0.9} ${w * 0.34},${h * 0.855} ${w * 0.5},${h * 0.84} ${w * 0.68},${h * 0.865} ${w * 0.73},${h * 0.92} ${w * 0.64},${h * 0.975} ${w * 0.42},${h * 0.985} ${w * 0.3},${h * 0.955}`,
      3,
    );
    // mugs, noodles, books
    g.shape('#f2e8dc', `${w * 0.605},${h * 0.87}! ${w * 0.65},${h * 0.87}! ${w * 0.643},${h * 0.95}! ${w * 0.612},${h * 0.95}!`, 4);
    g.fill('#d8352a', `${w * 0.607},${h * 0.89}! ${w * 0.649},${h * 0.89}! ${w * 0.646},${h * 0.92}! ${w * 0.61},${h * 0.92}!`);
    g.line(5, `${w * 0.625},${h * 0.87} ${w * 0.645},${h * 0.8}`, { a: 0, b: 0, col: '#d9a441' });
    g.line(5, `${w * 0.63},${h * 0.87} ${w * 0.655},${h * 0.81}`, { a: 0, b: 0, col: '#d9a441' });
    for (const [i, c] of [
      [0, '#2f6f8a'],
      [1, '#c9962e'],
      [2, '#7a2c4a'],
    ]) {
      x.fillStyle = '#120a20';
      x.fillRect(w * 0.53 - 4 + i * 6, h * 0.965 - i * 24 - 4, 158, 30);
      x.fillStyle = c;
      x.fillRect(w * 0.53 + i * 6, h * 0.965 - i * 24, 150, 22);
    }
    PT.glow(x, w * 0.12, h * 0.62, w * 0.42, 'rgba(255,120,40,.55)');
    PT.glow(x, w * 0.8, h * 0.2, w * 0.4, 'rgba(120,130,255,.3)');
  },
  // back alley, rain, one green tube
  alley(x, g, w, h) {
    x.fillStyle = '#0a1512';
    x.fillRect(0, 0, w, h);
    PT.brick(x, 0, 0, w, h * 0.8, { cols: ['#1c3a30', '#234638', '#183128'], gap: '#0a1814', bw: 90, bh: 36 });
    x.fillStyle = grad(x, 0, 0, 0, h, ['rgba(4,12,10,.65)', 'rgba(10,40,26,.1)', 'rgba(2,8,8,.75)']);
    x.fillRect(0, 0, w, h);
    const crate = (a, b, s) => {
      g.shape('#4a5a3c', `${a},${b}! ${a + s},${b}! ${a + s},${b + s * 0.82}! ${a},${b + s * 0.82}!`, 6);
      for (let i = 1; i < 4; i++) g.line(4, `${a},${b + (s * 0.82 * i) / 4} ${a + s},${b + (s * 0.82 * i) / 4}`, { a: 0, b: 0 });
      g.line(18, `${a + 8},${b + 8} ${a + s - 8},${b + s * 0.82 - 8}`, { a: 0, b: 0, col: '#2c3a26' });
      g.edge(6, `${a},${b}! ${a + s},${b}! ${a + s},${b + s * 0.82}! ${a},${b + s * 0.82}!`);
      g.fill('rgba(120,255,120,.16)', `${a},${b}! ${a + s},${b}! ${a + s},${b + 12}! ${a},${b + 12}!`);
    };
    crate(-40, h * 0.46, 330);
    crate(70, h * 0.22, 260);
    crate(w - 360, h * 0.42, 380);
    crate(w - 270, h * 0.14, 280);
    x.fillStyle = grad(x, 0, h * 0.78, 0, h, ['#10241c', '#0a1512']);
    x.fillRect(0, h * 0.78, w, h * 0.22);
    x.save();
    x.shadowColor = '#7dff6a';
    x.shadowBlur = 70;
    x.lineCap = 'round';
    x.strokeStyle = '#d6ffc8';
    x.lineWidth = 17;
    x.beginPath();
    x.moveTo(w * 0.3, h * 0.1);
    x.lineTo(w * 0.7, h * 0.07);
    x.stroke();
    x.stroke();
    x.restore();
    x.strokeStyle = '#0c1a14';
    x.lineWidth = 9;
    for (const k of [0.36, 0.64]) {
      x.beginPath();
      x.moveTo(w * k, h * 0.09);
      x.lineTo(w * k, -20);
      x.stroke();
    }
    PT.glow(x, w * 0.5, h * 0.1, w * 0.6, 'rgba(90,255,100,.5)');
    for (let i = 0; i < 30; i++) {
      x.fillStyle = `rgba(120,255,130,${0.05 + 0.13 * hash(i)})`;
      x.beginPath();
      x.ellipse(w * hash(i * 3), h * (0.82 + 0.17 * hash(i * 5)), 60 + 160 * hash(i * 7), 5 + 6 * hash(i), 0, 0, 7);
      x.fill();
    }
  },
});
Object.assign(sets, {
  // roof over the bay at sunset
  roof(x, g, w, h) {
    PT.sky(x, w, h, ['#4b2f7c', '#8c3a7e', '#e0503c', '#ff8a34', '#ffc45a'], {
      y1: h * 0.66,
      a: 0.05,
      cols: ['#ff9a5a', '#6a3a8a', '#ffb870'],
      len: 700,
    });
    const sx = w * 0.5,
      sy = h * 0.6;
    PT.glow(x, sx, sy, 980, 'rgba(255,190,90,.75)');
    PT.strato(x, [-100, 0, w + 200, h * 0.26], 12, ['#452a70', '#7d3570', '#ff8a4a'], { w: 88, len: 1000, seed: 4, lit: 1 });
    PT.strato(x, [-100, h * 0.22, w + 200, h * 0.22], 13, ['#6d2f68', '#c4443f', '#ffb45a'], { w: 54, len: 900, seed: 11, lit: 1 });
    PT.strato(x, [0, h * 0.43, w, h * 0.13], 10, ['#b23c44', '#f0703a', '#ffd67a'], { w: 22, len: 820, seed: 17, lit: 1 });
    PT.strato(x, [w * 0.55, h * 0.1, w * 0.5, h * 0.16], 9, ['#7a2f62', '#e0653c', '#ffd07a'], { w: 120, len: 620, seed: 31, lit: 1 });
    PT.strato(x, [-60, h * 0.06, w * 0.4, h * 0.12], 6, ['#5a2c6a', '#c44a48', '#ffb060'], { w: 100, len: 560, seed: 37, lit: 1 });
    g.oval('#fff3c0', sx, sy, 62, 62);
    PT.glow(x, sx, sy, 260, 'rgba(255,250,210,.95)');
    // hills, bay, bridge
    g.fill(
      '#8d3f5e',
      `0,${h * 0.63}! ${w * 0.1},${h * 0.6} ${w * 0.24},${h * 0.625} ${w * 0.4},${h * 0.605} ${w * 0.56},${h * 0.628} ${w * 0.74},${h * 0.598} ${w * 0.9},${h * 0.62} ${w},${h * 0.6}! ${w},${h * 0.7}! 0,${h * 0.7}!`,
    );
    x.fillStyle = grad(x, 0, h * 0.64, 0, h * 0.82, ['#f08a48', '#a8486a', '#5d3a78']);
    x.fillRect(0, h * 0.645, w, h * 0.2);
    for (let i = 0; i < 150; i++) {
      const y = h * (0.65 + 0.16 * hash(i * 1.7)),
        k = (y - h * 0.64) / (h * 0.18),
        px = sx + (hash(i * 3.1) - 0.5) * (120 + 460 * k);
      x.fillStyle = `rgba(255,${200 + Math.floor(40 * hash(i))},130,${0.35 + 0.5 * hash(i * 5)})`;
      x.fillRect(px - 20 - 50 * k * hash(i * 7), y, 40 + 100 * k * hash(i * 7), 3 + 3 * k);
    }
    const br = '#7d2230',
      by = h * 0.655;
    for (const px of [w * 0.66, w * 0.87]) {
      x.fillStyle = br;
      x.fillRect(px - 9, h * 0.5, 7, h * 0.17);
      x.fillRect(px + 9, h * 0.5, 7, h * 0.17);
      for (const q of [0.5, 0.54, 0.58, 0.62]) x.fillRect(px - 9, h * q, 25, 5);
      x.fillStyle = '#ffab5a';
      x.fillRect(px - 9, h * 0.5, 2.5, h * 0.16);
    }
    g.line(6, `${w * 0.52},${by} ${w * 0.76},${by - 6} ${w * 1.02},${by}`, { a: 0.05, b: 0, col: br });
    g.line(3.4, `${w * 0.52},${by - 6} ${w * 0.6},${h * 0.59} ${w * 0.663},${h * 0.503}`, { a: 0, b: 0, col: br });
    g.line(
      3.4,
      `${w * 0.663},${h * 0.503} ${w * 0.72},${h * 0.615} ${w * 0.765},${h * 0.637} ${w * 0.81},${h * 0.615} ${w * 0.873},${h * 0.503}`,
      { a: 0, b: 0, col: br },
    );
    g.line(3.4, `${w * 0.873},${h * 0.503} ${w * 0.94},${h * 0.6} ${w * 1.02},${h * 0.64}`, { a: 0, b: 0, col: br });
    for (let i = 0; i < 26; i++) {
      const u = (i + 0.5) / 26,
        px = lerp(w * 0.663, w * 0.873, u),
        y = h * (0.503 + 0.134 * (1 - (2 * u - 1) ** 2));
      x.fillStyle = br;
      x.fillRect(px, y, 2, by - y);
    }
    g.fill(
      '#43264c',
      `0,${h * 0.72}! ${w * 0.06},${h * 0.68} ${w * 0.16},${h * 0.7} ${w * 0.28},${h * 0.74} ${w * 0.36},${h * 0.79}! ${w * 0.36},${h * 0.86}! 0,${h * 0.86}!`,
    );
    g.fill(
      '#43264c',
      `${w},${h * 0.71}! ${w * 0.94},${h * 0.7} ${w * 0.84},${h * 0.74} ${w * 0.76},${h * 0.79}! ${w * 0.76},${h * 0.86}! ${w},${h * 0.86}!`,
    );
    for (let i = 0; i < 110; i++) {
      const L = i % 2,
        u = hash(i * 1.9),
        px = L ? u * w * 0.3 : w * (0.79 + 0.21 * u),
        y = h * (0.735 + 0.08 * hash(i * 3.7));
      x.fillStyle = ['#ffd98a', '#c9708a', '#8a5a9a', '#ffb45a'][i % 4];
      x.fillRect(px, y, 9 + 9 * hash(i), 6 + 5 * hash(i * 2));
    }
    // parapet and rail
    x.fillStyle = grad(x, 0, h * 0.84, 0, h, ['#6f4a72', '#4a3260']);
    x.fillRect(0, h * 0.84, w, h * 0.16);
    PT.brush(x, 160, [0, h * 0.86, w, h * 0.14], ['#8a5a80', '#38264e', '#a8687a'], { len: 300, w: 22, da: 0.05, a: 0.12 });
    x.fillStyle = '#ffa85a';
    x.fillRect(0, h * 0.84, w, 6);
    for (const [y, k] of [
      [h * 0.76, 16],
      [h * 0.8, 9],
    ]) {
      x.fillStyle = '#2c1a34';
      x.fillRect(0, y, w, k);
      x.fillStyle = '#ffb060';
      x.fillRect(0, y, w, 4);
    }
    for (let i = 0; i < 9; i++) {
      x.fillStyle = '#2c1a34';
      x.fillRect((i * w) / 8 - 10, h * 0.755, 18, h * 0.1);
      x.fillStyle = '#ffb060';
      x.fillRect((i * w) / 8 - 10, h * 0.755, 4, h * 0.1);
    }
  },
  // sparkling romance background
  romance(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, w, h, ['#ffc6dc', '#ffe6c4', '#ffd2e6', '#c4d8ff']);
    x.fillRect(0, 0, w, h);
    PT.brush(x, 120, [0, 0, w, h], ['#fff', '#ffb0d0', '#ffe9b0'], { len: 500, w: 90, a: 0.12 });
    for (let i = 0; i < 40; i++) {
      x.fillStyle = `rgba(255,255,255,${0.12 + 0.28 * hash(i * 3)})`;
      x.beginPath();
      x.arc(w * hash(i * 1.7), h * hash(i * 2.9), 30 + 130 * hash(i * 5.1), 0, 7);
      x.fill();
    }
    const rose = (px, py, r, s) => {
      g.at(px, py, r / 100, s, () => {
        for (const [a, k] of [
          [0.4, 1],
          [2.6, 1],
          [4.6, 0.9],
        ])
          g.at(Math.cos(a) * 104, Math.sin(a) * 104, k, a, () => {
            g.shape('#7fbf9a', '-60,0! -20,-40 40,-34 90,0! 40,34 -20,40', 4);
            g.line(3, '-50,0 80,0', { a: 0, col: '#3f7a5c' });
          });
        g.shape('#f06a9a', '0,-112 60,-100 104,-50 108,20 74,80 10,108 -56,96 -104,44 -104,-30 -60,-94', 5);
        g.fill('#d8447a', '20,110! 80,80 110,20 100,-40! 90,20 50,60 0,80');
        for (const q of [
          '-70,-50 -20,-80 40,-70 70,-30',
          '-84,10 -60,50 -10,72 50,60 80,20',
          '-50,-30 -10,-54 40,-40 50,0 20,36 -30,34 -52,6 -40,-20',
          '-26,-8 0,-28 26,-12 20,12 -4,18 -20,6',
        ])
          g.line(6, q, { a: 0.2, b: 0.3, col: '#a82a5c' });
        g.fill('#ff9cc0', '-60,-80! -10,-100 40,-90! 10,-84 -30,-70');
      });
    };
    for (const [a, b, r, s] of [
      [0.05, 0.9, 190, 0.2],
      [0.17, 1.0, 130, 1],
      [-0.01, 0.66, 130, 2],
      [0.95, 0.1, 180, 0.8],
      [0.84, 0.0, 120, 2.4],
      [1.0, 0.32, 110, 1.4],
      [0.97, 0.93, 150, 3],
    ])
      rose(w * a, h * b, r, s);
  },
  // the great hall of the search monks
  temple(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, 0, h, ['#1a0c12', '#3a1a16', '#5a2c18']);
    x.fillRect(0, 0, w, h);
    PT.brush(x, 260, [0, 0, w, h * 0.78], ['#5a2618', '#1c0a10', '#7a3a1c'], { ang: 1.57, len: 240, w: 34, a: 0.09 });
    for (const m of [0, 1]) {
      x.save();
      if (m) {
        x.translate(w, 0);
        x.scale(-1, 1);
      }
      for (const [a, b, c, d] of [
        [0.215, 0.33, 170, 0.33],
        [0.33, 0.35, 120, 0.3],
      ]) {
        x.fillStyle = '#1c0c10';
        x.fillRect(w * a - 10, h * b - 10, c + 20, h * d + 20);
        x.fillStyle = grad(x, 0, h * b, 0, h * (b + d), ['#d99a34', '#8f5a1c']);
        x.fillRect(w * a, h * b, c, h * d);
        PT.trunk(
          x,
          [
            [w * a + c * 0.4, h * (b + d), 0],
            [w * a + c * 0.6, h * (b + d * 0.7), 0],
            [w * a + c * 0.4, h * (b + d * 0.4), 0],
            [w * a + c * 0.7, h * (b + d * 0.15), 0],
          ],
          18,
          { col: '#3a2414', lit: '#6a4424' },
        );
        for (const [p, q] of [
          [0.4, 0.28],
          [0.65, 0.5],
          [0.3, 0.62],
        ]) {
          x.fillStyle = '#274634';
          x.beginPath();
          x.ellipse(w * a + c * p, h * (b + d * q), c * 0.36, h * 0.028, 0, 0, 7);
          x.fill();
          x.fillStyle = '#4a7a4c';
          x.beginPath();
          x.ellipse(w * a + c * p - 6, h * (b + d * q) - 6, c * 0.28, h * 0.016, 0, 0, 7);
          x.fill();
        }
      }
      x.restore();
    }
    // glowing doors in the middle
    PT.glow(x, w / 2, h * 0.56, 620, 'rgba(255,180,80,.8)');
    x.fillStyle = '#241016';
    x.fillRect(w * 0.425, h * 0.4, w * 0.15, h * 0.34);
    for (let i = 0; i < 4; i++) {
      const px = w * 0.43 + i * w * 0.0355;
      x.fillStyle = grad(x, 0, h * 0.42, 0, h * 0.7, ['#ffe9a8', '#ffb347']);
      x.fillRect(px, h * 0.42, w * 0.032, h * 0.28);
      x.fillStyle = '#5a2c18';
      for (let j = 1; j < 6; j++) x.fillRect(px, h * (0.42 + j * 0.047), w * 0.032, 4);
      x.fillRect(px + w * 0.015, h * 0.42, 4, h * 0.28);
    }
    for (let i = 0; i < 4; i++) {
      x.fillStyle = ['#7a3a1c', '#8f4a22', '#a85c2a', '#c07034'][i];
      x.fillRect(w * (0.42 - i * 0.012), h * (0.7 + i * 0.022), w * (0.16 + i * 0.024), h * 0.024);
      x.fillStyle = 'rgba(255,210,120,.6)';
      x.fillRect(w * (0.42 - i * 0.012), h * (0.7 + i * 0.022), w * (0.16 + i * 0.024), 3);
    }
    PT.floor(x, h * 0.785, w, h, { n: 18, cols: ['#4a2216', '#552a1a'], line: '#1f0d0c', vy: h * 0.5, spread: 3 });
    x.save();
    x.globalCompositeOperation = 'screen';
    x.fillStyle = rgrad(x, w / 2, h * 0.8, 0, 620, ['rgba(255,190,80,.75)', 'rgba(255,150,50,.2)', 'rgba(0,0,0,0)']);
    x.beginPath();
    x.moveTo(w * 0.42, h * 0.785);
    x.lineTo(w * 0.58, h * 0.785);
    x.lineTo(w * 0.72, h);
    x.lineTo(w * 0.28, h);
    x.fill();
    x.restore();
    // beams and brackets
    for (const [y, k, c] of [
      [0, 0.06, '#2a1210'],
      [0.075, 0.035, '#4a2016'],
      [0.2, 0.04, '#38180f'],
    ]) {
      x.fillStyle = c;
      x.fillRect(0, h * y, w, h * k);
      x.fillStyle = 'rgba(255,160,80,.35)';
      x.fillRect(0, h * (y + k) - 4, w, 4);
    }
    for (let i = 0; i < 12; i++) {
      x.fillStyle = '#1c0b0c';
      x.fillRect((i * w) / 11 - 14, h * 0.06, 28, h * 0.14);
    }
    for (const m of [0, 1]) {
      x.save();
      if (m) {
        x.translate(w, 0);
        x.scale(-1, 1);
      }
      for (const [a, k, t0] of [
        [0.02, 150, -30],
        [0.17, 96, -12],
      ]) {
        const px = w * a;
        x.fillStyle = grad(
          x,
          px,
          0,
          px + k,
          0,
          ['#4a140e', '#8a2a18', [0.7, '#d8562a'], [0.9, '#ff9a4a'], '#a83c1c'].map((c, i) =>
            Array.isArray(c) ? c : [[0, 0.35, 0, 0, 1][i], c],
          ),
        );
        x.beginPath();
        x.moveTo(px + t0, 0);
        x.lineTo(px + k + t0, 0);
        x.lineTo(px + k, h * 0.8);
        x.lineTo(px, h * 0.8);
        x.fill();
        for (let i = 0; i < 26; i++) {
          x.fillStyle = `rgba(60,16,10,${0.12 + 0.2 * hash(i)})`;
          x.fillRect(px + k * hash(i * 3), h * 0.78 * hash(i * 5), 4, 90 * hash(i * 7));
        }
        x.fillStyle = '#1c0b0c';
        x.fillRect(px - 14, h * 0.785, k + 28, h * 0.03);
        x.fillStyle = '#c98a2e';
        x.fillRect(px - 4 + t0 * 0.72, h * 0.23, k + 8, 12);
      }
      g.line(16, `${w * 0.24},${h * 0.24} ${w * 0.3},${h * 0.2} ${w * 0.34},${h * 0.24} ${w * 0.38},${h * 0.215}`, {
        a: 0.05,
        b: 0.6,
        col: '#c98a2e',
      });
      x.restore();
    }
  },
  // violet emptiness with a magic circle
  astral(x, g, w, h) {
    x.fillStyle = rgrad(x, w / 2, h / 2, 0, w * 0.62, ['#4a2a86', '#2a1858', '#100a26']);
    x.fillRect(0, 0, w, h);
    PT.brush(x, 160, [0, 0, w, h], ['#7a4ad0', '#1a0f3a', '#5a3aa8'], { len: 600, w: 70, a: 0.08 });
    x.strokeStyle = 'rgba(200,170,255,.26)';
    for (const [r, k] of [
      [250, 3],
      [270, 8],
      [480, 3],
      [500, 3],
      [720, 9],
      [745, 3],
    ]) {
      x.lineWidth = k;
      x.beginPath();
      x.arc(w / 2, h / 2, r, 0, 7);
      x.stroke();
    }
    for (let i = 0; i < 24; i++) {
      const a = (i / 24) * 6.2832;
      x.lineWidth = 3;
      x.beginPath();
      x.moveTo(w / 2 + Math.cos(a) * 270, h / 2 + Math.sin(a) * 270);
      x.lineTo(w / 2 + Math.cos(a) * 480, h / 2 + Math.sin(a) * 480);
      x.stroke();
      x.font = '400 46px "Menlo"';
      x.fillStyle = 'rgba(210,180,255,.3)';
      x.save();
      x.translate(w / 2 + Math.cos(a) * 610, h / 2 + Math.sin(a) * 610);
      x.rotate(a + 1.57);
      x.textAlign = 'center';
      x.fillText(String((i * 7) % 10) + '.' + String((i * 37) % 97), 0, 0);
      x.restore();
    }
  },
  // wet night street from above
  street(x, g, w, h) {
    x.fillStyle = '#15131f';
    x.fillRect(0, 0, w, h);
    for (let j = 0; j < 9; j++)
      for (let i = 0; i < 12; i++) {
        const k = hash(i * 3.1 + j * 7.7);
        x.fillStyle = ['#262334', '#2c2839', '#211e2e'][Math.floor(k * 3)];
        const bw = w / 9,
          bh = h / 7,
          px = (i - 0.5 * (j % 2)) * bw;
        x.fillRect(px + 4, j * bh + 4, bw - 8, bh - 8);
      }
    for (const [a, c] of [
      [0.12, '#8a4aff'],
      [0.3, '#ff9a3a'],
      [0.66, '#ffb84a'],
      [0.8, '#3a8aff'],
      [0.94, '#ff4a8a'],
    ])
      for (let i = 0; i < 46; i++) {
        x.globalAlpha = 0.1 + 0.35 * hash(i * 3 + a);
        x.fillStyle = c;
        const y = h * hash(i * 1.9 + a * 9);
        x.fillRect(w * a + (hash(i * 5 + a) - 0.5) * 150, y, 30 + 90 * hash(i * 7), 5 + 7 * hash(i));
      }
    x.globalAlpha = 1;
  },
});
Object.assign(sets, {
  // roof in a thunderstorm
  storm(x, g, w, h) {
    PT.sky(x, w, h, ['#0c1226', '#1f2f58', '#3a5488', '#5a76a8'], {
      y1: h * 0.8,
      a: 0.06,
      cols: ['#6a86b8', '#0a1020', '#2a3c6a'],
      len: 600,
    });
    PT.strato(x, [-100, 0, w + 200, h * 0.4], 20, ['#0b1022', '#1c2a50', '#4a628e'], { w: 130, len: 900, seed: 3, lit: 1 });
    PT.strato(x, [-100, h * 0.3, w + 200, h * 0.34], 14, ['#18244a', '#344a78', '#7e98c2'], { w: 80, len: 800, seed: 9, lit: 1 });
    PT.city(x, h * 0.84, w, { n: 24, h0: 60, h1: 260, cols: ['#101830', '#162040', '#0c1226'], lit: 0.22, cell: 13, seed: 5 });
    const k = '#0a0f1e';
    g.fill(k, `0,${h * 0.52}! ${w * 0.17},${h * 0.52}! ${w * 0.17},${h * 0.9}! 0,${h * 0.9}!`);
    x.fillStyle = '#4a6494';
    x.fillRect(0, h * 0.52, w * 0.17, 5);
    for (const q of [
      [0.03, 0.56],
      [0.1, 0.56],
    ]) {
      x.fillStyle = '#1a2444';
      x.fillRect(w * q[0], h * q[1], 90, 130);
    }
    for (const m of [-1, 1]) g.line(8, `${w * 0.11 + m * 34},${h * 0.53} ${w * 0.11},${h * 0.1}`, { a: 0, b: 0, col: k });
    for (let i = 0; i < 7; i++) {
      const y = h * (0.5 - i * 0.055),
        d = 32 * (1 - i / 8);
      g.line(5, `${w * 0.11 - d},${y} ${w * 0.11 + d},${y - 26}`, { a: 0, b: 0, col: k });
      g.line(5, `${w * 0.11 + d},${y} ${w * 0.11 - d},${y - 26}`, { a: 0, b: 0, col: k });
    }
    g.shape(
      '#1a2444',
      `${w * 0.02},${h * 0.42}! ${w * 0.05},${h * 0.34} ${w * 0.085},${h * 0.38}! ${w * 0.07},${h * 0.47} ${w * 0.035},${h * 0.47}`,
      5,
    );
    x.fillStyle = grad(x, 0, h * 0.84, 0, h, ['#1e2c50', '#0e1630']);
    x.fillRect(0, h * 0.84, w, h * 0.16);
    x.fillStyle = '#6a86b8';
    x.fillRect(0, h * 0.84, w, 5);
    for (let i = 0; i < 60; i++) {
      x.fillStyle = `rgba(150,180,225,${0.08 + 0.22 * hash(i)})`;
      x.fillRect(w * hash(i * 3), h * (0.86 + 0.14 * hash(i * 5)), 60 + 200 * hash(i * 7), 3 + 3 * hash(i));
    }
  },
  // empty square in the rain, one lamp
  square(x, g, w, h) {
    PT.sky(x, w, h, ['#0b1020', '#152344', '#24406a'], { y1: h * 0.72, a: 0.06, cols: ['#2c4a7a', '#0a0e1c', '#3f5f94'], len: 500 });
    PT.city(x, h * 0.72, w, {
      n: 20,
      h0: 50,
      h1: 210,
      cols: ['#0e1730', '#131f3e'],
      lit: 0.12,
      cell: 14,
      seed: 8,
      win: ['#ffb45a', '#d98a4a'],
    });
    x.fillStyle = grad(x, 0, h * 0.7, 0, h, ['#1c3054', '#0c1428']);
    x.fillRect(0, h * 0.7, w, h * 0.3);
    x.fillStyle = 'rgba(255,170,80,.6)';
    x.fillRect(0, h * 0.7, w, 3);
    const lx = w * 0.555;
    for (let i = 0; i < 190; i++) {
      const u = hash(i * 1.7),
        y = h * (0.71 + 0.29 * u),
        o = hash(i * 3.1) > 0.28,
        px = o ? lx + (hash(i * 5.3) - 0.5) * (120 + 300 * u) : w * hash(i * 7.9);
      x.fillStyle = o
        ? `rgba(255,${180 + Math.floor(50 * hash(i))},90,${0.35 + 0.55 * hash(i * 9)})`
        : `rgba(120,160,220,${0.12 + 0.28 * hash(i * 9)})`;
      x.fillRect(px - 60 * hash(i * 2), y, 30 + 130 * hash(i * 4), 3 + 5 * u);
    }
    PT.glow(x, lx + 40, h * 0.1, 760, 'rgba(255,180,80,.75)');
    const k = '#0d0c14',
      P = (a, b, c, d) => {
        x.fillStyle = k;
        x.fillRect(a, b, c, d);
        x.fillStyle = '#ffb45a';
        x.fillRect(a, b, 4, d);
      };
    P(lx - 9, h * 0.12, 18, h * 0.56);
    P(lx - 20, h * 0.55, 40, h * 0.1);
    P(lx - 32, h * 0.64, 64, h * 0.06);
    P(lx - 44, h * 0.69, 88, h * 0.02);
    g.line(12, `${lx},${h * 0.14} ${lx + 16},${h * 0.11} ${lx + 48},${h * 0.115}`, { a: 0, b: 0, col: k });
    g.shape('#ffd98a', `${lx + 22},${h * 0.02}! ${lx + 88},${h * 0.02}! ${lx + 74},${h * 0.1}! ${lx + 36},${h * 0.1}!`, 7);
    g.shape(k, `${lx + 14},${h * 0.02}! ${lx + 55},${h * -0.02}! ${lx + 96},${h * 0.02}!`, 5);
    g.shape(k, `${lx + 34},${h * 0.1}! ${lx + 76},${h * 0.1}! ${lx + 66},${h * 0.118}! ${lx + 44},${h * 0.118}!`, 4);
    g.oval('#fff6d8', lx + 55, h * 0.06, 17, 27);
    PT.glow(x, lx + 55, h * 0.06, 240, 'rgba(255,240,200,.95)');
    PT.beam(x, lx + 55, h * 0.1, 30, lx + 55, h * 0.8, 330, 'rgba(255,190,100,1)', 0.28);
  },
  // Dario's old laboratory at night
  lab(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, 0, h, ['#1b1a22', '#2c2a34', '#17151c']);
    x.fillRect(0, 0, w, h);
    PT.brush(x, 320, [0, 0, w, h], ['#3c3844', '#12101a', '#4a4038'], { ang: 1.57, len: 260, w: 36, a: 0.1 });
    for (let i = 0; i < 16; i++) {
      x.fillStyle = 'rgba(0,0,0,.35)';
      x.fillRect((i * w) / 15, h * 0.5, 5, h * 0.5);
    }
    const F = (px, y, k, c, t) =>
      g.at(px, y, k, 0, () => {
        if (t === 0) {
          g.shape('rgba(190,220,220,.28)', '-14,-190! 14,-190! 14,-110! 60,-40 66,-10 40,0! -40,0! -66,-10 -60,-40 -14,-110!', 5);
          g.fill(c, '-44,-56! 44,-56! 62,-20 42,-4! -42,-4! -62,-20');
        } else if (t === 1) {
          g.shape('rgba(190,220,220,.28)', '-50,-120! -50,-10 -40,0! 40,0! 50,-10 50,-120!', 5);
          g.fill(c, '-46,-70! 46,-70! 46,-10 38,-4! -38,-4! -46,-10');
        } else {
          for (let i = 0; i < 4; i++) {
            g.shape(
              'rgba(190,220,220,.28)',
              `${-66 + i * 38},-120! ${-44 + i * 38},-120! ${-44 + i * 38},-10 ${-55 + i * 38},0 ${-66 + i * 38},-10!`,
              4,
            );
            g.fill(
              i % 2 ? c : '#7fd0a0',
              `${-63 + i * 38},-64! ${-47 + i * 38},-64! ${-47 + i * 38},-12 ${-55 + i * 38},-4 ${-63 + i * 38},-12!`,
            );
          }
          g.shape('#5a3a24', '-84,-48! 78,-48! 78,-34! -84,-34!', 4);
        }
        g.line(4, '-30,-40 -34,-20', { col: 'rgba(255,255,255,.7)' });
      });
    for (const [y, L] of [
      [
        0.5,
        [
          [0.05, 1.1, '#e08a2e', 1],
          [0.13, 1.25, '#e0a63a', 0],
          [0.22, 1, '#c0504a', 2],
          [0.31, 0.8, '#5aa0c8', 1],
        ],
      ],
      [
        0.22,
        [
          [0.07, 0.9, '#7a5ac8', 0],
          [0.17, 0.9, '#e0a63a', 1],
          [0.27, 0.8, '#5aa0c8', 0],
        ],
      ],
    ]) {
      x.fillStyle = '#0c0a10';
      x.fillRect(0, h * y + 22, w * 0.38, 16);
      x.fillStyle = '#6a4630';
      x.fillRect(0, h * y, w * 0.38, 24);
      x.fillStyle = 'rgba(255,190,110,.5)';
      x.fillRect(0, h * y, w * 0.38, 4);
      for (const [a, k, c, t] of L) F(w * a, h * y, k, c, t);
    }
    const a = w * 0.74,
      b = h * 0.06;
    x.fillStyle = '#0c0a10';
    x.fillRect(a - 14, b - 14, 388, 478);
    x.fillStyle = grad(x, 0, b, 0, b + 450, ['#0e1836', '#2a4478']);
    x.fillRect(a, b, 360, 450);
    PT.city(x, b + 450, 360, { x0: a, n: 8, h0: 40, h1: 150, cols: ['#0c142c', '#121c3a'], lit: 0.3, cell: 12 });
    x.fillStyle = '#0c0a10';
    x.fillRect(a + 174, b, 12, 450);
    x.fillRect(a, b + 150, 360, 10);
    x.fillRect(a, b + 300, 360, 10);
    x.fillStyle = '#6a4630';
    x.fillRect(w * 0.68, h * 0.6, w * 0.32, 26);
    x.fillStyle = 'rgba(255,190,110,.5)';
    x.fillRect(w * 0.68, h * 0.6, w * 0.32, 4);
    for (let i = 0; i < 3; i++) {
      x.fillStyle = ['#7a3a2c', '#3a5a6a', '#8a6a34'][i];
      x.fillRect(w * 0.72 - i * 8, h * 0.6 - 30 - i * 28, 170, 26);
    }
    g.shape(
      '#23202a',
      `${w * 0.87},${h * 0.6}! ${w * 0.87},${h * 0.57} ${w * 0.9},${h * 0.56}! ${w * 0.905},${h * 0.5} ${w * 0.885},${h * 0.44}! ${w * 0.9},${h * 0.42}! ${w * 0.925},${h * 0.49} ${w * 0.925},${h * 0.56}! ${w * 0.945},${h * 0.57} ${w * 0.945},${h * 0.6}!`,
      5,
    );
  },
  // blackboard wall
  chalk(x, g, w, h) {
    x.fillStyle = '#4a2f20';
    x.fillRect(0, 0, w, h);
    PT.brush(x, 200, [0, 0, w, h], ['#6a4630', '#2e1c12'], { len: 400, w: 30, da: 0.04, a: 0.16 });
    x.fillStyle = '#1c100a';
    x.fillRect(50, 40, w - 100, h * 0.82);
    x.fillStyle = '#8a5f38';
    x.fillRect(58, 48, w - 116, h * 0.82 - 16);
    x.fillStyle = '#1f3f37';
    x.fillRect(86, 76, w - 172, h * 0.82 - 72);
    PT.brush(x, 150, [86, 90, w - 420, h * 0.7], ['#dcefe4', '#0f2a22', '#8fb8a6'], { len: 420, w: 60, a: 0.035, da: 0.3 });
    x.fillStyle = '#1c100a';
    x.fillRect(58, h * 0.82 + 14, w - 116, 26);
    x.fillStyle = '#a87848';
    x.fillRect(58, h * 0.82 + 10, w - 116, 18);
    for (const [a, c] of [
      [0.2, '#fff'],
      [0.24, '#ffe38a'],
      [0.8, '#fff'],
    ]) {
      x.fillStyle = c;
      x.fillRect(w * a, h * 0.82 + 2, 44, 10);
    }
  },
  // paper with a grid
  grid(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, 0, h, ['#ffe9b8', '#ffd08a', '#ff9a5a']);
    x.fillRect(0, 0, w, h);
    x.strokeStyle = 'rgba(180,80,40,.2)';
    for (let i = 0; i < w / 60; i++) {
      x.lineWidth = i % 5 ? 2 : 4;
      x.beginPath();
      x.moveTo(i * 60, 0);
      x.lineTo(i * 60, h);
      x.moveTo(0, i * 60);
      x.lineTo(w, i * 60);
      x.stroke();
    }
  },
});
// building face in perspective: four corners, rows and columns of windows
function facade(
  x,
  q,
  nx,
  ny,
  {
    wall = '#141a34',
    lit = 0.4,
    seed = 1,
    cols = ['#ffd98a', '#ffc46a', '#fff0c0', '#9fd0ff'],
    dark = '#0b1024',
    gx = 0.22,
    gy = 0.3,
    frame = '#070a18',
  } = {},
) {
  const [A, B, C, D] = q,
    L = (a, b, u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u],
    F = (u, v) => L(L(A, B, u), L(D, C, u), v),
    Q = (p, col) => {
      x.fillStyle = col;
      x.beginPath();
      p.forEach((k, i) => (i ? x.lineTo(k[0], k[1]) : x.moveTo(k[0], k[1])));
      x.fill();
    };
  Q(q, wall);
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const r = hash(i * 13.7 + j * 7.3 + seed * 31),
        u0 = (i + gx) / nx,
        u1 = (i + 1 - gx) / nx,
        v0 = (j + gy) / ny,
        v1 = (j + 1 - gy) / ny;
      Q([F(u0, v0), F(u1, v0), F(u1, v1), F(u0, v1)], r < lit ? cols[Math.floor(hash(r * 97) * cols.length)] : dark);
    }
  x.strokeStyle = frame;
  x.lineWidth = 5;
  x.beginPath();
  q.forEach((k, i) => (i ? x.lineTo(k[0], k[1]) : x.moveTo(k[0], k[1])));
  x.closePath();
  x.stroke();
}
// walkway with railing
function walk(x, a, b, w, { col = '#e08a2a', dk = '#2a1016', h = 46, n } = {}) {
  x.fillStyle = dk;
  x.fillRect(a, b, w, 14);
  x.fillStyle = col;
  x.fillRect(a, b, w, 3);
  x.fillRect(a, b - h, w, 4);
  x.fillRect(a, b - h * 0.55, w, 3);
  for (let i = 0, k = n || Math.round(w / 54); i <= k; i++) x.fillRect(a + (i * w) / k - 2, b - h, 4, h);
}
function worker(g, x, y, s, { hat = '#ffd23f', col = '#d8cfc6', face = 1, arm = 0 } = {}) {
  g.at(x, y, s, 0, () => {
    g.c.scale(face, 1);
    g.shape(col, '-13,0! -12,-42! 12,-42! 13,0! 3,0! 0,-26! -3,0!', 3);
    g.shape(col, '-15,-40! -14,-78 0,-86 14,-78 15,-40!', 3);
    if (arm) g.shape(col, '8,-78! 38,-66! 36,-56! 8,-62!', 3);
    g.oval('#14110f', 0, -96, 13, 14);
    g.oval('#d8a078', 1, -96, 10, 11.5);
    g.shape(hat, '-15,-98! -12,-112 0,-118 12,-112 17,-98!', 3);
  });
}
Object.assign(sets, {
  facade,
  walk,
  worker,
  // gothic hall where the board meets
  council(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, 0, h, ['#090a1a', '#121331', '#1a1024']);
    x.fillRect(0, 0, w, h);
    PT.brush(x, 200, [0, 0, w, h * 0.7], ['#23264e', '#07070f', '#2c2148'], { ang: 1.57, len: 260, w: 40, a: 0.09 });
    for (const [a, b] of [
      [0.115, 90],
      [0.3, 104],
      [0.43, 70],
      [0.57, 70],
      [0.7, 104],
      [0.885, 90],
    ]) {
      const px = w * a,
        y0 = h * 0.2,
        y1 = h * 0.62;
      x.save();
      x.beginPath();
      x.moveTo(px - b / 2, y1);
      x.lineTo(px - b / 2, y0 + 60);
      x.quadraticCurveTo(px - b / 2, y0 + 10, px, y0 - 30);
      x.quadraticCurveTo(px + b / 2, y0 + 10, px + b / 2, y0 + 60);
      x.lineTo(px + b / 2, y1);
      x.closePath();
      x.fillStyle = grad(x, 0, y0, 0, y1, ['#3a6cff', '#1c3cb8', '#0e1c64']);
      x.fill();
      x.lineWidth = 12;
      x.strokeStyle = '#05060f';
      x.stroke();
      x.clip();
      x.fillStyle = '#05060f';
      x.fillRect(px - 4, y0 - 40, 8, y1 - y0 + 40);
      for (let i = 1; i < 6; i++) x.fillRect(px - b, y0 + i * 72, b * 2, 6);
      x.restore();
      PT.glow(x, px, h * 0.4, 230, 'rgba(60,110,255,.34)');
    }
    const col = (px, k) => {
      x.fillStyle = '#05050c';
      x.fillRect(px - k / 2 - 6, 0, k + 12, h * 0.7);
      x.fillStyle = grad(x, px - k / 2, 0, px + k / 2, 0, ['#3c3550', '#6a5a72', '#2a2338', '#151022']);
      x.fillRect(px - k / 2, 0, k, h * 0.7);
      for (let i = 1; i < 4; i++) {
        x.fillStyle = 'rgba(5,4,12,.55)';
        x.fillRect(px - k / 2 + (k * i) / 4, h * 0.27, 4, h * 0.43);
      }
      x.fillStyle = '#05050c';
      x.fillRect(px - k * 0.72, h * 0.215, k * 1.44, h * 0.06);
      x.fillStyle = grad(x, px - k * 0.7, 0, px + k * 0.7, 0, ['#5a4c62', '#a87c52', '#3a2c40']);
      x.fillRect(px - k * 0.68, h * 0.222, k * 1.36, h * 0.044);
    };
    for (const [a, k] of [
      [0.02, 120],
      [0.205, 96],
      [0.795, 96],
      [0.98, 120],
    ])
      col(w * a, k);
    for (const [a, b, y] of [
      [0.02, 0.205, 0.2],
      [0.205, 0.795, -0.06],
      [0.795, 0.98, 0.2],
    ]) {
      const p = [
        [w * a, h * 0.22, 0],
        [w * (a + (b - a) * 0.14), h * (y + 0.02), 0],
        [(w * (a + b)) / 2, h * (y - 0.1), 0],
        [w * (b - (b - a) * 0.14), h * (y + 0.02), 0],
        [w * b, h * 0.22, 0],
      ];
      g.line(54, p, { a: 0, b: 0, col: '#05050c' });
      g.line(40, p, { a: 0, b: 0, col: '#4a3f58' });
      g.line(
        9,
        p.map(q => [q[0], q[1] - 14, 0]),
        { a: 0, b: 0, col: '#8a7288' },
      );
    }
    PT.glow(x, w * 0.14, h * 0.62, 520, 'rgba(255,150,60,.38)');
    PT.glow(x, w * 0.86, h * 0.62, 520, 'rgba(255,150,60,.38)');
  },
  // the round table in front of them
  table(x, g, w, h) {
    const T = `-60,${h * 0.42}! ${w * 0.2},${h * 0.1} ${w * 0.5},${h * 0.02} ${w * 0.8},${h * 0.1} ${w + 60},${h * 0.42}! ${w + 60},${h + 40}! -60,${h + 40}!`;
    x.fillStyle = grad(x, 0, 0, 0, h, ['#a8602a', '#5a2a16', '#2a120e']);
    g.path(T);
    x.fill();
    g.clip(T, () => {
      for (let i = 0; i < 30; i++) {
        x.fillStyle = `rgba(255,${170 + 40 * hash(i)},90,${0.06 + 0.16 * hash(i * 3)})`;
        x.fillRect(w * hash(i * 5.1), h * hash(i * 7.7), 60 + 260 * hash(i), 5 + 7 * hash(i * 2));
      }
    });
    g.edge(8, T);
  },
  // night city from the street, low angle
  downtown(x, g, w, h) {
    PT.sky(x, w, h, ['#060a22', '#0f1c4c', '#2c3f86', '#6a5aa0'], {
      y1: h * 0.85,
      a: 0.06,
      cols: ['#2a4090', '#070a20', '#4a55a4'],
      len: 520,
    });
    require('./fx').fx.stars(x, 1, { n: 160, seed: 4 });
    x.globalAlpha = 1;
    PT.strato(x, [-100, h * 0.12, w + 200, h * 0.34], 12, ['#0c1438', '#1f2f6a', '#4a5fa8'], { w: 80, len: 620, seed: 5, lit: 1 });
    PT.city(x, h * 0.86, w, { n: 30, h0: 90, h1: 330, cols: ['#0c1434', '#121c46', '#0a1030'], lit: 0.42, cell: 13, seed: 3 });
    const F = (q, a, b, o) => facade(x, q, a, b, o);
    F(
      [
        [w * 0.2, h * 0.3],
        [w * 0.305, h * 0.36],
        [w * 0.285, h * 0.9],
        [w * 0.17, h * 0.9],
      ],
      7,
      22,
      { wall: '#1a2350', lit: 0.5, seed: 4 },
    );
    F(
      [
        [w * 0.7, h * 0.34],
        [w * 0.8, h * 0.28],
        [w * 0.83, h * 0.9],
        [w * 0.715, h * 0.9],
      ],
      7,
      22,
      { wall: '#18204a', lit: 0.46, seed: 6 },
    );
    F(
      [
        [w * 0.075, -h * 0.06],
        [w * 0.215, h * 0.06],
        [w * 0.17, h * 0.95],
        [-w * 0.02, h * 0.95],
      ],
      8,
      26,
      { wall: '#1d1a44', lit: 0.5, seed: 1, cols: ['#ffd98a', '#ffb45a', '#fff0c0', '#ff8fb8'] },
    );
    F(
      [
        [w * 0.79, h * 0.02],
        [w * 0.93, -h * 0.08],
        [w * 1.03, h * 0.95],
        [w * 0.835, h * 0.95],
      ],
      8,
      26,
      { wall: '#1a1840', lit: 0.5, seed: 2, cols: ['#ffd98a', '#9fd0ff', '#fff0c0', '#7af0d0'] },
    );
    F(
      [
        [-w * 0.1, -h * 0.1],
        [w * 0.075, -h * 0.06],
        [-w * 0.02, h * 0.95],
        [-w * 0.1, h * 0.95],
      ],
      4,
      24,
      { wall: '#100e2a', lit: 0.3, seed: 9 },
    );
    x.fillStyle = grad(x, 0, h * 0.88, 0, h, ['#1c2450', '#0a0c20']);
    x.fillRect(0, h * 0.88, w, h * 0.12);
    PT.glow(x, w / 2, h * 0.9, 900, 'rgba(120,150,255,.4)');
  },
  // the secret works
  works(x, g, w, h) {
    x.fillStyle = grad(x, 0, 0, 0, h, ['#4a0a14', '#a01c22', '#5c0f18']);
    x.fillRect(0, 0, w, h);
    PT.brush(x, 260, [0, 0, w, h], ['#d83428', '#3a0810', '#ff5a3a'], { ang: 1.57, len: 260, w: 36, a: 0.07 });
    for (let i = 0; i < 9; i++) {
      x.fillStyle = 'rgba(40,6,14,.75)';
      x.fillRect((i * w) / 8 - 9, 0, 18, h * 0.8);
    }
    for (const y of [0.05, 0.17, 0.31]) {
      x.fillStyle = '#2a0810';
      x.fillRect(0, h * y, w, 12);
      x.fillRect(0, h * y + 52, w, 8);
      for (let i = 0; i < w / 60; i++)
        g.line(6, `${i * 60},${h * y + 8} ${i * 60 + 30},${h * y + 54} ${i * 60 + 60},${h * y + 8}`, { a: 0, b: 0, col: '#2a0810' });
    }
    for (const a of [0.12, 0.4, 0.66, 0.9]) {
      x.fillStyle = '#1a060c';
      x.fillRect(w * a - 3, 0, 6, h * 0.1);
      g.shape(
        '#3a1016',
        `${w * a - 62},${h * 0.13}! ${w * a - 40},${h * 0.1} ${w * a},${h * 0.092} ${w * a + 40},${h * 0.1} ${w * a + 62},${h * 0.13}!`,
        5,
      );
      g.oval('#ffb09a', w * a, h * 0.132, 54, 8);
      PT.glow(x, w * a, h * 0.15, 260, 'rgba(255,90,60,.6)');
    }
    PT.glow(x, w * 0.62, h * 0.4, 900, 'rgba(255,80,50,.4)');
  },
});
