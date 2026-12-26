// THE MACHINE: cream and brass, one round eye, three dials. Fully jointed puppet, every part drawn in code.
const { clamp, lerp, smooth, hash, ease } = require('../ink');
const K = {
  a: '#ecd9bd',
  aS: '#93788a',
  b: '#c0923f',
  bS: '#6d4a25',
  bL: '#f0cf82',
  ink: '#1a120e',
  wire: ['#c9362c', '#2f4f96', '#e2a52c'],
};
const mix = (c, k) => c;
// s: t, look [x,y], eye 'lens'|'happy'|'closed'|'flat'|'heart', lid 0..1, armL/armR [shoulder,elbow] degrees, dials [3], talk, lean, bob, glow, flag {side,text,col}, grey, mask
function draw(g, s = {}) {
  const c = g.c,
    t = s.t || 0,
    lx = s.look ? s.look[0] : 0,
    ly = s.look ? s.look[1] : 0,
    bob = (s.bob || 0) * Math.sin(t * 6),
    D = g.defs;
  g.defs = [];
  const ink = g.ink;
  g.ink = K.ink;
  const A = s.pal?.a || K.a,
    AS = s.pal?.aS || K.aS,
    B = s.pal?.b || K.b,
    BS = s.pal?.bS || K.bS,
    BL = s.pal?.bL || K.bL;
  const riv = (x, y, r = 7) => {
    g.oval(K.ink, x, y, r + 2, r + 2);
    g.oval(B, x, y, r, r);
    g.oval(BL, x - r * 0.3, y - r * 0.35, r * 0.35, r * 0.35);
  };
  const limb = (x0, y0, x1, y1, w) => {
      const L = Math.hypot(x1 - x0, y1 - y0) || 1,
        nx = (-(y1 - y0) / L) * w,
        ny = ((x1 - x0) / L) * w;
      g.shape(B, `${x0 + nx},${y0 + ny}! ${x1 + nx},${y1 + ny}! ${x1 - nx},${y1 - ny}! ${x0 - nx},${y0 - ny}!`, 4.4);
      g.fill(
        BS,
        nx < 0
          ? `${x0 - nx * 0.1},${y0 - ny * 0.1}! ${x1 - nx * 0.1},${y1 - ny * 0.1}! ${x1 - nx * 0.86},${y1 - ny * 0.86}! ${x0 - nx * 0.86},${y0 - ny * 0.86}!`
          : `${x0 + nx * 0.2},${y0 + ny * 0.2}! ${x1 + nx * 0.2},${y1 + ny * 0.2}! ${x1 + nx * 0.86},${y1 + ny * 0.86}! ${x0 + nx * 0.86},${y0 + ny * 0.86}!`,
      );
    },
    joint = (x, y, r) => {
      g.oval(K.ink, x, y, r + 4, r + 4);
      g.oval(B, x, y, r, r);
      g.oval(BS, x + r * 0.12, y + r * 0.16, r * 0.72, r * 0.72);
      g.oval(B, x, y, r * 0.56, r * 0.56);
      g.oval(BL, x - r * 0.25, y - r * 0.3, r * 0.18, r * 0.18);
    };
  const arm = (side, [a, b]) => {
    const m = side < 0 ? 1 : -1,
      sx = side < 0 ? 276 : 838,
      sy = 720,
      r1 = ((90 + a * m) * Math.PI) / 180,
      ex = sx + Math.cos(r1) * 160,
      ey = sy + Math.sin(r1) * 160,
      r2 = ((90 + (a + b) * m) * Math.PI) / 180,
      wx = ex + Math.cos(r2) * 86,
      wy = ey + Math.sin(r2) * 86;
    limb(sx, sy, ex, ey, 17);
    limb(ex, ey, wx, wy, 17);
    joint(ex, ey, 21);
    joint(sx, sy, 33);
    g.at(wx, wy, 1, r2 - Math.PI / 2, () => {
      c.scale(m, 1);
      if (s['flag' + (side < 0 ? 'L' : 'R')]) {
        const f = s['flag' + (side < 0 ? 'L' : 'R')];
        c.save();
        c.scale(m, 1);
        flag(g, 0, 205, -(r2 - Math.PI / 2), f, t);
        c.restore();
      }
      g.shape(A, '-46,-6! 46,-10! 40,116! -44,112!', 5);
      g.fill(AS, '22,-6! 43,-7! 38,113! 14,113!');
      for (const [x, y] of [
        [-30, 14],
        [28, 12],
        [-30, 94],
        [24, 94],
      ])
        riv(x, y, 6);
      const mt = '-36,122! 0,116 34,124! 62,150 66,200 58,250 40,296 10,312 -22,306 -44,280 -54,236 -56,190 -52,150';
      g.shape(A, '40,150! 66,156 88,184 92,216 78,236 56,230 40,206', 5);
      g.shape(A, mt, 5);
      g.fill(AS, '-10,310! 30,300 52,262 62,206 60,158! 40,190 34,240 10,280 -30,296');
      g.line(4, '44,168 46,196 58,222', { a: 0.2, b: 0.2 });
      g.fill(AS, '70,228! 86,222 88,198 78,180! 80,206');
    });
  };
  c.save();
  c.translate(558, 1330);
  c.rotate(s.lean || 0);
  c.scale(1 + (s.squash || 0), 1 - (s.squash || 0));
  c.translate(-558, -1330 + bob * 6);
  // legs
  if (s.legs !== 0)
    for (const [x, m] of [
      [394, 1],
      [694, -1],
    ]) {
      const st = s.walk ? Math.sin(t * s.walk + (m > 0 ? 0 : Math.PI)) : 0,
        y = -Math.max(0, st) * 46;
      g.shape(BS, `${x - 42},1100! ${x + 44},1100! ${x + 34},${1206 + y}! ${x - 32},${1206 + y}!`, 5);
      g.at(0, y, 1, 0, () => {
        g.shape(
          A,
          `${x - 118},1310! ${x - 126},1270 ${x - 96},1226 ${x - 50},1212 ${x + 50},1212 ${x + 78},1236 ${x + 96},1274 ${x + 92},1318! ${x - 10},1330`,
          5,
        );
        g.fill(AS, `${x + 20},1216! ${x + 60},1222 ${x + 88},1262 ${x + 90},1314! ${x + 30},1322 ${x + 50},1270`);
        g.shape(BS, `${x - 126},1300! ${x},1322 ${x + 98},1306! ${x + 98},1332 ${x},1350 ${x - 124},1330!`, 5);
        g.shape(
          B,
          `${x - 58},1172! ${x},1184 ${x + 62},1172! ${x + 72},1206 ${x + 74},1222! ${x + 20},1236 ${x - 60},1218! ${x - 70},1200`,
          5,
        );
        g.fill(BS, `${x + 14},1184! ${x + 62},1174! ${x + 74},1220! ${x + 20},1234!`);
        riv(x - 46, 1204, 6);
        riv(x + 54, 1208, 6);
      });
    }
  if (s.wires !== 0)
    for (const [i, q] of [
      [1, '760,150 840,196 884,300 896,420 900,560 906,680 884,736 866,700'],
      [2, '770,146 850,190 930,300 1000,420 1002,540 990,660 962,756'],
      [0, '700,128 776,130 862,196 920,300 942,420 970,520 988,600 958,700 886,800'],
    ]) {
      const w = q.split(' ').map((p, k) => {
        const [x, y] = p.split(',').map(Number);
        return [x + Math.sin(t * 2 + i + k * 0.6) * 5 * Math.min(1, k / 2), y, 0];
      });
      g.line(22, w, { a: 0, b: 0 });
      g.line(14, w, { a: 0, b: 0, col: K.wire[i] });
    }
  // body
  if (!s.front) arm(-1, s.armL || [14, 0]);
  const bo =
    '326,676! 558,694 790,676! 806,760 832,870 840,960 832,1030 812,1076 780,1104 740,1120 660,1130 558,1134 450,1128 380,1114 330,1098 292,1070 270,1030 262,970 272,880 292,780';
  g.shape(A, bo, 5.4);
  g.clip(bo, () => {
    g.fill(
      AS,
      '330,680! 790,676! 860,900 840,1100 558,1150! 470,1130 600,1100 640,1040 700,960 730,880 700,800 640,750 540,730 440,736 380,724',
    );
    g.fill(B, '250,986! 340,1000 390,1030 410,1080 424,1140! 250,1140!');
    g.fill(BS, '850,986! 770,1000 728,1030 712,1080 700,1140! 850,1140!');
  });
  g.line(4, '258,988 340,1002 390,1032 410,1080 424,1124', { a: 0, b: 0 });
  g.line(4, '842,988 770,1002 728,1032 712,1080 702,1122', { a: 0, b: 0 });
  g.edge(5.4, bo);
  for (const [x, y] of [
    [274, 1034],
    [320, 1052],
    [378, 1038],
    [752, 1032],
    [822, 1022],
    [428, 1086],
    [452, 1102],
    [694, 1082],
    [308, 982],
    [810, 972],
    [364, 764],
    [768, 764],
  ])
    riv(x, y, 7.5);
  g.line(3, '392,700 372,790 340,900 330,990', { a: 0.1, b: 0.1 });
  g.line(3, '738,700 760,800 780,900 790,990', { a: 0.1, b: 0.1 });
  const rust = '#a55a45';
  g.fill(rust, '352,806! 372,800 366,824 356,834 350,860 344,836');
  g.fill(rust, '610,1104! 650,1094 640,1108');
  [423, 558, 696].forEach((x, i) => {
    const v = s.dials ? s.dials[i] : 0.62;
    g.oval(K.ink, x, 886, 64, 66);
    g.oval(B, x, 886, 60, 62);
    g.oval(K.ink, x, 886, 46, 48);
    g.oval('#f0e6c8', x, 886, 43, 45);
    for (let k = 0; k < 7; k++) {
      const a = Math.PI * (1.1 + (k / 6) * 0.8);
      g.line(2.6, `${x + Math.cos(a) * 38},${890 + Math.sin(a) * 38} ${x + Math.cos(a) * 29},${890 + Math.sin(a) * 29}`, { a: 0, b: 0 });
    }
    const a = Math.PI * (1.1 + v * 0.8);
    g.line(6, `${x},902 ${x + Math.cos(a) * 40},${902 + Math.sin(a) * 40}`, { a: 0, b: 0.5, col: s.dialCol || K.ink });
    g.oval(K.ink, x, 902, 8, 8);
    for (const [p, q] of [
      [-37, 40],
      [37, 40],
      [0, -54],
    ])
      riv(x + p, 886 + q, 4.6);
  });
  [1002, 1034, 1066].forEach((y, i) => {
    const w = 72 - i * 5;
    g.line(15, `${560 - w},${y} ${560 + w},${y}`, { a: 0.02, b: 0.02 });
    if (s.talk) {
      c.save();
      c.shadowColor = '#ffb93c';
      c.shadowBlur = 18;
      g.line(8, `${560 - w * (0.3 + 0.65 * s.talk)},${y} ${560 + w * (0.3 + 0.65 * s.talk)},${y}`, { a: 0.1, b: 0.1, col: '#ffcf5c' });
      c.restore();
    }
  });
  if (!s.front) arm(1, s.armR || [14, 0]);
  // head
  c.save();
  c.translate(558, 680);
  c.rotate(s.nod || 0);
  c.translate(-558, -680 + (s.pop || 0) * -60);
  for (const m of [1, -1]) {
    c.save();
    if (m < 0) {
      c.translate(1112, 0);
      c.scale(-1, 1);
    }
    g.shape(m > 0 ? B : BS, '224,392 200,398 180,420 170,452 166,490 172,530 188,558 210,572 226,570', 5);
    g.shape(m > 0 ? B : BS, '170,452 164,470 164,500 172,520', 4);
    g.shape(m > 0 ? B : BS, '236,344 218,360 214,480 216,590 238,604 262,606 262,342', 5);
    c.restore();
  }
  const dome =
    '246,646! 240,560 236,440 240,350 262,286 310,216 372,164 430,126 500,106 558,102 630,108 700,126 770,170 822,232 856,300 872,380 874,480 872,570 866,646! 558,700';
  g.shape(A, dome, 5.6);
  g.clip(dome, () => {
    g.fill(AS, '780,160! 800,230 780,320 800,440 740,520 650,600 520,690 460,640! 440,600 560,720 900,680 900,200!');
    g.fill(AS, '240,560! 280,590 330,640 420,680! 250,680!');
    g.fill('rgba(255,255,255,.55)', '312,236! 330,216 316,280 304,360 300,420! 290,340');
  });
  g.edge(5.6, dome);
  for (const l of ['246,336 300,300 360,250 440,232', '262,466 300,456 354,446', '400,160 396,200 398,236', '766,434 820,438 866,450'])
    g.line(3, l, { a: 0.1, b: 0.1 });
  for (const [x, y] of [
    [392, 180],
    [384, 217],
    [297, 277],
    [285, 441],
    [277, 481],
    [341, 640],
    [260, 615],
    [830, 414],
    [831, 472],
    [842, 610],
    [776, 632],
  ])
    riv(x, y, 7);
  g.fill(rust, '420,224! 436,214 432,232');
  g.fill(rust, '660,652! 684,646 678,664 664,666');
  g.fill(rust, '330,496! 338,504 336,524');
  g.shape(B, '246,630! 320,666 440,682 558,686 680,682 800,664 864,630! 862,660 800,690 680,706 558,710 440,706 310,692 250,664!', 5);
  g.fill(BS, '560,690! 680,684 800,666 862,634! 860,660 800,688 680,704 560,708!');
  g.shape(B, '400,150! 440,120 470,112! 558,132 640,112! 676,122 704,146! 640,150 558,144 460,152', 5);
  g.oval(K.ink, 456, 138, 16, 12);
  g.oval('#a8a09c', 456, 136, 13, 10);
  g.oval(K.ink, 644, 130, 16, 12);
  g.oval('#a8a09c', 644, 128, 13, 10);
  g.shape(B, '460,58! 558,74 640,58! 638,112 558,128 462,112!', 5);
  g.fill(BS, '580,72! 640,58! 638,112 580,126!');
  for (const x of [500, 535, 567, 596]) g.shape(K.ink, `${x - 6},${58} ${x + 6},${58} ${x + 7},${100} ${x - 7},${100}`, 1);
  g.shape(B, '450,56 460,34 500,16 552,10 610,16 640,36 648,56 640,68 600,48 552,42 500,48 460,66', 5);
  g.fill(BS, '590,18! 636,36 646,60! 610,46 580,42!');
  // eye
  const X = 558,
    Y = 408;
  g.oval(K.ink, X, Y, 214, 222);
  g.oval(B, X, Y, 208, 216);
  c.save();
  c.beginPath();
  c.ellipse(X, Y, 208, 216, 0, 0, 7);
  c.clip();
  g.fill(
    BS,
    `${X - 40},${Y + 230}! ${X + 60},${Y + 170} ${X + 170},${Y + 60} ${X + 190},${Y - 80}! ${X + 230},${Y}! ${X + 160},${Y + 230}!`,
  );
  g.fill(BL, `${X - 170},${Y - 130}! ${X - 130},${Y - 170} ${X - 100},${Y - 188}! ${X - 120},${Y - 150} ${X - 150},${Y - 112}`);
  c.restore();
  for (const [a, b] of [
    [0, -200],
    [165, -106],
    [165, 96],
    [18, 194],
    [-154, 112],
    [-168, -88],
  ]) {
    g.oval(K.ink, X + a, Y + b, 19, 18);
    g.oval(BL, X + a, Y + b, 15, 14);
    g.line(4, `${X + a - 10},${Y + b + 6} ${X + a + 10},${Y + b - 6}`, { a: 0, b: 0 });
  }
  g.oval(K.ink, X, Y, 170, 177);
  g.oval(BS, X, Y, 163, 170);
  g.oval(K.ink, X, Y, 156, 163);
  const dead = s.eye === 'off',
    G = c.createLinearGradient(0, Y - 150, 0, Y + 155);
  if (dead) {
    G.addColorStop(0, '#1b1614');
    G.addColorStop(1, '#3a2f2a');
  } else if (s.evil) {
    G.addColorStop(0, '#2a0705');
    G.addColorStop(0.5, '#9a1410');
    G.addColorStop(1, '#ff5a2c');
  } else {
    G.addColorStop(0, '#2a1a16');
    G.addColorStop(0.42, '#6b360f');
    G.addColorStop(0.75, '#e0861a');
    G.addColorStop(1, '#ffc24a');
  }
  c.save();
  if (s.glow) {
    c.shadowColor = s.evil ? '#ff3a1a' : '#ffb03a';
    c.shadowBlur = 70 * s.glow;
  }
  g.oval(G, X, Y, 148, 155);
  c.restore();
  c.save();
  c.beginPath();
  c.ellipse(X, Y, 148, 155, 0, 0, 7);
  c.clip();
  if (s.eye === 'happy') {
    c.save();
    c.shadowColor = '#ffd76a';
    c.shadowBlur = 22;
    g.line(30, `${X - 92},${Y + 44} ${X - 60},${Y - 24} ${X},${Y - 56} ${X + 60},${Y - 24} ${X + 92},${Y + 44}`, {
      a: 0.08,
      b: 0.08,
      col: '#fff3b8',
    });
    c.restore();
  } else if (s.eye === 'closed') g.line(22, `${X - 96},${Y} ${X},${Y + 44} ${X + 96},${Y}`, { a: 0.1, b: 0.1, col: '#ffcf6a' });
  else if (!dead) {
    const px = X + lx * 58,
      py = Y + ly * 52,
      pr = 52 * (s.pupil ?? 1);
    g.oval('#1a0f0c', px, py, pr, pr * 1.04);
    if (!s.flat) {
      g.fill('rgba(255,214,110,.92)', `${X - 24},${Y + 66} ${X + 26},${Y + 66} ${X + 24},${Y + 128} ${X - 20},${Y + 130}`);
      g.fill('rgba(255,204,100,.85)', `${X + 70},${Y + 34} ${X + 100},${Y + 16} ${X + 104},${Y + 56} ${X + 66},${Y + 104}`);
    }
  }
  if (s.reflect) s.reflect(X, Y);
  if (s.shutter != null && s.shutter < 1) {
    const n = 9,
      k = s.shutter,
      r = 168 * k,
      tw = 1.1 * (1 - k) + 0.2,
      M = ['#5a3b24', '#6e4a2c', '#4a2f1d'];
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.2832 + tw,
        b = ((i + 1) / n) * 6.2832 + tw,
        A = [X + Math.cos(a) * r, Y + Math.sin(a) * r],
        B2 = [X + Math.cos(b) * r, Y + Math.sin(b) * r],
        e = a + 1.15,
        f = b + 1.15,
        O1 = [X + Math.cos(e) * 200, Y + Math.sin(e) * 200],
        O2 = [X + Math.cos(f) * 200, Y + Math.sin(f) * 200];
      c.beginPath();
      c.moveTo(...A);
      c.lineTo(...B2);
      c.lineTo(...O2);
      c.lineTo(...O1);
      c.closePath();
      c.fillStyle = M[i % 3];
      c.fill();
      g.line(
        6,
        [
          [...A, 0],
          [lerp(A[0], O1[0], 0.5) + Math.cos(a) * 14, lerp(A[1], O1[1], 0.5) + Math.sin(a) * 14, 0],
          [...O1, 0],
        ],
        { a: 0, b: 0 },
      );
      g.line(
        2.6,
        [
          [A[0] + 5, A[1] + 7, 0],
          [lerp(A[0], O1[0], 0.5) + Math.cos(a) * 14 + 5, lerp(A[1], O1[1], 0.5) + Math.sin(a) * 14 + 7, 0],
          [O1[0] + 5, O1[1] + 7, 0],
        ],
        { a: 0.1, b: 0.1, col: '#a87a48' },
      );
      if (k > 0.02)
        g.line(
          5,
          [
            [...A, 0],
            [...B2, 0],
          ],
          { a: 0, b: 0 },
        );
    }
    if (k < 0.06) {
      g.oval(K.ink, X, Y, 15, 15);
      g.oval(B, X, Y, 11, 11);
    }
  }
  if (s.lid) {
    c.fillStyle = B;
    c.fillRect(X - 160, Y - 170, 320, 170 * s.lid * 1.02);
    c.fillStyle = BS;
    c.fillRect(X - 160, Y + 170 - 170 * s.lid, 320, 180);
    g.line(5, `${X - 156},${Y + (s.lid - 1) * 170} ${X + 156},${Y + (s.lid - 1) * 170}`, { a: 0, b: 0 });
    g.line(5, `${X - 156},${Y + 170 - 170 * s.lid} ${X + 156},${Y + 170 - 170 * s.lid}`, { a: 0, b: 0 });
  }
  if (!s.lid || s.lid < 0.7) {
    g.oval('rgba(255,244,236,.92)', X - 84, Y - 84, 46, 32, -0.6);
    g.oval('rgba(255,244,236,.9)', X - 74, Y - 42, 14, 9, -0.4);
  }
  c.restore();
  if (s.mask) {
    const k = s.mask;
    g.at(X + (s.maskX || 0), Y + 10 + (s.maskY || 0), k, s.maskR || 0, () => {
      g.oval(K.ink, 0, 0, 268, 268);
      g.oval('#ffd93a', 0, 0, 260, 260);
      g.fill('#e0a41c', '150,-212! 240,-90 256,40 200,170 90,244 -20,258! 120,190 190,60 190,-90');
      g.oval(K.ink, -84, -60, 30, 48);
      g.oval(K.ink, 84, -60, 30, 48);
      g.oval('#fff', -92, -82, 10, 14);
      g.oval('#fff', 76, -82, 10, 14);
      g.line(18, '-150,54 -100,126 0,160 100,126 150,54', { a: 0.05, b: 0.05 });
    });
  }
  if (s.sweat)
    for (const [x, y] of [
      [250, 250],
      [214, 330],
    ]) {
      g.shape('#a9d8f2', `${x},${y}! ${x + 14},${y + 30} ${x},${y + 50} ${x - 14},${y + 30}`, 4);
    }
  c.restore();
  if (s.front) {
    arm(-1, s.armL || [14, 0]);
    arm(1, s.armR || [14, 0]);
  }
  c.restore();
  g.defs = D;
  g.ink = ink;
}
function flag(g, x, y, r, f, t) {
  const c = g.c;
  g.at(x, y, 1, r, () => {
    g.shape('#8a5a34', '-7,70! 7,70! 7,-330! -7,-330!', 4);
    const w = 330,
      h = 190,
      q = [],
      n = 8,
      u = (k, dy) => [6 + (k / n) * w * (f.dir || 1), -320 + dy + Math.sin(t * 9 - k * 0.9) * 12 * (k / n), 0];
    for (let k = 0; k <= n; k++) q.push(u(k, 0));
    q[0][2] = 1;
    q[n][2] = 1;
    for (let k = n; k >= 0; k--) q.push(u(k, h));
    q[n + 1][2] = 1;
    q[2 * n + 1][2] = 1;
    g.shape(f.col || '#d8352a', q, 5);
    c.save();
    c.translate(6 + (w / 2) * (f.dir || 1), -320 + h / 2 + Math.sin(t * 9 - 4) * 6);
    c.fillStyle = '#fff6e4';
    c.font = '700 96px "Times New Roman"';
    c.textAlign = 'center';
    c.textBaseline = 'middle';
    const m = c.measureText(f.text).width;
    c.scale(Math.min(1, 280 / m), 1.25);
    c.fillText(f.text, 0, 6);
    c.restore();
  });
}
// boots stretched towards the viewer, for sitting on the floor
function sitLegs(g, { y = 0, w = 170 } = {}) {
  for (const m of [-1, 1]) {
    const px = 558 + m * w;
    g.shape(
      K.a,
      `${px - 104},${1190 + y}! ${px - 110},${1080 + y} ${px - 60},${1022 + y} ${px + 10},${1010 + y} ${px + 76},${1030 + y} ${px + 108},${1090 + y} ${px + 104},${1190 + y}!`,
      6,
    );
    g.fill(K.aS, `${px + 30},${1014 + y}! ${px + 80},${1040 + y} ${px + 106},${1100 + y} ${px + 102},${1186 + y}! ${px + 40},${1190 + y}!`);
    g.shape(
      K.bS,
      `${px - 104},${1150 + y}! ${px},${1172 + y} ${px + 104},${1150 + y}! ${px + 108},${1200 + y}! ${px - 108},${1200 + y}!`,
      5,
    );
  }
}
module.exports = { draw, flag, sitLegs, K };
