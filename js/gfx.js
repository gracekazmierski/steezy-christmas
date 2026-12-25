/* ------------------------------------------------------------------
   gfx.js : the pixel toolbox.
   One palette, a handful of non-anti-aliased drawing tools, and two
   hand-made bitmap fonts. Everything in the game is drawn with these.
------------------------------------------------------------------- */
'use strict';

/* The whole game uses only these colours. */
const P = {
  k: '#1a1626',                                             // ink outline
  n0: '#0d1236', n1: '#16205a', n2: '#20357e', n3: '#3257a6', // night blues
  i1: '#5b8bd0', i2: '#93bfea', i3: '#c8e2f6', w: '#f6fbff', // ice to snow
  g0: '#0f2f2e', g1: '#1a5240', g2: '#2b7a4b', g3: '#58a858', g4: '#9ad66b',
  r0: '#651429', r1: '#a41e35', r2: '#dd3340', r3: '#ff7468',
  y0: '#b8602a', y1: '#ee9b36', y2: '#ffd35a', y3: '#fff2b3',
  b0: '#2c181f', b1: '#4d2a26', b2: '#784530', b3: '#a7683d', b4: '#d29a5c',
  s1: '#f9cda8', s2: '#e39c7c', ck: '#f5897f',              // skin and cheeks
  t0: '#14707c', t1: '#28b0a8', t2: '#7fe3cf',              // ski-jacket teal
  p0: '#a03278', p1: '#f0609e', p2: '#ffa8c8',              // ski-jacket pink
  v0: '#3a2a68', v1: '#62489c', v2: '#9478cc',              // purples
  e0: '#55586e', e1: '#8b90a6', e2: '#bcc3d4'               // stone greys
};

const TAU = Math.PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
/* repeatable noise, so scenery stays put between frames */
function hash(x, y = 0) {
  let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}

function mk(w, h) {
  const c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h));
  const x = c.getContext('2d', { willReadFrequently: true });
  x.imageSmoothingEnabled = false;
  c.x = x;
  return c;
}

/* ---- drawing tools: all hard-edged, whole pixels only ---- */
function R(c, col, x, y, w = 1, h = 1) {
  c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function E(c, col, cx, cy, rx, ry = rx) {               // filled ellipse
  cx = Math.round(cx); cy = Math.round(cy); c.fillStyle = col;
  const iy = Math.round(ry);
  for (let y = -iy; y <= iy; y++) {
    const w = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / ((ry + .4) * (ry + .4)))));
    c.fillRect(cx - w, cy + y, w * 2 + 1, 1);
  }
}
function L(c, col, x0, y0, x1, y1, t = 1) {             // chunky line
  const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1), o = (t - 1) / 2;
  c.fillStyle = col;
  for (let i = 0; i <= n; i++) {
    const x = Math.round(x0 + (x1 - x0) * i / n - o), y = Math.round(y0 + (y1 - y0) * i / n - o);
    if (t > 3) { c.fillRect(x + 1, y, t - 2, t); c.fillRect(x, y + 1, t, t - 2); }
    else c.fillRect(x, y, t, t);
  }
}
function G(c, col, pts) {                               // filled polygon
  let a = 1e9, b = -1e9; c.fillStyle = col;
  for (const p of pts) { a = Math.min(a, p[1]); b = Math.max(b, p[1]); }
  for (let y = Math.round(a); y <= Math.round(b); y++) {
    const xs = [], yy = y + .01;
    for (let i = 0; i < pts.length; i++) {
      const p = pts[i], q = pts[(i + 1) % pts.length];
      if ((p[1] <= yy) !== (q[1] <= yy)) xs.push(p[0] + (yy - p[1]) / (q[1] - p[1]) * (q[0] - p[0]));
    }
    xs.sort((m, n) => m - n);
    for (let i = 0; i + 1 < xs.length; i += 2) {
      const l = Math.round(xs[i]); c.fillRect(l, y, Math.max(1, Math.round(xs[i + 1]) - l + 1), 1);
    }
  }
}
/* An arm or a leg: coloured line wrapped in a darker one so it reads. */
function limb(c, col, dark, pts, t) {
  for (const [q, w] of [[dark, t + 2], [col, t]])
    for (let i = 0; i + 1 < pts.length; i++) L(c, q, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], w);
}
/* Pixel map from text. With sym, only the left half (plus the middle
   column) is written and the right side is mirrored. */
function M(c, x, y, rows, key, sym) {
  rows.forEach((r, j) => {
    for (let i = 0; i < r.length; i++) {
      const col = key[r[i]]; if (!col) continue;
      R(c, col, x + i, y + j);
      if (sym) R(c, col, x + (r.length - 1) * 2 - i, y + j);
    }
  });
}
function outline(cv, col) {
  const { width: w, height: h } = cv, d = cv.x.getImageData(0, 0, w, h).data;
  const on = (x, y) => x >= 0 && y >= 0 && x < w && y < h && d[(y * w + x) * 4 + 3] > 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++)
    if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) R(cv.x, col, x, y);
}
/* Chequer dither between two flat colours, over rows y..y+h */
function dither(c, col, x, y, w, h, dens = 2) {
  c.fillStyle = col;
  for (let j = 0; j < h; j++) {
    const step = Math.max(2, dens), off = (j % 2) * (step >> 1);
    for (let i = off; i < w; i += step) c.fillRect(Math.round(x + i), Math.round(y + j), 1, 1);
  }
}

/* ---- sprites are drawn once per pose, then reused ---- */
const SPR = new Map();
function sprite(key, w, h, ax, ay, draw, ink = P.k) {
  let s = SPR.get(key);
  if (!s) {
    const cv = mk(w, h); draw(cv.x);
    if (ink) outline(cv, ink);
    s = { cv, ax, ay, w, h }; SPR.set(key, s);
  }
  return s;
}
/* rot is in quarter turns, so pixels stay square */
function put(c, s, x, y, flip = false, rot = 0) {
  x = Math.round(x); y = Math.round(y);
  if (!flip && !rot) { c.drawImage(s.cv, x - s.ax, y - s.ay); return; }
  c.save(); c.translate(x, y);
  if (rot) { c.translate(0, -s.pivot | 0); c.rotate(rot * Math.PI / 2); c.translate(0, s.pivot | 0); }
  if (flip) c.scale(-1, 1);
  c.drawImage(s.cv, -s.ax, -s.ay); c.restore();
}

/* ---- fonts ----
   Big font: each row of a letter is one two-digit octal number (6 pixels).
   Tiny font: each row is a single octal digit (3 pixels).
   Letters needing odd widths are drawn out longhand. */
const F_BIG = {
  A: '36636377636363', B: '76636376636376', C: '36636060606336', D: '74666363636674', E: '77606076606077',
  F: '77606076606060', G: '36636067636337', H: '63636377636363', I: '36141414141436', J: '17060606066634',
  K: '63667470746663', L: '60606060606077', N: '63737777676363', O: '36636363636336', P: '76636376606060',
  Q: '36636363676635', R: '76636376746663', S: '36636036036336', T: '77141414141414', U: '63636363636336',
  V: '63636363633614', X: '63633614366363', Y: '63636336141414', Z: '77030614306077',
  0: '36636363636336', 1: '14341414141436', 2: '36630306143077', 3: '36630316036336', 4: '06163666770606',
  5: '77607603036336', 6: '36606076636336', 7: '77030614141414', 8: '36636336636336', 9: '36636337030634',
  '!': '14141414140014', '?': '36630306140014', '.': '00000000001414', ',': '00000000141430', "'": '14143000000000',
  ':': '00141400141400', '-': '00000036000000', '+': '00141477141400', '/': '03030614306060', '(': '06143030301406',
  ')': '30140606061430', '"': '66666600000000',
  M: '##...##/###.###/#######/##.#.##/##...##/##...##/##...##',
  W: '##...##/##...##/##...##/##.#.##/#######/###.###/##...##',
  '<': '...#.../..##.../.######/#######/.######/..##.../...#...',
  '>': '...#.../...##../######./#######/######./...##../...#...',
  '*': '...#.../...#.../#######/.#####./..###../.##.##./.#...#.',
  '^': '.##.##./#######/#######/#######/.#####./..###../...#...',
  '~': '...##../...###./...#.##/...#..#/.###.../####.../.##....'
};
const F_TINY = {
  A: '25755', B: '65656', C: '34443', D: '65556', E: '74647', F: '74644', G: '34553', H: '55755', I: '72227', J: '11152',
  K: '55655', L: '44447', O: '75557', P: '65644', Q: '75571', R: '65655', S: '34216', T: '72222', U: '55557', V: '55552',
  X: '55255', Y: '55222', Z: '71247', 0: '75557', 1: '26227', 2: '61247', 3: '61216', 4: '55711', 5: '74616', 6: '34757',
  7: '71122', 8: '75757', 9: '75716', '!': '22202', '?': '61202', '.': '00002', ',': '00024', "'": '22000', ':': '02020',
  '-': '00700', '/': '11244', '+': '02720', '>': '42124', '<': '12421',
  M: '#...#/##.##/#.#.#/#...#/#...#', N: '#..#/##.#/#.##/#..#/#..#', W: '#...#/#...#/#.#.#/##.##/#...#',
  '^': '.#.#./#####/#####/.###./..#..', '*': '..#../#####/.###./.#.#./.....'
};
function readFont(src, rows, digits, space) {
  const out = { rows, space, g: {} };
  for (const ch in src) {
    let g = src[ch].includes('/') && src[ch].length > 10 ? src[ch].split('/') :
      Array.from({ length: rows }, (_, j) => parseInt(src[ch].substr(j * digits, digits), 8)
        .toString(2).padStart(digits * 3, '0').replace(/0/g, '.').replace(/1/g, '#'));
    // trim blank columns so letters sit together nicely
    let a = 9, b = 0;
    g.forEach(r => { const i = r.indexOf('#'); if (i >= 0) { a = Math.min(a, i); b = Math.max(b, r.lastIndexOf('#')); } });
    out.g[ch] = g.map(r => r.slice(a, b + 1).padEnd(b - a + 1, '.'));
  }
  return out;
}
const BIG = readFont(F_BIG, 7, 2, 4), TINY = readFont(F_TINY, 5, 1, 2);

function textW(str, s = 1, font = BIG) {
  let w = 0;
  for (const ch of str) w += (font.g[ch] ? font.g[ch][0].length : font.space) + 1;
  return Math.max(0, w - 1) * s;
}
function glyph(c, ch, x, y, s, font) {
  const g = font.g[ch]; if (!g) return font.space;
  g.forEach((r, j) => { for (let i = 0; i < r.length; i++) if (r[i] === '#') c.fillRect(x + i * s, y + j * s, s, s); });
  return g[0].length;
}
let TXT = new Map();
/* o: {s: scale, a: 0 left / .5 centre / 1 right, ink: outline, sh: drop shadow, font, snow} */
function text(c, str, x, y, col = P.w, o = {}) {
  const s = o.s || 1, font = o.font || BIG, key = [str, col, s, o.ink, o.sh, font.rows, o.snow].join('|');
  let t = TXT.get(key);
  if (!t) {
    if (TXT.size > 500) TXT = new Map();
    const pad = 4, w = textW(str, s, font);
    t = mk(w + pad * 2, font.rows * s + pad * 2 + 2);
    const lay = (q, dx, dy) => {
      t.x.fillStyle = q; let px = pad + dx;
      for (const ch of str) px += (glyph(t.x, ch, px, pad + dy, s, font) + 1) * s;
    };
    lay(col, 0, 0);
    if (o.snow) snowcap(t);
    if (o.ink) { outline(t, o.ink); if (s > 1) outline(t, o.ink); }
    if (o.sh) {                                          // shadow goes underneath
      t.x.globalCompositeOperation = 'destination-over';
      lay(o.sh, 0, s > 1 ? s + 1 : 1); lay(o.sh, 0, s > 1 ? 2 : 1);
      t.x.globalCompositeOperation = 'source-over';
    }
    TXT.set(key, t);
  }
  c.drawImage(t, Math.round(x - (t.width - 8) * (o.a || 0)) - 4, Math.round(y) - 4);
}
/* A little snow settles on top of big letters */
function snowcap(cv) {
  const { width: w, height: h } = cv, d = cv.x.getImageData(0, 0, w, h).data;
  const on = (x, y) => y >= 0 && y < h && d[(y * w + x) * 4 + 3] > 0;
  for (let x = 0; x < w; x++) for (let y = 1; y < h; y++)
    if (on(x, y) && !on(x, y - 1)) {
      const deep = 1 + (hash(x >> 1, y) * 2.4 | 0);
      R(cv.x, P.w, x, y, 1, deep); R(cv.x, P.i2, x, y + deep, 1, 1);
      if (hash(x >> 1, y + 9) > .45) R(cv.x, P.w, x, y - 1);
    }
}
/* Speech bubble made of pixels, tail points at (x, y) */
function bubble(c, lines, x, y, W, o = {}) {
  if (typeof lines === 'string') lines = [lines];
  const font = o.font || TINY, lh = font.rows + 2;
  const w = Math.max(...lines.map(l => textW(l, 1, font))) + 8, h = lines.length * lh + 5;
  x = Math.round(x); y = Math.round(y);
  const bx = Math.round(clamp(x - w / 2, 2, W - w - 2)), by = y - h - 5;
  R(c, P.k, bx + 1, by, w - 2, h); R(c, P.k, bx, by + 1, w, h - 2);
  R(c, P.w, bx + 2, by + 1, w - 4, h - 2); R(c, P.w, bx + 1, by + 2, w - 2, h - 4);
  const tx = clamp(x, bx + 5, bx + w - 6);
  R(c, P.k, tx - 3, by + h - 1, 7, 2); R(c, P.k, tx - 2, by + h + 1, 5, 1); R(c, P.k, tx - 1, by + h + 2, 3, 1); R(c, P.k, tx, by + h + 3, 1, 1);
  R(c, P.w, tx - 2, by + h - 1, 5, 1); R(c, P.w, tx - 1, by + h, 3, 1); R(c, P.w, tx, by + h + 1, 1, 1);
  lines.forEach((l, i) => text(c, l, bx + w / 2, by + 3 + i * lh, P.k, { a: .5, font }));
}
/* The classic chunky dialogue frame */
function frame(c, x, y, w, h, fill = P.n0) {
  x = Math.round(x); y = Math.round(y); w = Math.round(w); h = Math.round(h);
  R(c, P.k, x + 2, y, w - 4, h); R(c, P.k, x, y + 2, w, h - 4); R(c, P.k, x + 1, y + 1, w - 2, h - 2);
  R(c, P.w, x + 3, y + 1, w - 6, h - 2); R(c, P.w, x + 1, y + 3, w - 2, h - 6); R(c, P.w, x + 2, y + 2, w - 4, h - 4);
  R(c, P.r2, x + 4, y + 3, w - 8, h - 6); R(c, P.r2, x + 3, y + 4, w - 6, h - 8);
  R(c, fill, x + 5, y + 5, w - 10, h - 10);
  for (const [a, b] of [[x + 5, y + 5], [x + w - 7, y + 5], [x + 5, y + h - 7], [x + w - 7, y + h - 7]]) R(c, P.y2, a, b, 2, 2);
}
