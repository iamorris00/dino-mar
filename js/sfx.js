/* Sound effects and background music, all synthesized with Web Audio (no audio files).
   Voice: games call SFX.say('¡Texto en español!'). Nothing is spoken until a voice is plugged in:
   set window.DinoVoice = text => { ...play your AI voice clip for text... } (see README). */
(function () {
  'use strict';
  let ctx = null, master = null, musicBus = null;
  let muted = localStorage.getItem('dm-mute') === '1';

  function ac() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ctx = new AC();
      master = ctx.createGain();
      master.gain.value = 0.6;
      master.connect(ctx.destination);
      musicBus = ctx.createGain();
      musicBus.gain.value = 0.32;
      musicBus.connect(master);
    }
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  function tone(freq, dur, o) {
    o = o || {};
    const c = ac(); if (!c || muted) return;
    const t = o.at != null ? o.at : c.currentTime + (o.delay || 0);
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(freq, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    const v = o.vol == null ? 0.3 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (o.attack || 0.012));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(o.out || master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  function noise(dur, o) {
    o = o || {};
    const c = ac(); if (!c || muted) return;
    const t = o.at != null ? o.at : c.currentTime + (o.delay || 0);
    const len = Math.max(1, Math.floor(c.sampleRate * dur));
    const buf = c.createBuffer(1, len, c.sampleRate), ch = buf.getChannelData(0);
    for (let i = 0; i < len; i++) ch[i] = Math.random() * 2 - 1;
    const src = c.createBufferSource(); src.buffer = buf;
    const f = c.createBiquadFilter(); f.type = o.filter || 'lowpass';
    f.frequency.setValueAtTime(o.freq || 1000, t);
    if (o.to) f.frequency.exponentialRampToValueAtTime(o.to, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(o.vol == null ? 0.4 : o.vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(o.out || master);
    src.start(t); src.stop(t + dur);
  }

  const notes = (list, step, o) => list.forEach((f, i) => tone(f, (o && o.dur) || 0.18, Object.assign({}, o, { delay: i * step })));

  const SFX = {
    unlock() { ac(); },
    get muted() { return muted; },
    toggleMute() {
      muted = !muted;
      localStorage.setItem('dm-mute', muted ? '1' : '0');
      return muted;
    },
    pop() { tone(520, 0.12, { to: 900, vol: 0.25 }); },
    tap() { tone(700, 0.08, { type: 'triangle', vol: 0.2 }); },
    good() { notes([523, 659, 784], 0.09, { type: 'triangle', vol: 0.22 }); },
    win() { notes([523, 659, 784, 1047, 784, 1047], 0.12, { type: 'triangle', vol: 0.22, dur: 0.22 }); },
    boing() { tone(330, 0.3, { type: 'sine', to: 180, vol: 0.22 }); },
    plop() { tone(240, 0.18, { to: 90, vol: 0.35 }); noise(0.08, { freq: 600, vol: 0.15 }); },
    crack() { noise(0.12, { filter: 'highpass', freq: 1800, vol: 0.35 }); tone(900, 0.05, { type: 'square', vol: 0.05 }); },
    hatch() { noise(0.2, { filter: 'highpass', freq: 1200, vol: 0.35 }); notes([660, 880, 1175], 0.08, { type: 'triangle', vol: 0.2, delay: 0.1 }); },
    munch() { noise(0.07, { freq: 900, vol: 0.4 }); noise(0.07, { freq: 700, vol: 0.4, delay: 0.12 }); },
    jump() { tone(320, 0.2, { to: 720, type: 'triangle', vol: 0.2 }); },
    bonk() { tone(160, 0.15, { to: 70, type: 'square', vol: 0.12 }); noise(0.15, { freq: 500, vol: 0.4 }); },
    smash() { noise(0.35, { freq: 1400, to: 200, vol: 0.5 }); tone(110, 0.25, { to: 50, vol: 0.3 }); },
    chirp() { tone(900, 0.09, { to: 1500, vol: 0.18 }); tone(1000, 0.1, { to: 1700, vol: 0.18, delay: 0.12 }); },
    sticker() { notes([784, 988, 1175, 1568], 0.07, { type: 'triangle', vol: 0.18, dur: 0.3 }); noise(0.4, { filter: 'highpass', freq: 6000, vol: 0.08, delay: 0.2 }); },
    rustle() { noise(0.25, { filter: 'bandpass', freq: 2500, vol: 0.35 }); noise(0.2, { filter: 'bandpass', freq: 1800, vol: 0.25, delay: 0.12 }); },
    flip() { tone(1200, 0.05, { type: 'triangle', vol: 0.12 }); noise(0.05, { filter: 'highpass', freq: 3000, vol: 0.15 }); },
    swap() { tone(500, 0.15, { to: 900, type: 'triangle', vol: 0.15 }); },
    paint() { noise(0.12, { filter: 'bandpass', freq: 1200, vol: 0.3 }); tone(660, 0.1, { to: 990, vol: 0.12 }); },
    // xylophone note: midi number
    note(m) {
      const f = 440 * Math.pow(2, (m - 69) / 12);
      tone(f, 0.9, { vol: 0.32 }); tone(f * 4, 0.18, { vol: 0.06 }); tone(f * 2, 0.4, { vol: 0.05, type: 'triangle' });
    },
    berry() { tone(880, 0.1, { to: 1320, type: 'sine', vol: 0.2 }); },
    // kitchen sounds (Dino pizza)
    poof() { noise(0.28, { filter: 'lowpass', freq: 900, to: 300, vol: 0.35 }); },
    splash() { noise(0.3, { filter: 'bandpass', freq: 1500, to: 500, vol: 0.4 }); tone(620, 0.15, { to: 300, vol: 0.1 }); },
    squish() { tone(190, 0.14, { to: 120, vol: 0.25 }); noise(0.1, { freq: 400, vol: 0.2 }); },
    chop() { noise(0.06, { filter: 'highpass', freq: 2500, vol: 0.4 }); tone(240, 0.08, { type: 'square', to: 120, vol: 0.1 }); },
    whoosh() { noise(0.45, { filter: 'bandpass', freq: 400, to: 1600, vol: 0.45 }); },
    ding() { tone(1568, 0.7, { vol: 0.22 }); tone(2093, 0.9, { vol: 0.16, delay: 0.14 }); },
    roar() {
      noise(0.7, { freq: 500, to: 160, vol: 0.45 });
      tone(120, 0.7, { type: 'sawtooth', to: 70, vol: 0.12 });
      tone(180, 0.6, { type: 'sawtooth', to: 90, vol: 0.06 });
    },
    // voice hook: silent until an AI voice is plugged in via window.DinoVoice
    say(text) {
      if (muted || typeof window.DinoVoice !== 'function') return;
      try { window.DinoVoice(text); } catch (e) { /* voice is optional */ }
    }
  };

  // ---- background music: a gentle 8-bar marimba tune in C major, looping ----
  const BPM = 100, STEP = 60 / BPM / 2; // eighth notes
  const _ = null;
  const MELODY = [
    72, _, 67, 69, 72, _, 76, _,   74, 72, 69, _, 67, _, 64, _,
    69, _, 72, _, 74, 72, 69, 67,  67, _, 62, 64, 67, _, _, _,
    64, 67, 72, _, 76, _, 74, 72,  69, _, 72, 69, 64, _, _, _,
    65, 69, 72, _, 77, 76, 74, _,  74, _, 71, _, 72, _, _, _
  ];
  const BASS = [48, 45, 41, 43, 48, 45, 41, 43];
  const CHORDS = [[60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62], [60, 64, 67], [57, 60, 64], [53, 57, 60], [55, 59, 62]];
  const hz = m => 440 * Math.pow(2, (m - 69) / 12);
  let musicOn = localStorage.getItem('dm-music') !== '0';
  let playing = false, held = false, step = 0, nextAt = 0, timer = 0;

  function marimba(m, at) {
    tone(hz(m), 0.55, { at, vol: 0.22, out: musicBus });
    tone(hz(m) * 4, 0.12, { at, vol: 0.04, out: musicBus });
  }
  function schedule(s, at) {
    const bar = s >> 3, i = s & 7;
    if (MELODY[s] != null) marimba(MELODY[s], at);
    if (i === 0 || i === 4) tone(hz(BASS[bar]), 0.5, { at, type: 'triangle', vol: 0.2, out: musicBus });
    if (i === 0) CHORDS[bar].forEach(m => tone(hz(m), STEP * 8, { at, vol: 0.035, attack: 0.25, out: musicBus }));
    if (i % 2 === 1) noise(0.04, { at, filter: 'highpass', freq: 7000, vol: 0.05, out: musicBus });
  }
  function tick() {
    if (!ctx) return;
    while (nextAt < ctx.currentTime + 0.3) {
      schedule(step, nextAt);
      nextAt += STEP;
      step = (step + 1) % MELODY.length;
    }
  }
  const Music = {
    get on() { return musicOn; },
    start() {
      if (playing || held || !musicOn || muted) return;
      const c = ac(); if (!c) return;
      playing = true; step = 0; nextAt = c.currentTime + 0.15;
      timer = setInterval(tick, 60);
    },
    stop() { playing = false; clearInterval(timer); },
    // games that make their own music hold the background tune while they run
    hold(on) { held = on; if (on) Music.stop(); else Music.start(); },
    toggle() {
      musicOn = !musicOn;
      localStorage.setItem('dm-music', musicOn ? '1' : '0');
      if (musicOn) Music.start(); else Music.stop();
    }
  };

  window.SFX = SFX;
  window.Music = Music;
})();
