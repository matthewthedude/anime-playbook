// Eyes and mouths drawn as shapes that open, close, look around and speak.
const { P, clamp, lerp } = require('./ink');
// one eye in its own small coordinates: w,h = half size, open 0..1, lx/ly = where it looks (-1..1)
function eye(
  g,
  x,
  y,
  {
    w = 26,
    h = 13,
    rot = 0,
    open = 1,
    lx = 0,
    ly = 0,
    iris = '#5a3420',
    white = '#efe9e2',
    lash = 5,
    happy = 0,
    flip = 1,
    r = 0,
    crease = 1,
    shine = 1,
    wing = 1,
  } = {},
) {
  g.at(x, y, 1, rot, () => {
    const c = g.c;
    c.scale(flip, 1);
    const D = g.defs;
    g.defs = [];
    if (happy) {
      g.line(lash * 1.15, `${-w},${h * 0.45} ${-w * 0.5},${-h * 0.45} 0,${-h * 0.75} ${w * 0.5},${-h * 0.45} ${w},${h * 0.45}`, {
        a: 0.25,
        b: 0.25,
      });
      g.defs = D;
      return;
    }
    if (open < 0.14) {
      g.line(lash, `${-w},${-h * 0.05} ${-w * 0.45},${h * 0.42} ${w * 0.1},${h * 0.55} ${w * 0.6},${h * 0.38} ${w * 1.1},${-h * 0.15}`, {
        a: 0.3,
        b: 0.25,
      });
      g.defs = D;
      return;
    }
    const u = -h * open,
      top = `${-w},${h * 0.3}! ${-w * 0.62},${u * 0.62} ${-w * 0.1},${u} ${w * 0.45},${u * 0.92} ${w * 0.85},${u * 0.25} ${w},${h * 0.1}!`,
      sh = `${top} ${w * 0.6},${h * 0.72} ${w * 0.05},${h * 0.9} ${-w * 0.55},${h * 0.78}`;
    g.fill(white, sh);
    g.clip(sh, () => {
      const R = r || h * 1.02,
        ix = lx * (w - R * 0.8),
        iy = ly * h * 0.35 - h * 0.02;
      g.oval('#171310', ix, iy, R * 0.86, R * 1.04);
      g.oval(iris, ix, iy + R * 0.1, R * 0.7, R * 0.84);
      g.oval('#120e0c', ix, iy, R * 0.36, R * 0.46);
      c.fillStyle = 'rgba(20,14,12,.55)';
      c.fillRect(-w, u, 2 * w, h * 0.42 * open + 2);
      if (shine) {
        g.oval('#fff', ix - R * 0.32, iy - R * 0.36, R * 0.25, R * 0.28);
        g.oval('rgba(255,255,255,.75)', ix + R * 0.34, iy + R * 0.42, R * 0.12, R * 0.13);
      }
    });
    g.line(
      lash,
      `${-w * 1.04},${h * 0.36} ${-w * 0.62},${u * 0.66} ${-w * 0.1},${u * 1.03} ${w * 0.45},${u * 0.95} ${w * 0.88},${u * 0.25} ${w * (1.05 + 0.1 * wing)},${h * (0.05 - 0.3 * wing)}`,
      { a: 0.35, b: 0.18 },
    );
    g.line(lash * 0.42, `${-w * 0.45},${h * 0.86} ${w * 0.1},${h * 0.98} ${w * 0.72},${h * 0.62}`, { a: 0.5, b: 0.5 });
    if (crease) g.line(lash * 0.4, `${-w * 0.5},${u * 1.45} ${0},${u * 1.62} ${w * 0.6},${u * 1.35}`, { a: 0.4, b: 0.5 });
    g.defs = D;
  });
}
// MOUTH, drawn the way TV anime does it: a few key drawings (closed, half, open), not a stretched shape.
// Upper lip is one plain arc. Teeth are a single plate that hangs from it, stops short of the corners and has a flat edge.
// No separate teeth. Half-open mouths show no teeth at all, only the dark and the tongue.
const C = { dark: '#2b1114', tongue: '#cb6a5e', tongueS: '#96433f', tooth: '#f4eee4', toothS: '#cdbfba' };
const KEYS = {
  // width of the mouth, arch of the upper lip, depth, teeth plate, all as a share of the closed width
  half: { k: 0.74, up: 0.015, d: 0.15, teeth: 0 },
  half_s: { k: 0.78, up: 0.01, d: 0.1, slit: 1 },
  open: { k: 0.82, up: 0.035, d: 0.36, teeth: 0.095 },
  round: { k: 0.42, up: 0.07, d: 0.24, teeth: 0, r: 1 },
  shout: { k: 0.92, up: 0.07, d: 0.56, teeth: 0.12 },
  s_half: { k: 0.84, up: -0.05, d: 0.17, teeth: 0 },
  s_open: { k: 0.94, up: -0.045, d: 0.43, teeth: 0.11 },
  s_big: { k: 1.02, up: -0.05, d: 0.56, teeth: 0.125 },
};
// q = two corners of the closed mouth; key = drawing from KEYS; skew moves the lowest point (three-quarter view)
function maw(g, A, B, key, { w = 4, skew = 0, far = 0, teeth = 1, lift = 0, bite = 0, col = C } = {}) {
  const K = typeof key === 'string' ? KEYS[key] : key,
    cx = (A[0] + B[0]) / 2 + (B[0] - A[0]) * skew * 0.1,
    cy = (A[1] + B[1]) / 2,
    L0 = Math.hypot(B[0] - A[0], B[1] - A[1]),
    ux = (B[0] - A[0]) / L0,
    uy = (B[1] - A[1]) / L0,
    L = L0 * K.k,
    at = (u, v, c = 0) => [cx + ux * (u - 0.5) * L - uy * v * L0, cy + uy * (u - 0.5) * L + ux * v * L0 - lift, c];
  const arch = u => -K.up * (1 - (2 * u - 1) ** 2),
    d = K.d,
    up = [at(0, 0, 1), at(0.24, arch(0.24)), at(0.5, arch(0.5)), at(0.76, arch(0.76)), at(1, 0, 1)],
    m = 0.5 + skew * 0.16;
  const low = K.r
    ? [at(1.02, d * 0.5), at(0.82, d * 0.92), at(0.5, d), at(0.18, d * 0.92), at(-0.02, d * 0.5)]
    : K.slit
      ? [at(0.86, d * 0.75), at(0.5, d), at(0.14, d * 0.78)]
      : [
          at(0.965, d * 0.3),
          at(lerp(0.84, 0.84, 0) + skew * 0.03, d * 0.72),
          at(m + 0.16, d * 0.97),
          at(m - 0.16, d * 0.97),
          at(0.16 + skew * 0.03, d * 0.72),
          at(0.035, d * 0.3),
        ];
  const upR = K.r ? [at(0.02, d * 0.02, 0), at(0.24, arch(0.24)), at(0.5, arch(0.5)), at(0.76, arch(0.76)), at(0.98, d * 0.02, 0)] : up,
    sh = upR.concat(low);
  if (K.slit) {
    g.fill(col.toothS, sh);
    g.clip(sh, () =>
      g.fill(col.tooth, [at(-0.05, d * 0.3), at(0.5, arch(0.5) + d * 0.34), at(1.05, d * 0.3), at(1, d * 1.3), at(0, d * 1.3)]),
    );
  } else {
    g.fill(col.dark, sh);
    g.clip(sh, () => {
      const ty = d * (K.teeth ? 0.56 : 0.5),
        T = (o, s) => [
          at(m - 0.43 * s, d * 1.15),
          at(m - 0.37 * s, ty + d * 0.2 + o),
          at(m - 0.16 * s, ty + o),
          at(m, ty + d * 0.045 + o),
          at(m + 0.16 * s, ty + o),
          at(m + 0.37 * s, ty + d * 0.2 + o),
          at(m + 0.43 * s, d * 1.15),
        ];
      if (d > 0.12) {
        g.fill(col.tongueS, T(0, 1));
        g.fill(col.tongue, T(d * 0.11, 0.97));
      }
      if (K.teeth && teeth) {
        const h = K.teeth,
          a = 0.065 + (far < 0 ? -far * 0.05 : 0),
          b = 0.935 - (far > 0 ? far * 0.05 : 0),
          e = u => arch(u),
          P0 = [
            at(a, e(a) - 0.06, 1),
            at(b, e(b) - 0.06, 1),
            at(b + 0.004, e(b) + h * 0.62),
            at(b - 0.035, e(b) + h * 0.97),
            at(0.74, e(0.74) + h * 1.03),
            at(0.5, e(0.5) + h * 1.05),
            at(0.26, e(0.26) + h * 1.03),
            at(a + 0.035, e(a) + h * 0.97),
            at(a - 0.004, e(a) + h * 0.62),
          ];
        g.fill(col.toothS, P0);
        g.clip(P0, () =>
          g.fill(col.tooth, [
            at(a + 0.075, e(a) + h * 0.2, 1),
            at(0.5, e(0.5) + h * 0.22),
            at(b - 0.075, e(b) + h * 0.2, 1),
            at(b - 0.06, h * 1.6, 1),
            at(a + 0.06, h * 1.6, 1),
          ]),
        );
        g.line(
          w * 0.42,
          P0.slice(2).map(p => [p[0], p[1], 0]),
          { a: 0.12, b: 0.12 },
        );
      }
    });
  }
  const o = K.r ? 0 : 0.035;
  g.line(
    w * 0.95,
    [
      ...(K.r ? [] : [at(-o, -0.004 + (K.up < 0 ? -0.022 : 0.012))]),
      ...upR.map(p => [p[0], p[1], 0]),
      ...(K.r ? [] : [at(1 + o, -0.004 + (K.up < 0 ? -0.022 : 0.012))]),
    ],
    { a: 0.14, b: 0.12 },
  );
  g.line(
    w * 0.74,
    [upR[4], ...low, upR[0]].map(p => [p[0], p[1], 0]),
    { a: 0.16, b: 0.16 },
  );
}
// clenched teeth: one white block, one line where the rows meet
function grit(g, A, B, { h = 0.22, w = 4, up = 0, ticks = 1, col = C } = {}) {
  const L = Math.hypot(B[0] - A[0], B[1] - A[1]),
    ux = (B[0] - A[0]) / L,
    uy = (B[1] - A[1]) / L,
    at = (u, v, c = 0) => [A[0] + ux * u * L - uy * v * L, A[1] + uy * u * L + ux * v * L, c],
    a = u => -up * (1 - (2 * u - 1) ** 2),
    sh = [
      at(0, 0, 1),
      at(0.25, a(0.25) - h * 0.3),
      at(0.5, a(0.5) - h * 0.34),
      at(0.75, a(0.75) - h * 0.3),
      at(1, 0, 1),
      at(0.95, h * 0.55),
      at(0.72, a(0.72) + h * 0.74),
      at(0.5, a(0.5) + h * 0.78),
      at(0.28, a(0.28) + h * 0.74),
      at(0.05, h * 0.55),
    ];
  g.fill(col.tooth, sh);
  g.clip(sh, () => {
    g.fill(col.toothS, [at(-0.1, -h), at(1.1, -h), at(1.1, -h * 0.1), at(0.5, a(0.5) - h * 0.16), at(-0.1, -h * 0.1)]);
    g.fill(col.toothS, [at(-0.02, -h, 1), at(0.09, -h, 1), at(0.06, h, 1), at(-0.02, h, 1)]);
    g.fill(col.toothS, [at(1.02, -h, 1), at(0.91, -h, 1), at(0.94, h, 1), at(1.02, h, 1)]);
    g.line(w * 0.5, [at(0.02, h * 0.2), at(0.5, a(0.5) + h * 0.24), at(0.98, h * 0.2)], { a: 0.05, b: 0.05 });
    if (ticks)
      for (const u of [0.16, 0.3, 0.43, 0.57, 0.7, 0.84])
        g.line(w * 0.36, [at(u, a(u) + h * 0.02), at(u, a(u) + h * 0.42)], { a: 0.4, b: 0.4 });
  });
  g.line(
    w * 1.1,
    sh.slice(0, 5).map(p => [p[0], p[1], 0]),
    { a: 0.1, b: 0.1 },
  );
  g.line(
    w * 0.8,
    [sh[4], ...sh.slice(5), sh[0]].map(p => [p[0], p[1], 0]),
    { a: 0.1, b: 0.1 },
  );
}
// base = closed lip line; s = {lv: 0 closed, 1 half, 2 open, 3 shout, wide: -1 oo .. 1 ee}; mood 'smile' | 'plain'
function mouth(g, base, s, { mood = 'plain', w = 4.2, skew = 0, far = 0, teeth = 1, lift = 0, a = 0.3, b = 0.2, grin } = {}) {
  const p = P(base),
    n = p.length,
    A = p[0],
    B = p[n - 1],
    sm = mood === 'smile',
    lv = s.lv || 0,
    q = s.wide || 0;
  if (grin && lv < 2) return grit(g, A, B, { w, ...grin });
  if (!lv) {
    g.line(w, base, { a, b });
    return;
  }
  const key =
    lv === 3
      ? sm
        ? 's_big'
        : 'shout'
      : lv === 2
        ? q < -0.45
          ? 'round'
          : sm
            ? 's_open'
            : 'open'
        : q > 0.45 && !sm
          ? 'half_s'
          : q < -0.55
            ? 'round'
            : sm
              ? 's_half'
              : 'half';
  maw(g, A, B, key === 'round' && lv === 1 ? { ...KEYS.round, k: 0.36, d: 0.13, up: 0.04 } : key, { w, skew, far, teeth, lift });
}
const lvo = s => [0, 0.34, 0.8, 1.15][s.lv || 0]; // how far the jaw drops
module.exports = { eye, mouth, maw, grit, lvo, KEYS };
