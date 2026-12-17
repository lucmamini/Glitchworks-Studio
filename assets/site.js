'use strict';
/* =====================================================================
   Glitchworks Studio – Startseite
   Hier oben stehen die Dinge, die ihr selbst pflegen könnt.
   ===================================================================== */

// Einladungslink zum Discord-Server, z. B. 'https://discord.gg/abc123'.
// Solange er leer ist, zeigen die Knöpfe „Discord-Link folgt“.
const DISCORD_URL = 'https://discord.gg/q9eJrrDfUk';

/* ===================================================================== */

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;

/* ---------- Discord-Knöpfe ---------- */
document.querySelectorAll('.js-discord').forEach((a) => {
  if (DISCORD_URL) {
    a.href = DISCORD_URL; a.target = '_blank'; a.rel = 'noopener';
  } else if (a.closest('.dc')) {
    a.textContent = 'Discord-Link folgt';
    a.setAttribute('aria-disabled', 'true');
    a.removeAttribute('href');
  }
});

/* ---------- Navigation wird beim Scrollen fest ---------- */
const nav = document.getElementById('nav');
const onNav = () => nav.classList.toggle('solid', scrollY > 40);
addEventListener('scroll', onNav, { passive: true }); onNav();

/* ---------- Pixel-Buchstaben fürs Team (im Stil des Logos) ---------- */
(() => {
  const FONT = {
    L: ['10000', '10000', '10000', '10000', '10000', '10000', '11111'],
    N: ['10001', '11001', '11001', '10101', '10011', '10011', '10001'],
    A: ['01110', '10001', '10001', '11111', '10001', '10001', '10001'],
  };
  document.querySelectorAll('.px[data-letter]').forEach((el) => {
    const rows = FONT[el.dataset.letter]; if (!rows) return;
    let r = '';
    rows.forEach((row, y) => [...row].forEach((c, x) => { if (c === '1') r += `<rect x="${x * 10}" y="${y * 10}" width="10" height="10"/>`; }));
    el.innerHTML = `<svg viewBox="-4 0 58 70" shape-rendering="crispEdges" aria-hidden="true">
      <g class="lc" fill="#00E5FF" style="mix-blend-mode:screen"><g transform="translate(-3 0)">${r}</g></g>
      <g class="lp" fill="#FF2E88" style="mix-blend-mode:screen"><g transform="translate(3 0)">${r}</g></g>
      <g fill="#F4F4F8">${r}</g></svg>`;
  });
})();

/* ---------- Canvas-Hilfe ---------- */
function fitCanvas(cv) {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const w = cv.clientWidth, h = cv.clientHeight;
  if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
  }
  const ctx = cv.getContext('2d'); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  return { ctx, w, h };
}
function whenVisible(el, cb) {
  let on = false;
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on) cb(); }, { rootMargin: '100px' }).observe(el);
  return () => on;
}

/* ---------- HERO: das G aus dem Logo, Pixel für Pixel ---------- */
(() => {
  const G = ['0111111111000', '1111111111100', '1100000000000', '1100000000000', '0110000111110',
             '0110000111110', '1100000001100', '1100000001100', '1111111111100', '0111111111000'];
  const DECO = [[13.0, 4.15, 'c'], [14.0, 4.15, 'c'], [13.5, 5.15, 'p'], [-2.2, 2.15, 'p'], [10.4, 9.6, 'd']];
  const COLS = 13, ROWS = 10, SUB = 3;
  const cv = document.getElementById('gcanvas');
  const hero = cv.parentElement;
  const isOn = whenVisible(hero, () => loop());
  const cells = [];
  G.forEach((row, y) => [...row].forEach((c, x) => {
    if (c !== '1') return;
    for (let sy = 0; sy < SUB; sy++) for (let sx = 0; sx < SUB; sx++) cells.push({ gx: x + sx / SUB, gy: y + sy / SUB, row: y });
  }));
  const layers = [
    { color: '#00E5FF', off: -0.3, push: 1.35 },
    { color: '#FF2E88', off: 0.3, push: 0.75 },
    { color: '#F4F4F8', off: 0, push: 1 },
  ];
  const parts = [];
  layers.forEach((L, li) => cells.forEach((c, i) => parts.push({
    L, li, gx: c.gx + L.off, gy: c.gy, row: c.row,
    x: 0, y: 0, vx: 0, vy: 0,
    t0: reduce ? 0 : 150 + c.gx * 45 + c.gy * 25 + rnd(0, 160) + li * 40,
    sx: rnd(-1, 1), sy: rnd(-1, 1), // Richtung beim Wegscrollen
    fx: rnd(-6, 6), fy: rnd(18, 42), // sanfter Start: Pixel steigen leicht von unten auf
  })));

  let W = 0, H = 0, S = 0, ox = 0, oy = 0, ctx, started = performance.now();
  let px = -1e4, py = -1e4, glitchUntil = 0, bands = [];
  const wordmark = document.querySelector('.wordmark');

  function layout() {
    ({ ctx, w: W, h: H } = fitCanvas(cv));
    // Platz zwischen Navigation und Textblock unten ausrechnen
    const inner = hero.querySelector('.hero-inner');
    const bottom = inner ? inner.getBoundingClientRect().top - hero.getBoundingClientRect().top : H - 340;
    const top = 84, gap = 36;
    const roomH = Math.max(120, bottom - top - gap);
    const room = Math.min(W * 0.7, roomH * COLS / ROWS, 460);
    S = Math.max(10, Math.floor(room / COLS));
    ox = (W - S * COLS) / 2; oy = top + (roomH - S * ROWS) / 2;
  }
  layout();
  parts.forEach((p) => { p.x = ox + p.gx * S + p.fx; p.y = oy + p.gy * S + p.fy; });
  addEventListener('resize', layout);

  hero.addEventListener('pointermove', (e) => { const r = cv.getBoundingClientRect(); px = e.clientX - r.left; py = e.clientY - r.top; }, { passive: true });
  hero.addEventListener('pointerleave', () => { px = py = -1e4; });
  hero.addEventListener('pointerdown', (e) => { if (e.target === cv || e.target === hero) glitch(0.8); });

  function glitch(power = 1) {
    const now = performance.now();
    glitchUntil = now + 110 + power * 60;
    bands = Array.from({ length: 1 + Math.round(rnd(1, 3) * power) }, () => ({ row: Math.floor(rnd(0, ROWS)), dx: rnd(-1.6, 1.6) * power }));
    if (wordmark) { wordmark.classList.add('glitch'); setTimeout(() => wordmark.classList.remove('glitch'), 120 + power * 70); }
  }

  let running = false;
  function loop() {
    if (running) return; running = true;
    const step = (now) => {
      if (!isOn()) { running = false; return; }
      const t = now - started;
      const scrollP = clamp(scrollY / (H * 0.85));
      const gl = now < glitchUntil;
      ctx.clearRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'source-over';
      const R = S * 3.2, R2 = R * R;
      const sp = S / SUB;
      for (let li = 0; li < 3; li++) {
        ctx.fillStyle = layers[li].color; ctx.globalAlpha = 1;
        ctx.globalCompositeOperation = li < 2 ? 'lighter' : 'source-over';
        for (const p of parts) {
          if (p.li !== li) continue;
          let hx = ox + p.gx * S, hy = oy + p.gy * S;
          if (gl) for (const b of bands) if (b.row === p.row) hx += b.dx * S * (li === 2 ? 0.6 : 1.4);
          if (gl && li < 2) hx += p.L.off * S * 2.2;
          hx += p.sx * scrollP * W * 0.7; hy += p.sy * scrollP * H * 0.9 - scrollP * H * 0.2;
          const a = reduce ? 1 : clamp((t - p.t0) / 600);
          if (a <= 0) { p.x = hx + p.fx; p.y = hy + p.fy; continue; }
          const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            const f = (1 - Math.sqrt(d2) / R) * 2.2 * p.L.push;
            const d = Math.sqrt(d2) || 1;
            p.vx += (dx / d) * f; p.vy += (dy / d) * f;
          }
          p.vx = (p.vx + (hx - p.x) * 0.06) * 0.78;
          p.vy = (p.vy + (hy - p.y) * 0.06) * 0.78;
          p.x += p.vx; p.y += p.vy;
          ctx.globalAlpha = a;
          ctx.fillRect(Math.floor(p.x), Math.floor(p.y), Math.ceil(sp) + 1, Math.ceil(sp) + 1);
        }
      }
      // kleine Deko-Pixel wie im Logo
      ctx.globalCompositeOperation = 'source-over';
      const deco = { c: '#00E5FF', p: '#FF2E88', d: '#3A3A52' };
      const appear = clamp((t - 1300) / 700);
      DECO.forEach(([x, y, c], i) => {
        const s = S * 0.7 * clamp(appear * 1.4 - i * 0.08);
        if (s <= 0) return;
        ctx.globalAlpha = 1 - scrollP;
        ctx.fillStyle = deco[c];
        ctx.fillRect(ox + x * S + (S * 0.7 - s) / 2 + (gl ? rnd(-3, 3) : 0), oy + y * S - scrollP * H * 0.3, s, s);
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  loop();

  setTimeout(() => document.body.classList.add('ready'), reduce ? 0 : 1300);
  if (!reduce) {
    const idle = () => setTimeout(() => { if (!document.hidden && scrollY < H) glitch(rnd(0.25, 0.5)); idle(); }, rnd(6000, 11000));
    setTimeout(idle, 4500);
  }
})();

/* ---------- Scroll-Fortschritt einer Szene (0 bis 1) ---------- */
function progress(scene) {
  const r = scene.getBoundingClientRect();
  return clamp(-r.top / (r.height - innerHeight));
}
const fmt = (n) => Math.round(n).toLocaleString('de-DE');

/* ---------- Expedition Cleaning: Route zum Gipfel ---------- */
(() => {
  const scene = document.getElementById('expedition');
  const route = document.getElementById('routeLit');
  const climber = document.getElementById('climber');
  const flag = document.getElementById('flag');
  const [pole, cloth_] = flag.children;
  const alt = document.getElementById('alt'), label = document.getElementById('altLabel');
  const len = route.getTotalLength();
  route.style.strokeDasharray = `${len}`;
  const camps = [[0, 'Basislager'], [0.25, 'Lager 1'], [0.5, 'Lager 2'], [0.75, 'Lager 3'], [0.98, 'Gipfel']];

  const snowCv = document.getElementById('snow');
  const isOn = whenVisible(scene, () => run());
  const flakes = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.6, 2.4), v: rnd(0.0006, 0.0018), w: rnd(0, 6.28) }));

  // Der Aufstieg ist bei 80 % des Scrollwegs fertig; danach wird die Fahne gehisst
  // und der Gipfel bleibt noch eine Weile stehen.
  const CLIMB = 0.8;
  function draw(raw) {
    const p = clamp(raw / CLIMB);
    route.style.strokeDashoffset = `${len * (1 - p)}`;
    const pt = route.getPointAtLength(len * p);
    climber.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
    // Fahne: erst wächst der Mast aus dem Gipfel, dann weht das Tuch aus
    const t = clamp((raw - CLIMB) / 0.12), ease = (v) => 1 - (1 - clamp(v)) ** 3;
    const mast = ease(t * 2), cloth = ease(t * 2 - 1);
    flag.style.opacity = t > 0 ? '1' : '0';
    pole.setAttribute('transform', `translate(0 ${94 * (1 - mast)}) scale(1 ${Math.max(0.001, mast)})`);
    cloth_.setAttribute('transform', `translate(${562 * (1 - cloth)} 0) scale(${Math.max(0.001, cloth)} 1)`);
    alt.textContent = `${fmt(lerp(5364, 8849, p))} m`;
    label.textContent = camps.filter(([v]) => p >= v).pop()[1];
  }
  let running = false;
  function run() {
    if (running) return; running = true;
    const step = () => {
      if (!isOn()) { running = false; return; }
      const p = reduce ? 1 : progress(scene);
      draw(p);
      const { ctx, w, h } = fitCanvas(snowCv);
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = '#EAF2FB';
      const wind = 0.4 + p * 1.6; // je höher, desto stürmischer
      for (const f of flakes) {
        if (!reduce) { f.y += f.v * (1 + p); f.x += f.v * wind * 0.6 + Math.sin(f.w += 0.02) * 0.0004; }
        if (f.y > 1) { f.y = 0; f.x = Math.random(); }
        if (f.x > 1) f.x = 0;
        ctx.globalAlpha = 0.35 + f.r / 4;
        ctx.fillRect(f.x * w, f.y * h, f.r * 1.4, f.r * 1.4);
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  draw(reduce ? 1 : 0);
})();

/* ---------- Deep Cleaners: Abtauchen in die Tiefe ---------- */
(() => {
  const scene = document.getElementById('deep-cleaners');
  const water = document.getElementById('water'), rays = document.getElementById('rays');
  const depthEl = document.getElementById('depth'), zoneEl = document.getElementById('zone');
  const cv = document.getElementById('sea');
  const isOn = whenVisible(scene, () => run());
  const MAX = 1200;
  const zones = [[0, 'Sonnenlichtzone'], [200, 'Dämmerzone'], [1000, 'Mitternachtszone']];
  // Müllteile und Blasen; Müll verschwindet, je tiefer ihr kommt (wird eingesammelt)
  const junk = Array.from({ length: 46 }, (_, i) => ({
    x: Math.random(), y: Math.random() * 3, w: rnd(6, 22), h: rnd(4, 14), rot: rnd(0, 6.28), spin: rnd(-0.01, 0.01),
    c: ['#9FB3B8', '#C9D6D1', '#5E7E86', '#FF2E88', '#E0B25C'][i % 5], gone: Math.random() * 0.9,
  }));
  const bubbles = Array.from({ length: 50 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(1, 4), v: rnd(0.001, 0.003) }));
  const glow = Array.from({ length: 26 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(1, 2.5), ph: rnd(0, 6.28) }));

  /* Pixel-Meeresbewohner im Hintergrund: oben Fischschwärme, tiefer Makrelen,
     in der Mitternachtszone ein Riesenkalmar und ein Anglerfisch.
     Jede Figur ist ein Pixelraster (Blick nach rechts, '.' = leer). */
  const SPR = {
    gelb: { tail: 3, fog: 0.12, pal: { t: '#D99A2B', b: '#F2C14E', l: '#FBE6A2', e: '#14202A' }, rows: [
      't...bbb..',
      'tt.bbbbb.',
      'tttbbbbeb',
      'tt.lllll.',
      't...lll..'] },
    tuerkis: { tail: 3, fog: 0.12, pal: { t: '#2E9FB3', b: '#5FD3E0', s: '#E8FFFB', l: '#B8F1F2', e: '#0B1A24' }, rows: [
      '.....bb....',
      't..bbbbbb..',
      'ttbbsbbsbb.',
      'ttbbsbbsbeb',
      't..llsllll.',
      '.....ll....'] },
    makrele: { tail: 3, fog: 0.22, pal: { d: '#2F5E78', b: '#4C86A6', s: '#1E3F55', l: '#CFE3EA', e: '#0A141C', f: '#6FA4BF' }, rows: [
      '.........ff.......',
      'd.....dsdsdsd.....',
      'dd..dbbbbbbbbbbb..',
      'dddbbsbsbsbsbbbeb.',
      'dddbbbbbbbbbbbbbbb',
      'dd..lllllllllllll.',
      'd.....llllllll....',
      '........ff........'] },
    angler: { tail: 3, fog: 0.42, pal: { d: '#1F2A33', b: '#2E3D49', l: '#3E5160', w: '#E8F0F2', e: '#9EF7E8', g: '#3FE6D0', s: '#4E6677' }, rows: [
      '...........sss.......',
      '..........s...s......',
      '..............sg.....',
      '........dddd...gg....',
      'd.....dbbbbbbd.......',
      'dd..dbbbbbbbbbbd.....',
      'ddddbbbbbbbbbbebb....',
      'ddddbbbbbbbbbbbbbbb..',
      'dddbbbbbbbbbbbwbwbwb.',
      'dd..lllllllllll......',
      'd....llllllllllwbwbw.',
      '.......lllllllll.....'] },
  };
  // Riesenkalmar: Mantel mit Flossen oben, große Augen, Arme und zwei lange Fangarme
  const SQUID = {
    fog: 0.3, pal: { r: '#C1442E', h: '#E27A5A', d: '#7E2618', w: '#F4E6DC', k: '#120806' },
    body: [
      '.......rr.......',
      '......rrrr......',
      '....rrrrrrrr....',
      '..rrrrhrrrrrrr..',
      'rrrrrhhrrrrrrrrr',
      '..rrrhrrrrrrrr..',
      '....rhrrrrrr....',
      '.....rhrrrrd....',
      '.....rhrrrrd....',
      '.....rhrrrrd....',
      '.....rrrrrrd....',
      '.....rrrrrrd....',
      '.....rrrrrrd....',
      '....rrrrrrrrd...',
      '....rrrrrrrrd...',
      '...wwwrrrrwww...',
      '...wkwrrrrwkw...',
      '....rrrrrrrr....'],
    arms: [[
      '....rr.rr.rr....',
      '...rr.r..r.rr...',
      '...r.rr..rr.r...',
      '..rr.r....r.rr..',
      '..r..r....r..r..',
      '.....r....r.....',
      '....r......r....',
      '....r......r....',
      '...rr......rr...',
      '...hr......rh...',
      '....r......r....'], [
      '.....rrrrrr.....',
      '.....rr..rr.....',
      '.....r.rr.r.....',
      '....rr.rr.rr....',
      '....r..rr..r....',
      '......r..r......',
      '......r..r......',
      '.....r....r.....',
      '.....rr..rr.....',
      '.....hr..rh.....',
      '......r..r......']],
  };
  const FOG = '#06273A';
  // Raster -> kleines Canvas (1 Pixel je Zelle), leicht in Wasserfarbe getönt
  function bake(rows, pal, fog) {
    const c = document.createElement('canvas');
    c.width = Math.max(...rows.map((r) => r.length)); c.height = rows.length;
    const g = c.getContext('2d');
    rows.forEach((r, y) => [...r].forEach((ch, x) => { if (ch !== '.') { g.fillStyle = pal[ch]; g.fillRect(x, y, 1, 1); } }));
    g.globalCompositeOperation = 'source-atop'; g.globalAlpha = fog; g.fillStyle = FOG; g.fillRect(0, 0, c.width, c.height);
    return c;
  }
  // zweites Bild: Schwanzflosse um einen Pixel versetzt (Flossenschlag)
  const wag = (rows, n) => rows.map((r, y) => r.slice(0, n).split('').map((_, x) => (rows[y - 1] || '.'.repeat(r.length))[x]).join('') + r.slice(n));
  const FR = {};
  for (const [k, s] of Object.entries(SPR)) FR[k] = [bake(s.rows, s.pal, s.fog), bake(wag(s.rows, s.tail), s.pal, s.fog)];
  FR.kalmar = SQUID.arms.map((l) => bake(SQUID.body.concat(l), SQUID.pal, SQUID.fog));

  // a = Tiefe (0–1), in der die Figur auf Augenhöhe ist; y0 = Lage im Bild dort
  const life = [];
  for (let i = 0; i < 5; i++) { // Schwärme in der Sonnenlichtzone
    const kind = i % 2 ? 'tuerkis' : 'gelb', dir = Math.random() < 0.5 ? 1 : -1;
    const a = rnd(0.02, 0.3), y0 = rnd(0.12, 0.85), x0 = Math.random(), v = rnd(0.025, 0.045);
    for (let k = 0, n = Math.round(rnd(5, 9)); k < n; k++) {
      life.push({ kind, a, y0, x: x0 + rnd(-0.07, 0.07), dy: rnd(-0.06, 0.06), dir, v, size: 1, ph: rnd(0, 6.28), alpha: 0.9 });
    }
  }
  for (let i = 0; i < 3; i++) life.push({ kind: 'makrele', a: rnd(0.22, 0.45), y0: rnd(0.2, 0.8), x: Math.random(), dy: 0, dir: i % 2 ? 1 : -1, v: rnd(0.03, 0.05), size: 1.5, ph: rnd(0, 6.28), alpha: 0.85 });
  life.push({ kind: 'angler', a: 0.96, y0: 0.78, y0b: 0.88, x: 0.3, dy: 0, dir: 1, v: 0.008, size: 1.6, ph: 0, alpha: 0.85, slow: true, lure: true });
  life.push({ kind: 'kalmar', a: 0.9, y0: 0.46, y0b: 0.66, x: 0.74, dy: 0, dir: 1, v: 0, size: 2, ph: 0, alpha: 0.85, octo: true });

  let last = 0;
  function drawLife(ctx, w, h, p, now) {
    const dt = last ? Math.min(0.05, (now - last) / 1000) : 0; last = now;
    const px = Math.max(3, Math.round(Math.min(w, h) / 200));
    ctx.imageSmoothingEnabled = false;
    for (const f of life) {
      // auf schmalen Bildschirmen steht der Text oben: Kalmar und Anglerfisch tiefer setzen
      const y0 = w < 820 && f.y0b ? f.y0b : f.y0;
      let y = y0 + f.dy + (f.a - p) * 2.4; // ziehen beim Abtauchen nach oben vorbei
      if (y < -0.3 || y > 1.3) continue;
      if (!reduce) f.x += f.dir * f.v * dt;
      if (f.x > 1.25) f.x = -0.25; if (f.x < -0.25) f.x = 1.25;
      const cell = Math.round(px * f.size);
      let img, frame = 0;
      if (f.octo) {
        const t = reduce ? 0 : now / 1700;
        frame = Math.sin(t * 6.28) > 0 ? 1 : 0; // Arme zusammen = Schub nach oben (Kalmar)
        y += Math.sin(t * 6.28 + 1) * 0.03; f.x = 0.74 + Math.sin(t * 0.7) * 0.04;
        img = FR.kalmar[frame];
      } else {
        frame = reduce ? 0 : Math.floor(now / (f.slow ? 420 : 200) + f.ph) % 2;
        y += Math.sin(now / (f.slow ? 2400 : 900) + f.ph) * 0.008;
        img = FR[f.kind][frame];
      }
      const W = img.width * cell, H = img.height * cell;
      const X = Math.round(f.x * w - W / 2), Y = Math.round(y * h - H / 2);
      ctx.globalAlpha = f.alpha;
      if (f.dir < 0) { ctx.save(); ctx.translate(X + W, Y); ctx.scale(-1, 1); ctx.drawImage(img, 0, 0, W, H); ctx.restore(); }
      else ctx.drawImage(img, X, Y, W, H);
      if (f.lure) { // Leuchtköder des Anglerfischs
        const lx = f.dir > 0 ? X + 16 * cell : X + W - 16 * cell, ly = Y + 3 * cell;
        ctx.globalAlpha = 0.55 + 0.45 * Math.abs(Math.sin(now / 700));
        ctx.fillStyle = '#9EF7E8'; ctx.shadowColor = '#3FE6D0'; ctx.shadowBlur = 18;
        ctx.fillRect(lx - cell, ly - cell, cell * 2, cell * 2); ctx.shadowBlur = 0;
      }
    }
    ctx.globalAlpha = 1;
  }

  function run() {
    if (running) return; running = true;
    const step = (now) => {
      if (!isOn()) { running = false; return; }
      const p = reduce ? 0.5 : progress(scene);
      const depth = p * MAX;
      depthEl.textContent = `${fmt(depth)} m`;
      zoneEl.textContent = zones.filter(([d]) => depth >= d).pop()[1];
      water.style.opacity = String(1 - p * 0.92);
      rays.style.opacity = String(clamp(1 - p * 3));
      const { ctx, w, h } = fitCanvas(cv);
      ctx.clearRect(0, 0, w, h);
      drawLife(ctx, w, h, p, now);
      for (const j of junk) {
        if (p > j.gone + 0.08) continue;
        const fade = clamp((j.gone + 0.08 - p) / 0.08);
        const y = ((j.y - p * 2.4) % 3 + 3) % 3; // Müll zieht nach oben vorbei
        if (y > 1.1) continue;
        j.rot += reduce ? 0 : j.spin;
        ctx.save(); ctx.globalAlpha = 0.85 * fade;
        ctx.translate(j.x * w, y * h); ctx.rotate(j.rot);
        ctx.fillStyle = j.c; ctx.fillRect(-j.w / 2, -j.h / 2, j.w, j.h);
        ctx.restore();
      }
      ctx.fillStyle = 'rgba(232,255,251,.5)';
      for (const b of bubbles) {
        if (!reduce) b.y -= b.v; if (b.y < 0) { b.y = 1; b.x = Math.random(); }
        ctx.beginPath(); ctx.arc(b.x * w + Math.sin(now / 700 + b.r) * 4, b.y * h, b.r, 0, 6.28); ctx.fill();
      }
      const deep = clamp((p - 0.6) / 0.3);
      if (deep > 0) for (const g of glow) { // Leuchten in der Mitternachtszone
        ctx.globalAlpha = deep * (0.4 + 0.6 * Math.abs(Math.sin(now / 900 + g.ph)));
        ctx.fillStyle = '#3FE6D0';
        ctx.shadowColor = '#3FE6D0'; ctx.shadowBlur = 12;
        ctx.fillRect(g.x * w, g.y * h, g.r * 2, g.r * 2);
      }
      ctx.shadowBlur = 0; ctx.globalAlpha = 1;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  let running = false;
})();

/* ---------- Discord-Fläche: Pixelregen in Logofarben ---------- */
(() => {
  const cv = document.getElementById('dccanvas');
  const box = cv.parentElement;
  const isOn = whenVisible(box, () => run());
  const cols = Array.from({ length: 40 }, () => ({ x: Math.random(), y: Math.random(), v: rnd(0.002, 0.007), c: Math.random() < 0.5 ? '#00E5FF' : '#FF2E88', s: rnd(4, 9) }));
  let running = false;
  function run() {
    if (running || reduce) return; running = true;
    const step = () => {
      if (!isOn()) { running = false; return; }
      const { ctx, w, h } = fitCanvas(cv);
      ctx.clearRect(0, 0, w, h);
      for (const c of cols) {
        c.y += c.v; if (c.y > 1.1) { c.y = -0.1; c.x = Math.random(); }
        ctx.fillStyle = c.c;
        for (let k = 0; k < 5; k++) { ctx.globalAlpha = 0.5 - k * 0.1; ctx.fillRect(Math.round(c.x * w), Math.round(c.y * h - k * c.s * 1.6), c.s, c.s); }
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  if (reduce) { const { ctx, w, h } = fitCanvas(cv); cols.forEach((c) => { ctx.fillStyle = c.c; ctx.globalAlpha = .4; ctx.fillRect(c.x * w, c.y * h, c.s, c.s); }); }
})();
