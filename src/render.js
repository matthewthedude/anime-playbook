// The projector.
//   node src/render.js info [timeline.json]                          lists the shots and writes their times
//   node src/render.js png  <out.png> <columns> <shot@seconds ...>   single frames, e.g. png frame.png 1 dario@1.4
//   node src/render.js mp4  <out.mp4> <first frame> <last frame> [crf]
const fs = require('fs'),
  path = require('path'),
  { spawn } = require('child_process');
const { createCanvas } = require('./ink');
const { W, H, FPS } = require('./stage');
const F = require('./film');
const [, , mode, out, ...a] = process.argv;
if (out) fs.mkdirSync(path.dirname(path.resolve(out)), { recursive: true });
const c = createCanvas(W, H);
if (mode === 'info') {
  for (const s of F.SHOTS)
    console.log(
      s.id.padEnd(12),
      s.f0,
      s.t0.toFixed(2),
      s.dur.toFixed(2),
      s.lines.map(l => l.id + '@' + (s.t0 + l.at).toFixed(2)).join(' '),
    );
  console.log('total', (F.TOTAL / FPS).toFixed(2));
  if (out)
    fs.writeFileSync(
      out,
      JSON.stringify({
        total: F.TOTAL / FPS,
        shots: F.SHOTS.map(s => ({
          id: s.id,
          t0: s.t0,
          dur: s.dur,
          lines: s.lines.map(l => ({ id: l.id, at: s.t0 + l.at, dur: F.V[l.id].dur, words: F.V[l.id].words })),
          cues: s.cues.map(q => ({ ...q, at: s.t0 + q.at })),
        })),
      }),
    );
} else if (mode === 'png') {
  const n = +a[0] || 4;
  const fr = a.slice(1).map(q => {
      const [id, u] = q.split('@');
      const s = F.SHOTS.find(z => z.id === id);
      return s ? s.f0 + Math.round((u.endsWith('%') ? (parseFloat(u) / 100) * s.dur : +u) * FPS) : +q;
    }),
    sc = 1 / n < 1 ? (n > 1 ? 0.5 : 1) : 1,
    rows = Math.ceil(fr.length / n),
    w = Math.round(W * sc),
    h = Math.round(H * sc),
    s = createCanvas(w * Math.min(n, fr.length), h * rows),
    x = s.getContext('2d');
  x.imageSmoothingQuality = 'high';
  const t0 = Date.now();
  fr.forEach((f, i) => {
    F.frame(c, f);
    x.drawImage(c, (i % n) * w, Math.floor(i / n) * h, w, h);
  });
  console.log(((Date.now() - t0) / fr.length).toFixed(0), 'ms per frame');
  fs.writeFileSync(out, s.toBuffer('image/png'));
} else {
  const from = +a[0],
    to = Math.min(+a[1], F.TOTAL),
    p = spawn(
      'ffmpeg',
      [
        '-v',
        'error',
        '-y',
        '-f',
        'rawvideo',
        '-pix_fmt',
        'rgba',
        '-s',
        `${W}x${H}`,
        '-r',
        FPS,
        '-i',
        '-',
        '-c:v',
        'libx264',
        '-preset',
        'medium',
        '-crf',
        a[2] || '15',
        '-tune',
        'animation',
        '-pix_fmt',
        'yuv420p',
        '-colorspace',
        'bt709',
        '-color_primaries',
        'bt709',
        '-color_trc',
        'bt709',
        '-vf',
        'scale=out_color_matrix=bt709:out_range=tv',
        '-threads',
        '2',
        out,
      ],
      { stdio: ['pipe', 'inherit', 'inherit'] },
    );
  (async () => {
    for (let f = from; f < to; f++) {
      F.frame(c, f);
      const b = Buffer.from(c.data());
      if (!p.stdin.write(b)) await new Promise(r => p.stdin.once('drain', r));
    }
    p.stdin.end();
    await new Promise(r => p.on('close', r));
  })();
}
