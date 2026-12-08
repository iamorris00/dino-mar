/* Egg Surprise: tap each egg three times to hatch a baby dino, then count them. */
(function () {
  'use strict';
  const OL = '#2b2340';
  const PALS = [['#fff3c4', '#f6b73c'], ['#d8f3ff', '#4fa3e0'], ['#ffe0ec', '#ff6f91'], ['#e6f8d6', '#7cc35a'], ['#efe3ff', '#9c6ade'], ['#ffe6d1', '#ff9f43']];
  const NUM = ['Uno', 'Dos', 'Tres', 'Cuatro', 'Cinco', 'Seis'];
  function eggSvg(base, spot) {
    const st = `stroke="${OL}" stroke-width="3.5" stroke-linejoin="round"`;
    const sp = pts => pts.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="${spot}"/>`).join('');
    const cr = (cls, d) => `<path class="crack ${cls}" d="${d}" fill="none" stroke="${OL}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
    return `<svg class="eggsvg" viewBox="-4 -4 108 136" width="100%" height="100%">
      <path d="M4 80 L16 70 L28 80 L40 70 L52 80 L64 70 L76 80 L88 70 L96 78 C96 110 76 126 50 126 C24 126 4 110 4 80Z" fill="${base}" ${st}/>
      ${sp([[70, 100, 7], [34, 106, 6], [54, 116, 4]])}
      <g class="shelltop">
        <path d="M4 80 C4 56 20 4 50 4 C80 4 96 54 96 78 L88 70 L76 80 L64 70 L52 80 L40 70 L28 80 L16 70Z" fill="${base}" ${st}/>
        ${sp([[34, 30, 6], [64, 44, 8], [30, 58, 5], [76, 64, 4]])}
        <ellipse cx="32" cy="26" rx="5" ry="11" fill="#fff" opacity=".6" transform="rotate(20 32 26)"/>
        ${cr('crack1', 'M50 18 L43 32 L54 41 L45 54')}
        ${cr('crack2', 'M74 28 L64 42 L74 50 L64 62 M24 40 L34 50 L26 62')}
      </g></svg>`;
  }
  const NEST = `<svg viewBox="0 0 400 90" width="100%" height="100%" preserveAspectRatio="none">
    <ellipse cx="200" cy="52" rx="196" ry="34" fill="#a8743f" stroke="${OL}" stroke-width="4"/>
    <ellipse cx="200" cy="40" rx="170" ry="16" fill="#7a4f27"/>
    <path d="M30 50 Q110 70 200 58 T370 50 M50 64 Q140 80 230 70 T360 62 M70 40 Q150 30 240 44" stroke="#d9a464" stroke-width="5" fill="none" stroke-linecap="round"/></svg>`;
  let introDone = false;

  App.register({
    id: 'eggs', name: 'Huevos sorpresa', say: '¡Huevos sorpresa!', color: '#ffa8c5',
    art: () => `<div class="ta" style="left:10%;top:14%;width:36%;height:78%">${eggSvg('#fff3c4', '#f6b73c')}</div>
      <div class="ta" style="left:40%;top:2%;width:62%;height:62%">${Dino.svg('triceratops')}</div>
      <div class="ta" style="left:48%;top:42%;width:40%;height:56%">${eggSvg('#d8f3ff', '#4fa3e0').replace('class="shelltop"', 'class="shelltop" style="display:none"')}</div>`,
    start(stage, sess) {
      const W = stage.clientWidth, H = stage.clientHeight;
      const round = U.level('eggs');
      // 3 → 6 eggs to hatch and count; from level 4 each egg needs more taps
      const n = Math.min(3 + Math.floor(round / 2), W > H * 1.3 ? 6 : 5);
      const taps = round < 4 ? 3 : round < 8 ? 4 : 5;
      const babies = U.distinctDinos(n, Dino.LAND);
      const eh = Math.min(H * 0.36, (W / (n + 0.3)) * 1.3 * 0.85), ew = eh / 1.3;
      const baseY = H * 0.8;
      const nest = U.el('div', 'nest', NEST);
      U.size(nest, Math.min(W * 0.96, ew * (n + 0.8) * 1.15), eh * 0.42); U.place(nest, W / 2, baseY - eh * 0.02);
      stage.appendChild(nest);
      let hatched = 0;
      const eggs = babies.map((d, i) => {
        const [base, spot] = PALS[(i + round) % PALS.length];
        const e = U.el('div', 'egg', `<div class="baby">${Dino.svg(d.id)}</div>${eggSvg(base, spot)}`);
        U.size(e, ew, eh);
        U.place(e, W / 2 + (i - (n - 1) / 2) * ew * 1.12, baseY - eh / 2 + (i % 2 ? -eh * 0.04 : 0));
        e._taps = 0;
        stage.appendChild(e);
        sess.on(e, 'pointerdown', ev => {
          ev.preventDefault(); SFX.unlock();
          if (e._taps >= taps) { SFX.chirp(); SFX.say(d.say); U.restart(e.querySelector('.baby .dino'), 'bounce'); return; }
          e._taps++;
          U.restart(e, 'tapw');
          if (e._taps < taps && e._taps <= taps - 2) { e.classList.add('c1'); SFX.crack(); }
          else if (e._taps < taps) { e.classList.remove('c1'); e.classList.add('c2'); SFX.crack(); }
          else {
            e.classList.add('open'); SFX.hatch();
            U.burst(stage, e._x, e._y - eh * 0.2, 14);
            sess.wait(450, () => { SFX.chirp(); SFX.say(d.say); });
            if (++hatched === n) finish();
          }
        });
        return e;
      });

      function finish() {
        const start = 2200;
        eggs.forEach((e, i) => sess.wait(start + i * 950, () => {
          SFX.say('¡' + NUM[i] + '!'); SFX.pop();
          U.restart(e.querySelector('.baby .dino'), 'bounce');
        }));
        sess.wait(start + n * 950 + 300, () => {
          SFX.win(); U.confetti(stage); U.award(stage, sess);
          SFX.say('¡' + NUM[n - 1] + ' bebés dinosaurio! ¡Bien!');
          eggs.forEach(e => e.querySelector('.baby .dino').classList.add('dance'));
        });
        U.levelUp('eggs');
        sess.wait(start + n * 950 + 4200, () => App.restart());
      }

      U.idle(sess, stage, 7000, () => {
        const e = eggs.find(x => x._taps < taps);
        if (e) { U.restart(e, 'tapw'); SFX.tap(); }
      });
      if (!introDone) { introDone = true; sess.wait(600, () => SFX.say('¡Toca los huevos!')); }
    }
  });
})();
