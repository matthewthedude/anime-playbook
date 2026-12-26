// Lettering cards: names, episodes, techniques, stamps.
const { clamp, ease, hash, lerp } = require('./ink');
const { W, H, text, width } = require('./stage');
// name slams in, the joke line follows
function name(x, t, big, small, { side = 'left', y = 720, col = '#fff', bar = '#c21f1a', size = 250, sx = 0.62, delay = 0.45 } = {}) {
  if (t < 0) return;
  const k = ease.expo(t / 0.28),
    w = width(x, big, size) * sx,
    px = side === 'left' ? 90 : W - 90 - w,
    off = (1 - k) * (side === 'left' ? -700 : 700);
  x.save();
  x.translate(off, 0);
  x.globalAlpha = clamp(t / 0.06);
  text(x, big, px + 9, y + 9, size, { col: 'rgba(0,0,0,.85)', sx });
  text(x, big, px, y, size, { col, sx, stroke: '#0d0909', sw: 14 });
  x.restore();
  const u = ease.expo((t - delay) / 0.25);
  if (t > delay) {
    const sw = width(x, small, 46, { font: 'Trebuchet MS' }) + 44,
      bx = side === 'left' ? px + 4 : px + w - sw - 4;
    x.save();
    x.beginPath();
    x.rect(side === 'left' ? bx : bx + sw * (1 - u), y + 26, sw * u, 66);
    x.clip();
    x.fillStyle = bar;
    x.fillRect(bx, y + 26, sw, 66);
    text(x, small, bx + 22, y + 74, 46, { font: 'Trebuchet MS', col: '#fff' });
    x.restore();
  }
}
// episode label in the corner, like an old broadcast
function episode(x, t, no, title, { d = 2.2, y = 150 } = {}) {
  if (t < 0 || t > d) return;
  const a = clamp(t / 0.1) * clamp((d - t) / 0.15);
  x.save();
  x.globalAlpha = a;
  const w = Math.max(width(x, no, 44, { track: 6 }), width(x, title, 104) * 0.66);
  x.fillStyle = '#c21f1a';
  x.fillRect(84, y - 62, 10, 168);
  text(x, no, 118, y - 22, 44, { track: 6, stroke: '#0d0909', sw: 10 });
  text(x, title, 116, y + 82, 118, { sx: 0.66, stroke: '#0d0909', sw: 13 });
  x.restore();
}
// ink stamp that hits the picture
function stamp(x, t, a, b, { px = W * 0.74, y = 300, rot = -0.12, col = '#d3201b', s = 1 } = {}) {
  if (t < 0 || E.hide) return;
  const k = clamp(t / 0.13),
    z = lerp(2.6, 1, ease.in(k)) + (t > 0.13 ? 0.05 * Math.exp(-(t - 0.13) * 16) * Math.cos(t * 60) : 0);
  x.save();
  x.translate(px, y);
  x.rotate(rot);
  x.scale(z * s, z * s);
  x.globalAlpha = k * 0.97;
  const w = Math.max(width(x, a, 120, { font: 'Impact', w: 400 }) + 110, width(x, b, 42, { font: 'Trebuchet MS' }) + 90, 460);
  x.lineWidth = 13;
  x.strokeStyle = '#0d0909';
  x.strokeRect(-w / 2, -104, w, 214);
  x.fillStyle = 'rgba(12,6,6,.72)';
  x.fillRect(-w / 2, -104, w, 214);
  x.lineWidth = 9;
  x.strokeStyle = col;
  x.strokeRect(-w / 2 + 10, -94, w - 20, 194);
  text(x, a, 0, 24, 122, { font: 'Impact', w: 400, align: 'center', col });
  text(x, b, 0, 80, 42, { font: 'Trebuchet MS', align: 'center', col: '#fff' });
  x.restore();
}
function tag(x, t, s, { px = 90, y = 150, col = '#ffe14d' } = {}) {
  if (t < 0) return;
  const u = ease.expo(t / 0.2),
    w = width(x, s, 40, { font: 'Trebuchet MS' }) + 36;
  x.save();
  x.beginPath();
  x.rect(px, y, w * u, 60);
  x.clip();
  x.fillStyle = col;
  x.fillRect(px, y, w, 60);
  text(x, s, px + 18, y + 43, 40, { font: 'Trebuchet MS', col: '#17110c' });
  x.restore();
}
const E = (module.exports = { name, episode, stamp, tag });
