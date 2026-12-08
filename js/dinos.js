/* Dino art engine: every dinosaur is drawn from code as SVG (no image files).
   All dinos face right inside viewBox "-10 -10 260 196". Ground is at y≈166. */
(function () {
  'use strict';
  const OL = '#2b2340', SW = 3.2, IV = '#fff4dc';
  const r1 = n => Math.round(n * 10) / 10;

  function shade(hex, amt) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [n >> 16, (n >> 8) & 255, n & 255].map(v =>
      Math.max(0, Math.min(255, Math.round(amt < 0 ? v * (1 + amt) : v + (255 - v) * amt))));
    return '#' + ch.map(v => v.toString(16).padStart(2, '0')).join('');
  }

  // ---- shape primitives -------------------------------------------------
  const E = (cx, cy, rx, ry, fill, rot) => ({ t: 'e', cx, cy, rx, ry, fill, rot });
  const P = (d, fill) => ({ t: 'p', d, fill });
  const S = (d, w, fill) => ({ t: 's', d, w, fill });
  const R = (x, y, w, h, rx, fill) => ({ t: 'r', x, y, w, h, rx, fill });

  function sh(s, mode) {
    const o = mode === 'o';
    const paint = o ? `fill="${OL}" stroke="${OL}" stroke-width="${SW * 2}" stroke-linejoin="round"` : `fill="${s.fill}"`;
    switch (s.t) {
      case 'e': {
        const tr = s.rot ? ` transform="rotate(${s.rot} ${s.cx} ${s.cy})"` : '';
        return `<ellipse cx="${r1(s.cx)}" cy="${r1(s.cy)}" rx="${r1(s.rx)}" ry="${r1(s.ry)}" ${paint}${tr}/>`;
      }
      case 'r': return `<rect x="${s.x}" y="${s.y}" width="${s.w}" height="${s.h}" rx="${s.rx}" ${paint}/>`;
      case 'p': return `<path d="${s.d}" ${paint}/>`;
      case 's': return `<path d="${s.d}" fill="none" stroke="${o ? OL : s.fill}" stroke-width="${o ? s.w + SW * 2 : s.w}" stroke-linecap="round" stroke-linejoin="round"/>`;
    }
  }
  // blob: shapes merge into one silhouette with a single outline around the union
  const blob = arr => arr.filter(Boolean).map(s => sh(s, 'o')).join('') + arr.filter(Boolean).map(s => sh(s, 'f')).join('');
  const part = s => blob([s]);
  const legs = (inner, cls) => `<g class="lg ${cls}">${inner}</g>`;

  const top = (cx, cy, rx, ry, x) => cy - ry * Math.sqrt(Math.max(0, 1 - ((x - cx) / rx) ** 2));
  function bez(p, t) {
    const u = 1 - t;
    return [0, 1].map(i => u * u * u * p[0][i] + 3 * u * u * t * p[1][i] + 3 * u * t * t * p[2][i] + t * t * t * p[3][i]);
  }
  const cub = p => `M${p[0]} C${p[1]} ${p[2]} ${p[3]}`;

  function horn(x, y, len, ang, w, fill) {
    const a = ang * Math.PI / 180, px = -Math.sin(a), py = Math.cos(a);
    const tx = x + len * Math.cos(a), ty = y + len * Math.sin(a);
    const bl = [x + px * w / 2, y + py * w / 2], br = [x - px * w / 2, y - py * w / 2];
    const bend = len * 0.1;
    const c1 = [(bl[0] + tx) / 2 - px * bend, (bl[1] + ty) / 2 - py * bend];
    const c2 = [(br[0] + tx) / 2 - px * bend * 0.6, (br[1] + ty) / 2 - py * bend * 0.6];
    const f = p => r1(p[0]) + ' ' + r1(p[1]);
    return P(`M${f(bl)} Q${f(c1)} ${r1(tx)} ${r1(ty)} Q${f(c2)} ${f(br)}Z`, fill || IV);
  }
  const plate = (x, by, h, fill) => P(`M${x - 9} ${by} Q${x - 14} ${by - h * 0.55} ${x} ${by - h} Q${x + 14} ${by - h * 0.55} ${x + 9} ${by}Z`, fill);

  function eye(x, y, r) {
    r = r || 7.5;
    return `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${OL}" stroke-width="2.4"/>` +
      `<circle cx="${r1(x + r * 0.22)}" cy="${r1(y + r * 0.05)}" r="${r1(r * 0.6)}" fill="${OL}"/>` +
      `<circle cx="${r1(x + r * 0.42)}" cy="${r1(y - r * 0.26)}" r="${r1(r * 0.24)}" fill="#fff"/>`;
  }
  const line = (d, w, col) => `<path d="${d}" fill="none" stroke="${col || OL}" stroke-width="${w || 3}" stroke-linecap="round" stroke-linejoin="round"/>`;
  const smile = d => line(d, 3);
  const cheek = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="${r || 5}" ry="${r1((r || 5) * 0.68)}" fill="#ff6f91" opacity=".42"/>`;
  const fillOnly = (d, col) => `<path d="${d}" fill="${col}"/>`;
  const toe = (x, y) => line(`M${x - 6} ${y} v-4 M${x} ${y} v-4 M${x + 6} ${y} v-4`, 2);
  const teeth = (pts) => pts.map(([x, y]) => `<path d="M${x} ${y} l3 5.5 l3 -5.5Z" fill="#fff" stroke="${OL}" stroke-width="1.4" stroke-linejoin="round"/>`).join('');

  function pattern(d, pts) {
    if (!d.pat) return '';
    const col = d.p || shade(d.c, -0.16);
    if (d.pat === 'spots') return pts.map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r1(r * 0.78)}" fill="${col}"/>`).join('');
    return pts.map(([x, y, r]) => line(`M${x - r * 0.4} ${r1(y - r * 1.6)} Q${x + r * 0.5} ${y} ${x - r * 0.1} ${r1(y + r * 1.3)}`, r * 0.9, col)).join('');
  }

  // ---- body plans ---------------------------------------------------------

  function cera(d) {
    const c = d.c, dk = shade(c, -0.2), bk = shade(c, -0.3);
    let s = '';
    s += legs(part(R(80, 112, 24, 50, 11, dk)), 'lgB') + legs(part(R(140, 112, 24, 50, 11, dk)), 'lgA');
    s += blob([P('M86 90 C56 86 26 98 4 130 C34 128 64 130 92 126Z', c), E(112, 102, 60, 40, c)]);
    s += fillOnly('M62 118 Q112 154 166 116 Q112 136 62 118Z', d.b);
    s += pattern(d, [[88, 84, 7], [112, 74, 6], [134, 88, 7], [74, 102, 5], [108, 98, 5]]);
    s += legs(part(R(94, 118, 26, 46, 12, c)) + toe(107, 164), 'lgA') + legs(part(R(152, 118, 26, 46, 12, c)) + toe(165, 164), 'lgB');
    // frill
    const fs = d.frill || 1, fx = 160, fy = 72, frx = 28 * fs, fry = 36 * fs, rot = -25, rr = rot * Math.PI / 180;
    const onFrill = (th, k) => {
      const a = th * Math.PI / 180, lx = frx * k * Math.cos(a), ly = fry * k * Math.sin(a);
      return [fx + lx * Math.cos(rr) - ly * Math.sin(rr), fy + lx * Math.sin(rr) + ly * Math.cos(rr)];
    };
    if (d.spikes) {
      const [n, len] = d.spikes;
      for (let i = 0; i < n; i++) {
        const th = n === 1 ? -100 : -175 + i * (135 / (n - 1));
        const [x, y] = onFrill(th, 0.8);
        s += part(horn(x, y, len + frx * 0.2, th + rot, 9, d.hc || IV));
      }
    }
    s += part(E(fx, fy, frx, fry, d.a, rot));
    s += `<ellipse cx="${fx + 3}" cy="${fy + 3}" rx="${r1(frx * 0.62)}" ry="${r1(fry * 0.62)}" fill="${shade(d.a, 0.32)}" transform="rotate(${rot} ${fx + 3} ${fy + 3})"/>`;
    if (d.frillDots) for (let th = -170; th <= 20; th += 27) { const [x, y] = onFrill(th, 0.84); s += `<circle cx="${r1(x)}" cy="${r1(y)}" r="3.4" fill="${shade(d.a, -0.25)}"/>`; }
    // horns sit behind the head so their bases hide
    if (d.brow) {
      const ba = d.browA || -68;
      s += part(horn(174, 80, d.brow + 8, ba - 4, 11, shade(IV, -0.12))) + part(horn(188, 80, d.brow + 8, ba + 4, 12));
    }
    if (d.nose) s += part(horn(208, 90, d.nose + 6, d.noseA || -78, 12));
    s += part(E(186, 96, 32, 25, c));
    if (d.boss) s += part(E(203, 78, 12, 7, IV));
    s += part(P('M210 90 Q232 98 220 116 Q210 114 204 110Z', bk));
    s += eye(190, 88, 8.5) + smile('M196 106 Q203 110 210 104') + cheek(181, 104);
    return s;
  }

  function stego(d) {
    const c = d.c, dk = shade(c, -0.2), B = [108, 98, 58, 42];
    let s = '';
    s += legs(part(R(78, 112, 22, 50, 10, dk)), 'lgB') + legs(part(R(138, 118, 22, 44, 10, dk)), 'lgA');
    const xs = [54, 70, 88, 106, 124, 142, 158], hs = [14, 22, 28, 32, 28, 20, 12];
    xs.forEach((x, i) => {
      const by = top(...B, x) + 10;
      if (d.kentro && i < 3) s += part(horn(x, by, hs[i] + 12, -100 - (3 - i) * 12, 9));
      else s += part(plate(x, by, hs[i] * (d.ps || 1), i % 2 ? d.a : shade(d.a, 0.15)));
    });
    if (d.thag) s += part(horn(20, 96, 24, -128, 8)) + part(horn(32, 94, 22, -98, 8)) + part(horn(14, 104, 20, -160, 7));
    if (d.kentro) s += part(horn(140, 112, 22, -20, 9));
    s += blob([P('M78 96 C50 90 26 86 2 98 C24 112 56 122 86 124Z', c), E(...B, c), S('M150 104 Q164 110 172 116', 22, c), E(182, 118, 19, 14, c)]);
    s += fillOnly('M64 118 Q108 152 160 120 Q108 136 64 118Z', d.b);
    s += pattern(d, [[86, 86, 6], [108, 76, 6], [130, 90, 6], [96, 104, 5]]);
    s += legs(part(R(92, 118, 24, 46, 11, c)) + toe(104, 164), 'lgA') + legs(part(R(150, 124, 22, 40, 10, c)) + toe(161, 164), 'lgB');
    s += eye(186, 112, 6.2) + smile('M191 122 Q196 125 200 120') + cheek(180, 122, 4);
    return s;
  }

  function ankylo(d) {
    const c = d.c, dk = shade(c, -0.2), B = d.sail ? [112, 112, 62, 28] : [112, 108, 64, 34];
    let s = '';
    s += legs(part(R(82, 122, 22, 42, 10, dk)), 'lgB') + legs(part(R(144, 122, 22, 42, 10, dk)), 'lgA');
    if (d.sail) {
      s += part(P('M58 104 Q56 40 98 30 Q138 28 152 100Z', d.a));
      for (let x = 70; x <= 140; x += 12) s += line(`M${x} 98 L${r1(x + (x - 104) * 0.25)} ${r1(top(104, 100, 50, 68, x) + 6)}`, 2.2, shade(d.a, -0.3));
    }
    if (!d.sail) s += part(horn(176, 106, 12, -150, 8)) + part(horn(180, 104, 12, -110, 8));
    s += blob([P('M84 102 C56 102 36 104 16 106 C34 118 60 124 90 126Z', c), E(...B, c), E(184, 116, 22, 17, c)]);
    if (d.club) s += part(E(16, 108, 16, 12, dk));
    s += fillOnly('M62 122 Q112 148 168 120 Q112 136 62 122Z', d.b);
    if (d.armor !== false && !d.sail) {
      [62, 80, 98, 116, 134, 152].forEach(x => { s += part(E(x, top(...B, x) + 9, 8, 6, shade(c, -0.14))); });
      [71, 89, 107, 125, 143].forEach(x => { s += part(E(x, top(...B, x) + 24, 6, 5, shade(c, -0.1))); });
    }
    if (d.spk) [70, 100, 130, 156].forEach((x, i) => { s += part(horn(x, top(...B, x) + 2, d.spk + (d.shoulder && i === 3 ? 8 : 0), -90 + (x - 112) * 0.5, 9)); });
    if (d.sail) s += pattern(d, [[90, 106, 5], [118, 100, 5], [142, 110, 4]]);
    s += legs(part(R(96, 126, 24, 40, 11, c)) + toe(108, 166), 'lgA') + legs(part(R(156, 126, 24, 40, 11, c)) + toe(168, 166), 'lgB');
    s += eye(190, 110, 6.5) + smile('M194 121 Q199 124 204 119') + cheek(184, 121, 4);
    if (d.sail) s += teeth([[194, 120]]);
    return s;
  }

  const NECKS = {
    tall: { n: [[138, 94], [150, 64], [156, 42], [160, 24]], w: 24, h: [173, 20, 20, 13], bump: [164, 12, 11, 8], rot: -8,
      tail: 'M66 92 C38 88 18 74 2 54 C14 92 40 112 74 118Z' },
    long: { n: [[142, 94], [168, 86], [190, 74], [206, 62]], w: 22, h: [217, 59, 18, 12], rot: 0,
      tail: 'M64 92 C34 92 12 100 -6 104 C18 114 44 118 70 118Z' },
    xlong: { n: [[142, 92], [176, 76], [200, 42], [212, 14]], w: 19, h: [222, 10, 17, 11], rot: -4,
      tail: 'M64 92 C34 92 12 100 -6 104 C18 114 44 118 70 118Z' },
    mid: { n: [[140, 92], [154, 74], [166, 58], [178, 48]], w: 24, h: [190, 45, 19, 13], rot: -4,
      tail: 'M64 92 C36 94 18 104 2 122 C26 120 48 120 72 120Z' }
  };
  function sauro(d) {
    const c = d.c, dk = shade(c, -0.2), N = NECKS[d.neck || 'long'], B = [102, 100, 56, 36];
    let s = '';
    s += legs(part(R(72, 108, 24, 58, 11, dk)), 'lgB') + legs(part(R(132, 104, 24, 62, 11, dk)), 'lgA');
    if (d.neckSpines) for (let t = 0.08; t <= 0.9; t += 0.11) {
      const [x, y] = bez(N.n, t);
      s += part(horn(x - 3, y - 6, 22, -118, 6)) + part(horn(x + 3, y - 4, 18, -96, 6, shade(IV, -0.1)));
    }
    s += blob([P(N.tail, c), E(...B, c, N.rot), S(cub(N.n), N.w, c), E(...N.h, c), N.bump && E(...N.bump, c)]);
    s += fillOnly('M58 116 Q102 148 152 114 Q102 132 58 116Z', d.b);
    s += pattern(d, [[80, 86, 7], [102, 76, 6], [124, 84, 7], [92, 100, 5], [116, 102, 5]]);
    if (d.armor) [[78, 84], [96, 74], [114, 74], [132, 82], [88, 96], [108, 92], [126, 98]].forEach(([x, y]) => { s += part(E(x, y, 5, 4, shade(c, -0.18))); });
    s += legs(part(R(86, 112, 26, 56, 12, c)) + toe(99, 168), 'lgA') + legs(part(R(146, 110, 26, 58, 12, c)) + toe(159, 168), 'lgB');
    const [hx, hy] = N.h;
    s += eye(hx + 3, hy - 3, 5.6) + smile(`M${hx + 8} ${hy + 5} Q${hx + 13} ${hy + 7} ${hx + 17} ${hy + 2}`) + cheek(hx - 3, hy + 5, 3.6);
    return s;
  }

  const TH_HEADS = {
    rex: { neck: ['M132 80 C140 66 146 58 150 52', 30], head: P('M140 42 Q146 22 176 22 Q206 24 214 42 Q218 58 204 64 L160 68 Q142 62 140 42Z'),
      eye: [168, 38, 7.5], mouth: 'M170 54 Q190 60 211 51', teeth: [[182, 56.5], [194, 56.5], [204, 53.5]], nos: [207, 36], brow: 'M158 29 Q168 25 178 29' },
    slim: { neck: ['M132 80 C140 66 146 58 150 52', 24], head: P('M142 48 Q146 32 166 31 Q196 32 226 44 Q230 54 220 57 L162 62 Q144 60 142 48Z'),
      eye: [164, 43, 6.8], mouth: 'M176 53 Q198 57 222 51', teeth: [[190, 54.5], [204, 53.5]], nos: [221, 44] },
    small: { neck: ['M132 78 C142 58 150 42 156 32', 15], head: P('M150 30 Q154 16 168 17 Q180 18 184 28 Q186 36 176 38 L158 40 Q150 38 150 30Z'),
      beak: P('M180 24 Q196 28 200 34 Q190 38 178 36Z', IV), eye: [166, 26, 5.6], mouth: null },
    beak: { neck: ['M132 80 C140 66 146 58 150 52', 22], head: E(164, 46, 18, 16),
      beak: P('M176 40 Q194 44 194 56 Q186 62 174 58Z', IV), eye: [164, 42, 6.5], mouth: null }
  };
  function thero(d) {
    const c = d.c, dk = shade(c, -0.2), H = TH_HEADS[d.head || 'rex'];
    let s = '';
    s += legs(blob([E(96, 102, 17, 24, dk), R(88, 114, 15, 44, 7, dk), E(100, 159, 16, 7, dk)]), 'lgB');
    if (d.sail) {
      s += part(P('M64 82 Q64 22 104 12 Q140 12 150 70Z', d.a));
      for (let x = 74; x <= 140; x += 11) s += line(`M${x} 80 L${r1(x + (x - 104) * 0.2)} ${r1(top(104, 80, 46, 64, x) + 6)}`, 2.2, shade(d.a, -0.28));
    }
    if (d.wings) s += part(P('M128 84 Q136 40 182 26 Q176 40 186 44 Q172 52 180 60 Q164 66 170 76 Q152 80 150 92Z', shade(d.a, -0.1)));
    if (d.feathers) s += part(P('M14 54 Q-8 44 -10 60 Q-8 70 18 70Z', d.a));
    if (d.crests) s += part(P('M150 38 Q150 6 184 30Z', shade(d.a, -0.15))) + part(P('M158 36 Q162 4 196 34Z', d.a));
    if (d.horns) s += part(horn(156, 32, 16, -150, 9)) + part(horn(170, 28, 14, -40, 9));
    if (d.ovi) s += part(P('M152 36 Q154 14 172 22 Q170 32 166 36Z', d.a));
    const headShape = Object.assign({}, H.head, { fill: c });
    s += blob([P('M86 72 C54 64 26 64 -2 56 C20 84 56 104 94 108Z', c), E(108, 88, 46, 32, c, -15), S(H.neck[0], H.neck[1], c), headShape]);
    s += fillOnly('M80 104 Q108 128 146 98 Q112 112 80 104Z', d.b);
    s += pattern(d, [[86, 78, 6], [104, 70, 6], [122, 72, 6], [98, 88, 5]]);
    if (d.feathers) s += fillOnly('M30 66 Q50 74 70 72 Q50 82 26 74Z', shade(d.a, 0.2));
    // arm
    if (d.claws) s += part(S('M136 92 Q152 104 154 120', 10, c)) + line('M150 120 l-4 16 M155 121 l0 17 M160 119 l4 15', 3, IV);
    else s += part(S('M140 96 Q150 98 156 106', 8, c));
    if (d.feathers && !d.claws) s += part(P('M136 94 Q156 96 162 114 Q152 110 148 116 Q144 108 136 108Z', d.a));
    s += legs(blob([E(118, 102, 20, 27, c), R(111, 116, 16, 44, 7, c), E(124, 160, 18, 7, c)]) + toe(130, 166) +
      (d.sickle ? part(horn(116, 156, 12, -130, 5)) : ''), 'lgA');
    if (H.beak) s += part(H.beak);
    if (d.allo) s += part(E(178, 26, 7, 4, d.a));
    if (H.brow) s += line(H.brow, 3.2);
    s += eye(...H.eye);
    if (H.mouth) s += smile(H.mouth) + teeth(H.teeth);
    if (H.nos) s += `<circle cx="${H.nos[0]}" cy="${H.nos[1]}" r="2" fill="${OL}"/>`;
    s += cheek(H.eye[0] - 4, H.eye[1] + 12, 4.5);
    return s;
  }

  function orni(d) {
    const c = d.c, dk = shade(c, -0.2);
    let s = '';
    s += legs(blob([E(98, 110, 18, 24, dk), R(90, 122, 16, 38, 7, dk), E(102, 160, 16, 7, dk)]), 'lgB');
    if (d.crest === 'tube') s += part(S('M148 34 C136 20 118 14 98 10', 13, d.a));
    if (d.crest === 'fan') s += part(P('M136 34 Q138 2 170 4 Q184 20 170 32Z', d.a));
    if (d.crest === 'hatchet') s += part(P('M146 30 Q150 4 172 8 Q170 24 160 32Z', d.a)) + part(horn(146, 30, 18, -160, 7, shade(d.a, -0.1)));
    if (d.dome === 'spiky') s += part(horn(140, 30, 18, -165, 8)) + part(horn(138, 22, 16, -140, 8)) + part(horn(150, 16, 14, -110, 8));
    s += blob([P('M88 96 C58 102 28 114 -2 130 C28 134 62 132 96 124Z', c), E(110, 98, 42, 36, c, -20), S('M126 76 C132 64 138 56 146 50', 26, c), E(158, 46, 26, 20, c)]);
    s += fillOnly('M88 122 Q114 136 140 104 Q118 118 88 122Z', d.b);
    s += pattern(d, [[96, 86, 6], [114, 76, 6], [104, 104, 5], [124, 94, 5]]);
    if (d.dome) {
      s += part(P('M134 44 Q130 12 158 9 Q186 8 186 36 Q162 26 134 44Z', d.a));
      s += `<path d="M146 18 Q156 13 166 15" stroke="#fff" stroke-width="3" stroke-linecap="round" fill="none" opacity=".55"/>`;
      [[133, 44], [136, 35], [184, 37], [176, 30]].forEach(([x, y]) => { s += part(E(x, y, 3.2, 3.2, IV)); });
    }
    if (d.bump) s += part(E(166, 27, 6, 4, d.a));
    s += part(S('M134 92 Q146 100 150 112', 9, c));
    if (d.thumb) s += part(horn(152, 110, 9, -60, 5));
    s += legs(blob([E(120, 110, 20, 26, c), R(113, 124, 17, 38, 7, c), E(126, 160, 18, 7, c)]) + toe(132, 166), 'lgA');
    if (d.duck) s += part(P('M176 44 Q196 42 200 52 Q196 60 176 58Z', shade(d.b, -0.08)));
    s += eye(162, 42, 7.2) + smile(d.duck ? 'M178 55 Q186 57 194 54' : 'M168 54 Q175 58 182 53') + cheek(154, 55, 4.5);
    return s;
  }

  function ptero(d) {
    const c = d.c, a = d.a, ln = !!d.longNeck;
    const hx = ln ? 186 : 170, hy = ln ? 48 : 70;
    let s = '';
    s += part(P('M114 90 C92 60 54 36 10 30 C30 52 46 80 70 102 Q92 106 112 102Z', shade(a, -0.18)));
    s += line('M104 104 L96 122 M114 104 L110 124', 5, shade(c, -0.2));
    if (d.crest !== false) s += part(P(`M${hx - 6} ${hy - 6} L${hx - 50} ${hy - 30} L${hx - 2} ${hy + 6}Z`, d.cc || a));
    s += blob([E(122, 96, 30, 17, c, -10), S(ln ? `M138 88 C152 76 166 62 ${hx - 6} ${hy + 4}` : `M138 88 L${hx - 6} ${hy + 4}`, ln ? 11 : 14, c), E(hx, hy, 15, 12, c)]);
    s += fillOnly('M100 102 Q122 112 146 98 Q122 104 100 102Z', d.b);
    s += part(P(`M${hx + 9} ${hy - 5} L${hx + (ln ? 60 : 62)} ${hy + 10} L${hx + 9} ${hy + 9}Z`, d.bc || '#ffd166'));
    s += part(P('M128 92 C112 56 84 20 46 4 C56 34 70 74 96 104 Q114 108 130 104Z', a));
    s += line('M118 86 Q96 52 66 24', 2, shade(a, -0.25));
    s += eye(hx + 2, hy - 2, 6) + cheek(hx - 4, hy + 6, 3.4);
    return s;
  }

  function plesio(d) {
    const c = d.c, dk = shade(c, -0.2), x = !!d.xlong;
    const nk = x ? [[148, 92], [190, 80], [168, 40], [200, 18]] : [[148, 92], [176, 82], [188, 54], [196, 32]];
    const hx = x ? 210 : 204, hy = x ? 16 : 28;
    let s = '';
    s += part(E(92, 126, 24, 9, dk, 30)) + part(E(140, 126, 24, 9, dk, 20));
    s += blob([P('M70 100 C48 100 28 108 6 120 C30 122 52 120 76 116Z', c), E(112, 104, 50, 28, c), S(cub(nk), x ? 15 : 18, c), E(hx, hy, 16, 11, c)]);
    s += fillOnly('M72 114 Q112 140 156 112 Q112 126 72 114Z', d.b);
    s += pattern(d, [[96, 92, 6], [118, 86, 6], [136, 96, 5]]);
    s += part(E(98, 130, 26, 10, c, 35)) + part(E(150, 128, 26, 10, c, 25));
    s += eye(hx + 3, hy - 3, 5.4) + smile(`M${hx + 7} ${hy + 4} Q${hx + 12} ${hy + 6} ${hx + 16} ${hy + 1}`) + cheek(hx - 3, hy + 4, 3.4);
    return s;
  }

  function mosa(d) {
    const c = d.c, dk = shade(c, -0.2);
    let s = '';
    s += part(E(150, 126, 20, 8, dk, 30));
    s += blob([P('M66 92 C44 92 24 96 8 98 L-6 76 L0 102 L-6 124 L10 106 C30 110 50 112 70 114Z', c), E(112, 102, 60, 26, c), P('M158 84 Q192 74 232 90 Q230 104 204 108 L162 114Z', c)]);
    s += fillOnly('M70 112 Q120 134 196 106 Q120 120 70 112Z', d.b);
    s += pattern(d, [[90, 90, 6], [112, 84, 6], [134, 88, 6]]);
    s += part(E(100, 124, 22, 8, c, 25)) + part(E(160, 122, 22, 8, c, 30));
    s += smile('M178 100 Q204 104 228 96') + teeth([[188, 101.5], [200, 101.5], [212, 100.5]]);
    s += eye(178, 88, 6.8) + `<circle cx="226" cy="88" r="2" fill="${OL}"/>` + cheek(172, 98, 4);
    return s;
  }

  function ichthy(d) {
    const c = d.c, dk = shade(c, -0.2);
    let s = '';
    s += part(P('M104 76 Q112 48 132 74Z', dk));
    s += blob([P('M66 94 C46 94 26 92 12 90 L-4 62 L8 96 L-4 128 L14 102 C32 104 50 108 70 110Z', c), E(114, 96, 56, 28, c), P('M160 84 L232 96 L160 108Z', c)]);
    s += fillOnly('M74 108 Q118 132 166 104 Q120 118 74 108Z', d.b);
    s += pattern(d, [[96, 84, 5], [116, 78, 5], [134, 84, 5]]);
    s += part(E(132, 120, 20, 8, dk, 30)) + part(E(84, 116, 14, 6, dk, 25));
    s += eye(156, 88, 9.5) + smile('M168 100 Q180 102 192 99') + cheek(150, 104, 4);
    return s;
  }

  const PLANS = { cera, stego, ankylo, sauro, thero, orni, ptero, plesio, mosa, ichthy };

  // ---- the roster ---------------------------------------------------------
  const L = [
    // horned & frilled
    ['triceratops', 'Triceratops', 'cera', { c: '#4fa3e0', b: '#d3efff', a: '#ff9f43', brow: 38, nose: 14, pat: 'spots', p: '#3d8cc6' }],
    ['styracosaurus', 'Estiracosaurio', 'cera', { c: '#f2b134', b: '#fff1c4', a: '#d9603b', nose: 28, spikes: [6, 20] }],
    ['protoceratops', 'Protoceratops', 'cera', { c: '#e8c07a', b: '#fff3d6', a: '#c98b52', frill: 0.8, nose: 4 }],
    ['centrosaurus', 'Centrosaurio', 'cera', { c: '#8bc34a', b: '#e6f5c9', a: '#ff7043', nose: 26, noseA: -58, frill: 0.9, spikes: [2, 10] }],
    ['chasmosaurus', 'Chasmosaurio', 'cera', { c: '#ab7ddb', b: '#ecdfff', a: '#ffd54f', frill: 1.3, brow: 10, nose: 6, frillDots: true }],
    ['pentaceratops', 'Pentaceratops', 'cera', { c: '#ef7a6b', b: '#ffe0db', a: '#7cc6ff', frill: 1.2, brow: 30, nose: 10, spikes: [5, 6] }],
    ['torosaurus', 'Torosaurio', 'cera', { c: '#5c9e6e', b: '#d4f0db', a: '#ffb74d', frill: 1.35, brow: 30, nose: 6, pat: 'stripes' }],
    ['pachyrhinosaurus', 'Paquirrinosaurio', 'cera', { c: '#a1887f', b: '#efe3dc', a: '#80cbc4', boss: true, spikes: [3, 14] }],
    ['einiosaurus', 'Einiosaurio', 'cera', { c: '#7986cb', b: '#dfe3ff', a: '#ffcc80', nose: 22, noseA: -22, spikes: [2, 20] }],
    ['kosmoceratops', 'Kosmoceratops', 'cera', { c: '#26a69a', b: '#c9f1ec', a: '#f06292', brow: 20, browA: -112, spikes: [9, 6], frillDots: true }],
    // plates & armor
    ['stegosaurus', 'Estegosaurio', 'stego', { c: '#7cb342', b: '#e4f3cf', a: '#ff7043', thag: true, pat: 'spots' }],
    ['kentrosaurus', 'Kentrosaurio', 'stego', { c: '#ffb300', b: '#fff1c2', a: '#8d6e63', thag: true, kentro: true, ps: 0.8 }],
    ['ankylosaurus', 'Anquilosaurio', 'ankylo', { c: '#8d6e63', b: '#efe1d9', club: true, spk: 8 }],
    ['euoplocephalus', 'Euoplocéfalo', 'ankylo', { c: '#9e9d24', b: '#f2f1c2', club: true }],
    ['nodosaurus', 'Nodosaurio', 'ankylo', { c: '#78909c', b: '#e3eaee', spk: 10, shoulder: true }],
    ['sauropelta', 'Sauropelta', 'ankylo', { c: '#bf8f5a', b: '#f5e3cc', spk: 14, shoulder: true }],
    ['minmi', 'Minmi', 'ankylo', { c: '#4db6ac', b: '#d6f3ef', spk: 6 }],
    ['dimetrodon', 'Dimetrodón', 'ankylo', { c: '#e57373', b: '#ffe0e0', a: '#ffb74d', sail: true, pat: 'spots', p: '#c95b5b' }],
    // long necks
    ['brachiosaurus', 'Braquiosaurio', 'sauro', { c: '#66bb6a', b: '#dcf5d4', neck: 'tall', pat: 'spots', p: '#4f9a52' }],
    ['giraffatitan', 'Giraffatitan', 'sauro', { c: '#ffca28', b: '#fff4cc', neck: 'tall', pat: 'spots', p: '#c98b2a' }],
    ['diplodocus', 'Diplodocus', 'sauro', { c: '#9575cd', b: '#ece4ff', neck: 'long', pat: 'stripes', p: '#7c5cb8' }],
    ['apatosaurus', 'Apatosaurio', 'sauro', { c: '#90a4ae', b: '#e6edf0', neck: 'long' }],
    ['brontosaurus', 'Brontosaurio', 'sauro', { c: '#a1887f', b: '#f1e6e1', neck: 'long', pat: 'spots' }],
    ['argentinosaurus', 'Argentinosaurio', 'sauro', { c: '#ff8a65', b: '#ffe3d9', neck: 'long', pat: 'stripes' }],
    ['mamenchisaurus', 'Mamenquisaurio', 'sauro', { c: '#4dd0e1', b: '#d8f7fb', neck: 'xlong' }],
    ['camarasaurus', 'Camarasaurio', 'sauro', { c: '#aed581', b: '#eff8e2', neck: 'mid', pat: 'spots' }],
    ['amargasaurus', 'Amargasaurio', 'sauro', { c: '#ba68c8', b: '#f3e0f7', neck: 'mid', neckSpines: true }],
    ['saltasaurus', 'Saltasaurio', 'sauro', { c: '#ffb74d', b: '#fff0d9', neck: 'mid', armor: true }],
    ['dreadnoughtus', 'Dreadnoughtus', 'sauro', { c: '#607d8b', b: '#dde6ea', neck: 'long', pat: 'spots' }],
    // meat eaters & feathered friends
    ['trex', 'T. rex', 'thero', { c: '#5cb85c', b: '#e3f6c8', head: 'rex', pat: 'stripes', p: '#3f8f43' }],
    ['velociraptor', 'Velociraptor', 'thero', { c: '#ffa726', b: '#ffe9c7', a: '#8e5cc4', head: 'slim', feathers: true, sickle: true }],
    ['allosaurus', 'Alosaurio', 'thero', { c: '#d4a373', b: '#f8ead9', a: '#e53935', head: 'rex', allo: true, pat: 'stripes' }],
    ['spinosaurus', 'Espinosaurio', 'thero', { c: '#4fc3f7', b: '#dcf4ff', a: '#ff8a65', head: 'slim', sail: true }],
    ['dilophosaurus', 'Dilofosaurio', 'thero', { c: '#c0ca33', b: '#f4f6cc', a: '#ef5350', head: 'slim', crests: true, pat: 'spots' }],
    ['carnotaurus', 'Carnotaurio', 'thero', { c: '#e53935', b: '#ffd9d6', head: 'rex', horns: true }],
    ['giganotosaurus', 'Giganotosaurio', 'thero', { c: '#78909c', b: '#e5ecef', head: 'rex', pat: 'stripes' }],
    ['baryonyx', 'Barionix', 'thero', { c: '#8bc34a', b: '#ebf6dc', head: 'slim', claws: true }],
    ['compsognathus', 'Compsognathus', 'thero', { c: '#aed581', b: '#f1f8e6', head: 'small', pat: 'stripes' }],
    ['deinonychus', 'Deinonychus', 'thero', { c: '#5c6bc0', b: '#dde1f7', a: '#ffca28', head: 'slim', feathers: true, sickle: true }],
    ['utahraptor', 'Utahraptor', 'thero', { c: '#8d6e63', b: '#efe2dc', a: '#ef5350', head: 'slim', feathers: true, sickle: true }],
    ['gallimimus', 'Gallimimus', 'thero', { c: '#ffd54f', b: '#fff6d6', head: 'small' }],
    ['oviraptor', 'Oviraptor', 'thero', { c: '#4db6ac', b: '#d7f2ef', a: '#ff7043', head: 'beak', ovi: true, feathers: true }],
    ['therizinosaurus', 'Therizinosaurio', 'thero', { c: '#bcaaa4', b: '#f3eeec', a: '#8d6e63', head: 'small', feathers: true, claws: true }],
    ['microraptor', 'Microraptor', 'thero', { c: '#455a64', b: '#cfd8dc', a: '#4fc3f7', head: 'slim', feathers: true, wings: true }],
    ['archaeopteryx', 'Arqueoptérix', 'thero', { c: '#a1887f', b: '#efe5e1', a: '#ffcc80', head: 'beak', feathers: true, wings: true }],
    // duck-bills & dome heads
    ['pachycephalosaurus', 'Paquicefalosaurio', 'orni', { c: '#f4a259', b: '#ffefd6', a: '#7e57c2', dome: true, pat: 'spots', p: '#e08a3e' }],
    ['stygimoloch', 'Stygimoloch', 'orni', { c: '#4caf50', b: '#e2f5e3', a: '#ffca28', dome: 'spiky' }],
    ['parasaurolophus', 'Parasaurolophus', 'orni', { c: '#e57373', b: '#ffe3e3', a: '#ffd54f', crest: 'tube', duck: true, pat: 'stripes', p: '#cf5f5f' }],
    ['iguanodon', 'Iguanodonte', 'orni', { c: '#81c784', b: '#e8f6e9', thumb: true, pat: 'spots' }],
    ['corythosaurus', 'Coritosaurio', 'orni', { c: '#64b5f6', b: '#e1f1fe', a: '#ff8a65', crest: 'fan', duck: true }],
    ['lambeosaurus', 'Lambeosaurio', 'orni', { c: '#ffb74d', b: '#fff0db', a: '#8d6e63', crest: 'hatchet', duck: true }],
    ['maiasaura', 'Maiasaura', 'orni', { c: '#ce93d8', b: '#f7e8fa', a: '#ab47bc', duck: true, bump: true, pat: 'spots' }],
    ['edmontosaurus', 'Edmontosaurio', 'orni', { c: '#90a4ae', b: '#eceff1', duck: true, pat: 'stripes' }],
    // sky & sea
    ['pteranodon', 'Pteranodon', 'ptero', { c: '#ffcc80', b: '#fff3e0', a: '#ff7043' }],
    ['quetzalcoatlus', 'Quetzalcoatlus', 'ptero', { c: '#b0bec5', b: '#eceff1', a: '#5c6bc0', cc: '#e53935', longNeck: true }],
    ['plesiosaurus', 'Plesiosaurio', 'plesio', { c: '#4fc3f7', b: '#e1f5fe', pat: 'spots' }],
    ['elasmosaurus', 'Elasmosaurio', 'plesio', { c: '#26c6da', b: '#dff8fb', xlong: true }],
    ['mosasaurus', 'Mosasaurio', 'mosa', { c: '#5c6bc0', b: '#e0e4f7', pat: 'stripes' }],
    ['ichthyosaurus', 'Ictiosaurio', 'ichthy', { c: '#4dd0e1', b: '#e0f7fa', pat: 'spots' }]
  ];

  const LIST = L.map(([id, name, plan, o]) => Object.assign({ id, name, plan, say: name }, o));
  const BY = {};
  LIST.forEach(d => { BY[d.id] = d; });
  const cache = {};

  const wrap = (inner, cls, name) => `<svg class="dino ${cls || ''}" viewBox="-10 -10 260 196" xmlns="http://www.w3.org/2000/svg" aria-label="${name}" role="img">${inner}</svg>`;
  function svg(id, cls) {
    const d = BY[id];
    if (!cache[id]) cache[id] = PLANS[d.plan](d);
    return wrap(cache[id], cls, d.name);
  }

  // ---- colouring support ----
  // Draw with marker colours, then tag every painted shape with its region
  // (c body, b belly, a frill/plates/crest, p spots/stripes) and how much lighter/darker it was.
  const SENT = { c: '#c80000', b: '#00c800', a: '#0000c8', p: '#c8c800' };
  function region(hex) {
    const n = parseInt(hex.slice(1), 16), r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const fam = [['c', r, g, b], ['b', g, r, b], ['a', b, r, g], ['p', Math.min(r, g), b, b]];
    if (r !== g && fam[3]) fam.pop();
    for (const [k, main, o1, o2] of fam) {
      if (o1 !== o2 || main <= o1) continue;
      if (o1 === 0) return [k, main / 200 - 1];
      const amt = o1 / 255;
      if (Math.abs(main - (200 + 55 * amt)) <= 2) return [k, amt];
    }
    return null;
  }
  function paintable(id) {
    const d = Object.assign({}, BY[id], SENT);
    const inner = PLANS[d.plan](d).replace(/(fill|stroke)="(#[0-9a-f]{6})"/g, (m, k, hex) => {
      const r = region(hex);
      return r ? `${k}="#ffffff" data-r="${r[0]}" data-a="${r[1].toFixed(3)}" data-k="${k}"` : m;
    });
    return wrap(inner, 'paint', d.name);
  }

  const LAND = LIST.filter(d => !['ptero', 'plesio', 'mosa', 'ichthy'].includes(d.plan));
  const HERBIVORES = LIST.filter(d => ['cera', 'stego', 'ankylo', 'sauro', 'orni'].includes(d.plan) && d.id !== 'dimetrodon');

  window.Dino = { LIST, BY, LAND, HERBIVORES, svg, paintable, shade, OL };
})();
