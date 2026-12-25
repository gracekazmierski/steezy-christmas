/* ------------------------------------------------------------------
   scene-workshop.js : the whole reason we came down the mountain.

   Timeline:  Maggie tiptoes in > Santa turns round > THE MESSAGE >
              count-in > everybody dances, forever.
------------------------------------------------------------------- */
'use strict';

const MESSAGE = 'MERRY FREAKING CHRISTMAS';
const FAREWELL = ['NOT AS GOOD AS THE SYMPHONY', 'BUT ENJOY THE SHOW'];
const BPM = SONGS.dance.bpm;

const WorkshopScene = {
  bits: new Bits(), snow: [], t: 0,
  enter() { this.t = 0; this.phase = 'arrive'; this.pt = 0; this.typed = 0; this.beatT = 0; this.last = -1; this.ball = 0; this.did = {}; this.bits.a = []; this.count = 0; this.party = 0; Sound.play('village'); },
  layout() {
    const { W, H, tall, bottom } = Game; this.cx = W >> 1;
    this.wide = !tall && W > textW(FAREWELL.join(' ')) + 14; this.sy = tall ? H - 112 - bottom : H - (this.wide ? 62 : 73) - Math.min(bottom, 6); this.fy = tall ? this.sy - 64 : this.sy - 40;
    this.room = paintRoom(W, H, this.fy, this.sy, tall);
    // everybody's mark on the dance floor: [x, y, elf]
    this.crew = tall ? [[-47, -17, 0], [47, -17, 1], [-79, -5, 2], [79, -5, 5], [46, 29, 3], [0, 36, 4]] : [[-78, 2, 0], [78, 2, 1], [-110, -7, 2], [110, -7, 5], [46, 11, 3], [140, 4, 4]];
    if (tall) this.crew.pop(); else this.crew = this.crew.filter(q => Math.abs(q[0]) < W / 2 - 10);
    if (!tall && W > 440) this.crew.push([-170, 0, 1], [172, -6, 0]);
    this.star = tall ? [-46, 29] : [-44, 11];              // Maggie's mark
    this.lines = tall || W < 260 ? ['MERRY', 'FREAKING', 'CHRISTMAS'] : ['MERRY FREAKING', 'CHRISTMAS'];
    const by = tall ? H - 27 - bottom : H - 25 - Math.min(bottom, 6), g = tall ? 4 : 8;
    this.b1 = new Button('DANCE AGAIN', () => this.press(), { col: [P.g2, P.g3, P.g1], w: tall ? 88 : 0 }); this.b2 = new Button('SKI AGAIN', () => this.restart(), { w: tall ? 84 : 0 });
    if (!this.b1.w) { this.b1.w = textW('DANCE AGAIN') + 18; this.b2.w = textW('SKI AGAIN') + 18; }
    const all = this.b1.w + this.b2.w + g; this.b1.at(this.cx - all / 2 + this.b1.w / 2, by); this.b2.at(this.cx + all / 2 - this.b2.w / 2, by);
  },
  to(p) { this.phase = p; this.pt = 0; },
  once(k, f) { if (!this.did[k]) { this.did[k] = 1; f(); } },
  buttons() { return this.phase === 'dance' && this.party > 1.5 ? [this.b1, this.b2] : []; },
  restart() { Sound.stop(); Game.go(SkiScene); },
  tap(p) { if (this.phase === 'dance') { if (p && Math.abs(p.x - this.cx) < 26 && p.y > this.sy - 60 && p.y < this.sy + 6) this.press(); } else this.press(); },
  press() {
    if (this.phase === 'talk' && this.typed < MESSAGE.length) { this.typed = MESSAGE.length; return; }
    if (this.phase === 'dance' && this.party > .5) { this.startDance(); }
  },
  startDance() { this.to('dance'); this.beatT = 0; this.last = -1; Sound.play('dance'); this.burst(60); },
  burst(n) { const { W } = Game; this.bits.confetti(this.cx - W * .28, this.fy - 6, n, 150); this.bits.confetti(this.cx + W * .28, this.fy - 6, n, 150); },
  beat() { return this.beatT; },

  update(dt) {
    this.t += dt; this.pt += dt; const pt = this.pt; this.bits.update(dt);
    if (this.phase === 'arrive') {
      if (pt < 1.35 && (pt * 6 | 0) !== ((pt - dt) * 6 | 0)) Sound.sfx('step');
      if (pt > 2.7) { this.once('huh', () => { Sound.stop(); Sound.sfx('huh'); }); }
      if (pt > 4.3) { this.to('talk'); say(MESSAGE); }
    } else if (this.phase === 'talk') {
      if (pt > .45 && this.typed < MESSAGE.length) { const was = this.typed | 0; this.typed = Math.min(MESSAGE.length, this.typed + dt * 11); if ((this.typed | 0) > was) Sound.sfx('santa'); }
      if (this.typed >= MESSAGE.length) {
        this.once('tada', () => { this.tada = pt; Sound.sfx('tada'); this.burst(70); Game.shake = 3; });
        if (pt > this.tada + 1.15) this.once('hoho', () => Sound.sfx('hoho'));
        if (pt > this.tada + 3) this.to('count');
      }
    } else if (this.phase === 'count') {                   // tick, tick, tick, tick...
      const n = Math.floor(pt * BPM / 60); if (n < 4) this.once('c' + n, () => { Sound.sfx('clack'); if (n === 2) Sound.sfx('shades'); });
      if (n >= 4) { this.startDance(); this.party = 0; }
    } else {
      this.party += dt; const b = Sound.beat(); this.beatT = b === null ? this.beatT + dt * BPM / 60 : lerp(this.beatT + dt * BPM / 60, b, .2);
      const n = Math.floor(this.beatT); this.ball = Math.min(1, this.ball + dt * .55); this.b1.update(dt); this.b2.update(dt);
      if (n !== this.last) {
        this.last = n; const { W } = Game, k = n % 32;
        this.bits.add({ kind: 'note', txt: '~', x: this.cx + rnd(-W * .42, W * .42), y: this.sy - rnd(28, 50), vy: -24, life: 1.6, col: pick(BULBS) });
        this.bits.add({ kind: 'star', x: rnd(W), y: rnd(20, this.fy), life: .8, col: pick([P.y3, P.w, P.y2]) });
        if (k % 4 === 0) this.bits.confetti(rnd(W * .15, W * .85), this.fy - 20, 12, 110);
        if (k === 30) { this.burst(45); Sound.sfx('hoho'); if (!calm) Game.shake = 2; }
        if (k === 18) Sound.sfx('slip'); if (k === 22) Sound.sfx('popout');
      }
      if (this.party > 1.5) this.once('bye', () => say(FAREWELL.join(' ') + '. Press space to dance again.'));
    }
  },

  /* ---- the choreography: 32 beats, four moves ---- */
  santaMove(b) {
    const sec = (b / 8 | 0) % 4, n = Math.floor(b) % 8, f = b % 1, s = n % 2 ? 1 : -1, half = f < .5 ? 0 : 1; let x = 0, y = 0, o;
    if (sec === 0) { x = s * 7; y = -Math.abs(Math.sin(b * Math.PI)) * 4; o = { lean: s * 4, dip: half ? 0 : 3, L: s < 0 ? [-23, -40] : [-20, -15], R: s < 0 ? [20, -15] : [23, -40], legL: s > 0 ? 4 : 0, legR: s < 0 ? 4 : 0, look: s, eyes: 'happy', mouth: 'open' }; }
    else if (sec === 1) { const up = half ? 0 : 5; y = half ? -3 : 0; o = { poles: 'up', L: [-19, -47 + up], R: [19, -47 + up], dip: half ? 0 : 3, gog: 1, mouth: 'open', look: n < 4 ? s : 0, nod: half ? 0 : 1 }; }
    else if (sec === 2) { x = Math.round(Math.sin(b * Math.PI / 2) * 9); const k = s * 5; o = { skis: 1, poles: 'down', dip: half ? 5 : 3, lean: s * 3, L: [-22, -21 + k], R: [22, -21 - k], gog: 1, mouth: half ? 'open' : 'smile', look: s * 2 }; }
    else if (n < 4) { const q = Math.floor(b * 2) % 4; y = half ? -3 : 0; o = q === 2 ? { back: 1, L: [-22, -30], R: [22, -30] } : { look: q === 1 ? 3 : q === 3 ? -3 : 0, L: [-22, -30], R: [22, -30], gog: 1, mouth: 'open' }; }
    else if (n < 6) o = { dip: 5, gog: 1, L: [-20, -16], R: [20, -16], lean: s * 2, mouth: 'smile', nod: half };
    else { y = -Math.abs(Math.sin(b * Math.PI)) * 13; o = { poles: 'up', L: [-20, -47], R: [20, -47], gog: 1, mouth: 'open', legL: 3, legR: 3 }; }
    return { x, y, s: santa(o) };
  },
  elfMove(b, i, v) {
    const sec = (b / 8 | 0) % 4, n = Math.floor(b) % 8, f = b % 1, s = n % 2 ? 1 : -1, hop = Math.abs(Math.sin(b * Math.PI)), half = f < .5 ? 0 : 1; let x = 0, y = 0, rot = 0, o, tag;
    if (sec === 0) { y = -hop * 8; const up = n % 2; o = { legs: hop > .5 ? 2 : 0, L: up ? [-8, -25] : [-11, -12], R: up ? [8, -25] : [11, -12], eyes: 'happy', mouth: 'open', flop: hop > .5 ? 3 : 6 }; }
    else if (sec === 1) {
      if (((n >> 1) + i) % 2 === 0) { const q = Math.floor(b * 4) % 4; y = -2; o = { back: q === 2 ? 1 : 0, look: [0, 3, 0, -3][q], L: [-11, -16], R: [11, -16], legs: q % 2 ? 1 : -1, flop: q % 2 ? 6 : -5 }; }
      else o = { L: half ? [-2, -14] : [-7, -15], R: half ? [2, -14] : [7, -15], dip: half, eyes: 'happy' };
    } else if (sec === 2) {
      if (i === 1 && b % 8 > 2 && b % 8 < 6.4) {           // every company has one
        const k = b % 8; if (k < 2.6) { rot = 0; y = -5; o = { legs: 2, L: [-11, -22], R: [11, -22], eyes: 'dizzy', mouth: 'open', sway: 2 }; }
        else if (k < 5.6) { rot = 1; y = 7; x = 3; o = { eyes: 'dizzy', mouth: 'open', L: [-10, -18], R: [10, -18], legs: Math.floor(b * 2) % 2 ? 1 : -1 }; tag = 'stars'; }
        else { y = -Math.sin((k - 5.6) / .8 * Math.PI) * 14; o = { legs: 2, L: [-8, -25], R: [8, -25], eyes: 'happy', mouth: 'open' }; tag = 'ok'; }
      } else { x = s * 3; o = { sway: s * 2, legs: s, L: s > 0 ? [-4, -20] : [-12, -20], R: s > 0 ? [12, -20] : [4, -20], look: s, eyes: half ? 'happy' : 'open', flop: s * 5 }; if (i === 1 && b % 8 < 7.4 && b % 8 >= 6.4) tag = 'ok'; }
    } else if (n < 4) { const h = Math.max(0, Math.sin((b - i * .35) * Math.PI)); y = -h * 12; o = { legs: h > .3 ? 2 : 0, L: h > .3 ? [-8, -25] : [-9, -8], R: h > .3 ? [8, -25] : [9, -8], eyes: 'happy', mouth: h > .3 ? 'open' : 'smile' }; }
    else if (n < 6) o = { dip: 3, L: [-10, -8 - half * 3], R: [10, -8 - half * 3], look: s };
    else { y = -hop * 14; o = { legs: 2, L: [-9, -25], R: [9, -25], eyes: 'happy', mouth: 'open' }; }
    return { x, y, rot, tag, s: elf(v, o) };
  },
  maggieMove(b) {
    const sec = (b / 8 | 0) % 4, n = Math.floor(b) % 8, f = b % 1, s = n % 2 ? 1 : -1, hop = Math.abs(Math.sin(b * Math.PI)), half = f < .5 ? 0 : 1; let x = 0, y = 0, o;
    if (sec === 0) { x = s * 3; y = -hop * 3; o = { sway: s * 2, L: s < 0 ? [-13, -28] : [-12, -13], R: s < 0 ? [12, -13] : [13, -28], step: s, eyes: 'happy', mouth: 'open' }; }
    else if (sec === 1) { y = -hop * 5; o = { L: [-12, -29 + half * 3], R: [12, -29 + half * 3], eyes: 'happy', mouth: 'open', sway: s }; }
    else if (sec === 2) { x = Math.sin(b * Math.PI / 2) * 5; o = { dip: 2 + half, sway: s * 2, L: [-13, -12 + s * 3], R: [13, -12 - s * 3], look: s }; }
    else if (n < 4) { const q = Math.floor(b * 2) % 4; o = q === 2 ? { back: 1, L: [-13, -17], R: [13, -17] } : { look: [0, 2, 0, -2][q], L: [-13, -17], R: [13, -17], eyes: 'happy' }; y = -half * 2; }
    else if (n < 6) o = { dip: 3, eyes: 'happy', L: [-11, -9], R: [11, -9] };
    else { y = -hop * 13; o = { L: [-12, -30], R: [12, -30], eyes: 'happy', mouth: 'open' }; }
    return { x, y, s: maggieStand(o) };
  },

  draw(c) {
    const { W, H, tall, top } = Game, { t, cx, sy, fy, room, phase, pt } = this, b = this.beatT, dance = phase === 'dance', n = Math.floor(b);
    c.drawImage(room.cv, 0, 0);
    // snow outside the window
    for (let i = 0; i < 7; i++) R(c, P.w, room.win[0] - 13 + (hash(i, 1) * 26 + Math.sin(t + i) * 2 + 26) % 27, room.win[1] - 10 + (t * (7 + i) + i * 9) % 22);
    R(c, P.b4, room.win[0], room.win[1] - 11, 1, 25); R(c, P.b4, room.win[0] - 14, room.win[1] + 1, 29, 1);
    drawFire(c, ...room.fire, t);
    room.bulbs.forEach(([x, y], i) => { const on = dance ? (i + n) % 2 : (i + (t * 1.5 | 0)) % 4; R(c, P.k, x - 1, y - 1, 5, 6); R(c, on ? BULBS[i % 5] : P.b3, x, y, 3, 4); if (on) R(c, P.w, x, y); });
    for (let i = 0; i < 22; i++) { const j = 12 + hash(i, 5) * 66, w = (88 - j) * .3; if (dance ? (i + n) % 2 : (t * 2 + i * 1.7 | 0) % 3) R(c, BULBS[i % 5], room.tree[0] + (hash(i, 9) * 2 - 1) * w, room.tree[1] - j, 2, 2); }
    sparkle(c, room.tree[0], room.tree[1] - 87, P.y3, (t * 3 | 0) % 3);
    if (dance) this.disco(c, n);
    // workbench, with someone finishing one last toy
    const busy = !dance && phase !== 'count'; put(c, bench(), ...room.bench);
    if (busy && phase === 'arrive') { const h = (t * 4 | 0) % 2; L(c, P.b4, room.bench[0] + 2, room.bench[1] - 22, room.bench[0] + 5, room.bench[1] - 30 - h * 3, 2); R(c, P.e1, room.bench[0] + 2, room.bench[1] - 33 - h * 3, 8, 4); if (h) sparkle(c, room.bench[0] - 2, room.bench[1] - 24, P.y2, 1); }
    put(c, cat(dance ? n % 2 : (t * .8 | 0) % 2), room.fire[0] + (tall ? 6 : 34), fy + (tall ? 20 : 14));
    if (!dance && t % 4 < 2.4) text(c, 'Z', room.fire[0] + (tall ? -4 : 24), fy - 8 - (t * 4 % 8), P.w, { font: TINY, ink: P.k });

    const all = [], shade = (x, y, w) => E(c, P.b1, x, y, w, 2);
    // Santa
    all.push([sy, () => {
      if (dance) { const m = this.santaMove(b); shade(cx + m.x, sy, 18); put(c, m.s, cx + m.x, sy + m.y); return; }
      shade(cx, sy, 18); let o = {}, y = 0;
      if (phase === 'arrive') {
        if (pt < 2.7) o = { back: 1, dip: (t * 3 | 0) % 2, L: [-19, -17 - (t * 6 | 0) % 2 * 3] };
        else if (pt < 2.85) o = { look: -3 }; else if (pt < 3.6) { y = -Math.max(0, Math.sin((pt - 2.85) * 6)) * 5; o = { look: -2, brow: 2, mouth: 'open', L: [-24, -31], R: [24, -31] }; }
        else o = { look: -1, eyes: 'happy', dip: (t * 3 | 0) % 2 };
      } else if (phase === 'talk') {
        const talking = this.typed < MESSAGE.length && pt > .45;
        if (!talking && this.typed) o = { L: [-23, -42 - (t * 6 | 0) % 2 * 3], R: [23, -42 - (t * 6 | 0) % 2 * 3], eyes: 'happy', mouth: 'open', dip: (t * 6 | 0) % 2 };
        else o = { look: -1, mouth: talking && (t * 9 | 0) % 2 ? 'open' : 'smile', R: talking ? [22, -27 - (t * 4 | 0) % 2 * 3] : [20, -17], eyes: t % 2.2 < .13 ? 'blink' : 'open' };
      } else { const k = pt * BPM / 60; o = { gog: k > 2 ? 1 : 0, poles: 'down', L: [-20, -20 - (k % 1 < .3 ? 4 : 0)], R: [20, -20 - (k % 1 < .3 ? 4 : 0)], nod: k % 1 < .3 ? 1 : 0, look: 0, brow: 1 }; }
      put(c, santa(o), cx, sy + y); if (phase === 'arrive' && pt > 2.75 && pt < 3.6) text(c, '!', cx, sy - 78, P.y2, { a: .5, s: 2, ink: P.k });
      if (phase === 'count' && pt * BPM / 60 > 2 && pt * BPM / 60 < 3.2) sparkle(c, cx + 8, sy - 38, P.w, 2);
    }]);
    // the elves
    this.crew.forEach(([ex, ey, v], i) => all.push([sy + ey, () => {
      const X = cx + ex, Y = sy + ey;
      if (dance) {
        const m = this.elfMove(b, i, v); shade(X + m.x, Y, m.rot ? 14 : 9); put(c, m.s, X + m.x, Y + m.y, false, m.rot);
        if (m.tag === 'stars') for (let q = 0; q < 3; q++) sparkle(c, X + 24 + Math.cos(t * 6 + q * 2.1) * 9, Y - 16 + Math.sin(t * 6 + q * 2.1) * 4, P.y2, 1);
        if (m.tag === 'ok') bubble(c, "I'M OK!", X, Y - 38 + m.y, W); return;
      }
      const wander = phase === 'arrive' && i % 2 === 0, x = X + (wander ? Math.sin(t * 1.3 + i) * 9 : 0), st = wander ? ((t * 6 | 0) % 2 ? 1 : -1) : 0, cheer = phase === 'talk' && this.typed >= MESSAGE.length, h = cheer ? Math.abs(Math.sin(t * 9 + i)) * 7 : 0;
      shade(x, Y, 9); put(c, elf(v, { legs: h > 2 ? 2 : st, gift: wander && i === 0 ? 1 : wander && i === 2 ? 4 : undefined, mug: i === 1 && phase === 'arrive' ? 1 : undefined, L: cheer ? [-8, -25] : wander ? [-8, -13] : [-9, -7], R: cheer ? [8, -25] : wander ? [8, -13] : i === 1 && phase === 'arrive' ? [10, -13] : [9, -7], look: ex < 0 ? 1 : -1, dip: st || cheer ? 0 : (t * 2 + i * .5 | 0) % 2, eyes: cheer ? 'happy' : (t + i) % 3.1 < .14 ? 'blink' : 'open', mouth: cheer ? 'open' : undefined }), x, Y - h);
    }]));
    // and the guest of honour
    all.push([sy + this.star[1], () => {
      const X = cx + this.star[0], Y = sy + this.star[1];
      if (dance) { const m = this.maggieMove(b); shade(X + m.x, Y, 10); put(c, m.s, X + m.x, Y + m.y); return; }
      const k = phase === 'arrive' ? clamp(pt / 1.4, 0, 1) : 1, x = lerp(-20, X, k), wow = phase === 'talk' && this.typed >= MESSAGE.length, s = (t * 6 | 0) % 2;
      shade(x, Y, 10); put(c, maggieStand(k < 1 ? { step: s ? 1 : -1, look: 1, L: [-11, -9 - s * 2], R: [11, -11 + s * 2] } : wow ? { L: [-7, -21], R: [7, -21], eyes: 'happy', mouth: 'open', look: 1, dip: s } : { look: 1, R: phase === 'arrive' && pt < 2.7 ? [13, -26 - s * 3] : [11, -9], eyes: t % 3 < .14 ? 'blink' : 'open', dip: (t * 2 | 0) % 2 }), x, Y);
      if (phase === 'arrive' && pt > 1.6 && pt < 2.7) bubble(c, 'UM... SANTA?', x, Y - 40, W);
    }]);
    all.sort((p, q) => p[0] - q[0]).forEach(p => p[1]());
    if (phase === 'count' && pt * BPM / 60 > .1) text(c, ['HIT IT!', 'HIT IT!', 'HIT IT!', 'HIT IT!'][Math.min(3, pt * BPM / 60 | 0)].slice(0, 1 + (pt * 9 | 0)), cx, sy - 84, P.y2, { a: .5, ink: P.k });
    this.bits.draw(c);
    if (phase === 'talk' || phase === 'count') this.dialogue(c); else if (dance) this.banner(c);
    if (dance && this.party > 1.5) this.farewell(c);
  },
  /* A giant bauble comes down from the rafters. Obviously. */
  disco(c, n) {
    const { W } = Game, { cx, fy, sy } = this, k = this.ball, ph = this.t * 1.4;
    for (let i = 0; i < 26; i++) {                          // squares of light wander over the room
      const x = ((hash(i, 60) * W + ph * (14 + i % 5 * 5) * (i % 2 ? 1 : -1)) % W + W) % W, y = 14 + hash(i, 61) * (sy + 12 - 14); if (hash(i, n) < .3) continue;
      const q = BULBS[(i + n) % 5], r = y > fy ? [7, 2] : [4, 4]; dither(c, q, x, y, r[0], r[1], 2);
    }
    if (Game.tall) { const x = W - 26, y = Math.round(lerp(-24, fy - 118, k)); { R(c, P.e2, x, 0, 1, y); E(c, P.k, x, y + 10, 13); E(c, P.t1, x, y + 10, 12); for (let j = -10; j <= 10; j += 4) for (let i = -10; i <= 10; i += 4) if (i * i + j * j < 120) R(c, hash(i + (this.t * 6 | 0), j) > .55 ? P.w : hash(i, j + n) > .4 ? P.t2 : P.t0, x + i - 1, y + 9 + j, 3, 3); R(c, P.y2, x - 3, y - 5, 7, 4); } }
  },
  dialogue(c) {
    const { W, top, tall } = Game, k = clamp(this.phase === 'talk' ? this.pt / .3 : 1 - (this.pt - 1.2) / .3, 0, 1); if (k <= 0) return;
    const L = this.lines, lw = Math.max(...L.map(l => textW(l, 2))), w = Math.min(W - 6, lw + 36), h = L.length * 20 + 20, y0 = (tall ? 12 + top : 6), done = this.typed >= MESSAGE.length;
    const hh = Math.max(12, Math.round(h * k)); frame(c, this.cx - w / 2, y0 + (h - hh) / 2, w, hh); if (k < 1) return;
    R(c, P.k, this.cx - w / 2 + 9, y0 - 5, 42, 12); R(c, P.y2, this.cx - w / 2 + 10, y0 - 4, 40, 10); text(c, 'SANTA', this.cx - w / 2 + 30, y0 - 3, P.r1, { a: .5 });
    let left = this.typed | 0; L.forEach((l, i) => {
      const x0 = this.cx - textW(l, 2) / 2, s = l.slice(0, Math.max(0, left)); left -= l.length + 1; let x = x0;
      [...s].forEach((ch, j) => { const wob = done ? Math.round(Math.sin(this.t * 8 + j * .6 + i) * 1.6) : 0; text(c, ch, x, y0 + 12 + i * 20 + wob, done ? [P.w, P.y2, P.r3, P.g4][(j + i + (this.t * 6 | 0)) % 4] : P.w, { s: 2, sh: P.n2 }); x += textW(ch, 2) + 2; if (ch === ' ') x += 0; });
    });
    if (done && (this.t * 3 | 0) % 2) text(c, '^', this.cx + w / 2 - 13, y0 + h - 14, P.r3, { a: .5 });
  },
  banner(c) {                                              // the message stays up, and joins in
    const { tall, top } = Game, y0 = tall ? 18 + top : 13, b = this.beatT; let k = 0;
    this.lines.forEach((l, i) => { let x = this.cx - textW(l, 2) / 2; for (const ch of l) { const hop = Math.round(Math.max(0, Math.sin(b * Math.PI - k * .35)) * 4); text(c, ch, x, y0 + i * 20 - hop, [P.r3, P.w, P.g4, P.y2][(k + Math.floor(b)) % 4], { s: 2, ink: P.k, sh: P.r0 }); x += textW(ch, 2) + 2; k++; } });
  },
  farewell(c) {
    const { W, tall } = Game, y = this.b1.y, { cx } = this;
    if (tall) { text(c, FAREWELL[0], cx, y - 37, P.y2, { a: .5, ink: P.k }); text(c, FAREWELL[1], cx, y - 25, P.y2, { a: .5, ink: P.k }); text(c, Game.touch ? 'TAP SANTA FOR AN ENCORE' : 'PRESS SPACE TO DANCE AGAIN', cx, y - 11, P.y3, { a: .5, ink: P.b0, font: TINY }); }
    else { (this.wide ? [FAREWELL.join(' ')] : FAREWELL).forEach((l, i, all) => text(c, l, cx, y - 22 - (all.length - 1 - i) * 11, P.y2, { a: .5, ink: P.k })); text(c, Game.touch ? 'TAP SANTA FOR AN ENCORE' : 'PRESS SPACE TO DANCE AGAIN', cx, y - 10, P.y3, { a: .5, ink: P.b0, font: TINY }); }
    this.b1.draw(c); this.b2.draw(c);
  }
};
