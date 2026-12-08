/* Hungry Dino: touch anywhere and the dino walks there; walk over the food to eat it. */
(function () {
  'use strict';
  const OL = '#2b2340';
  const FOOD = [
    `<svg viewBox="0 0 100 100" width="100%" height="100%"><path d="M50 92 Q48 60 50 30" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M50 30 C20 40 12 70 48 88 C80 70 82 36 50 30Z" fill="#6cc04a" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><path d="M50 36 Q50 60 48 84" stroke="#a9e38a" stroke-width="4" fill="none"/></svg>`,
    `<svg viewBox="0 0 100 100" width="100%" height="100%"><path d="M48 30 Q52 14 66 8" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M52 18 Q72 6 82 20 Q66 30 52 18Z" fill="#6cc04a" stroke="${OL}" stroke-width="4" stroke-linejoin="round"/><circle cx="34" cy="56" r="20" fill="#e9435a" stroke="${OL}" stroke-width="5"/><circle cx="64" cy="60" r="20" fill="#e9435a" stroke="${OL}" stroke-width="5"/><circle cx="48" cy="78" r="18" fill="#d1344c" stroke="${OL}" stroke-width="5"/><circle cx="28" cy="50" r="5" fill="#fff" opacity=".7"/><circle cx="58" cy="54" r="5" fill="#fff" opacity=".7"/></svg>`,
    `<svg viewBox="0 0 100 100" width="100%" height="100%"><path d="M50 94 C46 66 30 40 12 26 M50 94 C54 62 60 36 50 8 M50 94 C58 66 74 44 90 30" stroke="${OL}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="M50 94 C46 66 30 40 12 26 M50 94 C54 62 60 36 50 8 M50 94 C58 66 74 44 90 30" stroke="#3faa5a" stroke-width="8" fill="none" stroke-linecap="round"/></svg>`,
    `<svg viewBox="0 0 100 100" width="100%" height="100%"><path d="M50 20 C70 4 96 20 88 50 C82 76 64 92 50 92 C36 92 18 76 12 50 C4 20 30 4 50 20Z" fill="#ffb03b" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><path d="M50 20 Q52 10 60 6" stroke="${OL}" stroke-width="5" fill="none" stroke-linecap="round"/><ellipse cx="34" cy="38" rx="6" ry="10" fill="#fff" opacity=".6"/></svg>`
  ];
  const TREE = `<svg viewBox="0 0 120 160" width="100%" height="100%"><path d="M52 160 L58 70 L66 70 L72 160Z" fill="#9a6a3a" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/><path d="M62 74 C30 70 8 50 20 30 C10 10 40 -4 60 8 C80 -4 112 10 100 30 C114 52 92 72 62 74Z" fill="#4fae4f" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/></svg>`;
  const ORDER = ['pachycephalosaurus', 'triceratops', 'brachiosaurus', 'stegosaurus', 'parasaurolophus', 'ankylosaurus', 'diplodocus', 'iguanodon', 'styracosaurus', 'corythosaurus', 'kentrosaurus', 'amargasaurus'];
  const GOAL = 10;
  let introDone = false;

  App.register({
    id: 'feed', name: 'Dino hambriento', say: '¡Dino hambriento!', color: '#9bd774',
    art: () => `<div class="ta" style="left:0;top:4%;width:76%;height:92%">${Dino.svg('brachiosaurus')}</div>
      <div class="ta" style="right:4%;bottom:6%;width:28%;height:40%">${FOOD[0]}</div>
      <div class="ta" style="right:20%;top:8%;width:24%;height:34%">${FOOD[1]}</div>`,
    start(stage, sess) {
      const W = stage.clientWidth, H = stage.clientHeight;
      const idx = U.level('feed');
      const d = Dino.BY[ORDER[idx % ORDER.length]];
      // from level 3 the food starts to wander, a little faster each level (capped)
      const drift = idx < 2 ? 0 : Math.min(idx - 1, 8) * Math.min(W, H) * 0.018;
      const D = Math.min(W * 0.42, H * 0.4), Dh = D * 196 / 260;
      const minY = H * 0.26 + Dh * 0.25, maxY = H - Dh * 0.45, minX = D * 0.45, maxX = W - D * 0.45;
      // scenery
      [[0.08, 0.2], [0.9, 0.22], [0.55, 0.16]].forEach(([fx, fy]) => {
        const t = U.el('div', 'deco', TREE); const th = H * 0.22;
        U.size(t, th * 0.75, th); U.place(t, W * fx, H * fy);
        stage.appendChild(t);
      });
      const tummy = U.el('div', 'tummy', '<i></i>'.repeat(GOAL));
      stage.appendChild(tummy);
      const feeder = U.el('div', 'feeder', `<div class="flip">${Dino.svg(d.id)}</div>`);
      U.size(feeder, D, Dh);
      let x = W / 2, y = (minY + maxY) / 2, tx = x, ty = y, face = 1, eaten = 0, full = false;
      U.place(feeder, x, y);
      stage.appendChild(feeder);
      const flip = feeder.firstChild;
      const F = D * 0.3;
      let foods = [];
      function spawn() {
        let fx, fy, tries = 0;
        do {
          fx = U.rand(F, W - F); fy = U.rand(H * 0.3 + F / 2, H - F * 0.7); tries++;
        } while (tries < 30 && (U.dist(fx, fy, x, y) < D * 0.8 || foods.some(f => U.dist(fx, fy, f._x, f._y) < F * 1.6) || (fx < 90 && fy < 120)));
        const f = U.el('div', 'food', U.pick(FOOD));
        U.size(f, F, F); U.place(f, fx, fy);
        const a = Math.random() * Math.PI * 2;
        f._vx = Math.cos(a) * drift; f._vy = Math.sin(a) * drift;
        stage.appendChild(f);
        foods.push(f);
      }
      for (let i = 0; i < 3; i++) spawn();

      const aim = e => {
        if (full) return;
        tx = Math.max(minX, Math.min(maxX, e.clientX));
        ty = Math.max(minY, Math.min(maxY, e.clientY + Dh * 0.15));
      };
      let down = false;
      sess.on(stage, 'pointerdown', e => { SFX.unlock(); down = true; aim(e); });
      sess.on(stage, 'pointermove', e => { if (down) aim(e); });
      sess.on(window, 'pointerup', () => { down = false; });

      const speed = Math.max(W, H) * 0.3;
      sess.loop(dt => {
        const dx = tx - x, dy = ty - y, dd = Math.hypot(dx, dy);
        const moving = dd > 3 && !full;
        if (moving) {
          const step = Math.min(dd, speed * dt);
          x += dx / dd * step; y += dy / dd * step;
          if (Math.abs(dx) > 6) face = dx > 0 ? 1 : -1;
          U.place(feeder, x, y);
          feeder.style.zIndex = 10 + Math.round(y / 10);
        }
        feeder.classList.toggle('walk', moving);
        flip.classList.toggle('face-left', face < 0);
        if (drift && !full) for (const f of foods) {
          let nx = f._x + f._vx * dt, ny = f._y + f._vy * dt;
          if (nx < F / 2 || nx > W - F / 2) { f._vx *= -1; nx = f._x; }
          if (ny < H * 0.3 + F / 2 || ny > H - F / 2) { f._vy *= -1; ny = f._y; }
          U.place(f, nx, ny);
        }
        // eat anything near the mouth or body
        const mx = x + face * D * 0.36, my = y - Dh * 0.05;
        for (const f of foods) {
          if (f._gone) continue;
          if (U.dist(mx, my, f._x, f._y) < D * 0.3 || U.dist(x, y, f._x, f._y) < D * 0.32) eat(f);
        }
      });

      function eat(f) {
        f._gone = true;
        f.classList.add('eaten');
        setTimeout(() => f.remove(), 350);
        foods = foods.filter(o => o !== f);
        SFX.munch();
        U.restart(feeder, 'chomp');
        sess.wait(300, () => feeder.classList.remove('chomp'));
        U.burst(stage, f._x, f._y, 8, ['#6cc04a', '#ffd23f', '#fff']);
        eaten++;
        tummy.children[eaten - 1].classList.add('full');
        SFX.say(String(eaten));
        if (eaten >= GOAL) return done();
        sess.wait(500, spawn);
      }

      function done() {
        full = true;
        foods.forEach(f => f.remove());
        feeder.classList.remove('walk');
        sess.wait(700, () => {
          SFX.win(); U.confetti(stage); U.award(stage, sess);
          SFX.say('¡Qué rico! ¡Panza llena! ¡Gracias, ' + U.KID + '!');
          flip.firstChild.classList.add('dance');
        });
        U.levelUp('feed');
        sess.wait(4500, () => App.restart());
      }

      U.idle(sess, stage, 6000, () => {
        const f = foods.filter(o => !o._gone).sort((a, b) => U.dist(a._x, a._y, x, y) - U.dist(b._x, b._y, x, y))[0];
        if (f) U.restart(f, 'pulse');
      });
      sess.wait(500, () => SFX.say(introDone ? '¡' + d.say + ' tiene hambre!' : '¡Toca donde quieres que camine ' + d.say + '! ¡Busca la comida!'));
      introDone = true;
    }
  });
})();
