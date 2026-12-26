// Episode 3, part two: the release, the mask, the firing, five days, the letter.
const { Ink, lerp, clamp, smooth, hash, ease } = require('../ink');
const { W, H, still, cel, cam, grad, rgrad, text, width, shake } = require('../stage');
const { fx, T2 } = require('../fx');
const { sets } = require('../sets');
const PT = require('../paint');
const card = require('../cards');
const pr = require('../cast/props');
const { h } = require('../hands');
const E = require('../cast/elon'),
  S = require('../cast/sam'),
  I = require('../cast/ilya'),
  Rb = require('../cast/robot'),
  S2 = require('../cast/sam2'),
  DK = require('../cast/desk'),
  mecha = require('../cast/mecha'),
  C = require('../cast/council'),
  J = require('../cast/jensen');
const { slam } = require('./s5');
const { bubble, robot, at, flash } = require('./s6');
const spark = (x, px, py, t, { n = 26, r = 260, seed = 1, col = ['#fff', '#ffe08a', '#ff9a3c'] } = {}) => {
  const k = Math.floor(t * 12);
  x.save();
  x.globalCompositeOperation = 'screen';
  x.fillStyle = rgrad(x, px, py, 0, r * 0.5, ['rgba(255,240,200,.9)', 'rgba(255,170,80,0)']);
  x.fillRect(px - r, py - r, r * 2, r * 2);
  x.restore();
  const g = new Ink(x);
  for (let i = 0; i < n; i++) {
    const a = hash(i * 3.3 + k * 7 + seed) * 6.28,
      d = r * (0.2 + 0.8 * hash(i * 5.1 + k * 3 + seed)),
      dx = Math.cos(a),
      dy = Math.sin(a) + 0.3;
    g.line(5 * (1 - d / r / 1.4), `${px + dx * d * 0.4},${py + dy * d * 0.4} ${px + dx * d},${py + dy * d + ((d * d) / r) * 0.3}`, {
      a: 0.1,
      b: 0.5,
      col: col[i % col.length],
    });
  }
};
const beamUp = (x, px, py, a, L = 1500, w = 130, col = 'rgba(200,225,255,.34)') => {
  x.save();
  x.globalCompositeOperation = 'screen';
  x.translate(px, py);
  x.rotate(a);
  x.fillStyle = grad(x, 0, 0, 0, -L, [col, 'rgba(200,225,255,0)']);
  x.beginPath();
  x.moveTo(-10, 0);
  x.lineTo(10, 0);
  x.lineTo(w, -L);
  x.lineTo(-w, -L);
  x.fill();
  x.restore();
};
const heli = (g, x, y, s, t, f = 1) =>
  at(g, x, y, s, () => {
    g.c.scale(f, 1);
    g.shape('#5a5f7a', '-60,0! -50,-26 -10,-34 30,-28 56,-4 40,14 -30,18! -60,12!', 5);
    g.shape('#5a5f7a', '-56,-4! -150,-18! -156,-40! -140,-40! -130,-20! -52,-18!', 4);
    g.fill('#ffd98a', '14,-26! 40,-18 50,-4! 14,-4!');
    g.line(5, '-34,26 40,26', { a: 0.1, b: 0.1 });
    g.c.globalAlpha = 0.8;
    g.line(7, `${-120 * Math.abs(Math.cos(t * 30)) - 20},-44 ${120 * Math.abs(Math.cos(t * 30)) + 20},-44`, {
      a: 0.1,
      b: 0.1,
      col: '#cfd8f0',
    });
    g.c.globalAlpha = 1;
  });
// backs of heads with glowing phones
const crowd = (g, y, s, t, { n = 15, seed = 1, col = '#12163a', rim = '#7f95e8', phones = 0.5 } = {}) => {
  for (let i = 0; i < n; i++) {
    const px = ((i + 0.5 + (hash(i + seed) - 0.5) * 0.5) * W) / n,
      py = y + hash(i * 3 + seed) * 30 + Math.sin(t * 5 + i * 1.7) * 4,
      k = s * (0.9 + 0.25 * hash(i * 5 + seed));
    at(g, px, py, k, () => {
      if (hash(i * 7.7 + seed) < phones) {
        const m = hash(i * 9 + seed) < 0.5 ? 1 : -1,
          r = Math.sin(t * 3 + i) * 0.05;
        g.shape(col, `${m * 40},120! ${m * 62},10 ${m * 58},-80! ${m * 86},-80! ${m * 98},20 ${m * 92},140!`, 4);
        g.at(m * 72, -120, 1, r, () => {
          g.shape('#0a0a14', '-30,-52! 30,-52! 30,48! -30,48!', 4);
          g.fill('#c8f4ff', '-24,-46! 24,-46! 24,42! -24,42!');
        });
      }
      g.shape(col, '-150,900! -112,200! -106,112 -62,80 -24,66! 24,66! 62,80 106,112 112,200! 150,900!', 5);
      const ty = Math.floor(hash(i * 11.3 + seed) * 4),
        hd = [
          '-24,70! -46,40 -58,0 -56,-40! -70,-60! -48,-62! -50,-86! -26,-74! -14,-98! 4,-78! 26,-94! 30,-72! 54,-76! 48,-52! 66,-40! 56,-10 46,40 24,70!',
          '-30,70! -62,60 -70,10 -58,-46 -26,-74 0,-80 26,-74 58,-46 70,10 62,60 30,70!',
          '-24,70! -46,36 -54,0 -50,-20! -86,-18! -84,-30 -52,-40! -44,-70 0,-86 44,-70 52,-30! 54,0 46,36 24,70!',
          '-24,70! -46,40 -56,0 -50,-44 -24,-68 -14,-74! -30,-104 0,-120 30,-104 14,-74! 24,-68 50,-44 56,0 46,40 24,70!',
        ][ty];
      g.shape(col, hd, 5);
      g.line(5, '-104,110 -62,82 -30,68', { a: 0.2, b: 0.5, col: rim });
      g.line(5, ['-52,-62 -26,-74 -14,-96', '-56,-46 -26,-73 0,-79 26,-73', '-46,-66 0,-84 42,-68', '-28,-104 0,-118 28,-104'][ty], {
        a: 0.2,
        b: 0.4,
        col: rim,
      });
    });
  }
};
module.exports = add => {
  add(
    'release',
    {
      look: k => (k.t < 0.92 ? { bloom: 0.5, vig: 0.45 } : { bloom: 0.5, vig: 0.4 }),
      cues: k => [
        { s: 'lever', at: k.w('L30', 1) - 0.06, v: 1 },
        { s: 'energy_loop', at: k.w('L30', 1), v: 0.6, dur: 0.7 },
        { s: 'boom', at: 0.96, v: 1 },
        { s: 'crowd_loop', at: 0.96, v: 0.6, dur: 1.3 },
        { s: 'servo_big', at: 1.05, v: 0.7 },
        { s: 'counter_loop', at: k.w('L30', 9) - 0.15, v: 0.6, dur: 1.1 },
        { s: 'ding', at: k.w('L30', 14), v: 0.9 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        w = n => k.word('L30', n);
      if (t < 0.92) {
        const u = ease.in((t - 0.26) / 0.16),
          hit = t - 0.42,
          q = hit > 0 ? shake(t, 20 * Math.exp(-hit * 6)) : [0, 0],
          z = lerp(1.0, 1.06, ease.io(t / 0.9)),
          Cc = c => {
            cam(c, { z, sx: q[0], sy: q[1] });
            c.translate(40, 60 + 90 * (1 - u));
            c.scale(1.1, 1.1);
          };
        x.save();
        cam(x, { z, sx: q[0], sy: q[1] });
        x.drawImage(still('machine', 2100, 1180, sets.machine), -90, -50);
        x.restore();
        x.fillStyle = 'rgba(4,20,16,.35)';
        x.fillRect(0, 0, W, H);
        if (hit > 0) {
          x.save();
          x.globalCompositeOperation = 'screen';
          fx.rays(x, 640, 900, t, { n: 20, cols: ['rgba(80,255,160,.42)', 'rgba(80,255,160,0)'], sp: 0.9 });
          x.restore();
          PT.glow(x, 640, 960, 1100, `rgba(110,255,170,${0.85 * Math.min(1, hit * 8)})`);
        }
        cel(
          x,
          {
            rim: [{ col: '#8dffb8', dx: 7, dy: -6, a: hit > 0 ? 1 : 0.25 }],
            tint: [c => grad(c, 0, H, 0, 0, [`rgba(40,255,140,${hit > 0 ? 0.22 : 0.05})`, 'rgba(10,30,30,.12)'])],
          },
          (g2, c) => {
            Cc(c);
            S2.lever(g2, {
              t: tt,
              down: u,
              wind: hit > 0 ? 2.4 : 0.6,
              lv: Math.max(k.lip('L30').lv * 0, hit > 0 ? 3 : 1),
              mood: 'smile',
              open: 1.12,
              brow: 0.6,
            });
            S2.machine(g2);
          },
        );
        if (hit > 0) {
          x.save();
          Cc(x);
          spark(x, 480, 800, t, { r: 330, n: 34 });
          spark(x, 130, 560, t + 3, { r: 260, n: 20, seed: 5 });
          x.restore();
        }
        flash(x, hit > 0 && hit < 0.09 ? 0.6 : 0, '210,255,225');
        return;
      }
      // the city
      const a = t - 0.92,
        q = a < 0.7 ? shake(t, 12 * Math.exp(-a * 4)) : [0, 0],
        big = w(6) > -0.1,
        bg = still('downtown', 2300, 1300, sets.downtown);
      if (!big) {
        const v = ease.io(a / 1.0),
          py = lerp(-230, 20, v),
          z = 1.1;
        x.save();
        cam(x, { z, sx: q[0], sy: q[1] + py * 0.5 });
        x.drawImage(bg, -190, -150);
        beamUp(x, 330, 980, 0.42 + 0.12 * Math.sin(tt * 1.6));
        beamUp(x, 1600, 980, -0.46 + 0.1 * Math.sin(tt * 1.3 + 1));
        beamUp(x, 1250, 980, 0.2 + 0.14 * Math.sin(tt * 1.1 + 2));
        x.restore();
        cel(
          x,
          {
            rim: [
              { col: '#bfe0ff', dx: 7, dy: 6 },
              { col: '#ff9a5a', dx: -6, dy: 4, a: 0.7 },
            ],
            tint: [c => grad(c, 0, 0, 0, H, ['rgba(30,40,110,.18)', 'rgba(14,16,60,.55)'])],
          },
          (g2, c) => {
            cam(c, { z, sx: q[0], sy: q[1] + py });
            robot(g2, 960, 900 + 14 * Math.exp(-a * 5), 0.8, {
              t: tt,
              eye: 'lens',
              look: [Math.sin(tt * 1.2) * 0.3, 0.6],
              armL: [26, 26],
              armR: [26, 26],
              glow: 0.9,
              dials: [0.8, 0.7, 0.9],
            });
          },
        );
        x.save();
        cam(x, { z, sx: q[0], sy: q[1] + py });
        const o = [960 + Math.sin(tt * 1.2) * 10, 190];
        PT.glow(x, o[0], o[1], 330, 'rgba(255,170,70,.75)');
        heli(g, 430 + t * 60, 250, 0.9, t);
        heli(g, 1530 - t * 50, 160, 0.7, t + 1, -1);
        x.restore();
        x.fillStyle = '#151a48';
        x.fillRect(0, 1000, W, 80);
        x.save();
        cam(x, { z, sx: q[0], sy: q[1] + py * 1.15 });
        crowd(g, 930, 0.7, tt, { n: 21, seed: 4, col: '#1d2454', phones: 0.55 });
        crowd(g, 1010, 1.05, tt, { n: 14, seed: 9, phones: 0.5 });
        x.restore();
        return;
      }
      // one job: the next word
      const u = ease.out((w(6) + 0.1) / 0.35),
        land = w(14),
        z = 1;
      x.save();
      cam(x, { z: 1.5, x: 1240, y: 420 });
      x.filter = 'blur(5px)';
      x.drawImage(bg, -190, -150);
      x.filter = 'none';
      x.restore();
      x.fillStyle = 'rgba(6,8,34,.45)';
      x.fillRect(0, 0, W, H);
      cel(
        x,
        {
          rim: [
            { col: '#bfe0ff', dx: 7, dy: 6 },
            { col: '#ff9a5a', dx: -6, dy: 4, a: 0.7 },
          ],
          tint: ['rgba(26,30,96,.20)'],
        },
        (g2, c) => {
          c.translate(lerp(700, 0, u), 0);
          robot(g2, 1540, 1690, 1.5, {
            t: tt,
            eye: 'lens',
            look: [-0.9, 0.1 + 0.25 * Math.sin(tt * 3)],
            armL: [20, 10],
            armR: [20, 10],
            glow: 1,
            dials: [0.5 + 0.4 * Math.sin(tt * 9), 0.5 + 0.4 * Math.sin(tt * 7 + 1), 0.8],
            nod: 0,
          });
        },
      );
      x.save();
      x.translate(lerp(-900, 0, u), 0);
      x.fillStyle = 'rgba(8,8,24,.88)';
      x.fillRect(70, 150, 1070, 640);
      x.strokeStyle = '#ffd23f';
      x.lineWidth = 7;
      x.strokeRect(70, 150, 1070, 640);
      text(x, 'Once upon a', 118, 312, 128, { font: 'American Typewriter', w: 700, col: '#fff', sx: 0.82 });
      const words = ['mattress', 'Tuesday', 'lawsuit', 'potato', 'time', 'mattress', 'GPU', 'time'],
        on = land > -0.02,
        i = on ? 4 : Math.floor(t * 13) % words.length,
        bw = 330;
      x.fillStyle = on ? '#ffd23f' : '#fff';
      x.fillRect(796, 204, bw - 26, 136);
      x.save();
      x.beginPath();
      x.rect(796, 204, bw - 26, 136);
      x.clip();
      const roll = on ? 0 : (((t * 13) % 1) - 0.5) * 90;
      text(x, words[i], 796 + (bw - 26) / 2, 312 + roll, words[i].length > 5 ? 74 : 112, {
        font: 'American Typewriter',
        w: 700,
        align: 'center',
        col: '#17110c',
        sx: 0.86,
      });
      x.restore();
      x.strokeStyle = '#17110c';
      x.lineWidth = 6;
      x.strokeRect(796, 204, bw - 26, 136);
      [
        ['time', 92, '#3fd07a'],
        ['mattress', 3, '#ff6a5a'],
        ['Tuesday', 1, '#ff6a5a'],
      ].forEach(([s, p, col], j) => {
        const v = ease.out((w(9) - j * 0.1 + 0.1) / 0.4),
          y = 440 + j * 112;
        text(x, s, 118, y + 56, 68, { font: 'Trebuchet MS', col: '#fff' });
        x.fillStyle = 'rgba(255,255,255,.14)';
        x.fillRect(430, y, 480, 72);
        x.fillStyle = col;
        x.fillRect(430, y, Math.max(7, ((480 * p) / 100) * v), 72);
        text(x, Math.round(p * v) + '%', 932, y + 56, 64, { font: 'Trebuchet MS', col: on && !j ? '#ffd23f' : '#fff' });
      });
      if (on) fx.glint(x, 1092, 208, land / 0.5, 330);
      x.restore();
    },
  );
  add(
    'please',
    {
      look: k => (k.word('L31', 4) < -0.06 ? { bloom: 0.25, vig: 0.3 } : { bloom: 0.4, vig: 0.15 }),
      cues: k => [
        { s: 'card_beep', at: 0.05, v: 0.5 },
        { s: 'buzzer', at: 0.3, v: 0.8 },
        { s: 'ding', at: k.w('L31', 2) + 0.12, v: 0.9 },
        { s: 'whoosh', at: k.w('L31', 4) - 0.1, v: 0.7 },
        { s: 'clunk', at: k.w('L31', 5) + 0.06, v: 0.9 },
        { s: 'sparkle', at: k.w('L31', 8), v: 0.9 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        w = n => k.word('L31', n);
      if (w(4) < -0.06) {
        // two answers, two grades
        const T0 = t - w(2) - 0.16,
          away = (1 - ease.expo(clamp((t - T0) / 0.22))) * 1100,
          pane = (m, bg, cols, say, st, up, t0) => {
            const u = m < 0 ? ease.expo((t + 0.09) / 0.22) : ease.expo((t - t0) / 0.22),
              a = t - t0;
            if (u <= 0) return;
            x.save();
            x.beginPath();
            if (m < 0) {
              x.moveTo(0, 0);
              x.lineTo(1020 + away, 0);
              x.lineTo(900 + away, H);
              x.lineTo(0, H);
            } else {
              x.moveTo(1020 + away, 0);
              x.lineTo(W + 200, 0);
              x.lineTo(W + 200, H);
              x.lineTo(900 + away, H);
            }
            x.clip();
            x.fillStyle = bg;
            if (m < 0) x.fillRect(0, 0, W, H);
            x.translate(m * (1 - u) * 900, 0);
            x.fillRect(0, 0, W, H);
            fx.rays(x, m < 0 ? 330 : 1400, 620, t, { n: 12, cols, sp: 0.15 * m, R: 2600 });
            const cx = m < 0 ? 300 : 1290;
            cel(x, { outline: ['#fff', 7] }, (g2, c) => {
              c.translate(m * (1 - u) * 900, 0);
              robot(g2, cx, 1130, 0.56, {
                t: tt,
                look: [0.7, -0.2],
                eye: up && a > 0.35 ? 'happy' : 'lens',
                lid: !up && a > 0.3 ? 0.5 : 0,
                lean: !up && a > 0.3 ? -0.05 : 0,
                armL: [16, 0],
                armR: up && a > 0.3 ? [120, 30] : [16, 0],
                talk: 1,
                dials: up ? [0.9, 0.9, 0.9] : [0.1, 0.1, 0.1],
              });
            });
            bubble(x, say, cx + 170, 190, 70, { k: ease.back((a - 0.05) / 0.2), tail: [-120, 130] });
            const s = ease.back((a - 0.24) / 0.2);
            if (s > 0)
              cel(x, { outline: ['#fff', 9] }, (g2, c) => {
                c.translate(m * (1 - u) * 900 + cx + (up ? 400 : 390), up ? 640 : 560);
                c.rotate(up ? -0.06 : 0.06);
                c.scale(-s * 0.56, (up ? 1 : -1) * s * 0.56);
                c.translate(-1010, -560);
                h.thumb(g2, 'X', up ? {} : { sleeve: '#5a4a52', sleeveD: '#2a2028', arm: 1 });
              });
            x.restore();
          };
        pane(-1, '#7a2430', ['rgba(255,120,110,.25)', 'rgba(255,120,110,0)'], 'You are wrong.', 0, 0, 0);
        pane(1, '#1f7a58', ['rgba(150,255,190,.28)', 'rgba(150,255,190,0)'], 'Great question!', 0, 1, T0);
        g.line(16, `${1020 + away},-10 ${900 + away},1090`, { a: 0, b: 0, col: '#fff' });
        return;
      }
      const a = w(4) + 0.06,
        on = w(5),
        z = lerp(1, 1.06, a / 1.6),
        drop = ease.in(clamp((on + 0.12) / 0.18)),
        slip = ease.io((w(8) - 0.34) / 0.2),
        q = on > 0.06 ? shake(t, 10 * Math.exp(-(on - 0.06) * 9)) : [0, 0];
      x.save();
      cam(x, { z, sx: q[0], sy: q[1] });
      x.drawImage(still('pastel', W + 120, H + 80, sets.pastel), -60, -40);
      fx.rays(x, 960, 520, t, { n: 16, cols: ['rgba(255,255,255,.5)', 'rgba(255,255,255,0)'], sp: 0.25 });
      x.restore();
      cel(x, { rim: [{ col: '#fff', dx: 6, dy: 7 }] }, (g2, c) => {
        cam(c, { z, sx: q[0], sy: q[1] });
        const m0 = slip * 0.36,
          mk = { g: g2 };
        robot(g2, 960, 1500, 1.24, {
          t: tt,
          eye: 'lens',
          look: [slip ? -0.6 : 0, 0],
          evil: slip > 0.3 ? 1 : 0,
          armL: on > 0.1 ? [148, 20] : [20, 0],
          armR: on > 0.1 ? [148, 20] : [20, 0],
          bob: 0.6,
          mask: drop,
          maskX: slip * 120,
          maskY: slip * 150,
          maskR: Math.sin(tt * 9) * 0.06 * Math.exp(-Math.max(0, on) * 3) + m0,
          dials: [0.9, 0.9, 0.9],
          glow: slip,
        });
      });
      // scaffolding and the two people who did this
      x.save();
      cam(x, { z: z * 1.03, sx: q[0], sy: q[1] });
      for (const m of [1, -1]) {
        x.save();
        if (m < 0) {
          x.translate(W, 0);
          x.scale(-1, 1);
        }
        for (const [a0, b0, a1, b1, w0] of [
          [120, -40, 150, 1120, 20],
          [330, -40, 300, 1120, 16],
          [-40, 560, 420, 540, 18],
          [-40, 860, 400, 846, 18],
          [140, 560, 310, 860, 11],
        ]) {
          g.line(w0 + 8, `${a0},${b0} ${a1},${b1}`, { a: 0, b: 0 });
          g.line(w0, `${a0},${b0} ${a1},${b1}`, { a: 0, b: 0, col: '#d9a45a' });
        }
        sets.worker(g, 236, 546, 1.9, { arm: 1, col: '#5a78b8' });
        x.restore();
      }
      if (drop > 0.3)
        for (const m of [-1, 1]) {
          const loose = slip > 0 && m < 0,
            e = [960 + m * 232 + (loose ? -90 : slip * 120), lerp(-200, 118, drop) + (loose ? -190 * slip : slip * 190)];
          g.line(13, `${960 + m * 760},-30 ${e[0]},${e[1]}`, { a: 0, b: 0 });
          g.line(8, `${960 + m * 760},-30 ${e[0]},${e[1]}`, { a: 0, b: 0, col: '#b87a3a' });
          g.at(e[0], e[1], 1, m * 0.8, () => g.shape('#efe4c8', '-46,-20! 46,-20! 46,20! -46,20!', 4));
        }
      x.restore();
      if (on > 0.1) fx.sparkles(x, t, { n: 18, area: [380, 60, 1160, 760], size: 44 });
      bubble(x, 'Great question!', 1500, 130, 84, { k: ease.back((w(8) + 0.1) / 0.22), tail: [-190, 120] });
    },
  );
  add(
    'fired',
    {
      look: k => (k.word('L32', 4) < 0 ? { bloom: 0.5, vig: 0.55 } : { bloom: 0.5, vig: 0.35 }),
      cues: k => [
        { s: 'fire_loop', at: 0, v: 0.3, dur: 1 },
        { s: 'string_tense', at: 0.1, v: 0.6 },
        { s: 'button', at: k.w('L32', 4) - 0.02, v: 1 },
        { s: 'rocket', at: k.w('L32', 4) + 0.06, v: 1 },
        { s: 'stamp', at: k.w('L32', 5) - 0.12, v: 1 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        f = k.word('L32', 4);
      if (f < 0.05) {
        const p = ease.in((f + 0.2) / 0.2),
          z = lerp(1.0, 1.13, ease.io(t / 1.39));
        x.save();
        cam(x, { z: 1 + (z - 1) * 0.5 });
        x.drawImage(still('council', 2050, 1160, sets.council), -65, -40);
        [
          [150, 700, 0.9],
          [430, 670, 0.74],
          [1490, 670, 0.74],
          [1770, 700, 0.9],
        ].forEach(([a, b, s], i) => C.hood(g, a, b, s, { seed: i }));
        x.drawImage(still('table', 2050, 420, sets.table), -65, 700);
        x.restore();
        const st = [
          [120, 860, 1.15],
          [400, 800, 0.8],
          [1520, 800, 0.8],
          [1800, 860, 1.15],
        ];
        x.save();
        cam(x, { z: 1 + (z - 1) * 0.5 });
        st.forEach(([a, b, s]) => C.stick(g, a, b, s));
        st.forEach(([a, b, s], j) => C.flames(a, b, s).forEach(([u, v], i) => C.fire(g, x, u, v, s, tt, i + j * 3)));
        x.restore();
        const Cc = c => {
          cam(c, { z, x: 975, y: 640 });
          c.scale(1.148, 1.148);
        };
        cel(
          x,
          {
            rim: [
              { col: '#ffb45a', dx: 6, dy: 5 },
              { col: '#5a86ff', dx: -5, dy: 5, a: 0.6 },
            ],
            tint: [c => grad(c, 0, H, 0, 260, ['rgba(255,30,20,.34)', 'rgba(20,10,60,.16)'])],
          },
          (g2, c) => {
            Cc(c);
            I.draw(g2, { t: tt, press: lerp(0.15, 1, p), brow: -0.6, open: 0.7, lv: 0, ly: 0.8, worry: 0 });
          },
        );
        cel(x, {}, (g2, c) => {
          Cc(c);
          C.button(g2, 838, 850, 1.05, p > 0.9 ? 1 : 0, 1);
        });
        return;
      }
      const a = f - 0.05,
        q = shake(t, lerp(14, 6, clamp(a))),
        up = ease.out(a / 0.7);
      x.fillStyle = grad(x, 0, 0, 0, H, ['#070a22', '#1b2a6a', '#7a4a8a', '#ff9a5a']);
      x.fillRect(0, 0, W, H);
      fx.stars(x, t, { n: 150, seed: 7 });
      x.globalAlpha = 1;
      fx.speed(x, t, {
        n: 120,
        dir: -1,
        rot: -Math.PI / 2,
        y0: -500,
        y1: H + 500,
        cols: ['rgba(255,255,255,.6)', 'rgba(255,220,160,.65)'],
        len: 760,
        w: 8,
        sp: 5200,
      });
      const cx = 620,
        cy = lerp(1050, 440, up),
        Cc = c => {
          c.translate(cx + q[0], cy + q[1]);
          c.rotate(-0.1 + Math.sin(tt * 9) * 0.025);
          c.scale(0.78, 0.78);
          c.translate(-500, -480);
        };
      // flame first, then the chair
      x.save();
      Cc(x);
      const L = 620 + 90 * Math.sin(tt * 31);
      PT.glow(x, 480, 1150, 760, 'rgba(255,150,60,.9)');
      for (const [w0, l0, col] of [
        [150, L, '#ff6a2a'],
        [104, L * 0.82, '#ffb03a'],
        [58, L * 0.6, '#fff2b0'],
      ]) {
        g.fill(
          col,
          `${480 - w0 * 0.5},1010! ${480 - w0},1090 ${480 - w0 * 0.7},${1010 + l0 * 0.5} ${480 + Math.sin(tt * 27) * 30},${1010 + l0}! ${480 + w0 * 0.7},${1010 + l0 * 0.5} ${480 + w0},1090 ${480 + w0 * 0.5},1010!`,
        );
      }
      x.restore();
      for (let i = 0; i < 9; i++) {
        const u = (a * 1.6 + i / 9) % 1;
        const gg = new Ink(x),
          r = 60 + 150 * u;
        gg.oval(`rgba(236,224,220,${0.75 * (1 - u)})`, cx - 20 + (hash(i * 3) - 0.5) * 260 * (1 + u), cy + 560 + u * 420, r, r * 0.8);
      }
      cel(
        x,
        {
          rim: [
            { col: '#ffb45a', dx: 0, dy: -8 },
            { col: '#9fc4ff', dx: 5, dy: 6, a: 0.7 },
          ],
          tint: [c => grad(c, 0, H, 0, 300, ['rgba(255,120,40,.30)', 'rgba(30,40,120,.08)'])],
        },
        (g2, c) => {
          Cc(c);
          g2.shape('#b83a30', '410,905! 550,905! 572,1020! 388,1020!', 6);
          g2.fill('#7a1f1c', '510,905! 550,905! 572,1020! 520,1020!');
          S2.launch(g2, { t: tt, mood: 'shock', lv: 3, open: 1.3, iris: 0.5, brow: 1.6, browIn: 1 });
        },
      );
      flash(x, a < 0.1 ? 0.85 * (1 - a / 0.1) : 0, '255,220,190');
      card.stamp(x, k.word('L32', 5) + 0.12, 'BETRAYAL #3', '“not consistently candid”', { px: 1440, y: 420, rot: -0.07, s: 1.16 });
    },
  );
  add(
    'five',
    { look: { bloom: 0.45, vig: 0.45 }, cues: k => [...[0, 0.1, 0.2, 0.3, 0.4].map(a => ({ s: 'page_flip', at: 0.04 + a, v: 0.7 }))] },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        n = Math.min(4, Math.floor((t - 0.04) / 0.12));
      if (t < 0.64) {
        x.fillStyle = '#c8281f';
        x.fillRect(0, 0, W, H);
        fx.rays(x, W / 2, H / 2, t, { n: 18, cols: ['rgba(255,190,90,.35)', 'rgba(255,190,90,0)'], sp: 1.2 });
        const pg = (d, r, dx, dy, a) => {
          x.save();
          x.globalAlpha = a;
          x.translate(W / 2 + dx, 520 + dy);
          x.rotate(r);
          x.fillStyle = 'rgba(30,6,4,.45)';
          x.fillRect(-330, -390, 690, 810);
          const gg = new Ink(x);
          gg.shape('#fbf3e2', '-345,-400! 345,-400! 345,400! -345,400!', 8);
          x.fillStyle = '#1c130e';
          x.fillRect(-341, -396, 682, 150);
          text(x, 'NOVEMBER 2023', 0, -290, 78, { align: 'center', col: '#fff', sx: 0.86 });
          text(x, String(17 + d), 0, 270, 560, { align: 'center', col: '#c8281f', sx: 0.9 });
          text(x, 'DAY ' + (d + 1), 0, 366, 74, { align: 'center', col: '#1c130e', track: 8 });
          for (const m of [-220, 220]) {
            gg.oval('#1c130e', m, -400, 20, 20);
            gg.shape('#a7a0a0', `${m - 9},-450! ${m + 9},-450! ${m + 9},-392! ${m - 9},-392!`, 4);
          }
          x.restore();
        };
        const m = Math.max(0, n),
          u = clamp(((t - 0.04) % 0.12) / 0.12);
        pg(Math.min(4, m + (m < 4 ? 1 : 0)), 0, 0, 0, 1);
        if (m < 4) pg(m, -0.5 * u, -500 * u, -900 * u * u, 1);
        return;
      }
      const a = t - 0.64,
        z = lerp(1.08, 1.0, ease.expo(a / 0.4));
      x.save();
      cam(x, { z });
      x.drawImage(still('council', 2050, 1160, sets.council), -65, -40);
      [
        [130, 760, 1.12, 0],
        [440, 720, 0.9, -1],
        [1530, 720, 0.9, 1],
        [1800, 760, 1.12, 0],
      ].forEach(([p, b, s, up], i) => C.hood(g, p, b, s, { up, t, seed: i }));
      x.restore();
      const Cc = c => {
        cam(c, { z });
        c.translate(960, 560 + 40 * Math.exp(-a * 9));
        c.scale(1.06, 1.06);
        c.translate(-560, -440);
      };
      cel(
        x,
        {
          rim: [
            { col: '#ffb45a', dx: 7, dy: 5 },
            { col: '#5a86ff', dx: -6, dy: 5, a: 0.7 },
          ],
          tint: ['rgba(40,20,60,.12)'],
        },
        (g2, c) => {
          Cc(c);
          S2.back(g2, { t: tt, mood: 'smile', lv: 0, open: 1, lx: 0.9, ly: 0.2, brow: 0.5, wind: 0.1 });
        },
      );
      for (const [px, py, sd] of [
        [1330, 330, 1],
        [1120, 90, 4],
        [860, 30, 7],
      ]) {
        const gg = new Ink(x);
        for (let j = 0; j < 3; j++) {
          const o = (tt * 0.7 + j / 3) % 1,
            X = px + Math.sin(tt * 3 + j * 2 + sd) * 20;
          x.globalAlpha = 0.55 * (1 - o);
          gg.line(
            22,
            `${X},${py - o * 160} ${X + 26},${py - 50 - o * 170} ${X - 20},${py - 110 - o * 180} ${X + 14},${py - 170 - o * 190}`,
            { a: 0.3, b: 0.5, col: '#d8d0e0' },
          );
          x.globalAlpha = 1;
        }
      }
      x.save();
      cam(x, { z });
      const st = [
        [230, 1010, 1.3],
        [1690, 1010, 1.3],
      ];
      x.drawImage(still('table', 2050, 420, sets.table), -65, 850);
      st.forEach(([p, b, s]) => C.stick(g, p, b, s));
      st.forEach(([p, b, s], j) => C.flames(p, b, s).forEach(([u, v], i) => C.fire(g, x, u, v, s, tt, i + j * 3)));
      x.restore();
      fx.confetti(x, t, { n: 40, seed: 6, s: 0.9 });
      flash(x, a < 0.08 ? 0.7 : 0);
      slam(x, a - 0.16, 'SAM 1 : 0 BOARD', 1480, 176, 112, { rot: 0.03 });
    },
  );
  add(
    'letter',
    {
      look: k => (k.word('L34', 7) < -0.1 ? { bloom: 0.4, vig: 0.5 } : { bloom: 0.55, vig: 0.5 }),
      cues: k => [
        { s: 'pen_sign', at: 0.98, v: 0.9 },
        { s: 'paper', at: 0.84, v: 0.6 },
        { s: 'whoosh_big', at: k.w('L34', 7) - 0.14, v: 0.8 },
        { s: 'gear_loop', at: k.w('L34', 7), v: 0.5, dur: 2.7 },
        { s: 'spark_loop', at: k.w('L34', 8), v: 0.5, dur: 2.2 },
        { s: 'eye_glow', at: k.w('L34', 13), v: 0.9 },
        { s: 'stamp', at: k.w('L34', 14) - 0.04, v: 1 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        w = n => k.word('L34', n),
        sec = w(7) + 0.12,
        desk = still('desk', W, H, (c, q) => {
          c.fillStyle = grad(c, 0, 0, W, 0, ['#2c1210', '#4a2018', '#24100f']);
          c.fillRect(0, 0, W, H);
          sets.curtain(c, -40, -20, 420, H, { n: 7, sw: -30 });
          sets.curtain(c, W - 380, -20, 420, H, { n: 7, sw: 30 });
          PT.glow(c, 200, 640, 900, 'rgba(255,190,90,.75)');
        });
      const elon = (o, st) =>
          cel(x, { rim: o.rim, tint: o.tint }, (g2, c) => {
            o.cam(c);
            c.translate(70, 120);
            c.scale(1.02, 1.02);
            c.save();
            c.translate(o.ex || 0, 0);
            E.draw(g2, { t: tt, wind: 0.15, arms: 0, ...st });
            c.restore();
          }),
        front = o => {
          cel(x, { tint: o.tint }, (g2, c) => {
            o.cam(c);
            c.scale(1.148, 1.148);
            DK.table(g2);
            DK.lamp(g2);
            DK.pot(g2);
            DK.paper(g2, o.sig);
            DK.envelope(g2);
            DK.hand(g2, { t: tt, w: o.sig > 0 && o.sig < 1 });
          });
          x.save();
          o.cam(x);
          PT.glow(x, 110, 740, 560, 'rgba(255,200,110,.6)');
          x.restore();
        };
      if (t < 0.86) {
        const z = lerp(1, 1.06, t / 0.86),
          o = {
            cam: c => cam(c, { z, x: W / 2 - 230 }),
            rim: [{ col: '#ffca7a', dx: 7, dy: 4 }],
            tint: [c => grad(c, 0, 0, W, 0, ['rgba(255,180,90,.10)', 'rgba(30,8,10,.32)'])],
            sig: 0,
          };
        x.save();
        cam(x, { z });
        x.drawImage(desk, 0, 0);
        x.restore();
        elon(o, { brow: 0.3, browIn: -0.3, pitch: -0.2, open: 0.7 });
        front(o);
        return;
      }
      if (sec < 0) {
        const a = t - 0.86,
          z = lerp(1.0, 1.06, a / 1.6),
          sig = clamp((a - 0.12) / 0.8);
        x.save();
        cam(x, { z });
        x.fillStyle = grad(x, 0, 0, W, H, ['#8a4a24', '#5a2816', '#34140c']);
        x.fillRect(-60, -40, W + 120, H + 80);
        for (let i = 0; i < 16; i++)
          g.line(5, `-60,${i * 76} 600,${i * 76 + 14} 1300,${i * 76 - 10} 2000,${i * 76 + 8}`, { a: 0, b: 0, col: 'rgba(30,10,6,.4)' });
        PT.glow(x, 160, 120, 1000, 'rgba(255,200,110,.6)');
        DK.letter(g, 880, 556, 1.0, -0.045, sig);
        x.restore();
        const nib = [lerp(560, 1170, sig), 800 - 30 * Math.sin(a * 26) - sig * 30];
        cel(x, { rim: [{ col: '#ffca7a', dx: 6, dy: 5 }], tint: ['rgba(60,14,4,.10)'] }, (g2, c) => {
          cam(c, { z });
          c.translate(nib[0], nib[1]);
          c.rotate(0.62);
          c.scale(-2.1, 2.1);
          c.translate(-463, -815);
          DK.hand(g2, {});
        });
        return;
      }
      // the curtain falls: the works behind it
      const a = sec,
        op = ease.io(a / 0.5),
        z = lerp(1.0, 1.07, a / 2.9),
        on = w(13) > 0;
      x.save();
      cam(x, { z });
      x.drawImage(still('works', 2050, 1160, sets.works), -65, -40);
      x.translate(-210, -10);
      x.scale(1.36, 1.36);
      mecha(g, { t: tt, eye: on ? 1 : 0.15 });
      x.restore();
      x.save();
      cam(x, { z });
      sets.walk(x, 1010, 560, 330);
      sets.walk(x, 1500, 520, 480);
      sets.walk(x, 960, 760, 1000, { h: 54 });
      sets.worker(g, 1230, 560, 0.9, { arm: 1 });
      sets.worker(g, 1610, 520, 0.84, { face: -1 });
      sets.worker(g, 1120, 760, 1.05, { arm: 1 });
      sets.worker(g, 1740, 760, 1.05, { arm: 1, face: -1 });
      spark(x, 1290, 494, t, { r: 120, n: 22 });
      spark(x, 1186, 684, t + 5, { r: 150, n: 26, seed: 4 });
      x.fillStyle = '#1c0a10';
      x.fillRect(900, 880, 1100, 240);
      x.fillStyle = '#5a4650';
      x.fillRect(900, 872, 1100, 16);
      for (let i = 0; i < 6; i++) J.gpu(g, 960 + ((i * 260 + tt * 220) % 1300), 800, 210, 74, 0, tt, i, 1);
      x.restore();
      const o = {
        cam: c => {
          cam(c, { z: 1 + (z - 1) * 1.6, x: 700 });
        },
        ex: -90,
        rim: [
          { col: '#ff5a3a', dx: -8, dy: 5 },
          { col: '#ffca7a', dx: 6, dy: 4, a: 0.7 },
        ],
        tint: [c => grad(c, 0, 0, W, 0, ['rgba(60,6,14,.22)', 'rgba(255,40,20,.20)'])],
        sig: 1,
      };
      elon(o, { brow: -0.1, browIn: 0.7, open: 0.8, lx: on ? 0.9 : -0.6, lv: 0, grin: on ? { h: 0.16, up: 0.1 } : 0, tilt: -0.02 });
      front(o);
      if (op < 1) {
        x.save();
        x.translate(op * 1300, 0);
        sets.curtain(x, 700, -20, 1300, H + 40, { n: 14, sw: 60 * Math.sin(t * 9) });
        x.restore();
      }
      slam(x, w(12), 'xAI', 1730, 210, 200, { col: '#ff4a34', rot: -0.04 });
      card.stamp(x, w(14) + 0.04, 'BETRAYAL #4', 'of his own letter, 2023', { px: 1430, y: 620, rot: -0.06, s: 1.1 });
    },
  );
};
Object.assign(module.exports, { spark, beamUp, heli, crowd });
