// test sheet: every mouth drawing of every character, close up
const fs = require('fs'),
  path = require('path'),
  { Ink, createCanvas } = require('../src/ink'),
  R = [
    ['dario', {}, 712, 350, 2.1],
    ['dario', { front: 1, eyes: 'happy' }, 743, 440, 1.55],
    ['sam', {}, 478, 360, 2.5],
    ['sam', { front: 1 }, 846, 670, 1.35],
    ['elon', { wind: 0.3 }, 715, 290, 2.1],
    ['jensen', {}, 822, 240, 2.2],
    ['hinton', {}, 900, 440, 2.2],
  ],
  S = [
    { lv: 0 },
    { lv: 1, wide: 0 },
    { lv: 1, wide: 0.8 },
    { lv: 1, wide: -0.8 },
    { lv: 2, wide: 0 },
    { lv: 2, wide: -0.8 },
    { lv: 3, wide: 0 },
    { lv: 2, wide: 0, mood: 'smile' },
  ],
  w = 330,
  h = 250;
const c = createCanvas(w * S.length, h * R.length),
  x = c.getContext('2d');
R.forEach(([m, o, cx, cy, z], j) =>
  S.forEach((s, i) => {
    x.save();
    x.beginPath();
    x.rect(i * w, j * h, w - 4, h - 4);
    x.clip();
    x.fillStyle = '#5f7f95';
    x.fillRect(i * w, j * h, w, h);
    x.translate(i * w + w / 2, j * h + h / 2);
    x.scale(z, z);
    x.translate(-cx, -cy);
    require('../src/cast/' + m).draw(new Ink(x), { t: 0.4, ...o, ...s });
    x.restore();
  }),
);
fs.mkdirSync(path.dirname(path.resolve(process.argv[2])), { recursive: true });
fs.writeFileSync(process.argv[2], c.toBuffer('image/png'));
