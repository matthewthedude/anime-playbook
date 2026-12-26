// How one frame is made: points, ink, color, light, camera, side by side.
//   node tools/steps.js <out.jpg> [shot@seconds] [centre x] [strip width]
// The drawing code runs unchanged. Only the pen is swapped for one that shows less.
const fs = require('fs'),
  path = require('path');
const stage = require('../src/stage');
const { Ink, createCanvas } = require('../src/ink');
const { W, H } = stage;
const [, , out = 'out/steps.jpg', at = 'dario@1.0', cx = 985, sw = 600] = process.argv;
const NAMES = ['1. points', '2. ink', '3. color', '4. light', '5. camera'];
const PAPER = '#f3eee4';
const INK = '#1b1613';

let step = 4; // the strip that is being drawn
let sheet = null; // where characters go while their light is off
const real = { still: stage.still, cel: stage.cel, post: stage.post };
stage.still = (...a) => (step < 3 ? createCanvas(a[1], a[2]) : real.still(...a));
stage.post = (...a) => (step < 4 ? null : real.post(...a));
stage.cel = (x, o, draw) => {
  if (step >= 3) return real.cel(x, o, draw);
  const k = sheet.getContext('2d');
  k.save();
  draw(new Ink(k), k);
  k.restore();
};

const pen = Object.fromEntries(['fill', 'line', 'lock', 'edge', 'oval'].map(k => [k, Ink.prototype[k]]));
// what was typed for this frame: round = smooth point, square = sharp corner
const points = (g, s, closed) => {
  const c = g.c,
    p = g.pts(s);
  c.lineWidth = 1;
  c.strokeStyle = 'rgba(30,60,120,.30)';
  c.beginPath();
  p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  if (closed) c.closePath();
  c.stroke();
  for (const [x, y, sharp] of p) {
    c.fillStyle = sharp ? '#d3301f' : '#1f57c4';
    c.beginPath();
    if (sharp) c.rect(x - 2.4, y - 2.4, 4.8, 4.8);
    else c.arc(x, y, 2.3, 0, 7);
    c.fill();
  }
  return g;
};
// pupils and nostrils stay black in the ink step
const dark = c => /^#/.test(c) && [1, 3, 5].every(i => parseInt(c.slice(i, i + 2), 16) < 48);
Object.assign(Ink.prototype, {
  fill(col, s) {
    return step === 0 ? points(this, s, true) : pen.fill.call(this, step === 1 ? PAPER : col, s);
  },
  line(w, s, o) {
    return step === 0 ? points(this, s, false) : pen.line.call(this, w, s, step === 1 ? { ...o, col: INK } : o);
  },
  lock(col, w, s, o) {
    return step === 0 ? points(this, s, false) : pen.lock.call(this, step === 1 ? PAPER : col, w, s, o);
  },
  edge(w, s, o) {
    return step === 0 ? this : pen.edge.call(this, w, s, step === 1 ? { ...o, col: INK } : o);
  },
  oval(col, ...a) {
    return step === 0 ? this : pen.oval.call(this, step === 1 ? (dark(col) ? INK : PAPER) : col, ...a);
  },
});

const film = require('../src/film'); // after the swap, so that the shots pick up the changed stage
const [id, sec] = at.split('@');
const shot = film.SHOTS.find(s => s.id === id);
const n = shot.f0 + Math.round(+sec * stage.FPS);
shot.sub = false; // no captions here
const gap = +sw < 500 ? 5 : 10;
const all = createCanvas((+sw + gap) * NAMES.length - gap, H);
const a = all.getContext('2d');
a.fillStyle = '#fff';
a.fillRect(0, 0, all.width, H);
NAMES.forEach((name, i) => {
  step = i;
  sheet = createCanvas(W, H);
  const k = sheet.getContext('2d');
  k.fillStyle = i === 2 ? '#8fa6b5' : PAPER;
  k.fillRect(0, 0, W, H);
  const c = createCanvas(W, H);
  film.frame(c, n);
  const x = i * (+sw + gap);
  a.drawImage(i < 3 ? sheet : c, +cx - sw / 2, 0, +sw, H, x, 0, +sw, H);
  a.font = '700 40px "Trebuchet MS"';
  const w = a.measureText(name).width + 40;
  a.fillStyle = 'rgba(16,12,14,.86)';
  a.fillRect(x, 0, w, 66);
  a.fillStyle = '#fff';
  a.fillText(name, x + 20, 46);
});
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, all.toBuffer(out.endsWith('.png') ? 'image/png' : 'image/jpeg', 90));
