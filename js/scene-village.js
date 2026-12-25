/* ------------------------------------------------------------------
   scene-village.js : the bottom of the hill, and Santa's front door.
------------------------------------------------------------------- */
'use strict';

const VillageScene = {
  bits: new Bits(), flakes: new Snowfall(), t: 0,
  enter() {
    this.t = 0; this.go = 0; this.stopped = false; this.made = false; this.smoke = 0; this.bits.a = [];
    this.walkers = [
      { v: 0, x: -.42, dir: 1, y: 5, sp: 13, gift: 0 }, { v: 2, x: .30, dir: -1, y: 12, sp: 10, gift: 4 },
      { v: 1, x: .12, dir: 1, y: 9, sp: 17, line: 'LAST ONE! ...HOPEFULLY' }, { v: 5, x: -.2, dir: -1, y: 16, sp: 9, shovel: 1, line: 'WHO KEEPS MAKING SNOW?' }
    ];
    Sound.play('village');
  },
  layout() {
    const { W, H, tall, bottom } = Game; this.cx = W >> 1; this.by = tall ? Math.round(H * .585) : H - 59;
    const cv = mk(W, H), c = cv.x, by = this.by, hz = by - 34;
    c.drawImage(paintSky(W, hz + 20, 8, true), 0, 0);
    paintMoon(c, Math.round(W * .13) + 6, tall ? Math.round(H * .27) : 46, 13);
    paintRange(c, W, hz + 8, tall ? 120 : 92, 31);
    // rolling hills with a sleepy village on them
    const hill = (x, s) => hz + 2 + Math.round(Math.sin(x * .021 + s) * 7 + Math.sin(x * .05 + s * 2) * 3);
    for (let x = 0; x < W; x++) { const y = hill(x, 1); R(c, P.i1, x, y, 1, H); R(c, P.i2, x, y, 1, 3); }
    for (let i = 0; i < W / 15; i++) { const x = i * 15 + hash(i, 2) * 8; put(c, pine(0, i % 3), x, hill(x, 1) + 3 + hash(i, 6) * 5); }
    for (let i = 0; i < W / 40; i++) { const x = 14 + i * 40 + hash(i, 12) * 12; if (Math.abs(x - this.cx) > 60 || W < 220) put(c, house(i), x, hill(x, 1) + 11); }
    for (let x = 0; x < W; x++) { const y = hill(x, 4) + 15; R(c, P.i2, x, y, 1, H); R(c, P.i3, x, y, 1, 4); }
    for (let i = 0; i < W / 24; i++) { const x = i * 24 + hash(i, 22) * 14, d = Math.abs(x - this.cx); if (d > 78) put(c, pine(d > 120 ? 2 : 1, i % 3, i % 3 === 0 ? 1 : 0), x, by - 4 + hash(i, 23) * 6); }
    // front yard
    R(c, P.i3, 0, by - 6, W, H); for (let x = 0; x < W; x++) R(c, P.w, x, by - 6 + Math.sin(x * .06) * 2, 1, 5);
    for (let y = by + 2; y < H; y++) if (y - by > 6 || y % 2) R(c, P.w, 0, y, W, 1);
    for (let i = 0; i < W * (H - by) / 160; i++) { const x = hash(i, 41) * W, y = by + 6 + hash(i, 42) * (H - by); R(c, P.i3, x, y, 3 + hash(i, 43) * 6, 1); if (hash(i, 44) > .6) R(c, P.i2, x + 2, y + 1, 4, 1); }
    // ski tracks up to the door mat, and warm light on the snow
    for (let x = 0; x < this.cx - 40; x += 1) { R(c, P.i2, x, by + 21); R(c, P.i2, x, by + 26); }
    const pool = (x, w0, w1, n) => { for (let j = 0; j < n; j++) dither(c, P.y2, x - lerp(w0, w1, j / n) / 2, by + 3 + j, lerp(w0, w1, j / n), 1, j < n * .4 ? 2 : j < n * .75 ? 4 : 6); };
    pool(this.cx - 37, 24, 44, 17); pool(this.cx + 37, 24, 44, 17); pool(this.cx, 22, 50, 22);
    this.bg = cv; this.flakes.fit(W, H, 1.1);
    this.btn = new Button('ENTER', () => this.press(), { big: true }).at(this.cx, tall ? Math.min(by + 74, H - 60 - bottom) : H - 35);
    this.treeX = Math.min(W - 24, this.cx + 94);
  },
  ready() { return this.t > 3.5 && !this.go; },
  buttons() { return this.ready() ? [this.btn] : []; },
  press() {
    if (this.t < 2.2 || this.go) return;
    if (!this.ready()) { this.t = 3.5; return; }
    this.go = .001; Sound.sfx('door'); say('The door creaks open...');
  },
  mx() { return this.cx + (Game.tall ? -52 : -66); },
  update(dt) {
    this.t += dt; const { W } = Game, t = this.t; this.flakes.update(dt, -5); this.bits.update(dt); if (this.ready()) this.btn.update(dt);
    if (!this.stopped && t > 1.25) { this.stopped = true; Sound.sfx('stop'); }
    if (t > 1.15 && t < 1.95) this.bits.powder(this.mx() + 14, this.by + 24, 3, 65, 36);
    if (!this.made && t > 2.3) { this.made = true; Sound.sfx('made'); this.bits.confetti(this.cx - 60, this.by - 60, 30); this.bits.confetti(this.cx + 60, this.by - 60, 30); say('You made it! Press Enter to go inside.'); }
    if ((this.smoke -= dt) < 0) { this.smoke = .42; this.bits.add({ kind: 'smoke', x: this.cx + CABIN.chimney[0], y: this.by + CABIN.chimney[1] - 4, vx: rnd(3, 9), vy: -13, life: 3.2 }); }
    for (const e of this.walkers) { e.x += e.dir * e.sp * dt / W; if (e.x > .54) e.dir = -1; if (e.x < -.54) e.dir = 1; }
    if (this.go) { this.go += dt; if (this.go > 1.25) Game.go(WorkshopScene, this.cx, this.by - 15); }
  },
  draw(c) {
    const { W, H, tall, top } = Game, { t, cx, by } = this; c.drawImage(this.bg, 0, 0);
    // chimney smoke drifts behind everything but the sky
    const smoke = this.bits.a; this.bits.a = smoke.filter(b => b.kind === 'smoke'); this.bits.draw(c); this.bits.a = smoke;
    if (W > 260) { put(c, pine(2, 1), cx - 100, by + 1); lamp(c, cx - 82, by + 8, t); }
    put(c, cabin(this.go ? 1 : 0), cx, by); eaveBulbs(c, cx, by, t);
    // somebody is always busy behind the curtains
    for (const [i, [wx, wy]] of CABIN.windows.entries()) {
      const k = ((t * .16 + i * .45) % 1) * 46 - 23, ex = Math.round(k);
      for (let q = -4; q <= 4; q++) { const px = ex + q; if (Math.abs(px) > 9) continue; const h = 9 - Math.abs(q) + (q === 0 ? 3 : 0); R(c, P.y0, cx + wx + px, by + wy + 10 - h - ((t * 6 | 0) % 2), 1, h + ((t * 6 | 0) % 2)); }
      R(c, P.b4, cx + wx, by + wy - 9, 1, 19); R(c, P.b4, cx + wx - 10, by + wy, 21, 1);
    }
    const all = [];
    all.push([by + 5, () => { put(c, pine(3, 0, 1), this.treeX, by + 6); for (let i = 0; i < 16; i++) { const j = 12 + hash(i, 5) * 62, w = (88 - j) * .3; if ((t * 2 + i * 1.7 | 0) % 3) R(c, BULBS[i % 5], this.treeX + (hash(i, 9) * 2 - 1) * w, by - j, 2, 2); } sparkle(c, this.treeX, by - 81, P.y3, (t * 3 | 0) % 3); }]);
    [[-26, 9, 1], [-14, 13, 3], [2, 15, 0], [16, 11, 4]].forEach(([a, b, v]) => all.push([by + b, () => put(c, gift(v), Math.min(W - 10, this.treeX + a), by + b)]));
    if (W > 260) all.push([by + 12, () => put(c, mailbox(), cx + 60, by + 12)]);
    if (W > 330) { all.push([by + 20, () => put(c, snowman({ dip: (t * 2 | 0) % 2, wave: (t * 3 | 0) % 2, eyes: t % 3 < .15 ? 'blink' : 'open' }), cx + 150, by + 22)]); all.push([by + 14, () => put(c, reindeer({ dip: (t * 2 | 0) % 2, wave: t % 5 < 2 ? 1 + (t * 5 | 0) % 2 : 0, look: 1, eyes: t % 4 < .15 ? 'blink' : 'open' }), cx - 140, by + 16)]); }
    if (tall) { all.push([by + 52, () => put(c, reindeer({ dip: (t * 2 | 0) % 2, wave: t % 5 < 2 ? 1 + (t * 5 | 0) % 2 : 0, look: -1 }), W - 32, by + 56)]); }
    for (const e of this.walkers) all.push([by + e.y, () => {
      const x = cx + e.x * W, y = by + e.y, s = (t * 7 | 0) % 2; E(c, P.i2, x, y, 8, 1);
      put(c, elf(e.v, { legs: s ? 1 : -1, look: 1, gift: e.gift, shovel: e.shovel, L: e.gift !== undefined ? [-8, -13] : [-9, -7 - s * 2], R: e.gift !== undefined ? [8, -13] : [9, -9 + s * 2] }), x, y, e.dir < 0);
      if (e.line && t > 5 && (t + e.v * 2) % 9 < 3 && !this.go) bubble(c, e.line, x, y - 36, W);
    }]);
    all.push([this.go ? by + 1 : by + 24, () => this.maggie(c)]);
    all.sort((a, b) => a[0] - b[0]).forEach(a => a[1]());
    this.bits.a = smoke.filter(b => b.kind !== 'smoke'); this.bits.draw(c); this.bits.a = smoke; this.flakes.draw(c);
    if (this.made) {
      const s = 'YOU MADE IT!', y0 = tall ? Math.round(H * .1) + top : 9; let x = cx - textW(s, 2) / 2;
      [...s].forEach((ch, i) => { const k = clamp((t - 2.3 - i * .055) / .5, 0, 1), y = y0 - (1 - k) * 60 + Math.abs(Math.sin(k * Math.PI * 2)) * (1 - k) * -16 + (k === 1 ? Math.round(Math.sin(t * 3 + i * .5)) : 0); if (ch !== ' ' && k > 0) text(c, ch, x, y, i % 2 ? P.y2 : P.w, { s: 2, ink: P.k, sh: P.r1 }); x += textW(ch, 2) + 2; });
    }
    if (this.made && t > 3.1) {
      const s = Game.points + ' GINGERBREAD POINTS';
      if (tall) text(c, s, cx, Math.round(H * .1) + top + 25, P.w, { a: .5, ink: P.n0 }); else text(c, s, this.btn.x - 10, this.btn.y + 11, P.n2, { a: 1, font: TINY, ink: P.w });
    }
    if (this.ready()) {
      const k = clamp((t - 3.5) / .3, 0, 1); if (k < 1) { c.save(); c.translate(0, Math.round((1 - k) * 50)); this.btn.draw(c); c.restore(); } else this.btn.draw(c);
      if (tall && !Game.touch) text(c, 'OR PRESS SPACE', cx, this.btn.y + 40, P.n2, { a: .5, font: TINY });
      else if (!Game.touch) text(c, 'OR PRESS SPACE', this.btn.x + this.btn.w + 10, this.btn.y + 11, P.n2, { font: TINY, ink: P.w });
    }
  },
  maggie(c) {
    const { t, by } = this, sx = this.mx(), y = by + 24;
    if (this.go) {                                         // skis off, up the path
      const k = clamp(this.go / .95, 0, 1); this.skis(c, sx - 12, y); if (k >= 1) return;
      const s = (this.go * 9 | 0) % 2; put(c, maggieStand({ back: 1, step: s ? 1 : -1, L: [-11, -9 - s * 2], R: [11, -11 + s * 2] }), lerp(sx, this.cx, k), lerp(y, by + 1, k)); return;
    }
    if (t < 2) {
      const k = clamp(t / 1.9, 0, 1), x = lerp(-30, sx, 1 - (1 - k) ** 2.2); E(c, P.i2, x, y + 1, 13, 2); put(c, maggieSki(t > 1.15 ? -1 : 2, (t * 6 | 0) % 2), x, y); return;
    }
    this.skis(c, sx - 12, y); E(c, P.i2, sx, y, 10, 2);
    const w = (t * 6 | 0) % 2, wave = t < 5 || t % 5 < 1.6; put(c, maggieStand({ R: wave ? [13, -28 - w * 3] : [11, -9], eyes: t < 3.4 ? 'happy' : t % 3 < .14 ? 'blink' : 'open', mouth: t < 4 ? 'open' : 'smile', dip: (t * 2 | 0) % 2 }), sx, y);
  },
  skis(c, x, y) { for (const a of [0, 6]) { R(c, P.k, x + a - 1, y - 33, 5, 34); R(c, P.p1, x + a, y - 32, 3, 32); R(c, P.y2, x + a, y - 32, 3, 4); R(c, P.p2, x + a, y - 28, 1, 26); } R(c, P.w, x - 3, y - 2, 14, 3); }
};
