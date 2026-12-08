/* Dino Book = sticker album. Won dinos are in colour; the rest are shadows waiting to be won. */
(function () {
  'use strict';
  const ARROW = d => `<svg viewBox="0 0 32 32"><path d="${d}" fill="#ffd23f" stroke="#2b2340" stroke-width="3" stroke-linejoin="round"/></svg>`;

  App.register({
    id: 'book', name: 'Libro de dinos', say: '¡Libro de dinos!', color: '#ffe08a', keepOnResize: true, noLevels: true,
    art: () => `<div class="ta" style="left:0;top:0;width:52%;height:52%">${Dino.svg('spinosaurus')}</div>
      <div class="ta shadow" style="left:48%;top:0;width:52%;height:52%">${Dino.svg('ankylosaurus')}</div>
      <div class="ta" style="left:0;top:48%;width:52%;height:52%">${Dino.svg('parasaurolophus')}</div>
      <div class="ta shadow" style="left:48%;top:48%;width:52%;height:52%">${Dino.svg('pteranodon')}</div>`,
    start(stage, sess) {
      const got = U.stickers();
      const total = Dino.LIST.length;
      const head = U.el('div', 'album-head', `<b>${got.length} / ${total}</b><span class="bar"><i style="width:${got.length / total * 100}%"></i></span>`);
      head.setAttribute('aria-label', `Pegatinas: ${got.length} de ${total}`);
      stage.appendChild(head);
      const grid = U.el('div', 'book-grid');
      Dino.LIST.forEach((d, i) => {
        const have = got.includes(d.id);
        const c = U.el('button', 'card' + (have ? '' : ' locked'), `<div class="pic${have ? '' : ' shadow'}">${Dino.svg(d.id)}</div><b>${have ? d.name : '?'}</b>`);
        c.style.setProperty('--cc', have ? Dino.shade(d.b, 0.3) : '#efe6d2');
        c.setAttribute('aria-label', have ? d.name : 'Dino por descubrir');
        c.addEventListener('click', () => open(i));
        grid.appendChild(c);
      });
      stage.appendChild(grid);

      let view = null, at = 0;
      function show(i) {
        at = (i + total) % total;
        const d = Dino.LIST[at], have = got.includes(d.id);
        const big = view.querySelector('.big');
        big.innerHTML = Dino.svg(d.id);
        big.classList.toggle('shadow', !have);
        view.querySelector('.name').textContent = have ? d.name : '¿Quién será?';
        U.restart(big.querySelector('.dino'), 'bounce');
        SFX.pop();
        SFX.say(have ? d.say : '¡Juega para ganarlo!');
      }
      function open(i) {
        SFX.unlock();
        view = U.el('div', 'viewer', `<div class="big walk"></div><div class="name"></div>
          <div class="row"><button class="icon-btn prev" aria-label="Anterior">${ARROW('M20 5 8 16l12 11z')}</button>
          <button class="icon-btn close" aria-label="Cerrar"><svg viewBox="0 0 32 32"><path d="M8 8l16 16M24 8 8 24" stroke="#2b2340" stroke-width="4" stroke-linecap="round"/></svg></button>
          <button class="icon-btn next" aria-label="Siguiente">${ARROW('M12 5l12 11-12 11z')}</button></div>`);
        stage.appendChild(view);
        let sx = null, swiped = false;
        view.querySelector('.prev').addEventListener('click', e => { e.stopPropagation(); show(at - 1); });
        view.querySelector('.next').addEventListener('click', e => { e.stopPropagation(); show(at + 1); });
        view.querySelector('.close').addEventListener('click', e => { e.stopPropagation(); view.remove(); view = null; });
        view.querySelector('.big').addEventListener('click', e => {
          e.stopPropagation();
          if (swiped || !got.includes(Dino.LIST[at].id)) return;
          SFX.roar();
          U.restart(view.querySelector('.big .dino'), 'wiggle');
          sess.wait(700, () => { if (view) SFX.say(Dino.LIST[at].say); });
        });
        // swipe left/right to browse
        view.addEventListener('pointerdown', e => { sx = e.clientX; swiped = false; });
        view.addEventListener('pointerup', e => {
          if (sx === null) return;
          const dx = e.clientX - sx; sx = null;
          if (Math.abs(dx) > 60) { swiped = true; show(at + (dx < 0 ? 1 : -1)); }
        });
        show(i);
      }
      sess.wait(400, () => SFX.say('¡Tus pegatinas de dinos!'));
    }
  });
})();
