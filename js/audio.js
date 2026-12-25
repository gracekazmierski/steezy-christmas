/* ------------------------------------------------------------------
   audio.js : a four-voice "sound chip" and three original tunes.
   Two pulse waves, one triangle bass, one noise channel. No samples,
   no borrowed melodies: everything below was written for this game.

   Melody notation: one token per eighth note.
     C5 = play a note    -  = hold it    .  = rest
------------------------------------------------------------------- */
'use strict';

const SONGS = {
  /* 1. "Fresh Powder" : the ski run */
  ski: {
    bpm: 134, steps: 8, drums: 'full', lead: .5,
    chords: 'G C D G Em C D G C G Am D C G D G',
    tune: `D5 - G5 - B5 A5 G5 -     E5 - G5 - C6 B5 A5 -      F#5 - A5 - D6 C6 A5 F#5  G5 - B5 G5 D5 - . .
           E5 - G5 - B5 A5 G5 E5    C6 - B5 A5 G5 - E5 -      D5 E5 F#5 G5 A5 - F#5 -  G5 - - . G5 G5 . .
           C6 C6 . G5 E5 - G5 -     B5 B5 . G5 D5 - G5 -      A5 - C6 - B5 A5 G5 A5    F#5 - D5 - . A5 B5 C6
           C6 C6 . G5 E5 - G5 -     B5 - D6 - B5 - G5 -       A5 B5 A5 F#5 E5 D5 E5 F#5 G5 - - - D5 G5 . .`
  },
  /* 2. "Lights in the Valley" : a music-box waltz for the village */
  village: {
    bpm: 104, steps: 6, drums: 'bells', lead: .25,
    chords: 'C Am F G C Am G C F C Dm G F C G C',
    tune: `E5 - G5 - C6 -   B5 - A5 - E5 -   F5 - A5 - C6 -   B5 - G5 - D5 -
           E5 - G5 - E6 -   D6 - C6 - A5 -   F5 - A5 G5 F5 D5 C5 - - - - -
           A5 - - - C6 -    G5 - - - E5 -    F5 - E5 - D5 -   G5 - - - . .
           A5 - C6 - F6 -   E6 - C6 - G5 -   D6 - B5 - G5 -   C6 - - - - -`
  },
  /* 3. "Santa Got Moves" : the big finish */
  dance: {
    bpm: 138, steps: 8, drums: 'dance', lead: .5,
    chords: 'C C F G C Am G C Am Em F C F C G C',
    tune: `C5 E5 G5 E5 A5 G5 . E5   C5 E5 G5 E5 C5 - . .     F5 A5 C6 A5 D6 C6 . A5   B5 A5 G5 D5 G5 - . .
           C5 E5 G5 E5 A5 G5 . E5   A5 . A5 G5 E5 C5 D5 E5   F5 . F5 A5 G5 . F5 D5    C5 . G4 . C5 - . .
           A5 - E5 A5 C6 - B5 A5    G5 - E5 G5 B5 - . .      A5 - F5 A5 C6 - D6 C6    G5 - E5 G5 C6 - . .
           D6 . C6 . A5 F5 A5 C6    E6 . C6 . G5 E5 G5 C6    D6 D6 . B5 G5 A5 B5 D6   C6 . G5 . C6 - . .`
  }
};

const Sound = (() => {
  const SEMI = { C: 0, 'C#': 1, D: 2, 'D#': 3, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, 'A#': 10, B: 11 };
  const freq = m => 440 * Math.pow(2, (m - 69) / 12);
  const midi = n => SEMI[n.slice(0, -1)] + (+n.slice(-1) + 1) * 12;
  let ac, master, music, fx, noise, waves = {}, song = null, wanted = null, timer = 0;
  let muted = false;
  try { muted = localStorage.getItem('maggie-mute') === '1'; } catch (e) { /* private browsing */ }

  function pulse(d) {                                    // a pulse wave of any width
    const n = 32, re = new Float32Array(n), im = new Float32Array(n);
    for (let i = 1; i < n; i++) re[i] = 2 / (i * Math.PI) * Math.sin(i * Math.PI * d);
    return ac.createPeriodicWave(re, im);
  }
  /* Browsers only allow sound after a tap or key press, so this is
     called from every input event until the audio is awake. */
  /* iPhones file Web Audio under "ringer", so the side switch silences it.
     Asking for a "playback" session (or, before iOS 16.4, keeping a silent
     audio tag playing) makes the game count as media, like a video. */
  let hush = null;
  function asMedia() {
    if (navigator.audioSession) { try { navigator.audioSession.type = 'playback'; } catch (e) { /* fine */ } return; }
    if (!/iP(hone|ad|od)/.test(navigator.userAgent) && !(navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)) return;
    if (!hush) {
      const n = 4000, b = new Uint8Array(44 + n).fill(128), v = new DataView(b.buffer), str = (o, s) => [...s].forEach((ch, i) => { b[o + i] = ch.charCodeAt(0); });
      str(0, 'RIFF'); v.setUint32(4, 36 + n, true); str(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, 8000, true); v.setUint32(28, 8000, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); str(36, 'data'); v.setUint32(40, n, true);
      hush = new Audio('data:audio/wav;base64,' + btoa(String.fromCharCode(...b))); hush.loop = true; hush.setAttribute('playsinline', '');
    }
    if (hush.paused && !document.hidden) hush.play().catch(() => { /* next tap */ });
  }
  function wake() {
    asMedia();
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ac = new AC();
      master = ac.createGain(); master.gain.value = muted ? 0 : .5;
      const squash = ac.createDynamicsCompressor(); master.connect(squash); squash.connect(ac.destination);
      music = ac.createGain(); music.gain.value = .55; music.connect(master);
      fx = ac.createGain(); fx.gain.value = .8; fx.connect(master);
      waves = { .5: pulse(.5), .25: pulse(.25), .125: pulse(.125) };
      noise = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
      if (wanted) play(wanted);
    }
    if (ac.state !== 'running' && !document.hidden) {
      const s = ac.createBufferSource(); s.buffer = ac.createBuffer(1, 1, 22050); s.connect(ac.destination); s.start(0);   // the nudge older iPhones need
      ac.resume().then(tick, () => { /* next tap */ });
    }
  }
  function tone(out, t, f, len, vol, wave = .5, to = 0, vib = 0) {
    const o = ac.createOscillator(), g = ac.createGain();
    if (typeof wave === 'string') o.type = wave; else o.setPeriodicWave(waves[wave]);
    o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + len);
    if (vib) { const l = ac.createOscillator(), lg = ac.createGain(); l.frequency.value = 6; lg.gain.value = vib; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + len); }
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + .005);
    g.gain.setValueAtTime(vol, t + Math.max(.006, len * .55)); g.gain.linearRampToValueAtTime(0, t + len);
    o.connect(g); g.connect(out); o.start(t); o.stop(t + len + .02);
  }
  function hiss(out, t, len, vol, type = 'highpass', f = 6000, to = 0) {
    const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noise; b.type = type; b.frequency.setValueAtTime(f, t); if (to) b.frequency.exponentialRampToValueAtTime(to, t + len);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + len);
    s.connect(b); b.connect(g); g.connect(out); s.start(t, Math.random() * .5, len + .02);
  }

  function parse(def) {
    if (def.notes) return def;
    const tk = def.tune.trim().split(/\s+/); def.notes = [];
    tk.forEach((n, i) => {
      if (n === '.' || n === '-') return;
      let len = 1; while (tk[i + len] === '-') len++;
      def.notes[i] = [midi(n), len];
    });
    def.len = tk.length;
    def.ch = def.chords.split(' ').map(c => { const min = c.endsWith('m'); return [SEMI[min ? c.slice(0, -1) : c], min ? 3 : 4]; });
    return def;
  }
  function tick() {
    if (!song || !ac || ac.state !== 'running') return;
    while (song.next < ac.currentTime + .18) {
      const d = song.def, i = song.i % d.len, t = song.next, st = 30 / d.bpm, out = song.bus;
      const bar = i / d.steps | 0, s = i % d.steps, [root, third] = d.ch[bar % d.ch.length], n = d.notes[i];
      const second = song.i >= d.len && (song.i / d.len | 0) % 2;       // second time round, add a harmony
      if (n) {
        const L = n[1] * st * .92;
        tone(out, t, freq(n[0]), L, .15, d.lead, 0, n[1] > 2 ? 4 : 0);
        if (d.drums === 'bells') tone(out, t, freq(n[0] + 12), L * .6, .05, 'sine');
        else tone(out, t + .012, freq(n[0]) * 1.004, L, .05, .125);
        if (second) tone(out, t, freq(n[0] - (third === 3 ? 3 : 4) - (n[1] % 2 ? 1 : 0)), L * .8, .04, .25);
      }
      const base = 36 + (root > 7 ? root - 12 : root) + 12;
      if (d.steps === 6) {
        if (s === 0) tone(out, t, freq(base), st * 1.8, .24, 'triangle');
        else if (s % 2 === 0) { tone(out, t, freq(base + 12 + third), st * 1.2, .045, .25); tone(out, t, freq(base + 19), st * 1.2, .045, .25); }
      } else {
        if (s % 2 === 0) tone(out, t, freq(base + (s === 4 ? -5 : s === 6 && d.drums === 'dance' ? 7 : 0)), st * 1.3, .26, 'triangle');
        else { tone(out, t, freq(base + 12 + (s === 3 || s === 7 ? 7 : third)), st * .5, .05, .25); tone(out, t, freq(base + 24), st * .5, .035, .25); }
        if (s % 4 === 0) tone(out, t, 150, .09, .3, 'sine', 45);
        if (s % 4 === 2) hiss(out, t, .09, .16, 'bandpass', 1900);
        if (d.drums === 'dance' && s % 8 === 7) hiss(out, t, .05, .1, 'bandpass', 2400);
      }
      // sleigh bells, of course
      if (d.steps !== 6 || s % 2 === 0) { hiss(out, t, .05, s % 2 ? .03 : .055, 'highpass', 8200); tone(out, t, 4200, .03, s % 2 ? .004 : .01, .125); }
      song.next += st; song.i++;
    }
  }
  function play(name) {
    stop(); wanted = name;
    if (!ac) return;
    const bus = ac.createGain(); bus.connect(music);
    song = { name, def: parse(SONGS[name]), i: 0, next: ac.currentTime + .06, start: ac.currentTime + .06, bus };
    clearInterval(timer); timer = setInterval(tick, 40); tick();
  }
  function stop() {
    wanted = null; clearInterval(timer);
    if (song) { const g = song.bus.gain; g.cancelScheduledValues(0); g.setTargetAtTime(0, ac.currentTime, .03); song = null; }
  }
  /* How many beats into the song we are, or null if sound is asleep */
  const beat = () => song && ac.state === 'running' ? Math.max(0, (ac.currentTime - song.start) * song.def.bpm / 60) : null;

  const seq = (ns, st, wave, vol = .16, len = 1) => { const t = ac.currentTime; ns.forEach((n, i) => n && tone(fx, t + i * st, freq(midi(n)), st * len, vol, wave)); };
  const FX = {
    turn: () => hiss(fx, ac.currentTime, .16, .1, 'bandpass', 2600, 1100),
    blip: () => tone(fx, ac.currentTime, 520 + Math.random() * 60, .035, .1, .25),
    santa: () => tone(fx, ac.currentTime, 190 + Math.random() * 50, .05, .15, .25),
    select: () => seq(['C5', 'G5', 'C6', 'E6'], .06, .25),
    hover: () => tone(fx, ac.currentTime, 880, .04, .08, .25),
    cookie: () => seq(['B5', 'E6'], .06, .25, .13, 1.6),
    crash: () => { const t = ac.currentTime; tone(fx, t, 620, .4, .16, .25, 70); hiss(fx, t, .3, .3, 'lowpass', 1500, 200); [0, 1, 2].forEach(i => tone(fx, t + .42 + i * .13, 190 - i * 25, .08, .16, 'triangle', 90)); },
    popout: () => { const t = ac.currentTime; tone(fx, t, 180, .12, .2, .5, 900); hiss(fx, t, .14, .16, 'highpass', 2500); },
    jump: () => tone(fx, ac.currentTime, 260, .32, .15, .25, 1150),
    stop: () => hiss(fx, ac.currentTime, .6, .24, 'bandpass', 3200, 700),
    made: () => seq(['G4', 'C5', 'E5', 'G5', 0, 'E5', 'G5', 'G5'], .1, .5, .15, 1.1),
    door: () => { const t = ac.currentTime; for (let i = 0; i < 6; i++) tone(fx, t + i * .05, 210 + i * 23, .04, .05, .125); tone(fx, t + .4, 1568, .5, .09, 'sine'); tone(fx, t + .52, 2093, .6, .09, 'sine'); },
    step: () => hiss(fx, ac.currentTime, .05, .1, 'bandpass', 1400),
    huh: () => tone(fx, ac.currentTime, 220, .2, .16, .25, 420),
    tada: () => { const t = ac.currentTime; [['C5', 'E5', 'G5'], ['C5', 'E5', 'G5'], ['D5', 'F5', 'A5'], ['E5', 'G5', 'C6']].forEach((ch, i) => ch.forEach(n => tone(fx, t + [0, .13, .26, .42][i], freq(midi(n)), i === 3 ? .9 : .12, .1, .5, 0, i === 3 ? 5 : 0))); hiss(fx, t + .42, .8, .12, 'highpass', 7000); },
    hoho: () => { const t = ac.currentTime; [0, .24, .48].forEach((d, i) => { tone(fx, t + d, 210 - i * 14, .19, .2, .25, 125); tone(fx, t + d, 105, .19, .18, 'triangle', 70); hiss(fx, t + d, .05, .08, 'bandpass', 900); }); },
    clack: () => { hiss(fx, ac.currentTime, .035, .3, 'bandpass', 2200); tone(fx, ac.currentTime, 1300, .03, .14, .5); },
    shades: () => seq(['C6', 'C7'], .05, .125, .12),
    slip: () => { const t = ac.currentTime; tone(fx, t, 900, .28, .09, .25, 200); hiss(fx, t + .28, .1, .18, 'lowpass', 700); },
    pop: () => hiss(fx, ac.currentTime, .09, .22, 'bandpass', 1700)
  };
  const sfx = n => { if (ac && ac.state === 'running' && !muted) FX[n](); };

  document.addEventListener('visibilitychange', () => { if (hush && document.hidden) hush.pause(); if (ac) document.hidden ? ac.suspend() : ac.resume(); });
  return {
    wake, play, stop, sfx, beat, songs: SONGS,
    get muted() { return muted; },
    toggle() {
      muted = !muted; wake();
      if (master) master.gain.setTargetAtTime(muted ? 0 : .5, ac.currentTime, .01);
      try { localStorage.setItem('maggie-mute', muted ? '1' : '0'); } catch (e) { /* fine */ }
    }
  };
})();
