// FORGED | the opening film. One master timeline, every frame placed by hand.
import { prologue, epilogue, visits, countVisit, preloadVoice } from './prologue.js';
import * as A from './audio.js';
import { FX, fireworkShow } from './fx.js';
import { createEngine } from './engine3d.js';

const $ = s => document.querySelector(s);
const gsap = window.gsap;
const stage = $('#stage');
const fx = new FX($('#fx'));

// ---------- Film grain ----------
let renderMode = false;
const grain = (() => {
  const c = $('#grain'), g = c.getContext('2d'), img = g.createImageData(c.width, c.height); let f = 0;
  const draw = () => { const d = img.data; for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } g.putImageData(img, 0, 0); };
  (function loop() { if (!renderMode && f++ % 2 === 0 && !document.documentElement.classList.contains('site-on')) draw(); requestAnimationFrame(loop); })();
  return draw;
})();

// ---------- Perspective grid ----------
const svg = $('#grid'); const NS = 'http://www.w3.org/2000/svg'; const gridLines = [];
const line = (x1, y1, x2, y2, o = 1) => { const l = document.createElementNS(NS, 'line'); l.setAttribute('x1', x1); l.setAttribute('y1', y1); l.setAttribute('x2', x2); l.setAttribute('y2', y2); l.style.opacity = o; l.style.strokeDasharray = 2000; l.style.strokeDashoffset = 2000; svg.appendChild(l); gridLines.push(l); };
for (let i = -16; i <= 16; i++) line(800, 470, 800 + i * 110, 900);
for (let k = 0; k < 9; k++) { const y = 470 + Math.pow(k / 8, 2.1) * 430; line(0, y, 1600, y); }
for (let i = 0; i < 9; i++) { const y = 470 - Math.pow((i + 1) / 9, 2.1) * 470; line(0, y, 1600, y, 0.5); }
const streaks = $('#streaks'); for (let i = 0; i < 5; i++) { const s = document.createElement('i'); s.style.left = (71 + i * 2.4) + '%'; s.style.top = (70 + i * 1.6) + '%'; streaks.appendChild(s); }

// ---------- Letters for the fire reveal ----------
function letters(el, text) {
  el.innerHTML = '';
  text.split('|').forEach(word => { const w = document.createElement('span'); w.className = 'w'; Object.assign(w.style, { background: 'none', opacity: 1, filter: 'none' });
    [...word].forEach(ch => { const s = document.createElement('span'); s.textContent = ch === ' ' ? ' ' : ch; w.appendChild(s); }); el.appendChild(w); });
  return [...el.querySelectorAll('.w > span')];
}
const nameLetters = letters($('#name'), 'MAX|VERSTAPPEN');
const creditLetters = letters($('#creditWho'), 'G Hari Charan');

// ---------- Story scenes ----------
const STORY = {
  forge1: { img: 'k1', cls: 'low', k: 'BELGIUM | AGE 4', h: 'It started in the rain', s: 'Karting at four. His father Jos, a former Formula 1 driver, as his coach.' },
  forge2: { img: 'ed1', cls: 'low', k: 'THE FORGE', h: 'Nothing came easy', s: 'Training in freezing rain. A father who never let him settle.' },
  rise1: { img: 'ed2', cls: 'high', k: 'AUSTRALIA 2015', h: '17', s: 'FORMULA 1 DEBUT. NO ROAD LICENCE.' },
  rise2: { img: 'car_2016_RB12', cls: 'high', k: 'SPAIN 2016', h: '18', s: 'FIRST RACE FOR RED BULL. FIRST WIN. THE YOUNGEST EVER.' },
  rain: { img: 'sc_rain', cls: 'low rainy', k: 'THE RAIN MAN', h: 'When it pours, he flies', s: 'Brazil 2016: sixteenth to third. Brazil 2024: seventeenth to first.' },
  g1: { img: 'ka2', cls: 'high', k: 'ABU DHABI 2021', h: 'THE LAST LAP', hw: 1, s: 'FIRST WORLD CHAMPIONSHIP' },
  g2: { img: 'car_2023', cls: 'high', k: '2023', h: '19', s: 'WINS IN ONE SEASON. TEN IN A ROW.' },
  g3: { img: 'ent_champion', cls: 'high portrait', k: '2021  2022  2023  2024', h: '4', s: 'WORLD CHAMPIONSHIPS', gold: 1 },
  f1: { img: 'car_2025', cls: 'fall', k: '2025', h: '2 points', s: 'A hundred and four behind in the summer. Six wins in the last nine. The title lost by two.' },
  f2: { img: 'car_2026', cls: 'fall', k: '2026', h: 'No wins in 15', s: 'New rules. A fragile engine. Written off.' },
  b1: { img: 'en_ferrari', cls: 'high', k: 'NORDSCHLEIFE 2025', h: 'GT3 DEBUT. WON.', hw: 1, s: 'HE NEVER STOPPED RACING' },
  b2: { img: 'en_amg24', cls: 'high', k: 'NURBURGRING 24 HOURS 2026', h: 'LED. THEN HEARTBREAK.', hw: 1, s: 'A DRIVESHAFT, FOUR HOURS FROM THE END' },
  b3: { img: 'sc_daytona', cls: 'high', k: 'JANUARY 2027', h: 'NEXT: DAYTONA', hw: 1, s: 'THE CHALLENGE NEVER ENDS' },
  c2: { img: 'ka4', cls: 'high', k: 'ABU DHABI 2026', h: 'PENULTIMATE LAP', hw: 1, s: 'PASSED PIASTRI. A RECORD SIXTH WIN THERE. 76 IN ALL.' }
};
const SC = {};
Object.entries(STORY).forEach(([key, c]) => {
  const d = document.createElement('div'); d.className = 'sc ' + c.cls;
  const gold = c.gold ? ' style="background:linear-gradient(180deg,#f6e3b0,#b0832f);-webkit-background-clip:text;background-clip:text;color:transparent"' : '';
  const imgs = c.cls.includes('portrait') ? `<img class="bgp" src="assets/img/${c.img}.webp" alt=""><img class="fgp" src="assets/img/${c.img}.webp" alt="">` : `<img src="assets/img/${c.img}.webp" alt="">`;
  d.innerHTML = `${imgs}<div class="tx"><div class="k">${c.k}</div><div class="h${c.hw ? ' w' : ''}"${gold}>${c.h}</div><div class="s">${c.s}</div></div>`;
  $('#story').appendChild(d); SC[key] = d;
});
const fillRow = (id, list) => { const r = $(id); r.innerHTML = [...list, ...list].map(n => `<img src="assets/img/${n}.webp" alt="">`).join(''); };
fillRow('#inR1', ['car_2015', 'car_2016_STR11', 'car_2016_RB12', 'car_2017', 'car_2018', 'car_2019', 'car_2020', 'car_2021', 'car_2022', 'car_2023', 'car_2024', 'car_2025', 'car_2026']);
fillRow('#inR2', ['h1', 'logo1', 'h2', 'logo2', 'h3', 'h4', 'logo3', 'h5', 'h6', 'logo4', 'h7', 'h8', 'logo5', 'h9', 'h10', 'logo6', 'h11']);
fillRow('#inR3', ['k1', 's1', 's2', 'k2', 's3', 's4', 's5', 'k3', 's6', 's7', 's8', 's9', 's10', 's11']);
const over = document.createElement('div'); over.className = 'over'; over.textContent = 'THE COMEBACK OF ALL COMEBACKS'; $('#story').appendChild(over);

// ---------- Tyres cut from the photo ----------
const TYRE_POS = [[13.4, 48.9, 'SOFT', '#ff3b30'], [37.1, 48.6, 'MEDIUM', '#ffd21f'], [61.6, 48.2, 'HARD', '#f2f2f2'], [84.8, 48.4, 'WET', '#2f8cff']];
const TYRES = TYRE_POS.map(([cx, cy, nm, col]) => {
  const wrap = document.createElement('div'); wrap.style.cssText = `position:absolute;inset:0;transform-origin:${cx}% ${cy}%`;
  const el = document.createElement('div'); el.className = 'tyre'; const im = document.createElement('img'); im.src = 'assets/img/sc_tyres.webp'; el.appendChild(im); wrap.appendChild(el);
  const lab = document.createElement('div'); lab.className = 'tyre-l'; lab.innerHTML = `<b style="color:${col}">${nm}</b>`; lab.style.left = cx + '%'; lab.style.top = (cy + 22) + '%'; wrap.appendChild(lab);
  $('#tyres').appendChild(wrap); return { el, im, lab, wrap, cx, cy };
});
function layout() {
  const r = stage.getBoundingClientRect(); const W = r.width, H = r.height, R = W * 0.118;
  TYRES.forEach(t => { const x = W * t.cx / 100, y = H * t.cy / 100; Object.assign(t.el.style, { left: (x - R) + 'px', top: (y - R) + 'px', width: 2 * R + 'px', height: 2 * R + 'px' }); Object.assign(t.im.style, { width: W + 'px', height: H + 'px', left: -(x - R) + 'px', top: -(y - R) + 'px' }); });
  const p = $('#carReal'); if (p.naturalWidth) { const rim = $('#rim'); const cr = $('#carCam').getBoundingClientRect(); const c = imgPt(p, 0.545, 0.79); const rr = cr.width * 0.055; Object.assign(rim.style, { left: (c.x - cr.left - rr) + 'px', top: (c.y - cr.top - rr) + 'px', width: 2 * rr + 'px', height: 2 * rr + 'px' }); }
  const fc = $('#flag'); fc.width = r.width; fc.height = r.height;
  eng?.resize(); fx.resize();
}
addEventListener('resize', layout); addEventListener('load', layout);

// ---------- Shift lights ----------
const leds = []; for (let i = 0; i < 15; i++) { const l = document.createElement('i'); $('#leds').appendChild(l); leds.push(l); }
const hud = { rpm: 0, speed: 0, gear: 'N', ers: 1, delta: 0 };
let vt = 0; const clockMs = () => renderMode ? vt * 1000 : performance.now();
function drawHud() {
  $('#ersBar').style.transform = `scaleX(${hud.ers})`; $('#hDelta').textContent = 'DELTA ' + (hud.delta < 0 ? '-' : '+') + Math.abs(hud.delta).toFixed(3); $('#hRpm').textContent = Math.round(hud.rpm).toLocaleString('en-US'); $('#hSpd').textContent = Math.round(hud.speed); $('#hGear').textContent = hud.gear;
  const k = Math.min(1, hud.rpm / 15000); $('#arcFg').style.strokeDashoffset = 460 * (1 - k);
  const on = Math.max(0, Math.round((hud.rpm - 9000) / 6000 * 15));
  leds.forEach((l, i) => { l.className = i < on ? (i < 5 ? 'g' : i < 10 ? 'r' : 'b') : ''; });
  $('#leds').classList.toggle('limit', hud.rpm > 14700 && Math.floor(clockMs() / 60) % 2 === 0);
}

// ---------- Chequered flag ----------
const flag = { on: false, x: 0.78, y: 0.12, s: 0.22, t: 0 };
function drawFlag(dt = 0.016) {
  const c = $('#flag'), g = c.getContext('2d'); g.clearRect(0, 0, c.width, c.height); if (!flag.on) return;
  flag.t += dt; const W = c.width * flag.s, H = W * 0.66, X = c.width * flag.x + Math.sin(flag.t * 7) * W * 0.06, Y = c.height * flag.y + Math.cos(flag.t * 7) * H * 0.04, cols = 8, rows = 6;
  g.strokeStyle = '#b9bec4'; g.lineWidth = Math.max(2, W * 0.018); g.beginPath(); g.moveTo(X, Y - H * 0.05); g.lineTo(X, Y + H * 1.5); g.stroke();
  for (let i = 0; i < cols; i++) for (let j = 0; j < rows; j++) {
    const pt = (u, v) => { const ux = u / cols, wave = Math.sin(ux * 5.5 - flag.t * 11) * H * 0.09 * ux, shade = 0; return [X + ux * W, Y + (v / rows) * H + wave]; };
    const a = pt(i, j), b = pt(i + 1, j), c2 = pt(i + 1, j + 1), d = pt(i, j + 1);
    const light = 0.75 + 0.25 * Math.cos((i / cols) * 5.5 - flag.t * 11);
    g.fillStyle = (i + j) % 2 ? `rgb(${12 * light},${12 * light},${14 * light})` : `rgb(${240 * light},${240 * light},${236 * light})`;
    g.beginPath(); g.moveTo(...a); g.lineTo(...b); g.lineTo(...c2); g.lineTo(...d); g.closePath(); g.fill();
  }
}

// ---------- Helpers ----------
function sp(xp, yp) { const r = stage.getBoundingClientRect(); return { x: r.left + r.width * xp, y: r.top + r.height * yp }; }
function imgPt(img, fx_, fy_) { const r = img.getBoundingClientRect(); const ar = img.naturalWidth / img.naturalHeight || 2; let w = r.width, h = w / ar; if (h > r.height) { h = r.height; w = h * ar; } return { x: r.left + (r.width - w) / 2 + w * fx_, y: r.top + (r.height - h) / 2 + h * fy_ }; }
function flash(tl, t, color = '#fff', peak = 0.85, dur = 0.22) { if (color !== '#000') { if (color === '#fff' || color === '#ffffff') color = '#ffd9b0'; peak = Math.min(peak, 0.3); dur = Math.max(dur, 0.25); } tl.set('#flash', { backgroundColor: color }, t).to('#flash', { opacity: peak, duration: 0.03 }, t).to('#flash', { opacity: 0, duration: dur, ease: 'power2.out' }, t + 0.03); }
function cut(tl, t) { flash(tl, t, '#000', 1, 0.08); }
function whip(tl, t, dir = 1) { tl.fromTo('#whip', { opacity: 0, x: -60 * dir }, { opacity: 1, x: 0, duration: 0.07, immediateRender: false }, t - 0.07).to('#whip', { opacity: 0, x: 60 * dir, duration: 0.14 }, t); tl.fromTo(stage, { filter: 'blur(6px)' }, { filter: 'blur(0px)', duration: 0.16, immediateRender: false }, t); call(tl, t - 0.06, () => A.whoosh(0.3, true, 0.22)); }
function leak(tl, t, dur = 0.9) { tl.fromTo('#leak', { opacity: 0, xPercent: -30 }, { opacity: 0.85, xPercent: 0, duration: dur * 0.4, ease: 'power2.out', immediateRender: false }, t - dur * 0.4).to('#leak', { opacity: 0, xPercent: 30, duration: dur * 0.6, ease: 'power2.in' }, t); }
function shake(tl, t, amt = 10, dur = 0.35) { const n = Math.round(dur / 0.04); for (let i = 0; i < n; i++) tl.to(stage, { x: (Math.random() - 0.5) * amt * (1 - i / n), y: (Math.random() - 0.5) * amt * (1 - i / n), duration: 0.04, ease: 'none' }, t + i * 0.04); tl.to(stage, { x: 0, y: 0, duration: 0.06 }, t + dur); }
function flare(tl, t) { tl.fromTo('#flare', { opacity: 0, scaleX: 0.3 }, { opacity: 0.9, scaleX: 1, duration: 0.08, immediateRender: false }, t).to('#flare', { opacity: 0, duration: 0.6, ease: 'power2.out' }, t + 0.08); }
const call = (tl, t, fn) => tl.call(fn, null, t);
const GRADE = {
  f1: ['contrast(1.08) saturate(.9)', 0.25, 0, '#3a4a5c', 0.42], engine: ['contrast(1.12) saturate(.9)', 0.35, 0.05, '#163a5e', 0.3], ignite: ['contrast(1.18) saturate(1.12)', 0.18, 0.28, '#ff6a1a', 0.35],
  chassis: ['contrast(1.12) saturate(1)', 0.18, 0.04, '#1a3550', 0.2], tyres: ['contrast(1.16) saturate(1.05)', 0.3, 0.06, '#000000', 0], car: ['contrast(1.12) saturate(1.12)', 0.3, 0.12, '#2b1638', 0.22],
  forge: ['contrast(1.1) saturate(.75) sepia(.18)', 0.3, 0.16, '#ff8a3a', 0.22], rise: ['contrast(1.2) saturate(.95)', 0.25, 0.1, '#8a0d0d', 0.25], doubt: ['contrast(1.1) saturate(0)', 0.2, 0, '#000000', 0],
  rain: ['contrast(1.2) saturate(.85)', 0.45, 0.05, '#10283c', 0.38], glory: ['contrast(1.25) saturate(.9)', 0.22, 0.12, '#8a0d0d', 0.3], fall: ['contrast(1.1) saturate(.3)', 0.4, 0, '#0b1a26', 0.4],
  beyond: ['contrast(1.18) saturate(.95)', 0.3, 0.08, '#103d2a', 0.28], inside: ['contrast(1.08) saturate(1)', 0.2, 0.06, '#000000', 0], comeback: ['contrast(1.25) saturate(1.1)', 0.2, 0.22, '#ff4a1a', 0.3], lights: ['contrast(1)', 0, 0, '#000000', 0],
  title: ['contrast(1.15) saturate(1.05)', 0.22, 0.2, '#ff7a2a', 0.25], champ: ['contrast(1.1) saturate(1.06)', 0.3, 0.18, '#c9973d', 0.2]
};
function look(tl, t, [f, s, h, col, op], dur = 0.6) { return;  tl.to(stage, { filter: f, duration: dur, ease: 'sine.inOut' }, t).to('#tintS', { opacity: s, duration: dur }, t).to('#tintH', { opacity: h, duration: dur }, t).to('#grade', { backgroundColor: col, opacity: op, duration: dur }, t); }
function letterbox(tl, t, on) { tl.to(['#lbT', '#lbB'], { height: on ? '10%' : '0%', duration: 0.35, ease: 'power3.inOut' }, t); }
// a story scene: low beats drift slowly, high beats slam
function scene(tl, key, t, d, opts = {}) {
  const el = SC[key], im = el.querySelector('img'), tx = el.querySelector('.tx'), k = tx.querySelector('.k'), h = tx.querySelector('.h'), s = tx.querySelector('.s'); const low = !el.classList.contains('high');
  tl.set(el, { opacity: 1 }, t);
  if (low) {
    tl.fromTo(im, { scale: 1.12, x: opts.dir ? 30 : -30 }, { scale: 1.02, x: 0, duration: d + 0.3, ease: 'sine.out', immediateRender: false }, t);
    tl.fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.5, immediateRender: false }, t);
    tl.fromTo(k, { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.6, immediateRender: false }, t + 0.25);
    tl.fromTo(h, { opacity: 0, y: 24, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power3.out', immediateRender: false }, t + 0.35);
    tl.fromTo(s, { opacity: 0 }, { opacity: 1, duration: 0.8, immediateRender: false }, t + 0.7);
  } else {
    tl.fromTo(im, { scale: 1.2, x: opts.dir ? 40 : -40 }, { scale: 1.02, x: 0, duration: d, ease: 'none', immediateRender: false }, t);
    const fg = el.querySelector('.fgp'); if (fg) tl.fromTo(fg, { y: 40, scale: 1.06, opacity: 0 }, { y: 0, scale: 1, opacity: 1, duration: 0.5, ease: 'power3.out', immediateRender: false }, t);
    tl.fromTo(h, { scale: 1.7, opacity: 0, filter: 'blur(16px)' }, { scale: 1, opacity: 1, filter: 'blur(0px)', duration: 0.22, ease: 'power4.out', immediateRender: false }, t + 0.05);
    tl.to(h, { scale: 0.96, duration: d - 0.3, ease: 'none' }, t + 0.3);
    tl.fromTo([k, s], { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.08, immediateRender: false }, t + 0.15);
    if (!opts.quiet) { call(tl, t + 0.05, () => { A.hit(opts.power || 1.1); const p = sp(el.classList.contains('portrait') ? 0.25 : 0.5, 0.5); fx.sparks(p.x, p.y, 70, Math.PI * 2, 0, 1050); }); shake(tl, t + 0.05, 14, 0.28); flash(tl, t, opts.red ? '#ff2a1a' : '#fff', 0.6, 0.16); }
  }
  tl.set(el, { opacity: 0 }, t + d);
}

// ---------- Engine ----------
let eng = null, engineOn = false, lastT = performance.now();
const labelEls = new Map();
function setupEngine() {
  eng = createEngine($('#eng'));
  let li = 0; eng.parts.forEach(p => { if (!p.label) return; const d = document.createElement('div'); d.className = 'lab' + (li++ % 2 ? ' left' : ''); d.innerHTML = '<span>' + p.label.replace(/\|(.*)$/, '<b>|$1</b>') + '</span>'; $('#labels').appendChild(d); labelEls.set(p, d); });
  gsap.ticker.add(() => {
    if (renderMode) return;
    const t = performance.now(); const dt = Math.min(0.05, (t - lastT) / 1000); lastT = t; frameDraw(dt);
  });
}
function frameDraw(dt) {
  drawHud(); drawFlag(dt);
  if (!engineOn) return; eng.state.rpm = hud.rpm; eng.render(dt);
  const cr = $('#eng').getBoundingClientRect(), sr = stage.getBoundingClientRect(), cw = $('#eng').clientWidth || 1, ch = $('#eng').clientHeight || 1;
  const c0 = eng.screenPos(eng.parts[0]);
  labelEls.forEach((el, p) => { const s = eng.screenPos(p); el.style.left = (cr.left - sr.left + s.x * cr.width / cw) + 'px'; el.style.top = (cr.top - sr.top + s.y * cr.height / ch) + 'px';
    // a part above the centre gets its title above it, a part below gets it below, the rest go to the side they sit on
    const dy = (s.y - c0.y) / ch, dx = (s.x - c0.x) / cw; const pos = dy < -0.08 ? 'up' : dy > 0.1 ? 'down' : dx < 0 ? 'left' : 'right';
    if (el.dataset.pos !== pos) { el.dataset.pos = pos; el.classList.remove('up', 'down', 'left'); if (pos !== 'right') el.classList.add(pos); } });
  // keep every title readable: titles that would overlap are pushed apart vertically
  const L = [...labelEls.values()].filter(e => +getComputedStyle(e).opacity > 0.05).map(e => { e.style.marginTop = '0px'; const r = e.getBoundingClientRect(); return { e, l: r.left, r: r.right, t: r.top, b: r.bottom }; }).sort((a, b) => a.t - b.t);
  for (let i = 1; i < L.length; i++) for (let j = 0; j < i; j++) { const a = L[j], c = L[i]; if (c.l < a.r + 8 && c.r > a.l - 8 && c.t < a.b + 6) { const d = a.b + 6 - c.t; c.t += d; c.b += d; c.e.style.marginTop = (parseFloat(c.e.style.marginTop) + d) + 'px'; } }
}
// A full-throttle run: audio points and the rev counter, speed and gears move together
function run(tl, t0, gears, startSpeed, endSpeed, vol = 0.75) {
  const pts = []; let tt = 0; const total = gears.reduce((a, g) => a + g[1], 0);
  gears.forEach(([gear, d], i) => {
    const lo = i === 0 ? 8800 : 10300, hi = 12600 + i * 180;
    pts.push([tt, lo, 1]); pts.push([tt + d - 0.05, hi, 1]); pts.push([tt + d, hi - 300, 0.2]);
    tl.set(hud, { gear: String(gear) }, t0 + tt);
    tl.fromTo(hud, { rpm: lo }, { rpm: hi, duration: d - 0.05, ease: 'power1.in', immediateRender: false }, t0 + tt);
    if (i) call(tl, t0 + tt, () => A.gearShift());
    tt += d;
  });
  tl.fromTo(hud, { speed: startSpeed, ers: 0.95, delta: 0 }, { speed: endSpeed, ers: 0.32, delta: -0.214, duration: total, ease: 'power1.out', immediateRender: false }, t0);
  call(tl, t0, () => { runSnd = A.sampleRun(pts, total + 0.05, vol); });
  return total;
}
let runSnd = null, droneStop = null, rainStop = null;

// ---------- THE FILM ----------
let tl;
function build() {
  tl = gsap.timeline({ paused: true });
  const P = eng.parts;

  // ===== 0 | DARKNESS, THE MARK =====
  look(tl, 0, GRADE.f1, 0.5);
  call(tl, 0.02, () => { droneStop = A.drone(14, 41.2, 0.14); A.heartbeat(3, 64, 0.5); });
  tl.to('#grid', { opacity: 1, duration: 0.4 }, 0.3).to(gridLines, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut', stagger: 0.012 }, 0.3);
  tl.fromTo('#f1L', { xPercent: -45, opacity: 0, filter: 'blur(12px)' }, { xPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.55, ease: 'power4.in' }, 1.35);
  call(tl, 1.9, () => { A.boom(0.7); const p = sp(0.42, 0.5); fx.sparks(p.x, p.y, 60, Math.PI * 2, 0, 900); }); shake(tl, 1.9, 10, 0.3); flash(tl, 1.9, '#fff', 0.35, 0.2);
  tl.fromTo('#f1R', { xPercent: 34, yPercent: -14, opacity: 0, filter: 'blur(12px)' }, { xPercent: 0, yPercent: 0, opacity: 1, filter: 'blur(0px)', duration: 0.5, ease: 'power4.in' }, 1.95);
  call(tl, 1.4, () => A.whoosh(1.1, true, 0.35));
  call(tl, 2.45, () => { A.boom(0.8); const p = sp(0.615, 0.5); fx.sparks(p.x, p.y, 90, Math.PI * 0.9, -Math.PI * 0.62, 1100); });
  flash(tl, 2.45, '#fff', 0.55, 0.3); flare(tl, 2.45); shake(tl, 2.45, 9, 0.3);
  tl.fromTo('#f1Sweep', { opacity: 1, backgroundPosition: '100% 0' }, { backgroundPosition: '0% 0', duration: 1.1, ease: 'power2.inOut', immediateRender: false }, 2.9).to('#f1Sweep', { opacity: 0, duration: 0.3 }, 4.0);
  tl.fromTo('#streaks', { opacity: 0 }, { opacity: 1, duration: 0.25 }, 2.7).fromTo('#streaks i', { scaleX: 0 }, { scaleX: 1, duration: 0.5, stagger: 0.06, ease: 'power3.out' }, 2.7).to('#streaks', { opacity: 0, duration: 0.8 }, 3.8);
  tl.to('#tm', { opacity: 1, duration: 0.5 }, 3.5);
  tl.to(['#f1', '#grid'], { opacity: 0, scale: 1.06, duration: 0.5, ease: 'power2.in' }, 4.3);

  // ===== 5.3 | THE ENGINE BREAKS APART =====
  look(tl, 4.5, GRADE.engine, 1);
  call(tl, 4.6, () => { engineOn = true; eng.state.run = false; layout(); });
  tl.to('#eng', { opacity: 1, duration: 0.6 }, 4.7).to('#engBg', { opacity: 1, duration: 0.8 }, 4.5).to('#grain', { opacity: 0.035, duration: 0.5 }, 4.5);
  tl.fromTo(eng.state, { orbit: -0.35, dist: 1.3 }, { orbit: 0.45, dist: 0.98, duration: 9, ease: 'sine.inOut' }, 4.7);
  P.forEach((p, i) => {
    const t = 4.8 + i * 0.15;
    tl.fromTo(p.s, { t: 0 }, { t: 1, duration: 0.9, ease: 'power2.out' }, t);
    if (i % 3 === 0) call(tl, t, () => A.whoosh(0.7, true, 0.16));
    const lab = labelEls.get(p); if (lab) tl.fromTo(lab, { opacity: 0, x: 30 }, { opacity: 1, x: 14, duration: 0.4, immediateRender: false }, t + 0.65);
  });
  tl.to('#loader', { opacity: 1, duration: 0.5 }, 5.2);
  call(tl, 5.2, () => { $('#ldTxt').textContent = 'LOADING POWER UNIT | V6 1.6 L TURBO HYBRID'; });
  // ...then fights back together
  const order = ['crank', 'pistons-1', 'pistons1', 'block-1', 'block1', 'head-1', 'head1', 'plenum', 'exhaust-1', 'exhaust1', 'turbo', 'mguh', 'mguk', 'ecu', 'battery'];
  const names = { crank: 'CRANKSHAFT', 'pistons-1': 'PISTONS', pistons1: 'PISTONS', 'block-1': 'CYLINDER BANK L', block1: 'CYLINDER BANK R', 'head-1': 'CYLINDER HEAD L', head1: 'CYLINDER HEAD R', plenum: 'INTAKE PLENUM', 'exhaust-1': 'EXHAUST L', exhaust1: 'EXHAUST R', turbo: 'TURBOCHARGER', mguh: 'MGU-H', mguk: 'MGU-K', ecu: 'CONTROL ELECTRONICS', battery: 'ENERGY STORE' };
  const pct = { v: 0 }; const setPct = o => { $('#ldPct').textContent = Math.round(o.v) + '%'; $('#ldBar').style.transform = `scaleX(${o.v / 100})`; };
  order.forEach((nm, i) => {
    const p = P.find(q => q.name === nm); const t = 7.6 + i * 0.26;
    tl.to(p.s, { t: 2, duration: 0.22, ease: 'power3.in' }, t);
    const lab = labelEls.get(p); if (lab) tl.to(lab, { opacity: 0, duration: 0.2 }, t);
    tl.to(pct, { v: Math.round((i + 1) / order.length * 100), duration: 0.22, onUpdate: () => setPct(pct) }, t);
    call(tl, t, () => { $('#ldTxt').textContent = 'LOADING POWER UNIT | ' + names[nm]; });
    call(tl, t + 0.22, () => { A.hit(0.5 + Math.random() * 0.4, (Math.random() - 0.5) * 0.6); if (i % 2) A.ratchet(6); const s = eng.screenPos(p); const cr = $('#eng').getBoundingClientRect(); fx.sparks(cr.left + s.x * cr.width / ($('#eng').clientWidth || 1), cr.top + s.y * cr.height / ($('#eng').clientHeight || 1), 30, Math.PI * 2, 0, 650); });
    if (i % 4 === 3) flash(tl, t + 0.22, '#bfe6ff', 0.2, 0.15);
    shake(tl, t + 0.22, 5, 0.12);
  });
  // ignition: the engine runs, the rev counter lives
  const ig = 7.6 + order.length * 0.26 + 0.25; // 13.55
  call(tl, ig - 0.1, () => { $('#ldTxt').textContent = 'POWER UNIT READY | IGNITION'; eng.state.run = true; });
  tl.to('#loader', { opacity: 0, duration: 0.3 }, ig);
  tl.fromTo('#hud', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.4, immediateRender: false }, ig - 0.2);
  tl.set(hud, { gear: 'N', speed: 0, ers: 1, delta: 0 }, ig - 0.2);
  const blips = [[0, 4200, 0.25], [0.35, 10800, 1], [0.6, 6000, 0.1], [0.95, 13600, 1], [1.3, 7000, 0.1], [1.7, 14900, 1], [2.0, 9000, 0.1], [2.5, 4600, 0.2]];
  blips.forEach(([t, r], i) => { if (i) tl.to(hud, { rpm: r, duration: t - blips[i - 1][0], ease: r > blips[i - 1][1] ? 'power2.out' : 'power2.in' }, ig + blips[i - 1][0]); else tl.set(hud, { rpm: r }, ig); });
  call(tl, ig, () => { droneStop?.(); A.boom(0.6); runSnd = A.sampleRun(blips, 2.7, 0.8); });
  tl.to(eng.state, { glow: 1, duration: 0.6 }, ig).to(eng.state, { dist: 0.8, duration: 2, ease: 'power2.inOut' }, ig);
  look(tl, ig, GRADE.ignite, 0.5);
  flash(tl, ig + 1.7, '#9cc8ff', 0.3, 0.2); shake(tl, ig + 0.95, 6, 0.4); shake(tl, ig + 1.7, 8, 0.5);
  call(tl, ig + 1.7, () => { const r = $('#eng').getBoundingClientRect(); fx.embers(r.left + r.width / 2, r.top + r.height * 0.6, 40, r.width * 0.3); });

  // ===== THE CAR IS BUILT AROUND THE ENGINE =====
  const c0 = ig + 2.5;
  const setPct2 = o => { $('#ldPct').textContent = Math.round(o.v) + '%'; $('#ldBar').style.transform = `scaleX(${o.v / 100})`; };
  tl.to('#hud', { opacity: 0, duration: 0.3 }, c0 - 0.2);
  look(tl, c0, GRADE.chassis, 0.8);
  call(tl, c0, () => { $('#ldTxt').textContent = 'BUILDING THE CAR | RB16B'; A.whoosh(1.1, false, 0.25); });
  tl.to('#loader', { opacity: 1, duration: 0.3 }, c0);
  tl.to(eng.state, { scale: 0.12, offX: 1.55, offY: 0.32, dist: 0.62, orbit: -0.15, lookY: 0.7, camY: 3.4, glow: 0, duration: 1.1, ease: 'power3.inOut' }, c0);
  tl.to(eng.state, { ground: 0.85, duration: 1.0 }, c0 + 0.3);
  const CP = eng.carParts; const pc2 = { v: 0 };
  const cnames = { floor: 'FLOOR AND DIFFUSER', tub: 'MONOCOQUE', nose: 'NOSE', fwing: 'FRONT WING', barge: 'BARGEBOARDS', 'pod-1': 'SIDEPOD L', pod1: 'SIDEPOD R', cover: 'ENGINE COVER', halo: 'HALO', rwing: 'REAR WING AND DRS', suspF: 'FRONT SUSPENSION | PUSHROD', suspR: 'REAR SUSPENSION | PULLROD', wFL: 'WHEEL FRONT LEFT', wFR: 'WHEEL FRONT RIGHT', wRL: 'WHEEL REAR LEFT', wRR: 'WHEEL REAR RIGHT' };
  const corder = ['floor', 'tub', 'nose', 'fwing', 'barge', 'pod-1', 'pod1', 'cover', 'halo', 'rwing', 'suspF', 'suspR', 'wFL', 'wFR', 'wRL', 'wRR'];
  tl.to(eng.state, { orbit: 0.55, dist: 0.58, duration: 5.6, ease: 'sine.inOut' }, c0 + 1.0);
  corder.forEach((nm, i) => {
    const p = CP.find(q => q.name === nm); const t = c0 + 1.0 + i * 0.3;
    tl.fromTo(p.s, { t: 0 }, { t: 1, duration: 0.28, ease: 'power3.in', immediateRender: false }, t);
    call(tl, t, () => { $('#ldTxt').textContent = 'BUILDING THE CAR | ' + cnames[nm]; });
    tl.to(pc2, { v: (i + 1) / corder.length * 100, duration: 0.25, onUpdate: () => setPct2(pc2) }, t);
    call(tl, t + 0.28, () => { if (nm[0] === 'w') A.wheelGun(); else A.hit(0.5 + Math.random() * 0.35, (Math.random() - 0.5) * 0.6); const sp_ = eng.carPos(p); const cr = $('#eng').getBoundingClientRect(); fx.sparks(cr.left + sp_.x * cr.width / ($('#eng').clientWidth || 1), cr.top + sp_.y * cr.height / ($('#eng').clientHeight || 1), 26, Math.PI * 2, 0, 600); });
    shake(tl, t + 0.28, 4, 0.12);
  });
  // ===== TYRE TEST: every compound, each explained =====
  const COMP_EXTRA = 5 * (1.25 - 0.72);
  const tt0 = c0 + 1.0 + corder.length * 0.3 + 0.15;
  tl.to(eng.state, { orbit: 0.15, dist: 0.46, camY: 1.6, lookY: 0.55, duration: 3.8 + COMP_EXTRA, ease: 'sine.inOut' }, tt0);
  tl.fromTo('#hud', { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, tt0);
  tl.set(hud, { gear: '1', speed: 0, ers: 1, delta: 0 }, tt0);
  const COMP = [['SOFT', '#ff2a1a', 'Slick. The most grip, the shortest life. Red band.'], ['MEDIUM', '#ffd21f', 'Slick. Grip and life in balance. Yellow band.'], ['HARD', '#f2f2f2', 'Slick. The longest life, the least grip. White band.'],
    ['INTERMEDIATE', '#2fd16b', 'Grooved for a damp or drying track. Clears about 30 litres of water a second at speed. Green band.'], ['WET', '#2f8cff', 'Deep grooves for heavy rain. Clears about 85 litres of water a second at speed. Blue band.']];
  const TS = 1.25; // seconds per compound, long enough to read
  const testPts = []; const pc3 = { v: 0 };
  COMP.forEach(([nm, col, info], i) => {
    const t = tt0 + i * TS;
    call(tl, t, () => { eng.setCompound(col); A.wheelGun(); $('#ldTxt').textContent = 'TYRE TEST | ' + nm; const c = $('#cmp'); c.textContent = nm; c.style.color = col; const f = $('#cmpInfo'); f.textContent = info; f.style.borderColor = col; });
    tl.fromTo('#cmpInfo', { opacity: 0, x: i % 2 ? 40 : -40, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, x: 0, clipPath: 'inset(0 0% 0 0)', duration: 0.35, ease: 'power3.out', immediateRender: false }, t + 0.1).to('#cmpInfo', { opacity: 0, duration: 0.12 }, t + TS - 0.15);
    tl.fromTo('#cmp', { opacity: 0, scale: 1.4, filter: 'blur(8px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.18, ease: 'power3.out', immediateRender: false }, t);
    tl.to('#cmp', { opacity: 0, duration: 0.12 }, t + TS - 0.15);
    tl.fromTo(hud, { rpm: 9000 }, { rpm: 13800 + i * 250, duration: 0.55, ease: 'power2.in', immediateRender: false }, t + 0.1);
    tl.fromTo(eng.state, { wheel: 6 }, { wheel: 40 + i * 6, duration: 0.5, ease: 'power2.in', immediateRender: false }, t + 0.1);
    tl.to(pc3, { v: (i + 1) * 20, duration: 0.2, onUpdate: () => setPct2(pc3) }, t + 0.4);
    testPts.push([i * TS, 9200, 0.3], [i * TS + 0.62, 13800 + i * 250, 1], [i * TS + 0.7, 9600, 0.15], [i * TS + TS - 0.05, 9000, 0.12]);
    for (let k = 0; k < 4; k++) call(tl, t + 0.25 + k * 0.1, () => { ['wRL', 'wRR'].forEach(n => { const q = CP.find(z => z.name === n); const sp_ = eng.carPos(q); const cr = $('#eng').getBoundingClientRect(); fx.puff(cr.left + sp_.x * cr.width / ($('#eng').clientWidth || 1), cr.top + sp_.y * cr.height / ($('#eng').clientHeight || 1) + 10, 2, 1.0); }); });
  });
  call(tl, tt0, () => { runSnd = A.sampleRun(testPts, COMP.length * TS + 0.1, 0.8); });
  // all tests passed: back to soft, revs to the limiter
  const te = tt0 + COMP.length * TS;
  call(tl, te, () => { eng.setCompound('#ff2a1a'); $('#ldTxt').textContent = 'ALL TESTS PASSED | SOFT FITTED'; const c = $('#cmp'); c.textContent = 'READY'; c.style.color = '#ffffff'; runSnd = A.sampleRun([[0, 9000, 1], [0.55, 15000, 1], [0.95, 14900, 1], [1.15, 11000, 0.2]], 1.2, 0.9); A.boom(0.8); });
  tl.fromTo('#cmp', { opacity: 0, scale: 1.4 }, { opacity: 1, scale: 1, duration: 0.2, immediateRender: false }, te).to('#cmp', { opacity: 0, duration: 0.15 }, te + 1.0);
  tl.fromTo(hud, { rpm: 9000 }, { rpm: 15000, duration: 0.55, ease: 'power2.in', immediateRender: false }, te).to(hud, { rpm: 14920, duration: 0.4 }, te + 0.55);
  tl.to(eng.state, { wheel: 70, dist: 0.5, orbit: 1.45, camY: 2.0, lookY: 0.95, duration: 1.0, ease: 'power2.inOut' }, te);
  tl.to(eng.state, { drs: 1, duration: 0.18, ease: 'power2.out' }, te + 0.45);
  call(tl, te + 0.45, () => { $('#hDrs').classList.add('on'); A.whoosh(0.5, true, 0.25); A.click(0.6); });
  call(tl, te - 0.05, () => $('#hDrs').classList.remove('on'));
  shake(tl, te + 0.55, 8, 0.5); flare(tl, te + 0.55);
  tl.to(['#loader', '#hud'], { opacity: 0, duration: 0.25 }, te + 1.0);
  const k0 = te + 1.25;
  tl.to(['#eng', '#engBg'], { opacity: 0, duration: 0.25 }, k0 - 0.2);
  tl.to('#grain', { opacity: 0.085, duration: 0.4 }, k0);
  call(tl, k0, () => { engineOn = false; });
  whip(tl, k0, 1);
  tl.set('#chReal', { opacity: 0 }, k0); tl.set('#chBp', { opacity: 0 }, k0);

  // ===== 20.9 | THE CAR: WIDE, CLOSE, TRACKING =====
  look(tl, k0, GRADE.car, 0.3);
  tl.set('#carBp', { opacity: 1, '--p': '-10%' }, k0).to('#carBp', { '--p': '105%', duration: 0.6, ease: 'power2.inOut' }, k0);
  const s1 = k0 + 0.45;
  tl.fromTo('#carReal', { opacity: 0, filter: 'brightness(2.4) contrast(1.4) saturate(0)' }, { opacity: 1, filter: 'brightness(1) contrast(1.06) saturate(1.05)', duration: 0.7, ease: 'power2.out', immediateRender: false }, s1);
  tl.to('#carBp', { opacity: 0, duration: 0.5 }, s1 + 0.3);
  tl.fromTo('#carCam', { scale: 1, x: 0, y: 0, rotation: 0, xPercent: 0, filter: 'blur(0px)', transformOrigin: '50% 50%' }, { scale: 1.07, duration: 1.0, ease: 'none', immediateRender: false }, s1);
  tl.fromTo('#carcap', { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, s1 + 0.2).to('#carcap', { opacity: 0, duration: 0.1 }, s1 + 0.95);
  flash(tl, s1, '#fff', 0.35, 0.25);
  tl.to('#hud', { opacity: 1, duration: 0.3 }, s1);
  run(tl, s1, [[1, 0.42], [2, 0.42], [3, 0.46], [4, 0.5], [5, 0.55], [6, 0.6], [7, 0.35]], 0, 318, 0.8);
  const s2 = s1 + 1.0;
  whip(tl, s2, 1);
  tl.set('#carCam', { transformOrigin: () => originAt(0.545, 0.79) }, s2);
  tl.fromTo('#carCam', { scale: 1.85, rotation: -6, x: 0, y: 0 }, { scale: 2.1, rotation: -4, duration: 0.9, ease: 'none', immediateRender: false }, s2);
  tl.set('#rim', { opacity: 0.55, rotation: 0 }, s2).to('#rim', { rotation: 2400, duration: 0.9, ease: 'none' }, s2).set('#rim', { opacity: 0 }, s2 + 0.9);
  call(tl, s2, () => { const p = imgPt($('#carReal'), 0.545, 0.86); for (let k = 0; k < 5; k++) setTimeout(() => fx.puff(p.x, p.y, 3, 1.3), k * 110); });
  const s3 = s2 + 0.9;
  whip(tl, s3, -1);
  tl.set('#carCam', { transformOrigin: '50% 60%' }, s3);
  tl.fromTo('#carCam', { scale: 1.75, rotation: 3, xPercent: 16, filter: 'blur(3px)' }, { xPercent: -14, filter: 'blur(0px)', duration: 0.9, ease: 'power1.inOut', immediateRender: false }, s3);
  tl.fromTo('#speed', { opacity: 0, backgroundPositionY: '0px' }, { opacity: 1, backgroundPositionY: '300px', duration: 0.9, ease: 'none', immediateRender: false }, s3);

  // ===== 23.7 | THE PASS UNDER THE CHEQUERED FLAG =====
  const pa = s3 + 0.9;
  cut(tl, pa);
  tl.set('#car', { opacity: 0 }, pa).set('#speed', { opacity: 0.6 }, pa).set('#pass', { opacity: 1 }, pa).to('#hud', { opacity: 0, duration: 0.2 }, pa);
  call(tl, pa, () => { runSnd?.stop(0.1); A.zoopReal(0.95, 1.2, -1); flag.on = true; flag.t = 0; Object.assign(flag, { x: 0.8, y: 0.05, s: 0.16 }); });
  tl.fromTo('#passCar', { xPercent: 70, scale: 0.9, filter: 'blur(6px)' }, { xPercent: -210, scale: 1.08, filter: 'blur(1px)', duration: 0.8, ease: 'power1.in', immediateRender: false }, pa + 0.05);
  call(tl, pa + 0.35, () => { const r = $('#passCar').getBoundingClientRect(); for (let k = 0; k < 6; k++) setTimeout(() => fx.puff(r.right - r.width * 0.15, r.bottom - r.height * 0.15, 2, 0.6), k * 50); });
  tl.to(flag, { x: -0.1, y: -0.3, s: 1.5, duration: 0.45, ease: 'power3.in' }, pa + 0.75);
  call(tl, pa + 1.2, () => { flag.on = false; });
  tl.to(['#pass', '#speed'], { opacity: 0, duration: 0.05 }, pa + 1.18);
  letterbox(tl, pa + 1.0, true);

  // ===== 24.9 | THE FORGE (low) =====
  const fo = pa + 1.2;
  leak(tl, fo, 1.0);
  look(tl, fo, GRADE.forge, 0.4);
  call(tl, fo, () => { rainStop = A.rain(0.1); droneStop = A.drone(6.5, 36.7, 0.12); });
  scene(tl, 'forge1', fo, 1.5);
  call(tl, fo + 1.5, () => A.anvil());
  scene(tl, 'forge2', fo + 1.5, 1.6, { dir: 1 });
  call(tl, fo + 1.55, () => { const p = sp(0.6, 0.9); fx.embers(p.x, p.y, 30, 400); });

  // ===== 28.4 | THE RISE =====
  const ri = fo + 3.1;
  look(tl, ri, GRADE.rise, 0.2);
  call(tl, ri - 0.8, () => { A.heartbeat(4, 110, 0.55); rainStop?.(); });
  call(tl, ri + 0.1, () => A.riser(2.9, 0.22));
  scene(tl, 'rise1', ri, 1.35, { power: 1 });
  scene(tl, 'rise2', ri + 1.35, 1.55, { dir: 1, power: 1.3, red: 1 });
  call(tl, ri + 1.4, () => { droneStop?.(); A.boom(1); A.crowd(2, 0.15); });

  // ===== 31.5 | THE DOUBT (low) =====
  const du = ri + 2.9;
  cut(tl, du);
  look(tl, du, GRADE.doubt, 0.1);
  tl.set('#doubt', { opacity: 1 }, du);
  tl.fromTo('#doubt .doubt-k', { opacity: 0 }, { opacity: 1, duration: 0.4, immediateRender: false }, du + 0.1);
  [0, 1, 2].forEach(i => {
    const t = du + 0.25 + i * 0.5;
    tl.fromTo(`#doubt .doubt-l[data-i="${i}"]`, { opacity: 0, filter: 'blur(6px)', x: -10 }, { opacity: 1, filter: 'blur(0px)', x: 0, duration: 0.35, immediateRender: false }, t);
    call(tl, t, () => A.staticBurst(0.25, 0.18));
  });
  tl.to('#doubt', { opacity: 0, duration: 0.2 }, du + 1.9);

  // ===== THE RAIN MAN =====
  const rn = du + 2.1;
  look(tl, rn, GRADE.rain, 0.3);
  call(tl, rn, () => { rainStop = A.rain(0.22); A.thunder(0.55); fx.rain(true, 1.4); A.zoopReal(0.7, 1.5, 1); const p = imgPt(SC.rain.querySelector('img'), 0.42, 0.66); for (let k = 0; k < 10; k++) setTimeout(() => fx.puff(p.x + k * 20, p.y, 2, 0.8), k * 90); });
  flash(tl, rn + 0.3, '#cfe4ff', 0.55, 0.25);
  scene(tl, 'rain', rn, 2.4);
  call(tl, rn + 2.4, () => { fx.rain(false); rainStop?.(); });

  // ===== GLORY (peak) =====
  const gl = rn + 2.4;
  letterbox(tl, gl - 0.1, false);
  look(tl, gl, GRADE.glory, 0.2);
  call(tl, gl, () => { A.pulse(3.9, 150, 0.5); A.boom(1); });
  scene(tl, 'g1', gl, 1.25, { power: 1.2 }); flare(tl, gl);
  scene(tl, 'g2', gl + 1.25, 1.2, { dir: 1, red: 1 });
  scene(tl, 'g3', gl + 2.45, 1.5, { power: 1.5 }); flare(tl, gl + 2.45);
  call(tl, gl + 2.5, () => { A.crowd(3, 0.24); fx.confetti(90); });

  // ===== 41.1 | THE FALL (lowest) =====
  const fa = gl + 3.95;
  cut(tl, fa);
  letterbox(tl, fa, true);
  look(tl, fa, GRADE.fall, 0.4);
  call(tl, fa, () => { A.stall(0.6); droneStop = A.drone(3.6, 32.7, 0.1); setTimeout(() => A.heartbeat(3, 52, 0.6), 900); });
  scene(tl, 'f1', fa, 1.55);
  scene(tl, 'f2', fa + 1.55, 1.55, { dir: 1 });

  // ===== 44.6 | BEYOND F1: HE NEVER STOPPED =====
  const be = fa + 3.1;
  letterbox(tl, be - 0.1, false);
  look(tl, be, GRADE.beyond, 0.2);
  call(tl, be, () => { droneStop?.(); A.sampleRun([[0, 6200, 1], [0.7, 7700, 1], [0.76, 6500, 0.2], [0.82, 6700, 1], [1.5, 7900, 1], [2.2, 8200, 1]], 2.3, 0.6); A.riser(3.2, 0.28); });
  scene(tl, 'b1', be, 0.75, { power: 0.9 });
  scene(tl, 'b2', be + 0.75, 0.75, { dir: 1, power: 0.9 });
  scene(tl, 'b3', be + 1.5, 0.75, { power: 0.9 });

  // ===== 46.85 | THE COMEBACK OF ALL COMEBACKS (biggest peak) =====
  const cb = be + 2.25;
  leak(tl, cb, 0.8);
  look(tl, cb, GRADE.comeback, 0.2);
  tl.set('#charge', { opacity: 1 }, cb);
  tl.fromTo('#chargeTx', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.4, ease: 'power3.out', immediateRender: false }, cb + 0.35).to('#chargeTx', { opacity: 0, duration: 0.15 }, cb + 1.25);
  tl.fromTo(over, { opacity: 0, letterSpacing: '1.2em' }, { opacity: 1, letterSpacing: '.55em', duration: 0.5, immediateRender: false }, cb + 0.05);
  tl.fromTo('#chargeCar', { scale: 0.1, filter: 'blur(0px)' }, { scale: 2.6, filter: 'blur(5px)', duration: 1.35, ease: 'power3.in', immediateRender: false }, cb);
  call(tl, cb, () => { A.zoopReal(1, 1.45, 0); A.pulse(3.2, 170, 0.55); });
  tl.fromTo('#speed', { opacity: 0 }, { opacity: 0.8, duration: 0.6, immediateRender: false }, cb + 0.5).to('#speed', { opacity: 0, duration: 0.1 }, cb + 1.35);
  call(tl, cb + 1.3, () => { A.boom(1.3); });
  flash(tl, cb + 1.3, '#fff', 1, 0.35); shake(tl, cb + 1.3, 22, 0.5);
  tl.set('#charge', { opacity: 0 }, cb + 1.35);
  tl.to(over, { opacity: 0, duration: 0.2 }, cb + 1.3);
  const cb2 = cb + 1.35;
  scene(tl, 'c2', cb2, 2.0, { quiet: 1 });
  call(tl, cb2, () => { A.sampleRun([[0, 11000, 1], [0.6, 13200, 1], [0.66, 11600, 0.2], [0.72, 11800, 1], [1.4, 13800, 1], [1.8, 13000, 0.6]], 1.9, 0.8); A.crowd(3.5, 0.3); });
  flare(tl, cb2);

  // ===== INSIDE INVICTUS: a glimpse of the whole system =====
  const in0 = cb2 + 2.05;
  leak(tl, in0, 0.8);
  look(tl, in0, GRADE.inside, 0.3);
  tl.set('#inside', { opacity: 1 }, in0);
  tl.fromTo('#inside .in-k', { opacity: 0, letterSpacing: '1.2em' }, { opacity: 1, letterSpacing: '.6em', duration: 0.6, immediateRender: false }, in0 + 0.1);
  tl.fromTo('#inR1', { xPercent: 0 }, { xPercent: -38, duration: 5.4, ease: 'none', immediateRender: false }, in0);
  tl.fromTo('#inR2', { xPercent: -38 }, { xPercent: 0, duration: 5.4, ease: 'none', immediateRender: false }, in0);
  tl.fromTo('#inR3', { xPercent: -5 }, { xPercent: -42, duration: 5.4, ease: 'none', immediateRender: false }, in0);
  tl.fromTo('#inside .in-row', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, immediateRender: false }, in0);
  call(tl, in0, () => { A.pulse(5.2, 128, 0.42); setTimeout(() => A.riser(2.2, 0.26), 2900); });
  [...document.querySelectorAll('#inCount span')].forEach((sp_, i) => {
    const t = in0 + 0.7 + i * 0.85;
    tl.fromTo(sp_, { opacity: 0, scale: 1.7, filter: 'blur(8px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.22, ease: 'power4.out', immediateRender: false }, t);
    call(tl, t, () => A.hit(i === 4 ? 1.1 : 0.55)); flash(tl, t, i === 4 ? '#ff2a1a' : '#fff', 0.18, 0.14);
  });
  tl.to('#inside', { opacity: 0, duration: 0.2 }, in0 + 5.3);

  // ===== FIVE LIGHTS =====
  const lt0 = in0 + 5.5;
  cut(tl, lt0);
  look(tl, lt0, GRADE.lights, 0.1);
  tl.to('#lights', { opacity: 1, duration: 0.4 }, lt0 + 0.15);
  call(tl, lt0 + 0.2, () => pods.forEach(p => p.classList.remove('on')));
  pods.forEach((p, i) => { const tt = lt0 + 0.45 + i * 0.62; call(tl, tt, () => { p.classList.add('on'); A.beep(660, 0.12, 0.2); A.hit(0.12); }); tl.to('#lfloor', { '--glow': (i + 1) * 0.07, duration: 0.15 }, tt); });
  const out = lt0 + 0.45 + 4 * 0.62 + 0.75;
  call(tl, out, () => { pods.forEach(p => p.classList.remove('on')); A.whoosh(0.5, false, 0.3); });
  tl.to('#lfloor', { '--glow': 0, duration: 0.05 }, out).to('#lights', { opacity: 0, duration: 0.15 }, out + 0.05);

  // ===== 55.8 | THE NAME, FORGED LETTER BY LETTER =====
  const n0 = out + 0.35;
  call(tl, n0 - 0.05, () => { $('#numeral').textContent = '33'; });
  tl.set('#titles', { opacity: 1 }, n0);
  look(tl, n0, GRADE.title, 0.3);
  call(tl, n0, () => { A.boom(1); A.fire(3.6, 0.3); });
  tl.fromTo('#numeral', { opacity: 0, scale: 1.3 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'power3.out', immediateRender: false }, n0);
  const step = 0.11;
  nameLetters.forEach((L, i) => {
    const t = n0 + 0.15 + i * step;
    tl.set(L, { opacity: 1 }, t);
    tl.fromTo(L, { scale: 2.1, y: -30, '--c1': '#ffffff', '--c2': '#fff4cc', '--glow': '46px', '--ga': 1 }, { scale: 1, y: 0, duration: 0.2, ease: 'power4.out', immediateRender: false }, t);
    tl.to(L, { '--c1': '#ffcf7a', '--c2': '#ff5a1a', '--glow': '20px', '--ga': 0.85, duration: 0.45 }, t + 0.2);
    tl.to(L, { '--c1': '#f6f8fa', '--c2': '#59606a', '--glow': '0px', '--ga': 0, duration: 0.9, ease: 'sine.out' }, t + 0.65);
    call(tl, t, () => { A.hit(0.32 + (i % 3) * 0.06); const r = L.getBoundingClientRect(); fx.sparks(r.left + r.width / 2, r.top + r.height * 0.55, 26, Math.PI * 2, 0, 700); });
    shake(tl, t, 5, 0.1);
  });
  const nEnd = n0 + 0.15 + nameLetters.length * step;
  call(tl, nEnd, () => { A.anvil(); const r = $('#name').getBoundingClientRect(); fx.embers(r.left + r.width / 2, r.bottom, 50, r.width); });
  flash(tl, nEnd, '#ffd9a0', 0.5, 0.3); flare(tl, nEnd);
  [[0.0, '1'], [0.7, '3']].forEach(([d, v]) => {
    call(tl, nEnd + d, () => { $('#numeral').textContent = v; A.hit(0.5); });
    tl.fromTo('#numeral', { scaleY: 1.35, x: -14, opacity: 0.15 }, { scaleY: 1, x: 0, opacity: 1, duration: 0.3, ease: 'power3.out', immediateRender: false }, nEnd + d);
  });
  // the four time champion rises
  const ch0 = nEnd + 1.2;
  look(tl, ch0, GRADE.champ, 0.8);
  tl.to('#numeral', { opacity: 0, duration: 0.5 }, ch0);
  tl.fromTo('#champBg', { opacity: 0 }, { opacity: 1, duration: 1.2, immediateRender: false }, ch0);
  tl.fromTo('#champ', { opacity: 0, yPercent: 8, scale: 1.08, filter: 'brightness(.4) contrast(1.2)' }, { opacity: 0.95, yPercent: 0, scale: 1, filter: 'brightness(1) contrast(1.08)', duration: 1.3, ease: 'power3.out', immediateRender: false }, ch0);
  tl.to('#namebox', { y: () => stage.getBoundingClientRect().height * 0.31, scale: 0.7, duration: 1.1, ease: 'power3.inOut' }, ch0);
  tl.fromTo('#forged', { opacity: 0, letterSpacing: '2.2em' }, { opacity: 1, letterSpacing: '1.1em', duration: 1.1, ease: 'power3.out', immediateRender: false }, ch0 + 0.5);
  call(tl, ch0, () => { A.whoosh(1, false, 0.2); A.crowd(4, 0.2); fireworkShow(fx, A, 7, 2400); });

  // ===== THE CREDIT =====
  const cr0 = ch0 + 2.0;
  tl.to('#namebox', { opacity: 0, duration: 0.4 }, cr0 - 0.2);
  tl.to('#champ', { opacity: 0.28, filter: 'brightness(.6) blur(2px)', duration: 0.6 }, cr0 - 0.2).to('#champBg', { opacity: 0.4, duration: 0.6 }, cr0 - 0.2);
  tl.set('#credit', { opacity: 1 }, cr0 + 0.1);
  tl.fromTo('#creditPre', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, immediateRender: false }, cr0 + 0.1);
  call(tl, cr0 + 0.35, () => { A.fire(1.8, 0.18); A.hit(0.35); const r = $('#creditWho').getBoundingClientRect(); fx.embers(r.left + r.width / 2, r.bottom, 30, r.width); });
  creditLetters.forEach((L, i) => { const t = cr0 + 0.35 + i * 0.045; tl.set(L, { opacity: 1 }, t); tl.fromTo(L, { '--c1': '#ffffff', '--c2': '#fff0c0', '--glow': '22px', '--ga': 1, y: -8 }, { y: 0, duration: 0.25, immediateRender: false }, t); tl.to(L, { '--c1': '#f6e7c1', '--c2': '#c9973d', '--glow': '0px', '--ga': 0, duration: 0.9 }, t + 0.4); });
  tl.to(['#credit', '#champ', '#champBg'], { opacity: 0, duration: 0.5 }, cr0 + 1.9);
  call(tl, cr0 - 0.15, showEnd);

  // ===== OPENING: before anything, curiosity =====
  // flash cuts: a split second of his story breaks into the film, like a memory
  [[0.2, 'ed3', '62% 35%'], [0.37, 'h3', '50% 50%'], [0.55, 'sc_rain', '50% 50%'], [0.74, 'ent_victory', '50% 30%']].forEach(([f, img, pos]) => { const ft = f * (n0 - 1);
    call(tl, ft, () => { const fc = $('#fcut'), im = fc.querySelector('img'); im.src = 'assets/img/' + img + '.webp'; im.style.objectPosition = pos; A.hit?.(0.25); });
    tl.fromTo('#fcut', { opacity: 1, scale: 1.25 }, { scale: 1.32, duration: 0.16, ease: 'none', immediateRender: false }, ft).set('#fcut', { opacity: 0 }, ft + 0.16); });
  // the old in-film glimpses and start lights now live in the countdown showcase, so the film steps over them
  tl.addLabel('skipTo', n0 - 0.05); tl.call(() => { if (!renderMode) tl.seek('skipTo', true); }, null, in0);
  // the middle runs a touch quicker so the film never sags
  call(tl, pa, () => { if (!renderMode) tl.timeScale(1.2); }); call(tl, cb2, () => tl.timeScale(1));
  // make room after the tyre verdict for the steering wheel
  const SW = te + 1.2; tl.shiftChildren(2.5, true, SW);
  // the steering wheel, between the tyres and what follows: screen on, LEDs sweep to the limiter, three upshifts
  tl.fromTo('#swIns', { opacity: 0, scale: 1.12, rotate: -4 }, { opacity: 1, scale: 1, rotate: 0, duration: 0.3, ease: 'power3.out' }, SW + 0.05);
  tl.fromTo('#swIns .sw-leds i', { opacity: 0.12 }, { opacity: 1, duration: 0.05, stagger: 0.07 }, SW + 0.3);
  [[SW + 0.4, '6', '10,200', '212'], [SW + 1.0, '7', '11,050', '248'], [SW + 1.55, '8', '11,800', '281']].forEach(([x, gch, rp, kh]) => call(tl, x, () => { $('#swGear').textContent = gch; $('#swRpm').textContent = rp; $('#swKmh').textContent = kh; A.gearShift?.(0.5); }));
  tl.to('#swIns', { opacity: 0, scale: 0.96, duration: 0.25 }, SW + 2.25).set('#swIns .sw-leds i', { opacity: 0.12 }, SW + 2.5);
  tl.addLabel('wheel', SW);
  const OP = 3.2; tl.shiftChildren(OP, true, 0);
  call(tl, 0.05, () => A.heartbeat(2, 58, 0.6));
  tl.fromTo('#beam', { opacity: 0, width: '0%' }, { opacity: 1, width: '70%', duration: 1.0, ease: 'power3.inOut', immediateRender: false }, 0.4);
  tl.fromTo('#opT', { opacity: 0, letterSpacing: '1.4em', filter: 'blur(8px)' }, { opacity: 1, letterSpacing: '.6em', filter: 'blur(0px)', duration: 1.2, ease: 'power3.out', immediateRender: false }, 1.0);
  call(tl, 1.0, () => A.whoosh(1.4, true, 0.18));
  tl.to('#beam', { height: '120%', opacity: 0, duration: 0.6, ease: 'power2.in' }, 2.5).to('#opT', { opacity: 0, scale: 1.08, duration: 0.5 }, 2.6);
  flash(tl, 3.05, '#fff', 0.25, 0.25);
  return tl;
}
function originAt(fx_, fy_) { const img = $('#carReal'), cam = $('#carCam'); const p = imgPt(img, fx_, fy_), r = cam.getBoundingClientRect(); return `${(p.x - r.left) / r.width * 100}% ${(p.y - r.top) / r.height * 100}%`; }

// ---------- Start lights ----------
const pods = []; for (let i = 0; i < 5; i++) { const p = document.createElement('div'); p.className = 'pod'; p.innerHTML = '<div class="lamp"></div><div class="lamp"></div>'; $('#lights').appendChild(p); pods.push(p); }

function showEnd() {
  if (!renderMode && window.enterSite) { tl.pause(); tl.timeScale(1); droneStop?.(); rainStop?.(); fx.rain(false); setTimeout(() => runSnd?.stop?.(0.6), 900); epilogue(stage).then(() => { gsap.set(stage, { clipPath: 'none', opacity: 1 }); window.enterSite(true); }); return; }
  const e = $('#end'); e.classList.add('on'); if (!renderMode) gsap.to(e, { opacity: 1, duration: 0.8 }); $('#ui').classList.remove('on');
}
window.replayFilm = async () => { const ee = $('#ear'); if (ee) ee.style.display = ''; started = true; document.documentElement.classList.remove('site-on'); scrollTo(0, 0); A.initAudio(); A.hushAll?.(0.2); $('#gate').classList.add('gone'); resetState(); layout(); tl.pause(0); await prologue(false); $('#ui').classList.add('on'); tl.restart(); };
// "Engineered for sound": the first card, before the film
function earCard() { return new Promise(res => { const e = $('#ear'); if (!e) return res(); gsap.timeline({ onComplete: () => { e.style.display = 'none'; res(); } })
  .set(e, { display: 'flex', opacity: 0 }).to(e, { opacity: 1, duration: 0.6 }).fromTo('#ear svg', { scale: 0.8, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(2)' }, 0.1)
  .fromTo('#ear b', { letterSpacing: '0.6em', opacity: 0 }, { letterSpacing: '0.32em', opacity: 1, duration: 0.9, ease: 'power2.out' }, 0.25).fromTo('#ear span', { opacity: 0, y: 8 }, { opacity: 1, y: 0, duration: 0.6 }, 0.6)
  .to(e, { opacity: 0, duration: 0.5 }, 2.9); }); }
function resetState() {
  gsap.set(['#f1', '#grid'], { opacity: 1, scale: 1 }); gsap.set('#eng', { xPercent: 0, yPercent: 0, scale: 1, opacity: 0 }); gsap.set('#car', { opacity: 1 });
  gsap.set(['#champ', '#champBg', '#titles', '#credit', '#inside', '#engBg'], { opacity: 0 }); gsap.set('#eng', { opacity: 0 }); Object.assign(eng.state, { scale: 1, offX: 0, offY: 0, camY: 8, lookY: 0.9, ground: 0, wheel: 0, glow: 0, drs: 0 }); $('#hDrs').classList.remove('on'); eng.carParts.forEach(p => p.s.t = 0); gsap.set('#namebox', { opacity: 1, y: 0, scale: 1 }); gsap.set(nameLetters, { opacity: 0 }); gsap.set(creditLetters, { opacity: 0 });
  Object.values(SC).forEach(e => gsap.set(e, { opacity: 0 })); fx.rain(false); fx.p.length = 0; fx.smoke.length = 0; flag.on = false; pods.forEach(p => p.classList.remove('on')); $('#numeral').textContent = '33';
  Object.assign(hud, { rpm: 0, speed: 0, gear: 'N' });
}

// ---------- Controls ----------
function goFull() { const d = document.documentElement; try { const r = (d.requestFullscreen || d.webkitRequestFullscreen)?.call(d); r?.catch?.(() => {}); } catch (e) {} }
let engineReady = null;
async function start() {
  A.initAudio(); preloadVoice(); ['ed3','h3','sc_rain','ent_victory','show_sw'].forEach(n => { const i = new Image(); i.src = 'assets/img/' + n + '.webp'; }); layout();
  $('#gateHint').textContent = 'STARTING';
  await engineReady?.catch(() => {}); if (!A.audioReady()) {} ;
  await (A.loadEngine('assets/audio/engine.mp3'));
  $('#gate').classList.add('gone'); countVisit(); resetState(); tl.pause(0);
  { const e = $('#ear'); if (e) await new Promise(r => gsap.to(e, { opacity: 0, duration: 0.6, onComplete: () => { e.style.display = 'none'; r(); } })); }
  if (visits() > 1) { await prologue(true); window.enterSite?.(true); return; }
  await prologue(false); $('#ui').classList.add('on'); tl.restart(); tl.seek(3.1, true); // the cold open replaces the film's own first line
}
// The trailer starts the moment the page opens. Browsers only allow sound after the visitor's first touch,
// so the first tap, click, key or scroll anywhere brings the sound in.
// The site opens on the sound card. One tap anywhere starts the trailer with the sound already on (browsers need that one touch).
let started = false; const go = () => { if (started) return; started = true; $('#gate').classList.add('out'); A.initAudio(); $('#ear')?.classList.add('go'); $('#sndTap')?.classList.remove('gone'); setTimeout(start, 120); };
const sndLabel = () => { const t = $('#sndTxt'); if (t) t.textContent = A.isMuted() ? 'SOUND OFF' : 'SOUND ON'; const m = $('#mute'); if (m) m.textContent = A.isMuted() ? 'SOUND OFF' : 'SOUND ON'; };
$('#sndTap')?.addEventListener('click', e => { e.stopPropagation(); A.initAudio(); A.setMuted(!A.isMuted()); sndLabel(); });
if (!new URLSearchParams(location.search).has('nostart')) {
  const e = $('#ear'); if (e) { e.style.display = 'flex'; gsap.fromTo(e.children, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.15 }); }
  const first = ev => { if (ev.target.closest?.('#sndTap')) return; ['pointerdown', 'keydown', 'touchstart'].forEach(n => removeEventListener(n, first, true)); go(); };
  ['pointerdown', 'keydown', 'touchstart'].forEach(n => addEventListener(n, first, true));
}
$('#skipStory').addEventListener('click', () => { A.initAudio(); A.loadEngine('assets/audio/engine.mp3'); window.enterSite?.(false); });
$('#skip').addEventListener('click', () => { tl.pause(); runSnd?.stop?.(0.1); droneStop?.(); rainStop?.(); fx.rain(false); showEnd(); });
$('#fs').addEventListener('click', () => { if (document.fullscreenElement) document.exitFullscreen?.(); else goFull(); });
document.addEventListener('fullscreenchange', () => { $('#fs').textContent = document.fullscreenElement ? 'EXIT FULL SCREEN' : 'FULL SCREEN'; setTimeout(layout, 150); });
$('#mute').addEventListener('click', () => { A.setMuted(!A.isMuted()); sndLabel(); });
$('#replay').addEventListener('click', () => { const e = $('#end'); e.classList.remove('on'); gsap.to(e, { opacity: 0, duration: 0.4 }); $('#ui').classList.add('on'); resetState(); tl.restart(); });

setupEngine();
build();
$('#gateHint').textContent = 'FULL SCREEN | BEST WITH HEADPHONES';
window.__seek = s => { layout(); engineOn = s > 7.8 && s < 28.2; tl.pause(); tl.seek(s, true); if (engineOn) { eng.state.rpm = hud.rpm; eng.render(0.016); } drawHud(); drawFlag(); $('#gate').classList.add('gone'); };
window.__tl = tl; window.__flag = flag; window.__wheel = () => tl.labels.wheel;

// ---------- Offline render (for exporting the film as a video) ----------
const vq = []; const realTimeout = window.setTimeout.bind(window);
function vTimeout(fn, ms = 0) { vq.push({ at: vt + ms / 1000, fn }); return 0; }
function runQueue() { let guard = 0; while (guard++ < 1000) { vq.sort((a, b) => a.at - b.at); if (!vq.length || vq[0].at > vt + 1e-6) break; vq.shift().fn(); } }
function enterRender() {
  renderMode = true; window.setTimeout = vTimeout; FX.prototype.start = function () { this.running = true; }; fx.start = function () { this.running = true; };
  $('#gate').style.display = 'none'; $('#ui').style.display = 'none'; layout(); resetState(); tl.pause(); tl.time(0); vt = 0; vq.length = 0;
}
function wavB64(buf) {
  const ch = buf.numberOfChannels, n = buf.length, sr = buf.sampleRate; const data = new DataView(new ArrayBuffer(44 + n * ch * 2));
  const ws = (o, str) => { for (let i = 0; i < str.length; i++) data.setUint8(o + i, str.charCodeAt(i)); };
  ws(0, 'RIFF'); data.setUint32(4, 36 + n * ch * 2, true); ws(8, 'WAVE'); ws(12, 'fmt '); data.setUint32(16, 16, true); data.setUint16(20, 1, true); data.setUint16(22, ch, true); data.setUint32(24, sr, true); data.setUint32(28, sr * ch * 2, true); data.setUint16(32, ch * 2, true); data.setUint16(34, 16, true); ws(36, 'data'); data.setUint32(40, n * ch * 2, true);
  const chans = [...Array(ch)].map((_, c) => buf.getChannelData(c)); let o = 44;
  for (let i = 0; i < n; i++) for (let c = 0; c < ch; c++) { const v = Math.max(-1, Math.min(1, chans[c][i])); data.setInt16(o, v < 0 ? v * 0x8000 : v * 0x7fff, true); o += 2; }
  const bytes = new Uint8Array(data.buffer); let bin = ''; for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode.apply(null, bytes.subarray(i, i + 0x8000)); return btoa(bin);
}
window.__render = {
  duration: () => tl.duration(),
  async audio(total) {
    A.initOffline(total); await A.loadEngine('assets/audio/engine.mp3'); enterRender();
    for (let t = 0; t <= tl.duration() + 0.001; t += 0.005) { vt = t; A.setVTime(t); tl.time(t, false); runQueue(); }
    const buf = await A.renderOffline(); return wavB64(buf);
  },
  begin() { A.setMuted(true); enterRender(); },
  frame(t, dt) {
    vt = t; tl.time(Math.min(t, tl.duration()), false); runQueue();
    fx.step(dt); fx.draw(); frameDraw(dt); grain();
    const T = tl.duration(); if (t > T) { const e = $('#end'); e.style.opacity = Math.min(1, (t - T) / 0.8); }
  }
};
