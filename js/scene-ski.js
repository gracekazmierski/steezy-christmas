/* ------------------------------------------------------------------
   scene-ski.js : loading screen, start screen and the ski run.
   The start screen and the run share one world: press start and the
   camera simply follows Maggie over the edge.
------------------------------------------------------------------- */
'use strict';

const BootScene = {
  noMute: true, t: 0,
  enter() { this.t = 0; }, layout() { }, buttons: () => [],
  update(dt) { this.t += dt; if (this.t > 1.6) this.press(); },
  press() { if (this.t > .25) Game.go(SkiScene); }, tap() { this.press(); },
  draw(c) {
    const { W, H } = Game, x = W >> 1, y = H >> 1, w = 80;
    R(c, P.k, 0, 0, W, H); text(c, 'LOADING...', x, y - 14, P.w, { a: .5 });
    R(c, P.w, x - w / 2 - 2, y + 2, w + 4, 8); R(c, P.k, x - w / 2 - 1, y + 3, w + 2, 6);
    R(c, P.w, x - w / 2, y + 4, w * clamp(this.t / 1.3, 0, 1), 4);
  }
};

/* A plain two-tone mountain with a snowy cap */
function simplePeak(c, x, base, w, h) {
  for (let j = 0; j <= h; j++) {
    const half = Math.round(j / h * w / 2), y = base - h + j;
    R(c, P.n3, x - half, y, half * 2 + 1); R(c, P.i1, x - half, y, half);
    for (let i = -half; i <= half; i++) if (j < h * .3 + Math.abs((i + 700) % 14 - 7)) R(c, i < 0 ? P.w : P.i2, x + i, y);
  }
}

const SkiScene = {
  bits: new Bits(), flakes: new Snowfall(),
  enter() {
    Object.assign(this, { mode: 'title', t: 0, d: 0, x: 0, vx: 0, spd: 0, tum: 0, inv: 0, foot: 0, tracks: [], things: [], over: 0, line: '', lineT: 0, safe: 0, nextRow: 0, ev: 0, pan: 0, lastSteer: 0 });
    this.bits.a = []; Game.points = 0; Sound.play('ski'); say('Press start. Use the left and right arrow keys to ski.');
  },
  layout() {
    const { W, H, tall } = Game;
    this.titleY = Math.round(tall ? H * .62 : H * .68); this.runY = Math.round(Math.max(60, H * .3) + (tall ? 8 : 0));
    this.horizon = Math.round(H * .42); this.hz = this.horizon - this.titleY;     // world y of the crest
    this.hw = Math.min(W * .42, 128); this.v0 = clamp((H - this.runY) / 1.95, 80, 138);
    this.total = this.v0 * 1.12 * 36; this.wind = Math.min(40, (W / 2 - this.hw) * .7 + 4);
    this.sky = paintSky(W, this.horizon + 10, 3); const c = this.sky.x, k = tall ? 1.25 : 1;
    if (!tall && W < H * 1.5) paintMoon(c, Math.round(W * .47), Math.round(H * .27), 10); else paintMoon(c, Math.round(W * .84), Math.round(H * .13) + Game.top, 12);
    simplePeak(c, Math.round(W * .22), this.horizon + 10, 170, 48 * k | 0); simplePeak(c, Math.round(W * .74), this.horizon + 10, 210, 60 * k | 0);
    this.flakes.fit(W, H, .4);
    this.start = new Button('PRESS START', () => this.press()).at(W / 2, tall ? H - 70 - Game.bottom : H - 26);
  },
  buttons() { return this.mode === 'title' ? [this.start] : []; },
  press() { if (this.mode === 'title' && this.t > .3) { this.mode = 'run'; this.t = 0; this.nextRow = Game.H * .85; Sound.sfx('jump'); this.line = 'SHABOOYAH!'; this.lineT = 1.8; header.hidden = true; say('Shabooyah!'); } },
  tap() { this.press(); },
  add(x, wy, w, spr, snack = false) { this.things.push({ x, wy, w, spr, snack, t: rnd(3), seen: false, hit: 0 }); },
  mid(wy) { return (Math.sin(wy * .0046) * .75 + Math.sin(wy * .0113 + 1) * .35) * this.wind * clamp(Math.abs(wy) / 150, 0, 1); },
  half(wy) { return this.hw * lerp(.5, 1, clamp((wy - this.hz) / 90, 0, 1)); },
  toY(wy) { return wy - this.d + lerp(this.titleY, this.runY, this.pan); },

  /* ---- what's coming up the hill: a handful of things, well spaced ---- */
  spawnRow(wy) {
    const hw = this.hw - 14, m = this.mid(wy);
    this.safe = clamp(this.safe + rnd(-1, 1) * 60, -hw + 6, hw - 6);   // there is always a clear way through
    const used = [this.safe], n = Math.random() < wy / this.total * .6 ? 2 : 1;
    for (let i = 0; i < n; i++) {
      let x, tries = 0; do { x = rnd(-hw, hw); } while (used.some((u, j) => Math.abs(u - x) < (j ? 44 : 32)) && ++tries < 14);
      if (tries < 14) { used.push(x); this.obstacle(pick(['pine', 'pine', 'pine', 'snowman', 'gift', 'cane', 'reindeer']), m + x, wy + rnd(-8, 8)); }
    }
    // gingerbread men mark the clear way
    if (Math.random() < .6) for (let i = 0; i < 3; i++) this.add(this.mid(wy + i * 20) + this.safe, wy + i * 20, 6, o => cookie((o.t * 3 | 0) % 2), true);
  },
  obstacle(kind, x, wy) {
    const v = Math.random() * 3 | 0, beat = o => (o.t * 2 | 0) % 2, blink = o => o.t % 3 < .15 ? 'blink' : 'open';
    if (kind === 'pine') this.add(x, wy, 8, () => pine(1, v));
    if (kind === 'gift') this.add(x, wy, 8, () => gift(v));
    if (kind === 'cane') this.add(x, wy, 6, () => cane(0));
    if (kind === 'snowman') this.add(x, wy, 11, o => o.hit ? snowman({ pop: Math.max(0, Math.round(Math.sin(Math.min(1, o.hit * 1.3) * Math.PI) * 14)) }) : snowman({ dip: beat(o), eyes: blink(o) }));
    if (kind === 'reindeer') this.add(x, wy, 11, o => reindeer({ dip: beat(o), eyes: o.hit ? 'dizzy' : blink(o) }));
  },
  /* Three quiet surprises, one at a time: [how far down, what] */
  EVENTS: [
    [.25, (s, y) => s.greet(-1, y, 11, o => snowman({ sign: ['NICE', 'SHREDDING!'], dip: (o.t * 2 | 0) % 2 }))],
    [.5, (s, y) => s.greet(1, y, 11, o => reindeer({ wave: 1 + (o.t * 4 | 0) % 2, look: -1 }))],
    [.75, (s, y) => s.greet(1, y, 14, o => santa({ thumb: -1, L: [-22, -29], skis: 1, eyes: 'happy', dip: (o.t * 2 | 0) % 2 }))]
  ],
  greet(side, y, w, spr) { this.add(this.mid(y) + side * (this.hw - 24), y, w, spr); },

  update(dt) {
    this.t += dt; this.bits.update(dt, this.mode === 'title' ? 0 : this.spd * .8);
    this.flakes.update(dt, -this.vx * .3, this.mode === 'title' ? 0 : -this.spd * .4);
    for (const o of this.things) { o.t += dt; if (o.hit) o.hit += dt; }
    if (this.mode === 'title') { this.start.update(dt); return; }

    this.pan = Math.min(1, this.pan + dt / 1.5); this.lineT -= dt;
    const p = clamp(this.d / this.total, 0, 1), dir = this.mode === 'run' && this.tum <= 0 ? steer() : 0;
    if (this.tum > 0) { this.tum -= dt; if (this.tum <= 0) { this.inv = 1.7; Sound.sfx('popout'); this.bits.powder(this.x, this.toY(this.d), 14, 0, 60); } }
    else this.inv = Math.max(0, this.inv - dt);
    // speed eases up and down so nothing ever feels abrupt
    const want = this.mode === 'over' ? this.v0 * .55 : this.tum > 0 ? this.v0 * .5 : this.v0 * (1 + .24 * p);
    this.spd = lerp(this.spd, want, 1 - Math.exp(-dt * 3.2)); const before = this.d; this.d += this.spd * dt;
    this.vx = lerp(this.vx, dir * clamp(this.hw * 1.35, 105, 150), 1 - Math.exp(-dt * (dir ? 8.5 : 6))); this.x += this.vx * dt;
    if (this.mode === 'over') this.x = lerp(this.x, this.mid(this.d), dt * 2);
    if (dir && dir !== this.lastSteer) Sound.sfx('turn'); this.lastSteer = dir;
    // soft snowbanks at the edge: she just stops drifting
    const m = this.mid(this.d), lim = this.hw - 7;
    if (Math.abs(this.x - m) > lim) { this.x = m + Math.sign(this.x - m) * lim; this.vx *= .5; }
    // tracks and spray
    const my = this.toY(this.d);
    this.tracks.push([this.x, this.d, this.tum > 0 ? 9 : 4]); if (this.tracks.length > 260) this.tracks.shift();
    if (Math.abs(this.vx) > 38 && Math.random() < dt * 40) this.bits.powder(this.x - Math.sign(this.vx) * 8, my, 2, -this.vx * .5, 20);
    this.foot += dt * 4;

    // roll out more mountain
    const ahead = this.d + Game.H - this.runY + 60;
    while (this.nextRow < ahead && this.nextRow < this.total - 170) {
      if (!this.EVENTS.some(([q]) => Math.abs(q * this.total - this.nextRow) < 60)) this.spawnRow(this.nextRow);
      this.nextRow += lerp(1, .82, p) * this.v0;
    }
    if (this.ev < this.EVENTS.length && ahead > this.EVENTS[this.ev][0] * this.total) { this.EVENTS[this.ev][1](this, this.EVENTS[this.ev][0] * this.total); this.ev++; }
    for (const o of this.things) if (o.snack && this.mode === 'run' && Math.abs(o.wy - this.d) < 13 && Math.abs(o.x - this.x) < 15) {
      o.gone = true; Game.points += 10; Sound.sfx('cookie'); this.bits.add({ kind: 'text', txt: '+10', x: o.x + 18, y: this.toY(o.wy) - 14, vy: 50, life: .6, col: P.y2 });
    }
    for (const o of this.things) if (!o.snack && !o.seen && o.wy < this.d + 5) {
      if (o.wy > before - 6 && Math.abs(o.x - this.x) < o.w + 5 && this.tum <= 0 && this.inv <= 0 && this.mode === 'run') { o.seen = true; o.hit = .01; this.crash(); }
      else if (o.wy < this.d - 6) o.seen = true;
    }
    this.things = this.things.filter(o => !o.gone && this.toY(o.wy) > -40);

    if (this.mode === 'run' && this.d >= this.total) { this.mode = 'over'; this.tum = 0; Sound.sfx('made'); }
    if (this.mode === 'over') { this.over += dt; if (this.over > 1.8) Game.go(VillageScene, this.x + Game.W / 2, my - 16); }
  },
  crash() { this.tum = 1.15; this.vx *= .2; Game.shake = 2; Sound.sfx('crash'); this.bits.powder(this.x, this.toY(this.d), 18, 0, 80); },

  draw(c) {
    const { W, H } = Game, my = lerp(this.titleY, this.runY, this.pan), hzY = Math.round(this.toY(this.hz)), mx = W >> 1, title = this.mode === 'title', off = Math.round(this.d);
    if (hzY > -20) c.drawImage(this.sky, 0, hzY - this.horizon);
    // the piste, one row of pixels at a time
    for (let y = Math.max(0, hzY); y < H; y++) {
      const wy = Math.round(y - my) + off, m = this.mid(wy), h = this.half(wy), l = Math.round(mx + m - h), r = Math.round(mx + m + h);
      c.fillStyle = P.i3; c.fillRect(0, y, W, 1); c.fillStyle = P.i2; c.fillRect(l - 2, y, r - l + 4, 1); c.fillStyle = P.w; c.fillRect(l, y, r - l, 1);
    }
    // the odd scuff in the snow
    const g = 40;
    for (let j = Math.floor((Math.max(0, hzY + 4) - my + off) / g); j * g < H - my + off + g; j++) for (let i = -Math.ceil(mx / g); i * g < mx; i++) {
      const x = mx + i * g + hash(i, j + 500) * 30, wy = j * g + (hash(i + 90, j) * 30 | 0), y = wy - off + my;
      if (hash(i, j) < .4 && y > hzY + 4 && Math.abs(x - mx - this.mid(wy)) < this.half(wy) - 10) R(c, P.i3, x, y, 6, 1);
    }
    // ski tracks
    for (let i = 1; i < this.tracks.length; i++) {
      const [x0, a, w] = this.tracks[i - 1], [x1, b] = this.tracks[i], y0 = Math.round(this.toY(a)), y1 = Math.round(this.toY(b)); if (y1 < 0) continue;
      for (let y = y0; y <= y1; y++) { const x = mx + lerp(x0, x1, (y - y0) / Math.max(1, y1 - y0)); if (w === 9) R(c, P.i3, x - 8, y, 16, 1); else { R(c, P.i3, x - w, y, 2, 1); R(c, P.i3, x + w - 1, y, 2, 1); } }
    }
    // everybody, back to front
    const all = [], gap = 46;
    for (let j = Math.floor((Math.max(-10, hzY + 2) - my + off) / gap) - 1; j <= Math.ceil((H + 66 - my + off) / gap); j++) for (const s of [-1, 1]) for (let i = 0; i < 6; i++) {
      const wy = j * gap + hash(j * s, i + 3) * 30, far = wy - this.hz; if (far < 6) continue;
      const x = mx + this.mid(wy) + s * (this.half(wy) + 16 + i * 38 + hash(j * 2 + s, i) * 14); if (x < -20 || x > W + 20) break;
      if (hash(j + i * 77, s) > .25) all.push([wy, pine(far < 40 ? 0 : 1, (hash(i, j) * 3 | 0)), x]);
    }
    for (const o of this.things) if (this.toY(o.wy) < H + 80) all.push([o.wy, o.spr(o), mx + o.x, o.w]);
    all.push([this.d + .5]); all.sort((a, b) => a[0] - b[0]);
    for (const [wy, s, x, w] of all) { const y = this.toY(wy); if (!s) this.drawMaggie(c, mx + this.x, my); else { if (w) E(c, P.i3, x + 1, y, w + 2, 2); put(c, s, x, y); } }
    const fy = Math.round(this.toY(this.total)); if (fy > -20 && fy < H + 90) this.drawFinish(c, Math.round(mx + this.mid(this.total)), Math.round(this.hw), fy);
    c.save(); c.translate(mx, 0); this.bits.draw(c); c.restore(); this.flakes.draw(c);
    if (this.lineT > 0) bubble(c, this.line, mx + this.x, my - 38, W, { font: BIG });
    if (!title) { put(c, cookie(0), 14 + Game.left, 24 + Game.top); text(c, String(Game.points), 27 + Game.left, 11 + Game.top, P.w, { ink: P.k }); }
    if (title) this.drawTitle(c); else if (Game.touch && this.mode === 'run' && this.t < 5) this.drawArrows(c);
  },
  drawMaggie(c, x, y) {
    if (this.tum > 0) {
      const k = 1.15 - this.tum; E(c, P.i2, x, y, 13, 3);
      if (k < .85) put(c, snowball(), x, y - Math.abs(Math.sin(k * 8)) * 9 * this.tum, false, (k * 11 | 0) % 4); else put(c, maggieStand({ eyes: 'dizzy', mouth: 'o', dip: 3 }), x, y);
      return;
    }
    E(c, P.i2, x, y + 2, 12, 3); if (this.inv > 0 && (this.inv * 12 | 0) % 3 === 0) return;
    const a = Math.abs(this.vx), t = this.mode === 'run' ? Math.sign(this.vx) * (a > 72 ? 2 : a > 16 ? 1 : 0) : 0;
    const o = this.mode === 'over' ? { up: 1, eyes: 'happy', mouth: 'open' } : Game.t % 3.4 < .13 ? { eyes: 'blink' } : {};
    put(c, maggieSki(t, this.mode === 'title' ? 0 : (this.foot | 0) % 2, o), x, y);
  },
  drawFinish(c, x, h, y) {                                 // two poles and a banner
    for (const s of [-1, 1]) { R(c, P.k, x + s * h - 2, y - 62, 5, 62); R(c, P.r2, x + s * h - 1, y - 61, 3, 60); }
    R(c, P.k, x - h, y - 60, h * 2, 17); R(c, P.r2, x - h + 1, y - 59, h * 2 - 2, 15); text(c, 'FINISH', x, y - 55, P.w, { a: .5 });
  },
  drawTitle(c) {
    const { W, tall } = Game, y = this.start.y - (tall ? 30 : 14);
    text(c, 'USE < > TO SKI', W / 2, y, P.n1, { a: .5 });
    if (tall) text(c, 'OR HOLD THE SCREEN LEFT / RIGHT', W / 2, y + 13, P.n2, { a: .5, font: TINY });
    else if (Game.touch) ['OR HOLD THE SCREEN', 'LEFT / RIGHT'].forEach((s, i) => text(c, s, this.start.x + this.start.w + 8, this.start.y + 5 + i * 8, P.n2, { font: TINY }));
    this.start.draw(c);
  },
  drawArrows(c) {                                          // a reminder for touch players, gone after a few seconds
    const { W, H } = Game, d = steer(), y = H - 40 - Game.bottom;
    for (const [s, x, ch] of [[-1, 8 + Game.left, '<'], [1, W - 36 - Game.right, '>']]) { R(c, P.n2, x, y, 28, 26); R(c, d === s ? P.y2 : P.i1, x + 1, y + 1, 26, 24); text(c, ch, x + 14, y + 9, P.w, { a: .5 }); }
  }
};
