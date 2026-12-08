/* App shell + shared helpers for all games. */
(function () {
  'use strict';
  const KID = 'Mar';

  // ---- difficulty + endless levels (saved on the device) ----
  // each game keeps its own level, which only goes up; picking a difficulty restarts every game at its base level
  const DIFFS = [
    { id: 'easy', name: 'Fácil', base: 0, dino: 'protoceratops' },
    { id: 'mid', name: 'Medio', base: 3, dino: 'stegosaurus' },
    { id: 'hard', name: 'Difícil', base: 6, dino: 'trex' }
  ];
  const store = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, v); } catch (e) { /* private mode: play without saving */ } }
  };
  const diff = () => DIFFS.find(d => d.id === store.get('dm-diff')) || DIFFS[0];

  const U = {
    KID,
    rand: (a, b) => a + Math.random() * (b - a),
    randi: (a, b) => Math.floor(a + Math.random() * (b - a + 1)),
    pick: arr => arr[Math.floor(Math.random() * arr.length)],
    shuffle(arr) {
      const a = arr.slice();
      for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
      return a;
    },
    sample: (arr, n) => U.shuffle(arr).slice(0, n),
    DIFFS,
    diff,
    level(id) { const v = parseInt(store.get('dm-lv-' + id), 10); return isNaN(v) ? diff().base : v; },
    levelUp(id) { store.set('dm-lv-' + id, U.level(id) + 1); },
    setDiff(id) {
      store.set('dm-diff', id);
      const base = diff().base;
      GAMES.forEach(g => { if (!g.noLevels) store.set('dm-lv-' + g.id, base); });
    },
    // ---- sticker album: every finished round wins a dino for the Dino Book ----
    stickers() {
      try { const v = JSON.parse(store.get('dm-stickers')); if (Array.isArray(v)) return v; } catch (e) { /* first run */ }
      return ['pachycephalosaurus', 'triceratops', 'brachiosaurus'];
    },
    award(stage, sess) {
      const later = (ms, fn) => (sess ? sess.wait(ms, fn) : setTimeout(fn, ms));
      const got = U.stickers();
      const left = Dino.LIST.filter(d => !got.includes(d.id));
      const d = left.length ? U.pick(left) : U.pick(Dino.LIST);
      if (left.length) { got.push(d.id); store.set('dm-stickers', JSON.stringify(got)); }
      const pop = U.el('div', 'sticker-pop', `<div class="sticker">${left.length ? '<i class="new">¡Nuevo!</i>' : ''}${Dino.svg(d.id)}<b>${d.name}</b></div>`);
      stage.appendChild(pop);
      SFX.sticker();
      if (left.length) later(400, () => SFX.say('¡Nuevo dino! ' + d.say));
      later(2300, () => pop.classList.add('away'));
      later(3000, () => pop.remove());
      return d;
    },
    // n dinos from the same family: their shadows look alike (harder levels)
    similarDinos(n) {
      const fams = {};
      Dino.LIST.forEach(d => { (fams[d.plan] = fams[d.plan] || []).push(d); });
      const ok = Object.values(fams).filter(f => f.length >= n);
      return ok.length ? U.sample(U.pick(ok), n) : U.distinctDinos(n);
    },
    // pick n dinos that look different from each other (different body plans first)
    distinctDinos(n, pool) {
      pool = U.shuffle(pool || Dino.LIST);
      const out = [], plans = new Set();
      for (const d of pool) if (out.length < n && !plans.has(d.plan)) { out.push(d); plans.add(d.plan); }
      for (const d of pool) if (out.length < n && !out.includes(d)) out.push(d);
      return out;
    },
    el(tag, cls, html) {
      const e = document.createElement(tag);
      if (cls) e.className = cls;
      if (html != null) e.innerHTML = html;
      return e;
    },
    size(el, w, h) { el._w = w; el._h = h; el.style.width = w + 'px'; el.style.height = h + 'px'; return el; },
    place(el, x, y) { el._x = x; el._y = y; el.style.left = (x - el._w / 2) + 'px'; el.style.top = (y - el._h / 2) + 'px'; return el; },
    home(el, x, y) { el._hx = x; el._hy = y; return U.place(el, x, y); },
    glide(el, x, y, ms) {
      el.style.transition = `left ${ms || 350}ms cubic-bezier(.3,1.35,.5,1), top ${ms || 350}ms cubic-bezier(.3,1.35,.5,1)`;
      U.place(el, x, y);
      setTimeout(() => { el.style.transition = ''; }, (ms || 350) + 30);
    },
    dist: (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by),

    // drag with a finger; o.drop(x, y) returns true when the drop is accepted
    drag(el, sess, o) {
      let id = null, sx = 0, sy = 0, ex = 0, ey = 0, moved = false;
      sess.on(el, 'pointerdown', e => {
        if (id !== null || el.classList.contains('done')) return;
        e.preventDefault();
        id = e.pointerId;
        try { el.setPointerCapture(id); } catch (_) { /* ignore */ }
        SFX.unlock();
        sx = e.clientX; sy = e.clientY; ex = el._x; ey = el._y; moved = false;
        el.style.transition = '';
        el.classList.add('dragging');
        if (o.start) o.start();
      });
      sess.on(el, 'pointermove', e => {
        if (e.pointerId !== id) return;
        const dx = e.clientX - sx, dy = e.clientY - sy;
        if (Math.hypot(dx, dy) > 10) moved = true;
        U.place(el, ex + dx, ey + dy);
      });
      const up = e => {
        if (e.pointerId !== id) return;
        id = null;
        el.classList.remove('dragging');
        if (!moved) { U.place(el, ex, ey); if (o.tap) o.tap(); return; }
        if (!(o.drop && o.drop(el._x, el._y))) U.glide(el, el._hx, el._hy, 420);
      };
      sess.on(el, 'pointerup', up);
      sess.on(el, 'pointercancel', up);
    },

    burst(parent, x, y, n, colors) {
      colors = colors || ['#ffd23f', '#ff6f91', '#4fc3f7', '#8bc34a', '#ff9f43', '#b388ff'];
      for (let i = 0; i < (n || 12); i++) {
        const p = U.el('div', 'spark');
        const a = Math.random() * Math.PI * 2, d = U.rand(60, 150);
        p.style.left = x + 'px'; p.style.top = y + 'px';
        p.style.setProperty('--dx', Math.cos(a) * d + 'px');
        p.style.setProperty('--dy', Math.sin(a) * d + 'px');
        p.style.background = U.pick(colors);
        if (i % 3 === 0) p.classList.add('star');
        parent.appendChild(p);
        setTimeout(() => p.remove(), 900);
      }
    },
    confetti(parent) {
      const W = parent.clientWidth;
      for (let i = 0; i < 46; i++) {
        const p = U.el('div', 'confetti');
        p.style.left = U.rand(0, W) + 'px';
        p.style.background = U.pick(['#ffd23f', '#ff6f91', '#4fc3f7', '#8bc34a', '#ff9f43', '#b388ff']);
        p.style.animationDelay = U.rand(0, 0.6) + 's';
        p.style.animationDuration = U.rand(1.6, 2.6) + 's';
        p.style.setProperty('--r', U.randi(-540, 540) + 'deg');
        parent.appendChild(p);
        setTimeout(() => p.remove(), 3400);
      }
    },
    // run fn after ms with no touches on the stage (gentle hints for little ones)
    idle(sess, stage, ms, fn) {
      let t = 0;
      const arm = () => { clearTimeout(t); t = sess.wait(ms, () => { fn(); arm(); }); };
      sess.on(stage, 'pointerdown', arm);
      arm();
    },
    restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); },
    praise() {
      SFX.say(U.pick(['¡Muy bien!', '¡Bravo!', '¡Lo lograste!', '¡Súper!', '¡Genial, ' + KID + '!', '¡Increíble, ' + KID + '!', '¡Hurra!']));
    }
  };

  // A Session owns every timer, loop and listener of one game run, so leaving cleans up everything.
  class Session {
    constructor() { this.alive = true; this.timers = []; this.raf = 0; this.offs = []; }
    wait(ms, fn) { const t = setTimeout(() => { if (this.alive) fn(); }, ms); this.timers.push(t); return t; }
    loop(fn) {
      let last = performance.now();
      const step = t => {
        if (!this.alive) return;
        const dt = Math.min(0.05, (t - last) / 1000); last = t;
        fn(dt, t);
        this.raf = requestAnimationFrame(step);
      };
      this.raf = requestAnimationFrame(step);
    }
    on(target, ev, fn, opt) { target.addEventListener(ev, fn, opt); this.offs.push(() => target.removeEventListener(ev, fn, opt)); }
    end() {
      this.alive = false;
      this.timers.forEach(clearTimeout);
      cancelAnimationFrame(this.raf);
      this.offs.forEach(f => f());
    }
  }

  // ---- app shell ------------------------------------------------------------
  const GAMES = [];
  let current = null, sess = null;
  const $ = s => document.querySelector(s);

  const App = {
    register(g) { GAMES.push(g); },
    open(id) {
      const g = GAMES.find(x => x.id === id);
      if (!g) return;
      SFX.unlock();
      $('#home').classList.add('hidden');
      $('#game').classList.remove('hidden');
      $('#game').dataset.game = id;
      current = g;
      if (g.quiet) Music.hold(true);
      App.restart();
      history.pushState({ game: id }, '');
    },
    restart() {
      if (sess) sess.end();
      const stage = $('#stage');
      stage.innerHTML = '';
      stage.className = 'stage stage-' + current.id;
      sess = new Session();
      current.start(stage, sess);
    },
    close(fromPop) {
      if (sess) sess.end();
      if (current && current.quiet) Music.hold(false);
      sess = null; current = null;
      $('#stage').innerHTML = '';
      $('#game').classList.add('hidden');
      $('#home').classList.remove('hidden');
      buildHome();
      if (!fromPop && history.state && history.state.game) history.back();
    }
  };

  function buildDiffs() {
    const row = $('#diffs');
    row.innerHTML = '<span class="diff-label">Dificultad</span>';
    DIFFS.forEach(d => {
      const b = U.el('button', 'diff' + (diff().id === d.id ? ' on' : ''), `<span class="diff-pic">${Dino.svg(d.dino)}</span>${d.name}`);
      b.setAttribute('aria-pressed', diff().id === d.id);
      b.addEventListener('click', () => {
        SFX.unlock(); SFX.pop();
        U.setDiff(d.id);
        buildDiffs(); buildHome();
      });
      row.appendChild(b);
    });
  }

  function buildHome() {
    const grid = $('#tiles');
    grid.innerHTML = '';
    GAMES.forEach(g => {
      const b = U.el('button', 'tile');
      b.style.setProperty('--tc', g.color);
      b.setAttribute('aria-label', g.name);
      const badge = g.noLevels ? '' : `<span class="lv">Nivel ${U.level(g.id) + 1}</span>`;
      b.innerHTML = `<div class="tile-art">${g.art()}</div><span class="tile-name">${g.name}</span>${badge}`;
      b.addEventListener('click', () => { SFX.unlock(); Music.start(); SFX.pop(); SFX.say(g.say || g.name); App.open(g.id); });
      grid.appendChild(b);
    });
    const hero = $('#hero');
    hero.innerHTML = ['pachycephalosaurus', 'triceratops', 'brachiosaurus'].map(id => `<div class="hero-dino" data-id="${id}">${Dino.svg(id)}</div>`).join('');
    hero.querySelectorAll('.hero-dino').forEach(h => h.addEventListener('click', () => {
      const d = Dino.BY[h.dataset.id];
      SFX.unlock(); Music.start(); SFX.roar(); setTimeout(() => SFX.say(d.say), 500);
      h.classList.remove('bounce'); void h.offsetWidth; h.classList.add('bounce');
    }));
  }

  function setMuteIcon() {
    $('#muteBtn').classList.toggle('off', SFX.muted);
    $('#muteBtn').setAttribute('aria-label', SFX.muted ? 'Sonido apagado' : 'Sonido encendido');
    $('#musicBtn').classList.toggle('off', !Music.on);
    $('#musicBtn').setAttribute('aria-label', Music.on ? 'Música encendida' : 'Música apagada');
  }

  window.addEventListener('DOMContentLoaded', () => {
    buildDiffs();
    buildHome();
    setMuteIcon();
    $('#muteBtn').addEventListener('click', () => { SFX.toggleMute(); if (SFX.muted) Music.stop(); else Music.start(); setMuteIcon(); SFX.pop(); });
    $('#musicBtn').addEventListener('click', () => { SFX.unlock(); Music.toggle(); setMuteIcon(); });
    // music starts with the first touch anywhere (browsers block sound before that)
    document.addEventListener('pointerdown', () => { SFX.unlock(); Music.start(); }, { once: true });
    document.addEventListener('visibilitychange', () => { if (document.hidden) Music.stop(); else Music.start(); });
    $('#homeBtn').addEventListener('click', () => { SFX.pop(); App.close(); });
    window.addEventListener('popstate', () => { if (current) App.close(true); });
    let rt = 0;
    window.addEventListener('resize', () => {
      clearTimeout(rt);
      rt = setTimeout(() => { if (current && !current.keepOnResize) App.restart(); else if (current && current.resize) current.resize(); }, 300);
    });
    // no pinch-zoom / double-tap zoom / long-press menus while little hands play
    document.addEventListener('gesturestart', e => e.preventDefault());
    document.addEventListener('contextmenu', e => e.preventDefault());
    document.addEventListener('dblclick', e => e.preventDefault(), { passive: false });
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
  });

  window.U = U;
  window.App = App;
})();
