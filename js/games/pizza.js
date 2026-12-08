/* Dino pizza: flour, water, stir, knead, sauce, chop, top it, bake it... and the dino eats it, slice by slice. */
(function () {
  'use strict';
  const OL = '#2b2340';
  const NS = 'http://www.w3.org/2000/svg';
  const ST = w => `stroke="${OL}" stroke-width="${w}" stroke-linejoin="round"`;
  const CHEFS = ['pachycephalosaurus', 'triceratops', 'brachiosaurus', 'stegosaurus', 'trex', 'parasaurolophus', 'ankylosaurus', 'spinosaurus'];
  const SAUCES = [
    { name: 'Tomate', c: '#e5432f' },
    { name: 'Pesto', c: '#5fae3e' },
    { name: 'Nata', c: '#fff8ee' },
    { name: 'Barbacoa', c: '#8c3a1c' }
  ];
  const OLIVE = [[-18, 10], [18, 12], [0, -14]];
  const PEPPER = 'M-10 -6 Q-4 -12 0 -9 Q4 -12 10 -6 Q13 2 8 9 Q0 13 -8 9 Q-13 2 -10 -6Z';
  // each ingredient: whole (to chop, viewBox -50 -50 100 100) and a piece (centred on 0,0, about 24 wide)
  const INGS = [
    { id: 'queso', name: 'Queso', dot: '#ffd75e', bowl: '#ff9f43',
      whole: `<path d="M-44 4 L44 -8 L44 26 L-44 30Z" fill="#f6c23e" ${ST(4)}/><path d="M-44 4 L26 -30 L44 -8Z" fill="#ffe07a" ${ST(4)}/><circle cx="-8" cy="16" r="6" fill="#e0a92a"/><circle cx="24" cy="10" r="4" fill="#e0a92a"/><circle cx="-26" cy="20" r="3" fill="#e0a92a"/>`,
      piece: `<rect x="-12" y="-4" width="24" height="8" rx="4" fill="#ffd75e" ${ST(2.5)}/>` },
    { id: 'tomate', name: 'Tomate', dot: '#e9433a', bowl: '#4fa3e0',
      whole: `<circle cx="0" cy="6" r="38" fill="#e9433a" ${ST(4)}/><ellipse cx="-16" cy="-8" rx="9" ry="6" fill="#fff" opacity=".5" transform="rotate(-30 -16 -8)"/><path d="M0 -30 L-14 -38 L-4 -26 L-18 -20 L0 -24 L14 -18 L6 -28 L16 -38Z" fill="#4caf50" ${ST(3)}/>`,
      piece: `<circle r="12" fill="#e9433a" ${ST(2.5)}/><circle r="7.5" fill="#ff8a7a"/><g fill="#ffe08a"><ellipse cx="-3.5" cy="-2" rx="1.6" ry="2.4"/><ellipse cx="3.5" cy="-2" rx="1.6" ry="2.4"/><ellipse cx="0" cy="4" rx="2.4" ry="1.6"/></g>` },
    { id: 'champi', name: 'Champiñón', dot: '#c89b72', bowl: '#9be15d',
      whole: `<rect x="-14" y="-4" width="28" height="40" rx="10" fill="#f5e6d3" ${ST(4)}/><path d="M-42 4 Q-44 -38 0 -38 Q44 -38 42 4 Q0 12 -42 4Z" fill="#c89b72" ${ST(4)}/><ellipse cx="-14" cy="-22" rx="7" ry="4" fill="#e7c7a6"/><ellipse cx="14" cy="-14" rx="5" ry="3" fill="#e7c7a6"/>`,
      piece: `<path d="M-12 1 Q-13 -11 0 -11 Q13 -11 12 1 L5 1 L5 11 L-5 11 L-5 1Z" fill="#f3e1cb" ${ST(2.5)}/><path d="M-9 -2 Q0 -11 9 -2" fill="none" stroke="#c89b72" stroke-width="2.5"/>` },
    { id: 'pimiento', name: 'Pimiento', dot: '#4caf50', bowl: '#ffd23f',
      whole: `<path d="M-4 -22 Q-2 -38 10 -42" fill="none" stroke="${OL}" stroke-width="10" stroke-linecap="round"/><path d="M-4 -22 Q-2 -38 10 -42" fill="none" stroke="#2e7d32" stroke-width="4" stroke-linecap="round"/><path d="M-30 -18 Q-44 10 -30 34 Q-16 44 0 36 Q16 44 30 34 Q44 10 30 -18 Q14 -30 0 -22 Q-14 -30 -30 -18Z" fill="#4caf50" ${ST(4)}/><path d="M-20 -6 Q-24 10 -18 22" stroke="#9be15d" stroke-width="5" fill="none" stroke-linecap="round"/>`,
      piece: `<path d="${PEPPER}" fill="none" stroke="${OL}" stroke-width="7"/><path d="${PEPPER}" fill="none" stroke="#4caf50" stroke-width="3.5"/>` },
    { id: 'aceituna', name: 'Aceitunas', dot: '#4a4058', bowl: '#ff7eb6',
      whole: OLIVE.map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="17" ry="20" fill="#3b3346" ${ST(4)}/><ellipse cx="${x - 6}" cy="${y - 8}" rx="4" ry="6" fill="#fff" opacity=".45"/>`).join(''),
      piece: `<circle r="8" fill="none" stroke="${OL}" stroke-width="7.5"/><circle r="8" fill="none" stroke="#5a4e6a" stroke-width="3.5"/>` },
    { id: 'salami', name: 'Salami', dot: '#c73a32', bowl: '#26c6da',
      whole: `<rect x="-44" y="-18" width="80" height="36" rx="18" fill="#b5332b" ${ST(4)}/><ellipse cx="36" cy="0" rx="12" ry="18" fill="#e06a5e" ${ST(4)}/><g fill="#f4b3ad"><circle cx="33" cy="-6" r="2.5"/><circle cx="39" cy="5" r="2.5"/><circle cx="32" cy="8" r="2"/></g><path d="M-30 -10 Q-10 -14 14 -10" stroke="#fff" stroke-width="4" opacity=".35" fill="none" stroke-linecap="round"/>`,
      piece: `<circle r="12" fill="#c73a32" ${ST(2.5)}/><g fill="#f4b3ad"><circle cx="-4" cy="-4" r="2"/><circle cx="5" cy="-2" r="1.8"/><circle cx="-1" cy="5" r="2.2"/><circle cx="6" cy="6" r="1.4"/></g>` },
    { id: 'pina', name: 'Piña', dot: '#ffe066', bowl: '#a979ff',
      whole: `<path d="M0 -20 L-14 -46 L-4 -30 L0 -50 L4 -30 L14 -46Z" fill="#4caf50" ${ST(3.5)}/><ellipse cx="0" cy="12" rx="28" ry="36" fill="#f7c844" ${ST(4)}/><g fill="#c98d1e">${[[-12, -6], [8, -10], [-16, 14], [4, 10], [18, 6], [-6, 28], [12, 28], [-2, -20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3"/>`).join('')}</g>`,
      piece: `<path d="M-11 9 L0 -12 L11 9Z" fill="#ffe066" ${ST(2.5)}/>` }
  ];
  const BY = {}; INGS.forEach(g => { BY[g.id] = g; });
  const MELT = `<path d="M-14 -6 Q-10 -14 0 -10 Q12 -15 15 -3 Q18 9 6 10 Q-2 16 -10 9 Q-18 4 -14 -6Z" fill="#ffd75e" stroke="#e8b43a" stroke-width="2"/>`;

  const BOWL = `<svg viewBox="0 0 220 170">
    <ellipse cx="110" cy="64" rx="100" ry="26" fill="#9fd3ec" ${ST(5)}/>
    <path class="flour" d="M26 66 Q110 -18 194 66Z" fill="#fffdf6" ${ST(4)} style="display:none"/>
    <ellipse class="water" cx="110" cy="40" rx="0" ry="0" fill="#7cc9f0" ${ST(3)}/>
    <g class="mixed" style="display:none"><ellipse cx="110" cy="50" rx="62" ry="36" fill="#ffe9bd" ${ST(5)}/><ellipse cx="88" cy="38" rx="18" ry="9" fill="#fff" opacity=".7"/></g>
    <path d="M10 64 Q110 98 210 64 Q204 160 110 162 Q16 160 10 64Z" fill="#5bb8e6" ${ST(5)}/>
    <path d="M30 104 Q110 130 190 104" stroke="#fff" stroke-width="6" fill="none" opacity=".6" stroke-linecap="round"/></svg>`;
  const BAG = `<svg viewBox="0 0 100 130"><path d="M14 30 L86 30 L92 124 L8 124Z" fill="#f4ead5" ${ST(5)}/><path d="M14 30 L22 8 L78 8 L86 30Z" fill="#fffdf6" ${ST(5)}/>
    <rect x="24" y="56" width="52" height="40" rx="8" fill="#ffb03b" ${ST(4)}/><path d="M50 90 V62 M50 70 l-8 -6 M50 70 l8 -6 M50 80 l-8 -6 M50 80 l8 -6" stroke="${OL}" stroke-width="3.5" stroke-linecap="round" fill="none"/></svg>`;
  const JUG = `<svg viewBox="0 0 100 130"><path d="M80 36 Q100 40 98 64 Q96 86 82 88" fill="none" stroke="${OL}" stroke-width="8" stroke-linecap="round"/>
    <path d="M22 20 L80 20 L84 120 Q50 128 16 120 L20 34 L6 16Z" fill="#e8f7ff"/><path d="M19 56 L81 56 L84 120 Q50 128 16 120Z" fill="#7cc9f0"/>
    <path d="M22 20 L80 20 L84 120 Q50 128 16 120 L20 34 L6 16Z" fill="none" ${ST(5)}/><path d="M30 66 L28 108" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".7"/></svg>`;
  const SPOON = `<svg viewBox="0 0 40 160"><rect x="15.5" y="2" width="9" height="112" rx="4.5" fill="#c98d52" ${ST(4)}/><ellipse cx="20" cy="132" rx="16" ry="25" fill="#e0a86a" ${ST(4)}/><ellipse cx="15" cy="126" rx="4" ry="9" fill="#fff" opacity=".45"/></svg>`;
  const PIN = `<svg viewBox="0 0 200 44"><rect x="2" y="16" width="34" height="12" rx="6" fill="#c98d52" ${ST(4)}/><rect x="164" y="16" width="34" height="12" rx="6" fill="#c98d52" ${ST(4)}/>
    <rect x="30" y="4" width="140" height="36" rx="16" fill="#e8b878" ${ST(5)}/><path d="M46 14 H120" stroke="#fff" stroke-width="5" opacity=".5" stroke-linecap="round"/></svg>`;
  const BOARD = `<svg viewBox="0 0 300 200" preserveAspectRatio="none"><rect x="266" y="76" width="32" height="48" rx="14" fill="#c98d52" ${ST(5)}/><rect x="4" y="8" width="272" height="184" rx="26" fill="#e0a86a" ${ST(5)}/>
    <path d="M30 60 Q120 50 250 64 M24 120 Q140 110 250 126 M50 160 Q150 150 230 162" stroke="#c98d52" stroke-width="4" fill="none" stroke-linecap="round"/></svg>`;
  const KNIFE = `<svg viewBox="0 0 160 50"><path d="M4 30 Q10 8 100 10 L100 34 Q40 36 4 30Z" fill="#dfe6ee" ${ST(4)}/><path d="M20 26 Q50 16 92 16" stroke="#fff" stroke-width="4" fill="none" stroke-linecap="round"/>
    <rect x="98" y="11" width="58" height="24" rx="10" fill="#8a5a3a" ${ST(4)}/><circle cx="114" cy="23" r="3" fill="#ffd23f"/><circle cx="138" cy="23" r="3" fill="#ffd23f"/></svg>`;
  const OVEN_BACK = `<svg viewBox="0 0 300 240"><path d="M92 206 L92 160 Q92 110 150 110 Q208 110 208 160 L208 206Z" fill="#3a2530"/>
    <g class="fire"><g class="flick"><path d="M114 204 Q102 172 122 148 Q124 168 136 166 Q130 138 150 116 Q156 148 168 154 Q170 140 180 136 Q198 170 186 204Z" fill="#ff7a2f" ${ST(4)}/>
    <path d="M132 204 Q126 184 140 170 Q144 182 150 180 Q150 164 160 156 Q176 180 168 204Z" fill="#ffd23f"/></g></g></svg>`;
  const OVEN_FRONT = `<svg viewBox="0 0 300 240"><rect x="196" y="6" width="34" height="56" rx="6" fill="#b3492c" ${ST(5)}/>
    <path fill-rule="evenodd" d="M20 210 Q20 40 150 30 Q280 40 280 210Z M92 206 L92 160 Q92 110 150 110 Q208 110 208 160 L208 206Z" fill="#d9603b" ${ST(6)}/>
    <g fill="#e8825e"><rect x="60" y="80" width="34" height="14" rx="6"/><rect x="200" y="70" width="30" height="14" rx="6"/><rect x="40" y="150" width="30" height="14" rx="6"/><rect x="232" y="140" width="30" height="14" rx="6"/><rect x="130" y="56" width="40" height="14" rx="6"/></g>
    <path d="M84 206 L84 160 Q84 102 150 102 Q216 102 216 160 L216 206" fill="none" stroke="${OL}" stroke-width="15"/><path d="M84 206 L84 160 Q84 102 150 102 Q216 102 216 160 L216 206" fill="none" stroke="#f3c98a" stroke-width="8"/>
    <rect x="8" y="204" width="284" height="30" rx="10" fill="#9aa1ab" ${ST(5)}/></svg>`;
  const STEAM = `<svg viewBox="0 0 20 60"><path d="M10 58 Q0 44 10 30 Q20 16 10 2" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round"/></svg>`;
  const CHECK = '<svg viewBox="0 0 32 32"><path d="M6 17l7 7L26 9" fill="none" stroke="#2b2340" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const AGAIN = '<svg viewBox="0 0 32 32"><path d="M25 16a9 9 0 1 1-3-6.7" fill="none" stroke="#2b2340" stroke-width="4.5" stroke-linecap="round"/><path d="M24 3v8h-8" fill="none" stroke="#2b2340" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  const bottleSvg = c => `<svg viewBox="0 0 60 110"><path d="M24 4 L36 4 L34 22 L26 22Z" fill="#fff" ${ST(4)}/><path d="M14 22 L46 22 Q54 22 54 34 L52 98 Q52 106 44 106 L16 106 Q8 106 8 98 L6 34 Q6 22 14 22Z" fill="${c}" ${ST(5)}/>
    <rect x="14" y="48" width="32" height="30" rx="6" fill="#fff" opacity=".85"/><circle cx="30" cy="63" r="9" fill="${c}" ${ST(3)}/></svg>`;
  const bowlSvg = g => `<svg viewBox="-50 -50 100 100"><g transform="translate(-18 -10) scale(1.15)">${g.piece}</g><g transform="translate(17 -13) rotate(40) scale(1.15)">${g.piece}</g><g transform="translate(0 -22) rotate(-30) scale(1.15)">${g.piece}</g>
    <path d="M-46 -8 Q-44 40 0 42 Q44 40 46 -8Z" fill="${g.bowl}" ${ST(5)}/></svg>`;
  const pizzaSvg = u => `<svg class="pz" viewBox="-110 -110 220 220"><defs><clipPath id="pzc${u}"><circle r="86"/></clipPath>
    <mask id="pzm${u}" maskUnits="userSpaceOnUse" x="-120" y="-120" width="240" height="240"><rect x="-120" y="-120" width="240" height="240" fill="#fff"/><g class="bites"></g></mask></defs>
    <g mask="url(#pzm${u})"><circle class="crust" r="100" fill="#f3c98a" ${ST(5)}/><circle r="86" fill="#ffe9bd" stroke="#e2b877" stroke-width="3"/>
    <g class="sauce" clip-path="url(#pzc${u})"></g><g class="tops"></g><g class="cuts" stroke="#b06d2e" stroke-width="3" stroke-linecap="round"></g></g>
    <g class="ball"><circle r="100" fill="#ffe9bd" ${ST(6)}/><ellipse cx="-34" cy="-40" rx="30" ry="18" fill="#fff" opacity=".75" transform="rotate(-30 -34 -40)"/></g></svg>`;
  const sliceSvg = (crust, sauce, a, b) => `<svg viewBox="-32 -40 64 74"><path d="M0 30 L-28 -26 Q0 -40 28 -26Z" fill="${crust}" ${ST(4)}/><path d="M0 21 L-21 -20 Q0 -31 21 -20Z" fill="${sauce}"/>
    <circle cx="-6" cy="-12" r="5" fill="${a}" stroke="${OL}" stroke-width="2"/><circle cx="7" cy="-4" r="4" fill="${b}" stroke="${OL}" stroke-width="2"/></svg>`;
  const ART = `<svg viewBox="-110 -110 220 220"><circle r="100" fill="#e9b26a" ${ST(6)}/><circle r="84" fill="#e5432f"/>
    ${[[-30, -34, 0], [36, -44, 30], [46, 22, 60], [-20, 42, 90], [6, 0, 20], [-56, 4, 10]].map(([x, y, r], i) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(1.5)">${i % 2 ? INGS[5].piece : MELT}</g>`).join('')}
    <g transform="translate(20 -10) scale(1.4)">${INGS[3].piece}</g><g transform="translate(-44 -60) scale(1.4)">${INGS[3].piece}</g>
    <path d="M0 -100V100M-87 -50 87 50M-87 50 87 -50" stroke="#b06d2e" stroke-width="3" opacity=".6"/></svg>`;
  const mix = (a, b, k) => '#' + [1, 3, 5].map(i => Math.round(parseInt(a.substr(i, 2), 16) * (1 - k) + parseInt(b.substr(i, 2), 16) * k).toString(16).padStart(2, '0')).join('');
  let uid = 0, relayout = null;

  App.register({
    id: 'pizza', name: 'Dino pizza', say: '¡Dino pizza!', color: '#ffc27a', keepOnResize: true,
    resize() { if (relayout) relayout(); },
    art: () => `<div class="ta" style="left:36%;top:6%;width:60%;height:88%">${ART}</div>
      <div class="ta" style="left:0;top:30%;width:52%;height:70%">${Dino.svg('triceratops')}</div>`,
    start(stage, sess) {
      const W = stage.clientWidth, H = stage.clientHeight;
      const round = U.level('pizza');
      const nIng = Math.min(3 + Math.floor(round / 2), 6);
      const chopTaps = round < 3 ? 3 : round < 6 ? 4 : 5;
      const flourTaps = round < 3 ? 3 : 4, waterTaps = 3, heatNeed = 5;
      const slices = round < 2 ? 6 : 8;
      const ings = [BY.queso].concat(U.sample(INGS.slice(1), nIng - 1));
      const say = t => SFX.say(t);
      const u = ++uid;

      // ---- layout: work object in the middle, chef dino at the side (or below in portrait), tray at the bottom
      const land = W > H;
      const probe = U.el('div');
      probe.style.cssText = 'position:absolute;padding-bottom:env(safe-area-inset-bottom)';
      stage.appendChild(probe);
      const lift = Math.max(26, (parseFloat(getComputedStyle(probe).paddingBottom) || 0) + 12);
      probe.remove();
      // everything lives in a "world" sized to the screen at the start; if the phone's bars appear or hide,
      // the world is scaled to fit instead of restarting (only turning the phone restarts)
      const world = U.el('div', 'pz-world');
      world.style.width = W + 'px'; world.style.height = H + 'px';
      stage.appendChild(world);
      relayout = () => {
        const w2 = stage.clientWidth, h2 = stage.clientHeight;
        if ((w2 > h2) !== land) { App.restart(); return; }
        const k = Math.min(w2 / W, h2 / H);
        world.style.transform = `translate(${(w2 - W * k) / 2}px, ${(h2 - H * k) / 2}px) scale(${k})`;
      };
      const T = Math.max(70, Math.min(110, Math.min(W, H) * 0.18));
      const top = 70, bot = H - T - 14 - lift;
      let S, D, cx, cy, dx, dy, bx, by;
      if (land) {
        S = Math.min((bot - top) * 0.92, W * 0.42);
        D = Math.min(W * 0.26, (bot - top) * 0.8);
        cx = Math.max(W / 2, D + 24 + S / 2); cy = (top + bot) / 2;
        dx = D / 2 + 12; dy = bot - D * 196 / 260 / 2;
        bx = W - 62; by = cy;
      } else {
        D = Math.min(W * 0.5, (bot - top) * 0.32);
        S = Math.min(W * 0.8, bot - top - D * 196 / 260 - 20);
        cx = W / 2; cy = top + (bot - D * 196 / 260 - top) / 2;
        dx = W * 0.32; dy = bot - D * 196 / 260 / 2;
        bx = W - 60; by = bot - 54;
      }
      const Dh = D * 196 / 260;
      const trayY = H - lift - (T + 14) / 2;
      const slotX = (i, n) => W / 2 + (i - (n - 1) / 2) * Math.min(W * 0.94 / n, T * 1.4);

      const steps = U.el('div', 'pz-steps', '<i></i>'.repeat(9));
      world.appendChild(steps);
      const setStep = k => steps.querySelectorAll('i').forEach((d, j) => { d.className = j < k ? 'done' : j === k ? 'on' : ''; });
      const tray = U.el('div', 'pz-tray');
      tray.style.height = (T + 14 + lift) + 'px';
      world.appendChild(tray);
      const chefId = CHEFS[round % CHEFS.length], chefD = Dino.BY[chefId];
      const chef = U.el('div', 'pz-chef', Dino.svg(chefId));
      U.size(chef, D, Dh); U.place(chef, dx, dy);
      world.appendChild(chef);
      const chefHop = () => U.restart(chef.firstChild, 'bounce');

      let ph = null, busy = false;
      const pt = e => { const r = world.getBoundingClientRect(), k = r.width / W; return { x: (e.clientX - r.left) / k, y: (e.clientY - r.top) / k }; };
      sess.on(stage, 'pointerdown', e => {
        if (e.target.closest('.pz-btn')) return;
        SFX.unlock();
        if (e.target.closest('.pz-chef') && !(ph && ph.chef)) {
          SFX.roar(); chefHop(); sess.wait(600, () => say(chefD.say)); return;
        }
        ph && ph.down && ph.down(e, pt(e));
      });
      sess.on(window, 'pointermove', e => { ph && ph.move && ph.move(e, pt(e)); });
      const up = e => { ph && ph.up && ph.up(e, pt(e)); };
      sess.on(window, 'pointerup', up);
      sess.on(window, 'pointercancel', up);
      U.idle(sess, stage, 6000, () => { if (ph && ph.hint && !busy) ph.hint(); });

      const fadeOut = (el, ms) => { el.classList.add('pz-gone'); sess.wait(ms || 450, () => el.remove()); };
      function nextBtn(label, fn) {
        const b = U.el('button', 'pz-btn', CHECK);
        b.setAttribute('aria-label', label);
        U.size(b, 84, 84); U.place(b, bx, by);
        world.appendChild(b);
        sess.on(b, 'click', () => { SFX.unlock(); SFX.pop(); b.remove(); fn(); });
        return b;
      }
      // little drops falling from (x0,y0) to around (x1,y1)
      function drops(x0, y0, x1, y1, color, n) {
        for (let i = 0; i < n; i++) {
          const p = U.el('div', 'pz-drop');
          p.style.left = (x0 + U.rand(-8, 8)) + 'px'; p.style.top = (y0 + U.rand(-6, 6)) + 'px';
          p.style.background = color;
          p.style.setProperty('--dx', (x1 - x0 + U.rand(-S * 0.15, S * 0.15)) + 'px');
          p.style.setProperty('--dy', (y1 - y0 + U.rand(-10, 10)) + 'px');
          p.style.animationDelay = (i * 0.03) + 's';
          world.appendChild(p);
          setTimeout(() => p.remove(), 900);
        }
      }

      // the pizza itself (dough ball → base → sauce → toppings → baked → eaten)
      const wrap = U.el('div', 'pz-obj pz-pizza', pizzaSvg(u));
      U.size(wrap, S, S); U.place(wrap, cx, cy);
      const pz = wrap.firstChild;
      const q = s => pz.querySelector(s);
      const toPz = p => ({ x: (p.x - wrap._x) * 220 / S, y: (p.y - wrap._y) * 220 / S });
      const fromPz = p => ({ x: wrap._x + p.x * S / 220, y: wrap._y + p.y * S / 220 });
      let sauceColor = SAUCES[0].c;

      // ---- 1 + 2: flour and water into the bowl --------------------------------
      function phaseBowl() {
        setStep(0);
        const bw = S * 0.85, bh = bw * 170 / 220;
        const bowl = U.el('div', 'pz-obj', BOWL);
        U.size(bowl, bw, bh); U.place(bowl, cx, cy + S * 0.1);
        const ts = S * 0.34;
        const tool = U.el('div', 'pz-tool', BAG);
        U.size(tool, ts, ts * 1.3); U.place(tool, cx + bw * 0.4, cy - bh * 0.42);
        world.append(bowl, tool);
        const flour = bowl.querySelector('.flour'), water = bowl.querySelector('.water');
        let f = 0, w = 0;
        const into = () => [tool._x - tool._w * 0.45, tool._y - tool._h * 0.2, bowl._x, bowl._y - bh * 0.22];
        ph = {
          hint: () => U.restart(tool, 'pour'),
          down() {
            if (busy) return;
            U.restart(tool, 'pour');
            const [x0, y0, x1, y1] = into();
            if (f < flourTaps) {
              f++; SFX.poof();
              sess.wait(120, () => drops(x0, y0, x1, y1, '#fffdf6', 10));
              const k = f / flourTaps;
              flour.style.display = '';
              flour.setAttribute('transform', `translate(110 66) scale(${0.35 + 0.65 * k} ${k}) translate(-110 -66)`);
              if (f === flourTaps) {
                busy = true;
                sess.wait(800, () => {
                  SFX.good(); chefHop(); setStep(1);
                  tool.innerHTML = JUG; U.restart(tool, 'bounce');
                  say('¡Ahora el agua!');
                  busy = false;
                });
              }
            } else if (w < waterTaps) {
              w++; SFX.splash();
              sess.wait(120, () => drops(x0, y0, x1, y1, '#7cc9f0', 8));
              const k = w / waterTaps;
              water.setAttribute('rx', 14 + 26 * k); water.setAttribute('ry', 5 + 7 * k);
              if (w === waterTaps) {
                busy = true;
                sess.wait(700, () => { fadeOut(tool); phaseStir(bowl, flour, water); });
              }
            }
          }
        };
        say('¡Vamos a hacer una pizza! ¡Echa la harina!');
      }

      // ---- 3: stir flour and water into dough (move the spoon round and round) ------
      function phaseStir(bowl, flour, water) {
        setStep(2); SFX.good(); chefHop();
        const mixed = bowl.querySelector('.mixed');
        mixed.style.display = ''; mixed.style.opacity = 0;
        const sw = S * 0.16, sh = sw * 4;
        const spoon = U.el('div', 'pz-spoon', SPOON);
        U.size(spoon, sw, sh);
        const midY = bowl._y - bowl._h * 0.15, ex = bowl._w * 0.32, ey = bowl._h * 0.15;
        const put = p => {
          let ux = (p.x - bowl._x) / ex, uy = (p.y - midY) / ey;
          const m = Math.hypot(ux, uy);
          if (m > 1) { ux /= m; uy /= m; }
          U.place(spoon, bowl._x + ux * ex, midY + uy * ey - sh * 0.32);
          spoon.style.transform = `rotate(${(ux * 18).toFixed(1)}deg)`;
        };
        put({ x: bowl._x + ex * 0.5, y: midY });
        world.appendChild(spoon);
        const need = S * (round < 3 ? 4 : 6);
        let acc = 0, lastSq = 0, last = null, pid = null;
        busy = false;
        const stir = amt => {
          if (busy) return;
          acc += amt;
          const k = Math.min(1, acc / need);
          flour.style.opacity = water.style.opacity = 1 - k;
          mixed.style.opacity = k;
          if (acc - lastSq > S * 0.4) { lastSq = acc; SFX.squish(); U.restart(bowl, 'wiggle'); }
          if (k >= 1) {
            busy = true; last = null;
            SFX.good(); chefHop(); say('¡Masa!');
            sess.wait(800, () => { fadeOut(bowl); fadeOut(spoon); phaseKnead(); });
          }
        };
        ph = {
          hint: () => U.restart(spoon, 'wiggle'),
          down(e, p) { if (busy) return; pid = e.pointerId; last = p; put(p); stir(S * 0.2); },
          move(e, p) { if (!last || busy || e.pointerId !== pid) return; stir(U.dist(p.x, p.y, last.x, last.y)); last = p; put(p); },
          up(e) { if (e.pointerId === pid) last = null; }
        };
        say('¡A mezclar! ¡Da vueltas con la cuchara!');
      }

      // ---- 4: knead and roll the dough (rub back and forth) ----------------------
      function phaseKnead() {
        setStep(3); chefHop();
        pz.style.transform = 'scale(.45)';
        world.appendChild(wrap);
        U.restart(wrap, 'bounce');
        const ball = q('.ball');
        const pin = U.el('div', 'pz-pin', PIN);
        U.size(pin, S * 0.9, S * 0.2); U.place(pin, cx, cy + S * 0.36);
        world.appendChild(pin);
        const need = S * (round < 3 ? 6 : 9);
        let acc = 0, lastSq = 0, last = null, pid = null;
        busy = false;
        const grow = amt => {
          if (busy) return;
          acc += amt;
          const k = Math.min(1, acc / need);
          pz.style.transform = `scale(${0.45 + 0.55 * k})`;
          ball.style.opacity = 1 - k;
          if (acc - lastSq > S * 0.45) { lastSq = acc; SFX.squish(); U.restart(wrap, 'squish'); }
          if (k >= 1) {
            busy = true; last = null;
            fadeOut(pin);
            sess.wait(500, () => { ball.style.display = 'none'; SFX.good(); chefHop(); phaseSauce(); });
          }
        };
        const movePin = p => U.place(pin, Math.max(cx - S * 0.35, Math.min(cx + S * 0.35, p.x)), Math.max(cy - S * 0.45, Math.min(cy + S * 0.45, p.y)));
        ph = {
          hint: () => U.restart(pin, 'wiggle'),
          down(e, p) { if (busy) return; pid = e.pointerId; last = p; movePin(p); grow(S * 0.3); },
          move(e, p) { if (!last || busy || e.pointerId !== pid) return; grow(U.dist(p.x, p.y, last.x, last.y)); last = p; movePin(p); },
          up(e) { if (e.pointerId === pid) last = null; }
        };
        say('¡Amasa la masa! ¡Frota, frota!');
      }

      // ---- 5: sauces: pick a bottle, rub it over the pizza ----------------------
      function phaseSauce() {
        setStep(4);
        busy = false;
        const sauce = q('.sauce');
        const bh = T * 0.95, bw = bh * 60 / 110;
        let cur = SAUCES[0];
        const bottles = SAUCES.map((s, i) => {
          const b = U.el('div', 'pz-bottle' + (i ? '' : ' on'), bottleSvg(s.c));
          b.setAttribute('aria-label', s.name);
          U.size(b, bw, bh); U.place(b, slotX(i, SAUCES.length), trayY);
          b._s = s;
          world.appendChild(b);
          return b;
        });
        const cells = [];
        for (let x = -76; x <= 76; x += 16) for (let y = -76; y <= 76; y += 16) if (x * x + y * y <= 80 * 80) cells.push({ x, y, on: false });
        let cov = 0, lastP = null, painting = false, shown = false, n = 0, pid = null, live = 0;
        // splats are baked into one picture every 120 so he can spread sauce for as long as he likes
        const cv = document.createElement('canvas');
        cv.width = cv.height = 440;
        const g2 = cv.getContext('2d');
        function flatten() {
          const cs = [...sauce.querySelectorAll('circle')];
          cs.forEach(c => { g2.fillStyle = c.getAttribute('fill'); g2.beginPath(); g2.arc((+c.getAttribute('cx') + 110) * 2, (+c.getAttribute('cy') + 110) * 2, +c.getAttribute('r') * 2, 0, Math.PI * 2); g2.fill(); });
          live = 0;
          const old = [...sauce.querySelectorAll('image')];
          const im = document.createElementNS(NS, 'image');
          ['x', 'y'].forEach(a => im.setAttribute(a, -110));
          ['width', 'height'].forEach(a => im.setAttribute(a, 220));
          im.setAttribute('href', cv.toDataURL());
          sauce.insertBefore(im, sauce.firstChild);
          let done = false;
          const swap = () => { if (done) return; done = true; cs.forEach(c => c.remove()); old.forEach(o => o.remove()); };
          im.addEventListener('load', swap, { once: true });
          sess.wait(500, swap);
        }
        function paint(p) {
          if (p.x * p.x + p.y * p.y > 96 * 96) { lastP = null; return; }
          if (lastP && U.dist(p.x, p.y, lastP.x, lastP.y) < 7) return;
          lastP = p;
          const r = U.rand(15, 20);
          const c = document.createElementNS(NS, 'circle');
          c.setAttribute('cx', p.x.toFixed(1)); c.setAttribute('cy', p.y.toFixed(1)); c.setAttribute('r', r.toFixed(1));
          c.setAttribute('fill', cur.c);
          sauce.appendChild(c);
          if (++live >= 120) flatten();
          if (++n % 8 === 0) SFX.paint();
          cells.forEach(c => { if (!c.on && U.dist(c.x, c.y, p.x, p.y) < r + 4) { c.on = true; cov++; } });
          if (!shown && cov >= cells.length * 0.45) {
            shown = true;
            SFX.good(); chefHop(); say('¡Qué rica salsa!');
            nextBtn('¡Listo!', () => { painting = false; bottles.forEach(b => fadeOut(b)); phaseChop(); });
          }
        }
        ph = {
          hint: () => U.restart(bottles.find(b => b._s === cur), 'pop'),
          down(e, p) {
            const b = e.target.closest('.pz-bottle');
            if (b) {
              cur = b._s; sauceColor = cur.c;
              bottles.forEach(x => x.classList.toggle('on', x === b));
              SFX.pop(); say(cur.name);
            }
            // any finger down starts a stroke, even from the bottle or the edge: it paints once it reaches the pizza
            painting = true; pid = e.pointerId; lastP = null;
            paint(toPz(p));
          },
          move(e, p) { if (painting && e.pointerId === pid) paint(toPz(p)); },
          up(e) { if (e.pointerId === pid) { painting = false; lastP = null; } }
        };
        say('¡Elige la salsa y úntala!');
      }

      // ---- 6: chop every ingredient on the board ---------------------------------
      const bowls = [];
      function phaseChop() {
        setStep(5);
        wrap.classList.add('away');
        const BW = Math.min(S * 1.3, land ? W * 0.5 : W * 0.92), BH = BW / 1.5;
        const board = U.el('div', 'pz-obj', BOARD);
        U.size(board, BW, BH); U.place(board, cx, cy);
        const WS = BH * 0.62, KW = WS * 1.4;
        const wx = cx + BW * 0.14, wy = cy;
        const knife = U.el('div', 'pz-knife', KNIFE);
        U.size(knife, KW, KW * 50 / 160); U.place(knife, wx + KW * 0.22, wy - WS * 0.2);
        world.append(board, knife);
        const bs = Math.min(T * 0.95, W * 0.9 / nIng);
        let k = 0, t = 0, whole = null, pile = [];
        function next() {
          if (k >= ings.length) {
            SFX.good(); chefHop();
            fadeOut(board); fadeOut(knife);
            sess.wait(450, () => { wrap.classList.remove('away'); phaseBuild(); });
            return;
          }
          const g = ings[k];
          t = 0;
          whole = U.el('div', 'pz-whole in', `<svg viewBox="-50 -50 100 100">${g.whole}</svg>`);
          U.size(whole, WS, WS); U.place(whole, wx, wy);
          world.appendChild(whole);
          say(g.name);
          busy = false;
        }
        function collect() {
          const g = ings[k];
          const b = U.el('div', 'pz-bowl pop', bowlSvg(g));
          b.setAttribute('aria-label', g.name);
          U.size(b, bs, bs); U.place(b, slotX(k, nIng), trayY);
          b._g = g;
          world.appendChild(b); bowls.push(b);
          pile.forEach(p => { U.place(p, b._x + U.rand(-8, 8), b._y - bs * 0.2); p.style.opacity = 0; p.style.transform = 'scale(.5)'; sess.wait(550, () => p.remove()); });
          pile = [];
          SFX.plop();
          k++;
          sess.wait(650, next);
        }
        ph = {
          hint: () => U.restart(knife, 'chop'),
          down() {
            if (busy || !whole) return;
            t++;
            U.restart(knife, 'chop'); SFX.chop();
            whole.style.transform = `scale(${1 - 0.45 * t / chopTaps})`;
            const ps = WS * 0.3;
            for (let j = 0; j < 2; j++) {
              const p = U.el('div', 'pz-piece', `<svg viewBox="-14 -14 28 28">${ings[k].piece}</svg>`);
              U.size(p, ps, ps); U.place(p, wx, wy);
              world.appendChild(p);
              void p.offsetWidth;
              U.place(p, cx - BW * 0.26 + U.rand(-BW * 0.13, BW * 0.13), cy + U.rand(-BH * 0.28, BH * 0.28));
              p.style.transform = `rotate(${U.randi(0, 359)}deg)`;
              pile.push(p);
            }
            if (t >= chopTaps) {
              busy = true;
              const w = whole; whole = null;
              U.burst(world, w._x, w._y, 10, [ings[k].dot, '#fff']);
              fadeOut(w, 300);
              SFX.good();
              sess.wait(500, collect);
            }
          }
        };
        busy = true;
        say('¡A cortar!');
        sess.wait(700, next);
      }

      // ---- 7: build the pizza: tap a bowl or drag from it, as much as he likes --------
      function phaseBuild() {
        setStep(6);
        busy = false;
        const tops = q('.tops');
        const ps = 28 * S / 220;
        let drag = null, placed = 0, shown = false;
        function addTop(g, p) {
          if (tops.childElementCount >= 150) { SFX.boing(); return; }
          const el = document.createElementNS(NS, 'g');
          el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${U.randi(0, 359)})`);
          el.dataset.i = g.id;
          el.innerHTML = g.piece;
          tops.appendChild(el);
          SFX.plop();
          const s = fromPz(p);
          U.burst(world, s.x, s.y, 5, [g.dot, '#fff']);
          if (++placed >= 3 && !shown) {
            shown = true;
            say('¡Qué buena pinta! Pon más, o al horno.');
            nextBtn('¡Al horno!', () => { if (drag) { drag.el.remove(); drag = null; } phaseBake(); });
          }
        }
        ph = {
          hint: () => { const b = U.pick(bowls); if (b) U.restart(b, 'pop'); },
          down(e, p) {
            const b = e.target.closest('.pz-bowl');
            if (!b || busy || drag) return;
            U.restart(b, 'pop'); SFX.tap();
            const el = U.el('div', 'pz-piece pz-float', `<svg viewBox="-14 -14 28 28">${b._g.piece}</svg>`);
            U.size(el, ps * 1.15, ps * 1.15); U.place(el, p.x, p.y - ps * 0.6);
            world.appendChild(el);
            drag = { el, g: b._g, sx: p.x, sy: p.y, moved: false, pid: e.pointerId };
          },
          move(e, p) {
            if (!drag || e.pointerId !== drag.pid) return;
            if (U.dist(p.x, p.y, drag.sx, drag.sy) > 12) drag.moved = true;
            U.place(drag.el, p.x, p.y - ps * 0.6);
          },
          up(e) {
            if (!drag || e.pointerId !== drag.pid) return;
            const d = drag; drag = null;
            if (!d.moved) {
              // a tap drops a piece somewhere on the pizza
              const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * 70;
              const spot = { x: Math.cos(a) * r, y: Math.sin(a) * r }, s = fromPz(spot);
              d.el.classList.remove('pz-float');
              void d.el.offsetWidth;
              U.place(d.el, s.x, s.y);
              sess.wait(420, () => { d.el.remove(); addTop(d.g, spot); });
              return;
            }
            const spot = toPz({ x: d.el._x, y: d.el._y });
            if (spot.x * spot.x + spot.y * spot.y <= 88 * 88) { d.el.remove(); addTop(d.g, spot); }
            else fadeOut(d.el, 300);
          }
        };
        say('¡Pon los ingredientes en la pizza!');
      }

      // ---- 8: bake: into the oven, tap to stoke the fire --------------------------
      function phaseBake() {
        setStep(7);
        busy = true;
        bowls.forEach(b => fadeOut(b));
        const OW = land ? Math.min(W * 0.5, (bot - top) * 1.25) : Math.min(W * 0.92, (bot - top - Dh) * 1.2), OH = OW * 0.8;
        const back = U.el('div', 'pz-oven back', OVEN_BACK), front = U.el('div', 'pz-oven front', OVEN_FRONT);
        [back, front].forEach(o => { U.size(o, OW, OH); U.place(o, cx, cy); world.appendChild(o); });
        const fire = back.querySelector('.fire'), crust = q('.crust');
        const floorY = cy - OH / 2 + OH * 204 / 240, mouthW = OW * 116 / 300;
        const s = mouthW * 0.9 / S;
        sess.wait(500, () => { wrap.style.transform = `translate(0px, ${floorY - S * s * 0.16 - cy}px) scale(${s}, ${s * 0.32})`; SFX.swap(); });
        sess.wait(1500, () => { busy = false; say('¡Al horno! ¡Toca el fuego!'); });
        let heat = 0;
        ph = {
          hint: () => U.restart(back, 'wiggle'),
          down() {
            if (busy) return;
            heat++;
            SFX.whoosh();
            fire.style.transform = `scale(${1 + heat * 0.12})`;
            U.burst(world, cx, floorY - OH * 0.15, 8, ['#ff7a2f', '#ffd23f', '#ff5a5f']);
            crust.setAttribute('fill', mix('#f3c98a', '#d98a3e', heat / heatNeed));
            if (heat >= heatNeed) {
              busy = true;
              sess.wait(1200, () => {
                SFX.ding(); say('¡Ding! ¡Pizza lista!');
                pz.querySelectorAll('.tops g[data-i="queso"]').forEach(g => { g.innerHTML = MELT; });
                sess.wait(700, () => {
                  wrap.style.transform = '';
                  fadeOut(back, 600); fadeOut(front, 600);
                  sess.wait(900, phaseEat);
                });
              });
            }
          }
        };
      }

      // ---- 9: the dino eats it, one slice per tap, then play again -------------------
      function phaseEat() {
        setStep(8);
        chefHop();
        const steam = [0, 1, 2].map(i => {
          const st = U.el('div', 'pz-steam', STEAM);
          U.size(st, 22, 66); U.place(st, cx + (i - 1) * S * 0.22, cy - S * 0.5);
          st.style.animationDelay = (i * 0.6) + 's';
          world.appendChild(st);
          return st;
        });
        const step = 360 / slices, base = 180 - step / 2;
        const cuts = q('.cuts'), bites = q('.bites');
        const rad = a => a * Math.PI / 180;
        for (let i = 0; i < slices; i++) {
          const a = rad(base + i * step), l = document.createElementNS(NS, 'line');
          l.setAttribute('x2', (Math.cos(a) * 100).toFixed(1)); l.setAttribute('y2', (Math.sin(a) * 100).toFixed(1));
          cuts.appendChild(l);
        }
        // walk the dino up to the pizza
        const tx = land ? Math.max(D / 2, cx - S / 2 - D * 0.28) : cx - D * 0.3;
        const ty = land ? Math.min(bot - Dh / 2, cy + S / 2 - Dh / 2) : Math.min(bot - Dh / 2, cy + S / 2 + Dh * 0.3);
        chef.classList.add('walk'); U.place(chef, tx, ty);
        busy = true;
        sess.wait(1150, () => { chef.classList.remove('walk'); busy = false; say('¡Dale pizza a ' + chefD.name + '! ¡Toca la pizza!'); });
        const mouth = () => ({ x: chef._x + D * 0.32, y: chef._y - Dh * 0.12 });
        const dots = [ings[1] || ings[0], ings[2] || ings[0]].map(g => g.dot);
        let eaten = 0;
        ph = {
          chef: true,
          hint: () => chefHop(),
          down() {
            if (busy || eaten >= slices) return;
            const i = eaten++;
            const a1 = rad(base + i * step), a2 = rad(base + (i + 1) * step), mid = base + (i + 0.5) * step;
            const bite = document.createElementNS(NS, 'path');
            bite.setAttribute('d', `M0 0 L${(Math.cos(a1) * 125).toFixed(1)} ${(Math.sin(a1) * 125).toFixed(1)} A125 125 0 0 1 ${(Math.cos(a2) * 125).toFixed(1)} ${(Math.sin(a2) * 125).toFixed(1)}Z`);
            bite.setAttribute('fill', '#000');
            bites.appendChild(bite);
            const c = fromPz({ x: Math.cos(rad(mid)) * 55, y: Math.sin(rad(mid)) * 55 });
            const sl = U.el('div', 'pz-slice', sliceSvg(crustFill(), sauceColor, dots[0], dots[1]));
            U.size(sl, S * 0.34, S * 0.34 * 74 / 64); U.place(sl, c.x, c.y);
            sl.style.transform = `rotate(${mid + 90}deg)`;
            world.appendChild(sl);
            void sl.offsetWidth;
            const m = mouth();
            U.place(sl, m.x, m.y); sl.style.transform = `rotate(${mid + 90}deg) scale(.35)`; sl.style.opacity = 0;
            sess.wait(450, () => {
              sl.remove();
              SFX.munch(); U.restart(chef, 'chomp'); sess.wait(300, () => chef.classList.remove('chomp'));
              U.burst(world, m.x, m.y, 6, ['#d98a3e', '#f3c98a', sauceColor]);
              if (i === slices - 1) finish();
            });
          }
        };
        const crustFill = () => q('.crust').getAttribute('fill');
        function finish() {
          busy = true;
          steam.forEach(s => s.remove());
          sess.wait(500, () => {
            SFX.roar(); chef.firstChild.classList.add('dance');
            say('¡Ñam, ñam! ¡Qué pizza tan rica!');
            sess.wait(700, () => { SFX.win(); U.confetti(stage); });
            sess.wait(1500, () => U.award(stage, sess));
            U.levelUp('pizza');
            sess.wait(4200, () => {
              chef.firstChild.classList.remove('dance');
              const b = U.el('button', 'pz-btn big', AGAIN);
              b.setAttribute('aria-label', 'Otra pizza');
              U.size(b, 120, 120); U.place(b, cx, cy);
              world.appendChild(b);
              sess.on(b, 'click', () => { SFX.pop(); App.restart(); });
              say('¿Otra pizza?');
            });
          });
        }
      }

      phaseBowl();
    }
  });
})();
