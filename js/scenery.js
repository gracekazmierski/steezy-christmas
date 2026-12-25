/* ------------------------------------------------------------------
   scenery.js : skies, mountains, the workshop inside and out, and
   the particle bits (snow, confetti, music notes, smoke).
------------------------------------------------------------------- */
'use strict';

const BULBS = [P.r3, P.y2, P.t2, P.p2, P.g4];

/* ---------------- outdoors ---------------- */
function paintSky(w, h, seed = 1, night = false) {
  const cv = mk(w, h), c = cv.x;
  const bands = night ? [P.n0, P.n1, P.n2, P.n3] : [P.n0, P.n1, P.n2, P.n3, P.i1], at = night ? [0, .34, .68, .93] : [0, .2, .46, .72, .92];
  R(c, bands[0], 0, 0, w, h);
  bands.forEach((b, i) => {
    if (!i) return; const y = Math.round(at[i] * h);
    R(c, b, 0, y, w, h - y);
    dither(c, b, 0, y - 2, w, 2, 2); dither(c, b, 0, y - 6, w, 4, 4); dither(c, bands[i - 1], 0, y, w, 2, 4);
  });
  for (let i = 0; i < w * h / 520; i++) {
    const x = hash(i, seed) * w, y = hash(i, seed + 50) * h * .72, k = hash(i, seed + 99);
    sparkle(c, x | 0, y | 0, k > .7 ? P.y3 : k > .35 ? P.i3 : P.i1, k > .94 ? 1 : 0);
  }
  return cv;
}
function paintMoon(c, x, y, r = 15) {
  E(c, P.y3, x, y, r); E(c, P.w, x - 2, y - 2, r - 3);
  for (const [a, b, q] of [[-5, -3, 3], [4, 4, 2], [5, -6, 1], [-3, 7, 2]]) E(c, P.y3, x + a, y + b, q);
  E(c, P.b4, x + 8, y + 7, 1);
}
function paintPeak(c, x, base, w, h, col, seed, line = .5) {
  let jl = 0, jr = 0, m = 0;
  for (let j = 0; j <= h; j++) {
    const t = j / h; jl = clamp(jl + (hash(j, seed) * 3 | 0) - 1, -3, 3); jr = clamp(jr + (hash(j, seed + 7) * 3 | 0) - 1, -3, 3); m = clamp(m + (hash(j >> 1, seed + 3) * 3 | 0) - .9, -w * .1, w * .12);
    const a = Math.round(x - t * w / 2 + jl * Math.min(1, t * 6)), b = Math.round(x + t * w / 2 + jr * Math.min(1, t * 6)), mid = Math.round(clamp(x + m, a, b)), y = Math.round(base - h + j);
    R(c, col[1], a, y, b - a + 1); R(c, col[0], a, y, mid - a + 1);
    for (let i = a; i <= b; i++) {                         // ragged snow line with drips down the gullies
      const zig = Math.abs(((i + seed * 5) % 14 + 14) % 14 - 7) / 7, fine = hash(i >> 1, seed) * .1;
      if (t < line * (.55 + zig * .75) + fine) R(c, i <= mid ? P.w : P.i2, i, y);
      else if (hash(i >> 2, (j - (i >> 2)) >> 2) > .86) R(c, i <= mid ? P.i2 : P.i1, i, y);
    }
  }
}
function paintRange(c, w, base, big, seed) {
  for (let i = -1, n = Math.ceil(w / 74) + 1; i <= n; i++) paintPeak(c, i * 74 + hash(i, seed) * 30, base, 110 + hash(i, seed + 1) * 40, big * (.45 + hash(i, seed + 2) * .25), [P.n3, P.n2], seed + i * 3, .35);
  const k = Math.min(1.2, Math.max(.8, w / 300));
  paintPeak(c, w * .16, base, 170 * k, big * .8, [P.i1, P.n3], seed + 11);
  paintPeak(c, w * .87, base, 190 * k, big * .86, [P.i1, P.n3], seed + 17);
  paintPeak(c, w * .54, base, 210 * k, big, [P.i1, P.n3], seed + 23, .6);
}

/* ---------------- the workshop, from outside ----------------
   Origin: middle of the doorstep. */
const CABIN = { chimney: [37, -104], windows: [[-37, -24], [37, -24]], door: [0, 0] };
function cabin(open) {
  return sprite('cabin' + open, 176, 128, 88, 118, c => {
    c.translate(88, 118);
    // chimney
    R(c, P.r1, 30, -101, 15, 50); for (let j = 0; j < 12; j++) { R(c, P.r0, 30, -101 + j * 4, 15, 1); for (let i = 0; i < 3; i++) R(c, P.r0, 32 + i * 5 + (j % 2) * 2, -101 + j * 4, 1, 4); } R(c, P.r2, 30, -100, 1, 40);
    R(c, P.e1, 28, -104, 19, 4); R(c, P.w, 28, -107, 19, 4); R(c, P.i2, 30, -103, 4, 1); R(c, P.w, 27, -105, 3, 4);
    // gable end: upright planks
    G(c, P.b2, [[0, -92], [64, -42], [-64, -42]]);
    for (let x = -60; x < 62; x += 6) { const y = -92 + Math.abs(x) * .79; R(c, P.b1, x, y, 1, -42 - y); if (x % 12) R(c, P.b3, x + 2, y + 5, 1, Math.max(0, -48 - y)); }
    // log walls
    for (let j = 0; j < 7; j++) {
      const y = -43 + j * 6;
      R(c, P.b3, -57, y, 115, 6); R(c, P.b4, -57, y + 1, 115, 1); R(c, P.b2, -57, y + 4, 115, 1); R(c, P.b1, -57, y + 5, 115, 1);
      for (let i = 0; i < 6; i++) { const q = -52 + (hash(i, j) * 105 | 0); R(c, P.b2, q, y + 2, 5, 1); }
      for (const s of [-1, 1]) { E(c, P.b1, s * 58, y + 2, 3, 3); E(c, P.b4, s * 58, y + 2, 2, 2); R(c, P.b2, s * 58, y + 2); }
    }
    R(c, P.e0, -60, -2, 121, 3); for (let i = -58; i < 60; i += 9) R(c, P.e1, i, -2, 7, 2);
    // attic window
    E(c, P.b1, 0, -68, 9); E(c, P.y1, 0, -68, 7); E(c, P.y2, 0, -68, 6); E(c, P.y3, -2, -70, 2); R(c, P.b1, 0, -75, 1, 15); R(c, P.b1, -7, -68, 15, 1);
    // snow-laden roof
    for (const s of [-1, 1]) for (let i = 0; i <= 76; i++) {
      const x = s * i, y = -101 + i * .8, thick = 11 + Math.round(Math.sin(i * .5) * 1.2 + hash(i >> 2, 5) * 2);
      R(c, P.b1, x, y + 3, 1, thick); R(c, P.w, x, y, 1, thick - 1); R(c, P.i3, x, y + thick - 4, 1, 2); R(c, P.i2, x, y + thick - 2, 1, 1);
      if (hash(i, 77) > .8 && i > 8) { const n = 3 + hash(i, 3) * 5 | 0; R(c, P.i3, x, y + thick, 1, n); R(c, P.w, x, y + thick, 1, n - 2); }
    }
    E(c, P.w, 0, -101, 5, 4); E(c, P.w, -75, -36, 4, 4); E(c, P.w, 75, -36, 4, 4);
    // windows
    for (const [x, y] of CABIN.windows) {
      R(c, P.b0, x - 13, y - 12, 27, 25); R(c, P.b4, x - 12, y - 11, 25, 23); R(c, P.y2, x - 10, y - 9, 21, 19); R(c, P.y1, x - 10, y + 6, 21, 4); R(c, P.y3, x - 9, y - 8, 6, 5); R(c, P.y3, x + 2, y - 8, 4, 3);
      R(c, P.w, x - 14, y + 11, 29, 3); R(c, P.i2, x - 14, y + 14, 29, 1); R(c, P.w, x - 14, y - 14, 29, 3);
      R(c, P.g1, x - 13, y - 11, 4, 22); R(c, P.g1, x + 10, y - 11, 4, 22); for (let j = 0; j < 22; j += 5) { R(c, P.r3, x - 12, y - 9 + j, 2, 2); R(c, P.r3, x + 11, y - 7 + j, 2, 2); }
    }
    // door, with candy-cane posts
    R(c, P.b0, -15, -36, 31, 36);
    if (open) { R(c, P.y2, -11, -32, 23, 32); R(c, P.y3, -7, -28, 15, 28); R(c, P.w, -3, -22, 7, 22); R(c, P.g1, -15, -33, 4, 33); }
    else {
      R(c, P.g2, -11, -32, 23, 32); R(c, P.g1, 0, -32, 1, 32); R(c, P.g1, 9, -32, 3, 32); for (const [x, y] of [[-9, -29], [3, -29], [-9, -13], [3, -13]]) { R(c, P.g1, x, y, 7, 11); R(c, P.g3, x, y, 7, 1); }
      E(c, P.g0, 0, -19, 6); E(c, P.g3, 0, -19, 5); E(c, P.g2, 0, -19, 2); for (const [a, b] of [[-4, -21], [4, -19], [-2, -16], [2, -23]]) R(c, P.r3, a, b, 2, 2); R(c, P.r2, -3, -15, 7, 3); R(c, P.y2, 7, -11, 2, 3);
    }
    for (const s of [-1, 1]) for (let j = 0; j < 36; j++) R(c, ((j + (s > 0 ? 0 : 4)) >> 2) % 2 ? P.w : P.r2, s * 14 - 1, -36 + j, 3, 1);
    R(c, P.e1, -19, -1, 39, 4); R(c, P.w, -19, -2, 39, 2); R(c, P.e0, -19, 3, 39, 1);
    // sign
    R(c, P.b0, -37, -52, 75, 14); R(c, P.b2, -36, -51, 73, 12); R(c, P.b3, -36, -51, 73, 1); R(c, P.w, -37, -54, 75, 3); for (let i = -34; i < 36; i += 7) if (hash(i) > .4) R(c, P.w, i, -51, 4, 1);
    text(c, "SANTA'S WORKSHOP", 1, -48, P.y2, { a: .5, font: TINY });
    c.setTransform(1, 0, 0, 1, 0, 0);
  });
}
function eaveBulbs(c, x, y, t) {
  for (const s of [-1, 1]) for (let i = 1; i < 12; i++) {
    const bx = x + s * i * 6.3, by = y - 86 + i * 5 + (i % 2);
    const on = (i + (s > 0 ? 3 : 0) + (t * 2.5 | 0)) % 3; R(c, P.k, bx - 1, by - 1, 4, 5); R(c, on ? BULBS[(i + 5) % 5] : P.n2, bx, by, 2, 3); if (on) R(c, P.w, bx, by);
  }
}
function lamp(c, x, y, t) {
  const b = sprite('lamp', 20, 52, 10, 48, q => {
    R(q, P.n0, 9, 14, 3, 34); R(q, P.n3, 9, 14, 1, 34); R(q, P.n0, 7, 45, 7, 3); R(q, P.w, 5, 47, 11, 2); R(q, P.n0, 5, 13, 11, 2); R(q, P.y2, 6, 5, 9, 8); R(q, P.y3, 8, 6, 4, 6); R(q, P.n0, 5, 3, 11, 2); R(q, P.w, 5, 1, 11, 3);
    for (let i = 0; i < 28; i += 6) R(q, P.r2, 9, 17 + i, 3, 2); R(q, P.r2, 6, 15, 4, 3); R(q, P.r2, 11, 15, 4, 3);
  });
  put(c, b, x, y); if ((t * 7 | 0) % 9 === 0) R(c, P.w, x - 1, y - 40, 3, 4);
}
function house(v = 0) {
  return sprite('house' + v, 40, 40, 20, 36, c => {
    const w = [22, 18, 26][v % 3], h = [13, 16, 12][v % 3], l = 20 - (w >> 1);
    R(c, P.b0, l + w - 7, 6, 4, 12); R(c, P.w, l + w - 8, 5, 6, 2);
    R(c, [P.b2, P.r1, P.b1][v % 3], l, 36 - h, w, h); R(c, P.y2, l + 3, 40 - h, 4, 4); R(c, P.y2, l + w - 7, 40 - h, 4, 4); R(c, P.b0, 18, 30, 5, 6); R(c, P.y1, 18, 30, 5, 1);
    G(c, P.w, [[20, 35 - h - 12], [l + w + 3, 37 - h], [l - 4, 37 - h]]); R(c, P.i2, l - 3, 37 - h, w + 7, 1);
  }, P.n1);
}
function mailbox() {
  return sprite('mail', 48, 40, 24, 36, c => {
    R(c, P.b2, 22, 18, 4, 18); R(c, P.r2, 14, 9, 21, 12); R(c, P.r1, 14, 18, 21, 3); R(c, P.k, 16, 12, 9, 6); R(c, P.w, 13, 6, 23, 3); R(c, P.y2, 35, 8, 2, 7); R(c, P.y2, 36, 8, 4, 3);
    R(c, P.w, 15, 12, 9, 4); R(c, P.y3, 13, 14, 8, 5); R(c, P.r2, 16, 16, 2, 2); R(c, P.w, 8, 33, 9, 3); R(c, P.y3, 28, 32, 8, 3); R(c, P.r2, 12, 34, 1, 1); R(c, P.w, 30, 31, 7, 2);
  });
}

/* ---------------- indoors ---------------- */
function toy(c, k, x, y) {                                // x,y = bottom left; about 11 pixels wide
  k %= 9;
  if (k === 0) { E(c, P.b3, x + 5, y - 4, 4, 4); E(c, P.b3, x + 5, y - 10, 3, 3); R(c, P.b3, x + 1, y - 14, 3, 3); R(c, P.b3, x + 7, y - 14, 3, 3); E(c, P.b4, x + 5, y - 3, 2, 2); R(c, P.k, x + 4, y - 11); R(c, P.k, x + 7, y - 11); R(c, P.k, x + 5, y - 9); }
  if (k === 1) { R(c, P.e1, x + 1, y - 8, 9, 7); R(c, P.e2, x + 2, y - 14, 7, 5); R(c, P.t2, x + 3, y - 13, 2, 2); R(c, P.t2, x + 6, y - 13, 2, 2); R(c, P.r2, x + 5, y - 17, 1, 3); R(c, P.y2, x + 4, y - 6, 3, 2); R(c, P.e0, x + 1, y - 1, 3, 1); R(c, P.e0, x + 7, y - 1, 3, 1); }
  if (k === 2) { R(c, P.r2, x, y - 7, 7, 5); R(c, P.t1, x + 7, y - 10, 5, 8); R(c, P.y2, x + 8, y - 9, 3, 3); R(c, P.k, x + 1, y - 11, 2, 4); R(c, P.y1, x, y - 2, 3, 2); R(c, P.y1, x + 4, y - 2, 3, 2); R(c, P.y1, x + 8, y - 2, 3, 2); }
  if (k === 3) { E(c, P.r2, x + 5, y - 5, 5, 5); R(c, P.w, x + 4, y - 10, 3, 10); R(c, P.y2, x, y - 6, 11, 2); }
  if (k === 4) { R(c, P.r2, x + 2, y - 11, 7, 6); R(c, P.y2, x + 5, y - 11, 1, 6); R(c, P.n1, x + 2, y - 5, 3, 5); R(c, P.n1, x + 6, y - 5, 3, 5); R(c, P.s1, x + 3, y - 16, 5, 5); R(c, P.k, x + 2, y - 21, 7, 5); R(c, P.k, x + 4, y - 15); R(c, P.k, x + 6, y - 15); R(c, P.w, x + 4, y - 13, 3, 2); }
  if (k === 5) { R(c, P.t1, x, y - 6, 6, 6); R(c, P.y2, x + 6, y - 6, 6, 6); R(c, P.p1, x + 3, y - 12, 6, 6); R(c, P.w, x + 2, y - 4, 2, 2); R(c, P.r2, x + 8, y - 4, 2, 2); R(c, P.w, x + 5, y - 10, 2, 2); }
  if (k === 6) { E(c, P.y2, x + 5, y - 3, 5, 3); E(c, P.y2, x + 7, y - 8, 3, 3); R(c, P.y1, x + 10, y - 8, 3, 2); R(c, P.k, x + 7, y - 9); }
  if (k === 7) { G(c, P.w, [[x + 5, y - 17], [x + 9, y - 10], [x + 9, y - 3], [x + 1, y - 3], [x + 1, y - 10]]); R(c, P.r2, x + 3, y - 16, 5, 3); R(c, P.t1, x + 4, y - 10, 3, 3); R(c, P.r2, x, y - 4, 3, 4); R(c, P.r2, x + 8, y - 4, 3, 4); R(c, P.y1, x + 4, y - 3, 3, 2); }
  if (k === 8) { E(c, P.w, x + 5, y - 7, 5, 5); E(c, P.i2, x + 5, y - 5, 4, 3); R(c, P.g2, x + 5, y - 10, 1, 4); R(c, P.g2, x + 4, y - 8, 3, 2); R(c, P.b2, x + 1, y - 3, 9, 3); }
}
function shelf(c, x, y, w, seed) {
  for (let i = 0; i * 14 + 14 < w; i++) toy(c, (hash(i, seed) * 3 | 0) * 3 + i + seed, x + 3 + i * 14, y);
  R(c, P.b0, x - 1, y - 1, w + 2, 5); R(c, P.b4, x, y, w, 1); R(c, P.b3, x, y + 1, w, 2); R(c, P.b0, x + 4, y + 4, 3, 4); R(c, P.b0, x + w - 7, y + 4, 3, 4);
}
function swag(x0, x1, y, dip, n) {
  return Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [Math.round(lerp(x0, x1, t)), Math.round(y + Math.sin(t * Math.PI) * dip)]; });
}
/* Paints the whole room for the current screen, and reports where the
   moving parts (fire, bulbs, window, workbench) should go. */
function paintRoom(W, H, fy, sy, tall) {
  const cv = mk(W, H), c = cv.x, cx = W >> 1, room = { cv, bulbs: [] };
  // plank wall
  R(c, P.b2, 0, 0, W, fy);
  for (let x = (cx % 14) - 14; x < W; x += 14) {
    R(c, P.b1, x, 0, 1, fy); R(c, P.b3, x + 1, 0, 1, fy);
    for (let y = 0; y < fy; y += 9) { const h = hash(x - cx, y); if (h > .6) R(c, P.b1, x + 4 + h * 5, y, 1, 5); if (h < .14) { R(c, P.b1, x + 6, y, 3, 2); R(c, P.b0, x + 7, y); } }
  }
  // tartan wainscot, because Santa has opinions
  R(c, P.g1, 0, fy - 20, W, 20); for (let x = 0; x < W; x += 10) { R(c, P.g0, x, fy - 20, 3, 20); R(c, P.r2, x + 6, fy - 20, 1, 20); }
  for (let y = fy - 16; y < fy; y += 7) { for (let x = 0; x < W; x += 10) R(c, P.g2, x + 3, y, 3, 2); R(c, P.y0, 0, y + 4, W, 1); }
  R(c, P.b0, 0, fy - 23, W, 1); R(c, P.b4, 0, fy - 22, W, 1); R(c, P.b3, 0, fy - 21, W, 2); R(c, P.b1, 0, fy - 19, W, 1); R(c, P.b0, 0, fy - 3, W, 3); R(c, P.b1, 0, fy - 3, W, 1);
  // floorboards get wider as they come closer
  R(c, P.b3, 0, fy, W, H - fy);
  for (let y = fy, g = 5, j = 0; y < H; y += g, g += 1.4, j++) {
    R(c, P.b2, 0, y, W, 1); R(c, P.b4, 0, y + 1, W, 1);
    for (let x = -hash(j) * 60; x < W; x += 50 + hash(j, x | 0) * 30) { R(c, P.b2, x, y, 1, g); R(c, P.b1, x + 2, y + 2); }
  }
  R(c, P.b2, 0, fy, W, 3); dither(c, P.b2, 0, fy + 3, W, 4, 2);

  const fx = tall ? 37 : Math.round(cx - Math.min(118, W * .33)), tx = tall ? W - 30 : Math.round(cx + Math.min(128, W * .36));
  // window on the night
  const wx = tall ? cx + 5 : cx - 44, wy = fy - (tall ? 68 : 58);
  room.win = [wx, wy];
  R(c, P.b0, wx - 18, wy - 15, 37, 33); R(c, P.b4, wx - 17, wy - 14, 35, 31); R(c, P.n1, wx - 14, wy - 11, 29, 25); R(c, P.n2, wx - 14, wy - 1, 29, 8);
  E(c, P.y3, wx + 8, wy - 6, 3); G(c, P.i2, [[wx - 8, wy], [wx + 1, wy + 9], [wx - 14, wy + 9]]); R(c, P.w, wx - 9, wy, 3, 3); R(c, P.i3, wx - 14, wy + 8, 29, 6);
  room.panes = () => { };
  R(c, P.w, wx - 19, wy + 16, 39, 3); R(c, P.r1, wx - 20, wy - 17, 41, 4); R(c, P.r2, wx - 20, wy - 17, 41, 2); R(c, P.r2, wx - 19, wy - 13, 5, 18); R(c, P.r2, wx + 15, wy - 13, 5, 18); R(c, P.r1, wx - 16, wy - 13, 1, 18); R(c, P.r1, wx + 17, wy - 13, 1, 18); R(c, P.y2, wx - 19, wy + 1, 5, 2); R(c, P.y2, wx + 15, wy + 1, 5, 2);
  // shelves of toys
  if (tall) { shelf(c, cx - 20, fy - 98, 62, 2); shelf(c, cx - 26, fy - 126, 68, 5); if (fy > 210) shelf(c, cx + 14, fy - 154, 74, 3); }
  else {
    shelf(c, cx + 22, fy - 34, 62, 2); shelf(c, cx + 22, fy - 60, 62, 5);
    if (W > 330) shelf(c, 3, fy - 38, 30, 7);
    if (W > 430) { shelf(c, W - 62, fy - 42, 58, 4); shelf(c, 3, fy - 66, 44, 1); }
  }
  // fireplace
  R(c, P.b0, fx - 24, 0, 49, fy - 44);
  const stones = (x, y, w, h) => { R(c, P.e0, x, y, w, h); for (let j = 0; j * 6 < h; j++) for (let i = -1; i * 11 < w; i++) { const a = Math.max(x + 1, x + i * 11 + (j % 2) * 5), b = Math.min(x + w - 1, x + i * 11 + (j % 2) * 5 + 10), k = hash(i + x, j); if (b > a) { R(c, k > .75 ? P.e2 : k > .15 ? P.e1 : P.b4, a, y + j * 6 + 1, b - a, Math.min(5, h - j * 6 - 1)); R(c, P.e2, a, y + j * 6 + 1, b - a, 1); } } };
  stones(fx - 23, 0, 47, fy - 42); R(c, P.b0, fx - 32, fy - 43, 65, 44); stones(fx - 31, fy - 42, 63, 42);
  R(c, P.b0, fx - 18, fy - 32, 37, 32); R(c, P.b0, fx - 14, fy - 35, 29, 3); R(c, P.r0, fx - 14, fy - 28, 29, 26); R(c, P.b0, fx - 14, fy - 28, 29, 8);
  R(c, P.b0, fx - 36, fy - 50, 73, 8); R(c, P.b3, fx - 35, fy - 49, 71, 5); R(c, P.b4, fx - 35, fy - 49, 71, 1); R(c, P.b2, fx - 35, fy - 45, 71, 1);
  toy(c, 8, fx - 30, fy - 50); toy(c, 4, fx + 18, fy - 50); for (const q of [-10, 6]) { R(c, P.w, fx + q, fy - 58, 3, 8); R(c, P.y2, fx + q + 1, fy - 61, 1, 3); }
  [[-29, P.r2], [-9, P.g2], [9, P.p1], [24, P.t1]].forEach(([q, col]) => { R(c, P.b0, fx + q - 1, fy - 44, 8, 13); R(c, P.b0, fx + q + 3, fy - 33, 7, 6); R(c, col, fx + q, fy - 43, 6, 13); R(c, col, fx + q + 3, fy - 33, 6, 4); R(c, P.w, fx + q - 1, fy - 44, 8, 4); });
  R(c, P.e0, fx - 34, fy - 1, 69, 5); R(c, P.e1, fx - 34, fy - 1, 69, 2);
  room.fire = [fx, fy - 3];
  // firelight on the boards
  for (let j = 0; j < 26; j++) { const w = 40 + j * 1.4; dither(c, P.y1, fx - w / 2, fy + 4 + j, w, 1, j < 9 ? 2 : j < 18 ? 4 : 6); }
  // the rug
  const rx = Math.min(74, W * .4 | 0); E(c, P.b1, cx, sy + 1, rx + 1, 14); E(c, P.r1, cx, sy - 1, rx, 13); E(c, P.w, cx, sy - 1, rx - 4, 11); E(c, P.r2, cx, sy - 1, rx - 6, 10); E(c, P.g2, cx, sy - 1, rx - 18, 7); E(c, P.r2, cx, sy - 1, rx - 21, 6);
  for (let i = -rx; i <= rx; i += 3) R(c, P.y3, cx + i, sy - 1 + Math.round(13 * Math.sqrt(Math.max(0, 1 - i * i / rx / rx))) + 1, 1, 2);
  // tree and presents
  room.tree = [tx, fy + 9]; put(c, pine(3, 2, 1), tx, fy + 9);
  [[-26, 12, 1], [-13, 15, 0], [17, 14, 2], [27, 11, 4], [4, 17, 3]].forEach(([a, b, v]) => put(c, gift(v), Math.min(W - 9, tx + a), fy + b));
  if (!tall && W > 380) [[-34, 12, 5], [-20, 14, 4], [-28, 2, 2]].forEach(([a, b, v]) => put(c, gift(v), W - 14 + a + 20, fy + b));
  // Santa's gear corner
  const kx = tall ? 9 : 12; if (!tall && W > 300) { for (const [i, col] of [[0, P.t1], [6, P.p1], [13, P.y2]]) { R(c, P.k, kx + i - 1, fy - 34, 6, 42); R(c, col, kx + i, fy - 33, 4, 40); R(c, P.w, kx + i, fy - 20, 4, 3); R(c, P.k, kx + i + 1, fy - 8, 2, 4); } }
  room.bench = tall ? [cx + 4, fy + 5] : [cx + 56, fy + 5];
  // ceiling beam and bulbs
  R(c, P.b0, 0, 0, W, 9); R(c, P.b1, 0, 0, W, 7); R(c, P.b2, 0, 5, W, 1);
  const n = Math.max(3, Math.round(W / 62)), drop = tall ? 14 : 9;
  for (let i = 0; i < n; i++) { const pts = swag(i * W / n, (i + 1) * W / n, 9, drop, 26); pts.forEach(([x, y], k) => { R(c, k % 2 ? P.g2 : P.g1, x, y - 2, 3, 4); R(c, P.g3, x, y - 2); }); swag(i * W / n, (i + 1) * W / n, 13, drop, 6).slice(0, 6).forEach(p => room.bulbs.push(p)); }
  if (tall) { const y0 = fy - 23; swag(68, W - 2, y0 - 6, 5, 9).forEach(p => room.bulbs.push(p)); }
  return room;
}
function bench() {
  return sprite('bench', 72, 48, 36, 42, c => {
    R(c, P.b2, 8, 24, 5, 18); R(c, P.b2, 59, 24, 5, 18); R(c, P.b1, 11, 24, 2, 18); R(c, P.b1, 62, 24, 2, 18); R(c, P.b1, 13, 34, 46, 3);
    R(c, P.b4, 4, 20, 64, 2); R(c, P.b3, 4, 22, 64, 3); R(c, P.b2, 4, 25, 64, 1);
    toy(c, 2, 9, 20); R(c, P.t1, 50, 14, 6, 6); R(c, P.t2, 50, 14, 6, 1); R(c, P.b4, 52, 7, 1, 7); R(c, P.p1, 58, 15, 5, 5); R(c, P.y2, 25, 17, 4, 3);
  });
}
/* Flames: columns of hot pixels that never repeat quite the same way */
function drawFire(c, x, y, t) {
  const f = t * 9 | 0;
  for (let i = -12; i <= 12; i++) {
    const h = Math.max(1, Math.round((13 - Math.abs(i)) * (.75 + hash((i + 40) >> 1, f) * .9) + Math.sin(i + t * 7) * 2));
    R(c, P.r2, x + i, y - 4 - h, 1, h); R(c, P.y1, x + i, y - 4 - h * .72, 1, h * .72); if (Math.abs(i) < 9) R(c, P.y2, x + i, y - 4 - h * .45, 1, h * .45); if (Math.abs(i) < 5) R(c, P.y3, x + i, y - 4 - h * .22, 1, h * .22);
  }
  for (let i = 0; i < 3; i++) { const k = (t * .8 + i / 3) % 1; R(c, k < .5 ? P.y2 : P.r3, x + Math.sin(i * 9 + t * 3) * 9, y - 12 - k * 16); }
  R(c, P.b0, x - 13, y - 4, 27, 5); L(c, P.b2, x - 11, y - 1, x + 10, y - 4, 3); L(c, P.b1, x - 10, y - 4, x + 11, y - 1, 3); R(c, P.b4, x + 10, y - 2, 2, 2); R(c, P.b4, x - 12, y - 2, 2, 2);
}

/* ---------------- things that float about ---------------- */
class Snowfall {
  constructor() { this.f = []; }
  fit(W, H, dens = 1) {
    const n = Math.min(150, W * H / 900 * dens | 0);
    while (this.f.length < n) this.f.push({ x: rnd(W), y: rnd(H), z: rnd(), p: rnd(TAU) });
    this.f.length = n; this.W = W; this.H = H;
  }
  update(dt, vx = 0, vy = 0) {
    for (const f of this.f) {
      f.p += dt * 2; f.x += (vx * (.4 + f.z) + Math.sin(f.p) * 7) * dt; f.y += (16 + f.z * 34 + vy * (.3 + f.z)) * dt;
      f.x = (f.x + this.W * 2) % this.W; if (f.y > this.H) f.y -= this.H + 4; if (f.y < -4) f.y += this.H + 4;
    }
  }
  draw(c, tone = P.w) {
    for (const f of this.f) {
      const s = f.z > .93 ? 3 : f.z > .6 ? 2 : 1, x = f.x | 0, y = f.y | 0; c.fillStyle = f.z < .3 ? P.i2 : tone;
      if (s === 3) { c.fillRect(x, y - 1, 1, 3); c.fillRect(x - 1, y, 3, 1); } else c.fillRect(x, y, s, s);
    }
  }
}
class Bits {                                              // confetti, powder, notes, stars, smoke
  constructor() { this.a = []; }
  add(o) { if (this.a.length < 420) this.a.push({ t: 0, life: 1, vx: 0, vy: 0, g: 0, s: 1, col: P.w, ...o }); }
  powder(x, y, n, dx = 0, spread = 40) { for (let i = 0; i < n; i++) this.add({ x: x + rnd(-4, 4), y: y + rnd(-2, 2), vx: dx + rnd(-spread, spread), vy: rnd(-55, -5), g: 130, life: rnd(.25, .6), s: Math.random() > .6 ? 2 : 1, col: pick([P.w, P.w, P.i3, P.i2]) }); }
  confetti(x, y, n, pow = 130) { for (let i = 0; i < n; i++) { const a = rnd(-Math.PI, 0); this.add({ kind: 'conf', x, y, vx: Math.cos(a) * rnd(pow), vy: Math.sin(a) * rnd(pow * .4, pow * 1.2), g: 110, drag: 1.4, life: rnd(1.4, 3), s: 2, col: pick([P.r2, P.y2, P.g3, P.t2, P.p1, P.w, P.v2]), p: rnd(9) }); } }
  update(dt, scroll = 0) {
    for (const b of this.a) { b.t += dt; b.vy += b.g * dt; if (b.drag) { const k = Math.exp(-b.drag * dt); b.vx *= k; b.vy = Math.min(b.vy, 38); } b.x += b.vx * dt; b.y += (b.vy - scroll) * dt; }
    this.a = this.a.filter(b => b.t < b.life);
  }
  draw(c) {
    for (const b of this.a) {
      const x = Math.round(b.x), y = Math.round(b.y);
      if (b.kind === 'conf') { const f = (b.t * 9 + b.p | 0) % 3; R(c, b.col, x, y, f === 1 ? 1 : 3, f === 1 ? 3 : f ? 1 : 2); }
      else if (b.kind === 'text') text(c, b.txt, x, y, b.t * 12 % 2 < 1 ? b.col : P.w, { a: .5, ink: P.k, font: b.font || TINY });
      else if (b.kind === 'smoke') { const r = 2 + b.t * 1.5 | 0; E(c, b.t > b.life * .6 ? P.n3 : b.t > b.life * .3 ? P.i1 : P.i2, x, y, r, r); if (b.t < b.life * .5) E(c, P.i3, x - 1, y - 1, Math.max(0, r - 2)); }
      else if (b.kind === 'note') text(c, b.txt, x + Math.sin(b.t * 5) * 3, y, b.col, { a: .5, ink: P.k });
      else if (b.kind === 'star') sparkle(c, x, y, b.col, b.t < b.life * .3 || b.t > b.life * .7 ? 1 : 2);
      else R(c, b.col, x, y, b.s, b.s);
    }
  }
}
