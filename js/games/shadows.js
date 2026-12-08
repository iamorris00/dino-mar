/* Shadow Match: drag each dino onto its shadow. */
(function () {
  'use strict';
  let introDone = false;

  App.register({
    id: 'shadows', name: 'Sombras', say: '¡Sombras!', color: '#7ec8f2',
    art: () => `<div class="ta shadow" style="left:2%;top:4%;width:62%;height:62%">${Dino.svg('stegosaurus')}</div>
                <div class="ta" style="right:2%;bottom:2%;width:62%;height:62%">${Dino.svg('stegosaurus')}</div>`,
    start(stage, sess) {
      const W = stage.clientWidth, H = stage.clientHeight;
      const round = U.level('shadows');
      // 2 → 3 → 4 → 5 dinos; from level 8 the shadows come more and more often from one family (they look alike)
      const n = Math.min(round < 2 ? 2 : round < 5 ? 3 : round < 9 ? 4 : 5, W > H ? 5 : 4);
      const dinos = round >= 7 && Math.random() < Math.min(0.85, (round - 5) * 0.15) ? U.similarDinos(n) : U.distinctDinos(n);
      // landscape: one row each; portrait: two columns so dinos stay big
      const cols = W > H ? n : Math.min(n, 2), rows = Math.ceil(n / cols);
      const regionH = H * 0.42;
      const w = Math.min(W / cols * 0.8, regionH / rows * 0.82 * 260 / 196, 330), h = w * 196 / 260;
      const spot = (i, y0) => {
        const row = Math.floor(i / cols), inRow = Math.min(cols, n - row * cols);
        return [W * ((i % cols) + 0.5) / inRow, y0 + regionH * (row + 0.5) / rows];
      };
      const slots = dinos.map((d, i) => {
        const s = U.el('div', 'slot', `<div class="ring"></div><div class="shadow" style="width:100%;height:100%">${Dino.svg(d.id)}</div>`);
        U.size(s, w, h); U.place(s, ...spot(i, H * 0.08));
        s._id = d.id;
        stage.appendChild(s);
        return s;
      });
      let matched = 0;
      const order = U.shuffle(dinos);
      if (n > 1 && order.every((d, i) => d === dinos[i])) order.push(order.shift());
      const pieces = order.map((d, i) => {
        const p = U.el('div', 'drag piece', Dino.svg(d.id));
        U.size(p, w * 0.92, h * 0.92); U.home(p, ...spot(i, H * 0.54));
        p._id = d.id;
        stage.appendChild(p);
        U.drag(p, sess, {
          tap() { SFX.say(d.say); U.restart(p.firstChild, 'wiggle'); },
          drop(x, y) {
            const slot = slots.filter(s => !s.classList.contains('filled'))
              .map(s => ({ s, dd: U.dist(x, y, s._x, s._y) }))
              .sort((a, b) => a.dd - b.dd)[0];
            if (!slot || slot.dd > w * 0.65) return false;
            if (slot.s._id !== d.id) { SFX.boing(); U.restart(slot.s, 'wiggle'); return false; }
            U.glide(p, slot.s._x, slot.s._y, 250);
            p.classList.add('done');
            slot.s.classList.add('filled');
            slot.s.querySelector('.shadow').classList.remove('shadow');
            slot.s.querySelector('.dino').style.visibility = 'hidden';
            SFX.good(); SFX.say(d.say);
            U.burst(stage, slot.s._x, slot.s._y, 14);
            sess.wait(260, () => U.restart(p.firstChild, 'bounce'));
            if (++matched === n) finish();
            return true;
          }
        });
        return p;
      });

      function finish() {
        sess.wait(1100, () => {
          SFX.win(); U.praise(); U.confetti(stage); U.award(stage, sess);
          pieces.forEach(p => p.firstChild.classList.add('dance'));
          U.levelUp('shadows');
          sess.wait(3200, () => App.restart());
        });
      }

      U.idle(sess, stage, 9000, () => {
        const p = pieces.find(x => !x.classList.contains('done'));
        if (!p) return;
        U.restart(p.firstChild, 'pulse');
        U.restart(slots.find(s => s._id === p._id), 'glow');
      });

      if (!introDone) { introDone = true; sess.wait(600, () => SFX.say('¡Pon cada dino en su sombra!')); }
    }
  });
})();
