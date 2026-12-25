/* ------------------------------------------------------------------
   sprites.js : the cast and the props.
   Every character is a little paper-doll: a hand-plotted head plus
   limbs that can be posed, so everybody can ski, wave, fall and dance.
   Sprites anchor at the middle of the feet.
------------------------------------------------------------------- */
'use strict';

const KEY = o => JSON.stringify(o);

/* ================= MAGGIE ================= */
const MAG_HEAD = [
  '........W',
  '.......WW',
  '......WWW',
  '.....RRRR',
  '...RRRRRR',
  '..RRRRRRR',
  '..yyyyyyy',
  '..ygggggg',
  '..yyggggy',
  '.WWWWWWWW',
  '.HHhHHHHH',
  'HHhhsshhh',
  'HHhssssss',
  'HHhssssss',
  'HHhssssss',
  'HHhssssss',
  'HHhssssss',
  'HHh.sssss',
  'HHH..ssss'
];
const MAG_KEY = { W: P.w, R: P.r2, y: P.y1, g: P.i1, H: P.b2, h: P.b1, s: P.s1 };

function maggieHead(c, cx, chin, o) {
  const x = cx - 8, y = chin - 18, lk = o.look || 0;
  if (o.back) {                                          // from behind: hat and lots of hair
    M(c, x, y, MAG_HEAD.slice(0, 6), MAG_KEY, true);
    R(c, P.y1, x + 2, y + 6, 13, 3); R(c, P.y0, x + 2, y + 8, 13, 1);
    R(c, P.w, x + 1, y + 9, 15, 2);
    R(c, P.b2, x, y + 11, 17, 13); R(c, P.b2, x + 1, y + 24, 15, 2); R(c, P.b2, x + 3, y + 26, 3, 1); R(c, P.b2, x + 8, y + 26, 5, 1);
    for (const [a, h] of [[3, 11], [7, 13], [12, 12]]) R(c, P.b1, x + a, y + 12, 1, h);
    for (const [a, h] of [[5, 6], [10, 8], [14, 5]]) R(c, P.b3, x + a, y + 12, 1, h);
    return;
  }
  M(c, x, y, MAG_HEAD, MAG_KEY, true);
  R(c, P.r1, x + 12, y + 4, 2, 2); R(c, P.r3, x + 5, y + 4, 2, 1);        // hat shading
  R(c, P.i3, x + 9, y + 2, 2, 1);
  R(c, P.t2, x + 4, y + 7, 3, 1); R(c, P.w, x + 11, y + 7, 2, 1);        // goggle glints
  for (let i = 2; i < 16; i += 3) R(c, P.i2, x + i, y + 9);              // knitted brim
  R(c, P.b2, x + 4, y + 11, 6, 1); R(c, P.b2, x + 3, y + 12, 4, 1); R(c, P.b3, x + 5, y + 10, 4, 1); // swept fringe
  R(c, P.b3, x, y + 12, 1, 4); R(c, P.b3, x + 16, y + 13, 1, 3);
  const l = x + 4 + lk, r = x + 11 + lk, e = y + 13;
  const eyes = o.eyes || 'open';
  if (eyes === 'open') for (const q of [l, r]) { R(c, P.k, q, e, 2, 3); R(c, P.w, q, e); }
  if (eyes === 'open') { R(c, P.k, l - 1, e); R(c, P.k, r + 2, e); }
  if (eyes === 'blink') for (const q of [l, r]) R(c, P.k, q - 1, e + 2, 3, 1);
  if (eyes === 'happy') for (const q of [l, r]) { R(c, P.k, q - 1, e + 1); R(c, P.k, q, e, 2, 1); R(c, P.k, q + 2, e + 1); }
  if (eyes === 'dizzy') for (const q of [l, r]) { R(c, P.k, q - 1, e); R(c, P.k, q + 1, e); R(c, P.k, q, e + 1); R(c, P.k, q - 1, e + 2); R(c, P.k, q + 1, e + 2); }
  R(c, P.ck, l - 1, y + 16, 2, 1); R(c, P.ck, r + 1, y + 16, 2, 1);
  R(c, P.s2, x + 8 + lk, y + 15);
  const m = o.mouth || 'smile', mx = x + 8 + lk;
  if (m === 'smile') { R(c, P.r1, mx - 1, y + 17, 3, 1); R(c, P.r1, mx - 2, y + 16); R(c, P.r1, mx + 2, y + 16); }
  if (m === 'open') { R(c, P.r0, mx - 1, y + 16, 3, 2); R(c, P.r3, mx, y + 17); }
  if (m === 'o') R(c, P.r0, mx, y + 16, 2, 2);
}
function maggieTorso(c, cx, top, h, back) {
  R(c, P.t1, cx - 6, top, 13, h); R(c, P.t0, cx + 4, top + 1, 3, h - 1);
  R(c, P.p1, cx - 6, top + 3, 13, 3); R(c, P.p0, cx + 4, top + 3, 3, 3);
  R(c, P.y2, cx - 6, top + 6, 13, 1);
  if (!back) { R(c, P.w, cx, top, 1, h); }
  R(c, P.t0, cx - 6, top + h - 1, 13, 1);
}
function mitten(c, col, x, y) { R(c, col, x - 1, y - 2, 3, 5); R(c, col, x - 2, y - 1, 5, 3); }

/* t: -2..2 how hard she is turning, f: stride frame, up: arms in the air */
function maggieSki(t, f = 0, o = {}) {
  return sprite('mski' + t + f + KEY(o), 60, 68, 30, 54, c => {
    const cx = 30, F = 54, sg = Math.sign(t), a = Math.abs(t);
    const dx = sg * [0, 6, 10][a], dy = [9, 8, 5][a], lean = t * 1.5, top = F - 19 + f, hx = cx + lean, chin = top + 1;
    // skis
    for (const s of [-1, 1]) {
      const sx = cx + s * (a === 2 ? 3 : 4), sy = F - 1 + (a ? -s * sg * 2 : 0);
      L(c, P.p1, sx - dx * .8, sy - dy * .7, sx + dx, sy + dy, 3);
      L(c, P.p2, sx - dx * .8 + (a ? 0 : -1), sy - dy * .7 - (a ? 1 : 0), sx + dx * .7 + (a ? 0 : -1), sy + dy * .7 - (a ? 1 : 0), 1);
      R(c, P.y2, sx + dx - 1, sy + dy - 1, 3, 3);
      if (!a) R(c, P.y2, sx + s * 1 - 1, sy + dy + 1, 3, 1);
    }
    // legs and boots
    for (const s of [-1, 1]) {
      const kx = cx + s * 4 + lean * .8, fx = cx + s * 4, fy = F - 3 + (a ? -s * sg * 2 : 0) - (o.up ? 1 : 0);
      limb(c, P.v1, P.v0, [[hx + s * 3, top + 9], [kx + s, top + 13], [fx, fy - 1]], 4);
      R(c, P.w, fx - 2, fy - 1, 5, 1); R(c, P.y1, fx - 2, fy, 5, 3);
    }
    // hair streams out behind her
    const wx = -t * 2, fl = f ? 2 : 0;
    for (const s of [-1, 1]) {
      // three tapering locks that flick up at the ends
      const bx = hx + s * 7, lift = s === -sg ? 4 : 0;
      const pts = [[bx, chin - 6], [bx + s * 3 + wx * .5, chin - 2 - lift * .4], [bx + s * 6 + wx * .9, chin - 2 - lift - fl * .5], [bx + s * 8 + wx * 1.3, chin - 6 - lift - fl]];
      for (const [col, extra] of [[P.b1, 1], [P.b2, 0]])
        [5, 4, 2].forEach((t, i) => L(c, col, pts[i][0], pts[i][1] + extra, pts[i + 1][0], pts[i + 1][1] + extra, t));
      L(c, P.b2, bx + s * 2, chin - 1, bx + s * 5 + wx * .4, chin + 2 - fl * .5, 2);
      L(c, P.b3, pts[1][0], pts[1][1] - 1, pts[2][0], pts[2][1] - 1, 1);
    }
    // poles then arms
    const hand = [];
    for (const s of [-1, 1]) {
      let ax = hx + s * 12, ay = top + 8 + (s > 0 ? f * 2 : -f * 2 + 2);
      if (a) { ax = hx + s * 12 + sg; ay = top + 7 - s * sg * 3; }
      if (o.up) { ax = hx + s * 12; ay = top - 7 - f * 2; }
      hand.push([ax, ay]);
      const px = o.up ? ax + s * 5 : ax + s * 4 - t, py = o.up ? ay - 12 : ay + 11 - (a ? 2 : 0);
      const qx = o.up ? ax - s : ax - s, qy = o.up ? ay + 3 : ay - 3;
      L(c, P.k, qx, qy, px, py, 3); L(c, P.e2, qx, qy, px, py, 1);
      R(c, P.y2, px - 1, py - (o.up ? -2 : 2), 3, 1);
    }
    maggieTorso(c, Math.round(hx), top, 11);
    [-1, 1].forEach((s, i) => {
      const [ax, ay] = hand[i];
      limb(c, P.t1, P.t0, [[hx + s * 6, top + 3], [hx + s * 10, (top + 4 + ay) / 2], [ax, ay]], 4);
      mitten(c, P.p1, ax, ay);
    });
    maggieHead(c, Math.round(hx + t * .6), chin, { look: t > 0 ? 1 : t < 0 ? -1 : 0, ...o });
  });
}
/* Off her skis. L/R: hands relative to feet. */
function maggieStand(o = {}) {
  o = { L: [-11, -9], R: [11, -9], ...o };
  return sprite('mst' + KEY(o), 60, 64, 30, 56, c => {
    const cx = 30, F = 56, d = o.dip || 0, top = F - 18 + d, st = o.step || 0;
    for (const s of [-1, 1]) {
      const up = (st === s ? 3 : 0);
      R(c, s < 0 ? P.v1 : P.v0, cx + (s < 0 ? -5 : 2), top + 10, 5, 7 - up - d);
      if (s > 0) R(c, P.v1, cx + 2, top + 10, 3, 7 - up - d);
      R(c, P.w, cx + (s < 0 ? -6 : 1), F - 4 - up, 6, 1); R(c, P.y1, cx + (s < 0 ? -6 : 1), F - 3 - up, 6, 3);
      R(c, P.y0, cx + (s < 0 ? -6 : 1), F - 1 - up, 6, 1);
    }
    if (!o.back) for (const s of [-1, 1])                 // long hair over her shoulders
      limb(c, P.b2, P.b1, [[cx + s * 7, top - 4], [cx + s * 8, top + 2], [cx + s * 7 + (o.sway || 0), top + 6]], 3);
    maggieTorso(c, cx, top, 11, o.back);
    for (const [s, h] of [[-1, o.L], [1, o.R]]) {
      const hx = cx + h[0], hy = F + h[1];
      limb(c, P.t1, P.t0, [[cx + s * 6, top + 3], [cx + s * 9 + (h[0] - s * 11) * .3, (top + 4 + hy) / 2], [hx, hy]], 4);
      mitten(c, P.p1, hx, hy);
    }
    maggieHead(c, cx + (o.sway || 0), top + 1, o);
  });
}
/* The famous Maggie snowball. */
function snowball() {
  const s = sprite('mball', 56, 56, 28, 42, c => {
    L(c, P.p1, 6, 14, 46, 44, 3); L(c, P.p1, 46, 10, 10, 46, 3); R(c, P.y2, 5, 13, 3, 3); R(c, P.y2, 45, 9, 3, 3);
    mitten(c, P.p1, 28, 45); L(c, P.t1, 28, 38, 28, 42, 4);
    E(c, P.i3, 28, 28, 14); E(c, P.w, 27, 26, 12); R(c, P.i2, 34, 34, 4, 1); R(c, P.i2, 20, 36, 5, 1); R(c, P.i2, 33, 18, 3, 1);
    maggieHead(c, 28, 27, { eyes: 'dizzy', mouth: 'o' });
    E(c, P.w, 22, 30, 5, 3); E(c, P.w, 34, 30, 5, 3); E(c, P.w, 28, 32, 6, 3);
  });
  s.pivot = 14; return s;
}

/* ================= SANTA (extreme sports edition) ================= */
const SAN_HEAD = [
  '.......GGGGGG',
  '.....GGGGGGGG',
  '....GGGGGGGGG',
  '...GGGGGGGGGG',
  '...GGGGGGGGGG',
  '..GGGGGGGGGGG',
  '..GGGGGGGGGGG',
  '..GGGGGGGGGGG',
  '..GGGGGGGGGGG',
  '..GWWWWWWWWWW',
  '..GWsssssssss',
  '..WWsssssssss',
  '..WWsssssssss',
  '..WWsssssssss',
  '..WWsssssssss',
  '.WWWsssssssss',
  '.WWWWWWWWWWWW',
  '.WWWWWWWWWWWW',
  '.WWWWWWWWWWWW',
  '.WWWWWWWWWWWW',
  '..WWWWWWWWWWW',
  '...WWWWWWWWWW',
  '....WWWWWWWWW',
  '......WWWWWWW',
  '........WWWWW'
];
function goggles(c, x, y, w) {
  R(c, P.y1, x, y, w, 7); R(c, P.y2, x + 1, y, w - 2, 1); R(c, P.k, x + 1, y + 1, w - 2, 5);
  R(c, P.p1, x + 2, y + 1, w - 4, 5); R(c, P.y1, x + 2, y + 4, w - 4, 2); R(c, P.y1, x + (w >> 1) - 1, y + 5, 3, 2);
  R(c, P.y3, x + 4, y + 2, 3, 1); R(c, P.y3, x + 3, y + 3, 2, 1); R(c, P.y3, x + w - 7, y + 2, 2, 1);
}
function santa(o = {}) {
  o = { L: [-20, -17], R: [20, -17], ...o };
  return sprite('san' + KEY(o), 108, 104, 54, 90, c => {
    const dip = o.dip || 0, cx = 54 + (o.lean || 0), F = 90, ty = F - 24 + dip, lk = o.look || 0;
    // giant skis
    if (o.skis) for (const s of [-1, 1]) {
      R(c, P.y2, 54 + s * 8 - 2, F - 6, 5, 16); R(c, P.t1, 54 + s * 8 - 1, F - 6, 3, 15); R(c, P.y1, 54 + s * 8 - 1, F + 10, 3, 1);
    }
    const pole = (s, h) => {
      const hx = cx + h[0], hy = F + h[1], up = o.poles === 'up';
      const px = hx + s * (up ? 6 : 3), py = up ? hy - 21 : Math.min(F + 1, hy + 19), qx = hx - s * (up ? 2 : 1), qy = hy + (up ? 7 : -6);
      L(c, P.k, qx, qy, px, py, 4); L(c, P.t2, qx, qy, px, py, 2);
      const bx = lerp(px, hx, .22), by = lerp(py, hy, .22); R(c, P.p1, bx - 3, by, 7, 2);
      R(c, P.r2, qx - 1, qy - 1, 3, 3);
    };
    if (o.poles) { pole(-1, o.L); pole(1, o.R); }
    // legs, boots
    [[-1, o.legL || 0], [1, o.legR || 0]].forEach(([s, up]) => {
      const fx = 54 + s * 8 + (up ? s * 2 : 0), fy = F - up;
      limb(c, P.v1, P.v0, [[cx + s * 6, ty + 7], [fx, fy - 7]], 9);
      R(c, P.t2, fx + s * 3 - (s < 0 ? 1 : 0), ty + 9, 2, Math.max(1, fy - 7 - ty - 9));
      R(c, P.y1, fx - 6, fy - 8, 12, 8); R(c, P.y0, fx - 6, fy - 2, 12, 2); R(c, P.y3, fx - 5, fy - 7, 10, 1);
      R(c, P.e0, fx - 3, fy - 5, 7, 1); R(c, P.e0, fx - 3, fy - 3, 7, 1); if (s < 0) R(c, P.y1, fx - 8, fy - 3, 3, 3); else R(c, P.y1, fx + 5, fy - 3, 3, 3);
    });
    // jacket: red with a gloriously loud 90s zigzag
    E(c, P.r2, cx, ty, 16, 11); E(c, P.r1, cx + 12, ty + 2, 4, 7);
    for (let i = -15; i <= 15; i++) {
      const z = Math.abs(((i + 40) % 8) - 4), edge = Math.abs(i) > 13 ? 1 : 0;
      if (!edge) { R(c, P.t1, cx + i, ty + 1 + z, 1, 3); R(c, P.y2, cx + i, ty + 4 + z, 1, 2); }
    }
    E(c, P.w, cx, ty + 11, 12, 1); R(c, P.i2, cx - 10, ty + 12, 21, 1);
    if (!o.back) R(c, P.k, cx, ty - 4, 1, 14);
    if (o.back) { R(c, P.w, cx - 9, ty - 5, 19, 5); text(c, 'SANTA', cx + 1, ty - 5, P.r1, { a: .5, font: TINY }); }
    // arms
    [[-1, o.L], [1, o.R]].forEach(([s, h]) => {
      const hx = cx + h[0], hy = F + h[1], sx = cx + s * 13, sy = ty - 5;
      limb(c, P.r2, P.r0, [[sx, sy], [(sx + hx) / 2 + s * 3, (sy + hy) / 2 + 1], [hx, hy]], 7);
      L(c, P.y2, sx + s, sy + 1, (sx + hx) / 2 + s * 3, (sy + hy) / 2 + 1, 2);
      E(c, P.w, hx, hy, 4, 3); E(c, P.g2, hx + s, hy + (h[1] < -34 ? -3 : 2), 3, 3); R(c, P.g3, hx + s - 1, hy + (h[1] < -34 ? -5 : 0), 2, 1);
      if (o.thumb === s) { R(c, P.k, hx + s - 2, hy - 7, 5, 6); R(c, P.g3, hx + s - 1, hy - 6, 3, 6); R(c, P.g2, hx + s - 3, hy - 1, 8, 5); }
    });
    // head
    const x = cx - 12, y = ty - 23 + (o.nod || 0);
    // the candy-cane mohawk. Nobody asked. Everybody loves it.
    for (let i = -7; i <= 7; i++) {
      const h = Math.round(7 - Math.abs(i) * .55), stripe = ((i + 21) / 3 | 0) % 2;
      if (!o.back) { if (Math.abs(i) < 4) R(c, ((i + 21) / 2 | 0) % 2 ? P.w : P.r2, cx + i, y - 7 + (Math.abs(i) >> 1), 1, 9); }
      else R(c, stripe ? P.w : P.r2, cx + (i >> 1), y - h, 1, h + 6);
    }
    M(c, x, y, SAN_HEAD, { G: P.g2, W: o.back ? P.g2 : P.w, s: o.back ? P.g2 : P.s1 }, true);
    if (o.back) {
      for (let j = 0; j < 14; j++) R(c, ((j + 1) >> 1) % 2 ? P.w : P.r2, cx - 2, y - 5 + j, 5, 1);
      E(c, P.g2, cx, y + 13, 11, 6); R(c, P.y1, x + 1, y + 9, 23, 2); E(c, P.w, x + 2, y + 18, 3, 3); E(c, P.w, x + 22, y + 18, 3, 3);
      R(c, P.g1, x + 4, y + 17, 17, 2); return;
    }
    R(c, P.g3, x + 5, y + 2, 4, 1); R(c, P.g3, x + 4, y + 3, 2, 2); R(c, P.g1, x + 20, y + 3, 2, 3);
    R(c, P.i3, x + 5, y + 23 - 2, 5, 1); R(c, P.i3, x + 14, y + 22, 5, 1); R(c, P.i2, x + 2, y + 19, 4, 1); R(c, P.i2, x + 18, y + 20, 5, 1); R(c, P.i3, x + 10, y + 23, 6, 1);
    const eL = x + 7 + lk, eR = x + 16 + lk, e = y + 12;
    if (!o.gog) {
      goggles(c, x + 3, y + 3, 19);
      const up = o.brow || 0;
      R(c, P.w, eL - 2, e - 2 - up, 5, 1); R(c, P.w, eL - 1, e - 3 - up, 3, 1); R(c, P.w, eR - 1, e - 2 - up, 5, 1); R(c, P.w, eR, e - 3 - up, 3, 1);
      const eyes = o.eyes || 'open';
      if (eyes === 'open') for (const q of [eL, eR]) { R(c, P.k, q, e, 2, 3); R(c, P.w, q, e); }
      if (eyes === 'blink') for (const q of [eL, eR]) R(c, P.k, q - 1, e + 1, 4, 1);
      if (eyes === 'happy') for (const q of [eL, eR]) { R(c, P.k, q - 1, e + 1); R(c, P.k, q, e, 2, 1); R(c, P.k, q + 2, e + 1); }
    } else goggles(c, x + 3 + lk, y + 9, 19);
    R(c, P.ck, eL - 2, y + 15, 4, 2); R(c, P.ck, eR + 1, y + 15, 4, 2);
    const nx = x + 12 + lk;                                   // moustache, nose, grin
    E(c, P.w, nx - 5, y + 17, 5, 2); E(c, P.w, nx + 5, y + 17, 5, 2); R(c, P.i2, nx - 8, y + 19, 6, 1); R(c, P.i2, nx + 3, y + 19, 6, 1);
    E(c, P.s2, nx, y + 15, 2, 2); R(c, P.ck, nx - 1, y + 14, 3, 2); R(c, P.y3, nx - 1, y + 14);
    if (o.mouth === 'open') { R(c, P.r0, nx - 3, y + 19, 7, 4); R(c, P.r0, nx - 2, y + 23, 5, 1); R(c, P.r3, nx - 1, y + 22, 3, 1); R(c, P.w, nx - 2, y + 19, 5, 1); }
    else { R(c, P.r0, nx - 2, y + 19, 5, 1); R(c, P.r0, nx - 1, y + 20, 3, 1); }
  });
}

/* ================= ELVES ================= */
const ELF_LOOK = [
  { a: P.g2, d: P.g1, hat: P.r2, hd: P.r1, hair: P.y1, sock: P.r2 },
  { a: P.r2, d: P.r1, hat: P.g2, hd: P.g1, hair: P.b2, sock: P.g3, specs: 1 },
  { a: P.t1, d: P.t0, hat: P.p1, hd: P.p0, hair: P.y0, sock: P.y2, plaits: 1 },
  { a: P.y1, d: P.y0, hat: P.t1, hd: P.t0, hair: P.e2, sock: P.r2, beard: 1 },
  { a: P.v1, d: P.v0, hat: P.y2, hd: P.y1, hair: P.b1, sock: P.t1, plaits: 1 },
  { a: P.p1, d: P.p0, hat: P.g3, hd: P.g2, hair: P.r3, sock: P.v2 }
];
const ELF_HEAD = [
  '....HHHH',
  '..HHHHHH',
  '..Hsssss',
  '..ssssss',
  'S.ssssss',
  'sSssssss',
  '.sSsssss',
  '..ssssss',
  '...sssss',
  '....ssss'
];
/* L/R hands relative to feet; legs: 0 stand, 1/-1 step, 2 jump */
function elf(v = 0, o = {}) {
  const q = ELF_LOOK[v % ELF_LOOK.length];
  o = { L: [-9, -7], R: [9, -7], ...o };
  const sp = sprite('elf' + v + KEY(o), 60, 72, 30, 62, c => {
    const cx = 30, F = 62, dip = o.dip || 0, top = F - 17 + dip, legs = o.legs || 0, lk = o.look || 0, hc = cx + (o.sway || 0);
    for (const s of [-1, 1]) {
      const lift = legs === 2 ? 2 : legs === s ? 3 : 0, out = legs === 2 ? s * 3 : 0, x = cx + s * 3 + out;
      L(c, P.w, cx + s * 3, top + 9, x, F - 3 - lift, 3);
      for (let j = top + 10; j < F - 2 - lift; j += 2) R(c, q.sock, x - 1, j, 3, 1);
      R(c, q.hat, x - 2 + (s < 0 ? -2 : 0), F - 2 - lift, 6, 2); R(c, q.hat, x + s * 4, F - 4 - lift, 1, 2); R(c, P.y2, x + s * 4, F - 5 - lift);  // curly toes
    }
    if (q.plaits && !o.back) for (const s of [-1, 1]) { limb(c, q.hair, P.b0, [[hc + s * 6, top - 3], [cx + s * 8, top + 4]], 2); R(c, P.r2, cx + s * 8 - 1, top + 5, 3, 1); }
    // tunic
    R(c, q.a, cx - 4, top, 9, 5); R(c, q.a, cx - 5, top + 4, 11, 6); R(c, q.d, cx + 3, top + 1, 2, 9);
    for (let i = -5; i <= 5; i += 2) R(c, q.a, cx + i, top + 10, 1, 1);
    R(c, P.b0, cx - 5, top + 5, 11, 2); R(c, P.y2, cx - 1, top + 5, 3, 2);
    for (const [s, h] of [[-1, o.L], [1, o.R]]) {
      const hx = cx + h[0], hy = F + h[1];
      limb(c, q.a, q.d, [[cx + s * 5, top + 2], [cx + s * 7 + (h[0] - s * 9) * .3, (top + 3 + hy) / 2], [hx, hy]], 3);
      R(c, P.w, hx - 1, hy - 1, 3, 3); R(c, P.s1, hx - 1, hy + (h[1] < -17 ? -3 : 1), 3, 2);
    }
    // head
    const x = hc - 7, y = top - 9 + (o.nod || 0);
    M(c, x, y, ELF_HEAD, { H: q.hair, s: o.back ? q.hair : P.s1, S: P.s2 }, true);
    if (o.back) { R(c, P.s1, x, y + 5, 2, 1); R(c, P.s1, x + 13, y + 5, 2, 1); }
    else {
      const l = x + 4 + lk, r = x + 9 + lk, e = y + 4, eyes = o.eyes || 'open';
      if (eyes === 'open') for (const p of [l, r]) { R(c, P.k, p, e, 2, 2); R(c, P.w, p, e); }
      if (eyes === 'blink') for (const p of [l, r]) R(c, P.k, p, e + 1, 2, 1);
      if (eyes === 'happy') for (const p of [l, r]) { R(c, P.k, p - 1, e + 1); R(c, P.k, p, e, 1, 1); R(c, P.k, p + 1, e + 1); }
      if (eyes === 'dizzy') for (const p of [l, r]) { R(c, P.k, p, e); R(c, P.k, p + 1, e + 1); R(c, P.k, p + 2, e); R(c, P.k, p, e + 2); R(c, P.k, p + 2, e + 2); }
      if (q.specs && eyes !== 'dizzy') { for (const p of [l, r]) { R(c, P.y2, p - 1, e - 1, 4, 1); R(c, P.y2, p - 1, e + 2, 4, 1); } }
      R(c, P.ck, x + 3 + lk, y + 7, 2, 1); R(c, P.ck, x + 10 + lk, y + 7, 2, 1); R(c, P.s2, x + 7 + lk, y + 6);
      if (q.beard) { R(c, q.hair, x + 3, y + 8, 9, 3); R(c, q.hair, x + 5, y + 11, 5, 1); }
      if (o.mouth === 'open') { R(c, P.r0, x + 6 + lk, y + 8, 3, 2); } else { R(c, P.r1, x + 6 + lk, y + 8, 3, 1); }
    }
    // floppy hat with a bell
    const f = o.flop === undefined ? 5 : o.flop, ht = y - 11;
    G(c, q.hat, [[x + 2, y + 1], [x + 12, y + 1], [x + 7 + f * .7, ht + 1], [x + 7 + f * .3, ht]]);
    L(c, q.hat, x + 7 + f * .5, ht + 1, x + 7 + f * 1.4, ht + 4 + Math.abs(f) * .3, 3);
    R(c, q.hd, x + 9, y - 3, 3, 3); R(c, q.hd, x + 8, y - 6, 2, 3);
    R(c, P.y2, x + 6 + f * 1.4, ht + 6 + Math.abs(f) * .3, 3, 3); R(c, P.y3, x + 6 + f * 1.4, ht + 6 + Math.abs(f) * .3);
    R(c, P.w, x + 1, y, 13, 2); R(c, P.i2, x + 1, y + 2, 13, 1);
    if (o.gift !== undefined) giftBox(c, cx - 7, top - 2, 15, 11, o.gift);
    if (o.mug) { R(c, P.r2, cx + o.R[0] - 2, F + o.R[1] - 5, 5, 5); R(c, P.w, cx + o.R[0] - 2, F + o.R[1] - 6, 5, 1); R(c, P.r2, cx + o.R[0] + 3, F + o.R[1] - 4, 2, 3); }
    if (o.shovel) { L(c, P.b4, cx + o.R[0], F + o.R[1] - 10, cx + o.R[0] + 6, F - 5, 2); R(c, P.e1, cx + o.R[0] + 4, F - 6, 7, 6); R(c, P.w, cx + o.R[0] + 4, F - 8, 7, 3); }
  });
  sp.pivot = 14; return sp;
}

/* ================= WOODLAND FRIENDS ================= */
function reindeer(o = {}) {
  return sprite('rd' + KEY(o), 72, 84, 36, 74, c => {
    const cx = 36, F = 74, d = o.dip || 0, lk = o.look || 0;
    for (const s of [-1, 1]) { R(c, P.b2, cx + s * 6 - 2, F - 11, 5, 9); R(c, P.b0, cx + s * 6 - 3, F - 3, 7, 3); }
    if (o.board) { R(c, P.p1, cx - 17, F - 1, 35, 3); R(c, P.y2, cx - 19, F - 2, 3, 2); R(c, P.y2, cx + 17, F - 2, 3, 2); }
    E(c, P.b2, cx, F - 18 + d, 11, 11); E(c, P.b4, cx, F - 15 + d, 7, 8); E(c, P.b1, cx + 9, F - 16 + d, 2, 6);
    // hooves on hips, or waving hello
    limb(c, P.b2, P.b1, [[cx - 9, F - 24 + d], [cx - 15, F - 18 + d], [cx - 11, F - 13 + d]], 4); R(c, P.b0, cx - 12, F - 13 + d, 5, 4);
    if (o.wave) { const w = o.wave === 1 ? 0 : 5; limb(c, P.b2, P.b1, [[cx + 9, F - 24 + d], [cx + 17, F - 27 + d], [cx + 17 + w, F - 39 + d]], 4); R(c, P.b0, cx + 15 + w, F - 43 + d, 5, 5); }
    else { limb(c, P.b2, P.b1, [[cx + 9, F - 24 + d], [cx + 15, F - 18 + d], [cx + 11, F - 13 + d]], 4); R(c, P.b0, cx + 8, F - 13 + d, 5, 4); }
    const y = F - 38 + d;
    for (const s of [-1, 1]) {                              // antlers with a couple of baubles
      L(c, P.b4, cx + s * 5, y - 5, cx + s * 9, y - 14, 3); L(c, P.b4, cx + s * 9, y - 14, cx + s * 7, y - 21, 2);
      L(c, P.b4, cx + s * 8, y - 11, cx + s * 15, y - 16, 2); L(c, P.b4, cx + s * 15, y - 16, cx + s * 15, y - 20, 2);
      R(c, s > 0 ? P.y2 : P.p1, cx + s * 14 - 1, y - 13, 3, 3); R(c, s > 0 ? P.t2 : P.y2, cx + s * 4 - 1, y - 18, 3, 3);
      G(c, P.b2, [[cx + s * 8, y - 4], [cx + s * 17, y - 7], [cx + s * 15, y - 2], [cx + s * 8, y]]); R(c, P.ck, cx + s * 12 - 1, y - 4, 3, 1);
    }
    E(c, P.b3, cx, y, 10, 8); E(c, P.b2, cx, y - 6, 5, 3); E(c, P.b4, cx + lk, y + 6, 8, 5);
    const eL = cx - 6 + lk, eR = cx + 4 + lk;
    if (o.eyes === 'blink') for (const q of [eL, eR]) R(c, P.k, q, y - 1, 3, 1);
    else if (o.eyes === 'dizzy') for (const q of [eL, eR]) { R(c, P.k, q, y - 3); R(c, P.k, q + 2, y - 3); R(c, P.k, q + 1, y - 2); R(c, P.k, q, y - 1); R(c, P.k, q + 2, y - 1); }
    else for (const q of [eL, eR]) { R(c, P.w, q, y - 4, 3, 5); R(c, P.k, q + 1, y - 3, 2, 3); }
    E(c, P.r2, cx + lk, y + 3, 3, 3); R(c, P.r3, cx - 2 + lk, y + 1, 2, 2); R(c, P.w, cx - 1 + lk, y + 1);
    R(c, P.b1, cx - 3 + lk, y + 8, 7, 1); R(c, P.b1, cx - 4 + lk, y + 7); R(c, P.b1, cx + 4 + lk, y + 7);
    R(c, P.g2, cx - 9, F - 28 + d, 19, 4); for (let i = -8; i < 9; i += 4) R(c, P.w, cx + i, F - 28 + d, 2, 4); R(c, P.g2, cx + 4, F - 25 + d, 4, 8); R(c, P.w, cx + 4, F - 21 + d, 4, 2);
  });
}
function snowman(o = {}) {
  return sprite('sm' + KEY(o), 112, 76, 42, 66, c => {
    const cx = 42, F = 66, d = o.dip || 0, hd = o.pop || 0;
    if (o.sign) {
      L(c, P.b2, cx + 17, F - 2, cx + 17, F - 36, 2);
      const w = Math.max(...o.sign.map(s => textW(s, 1, TINY))) + 6, h = o.sign.length * 7 + 4;
      const x = cx + 12, y = F - 38 - h + 6;
      R(c, P.b3, x, y, w, h); R(c, P.y3, x + 1, y + 1, w - 2, h - 2);
      o.sign.forEach((s, i) => text(c, s, x + w / 2, y + 3 + i * 7, P.r1, { a: .5, font: TINY }));
    }
    E(c, P.i3, cx, F - 8, 13, 9); E(c, P.w, cx - 1, F - 9, 12, 8); E(c, P.i3, cx, F - 21 + d, 10, 8); E(c, P.w, cx - 1, F - 22 + d, 9, 7);
    R(c, P.i2, cx - 6, F - 2, 14, 1);
    for (let i = 0; i < 3; i++) R(c, P.k, cx, F - 23 + d + i * 6, 2, 2);
    const wv = o.wave ? -5 : 0;
    L(c, P.b1, cx - 9, F - 23 + d, cx - 18, F - 29 + d + wv, 2); L(c, P.b1, cx - 15, F - 27 + d + wv, cx - 19, F - 25 + d + wv, 1);
    L(c, P.b1, cx + 9, F - 23 + d, cx + 17, F - 28 + d, 2); L(c, P.b1, cx + 14, F - 27 + d, cx + 17, F - 24 + d, 1);
    const y = F - 33 + d - hd;
    E(c, P.i3, cx, y, 9, 8); E(c, P.w, cx - 1, y - 1, 8, 7);
    R(c, P.t1, cx - 8, y + 6 + (hd ? hd : 0), 17, 3); for (let i = -6; i < 9; i += 4) R(c, P.y2, cx + i, y + 6 + hd, 2, 3); R(c, P.t1, cx - 7, y + 9 + hd, 4, 7); R(c, P.y2, cx - 7, y + 12 + hd, 4, 2);
    if (hd) { R(c, P.k, cx - 5, y - 3, 3, 3); R(c, P.k, cx + 3, y - 3, 3, 3); R(c, P.w, cx - 4, y - 2); R(c, P.w, cx + 4, y - 2); R(c, P.k, cx - 1, y + 4, 3, 3); }
    else { R(c, P.k, cx - 4, y - 3, 2, o.eyes === 'blink' ? 1 : 3); R(c, P.k, cx + 3, y - 3, 2, o.eyes === 'blink' ? 1 : 3); for (const [a, b] of [[-5, 3], [-3, 4], [-1, 5], [1, 5], [3, 4], [5, 3]]) R(c, P.k, cx + a, y + b); }
    R(c, P.y1, cx - 1, y, 4, 3); R(c, P.y1, cx + 3, y + 1, 4, 1); R(c, P.y0, cx, y + 2, 4, 1); R(c, P.ck, cx - 7, y + 1, 2, 1); R(c, P.ck, cx + 6, y + 1, 1, 1);
    R(c, P.k, cx - 9, y - 9 - hd / 2, 19, 2); R(c, P.v0, cx - 6, y - 19 - hd / 2, 13, 10); R(c, P.v1, cx - 5, y - 18 - hd / 2, 2, 7); R(c, P.r2, cx - 6, y - 12 - hd / 2, 13, 3);
    R(c, P.g3, cx + 3, y - 14 - hd / 2, 3, 3); R(c, P.r3, cx + 5, y - 12 - hd / 2, 2, 2); R(c, P.w, cx - 5, y - 20 - hd / 2, 9, 2);
  });
}
function cat(f = 0) {
  return sprite('cat' + f, 32, 24, 16, 20, c => {
    const F = 20; E(c, P.y1, 17, F - 5, 9, 5); R(c, P.y0, 15, F - 10, 2, 3); R(c, P.y0, 19, F - 10, 2, 3); R(c, P.y0, 23, F - 8, 2, 3);
    L(c, P.y1, 25, F - 3, 28, F - 8 - f * 2, 2); E(c, P.y1, 8, F - 7 - f, 5, 4); R(c, P.y1, 4, F - 13 - f, 3, 3); R(c, P.y1, 10, F - 13 - f, 3, 3);
    R(c, P.k, 5, F - 7 - f, 2, 1); R(c, P.k, 9, F - 7 - f, 2, 1); R(c, P.p1, 7, F - 6 - f, 2, 1); R(c, P.w, 5, F - 5 - f, 6, 2); R(c, P.w, 9, F - 1, 4, 1);
  });
}

/* ================= THINGS ON THE SLOPE ================= */
/* size 0 sapling, 1 medium, 2 grand, 3 workshop showpiece; lit adds fairy lights */
function pine(size = 1, v = 0, lit = 0) {
  const W = [21, 31, 43, 59][size], H = [30, 44, 62, 88][size], tiers = [3, 4, 5, 6][size];
  return sprite('pine' + size + v + lit, W + 6, H + 6, (W + 6) >> 1, H + 2, c => {
    const cx = (W + 6) >> 1, F = H + 2, tk = [3, 5, 7, 9][size], th = [4, 6, 8, 9][size];
    R(c, P.b1, cx - (tk >> 1), F - th, tk, th); R(c, P.b2, cx - (tk >> 1), F - th, tk >> 1, th);
    const bodyH = H - th, step = bodyH / (tiers + .6);
    for (let i = tiers - 1; i >= 0; i--) {
      const y0 = F - H + Math.round(i * step), h = Math.round(step * 1.6), hw = Math.round((W / 2) * (.38 + .62 * (i + 1) / tiers));
      for (let j = 0; j < h; j++) {
        const t = j / (h - 1), jag = (hash(j + i * 31, v + size * 7) * 3 | 0), w = Math.round(t * hw) + (j === h - 1 ? -1 : 0) + (j % 3 === 2 ? 1 : 0) - (jag === 2 ? 1 : 0);
        const ww = Math.max(0, w), y = y0 + j;
        R(c, P.g1, cx - ww, y, ww * 2 + 1); R(c, P.g2, cx - ww, y, Math.max(1, ww * 1.15 | 0)); R(c, P.g0, cx + Math.round(ww * .55), y, ww - Math.round(ww * .55) + 1);
        // snow lies along the top and the left edge
        const snow = Math.max(0, Math.round(ww * (.95 - t * .55) + hash(j, i + v * 5) * 3 - 1));
        if (j < h * .62) { R(c, P.w, cx - ww, y, snow + (i === 0 && j < 4 ? ww : 0)); if (snow > 2) R(c, P.i2, cx - ww + snow, y, 1); }
        else if (j > h * .75 && j % 2 === 0) R(c, P.w, cx - ww, y, 2);
        if (j < h * .4 && ww > 3) R(c, P.i3, cx + Math.round(ww * .5), y, Math.max(1, ww * .3 | 0));
      }
      for (let k = -hw; k < hw; k += 4) R(c, P.g0, cx + k + 1, y0 + h - 1, 2, 1);
      if (lit) for (let k = 0; k < 2 + i; k++) {
        const lx = cx - hw * .7 + (hw * 1.4) * (k + .5) / (2 + i), ly = y0 + h - 4 - (Math.abs(k - (1 + i) / 2) < 1 ? -1 : 1);
        R(c, [P.r3, P.y2, P.t2, P.p2][(k + i + lit) % 4], lx, ly, 2, 2);
      }
    }
    if (lit) { R(c, P.y2, cx - 1, F - H - 1, 3, 5); R(c, P.y2, cx - 2, F - H, 5, 2); R(c, P.y3, cx, F - H, 1, 2); }
  });
}
function giftBox(c, x, y, w, h, v) {
  const [a, d, r] = [[P.r2, P.r1, P.y2], [P.g2, P.g1, P.r3], [P.t1, P.t0, P.w], [P.y1, P.y0, P.r2], [P.v1, P.v0, P.p2], [P.p1, P.p0, P.w]][v % 6];
  R(c, P.k, x - 1, y - 1, w + 2, h + 2);
  R(c, a, x, y, w, h); R(c, d, x + w - 2, y, 2, h); R(c, d, x, y + 4, w, 1); R(c, r, x + (w >> 1) - 1, y, 3, h);
  if (v % 2) for (let i = 2; i < w - 2; i += 4) R(c, r, x + i, y + 6 + (i % 8 ? 2 : 0), 1, 1);
}
function gift(v = 0) {
  return sprite('gift' + v, 26, 28, 13, 24, c => {
    const w = v % 3 === 2 ? 18 : 15, h = v % 3 === 1 ? 16 : 12, r = [P.y2, P.r3, P.w, P.r2, P.p2, P.w][v % 6];
    giftBox(c, 13 - (w >> 1), 24 - h, w, h, v);
    R(c, r, 8, 21 - h, 4, 3); R(c, r, 14, 21 - h, 4, 3); R(c, r, 12, 22 - h, 2, 2); R(c, P.k, 9, 22 - h, 2, 1); R(c, P.k, 15, 22 - h, 2, 1);
  });
}
function cookie(f = 0) {                                   // a gingerbread man, mid star-jump
  return sprite('cook' + f, 20, 22, 10, 19, c => {
    E(c, P.b3, 10, 5, 4, 4); R(c, P.b3, 7, 9, 7, 7); R(c, P.b3, f ? 3 : 4, f ? 8 : 10, f ? 14 : 13, 3); R(c, P.b3, 6, 15, 4, 4); R(c, P.b3, 11, 15, 4, 4);
    R(c, P.b4, 7, 2, 3, 1); R(c, P.k, 8, 4, 1, 2); R(c, P.k, 12, 4, 1, 2); R(c, P.w, 9, 7, 3, 1); R(c, P.r3, 10, 10); R(c, P.g4, 10, 13);
    R(c, P.w, 6, 17, 4, 1); R(c, P.w, 11, 17, 4, 1); R(c, P.w, f ? 4 : 5, f ? 8 : 10, 1, 3); R(c, P.w, 15, f ? 8 : 10, 1, 3);
  });
}
function cane(v = 0) {
  return sprite('cane' + v, 26, 40, 13, 34, c => {
    const pts = []; for (let y = 34; y > 12; y--) pts.push([9, y]);
    for (let a = 0; a <= 10; a++) pts.push([14.5 - 5.5 * Math.cos(a / 10 * Math.PI), 11 - 6 * Math.sin(a / 10 * Math.PI)]);
    pts.push([20, 13], [20, 15]);
    pts.forEach(([x, y], i) => { R(c, (i >> 2) % 2 ? P.w : v ? P.g2 : P.r2, x - 2, y - 2, 4, 3); });
    pts.forEach(([x, y], i) => { if (i < 22) R(c, (i >> 2) % 2 ? P.i2 : v ? P.g1 : P.r1, x + 1, y - 2, 1, 3); });
    E(c, P.w, 9, 34, 6, 2); R(c, v ? P.r2 : P.g3, 5, 21, 4, 3); R(c, v ? P.r2 : P.g3, 10, 21, 4, 3); R(c, P.y2, 9, 21, 1, 3);
  });
}
function sparkle(c, x, y, col, big) {
  R(c, col, x, y); if (big) { R(c, col, x - 1, y); R(c, col, x + 1, y); R(c, col, x, y - 1); R(c, col, x, y + 1); if (big > 1) { R(c, col, x - 2, y, 5, 1); R(c, col, x, y - 2, 1, 5); } }
}
