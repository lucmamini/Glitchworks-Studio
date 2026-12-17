'use strict';
/* =====================================================================
   Glitchworks Studio – Startseite
   Hier oben stehen die Dinge, die ihr selbst pflegen könnt.
   ===================================================================== */

// Einladungslink zum Discord-Server, z. B. 'https://discord.gg/abc123'.
// Solange er leer ist, zeigen die Knöpfe „Discord-Link folgt“.
const DISCORD_URL = 'https://discord.gg/q9eJrrDfUk';

// Fahrplan: status = 'done' (erledigt), 'now' (gerade dran), 'next' (als Nächstes)
// project = 'studio', 'exp' (Expedition Cleaning) oder 'deep' (Deep Cleaners)
const ROADMAP = [
  { status: 'done', project: 'studio', title: 'Glitchworks Studio gegründet', text: 'Seit Dezember 2026 sind wir offiziell eine GbR.' },
  { status: 'done', project: 'deep',   title: 'Umzug auf Unity', text: 'Deep Cleaners läuft jetzt in Unity statt in Godot.' },
  { status: 'now',  project: 'deep',   title: 'Neues Interface', text: 'Shop, Hauptmenü und Inventar bekommen einen einheitlichen, sauberen Look.' },
  { status: 'now',  project: 'deep',   title: 'Neuer Story-Start', text: 'Ihr beginnt auf einer Müllsammelinsel, euer Boot liegt kaputt daneben.' },
  { status: 'now',  project: 'exp',    title: 'Neues Spielziel', text: 'Statt den Berg freizuräumen, geht es jetzt um den Weg bis zum Gipfel.' },
  { status: 'next', project: 'studio', title: 'Discord-Community', text: 'Ein Ort für Updates, Feedback und Testrunden mit uns.' },
  { status: 'next', project: 'deep',   title: 'Sammelobjekte', text: 'Notizen und Fotos mit echten Fakten über die Tiefsee in jeder Zone.' },
  { status: 'next', project: 'studio', title: 'Steam-Seiten', text: 'Beide Spiele bekommen eine eigene Seite auf Steam.' },
];

/* ===================================================================== */

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const rnd = (a, b) => a + Math.random() * (b - a);
const lerp = (a, b, t) => a + (b - a) * t;
const PROJECT = { studio: 'Studio', exp: 'Expedition Cleaning', deep: 'Deep Cleaners' };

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

/* ---------- Fahrplan ---------- */
(() => {
  const lanes = document.getElementById('lanes');
  const names = { done: 'Erledigt', now: 'Gerade dran', next: 'Als Nächstes' };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  lanes.innerHTML = ['done', 'now', 'next'].map((s) => `
    <div class="lane" data-s="${s}">
      <h3><i aria-hidden="true"></i>${names[s]}</h3>
      <ol>${ROADMAP.filter((r) => r.status === s).map((r) => `
        <li><em data-p="${esc(r.project)}">${esc(PROJECT[r.project] || r.project)}</em><b>${esc(r.title)}</b><span>${esc(r.text)}</span></li>`).join('')}
      </ol>
    </div>`).join('');
})();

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
    t0: reduce ? 0 : 200 + c.gx * 55 + rnd(0, 420) + li * 70,
    sx: rnd(-1, 1), sy: rnd(-1, 1), // Richtung beim Wegscrollen
    fx: rnd(-1, 1) * 900, fy: rnd(-1, 1) * 700, // Startversatz beim Einfliegen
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
  hero.addEventListener('pointerdown', (e) => { if (e.target === cv || e.target === hero) glitch(1.3); });

  function glitch(power = 1) {
    const now = performance.now();
    glitchUntil = now + 180 + power * 80;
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
        ctx.fillStyle = layers[li].color;
        ctx.globalCompositeOperation = li < 2 ? 'lighter' : 'source-over';
        for (const p of parts) {
          if (p.li !== li) continue;
          let hx = ox + p.gx * S, hy = oy + p.gy * S;
          if (gl) for (const b of bands) if (b.row === p.row) hx += b.dx * S * (li === 2 ? 0.6 : 1.4);
          if (gl && li < 2) hx += p.L.off * S * 2.2;
          hx += p.sx * scrollP * W * 0.7; hy += p.sy * scrollP * H * 0.9 - scrollP * H * 0.2;
          if (t < p.t0) { hx += p.fx; hy += p.fy; }
          const dx = p.x - px, dy = p.y - py, d2 = dx * dx + dy * dy;
          if (d2 < R2) {
            const f = (1 - Math.sqrt(d2) / R) * 3.2 * p.L.push;
            const d = Math.sqrt(d2) || 1;
            p.vx += (dx / d) * f; p.vy += (dy / d) * f;
          }
          p.vx = (p.vx + (hx - p.x) * 0.075) * 0.8;
          p.vy = (p.vy + (hy - p.y) * 0.075) * 0.8;
          p.x += p.vx; p.y += p.vy;
          ctx.fillRect(Math.floor(p.x), Math.floor(p.y), Math.ceil(sp) + 1, Math.ceil(sp) + 1);
        }
      }
      // kleine Deko-Pixel wie im Logo
      ctx.globalCompositeOperation = 'source-over';
      const deco = { c: '#00E5FF', p: '#FF2E88', d: '#3A3A52' };
      const appear = clamp((t - 1400) / 400);
      DECO.forEach(([x, y, c], i) => {
        const s = S * 0.7 * clamp(appear * 1.4 - i * 0.08);
        if (s <= 0) return;
        ctx.globalAlpha = 1 - scrollP;
        ctx.fillStyle = deco[c];
        ctx.fillRect(ox + x * S + (S * 0.7 - s) / 2 + (gl ? rnd(-6, 6) : 0), oy + y * S - scrollP * H * 0.3, s, s);
      });
      ctx.globalAlpha = 1;
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }
  loop();

  setTimeout(() => { document.body.classList.add('ready'); if (!reduce) glitch(1.5); }, reduce ? 0 : 1500);
  if (!reduce) {
    const idle = () => setTimeout(() => { if (!document.hidden && scrollY < H) glitch(rnd(0.4, 0.9)); idle(); }, rnd(3500, 7000));
    setTimeout(idle, 3200);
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
  const alt = document.getElementById('alt'), label = document.getElementById('altLabel');
  const len = route.getTotalLength();
  route.style.strokeDasharray = `${len}`;
  const camps = [[0, 'Basislager'], [0.25, 'Lager 1'], [0.5, 'Lager 2'], [0.75, 'Lager 3'], [0.98, 'Gipfel']];

  const snowCv = document.getElementById('snow');
  const isOn = whenVisible(scene, () => run());
  const flakes = Array.from({ length: 140 }, () => ({ x: Math.random(), y: Math.random(), r: rnd(0.6, 2.4), v: rnd(0.0006, 0.0018), w: rnd(0, 6.28) }));

  function draw(p) {
    route.style.strokeDashoffset = `${len * (1 - p)}`;
    const pt = route.getPointAtLength(len * p);
    climber.setAttribute('transform', `translate(${pt.x} ${pt.y})`);
    flag.style.opacity = p > 0.97 ? 1 : 0;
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
