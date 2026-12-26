// Small parts of the last episode.
const { Ink, lerp, clamp, hash } = require('../ink');
const { grad, rgrad, W, H } = require('../stage');
const { fx, T2 } = require('../fx');
const FIN = [
  [
    '253,333! 214,329 192,287 198,253 237,225 282,237 296,258 290,295 266,311 253,318!',
    '229,274 243,240 276,239 257,284',
    '204,296 230,306 262,310',
  ],
  [
    '190,442! 174,389 177,363 198,334 245,332 293,347 324,374 329,400 322,426 303,443 272,437 235,418!',
    '266,403 287,371 319,387 298,425',
    '192,412 214,424 240,422',
  ],
  [
    '195,553! 172,505 171,476 193,442 219,434 266,458 319,495 335,518 324,547 303,559 261,542 229,521!',
    '276,526 295,495 324,509 301,545',
    '188,516 210,530 238,530',
  ],
  [
    '208,639! 185,605 182,589 198,555 245,550 293,563 324,589 324,616 298,639 266,634 229,621!',
    '273,608 290,584 315,595 298,626',
    '206,612 224,626 250,632',
  ],
];
// four fingers coming over an edge, tips to the right (171-335 x 225-640)
const fingers = (g, sk = '#d99a6c', nail = '#efb98e') => {
  for (const [q, n, l] of FIN) {
    g.shape(sk, q, 6);
    g.shape(nail, n, 3.6);
    g.line(4, l, { a: 0.15, b: 0.2 });
  }
};
// burning ball of lawsuits: cel shaded, redrawn on twos
function ball(x, cx, cy, r, t, { txt } = {}) {
  const tt = T2(t),
    k = Math.floor(t * 12);
  x.save();
  x.globalCompositeOperation = 'screen';
  x.fillStyle = rgrad(x, cx, cy, r * 0.5, r * 2.7, ['rgba(255,200,90,.95)', 'rgba(255,120,40,.35)', 'rgba(255,80,20,0)']);
  x.fillRect(cx - r * 2.7, cy - r * 2.7, r * 5.4, r * 5.4);
  x.restore();
  const ring = (q, amp, n, col, ink, sd) => {
    x.beginPath();
    for (let i = 0; i < n * 2; i++) {
      const a = (i * Math.PI) / n + tt * (sd % 2 ? 0.8 : -0.6),
        d = q * (i % 2 ? 1 : 1 + amp * (0.3 + hash(i * 3.3 + k * 7 + sd)));
      const px = cx + Math.cos(a) * d,
        py = cy + Math.sin(a) * d;
      i ? x.lineTo(px, py) : x.moveTo(px, py);
    }
    x.closePath();
    x.lineJoin = 'round';
    if (ink) {
      x.lineWidth = ink;
      x.strokeStyle = '#2a0a04';
      x.stroke();
    }
    x.fillStyle = col;
    x.fill();
  };
  ring(r * 1.04, 0.34, 26, '#e2460f', 10, 1);
  ring(r * 1.0, 0.2, 22, '#ff8a24', 0, 2);
  ring(r * 0.92, 0.1, 20, '#ffc840', 0, 3);
  x.save();
  x.beginPath();
  x.arc(cx, cy, r * 0.9, 0, 7);
  x.clip();
  for (let i = 0; i < 9; i++) {
    x.save();
    x.translate(cx, cy);
    x.rotate(tt * (1.4 + 0.3 * (i % 3)) + i * 0.7);
    x.beginPath();
    x.moveTo(r * (0.2 + 0.07 * i), 0);
    x.quadraticCurveTo(r * 0.9, r * 0.2, r * 0.5, r * 0.8);
    x.quadraticCurveTo(r * 0.66, r * 0.3, r * (0.2 + 0.07 * i), 0);
    x.fillStyle = i % 2 ? '#ff9a2a' : '#fff0a8';
    x.fill();
    x.restore();
  }
  x.restore();
  ring(r * 0.56, 0.16, 16, '#fff3b0', 0, 4);
  ring(r * 0.44, 0.1, 14, '#fff', 0, 5);
  if (txt) txt(x, cx, cy, r);
}
// broken ground lifting off
function rocks(g, t, { n = 16, seed = 1, up = 260, cx = W / 2, s = 1, hole = 420 } = {}) {
  const tt = T2(t);
  for (let i = 0; i < n; i++) {
    const m = hash(i * 3.7 + seed) < 0.5 ? -1 : 1,
      px = cx + m * (hole + (W * 0.56 - hole) * hash(i + seed)),
      u = (hash(i * 1.9 + seed) + t * (0.16 + 0.2 * hash(i * 7.7))) % 1,
      py = H + 90 - u * (H + 200) * (up / 260),
      q = s * (24 + 70 * hash(i * 5.1 + seed) ** 2);
    g.at(px, py, q / 50, tt * (hash(i) - 0.5) * 2.4 + i, () => {
      g.shape('#4a2a3a', '-50,6! -30,-34! 8,-46! 44,-20! 52,14! 18,42! -24,36!', 5);
      g.fill('#22121e', '-50,6! -10,2! 18,42! -24,36!');
      g.fill('#ffb45a', '-30,-34! 8,-46! 44,-20! 10,-30!');
    });
  }
}
// out of the battery bay
const moth = (g, x, y, s, t) =>
  g.at(x, y, s, 0.3 + Math.sin(t * 7) * 0.2, () => {
    const f = 0.25 + 0.75 * Math.abs(Math.sin(t * 24));
    for (const m of [1, -1]) {
      g.shape('#cdb99a', `0,-6! ${m * 44 * f},-52 ${m * 70 * f},-30 ${m * 52 * f},4 0,8!`, 4);
      g.shape('#a8906c', `0,4! ${m * 44 * f},10 ${m * 40 * f},40 0,20!`, 4);
      g.oval('#5a4632', m * 44 * f, -26, 7 * f, 7);
    }
    g.shape('#7a644a', '-7,-18 7,-18 8,20 0,34 -8,20', 3.6);
    g.line(3, '-3,-20 -14,-40 -22,-42', { a: 0.1, b: 0.4 });
    g.line(3, '3,-20 14,-40 22,-42', { a: 0.1, b: 0.4 });
  });
// road sign: too dangerous / open for business
const hazard = (g, x, y, s, r, sx, front) =>
  g.at(x, y, s, r, () => {
    g.c.scale(sx, 1);
    g.shape('#17110c', '0,-330! 330,0! 0,330! -330,0!', 8);
    g.shape('#ffc928', '0,-306! 306,0! 0,306! -306,0!', 4);
    g.edge(12, '0,-272! 272,0! 0,272! -272,0!', { closed: 1 });
    if (front) front(g.c);
  });
// arm in the air with the rope in the fist; frame: shoulder at right (1115,330), fist (820,150)
function ropeArm(g, rope) {
  const C = '#332734',
    D = '#15100f',
    A =
      '1150,420! 1130,332 1080,310 1045,305 1020,300 985,295 960,275 940,250 905,215! 890,212! 850,240! 846,262 828,292 812,325! 826,336 834,346! 832,362 818,392 790,440 760,482 735,522 706,556! 780,524 860,494 960,478 1040,470 1110,470!';
  g.shape(C, A, 5);
  g.clip(A, () => {
    for (const q of [
      '850,240! 870,300 860,380 800,470 706,556! 760,480 812,400 834,346! 812,325 830,290',
      '905,215! 930,290 920,370 880,450 840,500! 930,470 980,380 960,300 940,250',
      '1020,300! 1030,360 1000,430 960,478! 1060,470 1090,400 1080,330',
    ])
      g.fill(D, q);
  });
  g.shape('#3a2a33', '838,224! 884,196! 902,214! 854,248!', 4);
  for (const q of ['850,218 866,240', '862,210 878,232', '874,203 890,224']) g.line(3, q, { a: 0, b: 0 });
  const F =
    '836,206! 822,196 800,192 786,180 785,160 792,136 800,120 814,112 830,113 842,122 850,136 853,152 850,172 862,188 878,202! 846,228!';
  g.shape('#d99a62', F, 4.6);
  if (rope) rope();
  const K = '836,206! 822,196 800,192 786,180 785,160 792,136 800,120 814,112 824,116! 822,150 828,180 846,196';
  g.shape('#d99a62', K, 4.6);
  g.fill('#94573f', '836,206! 822,196 800,192 788,182! 810,184 830,186 846,196');
  for (const q of ['790,144 806,142 822,148', '786,162 804,160 822,166', '790,180 806,178 826,182', '806,120 816,124 823,130'])
    g.line(3.2, q, { a: 0.1, b: 0.2 });
}
module.exports = { fingers, ball, rocks, moth, hazard, ropeArm };
