/* Dino Puzzle: drag 2, 3 or 4 pieces into the dino outline; the dino comes alive. */
(function () {
  'use strict';
  const ORDER = ['triceratops', 'pachycephalosaurus', 'brachiosaurus', 'trex', 'stegosaurus', 'spinosaurus', 'parasaurolophus',
    'ankylosaurus', 'pteranodon', 'styracosaurus', 'diplodocus', 'velociraptor', 'dilophosaurus', 'plesiosaurus', 'kentrosaurus', 'corythosaurus'];
  // all other dinos follow the favourites, so the puzzle never runs out
  const ALL = ORDER.concat(Dino.LIST.map(d => d.id).filter(id => !ORDER.includes(id)));
  // pieces per level as [columns, rows]: 2 → 3 → 4 → 6 → 8 → 9 (then 9 forever, with new dinos)
  const GRIDS = [[2, 1], [2, 1], [3, 1], [3, 1], [2, 2], [2, 2], [3, 2], [3, 2], [4, 2], [3, 3]];
  let introDone = false;

  App.register({
    id: 'puzzle', name: 'Puzle de dinos', say: '¡Puzle de dinos!', color: '#c7a6ff',
    art: () => `<div class="ta" style="left:4%;top:8%;width:60%;height:84%;clip-path:inset(0 50% 0 0)">${Dino.svg('triceratops')}</div>
      <div class="ta" style="left:38%;top:2%;width:60%;height:84%;clip-path:inset(0 0 0 50%)">${Dino.svg('triceratops')}</div>`,
    start(stage, sess) {
      const W = stage.clientWidth, H = stage.clientHeight, land = W > H * 1.1;
      // target area + where loose pieces wait
      const round = U.level('puzzle');
      const [cols, rows] = GRIDS[Math.min(round, GRIDS.length - 1)], k = cols * rows;
      const d = Dino.BY[ALL[round % ALL.length]];
      let TW, cx, cy, area;
      if (land) {
        TW = Math.min(W * (k >= 6 ? 0.42 : 0.46), H * 0.72 * 260 / 196);
        cx = W - TW / 2 - W * 0.04; cy = H * 0.54;
        area = [W * 0.03, H * 0.16, cx - TW / 2 - W * 0.03, H * 0.97];
      } else {
        TW = Math.min(W * 0.86, H * 0.4 * 260 / 196);
        cx = W / 2; cy = H * 0.12 + TW * 196 / 260 / 2 + 20;
        area = [W * 0.04, cy + TW * 196 / 260 / 2 + 24, W * 0.96, H * 0.97];
      }
      const TH = TW * 196 / 260;
      const ghost = U.el('div', 'ghost', Dino.svg(d.id));
      U.size(ghost, TW, TH); U.place(ghost, cx, cy);
      stage.appendChild(ghost);

      const cuts = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) cuts.push([c / cols, r / rows, (c + 1) / cols, (r + 1) / rows]);
      const spots = [];
      for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
        spots.push([area[0] + (area[2] - area[0]) * (c + 0.5) / cols, area[1] + (area[3] - area[1]) * (r + 0.5) / rows]);
      }
      let order = U.shuffle(spots.map((_, i) => i));
      if (order.every((v, i) => v === i)) order = order.reverse();
      let placed = 0;
      const pieces = cuts.map((c, i) => {
        const [x0, y0, x1, y1] = c;
        const p = U.el('div', 'drag piece', `<div class="inner">${Dino.svg(d.id)}</div>`);
        p.firstChild.style.clipPath = `inset(${y0 * 100}% ${(1 - x1) * 100}% ${(1 - y1) * 100}% ${x0 * 100}% round 10px)`;
        U.size(p, TW, TH);
        // centre of the visible part relative to the piece centre
        const ox = ((x0 + x1) / 2 - 0.5) * TW, oy = ((y0 + y1) / 2 - 0.5) * TH;
        // the element box is the whole dino, so only the visible part should catch touches
        p.style.pointerEvents = 'none';
        p.firstChild.style.pointerEvents = 'auto';
        const [sx, sy] = spots[order[i]];
        const j = rows > 1 ? 0 : 10;
        U.home(p, sx - ox + U.rand(-j, j), sy - oy + U.rand(-j, j));
        stage.appendChild(p);
        dragInner(p, () => {
          if (U.dist(p._x, p._y, cx, cy) > TW * 0.2) return false;
          U.glide(p, cx, cy, 200);
          p.classList.add('done');
          SFX.good();
          U.burst(stage, cx + ox, cy + oy, 10);
          p.classList.add('placed');
          if (++placed === k) finish();
          return true;
        });
        return p;
      });

      // drag listener sits on the visible part, moves the whole piece
      function dragInner(p, drop) {
        const inner = p.firstChild;
        let id = null, sx = 0, sy = 0, ex = 0, ey = 0;
        sess.on(inner, 'pointerdown', e => {
          if (id !== null || p.classList.contains('done')) return;
          e.preventDefault(); SFX.unlock();
          id = e.pointerId;
          try { inner.setPointerCapture(id); } catch (_) { /* ignore */ }
          sx = e.clientX; sy = e.clientY; ex = p._x; ey = p._y;
          p.style.transition = '';
          p.classList.add('dragging');
        });
        sess.on(inner, 'pointermove', e => { if (e.pointerId === id) U.place(p, ex + e.clientX - sx, ey + e.clientY - sy); });
        const up = e => {
          if (e.pointerId !== id) return;
          id = null; p.classList.remove('dragging');
          if (!drop()) U.glide(p, p._hx, p._hy, 420);
        };
        sess.on(inner, 'pointerup', up);
        sess.on(inner, 'pointercancel', up);
      }

      function finish() {
        sess.wait(500, () => {
          pieces.forEach(p => p.remove());
          ghost.style.visibility = 'hidden';
          const whole = U.el('div', 'whole walk', Dino.svg(d.id));
          U.size(whole, TW, TH); U.place(whole, cx, cy);
          stage.appendChild(whole);
          SFX.roar();
          sess.wait(600, () => { SFX.say(d.say + '!'); SFX.win(); U.confetti(stage); });
          sess.wait(1300, () => U.award(stage, sess));
          sess.wait(1400, () => { whole.classList.add('walkaway'); whole.style.transform = `translateX(${W}px)`; });
          U.levelUp('puzzle');
          sess.wait(4400, () => App.restart());
        });
      }

      U.idle(sess, stage, 9000, () => {
        const p = pieces.find(x => !x.classList.contains('done'));
        if (p) U.restart(p.firstChild, 'pulse');
      });
      if (!introDone) { introDone = true; sess.wait(600, () => SFX.say('¡Arma el dino!')); }
    }
  });
})();
