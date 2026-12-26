// The board: hooded figures, brass candlesticks and one very large red button.
const { hash } = require('../ink');
const { palm } = require('./sam2');
const R = '#4a2c62',
  D = '#1a1024',
  G = '#c98f2e';
function hood(g, x, y, s, { up = 0, t = 0, seed = 0, pal } = {}) {
  const a = pal || [R, D];
  g.at(x, y, s, 0, () => {
    const j = up ? Math.sin(t * 13 + seed) * 5 : 0;
    if (up)
      for (const m of up === 2 ? [1, -1] : [up]) {
        g.c.save();
        g.c.scale(m, 1);
        g.shape(a[0], `90,60! 150,-60 176,${-130 + j}! 240,${-116 + j}! 236,20 190,150!`, 5);
        g.fill(a[1], `176,150! 200,40 214,${-110 + j}! 240,${-116 + j}! 236,20 190,150!`);
        g.at(262, -286 + j, 0.74, 0, () => {
          g.c.scale(-1, 1);
          g.c.translate(-70, -200);
          palm(g, ['#b87a58', '#6a3f38']);
          g.c.translate(70, 200);
        });
        g.c.restore();
      }
    const B = '0,-196 56,-178 92,-116 98,-62! 140,-28 178,60 196,240! -196,240! -178,60 -140,-28 -98,-62! -92,-116 -56,-178';
    g.shape(a[0], B, 6);
    g.clip(B, () => {
      g.fill(a[1], '98,-62! 60,20 80,120 60,240! 200,240! 180,40!');
      g.fill(a[1], '-60,10! -90,100 -80,240! -30,240! -40,120');
      g.fill(a[1], '30,-186! 92,-130 100,-50! 64,-40 70,-110');
    });
    g.fill('#07050b', '0,-164 40,-150 62,-106 58,-50 30,-10 0,2 -30,-10 -58,-50 -62,-106 -40,-150');
    g.line(5, '-98,-62 -50,20 0,46 50,20 98,-62', { a: 0.1, b: 0.1 });
    g.line(6, '-14,60 -20,140 -16,240', { a: 0.1, b: 0, col: G });
  });
}
function stick(g, x, y, s) {
  const c = g.c;
  g.at(x, y, s, 0, () => {
    const b = c.createLinearGradient(-40, 0, 40, 0);
    b.addColorStop(0, '#6a4214');
    b.addColorStop(0.5, '#e8b64a');
    b.addColorStop(1, '#6a4214');
    g.shape(b, '-44,0! -30,-14 -10,-24 -8,-90! -14,-100 -8,-112! 8,-112! 14,-100 8,-90! 10,-24 30,-14 44,0!', 4);
    g.line(9, '-62,-122 -56,-96 -20,-92 0,-104 20,-92 56,-96 62,-122', { a: 0, b: 0, col: '#17100c' });
    g.line(5, '-62,-122 -56,-96 -20,-92 0,-104 20,-92 56,-96 62,-122', { a: 0, b: 0, col: '#d9a23c' });
    for (const [q, h] of [
      [-62, 40],
      [0, 58],
      [62, 40],
    ]) {
      g.shape('#f4e6c8', `${q - 9},-122! ${q + 9},-122! ${q + 9},${-122 - h}! ${q - 9},${-120 - h}!`, 3.4);
      g.shape(b, `${q - 16},-126! ${q + 16},-126! ${q + 12},-116! ${q - 12},-116!`, 3);
    }
  });
}
const flames = (x, y, s) =>
  [
    [-62, 40],
    [0, 58],
    [62, 40],
  ].map(([q, h]) => [x + q * s, y - (126 + h) * s]);
function fire(g, x, px, py, k, t, i) {
  const w = Math.sin(t * 17 + i * 2.1) * 3 * k,
    hh = (30 + 5 * Math.sin(t * 23 + i)) * k;
  x.save();
  x.globalCompositeOperation = 'screen';
  const q = x.createRadialGradient(px, py - 10 * k, 0, px, py - 10 * k, 120 * k);
  q.addColorStop(0, 'rgba(255,190,90,.55)');
  q.addColorStop(1, 'rgba(255,120,30,0)');
  x.fillStyle = q;
  x.fillRect(px - 130 * k, py - 140 * k, 260 * k, 260 * k);
  x.restore();
  g.fill('#ff9a2a', `${px - 8 * k},${py - 6 * k} ${px + w},${py - hh}! ${px + 8 * k},${py - 6 * k} ${px},${py + 4 * k}`);
  g.fill('#fff2b8', `${px - 4 * k},${py - 5 * k} ${px + w * 0.6},${py - hh * 0.6}! ${px + 4 * k},${py - 5 * k} ${px},${py + 2 * k}`);
}
function button(g, x, y, s, press = 0, on = 1) {
  g.at(x, y, s, 0, () => {
    const c = g.c,
      b = c.createLinearGradient(-230, 0, 230, 0);
    ['#2a1a0c', '#a8762a', '#5a3a14', '#f0c45a', '#5a3a14', '#a8762a', '#2a1a0c'].forEach((q, i) => b.addColorStop(i / 6, q));
    const d = press * 34;
    g.shape('#e3201c', `-128,0! -118,${-26 + d * 0.7} -80,${-54 + d} 0,${-70 + d} 80,${-54 + d} 118,${-26 + d * 0.7} 128,0!`, 5);
    g.fill('#ff6a58', `-60,${-48 + d} 0,${-60 + d} 56,${-50 + d} 20,${-44 + d} -30,${-42 + d}`);
    g.fill('#9c1212', '-128,0! -90,-10 0,-14 90,-10 128,0!');
    g.shape(b, '-170,0! 170,0! 184,26! -184,26!', 5);
    g.shape(b, '-196,24! 196,24! 226,82! -226,82!', 5);
    g.shape(b, '-250,80! 250,80! 270,150! -270,150!', 5);
    if (on) {
      c.save();
      c.globalCompositeOperation = 'screen';
      const q = c.createRadialGradient(0, -20, 10, 0, -20, 460);
      q.addColorStop(0, `rgba(255,50,40,${0.5 * on})`);
      q.addColorStop(1, 'rgba(255,30,20,0)');
      c.fillStyle = q;
      c.fillRect(-470, -480, 940, 700);
      c.restore();
    }
  });
}
module.exports = { hood, stick, flames, fire, button };
