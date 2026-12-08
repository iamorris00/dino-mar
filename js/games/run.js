/* Pachy Run: a gentle platformer. Pachy walks by itself; tap to jump (twice for a double jump).
   Rocks never hurt: Pachy just head-butts them to pieces. Collect berries, reach the nest. */
(function () {
  'use strict';
  const OL = '#2b2340';
  const uri = svg => `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
  const NS = 'xmlns="http://www.w3.org/2000/svg"';
  const MOUNTAINS = uri(`<svg ${NS} viewBox="0 0 600 200" preserveAspectRatio="none">
    <path d="M0 200 L0 130 L70 70 L140 120 L210 50 L290 130 L350 90 L400 140 L600 120 L600 200Z" fill="#b8d4f0"/>
    <path d="M420 200 L480 52 L512 52 L580 200Z" fill="#b49cc9"/><path d="M480 52 L512 52 L506 70 L498 62 L490 74Z" fill="#ff8a50"/>
    <circle cx="500" cy="34" r="12" fill="#ffffffaa"/><circle cx="516" cy="20" r="9" fill="#ffffff88"/>
    <path d="M0 200 L0 160 L90 110 L170 160 L260 120 L340 170 L430 140 L520 170 L600 150 L600 200Z" fill="#9cc5e8"/></svg>`);
  const PLANTS = uri(`<svg ${NS} viewBox="0 0 400 200">
    <path d="M86 200 Q92 130 80 80" stroke="#8a5a2b" stroke-width="12" fill="none" stroke-linecap="round"/>
    <path d="M80 80 Q50 60 20 84 M80 80 Q60 50 40 40 M80 80 Q100 50 130 50 M80 80 Q110 70 136 96 M80 80 Q84 56 80 34" stroke="#3f9e4f" stroke-width="16" fill="none" stroke-linecap="round"/>
    <ellipse cx="230" cy="190" rx="70" ry="38" fill="#5cb85c"/><ellipse cx="290" cy="196" rx="50" ry="26" fill="#4ea94f"/>
    <path d="M360 200 Q350 160 330 140 M360 200 Q362 150 370 130 M360 200 Q376 160 396 150" stroke="#3f9e4f" stroke-width="9" fill="none" stroke-linecap="round"/></svg>`);
  const GRASS = uri(`<svg ${NS} viewBox="0 0 60 30"><path d="M0 12 Q7.5 2 15 12 Q22.5 2 30 12 Q37.5 2 45 12 Q52.5 2 60 12 V30 H0Z" fill="#7cc35a"/>
    <path d="M0 12 Q7.5 2 15 12 Q22.5 2 30 12 Q37.5 2 45 12 Q52.5 2 60 12" fill="none" stroke="${OL}" stroke-width="3"/></svg>`);
  const BERRY = `<svg viewBox="0 0 100 100"><path d="M50 30 Q54 12 68 8" stroke="${OL}" stroke-width="6" fill="none" stroke-linecap="round"/>
    <path d="M54 18 Q74 6 84 20 Q68 30 54 18Z" fill="#6cc04a" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
    <circle cx="36" cy="60" r="24" fill="#e9435a" stroke="${OL}" stroke-width="6"/><circle cx="66" cy="62" r="24" fill="#c93a7a" stroke="${OL}" stroke-width="6"/>
    <circle cx="29" cy="52" r="6" fill="#fff" opacity=".7"/><circle cx="59" cy="54" r="6" fill="#fff" opacity=".7"/></svg>`;
  const ROCK = `<svg viewBox="0 0 100 90"><path d="M8 86 L4 52 L22 18 L52 6 L82 20 L96 56 L92 86Z" fill="#9aa1ab" stroke="${OL}" stroke-width="6" stroke-linejoin="round"/>
    <path d="M24 30 L46 18 M70 30 L84 54 M30 60 L50 52 L62 70" stroke="#c9ced6" stroke-width="6" fill="none" stroke-linecap="round"/></svg>`;
  const LOG = `<svg viewBox="0 0 200 40" preserveAspectRatio="none"><rect x="3" y="3" width="194" height="34" rx="17" fill="#b07842" stroke="${OL}" stroke-width="5"/>
    <path d="M30 14 H110 M60 26 H170" stroke="#8a5a2b" stroke-width="5" stroke-linecap="round"/><path d="M12 20 Q24 8 36 20" stroke="#d9a464" stroke-width="4" fill="none"/></svg>`;
  const NEST = `<svg viewBox="0 0 200 110"><ellipse cx="62" cy="58" rx="22" ry="28" fill="#fff3c4" stroke="${OL}" stroke-width="5"/>
    <ellipse cx="100" cy="52" rx="24" ry="31" fill="#d8f3ff" stroke="${OL}" stroke-width="5"/><ellipse cx="138" cy="58" rx="22" ry="28" fill="#ffe0ec" stroke="${OL}" stroke-width="5"/>
    <path d="M8 70 Q100 112 192 70 Q186 100 100 106 Q14 100 8 70Z" fill="#a8743f" stroke="${OL}" stroke-width="5" stroke-linejoin="round"/>
    <path d="M20 78 Q100 104 180 78 M30 92 Q100 108 170 92" stroke="#d9a464" stroke-width="4" fill="none"/></svg>`;
  let introDone = false;

  App.register({
    id: 'run', name: '¡Corre, Pachy!', say: '¡Corre, Pachy!', color: '#ffb26b',
    art: () => `<div class="ta" style="left:0;bottom:0;right:0;height:20%;background:#7cc35a;border-top:3px solid ${OL}"></div>
      <div class="ta" style="left:4%;top:16%;width:58%;height:70%">${Dino.svg('pachycephalosaurus')}</div>
      <div class="ta" style="left:64%;top:8%;width:18%;height:26%">${BERRY}</div>
      <div class="ta" style="left:68%;top:52%;width:24%;height:30%">${ROCK}</div>`,
    start(stage, sess) {
      const W = stage.clientWidth, H = stage.clientHeight;
      const level = U.level('run');
      const u = Math.min(H / 100, W / 62);
      const G = Math.round(H - Math.max(12 * u, H * 0.13));
      const PH = 22 * u, PW = PH * 260 / 196;
      const SPEED = 30 * u * (1 + 0.04 * Math.min(level, 8)), GRAV = 270 * u, JUMP = 108 * u;

      // background layers
      const far = U.el('div', 'layer'); const farH = G * 0.5;
      Object.assign(far.style, { top: (G - farH) + 'px', height: farH + 'px', backgroundImage: MOUNTAINS, backgroundSize: `${farH * 3}px ${farH}px` });
      const mid = U.el('div', 'layer'); const midH = Math.max(28 * u, G * 0.3);
      Object.assign(mid.style, { top: (G - midH + 2) + 'px', height: midH + 'px', backgroundImage: PLANTS, backgroundSize: `${midH * 2}px ${midH}px` });
      const ground = U.el('div', 'layer'); const gh = 6 * u;
      Object.assign(ground.style, { top: (G - gh * 0.45) + 'px', bottom: 0, background: `${GRASS} repeat-x 0 0 / ${gh * 2}px ${gh}px, linear-gradient(180deg, #c98d4f, #a8703a)` });
      stage.append(far, mid, ground);
      const world = U.el('div', 'world');
      stage.appendChild(world);

      // build the level
      const rocks = [], berries = [], plats = [];
      const add = (cls, html, x, y, w, h) => {
        const e = U.el('div', 'thing ' + cls, html);
        Object.assign(e.style, { left: (x - w / 2) + 'px', top: (y - h / 2) + 'px', width: w + 'px', height: h + 'px' });
        world.appendChild(e);
        return e;
      };
      const berry = (x, y) => { const r = 3.6 * u; berries.push({ x, y, r, el: add('berry', BERRY, x, y, r * 2.4, r * 2.4) }); };
      const rock = (x) => { const w = U.rand(10, 14) * u, h = w * 0.9; rocks.push({ x, w, h, el: add('rock', ROCK, x, G - h / 2 + u, w, h) }); return h; };
      const segs = 9 + 3 * Math.min(level, 7);
      let wx = W * 0.75;
      for (let i = 0; i < segs; i++) {
        const types = level === 0 ? ['rock', 'ground', 'air', 'ground', 'rock']
          : level < 4 ? ['rock', 'ground', 'air', 'plat', 'rock', 'air', 'plat']
            : ['rock', 'air', 'plat', 'rock', 'high', 'plat', 'rocks', 'high'];
        const t = i === 0 ? 'ground' : U.pick(types);
        if (t === 'rock') { const h = rock(wx); berry(wx, G - h - 11 * u); wx += 20 * u; }
        if (t === 'high') { for (let j = 0; j < 5; j++) berry(wx + j * 8 * u, G - (22 + 10 * Math.sin(Math.PI * j / 4)) * u); wx += 40 * u; }
        if (t === 'rocks') { rock(wx); rock(wx + 16 * u); wx += 36 * u; }
        if (t === 'ground') { for (let j = 0; j < 4; j++) berry(wx + j * 9 * u, G - 5 * u); wx += 36 * u; }
        if (t === 'air') { for (let j = 0; j < 5; j++) berry(wx + j * 9 * u, G - (6 + 12 * Math.sin(Math.PI * j / 4)) * u - 4 * u); wx += 45 * u; }
        if (t === 'plat') {
          const pw = 40 * u, top = G - 16 * u, x0 = wx;
          plats.push({ x0, x1: x0 + pw, top, el: add('log', LOG, x0 + pw / 2, top + 3 * u, pw, 6 * u) });
          for (let j = 0; j < 3; j++) berry(x0 + pw * (j + 1) / 4, top - 5 * u);
          wx += pw;
        }
        wx += U.rand(42, 62) * u;
      }
      const nestX = wx + 30 * u;
      const nest = add('nest', NEST, nestX, G - 9 * u, 34 * u, 19 * u);
      const mom = add('mom', `<div class="face-left" style="width:100%;height:100%">${Dino.svg('pachycephalosaurus')}</div>`, nestX + 26 * u, G - PH * 1.3 * 0.42, PW * 1.3, PH * 1.3);
      nest.style.zIndex = 3;

      // the runner
      const runner = U.el('div', 'runner walk', `<div class="tilt">${Dino.svg('pachycephalosaurus')}</div>`);
      U.size(runner, PW, PH);
      runner.style.left = runner.style.top = '0';
      world.appendChild(runner);

      // HUD
      const hud = U.el('div', 'hud', `${BERRY}<span>0</span>`);
      const track = U.el('div', 'track', `<div class="me"></div><div class="goal">${NEST}</div>`);
      stage.append(hud, track);
      const countEl = hud.querySelector('span'), me = track.querySelector('.me');

      let px = W * 0.3, py = G, vy = 0, air = false, jumps = 0, state = 'run', buttT = 0, buttRock = null, got = 0;
      const startX = px;

      function jump() {
        if (state === 'done' || jumps >= 2) return;
        vy = -JUMP * (jumps ? 0.85 : 1);
        jumps++; air = true;
        SFX.jump();
      }
      sess.on(stage, 'pointerdown', e => { e.preventDefault(); SFX.unlock(); jump(); });
      sess.on(window, 'keydown', e => { if (e.code === 'Space' || e.code === 'ArrowUp') { e.preventDefault(); jump(); } });

      function smash(r) {
        r.broken = true;
        r.el.style.visibility = 'hidden';
        SFX.smash();
        for (let i = 0; i < 7; i++) {
          const b = U.el('div', 'bit');
          const s = U.rand(2.5, 4.5) * u;
          Object.assign(b.style, { left: r.x + 'px', top: (G - r.h / 2) + 'px', width: s + 'px', height: s + 'px' });
          b.style.setProperty('--dx', U.rand(0, 30) * u + 'px');
          b.style.setProperty('--dy', U.rand(-30, 4) * u + 'px');
          world.appendChild(b);
          setTimeout(() => b.remove(), 850);
        }
      }

      function finish() {
        state = 'done';
        runner.classList.remove('walk', 'air', 'butt');
        SFX.win(); U.confetti(stage);
        sess.wait(1600, () => U.award(stage, sess));
        mom.querySelector('.dino').classList.add('dance');
        runner.querySelector('.dino').classList.add('dance');
        SFX.say(`¡Encontraste el nido! ¡Tienes ${got} moras!`);
        U.levelUp('run');
        sess.wait(5200, () => App.restart());
      }

      sess.loop(dt => {
        if (state === 'run') px += SPEED * dt;
        if (state === 'butt') {
          buttT -= dt;
          if (buttT <= 0) { smash(buttRock); state = 'run'; }
        }
        // vertical motion + landing on logs or ground
        const prev = py;
        vy += GRAV * dt; py += vy * dt;
        let landed = false;
        if (vy >= 0) {
          for (const p of plats) {
            if (px > p.x0 - PW * 0.3 && px < p.x1 + PW * 0.3 && prev <= p.top + 0.5 && py >= p.top) { py = p.top; landed = true; break; }
          }
          if (!landed && py >= G) { py = G; landed = true; }
        }
        if (landed) { if (air) SFX.tap(); vy = 0; air = false; jumps = 0; } else air = true;
        // rocks: bump, then head-butt them to pieces
        if (state === 'run') for (const r of rocks) {
          if (r.broken) continue;
          const front = px + PW * 0.32, left = r.x - r.w / 2;
          if (front >= left && px - PW * 0.3 < r.x + r.w / 2 && py > G - r.h + 2) {
            px = left - PW * 0.32;
            state = 'butt'; buttT = 0.4; buttRock = r;
            SFX.bonk();
            U.restart(r.el, 'shake');
            break;
          }
        }
        // berries
        const cy = py - PH * 0.5;
        for (const b of berries) {
          if (b.got) continue;
          if (U.dist(px + PW * 0.1, cy, b.x, b.y) < PH * 0.5 + b.r) {
            b.got = true; b.el.classList.add('got'); got++;
            countEl.textContent = got;
            SFX.berry();
          }
        }
        if (state !== 'done' && px >= nestX - PW * 0.9) finish();
        // draw
        const cam = px - W * 0.3;
        world.style.transform = `translate3d(${-cam}px,0,0)`;
        far.style.backgroundPosition = `${-cam * 0.15}px 0`;
        mid.style.backgroundPosition = `${-cam * 0.45}px 0`;
        ground.style.backgroundPosition = `${-cam}px 0, 0 0`;
        runner.style.transform = `translate3d(${px - PW / 2}px, ${py - PH * 0.91}px, 0)`;
        runner.classList.toggle('walk', state === 'run' && !air);
        runner.classList.toggle('air', air && state !== 'done');
        runner.classList.toggle('butt', state === 'butt');
        me.style.left = Math.min(100, (px - startX) / (nestX - startX) * 100) + '%';
      });

      if (!introDone || level === 0) {
        const tip = U.el('div', 'tapme', '¡Toca para saltar!');
        stage.appendChild(tip);
        sess.wait(4000, () => tip.remove());
        sess.wait(500, () => SFX.say('¡Toca para saltar! ¡Busca el nido!'));
        introDone = true;
      }
    }
  });
})();
