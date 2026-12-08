/* Dino Book: every dino, tap to hear its name and see it big. */
(function () {
  'use strict';
  const ARROW = d => `<svg viewBox="0 0 32 32"><path d="${d}" fill="#ffd23f" stroke="#2b2340" stroke-width="3" stroke-linejoin="round"/></svg>`;

  App.register({
    id: 'book', name: 'Libro de dinos', say: '¡Libro de dinos!', color: '#ffe08a', keepOnResize: true, noLevels: true,
    art: () => `<div class="ta" style="left:0;top:0;width:52%;height:52%">${Dino.svg('spinosaurus')}</div>
      <div class="ta" style="left:48%;top:0;width:52%;height:52%">${Dino.svg('ankylosaurus')}</div>
      <div class="ta" style="left:0;top:48%;width:52%;height:52%">${Dino.svg('parasaurolophus')}</div>
      <div class="ta" style="left:48%;top:48%;width:52%;height:52%">${Dino.svg('pteranodon')}</div>`,
    start(stage, sess) {
      const grid = U.el('div', 'book-grid');
      Dino.LIST.forEach((d, i) => {
        const c = U.el('button', 'card', `<div class="pic">${Dino.svg(d.id)}</div><b>${d.name}</b>`);
        c.style.setProperty('--cc', Dino.shade(d.b, 0.3));
        c.setAttribute('aria-label', d.name);
        c.addEventListener('click', () => open(i));
        grid.appendChild(c);
      });
      stage.appendChild(grid);

      let view = null, at = 0;
      function show(i) {
        at = (i + Dino.LIST.length) % Dino.LIST.length;
        const d = Dino.LIST[at];
        view.querySelector('.big').innerHTML = Dino.svg(d.id);
        view.querySelector('.name').textContent = d.name;
        U.restart(view.querySelector('.big .dino'), 'bounce');
        SFX.pop();
        SFX.say(d.say);
      }
      function open(i) {
        SFX.unlock();
        view = U.el('div', 'viewer', `<div class="big walk"></div><div class="name"></div>
          <div class="row"><button class="icon-btn prev" aria-label="Anterior">${ARROW('M20 5 8 16l12 11z')}</button>
          <button class="icon-btn close" aria-label="Cerrar"><svg viewBox="0 0 32 32"><path d="M8 8l16 16M24 8 8 24" stroke="#2b2340" stroke-width="4" stroke-linecap="round"/></svg></button>
          <button class="icon-btn next" aria-label="Siguiente">${ARROW('M12 5l12 11-12 11z')}</button></div>`);
        stage.appendChild(view);
        view.querySelector('.prev').addEventListener('click', e => { e.stopPropagation(); show(at - 1); });
        view.querySelector('.next').addEventListener('click', e => { e.stopPropagation(); show(at + 1); });
        view.querySelector('.close').addEventListener('click', e => { e.stopPropagation(); view.remove(); view = null; });
        view.querySelector('.big').addEventListener('click', e => {
          e.stopPropagation();
          if (swiped) return;
          SFX.roar();
          U.restart(view.querySelector('.big .dino'), 'wiggle');
          sess.wait(700, () => { if (view) SFX.say(Dino.LIST[at].say); });
        });
        // swipe left/right to browse
        let sx = null, swiped = false;
        view.addEventListener('pointerdown', e => { sx = e.clientX; swiped = false; });
        view.addEventListener('pointerup', e => {
          if (sx === null) return;
          const dx = e.clientX - sx; sx = null;
          if (Math.abs(dx) > 60) { swiped = true; show(at + (dx < 0 ? 1 : -1)); }
        });
        show(i);
      }
      sess.wait(400, () => SFX.say('¡Toca un dino!'));
    }
  });
})();
