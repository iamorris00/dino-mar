/* Escondite: dinos hide behind bushes, rocks and logs. Tap to look; find them all. */
(function () {
  'use strict';
  const OL = '#2b2340';
  const COVERS = [
    `<svg viewBox="0 0 120 90"><g stroke="${OL}" stroke-width="5" stroke-linejoin="round"><path d="M8 86 Q0 58 22 50 Q22 22 50 24 Q62 4 84 20 Q112 18 108 48 Q122 62 112 86Z" fill="#4fae4f"/></g><path d="M30 46 Q38 38 48 42 M70 34 Q80 30 88 38 M58 62 Q66 56 76 60" stroke="#7fd36a" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="34" cy="66" r="5" fill="#e9435a" stroke="${OL}" stroke-width="2.5"/><circle cx="90" cy="58" r="5" fill="#e9435a" stroke="${OL}" stroke-width="2.5"/></svg>`,
    `<svg viewBox="0 0 120 90"><path d="M6 86 L10 46 L34 18 L70 10 L102 28 L116 60 L112 86Z" fill="#9aa1ab" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><path d="M30 36 L56 24 M84 32 L100 58 M36 66 L60 56 L72 72" stroke="#c9ced6" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`,
    `<svg viewBox="0 0 120 90"><rect x="4" y="44" width="112" height="42" rx="21" fill="#b07842" stroke="${OL}" stroke-width="5"/><ellipse cx="104" cy="65" rx="11" ry="19" fill="#d9a464" stroke="${OL}" stroke-width="4"/><ellipse cx="104" cy="65" rx="5" ry="9" fill="none" stroke="#8a5a2b" stroke-width="3"/><path d="M20 58 H70 M30 72 H86" stroke="#8a5a2b" stroke-width="4" stroke-linecap="round"/><path d="M40 46 Q44 30 56 30 Q52 40 48 46" fill="#6cc04a" stroke="${OL}" stroke-width="3"/></svg>`,
    `<svg viewBox="0 0 120 90"><g stroke="${OL}" stroke-width="12" fill="none" stroke-linecap="round"><path d="M60 88 C56 60 36 34 10 22 M60 88 C62 56 66 30 58 4 M60 88 C66 60 86 36 112 26 M60 88 C48 70 30 62 4 60 M60 88 C74 70 92 64 116 64"/></g><g stroke="#3faa5a" stroke-width="6" fill="none" stroke-linecap="round"><path d="M60 88 C56 60 36 34 10 22 M60 88 C62 56 66 30 58 4 M60 88 C66 60 86 36 112 26 M60 88 C48 70 30 62 4 60 M60 88 C74 70 92 64 116 64"/></g></svg>`
  ];
  const BUTTERFLY = `<svg viewBox="0 0 40 30"><g stroke="${OL}" stroke-width="2.5"><path d="M20 15 C10 -2 0 6 6 15 C0 24 10 30 20 15Z" fill="#ff9fb8"/><path d="M20 15 C30 -2 40 6 34 15 C40 24 30 30 20 15Z" fill="#ffd23f"/></g><path d="M20 8 V24" stroke="${OL}" stroke-width="3" stroke-linecap="round"/></svg>`;
  let introDone = false;

  App.register({
    id: 'hide', name: 'Escondite', say: '¡Escondite!', color: '#bfe8a0',
    art: () => `<div class="ta" style="left:24%;top:6%;width:60%;height:66%">${Dino.svg('triceratops')}</div>
      <div class="ta" style="left:10%;top:36%;width:80%;height:62%">${COVERS[0]}</div>`,
    start(stage, sess) {
      const W = stage.clientWidth, H = stage.clientHeight, land = W > H;
      const round = U.level('hide');
      const spots = Math.min(5 + round, land ? 10 : 9);
      const hidden = Math.min(2 + Math.floor(round / 2), 5, spots - 1);
      const cols = land ? Math.min(5, Math.ceil(spots / 2)) : (spots <= 6 ? 2 : 3), rows = Math.ceil(spots / cols);
      const y0 = H * 0.3, ah = H * 0.66, cw = W * 0.94 / cols, rh = ah / rows;
      const sw = Math.min(cw * 0.92, rh * 1.15), sh = sw * 0.75;
      const dinos = U.distinctDinos(hidden, Dino.LAND);
      const who = U.shuffle(Array.from({ length: spots }, (_, i) => i < hidden ? dinos[i] : null));
      // tray of dinos to find
      const tray = U.el('div', 'tray', dinos.map(d => `<span class="slot-d shadow" data-id="${d.id}">${Dino.svg(d.id)}</span>`).join(''));
      stage.appendChild(tray);
      let found = 0;
      const items = who.map((d, i) => {
        const row = Math.floor(i / cols), col = i % cols, inRow = Math.min(cols, spots - row * cols);
        const x = W / 2 + (col - (inRow - 1) / 2) * cw + U.rand(-cw * 0.06, cw * 0.06);
        const y = y0 + rh * (row + 0.62) + U.rand(-rh * 0.06, rh * 0.06);
        const cover = U.el('div', 'cover', COVERS[(i + round) % COVERS.length]);
        U.size(cover, sw, sh); U.place(cover, x, y);
        cover.style.zIndex = 10 + row * 2;
        stage.appendChild(cover);
        const it = { d, cover, open: false };
        if (d) {
          // smaller dinos hide completely; on easy levels the tail peeks out
          const dw = sw * (round < 3 ? 0.95 : 0.78), dh = dw * 196 / 260;
          const el = U.el('div', 'hider' + (round < 3 ? ' peek' : ''), Dino.svg(d.id));
          U.size(el, dw, dh); U.place(el, x - (round < 3 ? sw * 0.12 : 0), y + sh / 2 - dh / 2 - sh * 0.12);
          el.style.zIndex = 9 + row * 2;
          stage.appendChild(el);
          it.el = el;
        }
        sess.on(cover, 'pointerdown', e => { e.preventDefault(); SFX.unlock(); look(it); });
        return it;
      });

      function look(it) {
        U.restart(it.cover, 'wiggle');
        SFX.rustle();
        if (!it.d) {
          const b = U.el('div', 'butterfly', BUTTERFLY);
          U.size(b, 44, 34); U.place(b, it.cover._x, it.cover._y - it.cover._h * 0.3);
          b.style.setProperty('--dx', U.rand(-120, 120) + 'px');
          stage.appendChild(b);
          setTimeout(() => b.remove(), 1600);
          return;
        }
        if (it.open) { SFX.say(it.d.say); U.restart(it.el.firstChild, 'bounce'); return; }
        it.open = true;
        it.el.classList.add('found');
        sess.wait(250, () => { SFX.roar(); });
        sess.wait(700, () => SFX.say('¡' + it.d.say + '!'));
        U.burst(stage, it.cover._x, it.cover._y - it.cover._h, 12);
        const s = tray.querySelector(`[data-id="${it.d.id}"]`);
        s.classList.remove('shadow'); U.restart(s, 'bounce');
        if (++found === hidden) finish();
      }

      function finish() {
        sess.wait(1300, () => {
          SFX.win(); U.praise(); U.confetti(stage);
          items.forEach(it => it.el && it.el.firstChild.classList.add('dance'));
          sess.wait(900, () => U.award(stage, sess));
          U.levelUp('hide');
          sess.wait(4300, () => App.restart());
        });
      }

      U.idle(sess, stage, 7000, () => {
        const it = items.find(x => x.d && !x.open);
        if (it) { U.restart(it.cover, 'wiggle'); SFX.rustle(); }
      });
      if (!introDone) { introDone = true; sess.wait(500, () => SFX.say('¿Dónde están los dinos? ¡Búscalos!')); }
    }
  });
})();
