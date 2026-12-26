const { Ink, lerp, clamp, smooth, hash, ease } = require('../ink');
const { W, H, still, cel, cam, grad, rgrad, text, shake } = require('../stage');
const { fx, T2 } = require('../fx');
const { sets } = require('../sets');
const card = require('../cards');
const D = require('../cast/dario');
const blink = (t, seed = 1) => {
  const k = Math.floor(t / 2.3),
    u = t - k * 2.3 - 0.5 - hash(k + seed) * 1.2;
  return u > 0 && u < 0.16 ? (u < 0.05 || u > 0.12 ? 0.4 : 0) : 1;
};
module.exports = add => {
  add(
    'dario',
    {
      look: { bloom: 0.55 },
      cues: [
        { s: 'fire_loop', at: 0, v: 0.5, dur: 3.8 },
        { s: 'glint', at: 0.44, v: 0.9 },
        { s: 'whoosh', at: 1.12, v: 0.5 },
        { s: 'slam', at: 1.22, v: 0.8 },
        { s: 'whoosh_short', at: 1.6, v: 0.4 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        z = lerp(1.02, 1.12, ease.io(t / k.d));
      const bg = still('hall', 2300, 1300, (c, q, w, h) => sets.hall(c, q, w, h, 1150, 470));
      x.save();
      cam(x, { z: lerp(1, 1.05, t / k.d) });
      x.drawImage(bg, -190, -120);
      x.globalCompositeOperation = 'screen';
      fx.rays(x, 960, 350, t, { n: 14, cols: ['rgba(255,190,90,.16)', 'rgba(255,190,90,0)'], sp: 0.06 });
      x.restore();
      fx.papers(x, t + 3, { n: 9, seed: 8, s: 0.8, wind: -120, fall: 60, col: '#c98d58', back: '#6d3a22', line: '#7a4526' });
      const raise = ease.out((tt - 0.05) / 0.35),
        push = smooth(0.42, 0.52, tt) * (1 - smooth(0.62, 0.8, tt)),
        m = k.lip('L01');
      cel(
        x,
        {
          rim: [
            { col: '#ffb654', dx: 7, dy: 5 },
            { col: '#ff8f35', dx: -6, dy: 4 },
          ],
          tint: [c => grad(c, 0, 420, 0, 1080, ['rgba(40,6,4,0)', 'rgba(24,4,4,.72)']), 'rgba(255,120,40,.07)'],
        },
        (g2, c) => {
          cam(c, { z, y: H / 2 + 14 });
          c.translate(66, 66);
          c.scale(1.17, 1.17);
          D.draw(g2, {
            t: tt,
            hand: 1,
            raise,
            hy: -push * 5,
            dy: -push * 4,
            tilt: lerp(0.03, -0.015, smooth(0.2, 1.2, tt)),
            yaw: 0.05 * Math.sin(tt * 1.1),
            ...m,
            smile: tt > 2.9 ? 1 : 0,
            brow: -0.3,
            browIn: 0.7,
            eyes: 'glare',
            glow: 0.7 + push * 2,
            wind: 0.7,
          });
        },
      );
      fx.glint(x, 985, 300, (t - 0.44) / 0.55, 420);
      fx.papers(x, t, { n: 5, seed: 21, s: 1.7, wind: -260, fall: 150, col: '#e0a468', back: '#7d4728' });
      x.save();
      x.beginPath();
      x.rect(0, 0, W, H);
      x.ellipse(985, 400, 330, 400, 0, 0, 7, true);
      x.clip('evenodd');
      fx.embers(x, t, { n: 70, s: 1.4 });
      x.restore();
      card.name(x, t - 1.15, 'DARIO', 'warned everyone. then shipped it.', { y: 800 });
    },
  );
  add(
    'twenty',
    {
      look: { bloom: 0.2, grain: 0.03, vig: 0 },
      cues: k => [
        { s: 'pop', at: 0, v: 0.8 },
        { s: 'sparkle', at: 0.1, v: 0.5 },
        { s: 'card_beep', at: k.w('L02', 2), v: 0.8 },
      ],
    },
    (x, g, k) => {
      const { t } = k,
        tt = T2(t),
        pop = ease.back(t / 0.22),
        m = k.lip('L02');
      x.drawImage(still('pastel', W, H, sets.pastel), 0, 0);
      x.save();
      x.translate(W / 2, H * 0.55);
      x.rotate(t * 0.25);
      x.translate(-W / 2, -H * 0.55);
      fx.rays(x, W / 2, H * 0.55, 0, { n: 12, cols: ['rgba(255,255,255,.35)', 'rgba(255,255,255,0)'] });
      x.restore();
      fx.bubbles(x, t, { n: 22 });
      fx.sparkles(x, t, { n: 20, size: 60 });
      const paid = k.word('L02', 2) > 0;
      if (paid) {
        const u = k.word('L02', 2);
        for (let i = 0; i < 9; i++) {
          const a = -2.95 + i * 0.345;
          const r = 330 + 470 * ease.out(u / 0.5);
          if (u < 0.6)
            fx.star(
              x,
              W / 2 + Math.cos(a) * r * 1.15,
              620 + Math.sin(a) * r * 0.8,
              90 * (1 - u / 0.6),
              ['#ffe14d', '#ff8fd2', '#7fe0ff'][i % 3],
              u * 5,
              0.3,
              5,
            );
        }
      }
      cel(x, { outline: ['#fff', 13], tint: ['rgba(255,190,150,.10)'] }, (g2, c) => {
        const b = Math.abs(Math.sin(tt * 7.5)) * 7;
        c.translate(W / 2, H + 60);
        c.scale(1.2 * lerp(0.86, 1, pop), 1.2 * lerp(0.86, 1, pop));
        c.translate(-726, -950 - b);
        D.draw(g2, {
          t: tt,
          front: 1,
          ...m,
          smile: 1,
          tilt: Math.sin(tt * 5) * 0.03,
          eyes: 'happy',
          brow: 0.5,
          pay: paid,
          push: ease.back((t - 0.4) / 0.3),
        });
      });
      fx.sparkles(x, t + 4, { n: 5, seed: 12, size: 80, area: [40, 60, 480, 800] });
      fx.sparkles(x, t + 2, { n: 5, seed: 31, size: 80, area: [1400, 60, 480, 800] });
    },
  );
};
