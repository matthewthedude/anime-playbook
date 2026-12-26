// The film: shots in order, their length comes from the recorded voices.
const fs = require('fs'),
  V = require('../assets/voice/voice.json');
const { Ink, lerp, clamp, smooth, hash, ease } = require('./ink');
const S = require('./stage');
const { W, H, FPS, text, post } = S;
const SHOTS = [],
  ART = {},
  add = (id, o, draw) => {
    ART[id] = { ...o, draw };
  };
for (const f of fs.readdirSync(__dirname + '/shots').sort()) require('./shots/' + f)(add, V, ART);
const todo = id => (x, g, k) => {
  x.fillStyle = '#2b2f3a';
  x.fillRect(0, 0, W, H);
  text(x, id, W / 2, H / 2, 120, { align: 'center' });
};
for (const [id, v, o] of require('./board')) {
  const a = ART[id] || {};
  SHOTS.push({
    id,
    v: v ? [].concat(v) : [],
    pre: o.pre ?? 0.06,
    post: o.post ?? 0.16,
    d: o.d,
    sub: o.sub !== false,
    subs: a.subs,
    draw: a.draw || todo(id),
    look: a.look || {},
    over: a.over,
    cues: a.cues || [],
  });
}
let T = 0;
for (const s of SHOTS) {
  let a = s.pre;
  s.lines = s.v.map(q => {
    const [id, gap = 0] = q.split('+');
    a += +gap || 0;
    const r = { id, at: a, end: a + V[id].dur };
    a = r.end + 0.12;
    return r;
  });
  s.dur = s.d ?? (s.lines.length ? s.lines[s.lines.length - 1].end + s.post : 1);
  s.dur = Math.max(2, Math.round(s.dur * FPS)) / FPS;
  s.t0 = T;
  s.f0 = Math.round(T * FPS);
  T += s.dur;
  if (typeof s.cues === 'function')
    s.cues = s.cues({
      d: s.dur,
      w: (id, n) => s.lines.find(q => q.id === id).at + V[id].words[n][1],
      at: id => s.lines.find(q => q.id === id).at,
    });
}
const TOTAL = Math.round(T * FPS);
// subtitle: sentences appear as they are spoken
const chunks = id => {
  const s = V[id].sub;
  if (!s) return [];
  const w = V[id].words.filter(q => !/^-/.test(q[0]));
  let n = 0;
  return s.split('|').map(row =>
    row.split(/(?<=[.:…!])\s+/).map(c => {
      const i = Math.min(n, w.length - 1);
      n += c.split(/\s+/).length;
      return [c, i <= 0 ? 0 : w[i][1]];
    }),
  );
};
function subtitle(x, id, t, max = 9) {
  const all = chunks(id);
  if (all[max] && t >= all[max][0][1] - 0.08) return;
  const rows = all.slice(0, max).map(r => ({
    full: r.map(c => c[0]).join(' '),
    now: r
      .filter(c => t >= c[1] - 0.08)
      .map(c => c[0])
      .join(' '),
  }));
  const live = rows.filter(r => r.now);
  if (!live.length) return;
  const n = rows.length;
  rows.forEach((r, i) => {
    if (!r.now) return;
    const y = H - 62 - (n - 1 - i) * 66,
      w = S.width(x, r.full, 58, { font: 'Trebuchet MS' });
    text(x, r.now, W / 2 - w / 2, y, 58, { font: 'Trebuchet MS', stroke: '#0b0809', sw: 13, col: '#fff' });
  });
}
// lip flaps: three drawings held on twos, no in-betweens
const flaps = new Map();
function flap(id) {
  let a = flaps.get(id);
  if (a) return a;
  a = [];
  const v = V[id],
    n = Math.ceil(v.o.length / 2);
  let lv = 0,
    held = 9;
  for (let i = 0; i < n; i++) {
    const o = Math.max(v.o[i * 2] || 0, ((v.o[i * 2] || 0) + (v.o[i * 2 + 1] || 0)) / 2),
      q = ((v.w[i * 2] || 0) + (v.w[i * 2 + 1] || 0)) / 2;
    let z = o < 0.13 ? 0 : o < (lv === 2 ? 0.46 : 0.56) ? 1 : 2;
    if (lv === 0 && z === 2) z = 1;
    if (z !== lv && held < 1) z = lv;
    held = z === lv ? held + 1 : 0;
    lv = z;
    a.push({ lv, wide: held ? (a[i - 1]?.wide ?? q) : q });
  }
  a.push({ lv: 0, wide: 0 });
  flaps.set(id, a);
  return a;
}
const kOf = (s, f, c) => {
  const t = (f - s.f0) / FPS,
    lip = id => {
      const l = s.lines.find(q => q.id === id),
        n = Math.floor((f - s.f0 - Math.round(l.at * FPS)) / 2),
        a = flap(id);
      return a[n] || { lv: 0, wide: 0 };
    };
  return {
    t,
    d: s.dur,
    f,
    lip,
    at: id => t - s.lines.find(q => q.id === id).at,
    word: (id, n) => t - s.lines.find(q => q.id === id).at - V[id].words[n][1],
    c,
  };
};
// play a moment of an earlier shot inside another one
ART.replay = (x, id, t, c) => {
  const s = SHOTS.find(q => q.id === id);
  x.save();
  s.draw(x, new Ink(x), kOf(s, s.f0 + Math.round(t * FPS), c));
  x.restore();
};
function frame(c, f) {
  const s = SHOTS.find(q => f < q.f0 + Math.round(q.dur * FPS)) || SHOTS[SHOTS.length - 1],
    x = c.getContext('2d'),
    t = (f - s.f0) / FPS;
  x.setTransform(1, 0, 0, 1, 0, 0);
  x.globalAlpha = 1;
  x.globalCompositeOperation = 'source-over';
  x.filter = 'none';
  x.fillStyle = '#000';
  x.fillRect(0, 0, W, H);
  const k = kOf(s, f, c);
  x.save();
  s.draw(x, new Ink(x), k);
  x.restore();
  post(c, f, typeof s.look === 'function' ? s.look(k) : s.look);
  x.setTransform(1, 0, 0, 1, 0, 0);
  if (s.over) s.over(x, k);
  if (s.sub) for (const l of s.lines) if (t >= l.at - 0.05 && t < Math.min(s.dur, l.end + 0.3)) subtitle(x, l.id, t - l.at, s.subs);
}
module.exports = { SHOTS, TOTAL, frame, V };
