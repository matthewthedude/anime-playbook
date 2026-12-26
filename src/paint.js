// Background painter's kit: cel clouds, foliage, city lights, floors, smoke, light.
const { Ink, lerp, clamp, smooth, hash, ease } = require('./ink');
const { W, H, grad, rgrad, text } = require('./stage');
const { brush } = require('./sets');
const R = Math.random,
  P = {
    brush,
    sky(x, w, h, st, { n = 260, a = 0.05, cols, seed = 1, len = 420, y1 = h } = {}) {
      x.fillStyle = grad(x, 0, 0, 0, y1, st);
      x.fillRect(0, 0, w, h);
      brush(x, n, [-100, 0, w, y1], cols || ['#ffffff', st[0][1] || st[0], '#ffffff'], { len, w: 46, da: 0.12, a, seed });
    },
    // towering summer cloud: flat tones, puffs along the outline
    cumulus(x, cx, by, w, h, { seed = 1, cols = ['#8fb2d4', '#c4d9ea', '#f1f6f9', '#ffffff'], lx = -0.35, ly = -0.75, n = 46 } = {}) {
      const L = [];
      for (let i = 0; i < n; i++) {
        const u = hash(i * 1.71 + seed) * 2 - 1,
          top = Math.pow(1 - Math.abs(u) ** 1.7, 0.8) * (0.62 + 0.38 * Math.sin(u * 5 + seed)),
          v = Math.sqrt(hash(i * 2.93 + seed * 2)),
          r = h * (0.09 + 0.15 * hash(i * 3.77 + seed)) * (1.15 - 0.5 * v) * (1 - 0.35 * Math.abs(u));
        L.push([cx + u * w * 0.5, by - top * h * v * 0.86 - r * 0.3, r]);
      }
      L.sort((a, b) => a[1] - b[1]);
      x.save();
      x.beginPath();
      x.rect(cx - w, by - h * 1.6, w * 2, h * 1.6);
      x.clip();
      [
        [0, 1, 0],
        [0.16, 0.93, 1],
        [0.34, 0.76, 2],
        [0.5, 0.5, 3],
      ].forEach(([o, k, c], j) => {
        x.fillStyle = cols[c];
        for (const [a, b, r] of L) {
          if (j > 1 && b > by - h * 0.14 * j) continue;
          x.beginPath();
          x.ellipse(a + lx * r * o * 1.1, b + ly * r * o, r * k * 1.12, r * k, 0, 0, 7);
          x.fill();
        }
      });
      x.restore();
      x.save();
      x.globalAlpha = 0.9;
      const g = new Ink(x);
      for (let i = 0; i < 9; i++) {
        const u = hash(i * 5.1 + seed) - 0.5;
        g.line(
          h * 0.07 * (0.5 + hash(i * 3 + seed)),
          [
            [cx + (u - 0.3) * w, by - 4 + (i % 3) * 6, 0],
            [cx + u * w, by + (i % 3) * 5, 0],
            [cx + (u + 0.3) * w, by - 2 + (i % 2) * 8, 0],
          ],
          { a: 0.5, b: 0.5, col: cols[i % 2] },
        );
      }
      x.restore();
    },
    // long torn evening clouds. cols: shadow, body, lit edge
    strato(x, area, n, cols, { seed = 1, w = 60, len = 700, sl = -0.04, lit = 1 } = {}) {
      const g = new Ink(x);
      for (let i = 0; i < n; i++) {
        const px = area[0] + hash(i * 1.37 + seed) * area[2],
          py = area[1] + hash(i * 2.91 + seed) * area[3],
          L = len * (0.35 + 0.9 * hash(i * 4.3 + seed)),
          k = w * (0.35 + hash(i * 6.1 + seed)),
          m = 3 + Math.floor(hash(i * 3.3) * 4);
        for (let j = 0; j < m; j++) {
          const ox = (hash(i * 9 + j * 3.1 + seed) - 0.5) * L * 0.9,
            oy = (hash(i * 7 + j * 2.3 + seed) - 0.5) * k * 1.5,
            l = L * (0.3 + 0.6 * hash(i + j * 5.7)),
            q = d => [
              [px + ox - l / 2, py + oy + d, 0],
              [px + ox - l * 0.2, py + oy + d - k * 0.2, 0],
              [px + ox + l * 0.15, py + oy + d + k * 0.1, 0],
              [px + ox + l / 2, py + oy + d + sl * l, 0],
            ];
          g.line(k, q(0), { a: 0.45, b: 0.45, col: cols[0] });
          g.line(k * 0.72, q(lit * k * 0.16), { a: 0.45, b: 0.45, col: cols[1] });
          g.line(k * 0.26, q(lit * k * 0.36), { a: 0.5, b: 0.5, col: cols[2] });
        }
      }
    },
    // leaves: dabs in 3-4 tones, light from the upper left
    leaves(
      x,
      cx,
      cy,
      rx,
      ry,
      { seed = 1, n = 420, s = 15, cols = ['#16321f', '#2a5a30', '#4f8a3c', '#a5c957'], lx = -0.5, ly = -0.8, hole = 0 } = {},
    ) {
      x.fillStyle = cols[0];
      for (let i = 0; i < 26; i++) {
        const a = hash(i * 2.1 + seed) * 6.283,
          d = Math.sqrt(hash(i * 3.9 + seed)) * 0.62,
          q = 0.3 + 0.14 * hash(i * 5.3 + seed);
        x.beginPath();
        x.ellipse(cx + Math.cos(a) * rx * d, cy + Math.sin(a) * ry * d, rx * q, ry * q, 0, 0, 7);
        x.fill();
      }
      for (let c = 0; c < cols.length; c++) {
        x.fillStyle = cols[c];
        const m = Math.round(n * [1, 0.8, 0.55, 0.3][c]);
        for (let i = 0; i < m; i++) {
          const a = hash(i * 1.91 + c * 17 + seed) * 6.283,
            d = Math.sqrt(hash(i * 3.17 + c * 5 + seed)) * (1 - c * 0.06),
            px = cx + Math.cos(a) * rx * d + lx * rx * 0.16 * c,
            py = cy + Math.sin(a) * ry * d + ly * ry * 0.16 * c,
            lump = Math.sin(px * 0.021 + seed) * Math.cos(py * 0.027 + seed * 2);
          if (c && lump < -0.25 + c * 0.22) continue;
          const k = s * (0.6 + 0.8 * hash(i * 2.3 + c));
          x.beginPath();
          x.ellipse(px, py, k, k * 0.52, hash(i * 7.7 + c) * 3.14, 0, 7);
          x.fill();
        }
      }
    },
    trunk(x, pts, w, { col = '#3b2a22', lit = '#7a5a40' } = {}) {
      const g = new Ink(x);
      g.line(w, pts, { a: 0, b: 0.7, col });
      g.line(
        w * 0.26,
        pts.map(p => [p[0] - w * 0.26, p[1], p[2] || 0]),
        { a: 0.1, b: 0.5, col: lit },
      );
    },
    // skyline with lit windows
    city(
      x,
      y0,
      w,
      {
        seed = 1,
        n = 26,
        h0 = 120,
        h1 = 420,
        cols = ['#1a2036', '#232a45', '#141829'],
        win = ['#ffd98a', '#ffe9b8', '#9fd0ff'],
        lit = 0.4,
        cell = 15,
        x0 = 0,
        edge,
        ant = 1,
      } = {},
    ) {
      let px = x0 - 30,
        i = 0;
      while (px < x0 + w + 30) {
        const bw = 46 + hash(i * 1.3 + seed) * (w / n) * 1.5,
          bh = h0 + (h1 - h0) * Math.pow(hash(i * 2.7 + seed), 1.5);
        x.fillStyle = cols[i % cols.length];
        x.fillRect(px, y0 - bh, bw + 1, bh + 4);
        if (edge) {
          x.fillStyle = edge;
          x.fillRect(px, y0 - bh, 3, bh);
          x.fillRect(px, y0 - bh, bw, 3);
        }
        if (ant && hash(i * 9.1 + seed) > 0.7) {
          x.fillStyle = cols[i % cols.length];
          x.fillRect(px + bw * 0.45, y0 - bh - 46, 4, 46);
        }
        const m = Math.max(2, Math.floor((bw - 10) / cell)),
          st = (bw - 10) / m;
        for (let a = 0; a < m; a++)
          for (let b = 0; b < (bh - 16) / (cell * 1.25); b++)
            if (hash(a * 3.1 + b * 7.7 + i * 11 + seed) < lit) {
              x.globalAlpha = 0.45 + 0.55 * hash(a * 5 + b * 3 + i);
              x.fillStyle = win[Math.floor(hash(a + b * 2 + i * 5) * win.length)];
              x.fillRect(px + 7 + a * st, y0 - bh + 12 + b * cell * 1.25, st * 0.55, cell * 0.62);
            }
        x.globalAlpha = 1;
        px += bw + (hash(i * 4.4 + seed) > 0.8 ? 14 : 0);
        i++;
      }
    },
    // floor boards or tiles running to a vanishing point
    floor(x, y0, w, h, { vx = w / 2, vy = y0 - 60, n = 22, cols = ['#4b2a1c', '#5b3422'], line = '#2a150e', rows = 0, spread = 3 } = {}) {
      x.save();
      x.beginPath();
      x.rect(0, y0, w, h - y0);
      x.clip();
      for (let i = -n; i < n; i++) {
        const a = (i / n) * w * spread,
          b = ((i + 1) / n) * w * spread,
          k = (h - vy) / 1;
        x.fillStyle = cols[(i + n * 2) % cols.length];
        x.beginPath();
        x.moveTo(vx, vy);
        x.lineTo(vx + a, h);
        x.lineTo(vx + b, h);
        x.fill();
        x.strokeStyle = line;
        x.lineWidth = 3;
        x.beginPath();
        x.moveTo(vx, vy);
        x.lineTo(vx + a, h);
        x.stroke();
      }
      for (let r = 1; r <= rows; r++) {
        const y = vy + ((h - vy) / r) * 0.98;
        if (y < y0) break;
        x.beginPath();
        x.moveTo(0, y);
        x.lineTo(w, y);
        x.stroke();
      }
      x.restore();
    },
    brick(x, a, b, w, h, { bw = 74, bh = 30, cols = ['#4a3436', '#553c3a', '#3f2c31'], gap = '#241a1e', seed = 1 } = {}) {
      x.save();
      x.beginPath();
      x.rect(a, b, w, h);
      x.clip();
      x.fillStyle = gap;
      x.fillRect(a, b, w, h);
      for (let j = 0, y = b; y < b + h; y += bh, j++)
        for (let px = a - ((j % 2) * bw) / 2; px < a + w; px += bw) {
          x.fillStyle = cols[Math.floor(hash(px * 0.37 + y * 1.1 + seed) * cols.length)];
          x.fillRect(px + 2, y + 2, bw - 4, bh - 4);
        }
      x.restore();
    },
    // soft beam of light
    beam(x, ax, ay, w0, bx, by, w1, col, a = 0.3) {
      x.save();
      x.globalCompositeOperation = 'screen';
      x.globalAlpha = a;
      const dx = bx - ax,
        dy = by - ay,
        L = Math.hypot(dx, dy),
        nx = -dy / L,
        ny = dx / L;
      const g = x.createLinearGradient(ax, ay, bx, by);
      g.addColorStop(0, col);
      g.addColorStop(1, 'rgba(0,0,0,0)');
      x.fillStyle = g;
      for (const k of [1, 0.72, 0.45]) {
        x.beginPath();
        x.moveTo(ax + nx * w0 * k, ay + ny * w0 * k);
        x.lineTo(bx + nx * w1 * k, by + ny * w1 * k);
        x.lineTo(bx - nx * w1 * k, by - ny * w1 * k);
        x.lineTo(ax - nx * w0 * k, ay - ny * w0 * k);
        x.fill();
      }
      x.restore();
    },
    glow(x, cx, cy, r, col, a = 1) {
      x.save();
      x.globalCompositeOperation = 'screen';
      x.globalAlpha = a;
      x.fillStyle = rgrad(x, cx, cy, 0, r, [col, 'rgba(0,0,0,0)']);
      x.fillRect(cx - r, cy - r, r * 2, r * 2);
      x.restore();
    },
    candle(x, px, py, k, t, i = 0) {
      const g = new Ink(x);
      x.save();
      x.translate(px, py);
      x.scale(k, k);
      g.shape('#f0dfc0', '-9,0! 9,0! 10,70! -10,70!', 2.6);
      g.fill('#b99c78', '3,2! 9,2! 10,68! 4,68!');
      const f = Math.sin(t * 13 + i * 2.3) * 2.4,
        h = 34 + Math.sin(t * 17 + i) * 4;
      P.glow(x, 0, -14, 120, 'rgba(255,170,70,.75)');
      g.fill('#ff9a2e', `0,2 -10,-10 ${f},${-h} 10,-10`);
      g.fill('#fff0b0', `0,0 -5,-8 ${f * 0.6},${-h * 0.6} 5,-8`);
      x.restore();
    },
    chalk(x, s, px, py, size, { col = '#eef3ee', w = 700, font = 'Chalkduster', rot = 0, a = 1 } = {}) {
      text(x, s, px, py, size, { font, w: 400, col, rot, a });
    },
  };
module.exports = P;
