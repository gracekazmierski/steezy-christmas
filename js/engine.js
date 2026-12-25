/* ------------------------------------------------------------------
   engine.js : screen, input, buttons, scene changes, main loop.
   The game draws to a tiny canvas (about 200 pixels on its short side)
   and each game pixel covers a whole number of real ones, so it stays
   razor sharp on everything from an iPhone to a 4K monitor.
------------------------------------------------------------------- */
'use strict';

const canvas = document.getElementById('game'), ctx = canvas.getContext('2d', { alpha: false });
const announcer = document.getElementById('announce');
const say = s => { announcer.textContent = s; };          // for screen readers
const header = document.getElementById('header');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

const Game = {
  W: 320, H: 200, S: 3, tall: false, top: 0, bottom: 0,   // top/bottom: notch and home-bar margins
  scene: null, t: 0, shake: 0, points: 0, touch: matchMedia('(pointer: coarse)').matches,
  keys: { left: false, right: false }, pointers: new Map(), mouse: { x: -99, y: -99 },
  wipe: null,

  resize() {
    const vv = canvas.parentElement.getBoundingClientRect(), dpr = window.devicePixelRatio || 1;
    const dw = Math.max(1, Math.round(vv.width * dpr)), dh = Math.max(1, Math.round(vv.height * dpr));
    this.S = Math.max(1, Math.floor(Math.min(dw / 186, dh / 196)));
    this.W = Math.ceil(dw / this.S); this.H = Math.ceil(dh / this.S);
    this.tall = this.H > this.W * 1.15;
    header.className = this.tall ? 'tall' : '';
    canvas.width = this.W; canvas.height = this.H;
    canvas.style.width = this.W * this.S / dpr + 'px'; canvas.style.height = this.H * this.S / dpr + 'px';
    ctx.imageSmoothingEnabled = false;
    const cs = getComputedStyle(document.documentElement), px = n => Math.ceil((parseFloat(cs.getPropertyValue(n)) || 0) * dpr / this.S);
    this.top = px('--safe-t'); this.bottom = px('--safe-b'); this.left = px('--safe-l'); this.right = px('--safe-r');
    if (this.scene && this.scene.layout) this.scene.layout();
  },
  /* An iris wipe, like the end of an old cartoon */
  go(scene, x = this.W / 2, y = this.H / 2) {
    if (this.wipe) return;
    this.wipe = { t: 0, scene, x, y, half: false };
  },
  set(scene) { this.scene = scene; header.hidden = scene !== SkiScene; this.pointers.clear(); this.keys.left = this.keys.right = false; scene.enter(); scene.layout(); },
  update(dt) {
    this.t += dt; this.shake = Math.max(0, this.shake - dt * 14);
    const w = this.wipe;
    if (w) {
      w.t += dt;
      if (!w.half && w.t > .62) { w.half = true; this.set(w.scene); w.x = this.W / 2; w.y = this.H * .55; }
      if (w.t > 1.25) this.wipe = null;
    }
    this.scene.update(dt);
  },
  draw() {
    const sh = calm ? 0 : this.shake;
    ctx.setTransform(1, 0, 0, 1, sh ? Math.round(rnd(-sh, sh)) : 0, sh ? Math.round(rnd(-sh, sh)) : 0);
    this.scene.draw(ctx); ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (this.wipe) {
      const w = this.wipe, full = Math.hypot(this.W, this.H) * .62, k = w.half ? (w.t - .7) / .55 : 1 - w.t / .55, r = Math.max(0, clamp(k, 0, 1) * full), b = 4;
      ctx.fillStyle = P.k;
      for (let y = 0; y < this.H; y += b) {
        const d = y + 2 - w.y, h = r > Math.abs(d) ? Math.floor(Math.sqrt(r * r - d * d) / b) * b : 0;
        if (!h) { ctx.fillRect(0, y, this.W, b); continue; }
        const l = Math.round(w.x) - h, q = Math.round(w.x) + h; if (l > 0) ctx.fillRect(0, y, l, b); if (q < this.W) ctx.fillRect(q, y, this.W - q, b);
      }
    }
    if (!this.scene.noMute) drawMute(ctx);
  }
};

/* ---- the little speaker, top right ---- */
const muteBox = () => ({ x: Game.W - 23 - Game.right, y: 5 + Game.top, w: 18, h: 16 });
function drawMute(c) {
  const b = muteBox(), hot = inside(Game.mouse, b);
  R(c, P.k, b.x + 1, b.y, b.w - 2, b.h); R(c, P.k, b.x, b.y + 1, b.w, b.h - 2); R(c, hot ? P.n3 : P.n2, b.x + 1, b.y + 1, b.w - 2, b.h - 2); R(c, P.i1, b.x + 1, b.y + 1, b.w - 2, 1);
  const x = b.x + 4, y = b.y + 8; R(c, P.w, x, y - 1, 2, 3); R(c, P.w, x + 2, y - 2, 1, 5); R(c, P.w, x + 3, y - 3, 1, 7); R(c, P.w, x + 4, y - 4, 1, 9);
  if (Sound.muted) { for (let i = 0; i < 5; i++) { R(c, P.r3, x + 6 + i, y - 2 + i); R(c, P.r3, x + 10 - i, y - 2 + i); } }
  else { R(c, P.y2, x + 6, y - 1, 1, 3); R(c, P.y2, x + 8, y - 2, 1, 5); R(c, P.y2, x + 7, y - 3); R(c, P.y2, x + 7, y + 3); }
}
const inside = (p, b, pad = 0) => p.x >= b.x - pad && p.x < b.x + b.w + pad && p.y >= b.y - pad && p.y < b.y + b.h + pad;

/* ---- a big chunky arcade button ---- */
class Button {
  constructor(label, act, o = {}) { this.label = label; this.act = act; this.col = o.col || [P.r2, P.r3, P.r1]; this.big = o.big; this.w = o.w || textW(label, o.big ? 2 : 1) + (o.big ? 34 : 18); this.h = o.big ? 27 : 19; this.down = false; this.hot = false; this.t = 0; }
  at(x, y) { this.x = Math.round(x - this.w / 2); this.y = Math.round(y); return this; }
  update(dt) { this.t += dt; const h = inside(Game.mouse, this); if (h && !this.hot && !Game.touch) Sound.sfx('hover'); this.hot = h; }
  draw(c) {
    const { x, y, w, h } = this, d = this.down ? 3 : this.hot ? -1 : 0, [a, hi, lo] = this.col;
    const ring = this.big ? 2 + Math.round(Math.sin(this.t * 5) * 1.4 + 1) : 0;
    if (ring) {                                            // gentle pulsing halo
      const col = this.hot ? P.w : P.y2;
      for (const [q, e] of [[P.k, ring + 1], [col, ring]]) { R(c, q, x - e + 2, y - e, w + e * 2 - 4, h + e * 2 + 3); R(c, q, x - e, y - e + 2, w + e * 2, h + e * 2 - 1); }
    }
    R(c, P.k, x + 1, y, w - 2, h + 4); R(c, P.k, x, y + 1, w, h + 2);
    R(c, lo, x + 1, y + 4, w - 2, h - 1);
    R(c, P.k, x + 1, y + d, w - 2, h - 1); R(c, P.k, x, y + d + 1, w, h - 3);
    R(c, this.hot ? hi : a, x + 1, y + d + 1, w - 2, h - 3); R(c, this.hot ? P.w : hi, x + 2, y + d + 1, w - 4, 2); R(c, hi, x + 1, y + d + 2, 2, h - 6); R(c, lo, x + w - 3, y + d + 3, 2, h - 6); R(c, lo, x + 2, y + d + h - 4, w - 4, 2);
    if (this.big) { for (const q of [x + 6, x + w - 9]) { R(c, P.y2, q, y + d + 6, 3, 3); R(c, P.y2, q, y + d + h - 10, 3, 3); R(c, P.y3, q, y + d + 6); R(c, P.y3, q, y + d + h - 10); } }
    text(c, this.label, x + w / 2 + (this.big ? 1 : 0), y + d + (this.big ? 6 : 5), P.w, { a: .5, s: this.big ? 2 : 1, ink: P.k });
  }
}

/* ---- input ---- */
function toGame(e) { const r = canvas.getBoundingClientRect(); return { x: (e.clientX - r.left) / r.width * Game.W, y: (e.clientY - r.top) / r.height * Game.H }; }
const buttons = () => (Game.scene && Game.scene.buttons && Game.scene.buttons()) || [];
canvas.addEventListener('pointerdown', e => {
  e.preventDefault(); Game.touch = e.pointerType === 'touch'; if (!Game.touch) Sound.wake();   // a touch only counts once it lifts
  const p = toGame(e); Game.mouse = p;
  if (!Game.scene.noMute && inside(p, muteBox(), 6)) { Sound.toggle(); Sound.sfx('select'); return; }
  if (Game.wipe) return;
  const b = buttons().find(q => inside(p, q, 4));
  if (b) { b.down = true; Sound.sfx('blip'); Game.pointers.set(e.pointerId, { ...p, b }); return; }
  Game.pointers.set(e.pointerId, p); if (Game.scene.tap) Game.scene.tap(p);
});
canvas.addEventListener('pointermove', e => {
  const p = toGame(e); Game.mouse = p; const q = Game.pointers.get(e.pointerId); if (q) { q.x = p.x; q.y = p.y; if (q.b) q.b.down = inside(p, q.b, 6); }
  canvas.style.cursor = buttons().some(b => inside(p, b)) || (!Game.scene.noMute && inside(p, muteBox())) ? 'pointer' : 'default';
});
const lift = e => {
  Sound.wake(); const q = Game.pointers.get(e.pointerId); Game.pointers.delete(e.pointerId);
  if (q && q.b) { const hit = q.b.down && e.type === 'pointerup'; q.b.down = false; if (hit && !Game.wipe) { Sound.sfx('select'); q.b.act(); } }
  if (e.pointerType === 'touch') Game.mouse = { x: -99, y: -99 };
};
addEventListener('pointerup', lift); addEventListener('pointercancel', lift);
canvas.addEventListener('pointerleave', () => { Game.mouse = { x: -99, y: -99 }; });
// iPhone manners: no pinch, no double-tap zoom, no long-press menu
for (const n of ['touchmove', 'gesturestart', 'contextmenu']) document.addEventListener(n, e => { if (e.cancelable) e.preventDefault(); }, { passive: false });
// ...and leave plain taps alone, because those are what unlock sound
for (const n of ['touchend', 'click']) document.addEventListener(n, () => Sound.wake());

const SIDE = { ArrowLeft: 'left', KeyA: 'left', ArrowRight: 'right', KeyD: 'right' };
addEventListener('keydown', e => {
  if (e.metaKey || e.ctrlKey || e.altKey) return;
  Sound.wake();
  if (SIDE[e.code]) { Game.keys[SIDE[e.code]] = true; e.preventDefault(); return; }
  if (e.repeat) { if (e.code === 'Space') e.preventDefault(); return; }
  if (e.code === 'KeyM') { Sound.toggle(); return; }
  if (e.code === 'Space' || e.code === 'Enter' || e.code === 'NumpadEnter') { e.preventDefault(); if (!Game.wipe && Game.scene.press) Game.scene.press(); }
  if (e.code === 'KeyR' && Game.scene.restart && !Game.wipe) Game.scene.restart();
});
addEventListener('keyup', e => { if (SIDE[e.code]) Game.keys[SIDE[e.code]] = false; });
addEventListener('blur', () => { Game.keys.left = Game.keys.right = false; Game.pointers.clear(); });

/* -1, 0 or 1: which way the player is leaning */
function steer() {
  let l = Game.keys.left, r = Game.keys.right;
  for (const p of Game.pointers.values()) if (!p.b) { if (p.x < Game.W / 2) l = true; else r = true; }
  return (r ? 1 : 0) - (l ? 1 : 0);
}

let last = 0;
function loop(now) {
  const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
  if (dt > 0) { Game.update(dt); Game.draw(); }
  requestAnimationFrame(loop);
}
function boot() {
  Game.scene = BootScene; Game.resize(); BootScene.enter();
  let q; const re = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => Game.resize()); };
  addEventListener('resize', re); addEventListener('orientationchange', () => setTimeout(re, 250));
  requestAnimationFrame(loop);
}
