// FORGED particle engine: sparks, embers, smoke, fireworks, rain, confetti.
const DPR = Math.min(window.devicePixelRatio || 1, 2);

function sprite(size, stops) {
  const c = document.createElement('canvas'); c.width = c.height = size;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  stops.forEach(([o, col]) => gr.addColorStop(o, col)); g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
}
function smokeSprite(size) {
  const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d');
  for (let i = 0; i < 14; i++) {
    const x = size / 2 + (Math.random() - 0.5) * size * 0.35, y = size / 2 + (Math.random() - 0.5) * size * 0.35, r = size * (0.18 + Math.random() * 0.22);
    const gr = g.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, 'rgba(235,235,240,0.16)'); gr.addColorStop(1, 'rgba(235,235,240,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill();
  }
  return c;
}
const GLOW = sprite(64, [[0, 'rgba(255,255,255,1)'], [0.18, 'rgba(255,255,255,0.8)'], [0.45, 'rgba(255,255,255,0.15)'], [1, 'rgba(255,255,255,0)']]);
const SMOKE = smokeSprite(256);
const tintCache = new Map();
function tinted(col) {
  if (tintCache.has(col)) return tintCache.get(col);
  const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d');
  g.drawImage(GLOW, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, 64, 64);
  g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.drawImage(GLOW, 16, 16, 32, 32);
  tintCache.set(col, c); return c;
}

export class FX {
  constructor(canvas, opts = {}) {
    this.c = canvas; this.g = canvas.getContext('2d'); this.p = []; this.smoke = []; this.rainDrops = null;
    this.opts = opts; this.running = false; this.last = 0; this.wind = 0;
    this.resize(); window.addEventListener('resize', () => this.resize());
  }
  resize() {
    const r = this.c.getBoundingClientRect(); this.w = r.width || innerWidth; this.h = r.height || innerHeight;
    this.c.width = this.w * DPR; this.c.height = this.h * DPR; this.g.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  start() { if (this.running) return; this.running = true; this.last = performance.now(); requestAnimationFrame(t => this.loop(t)); }
  stop() { this.running = false; }
  loop(t) {
    if (!this.running) return; const dt = Math.min(0.05, (t - this.last) / 1000); this.last = t;
    this.step(dt); this.draw(); requestAnimationFrame(tt => this.loop(tt));
  }
  // Sparks: fast streaks with gravity and drag, white to orange to red
  sparks(x, y, n = 60, spread = Math.PI * 2, dir = -Math.PI / 2, speed = 900) {
    for (let i = 0; i < n; i++) {
      const a = dir + (Math.random() - 0.5) * spread, s = speed * (0.25 + Math.random() * 0.9);
      this.p.push({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 0.4 + Math.random() * 0.9, g: 1400, drag: 1.6, w: 1 + Math.random() * 1.6 });
    }
    this.start();
  }
  embers(x, y, n = 30, wRange = 80) {
    for (let i = 0; i < n; i++) this.p.push({ k: 'ember', x: x + (Math.random() - 0.5) * wRange, y, vx: (Math.random() - 0.5) * 40, vy: -40 - Math.random() * 120, life: 0, max: 2 + Math.random() * 3, g: -20, drag: 0.4, w: 1 + Math.random() * 2.4, ph: Math.random() * 6 });
    this.start();
  }
  // Tyre smoke: rises fast, expands, drifts
  puff(x, y, n = 6, power = 1) {
    for (let i = 0; i < n; i++) this.smoke.push({ x: x + (Math.random() - 0.5) * 40, y, vx: (Math.random() - 0.5) * 120 * power, vy: -(160 + Math.random() * 260) * power, s: 40 + Math.random() * 40, gs: 160 + Math.random() * 120, life: 0, max: 1.6 + Math.random() * 1.4, rot: Math.random() * 6, vr: (Math.random() - 0.5) * 1.2, a: 0.55 + Math.random() * 0.3 });
    this.start();
  }
  // Natural firework: a shell climbs, slows, then bursts with drag and gravity, embers fade
  firework(x, y, color, size = 1) {
    const col = color || ['#ffd27a', '#ff5a3c', '#ffffff', '#7ec8ff', '#ff7ad9', '#ffb347'][Math.floor(Math.random() * 6)];
    const target = y; const sx = x + (Math.random() - 0.5) * 60;
    this.p.push({ k: 'shell', x: sx, y: this.h + 10, vx: (x - sx) * 0.8, vy: -Math.sqrt(2 * 520 * (this.h - target + 10)), life: 0, max: 9, g: 520, drag: 0, col, size, tx: x, ty: target });
    this.start();
  }
  burst(x, y, col, size = 1) {
    const n = Math.floor(110 * size), ring = Math.random() < 0.3;
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2, s = (ring ? 260 : 60 + Math.random() * 240) * size * (0.85 + Math.random() * 0.3);
      this.p.push({ k: 'star', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 0, max: 1.4 + Math.random() * 1.2, g: 90, drag: 1.25, col, w: 1.6 + Math.random() * 1.4, tw: Math.random() < 0.35, px: x, py: y });
    }
    this.p.push({ k: 'flash', x, y, life: 0, max: 0.22, col, r: 140 * size });
    this.smoke.push({ x, y, vx: 0, vy: -8, s: 120 * size, gs: 60, life: 0, max: 3.5, rot: 0, vr: 0.1, a: 0.12 });
  }
  confetti(n = 120) {
    const cols = ['#ffd27a', '#ffffff', '#db0a40', '#1e3a8a', '#f5b700'];
    for (let i = 0; i < n; i++) this.p.push({ k: 'conf', x: Math.random() * this.w, y: -20 - Math.random() * this.h * 0.4, vx: (Math.random() - 0.5) * 60, vy: 60 + Math.random() * 80, life: 0, max: 6 + Math.random() * 3, g: 30, drag: 0.6, col: cols[i % cols.length], r: Math.random() * 6, vr: (Math.random() - 0.5) * 10, w: 4 + Math.random() * 5 });
    this.start();
  }
  rain(on = true, density = 1) {
    if (!on) { this.rainDrops = null; return; }
    const n = Math.floor((this.w * this.h) / 2600 * density);
    this.rainDrops = Array.from({ length: n }, () => ({ x: Math.random() * this.w, y: Math.random() * this.h, l: 10 + Math.random() * 24, v: 900 + Math.random() * 700, a: 0.08 + Math.random() * 0.22 }));
    this.start();
  }
  step(dt) {
    const P = this.p;
    for (let i = P.length - 1; i >= 0; i--) {
      const q = P[i]; q.life += dt;
      if (q.k === 'shell') {
        q.vy += q.g * dt; q.x += q.vx * dt; q.y += q.vy * dt;
        if (Math.random() < 0.7) this.p.push({ k: 'trail', x: q.x, y: q.y, vx: (Math.random() - 0.5) * 20, vy: 30, life: 0, max: 0.5, g: 60, drag: 1, w: 1.2 });
        if (q.vy >= -20 || q.y <= q.ty) { this.burst(q.x, q.y, q.col, q.size); P.splice(i, 1); continue; }
      } else if (q.k !== 'flash') {
        q.px = q.x; q.py = q.y;
        q.vx *= Math.exp(-q.drag * dt); q.vy *= Math.exp(-q.drag * dt); q.vy += q.g * dt; q.vx += this.wind * dt;
        q.x += q.vx * dt; q.y += q.vy * dt; if (q.vr) q.r += q.vr * dt;
      }
      if (q.life > q.max) P.splice(i, 1);
    }
    const S = this.smoke;
    for (let i = S.length - 1; i >= 0; i--) {
      const s = S[i]; s.life += dt; s.vx *= Math.exp(-1.2 * dt); s.vy *= Math.exp(-0.9 * dt); s.x += (s.vx + this.wind * 2) * dt; s.y += s.vy * dt; s.s += s.gs * dt; s.rot += s.vr * dt;
      if (s.life > s.max) S.splice(i, 1);
    }
    if (this.rainDrops) for (const d of this.rainDrops) { d.y += d.v * dt; d.x += d.v * 0.12 * dt; if (d.y > this.h) { d.y = -d.l; d.x = Math.random() * this.w; } }
    if (!P.length && !S.length && !this.rainDrops && !this.opts.persist) this.running = false;
  }
  draw() {
    const g = this.g; g.clearRect(0, 0, this.w, this.h);
    for (const s of this.smoke) {
      const k = s.life / s.max; const a = s.a * (k < 0.1 ? k / 0.1 : 1 - (k - 0.1) / 0.9);
      g.save(); g.globalAlpha = Math.max(0, a); g.translate(s.x, s.y); g.rotate(s.rot); g.drawImage(SMOKE, -s.s / 2, -s.s / 2, s.s, s.s); g.restore();
    }
    if (this.rainDrops) {
      g.strokeStyle = 'rgba(190,210,235,1)'; g.lineWidth = 1;
      for (const d of this.rainDrops) { g.globalAlpha = d.a; g.beginPath(); g.moveTo(d.x, d.y); g.lineTo(d.x - d.l * 0.12, d.y - d.l); g.stroke(); }
      g.globalAlpha = 1;
    }
    g.globalCompositeOperation = 'lighter';
    for (const q of this.p) {
      const k = q.life / q.max;
      if (q.k === 'spark' || q.k === 'trail') {
        const hot = 1 - k; const col = q.k === 'trail' ? `rgba(255,200,140,${0.5 * hot})` : `rgba(255,${Math.floor(140 + 115 * hot * hot)},${Math.floor(60 * hot * hot * hot)},${hot})`;
        g.strokeStyle = col; g.lineWidth = q.w || 1; g.beginPath(); g.moveTo(q.x, q.y); g.lineTo(q.x - q.vx * 0.022, q.y - q.vy * 0.022); g.stroke();
      } else if (q.k === 'ember') {
        const a = (1 - k) * (0.6 + 0.4 * Math.sin(q.life * 9 + q.ph)); g.globalAlpha = Math.max(0, a);
        g.drawImage(tinted('#ff8a2a'), q.x - q.w * 3, q.y - q.w * 3, q.w * 6, q.w * 6); g.globalAlpha = 1;
      } else if (q.k === 'star') {
        let a = 1 - k * k; if (q.tw && k > 0.4) a *= Math.random() < 0.5 ? 1 : 0.15;
        g.globalAlpha = a; g.strokeStyle = q.col; g.lineWidth = q.w * 0.6; g.beginPath(); g.moveTo(q.px, q.py); g.lineTo(q.x, q.y); g.stroke();
        const s = q.w * 4; g.drawImage(tinted(q.col), q.x - s / 2, q.y - s / 2, s, s); g.globalAlpha = 1;
      } else if (q.k === 'shell') {
        g.drawImage(tinted('#ffe2b0'), q.x - 4, q.y - 4, 8, 8);
      } else if (q.k === 'flash') {
        g.globalAlpha = 1 - k; g.drawImage(tinted(q.col), q.x - q.r, q.y - q.r, q.r * 2, q.r * 2); g.globalAlpha = 1;
      }
    }
    g.globalCompositeOperation = 'source-over';
    for (const q of this.p) if (q.k === 'conf') {
      g.save(); g.translate(q.x, q.y); g.rotate(q.r); g.scale(1, Math.cos(q.life * 6)); g.fillStyle = q.col; g.globalAlpha = Math.min(1, (q.max - q.life)); g.fillRect(-q.w / 2, -q.w / 4, q.w, q.w / 2); g.restore();
    }
  }
}

// A show of fireworks over a canvas, with matching sound
export function fireworkShow(fx, audio, count = 9, spanMs = 4200) {
  const gen = fx.gen = (fx.gen || 0) + 1;
  for (let i = 0; i < count; i++) setTimeout(() => { if (fx.gen !== gen) return;
    const x = fx.w * (0.15 + Math.random() * 0.7), y = fx.h * (0.12 + Math.random() * 0.3), size = 0.7 + Math.random() * 0.7;
    fx.firework(x, y, null, size);
    const climb = Math.sqrt(2 * (fx.h - y) / 520) * 1000;
    setTimeout(() => audio.firework(0.3 + Math.random() * 0.5, (x / fx.w - 0.5) * 1.4), climb);
  }, (i / count) * spanMs + Math.random() * 300);
}
