/* Shape Sorter: put each shape in its hole; a dino pops out of the box at the end. */
(function () {
  'use strict';
  function starPath(cx, cy, R, r) {
    let d = '';
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r : R;
      d += (i ? 'L' : 'M') + (cx + rr * Math.cos(a)).toFixed(1) + ' ' + (cy + rr * Math.sin(a)).toFixed(1);
    }
    return d + 'Z';
  }
  const SHAPES = {
    circle: { say: 'círculo rojo', col: '#ff5a5f', d: 'M50 8a42 42 0 1 0 0.01 0Z' },
    square: { say: 'cuadrado azul', col: '#3fa7f5', d: 'M12 12h76v76h-76Z' },
    triangle: { say: 'triángulo amarillo', col: '#ffc93c', d: 'M50 8L93 88H7Z' },
    star: { say: 'estrella verde', col: '#7fd04b', d: starPath(50, 54, 46, 20) },
    heart: { say: 'corazón rosa', col: '#ff7eb6', d: 'M50 90C14 64 4 42 14 26 24 10 44 12 50 30 56 12 76 10 86 26 96 42 86 64 50 90Z' },
    diamond: { say: 'rombo morado', col: '#a979ff', d: 'M50 4L90 50L50 96L10 50Z' },
    oval: { say: 'óvalo naranja', col: '#ff9f43', d: 'M50 22a44 28 0 1 0 0.01 0Z' },
    moon: { say: 'luna celeste', col: '#5ccfee', d: 'M62 6A44 44 0 1 0 94 70A36 36 0 1 1 62 6Z' },
    pentagon: { say: 'pentágono turquesa', col: '#26b5a5', d: 'M50 6L93 38L77 92H23L7 38Z' },
    rect: { say: 'rectángulo marrón', col: '#b07842', d: 'M4 26h92v48h-92Z' }
  };
  const shapeSvg = (k, fill) => `<svg viewBox="-4 -4 108 108" width="100%" height="100%"><path d="${SHAPES[k].d}" fill="${fill || SHAPES[k].col}"/></svg>`;
  let introDone = false;
  const POPPERS = ['triceratops', 'pachycephalosaurus', 'brachiosaurus', 'stegosaurus', 'trex', 'parasaurolophus', 'ankylosaurus', 'spinosaurus', 'diplodocus', 'velociraptor'];

  App.register({
    id: 'shapes', name: 'Caja de formas', say: '¡Caja de formas!', color: '#ffc46b',
    art: () => `<div class="ta" style="left:6%;top:30%;width:30%;height:42%">${shapeSvg('circle')}</div>
      <div class="ta" style="left:36%;top:8%;width:30%;height:42%">${shapeSvg('star')}</div>
      <div class="ta" style="left:64%;top:34%;width:30%;height:42%">${shapeSvg('triangle')}</div>
      <div class="ta" style="left:30%;top:52%;width:36%;height:46%">${shapeSvg('heart')}</div>`,
    start(stage, sess) {
      const W = stage.clientWidth, H = stage.clientHeight, land = W > H;
      const round = U.level('shapes');
      // 3 → 8 shapes; the trickier ones (oval vs circle, rectangle vs square...) join from level 5
      const n = Math.min(3 + Math.floor(round / 2), land ? 8 : 6);
      const basic = ['circle', 'square', 'triangle', 'star', 'heart', 'diamond'];
      const kinds = round < 2 ? ['circle', 'square', 'triangle'] : U.sample(round < 5 ? basic : Object.keys(SHAPES), n);
      const s = Math.min(W / (n + 1.2), H * (land ? 0.24 : 0.16), 140);
      // the box
      const bw = Math.min(W * 0.92, s * 1.25 * n + s * 0.8), bh = s * 2;
      const bx = W / 2, by = land ? H * 0.42 : H * 0.36;
      const box = U.el('div', 'sorter', '<div class="sorter-box"></div>');
      U.size(box, bw, bh); U.place(box, bx, by);
      // dino hiding behind the box
      const pd = Dino.BY[POPPERS[round % POPPERS.length]];
      const dw = Math.min(bw * 0.7, bh * 1.2), pop = U.el('div', 'popdino', Dino.svg(pd.id));
      U.size(pop, dw, dw * 196 / 260); U.place(pop, bx, by - bh / 2 + dw * 196 / 260 / 2 + 6);
      stage.appendChild(pop);
      stage.appendChild(box);
      // holes on the lid
      const holes = U.shuffle(kinds).map((k, i) => {
        const hole = U.el('div', 'hole', shapeSvg(k, '#3a2340'));
        U.size(hole, s * 1.05, s * 1.05);
        U.place(hole, bx - bw / 2 + bw * (i + 0.5) / n, by + bh * 0.12);
        hole._k = k;
        stage.appendChild(hole);
        return hole;
      });
      let done = 0;
      const pieceY = land ? H * 0.82 : H * 0.78;
      const pieces = U.shuffle(kinds).map((k, i) => {
        const p = U.el('div', 'drag shape-piece', shapeSvg(k));
        U.size(p, s, s);
        const perRow = land ? n : Math.min(n, 3), rows = Math.ceil(n / perRow);
        const row = Math.floor(i / perRow), col = i % perRow, inRow = Math.min(perRow, n - row * perRow);
        U.home(p, W * (col + 1) / (inRow + 1) + U.rand(-8, 8), pieceY + (row - (rows - 1) / 2) * s * 1.2 + U.rand(-6, 6));
        stage.appendChild(p);
        U.drag(p, sess, {
          tap() { SFX.say(SHAPES[k].say); U.restart(p.firstChild, 'wiggle'); },
          drop(x, y) {
            const hole = holes.filter(h => !h.classList.contains('filled'))
              .map(h => ({ h, dd: U.dist(x, y, h._x, h._y) })).sort((a, b) => a.dd - b.dd)[0];
            if (!hole || hole.dd > s * 0.85) return false;
            if (hole.h._k !== k) { SFX.boing(); U.restart(hole.h, 'wiggle'); return false; }
            p.classList.add('done');
            U.glide(p, hole.h._x, hole.h._y, 200);
            sess.wait(220, () => { p.classList.add('sink'); SFX.plop(); });
            hole.h.classList.add('filled');
            SFX.say(SHAPES[k].say);
            U.burst(stage, hole.h._x, hole.h._y, 10, [SHAPES[k].col, '#fff']);
            if (++done === n) finish();
            return true;
          }
        });
        return p;
      });

      function finish() {
        sess.wait(900, () => {
          pop.classList.add('up');
          SFX.roar();
          sess.wait(700, () => { SFX.say(pd.say + '!'); U.confetti(stage); SFX.win(); });
          sess.wait(1500, () => U.award(stage, sess));
          sess.wait(1300, () => pop.firstChild.classList.add('dance'));
          U.levelUp('shapes');
          sess.wait(4200, () => App.restart());
        });
      }

      U.idle(sess, stage, 9000, () => {
        const p = pieces.find(x => !x.classList.contains('done'));
        if (p) U.restart(p.firstChild, 'pulse');
      });
      if (!introDone) { introDone = true; sess.wait(600, () => SFX.say('¡Mete las formas en la caja!')); }
    }
  });
})();
