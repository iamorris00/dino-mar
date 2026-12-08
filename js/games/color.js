/* Colorear: pick a colour, tap a part of the dino (body, belly, frill/plates, spots) to fill it.
   Each dino keeps its colours on the device. */
(function () {
  'use strict';
  const COLORS = ['#ff5a5f', '#ff9f43', '#ffd23f', '#9be15d', '#3fb950', '#26c6da', '#4fa3e0', '#3d5afe', '#a979ff', '#ff7eb6', '#a1683a', '#9aa1ab', '#ffffff'];
  const FAV = ['triceratops', 'pachycephalosaurus', 'brachiosaurus', 'stegosaurus', 'trex', 'spinosaurus', 'parasaurolophus'];
  const ORDER = FAV.concat(Dino.LIST.map(d => d.id).filter(id => !FAV.includes(id)));
  const ARROW = d => `<svg viewBox="0 0 32 32"><path d="${d}" fill="#ffd23f" stroke="#2b2340" stroke-width="3" stroke-linejoin="round"/></svg>`;
  const CHECK = '<svg viewBox="0 0 32 32"><path d="M6 17l7 7L26 9" fill="none" stroke="#2b2340" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const load = (k, dflt) => { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? dflt : v; } catch (e) { return dflt; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* no storage: still playable */ } };
  let introDone = false;
  const rewarded = new Set(); // one sticker per coloured dino, for as long as the app is open

  App.register({
    id: 'color', name: 'Colorear', say: '¡A colorear!', color: '#ff9fb8', keepOnResize: true, noLevels: true,
    art: () => `<div class="ta" style="left:2%;top:6%;width:70%;height:86%">${Dino.paintable('stegosaurus')}</div>
      <div class="ta" style="right:6%;top:10%;width:20%;height:80%"><svg viewBox="0 0 40 120"><circle cx="20" cy="18" r="13" fill="#ff5a5f" stroke="#2b2340" stroke-width="4"/><circle cx="20" cy="56" r="13" fill="#ffd23f" stroke="#2b2340" stroke-width="4"/><circle cx="20" cy="94" r="13" fill="#4fa3e0" stroke="#2b2340" stroke-width="4"/></svg></div>`,
    start(stage, sess) {
      let at = load('dm-paint-at', 0) % ORDER.length, color = COLORS[2];
      const book = load('dm-paint', {});
      let paintedSinceWin = new Set();

      const wrap = U.el('div', 'color-wrap', `
        <div class="paper"><div class="nm"></div><div class="canvas"></div>
          <div class="paper-nav">
            <button class="icon-btn prev" aria-label="Dino anterior">${ARROW('M20 5 8 16l12 11z')}</button>
            <button class="icon-btn done" aria-label="¡Terminado!">${CHECK}</button>
            <button class="icon-btn next" aria-label="Dino siguiente">${ARROW('M12 5l12 11-12 11z')}</button>
          </div></div>
        <div class="palette" role="radiogroup" aria-label="Colores"></div>`);
      stage.appendChild(wrap);
      const canvas = wrap.querySelector('.canvas'), nm = wrap.querySelector('.nm'), pal = wrap.querySelector('.palette');

      COLORS.forEach(c => {
        const b = U.el('button', 'swatch' + (c === color ? ' on' : '') + (c === '#ffffff' ? ' eraser' : ''));
        b.style.background = c;
        b.setAttribute('role', 'radio');
        b.setAttribute('aria-label', c === '#ffffff' ? 'Blanco' : 'Color');
        sess.on(b, 'click', () => {
          color = c; SFX.tap();
          pal.querySelectorAll('.swatch').forEach(x => x.classList.toggle('on', x === b));
        });
        pal.appendChild(b);
      });

      const paintRegion = (r, col) => canvas.querySelectorAll(`[data-r="${r}"]`).forEach(el => el.setAttribute(el.dataset.k, Dino.shade(col, +el.dataset.a)));
      function show() {
        const id = ORDER[at], d = Dino.BY[id];
        canvas.innerHTML = Dino.paintable(id);
        nm.textContent = d.name;
        Object.entries(book[id] || {}).forEach(([r, col]) => paintRegion(r, col));
        paintedSinceWin = new Set();
        save('dm-paint-at', at);
      }
      show();

      sess.on(canvas, 'pointerdown', e => {
        const t = e.target.closest && e.target.closest('[data-r]');
        if (!t) return;
        e.preventDefault(); SFX.unlock();
        const id = ORDER[at], r = t.dataset.r;
        paintRegion(r, color);
        (book[id] = book[id] || {})[r] = color;
        save('dm-paint', book);
        paintedSinceWin.add(r);
        SFX.paint();
        U.burst(stage, e.clientX, e.clientY, 8, [color, '#fff']);
      });
      const go = dir => { at = (at + dir + ORDER.length) % ORDER.length; SFX.pop(); show(); U.restart(canvas.firstChild, 'bounce'); SFX.say(Dino.BY[ORDER[at]].say); };
      sess.on(wrap.querySelector('.prev'), 'click', () => go(-1));
      sess.on(wrap.querySelector('.next'), 'click', () => go(1));
      sess.on(wrap.querySelector('.done'), 'click', () => {
        const dino = canvas.firstChild;
        dino.classList.remove('dance'); void dino.getBoundingClientRect(); dino.classList.add('dance');
        SFX.roar(); SFX.say('¡Qué bonito! ' + Dino.BY[ORDER[at]].say);
        if (paintedSinceWin.size >= 2 && !rewarded.has(ORDER[at])) {
          rewarded.add(ORDER[at]);
          SFX.win(); U.confetti(stage);
          sess.wait(900, () => U.award(stage, sess));
          paintedSinceWin = new Set();
        }
        sess.wait(2600, () => dino.classList.remove('dance'));
      });
      if (!introDone) { introDone = true; sess.wait(500, () => SFX.say('¡Elige un color y toca el dino!')); }
    }
  });
})();
