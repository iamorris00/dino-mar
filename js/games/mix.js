/* Mezcla dinos: tail, body and head come from different dinos. Tap or swipe a part to change it.
   The silly creature gets a made-up name; all three parts from the same dino = celebration. */
(function () {
  'use strict';
  const POOL = Dino.LAND.map(d => d.id);
  const PARTS = [[0, 0.33], [0.33, 0.62], [0.62, 1]]; // tail, body, head (fractions of the width)
  const ARROW = d => `<svg viewBox="0 0 32 32"><path d="${d}" fill="#ffd23f" stroke="#2b2340" stroke-width="3" stroke-linejoin="round"/></svg>`;
  const DICE = `<svg viewBox="0 0 32 32"><rect x="4" y="4" width="24" height="24" rx="6" fill="#fff" stroke="#2b2340" stroke-width="3"/><g fill="#2b2340"><circle cx="11" cy="11" r="2.6"/><circle cx="21" cy="21" r="2.6"/><circle cx="16" cy="16" r="2.6"/><circle cx="21" cy="11" r="2.6"/><circle cx="11" cy="21" r="2.6"/></g></svg>`;
  const V = 'aeiouáéíóú';
  function sillyName(head, tail) {
    const h = Dino.BY[head].name.replace('T. rex', 'Rex'), t = Dino.BY[tail].name.replace('T. rex', 'rex');
    let cut = Math.ceil(h.length * 0.5);
    while (cut < h.length - 1 && !V.includes(h[cut - 1].toLowerCase())) cut++;
    // the second half starts at a consonant+vowel syllable, so the join sounds like a real name
    let from = Math.floor(t.length * 0.45);
    while (from > 1 && !(!V.includes(t[from].toLowerCase()) && V.includes((t[from + 1] || '').toLowerCase()))) from--;
    if (h.length <= 5) cut = h.length; // short names (Rex, Minmi) stay whole
    if (t.length <= 5) from = 0;
    return h.slice(0, cut) + t.slice(from).toLowerCase();
  }
  let introDone = false;
  const rewarded = new Set(); // one sticker per real dino built, for as long as the app is open

  App.register({
    id: 'mix', name: 'Mezcla dinos', say: '¡Mezcla dinos!', color: '#9fe3d6', noLevels: true,
    art: () => PARTS.map(([a, b], i) => `<div class="ta" style="left:2%;top:6%;width:96%;height:88%;clip-path:inset(0 ${(1 - b) * 100}% 0 ${a * 100}%)">${Dino.svg(['stegosaurus', 'triceratops', 'trex'][i])}</div>`).join(''),
    start(stage, sess) {
      const W = stage.clientWidth, H = stage.clientHeight;
      const TW = Math.min(W * 0.94, (H - 230) * 260 / 196), TH = TW * 196 / 260;
      const cx = W / 2, cy = 70 + 56 + TH / 2;
      const idx = U.sample(POOL, 3);
      const name = U.el('div', 'mix-name');
      stage.appendChild(name);
      const box = U.el('div', 'mix-box');
      U.size(box, TW, TH); U.place(box, cx, cy);
      stage.appendChild(box);
      const layers = PARTS.map(([a, b]) => {
        const l = U.el('div', 'mix-layer');
        l.style.clipPath = `inset(-20% ${(1 - b) * 100}% -20% ${a * 100}%)`;
        box.appendChild(l);
        return l;
      });
      const ctrl = U.el('div', 'mix-ctrl');
      ctrl.style.top = (cy + TH / 2 + 10) + 'px';
      ctrl.innerHTML = PARTS.map((_, i) => `<div class="pair" style="left:${(PARTS[i][0] + PARTS[i][1]) / 2 * 100}%">
        <button class="icon-btn" data-p="${i}" data-d="-1" aria-label="Anterior">${ARROW('M20 5 8 16l12 11z')}</button>
        <button class="icon-btn" data-p="${i}" data-d="1" aria-label="Siguiente">${ARROW('M12 5l12 11-12 11z')}</button></div>`).join('');
      U.size(ctrl, TW, 70); ctrl.style.left = (cx - TW / 2) + 'px';
      stage.appendChild(ctrl);
      const dice = U.el('button', 'icon-btn dice', DICE);
      dice.setAttribute('aria-label', 'Mezclar');
      stage.appendChild(dice);

      let lastMatch = null, spinning = false;
      function paint(i, anim) {
        layers[i].innerHTML = Dino.svg(idx[i]);
        if (anim) U.restart(layers[i], 'mixpop');
      }
      function update() {
        const same = idx[0] === idx[1] && idx[1] === idx[2];
        const n = same ? Dino.BY[idx[0]].name : sillyName(idx[2], idx[0]);
        name.textContent = n;
        U.restart(name, 'bounce');
        if (same && lastMatch !== idx[0]) {
          lastMatch = idx[0];
          SFX.roar(); SFX.win(); U.confetti(stage);
          SFX.say('¡Es un ' + n + '!');
          layers.forEach(l => l.firstChild.classList.add('dance'));
          if (!rewarded.has(idx[0])) { rewarded.add(idx[0]); sess.wait(1200, () => U.award(stage, sess)); }
          sess.wait(3000, () => layers.forEach(l => l.firstChild && l.firstChild.classList.remove('dance')));
        } else if (!same) {
          lastMatch = null;
          SFX.say(n);
        }
      }
      function change(i, dir) {
        if (spinning) return;
        idx[i] = POOL[(POOL.indexOf(idx[i]) + dir + POOL.length) % POOL.length];
        SFX.swap(); paint(i, true); update();
      }
      [0, 1, 2].forEach(i => paint(i));
      update();

      ctrl.querySelectorAll('button').forEach(b => sess.on(b, 'click', () => { SFX.unlock(); change(+b.dataset.p, +b.dataset.d); }));
      // tap a part to change it, swipe it to go back and forth
      let sx = null, part = 0;
      sess.on(box, 'pointerdown', e => {
        e.preventDefault(); SFX.unlock();
        const r = box.getBoundingClientRect(), fx = (e.clientX - r.left) / r.width;
        part = PARTS.findIndex(([a, b]) => fx >= a && fx < b); if (part < 0) part = fx < 0.5 ? 0 : 2;
        sx = e.clientX;
      });
      sess.on(box, 'pointerup', e => {
        if (sx === null) return;
        const dx = e.clientX - sx; sx = null;
        change(part, Math.abs(dx) > 40 && dx > 0 ? -1 : 1);
      });
      sess.on(dice, 'click', () => {
        if (spinning) return;
        spinning = true; SFX.unlock();
        let k = 0;
        const roll = () => {
          [0, 1, 2].forEach(i => { idx[i] = U.pick(POOL); paint(i); });
          SFX.tap();
          if (++k < 7) sess.wait(90, roll);
          else {
            // one time in four, land on a full real dino
            if (Math.random() < 0.25) { const d = U.pick(POOL); [0, 1, 2].forEach(i => { idx[i] = d; paint(i); }); }
            [0, 1, 2].forEach(i => U.restart(layers[i], 'mixpop'));
            spinning = false; update();
          }
        };
        roll();
      });
      if (!introDone) { introDone = true; sess.wait(600, () => SFX.say('¡Toca la cola, el cuerpo o la cabeza!')); }
    }
  });
})();
