// Hand-drawn cel toolkit: every shape is a list of points placed by hand. "x,y" = smooth point, "x,y!" = sharp corner.
const { createCanvas, Path2D, GlobalFonts } = require('@napi-rs/canvas');
const cache = new Map();
const P = s => {
  if (typeof s !== 'string') return s;
  let p = cache.get(s);
  if (!p) {
    p = s
      .trim()
      .split(/\s+/)
      .map(q => {
        const c = q.endsWith('!');
        const [x, y] = q.replace('!', '').split(',');
        return [+x, +y, c ? 1 : 0];
      });
    cache.set(s, p);
  }
  return p;
};
const clamp = (v, a = 0, b = 1) => (v < a ? a : v > b ? b : v),
  lerp = (a, b, t) => a + (b - a) * t,
  smooth = (a, b, x) => {
    x = clamp((x - a) / (b - a));
    return x * x * (3 - 2 * x);
  };
const hash = n => {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const ease = {
  out: t => 1 - (1 - clamp(t)) ** 3,
  in: t => clamp(t) ** 3,
  io: t => {
    t = clamp(t);
    return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2;
  },
  back: t => {
    t = clamp(t) - 1;
    return 1 + 2.7 * t * t * t + 1.7 * t * t;
  },
  expo: t => (t >= 1 ? 1 : 1 - 2 ** (-10 * clamp(t))),
};
// control points -> cubic segments (centripetal Catmull-Rom between corners, natural ends at corners)
function segs(p, closed) {
  const n = p.length,
    out = [],
    m = closed ? n : n - 1,
    at = i => (closed ? p[(i + n) % n] : p[clamp(i, 0, n - 1)]);
  for (let i = 0; i < m; i++) {
    const a = at(i),
      b = at(i + 1),
      ca = a[2] || (!closed && i === 0),
      cb = b[2] || (!closed && i === m - 1);
    let c1, c2;
    const d2 = Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1e-3;
    if (!ca) {
      const z = at(i - 1),
        d1 = Math.sqrt(Math.hypot(a[0] - z[0], a[1] - z[1])) || 1e-3,
        k = 3 * d1 * (d1 + d2),
        A = 2 * d1 * d1 + 3 * d1 * d2 + d2 * d2;
      c1 = [(d1 * d1 * b[0] - d2 * d2 * z[0] + A * a[0]) / k, (d1 * d1 * b[1] - d2 * d2 * z[1] + A * a[1]) / k];
    }
    if (!cb) {
      const z = at(i + 2),
        d3 = Math.sqrt(Math.hypot(z[0] - b[0], z[1] - b[1])) || 1e-3,
        k = 3 * d3 * (d3 + d2),
        A = 2 * d3 * d3 + 3 * d3 * d2 + d2 * d2;
      c2 = [(d3 * d3 * a[0] - d2 * d2 * z[0] + A * b[0]) / k, (d3 * d3 * a[1] - d2 * d2 * z[1] + A * b[1]) / k];
    }
    if (ca && cb) {
      c1 = [lerp(a[0], b[0], 1 / 3), lerp(a[1], b[1], 1 / 3)];
      c2 = [lerp(a[0], b[0], 2 / 3), lerp(a[1], b[1], 2 / 3)];
    } else if (ca) c1 = [(a[0] + c2[0]) / 2, (a[1] + c2[1]) / 2];
    else if (cb) c2 = [(b[0] + c1[0]) / 2, (b[1] + c1[1]) / 2];
    out.push([a, c1, c2, b]);
  }
  return out;
}
class Ink {
  constructor(ctx) {
    this.c = ctx;
    this.defs = [];
    this.ink = '#14110f';
    this.px = 1;
  }
  // deformers bend the control points, so lines stay clean at any pose
  bend(f, draw) {
    this.defs.push(f);
    draw();
    this.defs.pop();
  }
  pts(s) {
    let p = P(s);
    if (!this.defs.length) return p;
    return p.map(q => {
      let x = q[0],
        y = q[1];
      for (let i = this.defs.length - 1; i >= 0; i--) {
        const r = this.defs[i](x, y);
        x = r[0];
        y = r[1];
      }
      return [x, y, q[2]];
    });
  }
  path(s, closed = true) {
    const c = this.c,
      g = segs(this.pts(s), closed);
    c.beginPath();
    c.moveTo(g[0][0][0], g[0][0][1]);
    for (const [, a, b, d] of g) c.bezierCurveTo(a[0], a[1], b[0], b[1], d[0], d[1]);
    if (closed) c.closePath();
    return g;
  }
  fill(col, s) {
    this.path(s);
    this.c.fillStyle = col;
    this.c.fill();
    return this;
  }
  clip(s, draw) {
    this.c.save();
    this.path(s);
    this.c.clip();
    draw();
    this.c.restore();
    return this;
  }
  poly(g, step = 3) {
    const o = [];
    let L = 0;
    for (let i = 0; i < g.length; i++) {
      const [a, b, c, d] = g[i],
        len = Math.hypot(b[0] - a[0], b[1] - a[1]) + Math.hypot(c[0] - b[0], c[1] - b[1]) + Math.hypot(d[0] - c[0], d[1] - c[1]),
        n = Math.max(3, Math.ceil(len / step));
      for (let k = i ? 1 : 0; k <= n; k++) {
        const t = k / n,
          u = 1 - t,
          w0 = u * u * u,
          w1 = 3 * u * u * t,
          w2 = 3 * u * t * t,
          w3 = t * t * t,
          x = w0 * a[0] + w1 * b[0] + w2 * c[0] + w3 * d[0],
          y = w0 * a[1] + w1 * b[1] + w2 * c[1] + w3 * d[1];
        if (o.length) L += Math.hypot(x - o[o.length - 1][0], y - o[o.length - 1][1]);
        o.push([x, y, L]);
      }
    }
    return o;
  }
  band(q, W) {
    const n = q.length,
      l = [],
      r = [];
    for (let i = 0; i < n; i++) {
      const a = q[Math.max(0, i - 1)],
        b = q[Math.min(n - 1, i + 1)];
      let dx = b[0] - a[0],
        dy = b[1] - a[1];
      const m = Math.hypot(dx, dy) || 1;
      dx /= m;
      dy /= m;
      const w = W(q[i][2] / (q[n - 1][2] || 1), -dy, dx) / 2;
      l.push([q[i][0] - dy * w, q[i][1] + dx * w]);
      r.push([q[i][0] + dy * w, q[i][1] - dx * w]);
    }
    const c = this.c;
    c.beginPath();
    c.moveTo(...l[0]);
    for (const p of l) c.lineTo(...p);
    for (let i = n - 1; i >= 0; i--) c.lineTo(...r[i]);
    c.closePath();
  }
  // pen line, thick in the middle and sharp at the ends. a/b = length of the taper at start/end (0 = blunt)
  line(w, s, { a = 0.3, b = 0.45, col = this.ink } = {}) {
    const q = this.poly(segs(this.pts(s), false), 2.5);
    this.band(q, u => w * Math.pow(Math.min(a ? u / a : 1, b ? (1 - u) / b : 1, 1), 0.75));
    this.c.fillStyle = col;
    this.c.fill();
    return this;
  }
  // lock of hair / ribbon: like a line but wide, optional ink edge
  lock(col, w, s, { a = 0.25, b = 0.75, edge = 4, mid = 0 } = {}) {
    const q = this.poly(segs(this.pts(s), false), 3),
      f = k => u => k * (mid ? 1 : 1) * Math.pow(Math.min(a ? u / a : 1, b ? (1 - u) / b : 1, 1), 0.62);
    if (edge) {
      this.band(q, u => f(w)(u) + edge * Math.min(1, u / 0.04 + 0.3, (1 - u) / 0.04 + 0.15));
      this.c.fillStyle = this.ink;
      this.c.fill();
    }
    this.band(q, f(w));
    this.c.fillStyle = col;
    this.c.fill();
    return this;
  }
  // outline of a closed shape, heavier on the lower right like a real pen
  edge(w, s, { closed = true, col = this.ink } = {}) {
    const q = this.poly(segs(this.pts(s), closed), 3);
    let A = 0;
    for (let i = 0; i < q.length; i++) {
      const b = q[(i + 1) % q.length];
      A += q[i][0] * b[1] - b[0] * q[i][1];
    }
    const sg = A > 0 ? -1 : 1;
    if (closed) {
      this.c.save();
    }
    this.band(q, (u, nx, ny) => w * (0.72 + 0.62 * Math.max(0, sg * (nx * 0.5 + ny * 0.86))));
    this.c.fillStyle = col;
    this.c.fill();
    if (closed) this.c.restore();
    return this;
  }
  shape(col, s, w = 4) {
    this.fill(col, s);
    if (w) this.edge(w, s);
    return this;
  }
  oval(col, x, y, rx, ry, rot = 0) {
    const [q] = this.pts([[x, y, 0]]);
    this.c.beginPath();
    this.c.ellipse(q[0], q[1], Math.max(0.01, rx), Math.max(0.01, ry), rot, 0, 7);
    this.c.fillStyle = col;
    this.c.fill();
    return this;
  }
  at(x, y, s, r, draw, sy) {
    const c = this.c;
    c.save();
    c.translate(x, y);
    c.rotate(r || 0);
    c.scale(s, sy ?? s);
    draw();
    c.restore();
    return this;
  }
}
module.exports = { Ink, P, segs, clamp, lerp, smooth, hash, ease, createCanvas, Path2D, GlobalFonts };
