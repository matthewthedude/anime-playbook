// Effects drawn in code: clean flat shapes, animated on twos like cel effects.
const { Ink, lerp, clamp, smooth, hash, ease } = require('./ink');
const { W, H, grad, rgrad, text } = require('./stage');
const T2 = t => Math.floor(t * 12) / 12;
const fx = {
  embers(x, t, { n = 60, col = ['#ffd27a', '#ff9a3c', '#ff6a2a'], up = 120, wind = 30, seed = 1, s = 1, y0 = H } = {}) {
    for (let i = 0; i < n; i++) {
      const a = hash(i + seed),
        b = hash(i * 1.7 + seed * 3),
        sp = 0.5 + hash(i * 2.3 + seed),
        y = y0 - ((b * 1.2 * y0 + t * up * sp) % (y0 * 1.2)),
        xx = ((a * W * 1.2 + t * wind * sp + Math.sin(t * 2 + i) * 18) % (W * 1.2)) - W * 0.1,
        r = (1.4 + 3.2 * hash(i * 3.9 + seed)) * s;
      x.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 5 * sp + i));
      x.fillStyle = col[i % col.length];
      x.beginPath();
      x.ellipse(xx, y, r * 1.5, r * 0.8, t * 2 + i, 0, 7);
      x.fill();
    }
    x.globalAlpha = 1;
  },
  papers(x, t, { n = 14, seed = 5, wind = 160, fall = 70, s = 1, col = '#e9dcc3', back = '#a88b68', line = '#7d6b57', z = 0 } = {}) {
    t = T2(t);
    for (let i = 0; i < n; i++) {
      const a = hash(i * 7.1 + seed),
        b = hash(i * 3.3 + seed),
        sp = 0.6 + hash(i + seed * 2) * 0.9,
        k = (0.5 + hash(i * 9.7 + seed) * 0.9) * s,
        px = ((a * W * 1.4 + t * wind * sp) % (W * 1.4)) - W * 0.2,
        py = ((b * H * 1.4 + t * fall * sp) % (H * 1.4)) - H * 0.2 + Math.sin(t * 1.8 * sp + i) * 40,
        fl = Math.cos(t * 3.1 * sp + i * 1.3),
        r = Math.sin(t * 1.4 * sp + i * 2) * 0.8 + i;
      x.save();
      x.translate(px, py);
      x.rotate(r);
      x.scale(k, k * (Math.abs(fl) < 0.12 ? 0.12 * Math.sign(fl || 1) : fl));
      x.transform(1, 0.15, Math.sin(t + i) * 0.25, 1, 0, 0);
      x.fillStyle = fl > 0 ? col : back;
      x.strokeStyle = '#1a1210';
      x.lineWidth = 2.5;
      x.beginPath();
      x.moveTo(-34, -46);
      x.quadraticCurveTo(0, -40 - 8 * fl, 34, -46);
      x.lineTo(36, 46);
      x.quadraticCurveTo(0, 38 + 8 * fl, -34, 46);
      x.closePath();
      x.fill();
      x.stroke();
      if (fl > 0) {
        x.strokeStyle = line;
        x.lineWidth = 2;
        for (let j = 0; j < 6; j++) {
          x.beginPath();
          x.moveTo(-24, -30 + j * 12);
          x.lineTo(j === 5 ? 4 : 24, -30 + j * 12);
          x.stroke();
        }
      }
      x.restore();
    }
  },
  star(x, px, py, r, col = '#fff', rot = 0, thin = 0.09, n = 4) {
    x.save();
    x.translate(px, py);
    x.rotate(rot);
    x.fillStyle = col;
    x.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = (i * Math.PI) / n,
        q = i % 2 ? r * thin : r;
      i ? x.lineTo(Math.cos(a) * q, Math.sin(a) * q) : x.moveTo(q, 0);
    }
    x.closePath();
    x.fill();
    x.restore();
  },
  glint(x, px, py, k, size = 300, col = '#fff') {
    if (k <= 0 || k >= 1) return;
    const s = Math.sin(Math.PI * Math.pow(k, 0.6));
    x.save();
    x.globalCompositeOperation = 'screen';
    x.fillStyle = rgrad(x, px, py, 0, size * 0.6 * s, ['rgba(255,255,255,.95)', 'rgba(255,235,200,.35)', 'rgba(255,235,200,0)']);
    x.fillRect(px - size, py - size, size * 2, size * 2);
    x.restore();
    fx.star(x, px, py, size * s, col, k * 0.5, 0.045);
    fx.star(x, px, py, size * 0.45 * s, col, k * 0.5 + Math.PI / 4, 0.07);
  },
  sparkles(x, t, { n = 16, seed = 3, cols = ['#fff', '#fff6b8', '#ffd6ef'], size = 34, area = [0, 0, W, H], sp = 1.2 } = {}) {
    for (let i = 0; i < n; i++) {
      const ph = (t * sp * (0.6 + 0.6 * hash(i + seed)) + hash(i * 4.4 + seed)) % 1,
        cyc = Math.floor(t * sp * (0.6 + 0.6 * hash(i + seed)) + hash(i * 4.4 + seed)),
        px = area[0] + area[2] * hash(i * 3.7 + cyc * 1.9 + seed),
        py = area[1] + area[3] * hash(i * 5.9 + cyc * 2.7 + seed);
      fx.star(x, px, py, size * (0.4 + hash(i * 1.3)) * Math.sin(Math.PI * ph), cols[i % cols.length], 0, 0.16);
    }
  },
  bubbles(x, t, { n = 26, seed = 2, col = 'rgba(255,255,255,.5)', s = 1 } = {}) {
    for (let i = 0; i < n; i++) {
      const a = hash(i + seed),
        r = (18 + 70 * hash(i * 2.2 + seed)) * s,
        y = H + 120 - ((hash(i * 3.1 + seed) * (H + 240) + t * (24 + 40 * a)) % (H + 240));
      x.globalAlpha = 0.35 + 0.5 * hash(i * 5.3);
      x.fillStyle = col;
      x.beginPath();
      x.arc(a * W + Math.sin(t + i) * 20, y, r, 0, 7);
      x.fill();
    }
    x.globalAlpha = 1;
  },
  // lines rushing to a point
  focus(x, t, { cx = W / 2, cy = H / 2, r0 = 420, n = 120, col = '#fff', seed = 1, w = 14, a = 1 } = {}) {
    const k = Math.floor(t * 12);
    x.globalAlpha = a;
    x.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const an = ((i + hash(i + k * 7.7 + seed)) / n) * Math.PI * 2,
        r = r0 * (0.85 + 0.7 * hash(i * 3.3 + k * 2.1 + seed)),
        ww = (w * (0.3 + hash(i * 1.9 + k))) / 1100,
        R = 1500;
      x.beginPath();
      x.moveTo(cx + Math.cos(an) * r * 1.25, cy + Math.sin(an) * r);
      x.lineTo(cx + Math.cos(an - ww) * R, cy + Math.sin(an - ww) * R);
      x.lineTo(cx + Math.cos(an + ww) * R, cy + Math.sin(an + ww) * R);
      x.fill();
    }
    x.globalAlpha = 1;
  },
  speed(x, t, { n = 60, dir = 1, cols = ['#fff'], seed = 4, y0 = 0, y1 = H, len = 900, w = 9, sp = 4200, rot = 0, a = 1 } = {}) {
    x.save();
    x.globalAlpha = a;
    if (rot) {
      x.translate(W / 2, H / 2);
      x.rotate(rot);
      x.scale(1.25, 1.25);
      x.translate(-W / 2, -H / 2);
    }
    for (let i = 0; i < n; i++) {
      const L = len * (0.4 + hash(i * 2.9 + seed)),
        y = lerp(y0, y1, hash(i * 7.3 + seed)),
        p = ((hash(i + seed) * (W + L * 2) + t * sp * (0.7 + 0.6 * hash(i * 1.1))) % (W + L * 2)) - L,
        xx = dir > 0 ? p : W - p,
        h = w * (0.25 + hash(i * 4.7));
      x.fillStyle = cols[i % cols.length];
      x.beginPath();
      x.moveTo(xx - L / 2, y);
      x.lineTo(xx, y - h / 2);
      x.lineTo(xx + L / 2, y);
      x.lineTo(xx, y + h / 2);
      x.fill();
    }
    x.restore();
  },
  rain(x, t, { n = 160, a = 0.5, col = '#cfe3f5', ang = 0.14, len = 90, sp = 2600, seed = 1, w = 2.2 } = {}) {
    x.save();
    x.globalAlpha = a;
    x.strokeStyle = col;
    x.lineCap = 'round';
    for (let i = 0; i < n; i++) {
      const d = 0.5 + hash(i * 3.1 + seed),
        y = ((hash(i + seed) * (H + 300) + t * sp * d) % (H + 300)) - 150,
        k = Math.floor((hash(i + seed) * (H + 300) + t * sp * d) / (H + 300)),
        px = hash(i * 5.7 + k * 1.3 + seed) * (W + 400) - 200 - y * ang;
      x.lineWidth = w * d;
      x.beginPath();
      x.moveTo(px, y);
      x.lineTo(px - len * d * ang, y + len * d);
      x.stroke();
    }
    x.restore();
  },
  splash(x, t, { n = 40, y0 = H * 0.85, y1 = H, col = '#d6e8f7', seed = 2 } = {}) {
    const k = Math.floor(t * 12);
    x.strokeStyle = col;
    x.lineWidth = 2;
    for (let i = 0; i < n; i++) {
      const a = hash(i + k * 3.7 + seed),
        b = hash(i * 2 + k * 1.7 + seed),
        s = 6 + 14 * b;
      x.globalAlpha = 0.5;
      x.beginPath();
      x.ellipse(a * W, lerp(y0, y1, b), s, s * 0.3, 0, Math.PI, 0);
      x.stroke();
    }
    x.globalAlpha = 1;
  },
  snow(x, t, { n = 180, wind = 500, fall = 260, seed = 1, s = 1, col = '#fff', a = 0.9 } = {}) {
    x.fillStyle = col;
    for (let i = 0; i < n; i++) {
      const d = 0.4 + 1.1 * hash(i * 3.3 + seed),
        px = ((hash(i + seed) * (W + 200) + t * wind * d) % (W + 200)) - 100,
        py = ((hash(i * 1.9 + seed) * (H + 100) + t * fall * d + Math.sin(t * 2 + i) * 20) % (H + 100)) - 50,
        r = 2.6 * d * d * s + 1;
      x.globalAlpha = a * (0.4 + 0.6 * hash(i * 7));
      x.beginPath();
      x.ellipse(px, py, r * (1 + Math.abs(wind) / 700), r, wind > 0 ? 0.35 : -0.35, 0, 7);
      x.fill();
    }
    x.globalAlpha = 1;
  },
  confetti(x, t, { n = 130, seed = 1, cols = ['#ff5a5f', '#ffd23f', '#3bceac', '#4d8bff', '#ff8fd2', '#fff'], fall = 330, s = 1 } = {}) {
    t = T2(t);
    for (let i = 0; i < n; i++) {
      const d = 0.6 + 0.8 * hash(i * 2.7 + seed),
        py = ((hash(i + seed) * (H + 160) + t * fall * d) % (H + 160)) - 80,
        px = hash(i * 4.1 + seed) * W + Math.sin(t * 2 * d + i) * 60,
        f = Math.cos(t * 9 * d + i);
      x.save();
      x.translate(px, py);
      x.rotate(t * 3 * d + i);
      x.scale(1, f);
      x.fillStyle = cols[i % cols.length];
      x.fillRect(-11 * s * d, -6 * s * d, 22 * s * d, 12 * s * d);
      x.restore();
    }
  },
  bills(x, t, { n = 40, seed = 1, fall = 260, s = 1, wind = 0, clear } = {}) {
    t = T2(t);
    for (let i = 0; i < n; i++) {
      const d = 0.6 + 0.8 * hash(i * 2.7 + seed),
        py = ((hash(i + seed) * (H + 260) + t * fall * d) % (H + 260)) - 130,
        px = ((hash(i * 4.1 + seed) * W * 1.2 + t * wind * d + Math.sin(t * 1.7 * d + i) * 90) % (W * 1.2)) - W * 0.1,
        f = Math.cos(t * 4 * d + i);
      if (clear && Math.hypot(px - clear[0], py - clear[1]) < clear[2]) continue;
      x.save();
      x.translate(px, py);
      x.rotate(Math.sin(t * d + i) * 0.9 + i);
      x.scale(d * s, d * s * (Math.abs(f) < 0.15 ? 0.15 : f));
      fx.bill(x);
      x.restore();
    }
  },
  bill(x) {
    x.fillStyle = '#7fae74';
    x.strokeStyle = '#16200f';
    x.lineWidth = 3;
    x.beginPath();
    x.rect(-62, -28, 124, 56);
    x.fill();
    x.stroke();
    x.strokeStyle = '#d8ecc7';
    x.lineWidth = 2.5;
    x.strokeRect(-53, -20, 106, 40);
    x.fillStyle = '#d8ecc7';
    x.beginPath();
    x.ellipse(0, 0, 17, 17, 0, 0, 7);
    x.fill();
    x.fillStyle = '#2f5428';
    x.font = '700 25px "Times New Roman"';
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    x.fillText('$', 0, 1);
  },
  bolt(x, px, py, qx, qy, { seed = 1, w = 14, col = '#fff', glow = '#9fc4ff', j = 60, n = 9, fork = 1 } = {}) {
    const p = [[px, py]];
    for (let i = 1; i < n; i++) {
      const u = i / n,
        k = (hash(i * 3.7 + seed) - 0.5) * 2 * j,
        dx = qx - px,
        dy = qy - py,
        L = Math.hypot(dx, dy) || 1;
      p.push([px + dx * u - (dy / L) * k, py + dy * u + (dx / L) * k]);
    }
    p.push([qx, qy]);
    const g = new Ink(x);
    x.save();
    x.shadowColor = glow;
    x.shadowBlur = 40;
    const q = p.map(a => [a[0], a[1], 1]);
    g.line(w * 1.9, q, { a: 0, b: 0.8, col: glow });
    x.shadowBlur = 0;
    g.line(w, q, { a: 0, b: 0.8, col });
    x.restore();
    if (fork)
      for (const i of [3, 5, 6]) {
        if (!p[i]) continue;
        fx.bolt(x, p[i][0], p[i][1], p[i][0] + (hash(i + seed * 2) - 0.5) * 380, p[i][1] + 90 + 200 * hash(i * 2 + seed), {
          seed: seed + i * 9,
          w: w * 0.5,
          col,
          glow,
          j: j * 0.5,
          n: 6,
          fork: 0,
        });
      }
  },
  rays(x, cx, cy, t, { n = 18, cols = ['rgba(255,220,140,.35)', 'rgba(255,220,140,0)'], sp = 0.1, R = 1700 } = {}) {
    x.save();
    x.translate(cx, cy);
    x.rotate(t * sp);
    for (let i = 0; i < n * 2; i++) {
      const a = (i * Math.PI) / n;
      x.fillStyle = cols[i % 2];
      x.beginPath();
      x.moveTo(0, 0);
      x.lineTo(Math.cos(a) * R, Math.sin(a) * R);
      x.lineTo(Math.cos(a + Math.PI / n) * R, Math.sin(a + Math.PI / n) * R);
      x.fill();
    }
    x.restore();
  },
  smoke(x, px, py, t, { n = 12, r = 90, col = '#efe6dc', sh = '#b9aaa5', ink = '#1a1412', spread = 260, seed = 1, life = 1 } = {}) {
    const g = new Ink(x),
      k = clamp(t / life);
    if (k <= 0 || k >= 1) return;
    const L = [];
    for (let i = 0; i < n; i++) {
      const a = hash(i + seed) * 6.283,
        d = spread * ease.out(k) * (0.35 + 0.75 * hash(i * 2.3 + seed));
      L.push([
        px + Math.cos(a) * d,
        py + Math.sin(a) * d * 0.7 - k * 60,
        r * (0.55 + 0.6 * hash(i * 3.9 + seed)) * (1 - k * k) * Math.min(1, k * 8 + 0.4),
      ]);
    }
    for (const [a, b, c] of L) g.oval(ink, a, b, c + 5, c + 5);
    for (const [a, b, c] of L) g.oval(sh, a, b, c, c);
    for (const [a, b, c] of L) g.oval(col, a - c * 0.14, b - c * 0.16, c * 0.8, c * 0.78);
  },
  burst(x, cx, cy, r, { n = 22, col = '#fff', ink = '#14110f', seed = 1, w = 7, sy = 0.72, inner = 0.7 } = {}) {
    x.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = (i * Math.PI) / n,
        q = r * (i % 2 ? inner : 1 + 0.28 * (hash(i * 3.3 + seed) - 0.3));
      i ? x.lineTo(cx + Math.cos(a) * q, cy + Math.sin(a) * q * sy) : x.moveTo(cx + q, cy);
    }
    x.closePath();
    x.fillStyle = col;
    x.fill();
    if (w) {
      x.strokeStyle = ink;
      x.lineWidth = w;
      x.lineJoin = 'miter';
      x.stroke();
    }
  },
  stars(x, t, { n = 260, seed = 1 } = {}) {
    for (let i = 0; i < n; i++) {
      x.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(t * (0.5 + hash(i)) + i));
      x.fillStyle = ['#fff', '#cfe0ff', '#ffe6c0'][i % 3];
      const r = 0.8 + 2 * hash(i * 3.7 + seed) ** 3;
      x.beginPath();
      x.arc(hash(i + seed) * W, hash(i * 1.7 + seed) * H, r, 0, 7);
      x.fill();
    }
    x.globalAlpha = 1;
  },
  // screentone dots, used for flat comedy cards
  tone(x, { col = 'rgba(0,0,0,.12)', r = 4, gap = 18, a = 0, b = H, x0 = 0, x1 = W, inv = 0 } = {}) {
    x.fillStyle = col;
    for (let j = 0, y = a; y < b; y += gap * 0.866, j++) {
      const u = (y - a) / (b - a),
        k = r * (inv ? 1 - u : u);
      if (k < 0.4) continue;
      for (let q = x0 + ((j % 2) * gap) / 2; q < x1; q += gap) {
        x.beginPath();
        x.arc(q, y, k, 0, 7);
        x.fill();
      }
    }
  },
};
module.exports = { fx, T2 };
