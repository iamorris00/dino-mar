/* Dino música: a dino xylophone. Free play, or pick a song and follow the glowing key. */
(function () {
  'use strict';
  const OL = '#2b2340';
  const NOTES = [60, 62, 64, 65, 67, 69, 71, 72];
  const KEYC = ['#ff5a5f', '#ff9f43', '#ffd23f', '#9be15d', '#26c6da', '#4fa3e0', '#a979ff', '#ff7eb6'];
  const DINOS = ['pachycephalosaurus', 'triceratops', 'brachiosaurus', 'stegosaurus', 'trex', 'parasaurolophus', 'ankylosaurus', 'spinosaurus'];
  const SONGS = [
    { id: 'star', name: 'Estrellita', seq: [0, 0, 4, 4, 5, 5, 4, 3, 3, 2, 2, 1, 1, 0],
      icon: `<svg viewBox="0 0 40 40"><path d="M20 3l5 11 12 1-9 8 3 12-11-6-11 6 3-12-9-8 12-1z" fill="#ffd23f" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/></svg>` },
    { id: 'lamb', name: 'Corderito', seq: [2, 1, 0, 1, 2, 2, 2, 1, 1, 1, 2, 4, 4],
      icon: `<svg viewBox="0 0 40 40"><path d="M10 26c-6 0-6-8 0-8 0-6 8-7 10-3 3-4 11-2 10 3 6 0 6 8 0 8z" fill="#fff" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/><ellipse cx="31" cy="20" rx="5" ry="6" fill="#5b4a6b"/><path d="M14 26v6M24 26v6" stroke="${OL}" stroke-width="3" stroke-linecap="round"/></svg>` },
    { id: 'steps', name: 'Escalera', seq: [0, 1, 2, 3, 4, 5, 6, 7, 7, 6, 5, 4, 3, 2, 1, 0],
      icon: `<svg viewBox="0 0 40 40"><path d="M4 34h8v-7h8v-7h8v-7h8v21z" fill="#9be15d" stroke="${OL}" stroke-width="3" stroke-linejoin="round"/></svg>` }
  ];
  const NOTE_ICON = `<svg viewBox="0 0 24 30"><path d="M9 24V5l12-3v17" fill="none" stroke="${OL}" stroke-width="3"/><circle cx="6" cy="24" r="5" fill="currentColor" stroke="${OL}" stroke-width="2.5"/><circle cx="18" cy="20" r="5" fill="currentColor" stroke="${OL}" stroke-width="2.5"/></svg>`;
  let introDone = false;

  App.register({
    id: 'music', name: 'Dino música', say: '¡Dino música!', color: '#b9c6ff', quiet: true, noLevels: true,
    art: () => KEYC.map((c, i) => `<div class="ta" style="left:${4 + i * 11.8}%;top:${44 + i * 2}%;width:10%;height:${44 - i * 4}%;background:${c};border:3px solid ${OL};border-radius:8px"></div>`).join('') +
      `<div class="ta" style="left:4%;top:2%;width:50%;height:50%">${Dino.svg('pachycephalosaurus')}</div><div class="ta" style="left:58%;top:6%;width:22%;height:30%;color:#ff7eb6">${NOTE_ICON}</div>`,
    start(stage, sess) {
      const W = stage.clientWidth, H = stage.clientHeight;
      const x0 = W * 0.04, aw = W * 0.92, slot = aw / 8, kw = slot * 0.84;
      const midY = H * 0.68;
      const keys = NOTES.map((m, i) => {
        const kh = H * (0.44 - i * 0.022);
        const k = U.el('div', 'xkey');
        k.style.background = KEYC[i];
        U.size(k, kw, kh); U.place(k, x0 + slot * (i + 0.5), midY);
        const dw = Math.min(slot * 1.15, H * 0.2), d = U.el('div', 'xdino', Dino.svg(DINOS[i]));
        U.size(d, dw, dw * 196 / 260); U.place(d, k._x, midY - kh / 2 - dw * 196 / 260 * 0.42);
        stage.append(k, d);
        k._d = d; k._i = i;
        return k;
      });
      const rails = U.el('div', 'rails');
      Object.assign(rails.style, { left: x0 + 'px', width: aw + 'px', top: (midY - H * 0.1) + 'px', height: (H * 0.2) + 'px' });
      stage.insertBefore(rails, stage.firstChild);

      let song = null, pos = 0;
      const bar = U.el('div', 'songs', SONGS.map(s => `<button class="song" data-s="${s.id}" aria-label="${s.name}">${s.icon}<span>${s.name}</span></button>`).join(''));
      stage.appendChild(bar);

      function mark() {
        keys.forEach(k => k.classList.remove('next'));
        if (song) keys[song.seq[pos]].classList.add('next');
      }
      function hit(k) {
        SFX.note(NOTES[k._i]);
        U.restart(k, 'hit');
        U.restart(k._d.firstChild, 'bounce');
        const n = U.el('div', 'fly-note', NOTE_ICON);
        n.style.color = KEYC[k._i];
        U.size(n, 30, 38); U.place(n, k._x + U.rand(-10, 10), k._d._y - k._d._h * 0.4);
        stage.appendChild(n);
        setTimeout(() => n.remove(), 1100);
        if (!song) return;
        if (k._i === song.seq[pos]) {
          pos++;
          if (pos >= song.seq.length) {
            const done = song; song = null; mark();
            bar.querySelectorAll('.song').forEach(b => b.classList.remove('on'));
            sess.wait(500, () => {
              SFX.win(); U.confetti(stage); SFX.say('¡Bravo! ¡Tocaste ' + done.name + '!');
              keys.forEach(x => x._d.firstChild.classList.add('dance'));
              sess.wait(1000, () => U.award(stage, sess));
              sess.wait(3200, () => keys.forEach(x => x._d.firstChild.classList.remove('dance')));
            });
          } else mark();
        }
      }
      keys.forEach(k => {
        sess.on(k, 'pointerdown', e => { e.preventDefault(); SFX.unlock(); hit(k); });
        sess.on(k._d, 'pointerdown', e => { e.preventDefault(); SFX.unlock(); hit(k); });
      });
      bar.querySelectorAll('.song').forEach(b => sess.on(b, 'click', () => {
        SFX.unlock();
        song = SONGS.find(s => s.id === b.dataset.s); pos = 0;
        bar.querySelectorAll('.song').forEach(x => x.classList.toggle('on', x === b));
        SFX.say(song.name + '. ¡Toca la tecla que brilla!');
        // play the first notes as a demo, then let him follow
        song.seq.slice(0, 4).forEach((ki, j) => sess.wait(j * 420, () => { SFX.note(NOTES[ki]); U.restart(keys[ki], 'hit'); }));
        sess.wait(4 * 420 + 200, mark);
      }));
      U.idle(sess, stage, 6000, () => { if (song) U.restart(keys[song.seq[pos]]._d.firstChild, 'bounce'); });
      if (!introDone) { introDone = true; sess.wait(500, () => SFX.say('¡Toca los dinos para hacer música!')); }
    }
  });
})();
