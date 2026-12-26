// contact sheet of rigs: node sheet.js out.png cols cellw cellh  "mod|cx|cy|zoom|{state}" ...
const fs = require('fs'),
  path = require('path'),
  { Ink, createCanvas } = require('../src/ink'),
  [, , out, cols, w, h, ...L] = process.argv,
  n = +cols,
  W = +w,
  Hh = +h,
  c = createCanvas(W * n, Hh * Math.ceil(L.length / n)),
  x = c.getContext('2d');
L.forEach((q, i) => {
  const [m, cx, cy, z, s] = q.split('|'),
    X = (i % n) * W,
    Y = Math.floor(i / n) * Hh;
  x.save();
  x.beginPath();
  x.rect(X, Y, W - 4, Hh - 4);
  x.clip();
  x.fillStyle = '#5f7f95';
  x.fillRect(X, Y, W, Hh);
  x.translate(X + W / 2, Y + Hh / 2);
  x.scale(+z, +z);
  x.translate(-cx, -cy);
  const [mod, fn] = m.split('.'),
    M = require('../src/cast/' + mod);
  (fn ? M[fn] : M.draw)(new Ink(x), { t: 0.4, ...eval('(' + (s || '{}') + ')') });
  x.restore();
});
fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
fs.writeFileSync(out, c.toBuffer('image/png'));
