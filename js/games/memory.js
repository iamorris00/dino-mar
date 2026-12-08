/* Parejas: flip two cards; matching dinos stay face up. Pairs grow with the level. */
(function () {
  'use strict';
  const OL = '#2b2340';
  const PAIRS = [2, 2, 3, 3, 4, 4, 5, 6, 6, 8];
  const PRINT = `<svg viewBox="0 0 60 60"><g fill="#ffffffcc"><ellipse cx="30" cy="38" rx="11" ry="13"/><ellipse cx="15" cy="20" rx="5" ry="8" transform="rotate(-25 15 20)"/><ellipse cx="30" cy="13" rx="5" ry="8"/><ellipse cx="45" cy="20" rx="5" ry="8" transform="rotate(25 45 20)"/></g></svg>`;
  let introDone = false;

  App.register({
    id: 'memory', name: 'Parejas', say: '¡Parejas!', color: '#ffd59e',
    art: () => `<div class="ta mcard-art" style="left:6%;top:12%;width:26%;height:76%">${PRINT}</div>
      <div class="ta mcard-art up" style="left:37%;top:12%;width:26%;height:76%">${Dino.svg('triceratops')}</div>
      <div class="ta mcard-art up" style="left:68%;top:12%;width:26%;height:76%">${Dino.svg('triceratops')}</div>`,
    start(stage, sess) {
      const W = stage.clientWidth, H = stage.clientHeight;
      const round = U.level('memory');
      const pairs = Math.min(PAIRS[Math.min(round, PAIRS.length - 1)], W * H < 500000 ? 6 : 8);
      const n = pairs * 2;
      // choose the grid that makes the cards biggest
      const aw = W * 0.94, ah = H - 90, top = 76;
      let best = null;
      for (let c = 2; c <= n; c++) {
        const r = Math.ceil(n / c), size = Math.min(aw / c, ah / r / 1.15) * 0.9;
        if (!best || size > best.size) best = { c, r, size };
      }
      const { c: cols, r: rows, size } = best, ch = size * 1.15;
      const dinos = U.distinctDinos(pairs, Dino.LIST);
      const deck = U.shuffle(dinos.concat(dinos));
      const cards = deck.map((d, i) => {
        const row = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, n - row * cols);
        const el = U.el('button', 'mcard', `<div class="face back">${PRINT}</div><div class="face front">${Dino.svg(d.id)}</div>`);
        el.setAttribute('aria-label', 'Carta');
        el.style.setProperty('--bk', ['#ff9f43', '#4fa3e0', '#9be15d', '#a979ff'][round % 4]);
        U.size(el, size, ch);
        U.place(el, W / 2 + (col - (inRow - 1) / 2) * (aw / cols), top + (ah / rows) * (row + 0.5));
        el._d = d;
        stage.appendChild(el);
        return el;
      });

      let open = [], busy = true, found = 0;
      const flip = (el, up) => {
        el.classList.add('turning');
        sess.wait(140, () => { el.classList.toggle('up', up); el.classList.remove('turning'); });
      };
      // little ones get a peek at all the cards first
      const peek = round < 4 ? 2200 : round < 7 ? 1200 : 0;
      if (peek) { cards.forEach(c => c.classList.add('up')); sess.wait(peek, () => cards.forEach(c => flip(c, false))); }
      sess.wait(peek + 300, () => { busy = false; });

      cards.forEach(el => sess.on(el, 'click', () => {
        SFX.unlock();
        if (busy || el._open || el.classList.contains('up')) return;
        el._open = true;
        SFX.flip(); flip(el, true);
        open.push(el);
        if (open.length < 2) return;
        busy = true;
        const [a, b] = open; open = [];
        if (a._d === b._d) {
          sess.wait(450, () => {
            a.classList.add('matched'); b.classList.add('matched');
            SFX.good(); SFX.say(a._d.say);
            U.burst(stage, a._x, a._y, 10); U.burst(stage, b._x, b._y, 10);
            busy = false;
            if (++found === pairs) finish();
          });
        } else {
          sess.wait(1000, () => { SFX.boing(); a._open = b._open = false; flip(a, false); flip(b, false); sess.wait(300, () => { busy = false; }); });
        }
      }));

      function finish() {
        sess.wait(700, () => {
          SFX.win(); U.praise(); U.confetti(stage);
          cards.forEach(c => c.querySelector('.front .dino').classList.add('dance'));
          sess.wait(900, () => U.award(stage, sess));
          U.levelUp('memory');
          sess.wait(4200, () => App.restart());
        });
      }
      if (!introDone) { introDone = true; sess.wait(500, () => SFX.say('¡Busca las parejas!')); }
    }
  });
})();
