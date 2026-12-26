// Camera stand: layers, light, rim light, bloom, film grain, lettering.
const { Ink, createCanvas, lerp, clamp, smooth, hash, ease } = require('./ink');
const W = 1920,
  H = 1080,
  FPS = 24,
  pool = [];
const take = (w = W, h = H) => {
    let k = pool.findIndex(c => c.width === w && c.height === h);
    const c = k >= 0 ? pool.splice(k, 1)[0] : createCanvas(w, h),
      x = c.getContext('2d');
    x.setTransform(1, 0, 0, 1, 0, 0);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
    x.filter = 'none';
    x.shadowBlur = 0;
    x.clearRect(0, 0, w, h);
    return c;
  },
  give = c => {
    pool.push(c);
  };
const stash = new Map(); // backgrounds are painted once and kept
const still = (key, w, h, paint) => {
  let c = stash.get(key);
  if (!c) {
    c = createCanvas(w, h);
    const x = c.getContext('2d');
    paint(x, new Ink(x), w, h);
    stash.set(key, c);
    if (stash.size > 14) stash.delete(stash.keys().next().value);
  }
  return c;
};
const grad = (x, a, b, c, d, st) => {
  const g = x.createLinearGradient(a, b, c, d);
  st.forEach((s, i) => (Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)));
  return g;
};
const rgrad = (x, cx, cy, r0, r1, st) => {
  const g = x.createRadialGradient(cx, cy, r0, cx, cy, r1);
  st.forEach((s, i) => (Array.isArray(s) ? g.addColorStop(s[0], s[1]) : g.addColorStop(i / (st.length - 1), s)));
  return g;
};
// draw a character on its own cel, then light it. o: tint (colour or gradient fn), rim [{col,dx,dy,w}], shade, glow, alpha, blur
function cel(x, o, draw) {
  const c = take(),
    k = c.getContext('2d'),
    g = new Ink(k);
  k.save();
  draw(g, k);
  k.restore();
  k.setTransform(1, 0, 0, 1, 0, 0);
  if (o.rim || o.outline) {
    const sil = take(),
      s = sil.getContext('2d');
    s.drawImage(c, 0, 0);
    for (const r of [].concat(o.rim || [])) {
      const m = take(),
        q = m.getContext('2d');
      q.drawImage(sil, 0, 0);
      q.globalCompositeOperation = 'destination-out';
      q.drawImage(sil, r.dx, r.dy);
      {
        const a = Math.ceil(Math.abs(r.dx)) + 1,
          b = Math.ceil(Math.abs(r.dy)) + 1;
        q.fillStyle = '#000';
        if (r.dx) q.fillRect(r.dx > 0 ? 0 : W - a, 0, a, H);
        if (r.dy) q.fillRect(0, r.dy > 0 ? 0 : H - b, W, b);
      }
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = typeof r.col === 'function' ? r.col(q) : r.col;
      q.fillRect(0, 0, W, H);
      if (r.mask) {
        q.globalCompositeOperation = 'destination-in';
        q.fillStyle = r.mask(q);
        q.fillRect(0, 0, W, H);
      }
      k.globalAlpha = r.a ?? 1;
      k.globalCompositeOperation = r.mode || 'source-atop';
      k.drawImage(m, 0, 0);
      k.globalAlpha = 1;
      k.globalCompositeOperation = 'source-over';
      give(m);
    }
    if (o.outline) {
      const m = take(),
        q = m.getContext('2d');
      for (let a = 0; a < 16; a++) q.drawImage(sil, Math.cos((a * Math.PI) / 8) * o.outline[1], Math.sin((a * Math.PI) / 8) * o.outline[1]);
      q.globalCompositeOperation = 'source-in';
      q.fillStyle = o.outline[0];
      q.fillRect(0, 0, W, H);
      x.drawImage(m, 0, 0);
      give(m);
    }
    give(sil);
  }
  for (const t of [].concat(o.tint || [])) {
    k.globalCompositeOperation = 'source-atop';
    const f = typeof t === 'function' ? t(k) : t;
    k.fillStyle = f;
    k.fillRect(0, 0, W, H);
  }
  k.globalCompositeOperation = 'source-over';
  x.save();
  if (o.alpha != null) x.globalAlpha = o.alpha;
  if (o.glow) {
    x.shadowColor = o.glow[0];
    x.shadowBlur = o.glow[1];
  }
  if (o.blur) x.filter = `blur(${o.blur}px)`;
  x.drawImage(c, o.x || 0, o.y || 0);
  x.restore();
  give(c);
}
let noise = null;
const grains = () =>
  noise ||
  (noise = [0, 1, 2, 3, 4].map(k => {
    const n = 512,
      c = createCanvas(n, n),
      x = c.getContext('2d'),
      d = x.createImageData(n, n);
    let s = 1234 + k * 991;
    for (let i = 0; i < n * n; i++) {
      s = (s * 1664525 + 1013904223) >>> 0;
      const v = s >>> 24;
      d.data[i * 4] = d.data[i * 4 + 1] = d.data[i * 4 + 2] = v;
      d.data[i * 4 + 3] = 255;
    }
    x.putImageData(d, 0, 0);
    return c;
  }));
function post(c, f, { bloom = 0.42, grain = 0.035, vig = 0.42, tone } = {}) {
  const x = c.getContext('2d');
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1;
  x.filter = 'none';
  if (bloom) {
    const a = take(480, 270),
      k = a.getContext('2d');
    k.imageSmoothingQuality = 'high';
    k.drawImage(c, 0, 0, 480, 270);
    k.globalCompositeOperation = 'multiply';
    k.drawImage(a, 0, 0);
    k.drawImage(c, 0, 0, 480, 270);
    const b = take(480, 270),
      q = b.getContext('2d');
    q.filter = 'blur(9px)';
    q.drawImage(a, 0, 0);
    x.globalCompositeOperation = 'screen';
    x.globalAlpha = bloom;
    x.imageSmoothingQuality = 'high';
    x.drawImage(b, 0, 0, W, H);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
    q.filter = 'none';
    give(a);
    give(b);
  }
  if (tone) {
    x.globalCompositeOperation = tone[1] || 'soft-light';
    x.fillStyle = tone[0];
    x.fillRect(0, 0, W, H);
    x.globalCompositeOperation = 'source-over';
  }
  if (vig) {
    x.fillStyle = rgrad(x, W / 2, H / 2, H * 0.55, H * 1.12, ['rgba(8,4,10,0)', `rgba(8,4,10,${vig})`]);
    x.fillRect(0, 0, W, H);
  }
  if (grain) {
    const n = grains()[(f >> 1) % 5],
      ox = Math.floor(hash(f >> 1) * 512),
      oy = Math.floor(hash((f >> 1) + 9) * 512);
    x.globalAlpha = grain;
    x.globalCompositeOperation = 'overlay';
    for (let a = -ox; a < W; a += 512) for (let b = -oy; b < H; b += 512) x.drawImage(n, a, b);
    x.globalAlpha = 1;
    x.globalCompositeOperation = 'source-over';
  }
}
// lettering. sx squeezes letters like old title cards
function text(
  x,
  s,
  px,
  py,
  size,
  {
    font = 'Times New Roman',
    w = 700,
    col = '#fff',
    sx = 1,
    sy = 1,
    align = 'left',
    base = 'alphabetic',
    stroke,
    sw = 0,
    track = 0,
    rot = 0,
    a = 1,
    shadow,
    italic,
    bold = 0,
  } = {},
) {
  x.save();
  x.globalAlpha *= a;
  x.translate(px, py);
  x.rotate(rot);
  x.scale(sx, sy);
  x.font = `${italic ? 'italic ' : ''}${w} ${size}px "${font}"`;
  x.textBaseline = base;
  x.lineJoin = 'round';
  if (track) x.letterSpacing = track + 'px';
  x.textAlign = align;
  if (shadow) {
    x.save();
    x.fillStyle = shadow[0];
    x.fillText(s, shadow[1], shadow[2]);
    x.restore();
  }
  if (stroke) {
    x.strokeStyle = stroke;
    x.lineWidth = sw;
    x.strokeText(s, 0, 0);
  }
  if (bold) {
    x.strokeStyle = col;
    x.lineWidth = bold;
    x.strokeText(s, 0, 0);
  }
  x.fillStyle = col;
  x.fillText(s, 0, 0);
  const m = x.measureText(s).width * sx;
  x.restore();
  return m;
}
const width = (x, s, size, { font = 'Times New Roman', w = 700, track = 0 } = {}) => {
  x.save();
  x.font = `${w} ${size}px "${font}"`;
  if (track) x.letterSpacing = track + 'px';
  const m = x.measureText(s).width;
  x.restore();
  return m;
};
const cam = (x, { z = 1, x: cx = W / 2, y: cy = H / 2, r = 0, sx = 0, sy = 0 }) => {
  x.translate(W / 2 + sx, H / 2 + sy);
  x.rotate(r);
  x.scale(z, z);
  x.translate(-cx, -cy);
};
const shake = (t, amp, sp = 24) => {
  const k = Math.floor(t * sp);
  return [(hash(k * 3.1) - 0.5) * 2 * amp, (hash(k * 5.7 + 2) - 0.5) * 2 * amp];
};
module.exports = { W, H, FPS, take, give, still, grad, rgrad, cel, post, text, width, cam, shake };
