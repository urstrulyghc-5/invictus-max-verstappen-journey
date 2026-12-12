// FORGED | Telemetry lab. Real circuit shape (f1-circuits, MIT) + real lap times and pit stops (Jolpica F1).
// Speed, throttle, brake, gear and RPM are modelled from the real track and calibrated to his real fastest lap.
import * as A from './audio.js';
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
let T = null, cur = null, D = null, t0 = 0, play = false, raf = 0, rate = 1, eng = null, sound = false, last = 0, lapT = 0;
const fmt = s => `${Math.floor(s / 60)}:${(s % 60).toFixed(3).padStart(6, '0')}`;

export function teleHTML() {
  return `<div class="tl-intro">
    <div class="kick ss-k">WHAT IS TELEMETRY</div>
    <h3 class="rg-h">Hundreds of sensors.<br>One lap, in numbers.</h3>
    <p class="tl-p">Every Formula 1 car sends data back to the garage many times a second: how fast it is going, how hard the driver presses each pedal, which gear, how fast the engine spins. Engineers read it like a heartbeat. It shows where a driver is brave, where he is smooth, and where the time is.</p>
    <div class="tl-cards">
      ${[['SPEED', 'km/h', 'How fast the car is going. Peaks on the straights, drops in the corners.', 'sp'], ['THROTTLE', '0 to 100%', 'How hard he presses the accelerator. Full on the straights, feathered in corners.', 'th'], ['BRAKE', 'on or off', 'Where he stops the car. Late braking is where races are won.', 'br'], ['GEAR', '1 to 8', 'Eight forward gears. Down for corners, up for straights.', 'gr'], ['RPM', 'engine revs', 'How fast the engine spins, up to about 12,000 when racing.', 'rp'], ['G FORCE', 'grip', 'How hard the body is pushed sideways in corners and forward under braking: up to five times his weight.', 'gf']]
        .map(([h, u, s, k]) => `<div class="tlc" data-k="${k}"><canvas></canvas><b>${h}</b><small>${u}</small><p>${s}</p></div>`).join('')}
    </div>
  </div>
  <div class="tl" id="tl">
    <div class="tl-top"><div><div class="kick">ONE LAP | <span id="tlRace"></span> <span class="tl-badge" id="tlBadge"></span></div><b id="tlLap"></b></div>
      <div class="tl-btns"><button class="nb" id="tlPlay">PAUSE</button><button class="nb" id="tlRate">SPEED 1x</button><button class="nb" id="tlSnd">SOUND OFF</button></div></div>
    <div class="tl-grid">
      <svg id="tlMap" viewBox="0 0 1000 1000" aria-label="Circuit map with the car moving"></svg>
      <div class="tl-dash">
        <div class="tl-leds" id="tlLeds">${Array.from({ length: 15 }, (_, i) => `<i class="${i < 5 ? 'g' : i < 10 ? 'r' : 'b'}"></i>`).join('')}</div>
        <div class="tl-big"><div><small>SPEED</small><b id="tlV">0</b><span>km/h</span></div><div><small>GEAR</small><b id="tlG">1</b></div></div>
        <div class="tl-rpm"><small>RPM</small><i><b id="tlRb"></b></i><em id="tlR">0</em></div>
        <div class="tl-ped"><div><small>THROTTLE</small><i><b id="tlTh"></b></i></div><div><small>BRAKE</small><i><b id="tlBr"></b></i></div>
          <div class="tl-gg"><small>G FORCE</small><svg viewBox="-60 -60 120 120"><circle r="55" class="r1"/><circle r="27" class="r2"/><line x1="-55" x2="55"/><line y1="-55" y2="55"/><circle id="tlGdot" r="7"/></svg><em id="tlGv">0.0 g</em></div></div>
        <div class="tl-state" id="tlState">FULL THROTTLE</div>
      </div>
    </div>
    <canvas id="tlTr" aria-label="Speed, throttle, brake, gear and RPM traces"></canvas>
    <div class="kick ss-k">REAL LAP TIMES | EVERY LAP OF THE RACE</div>
    <canvas id="tlLaps" aria-label="Real lap times of every lap, with pit stops"></canvas>
    <p class="tl-note" id="tlNote"></p>
  </div>
  <div class="tl-how-p" id="tlHow"><div class="th-in">
    <button class="th-x" type="button" onclick="this.closest('.tl-how-p').classList.remove('on')">CLOSE</button>
    <div class="kick">METHODOLOGY</div><h3>How this was built</h3>
    <h4>Sources</h4>
    <p><b>Real telemetry, 2023 onwards:</b> OpenF1, an open, free service that publishes the official timing feed: speed, throttle, brake, gear, RPM and car position, about four readings a second, smoothed to ten frames a second for display.</p>
    <p><b>Race results, lap times, pit stops and positions:</b> Jolpica F1, the successor to the Ergast archive.</p>
    <p><b>Circuit geometry:</b> the f1-circuits open dataset (MIT licence), traced from satellite imagery.</p>
    <h4>Reconstruction, races before 2023</h4>
    <ol><li>The circuit is resampled every 4 metres and its curvature measured at each point.</li>
    <li>Cornering speed is limited by tyre grip plus aerodynamic downforce, which grows with the square of speed.</li>
    <li>A forward pass applies power-limited acceleration and drag; a backward pass applies braking limits.</li>
    <li>Grip is calibrated so the lap matches his official fastest lap in that race, to within 0.05 seconds.</li>
    <li>Gear and RPM follow an eight-speed gearbox with shifts near 12,000 rpm.</li></ol>
    <h4>Why some laps are reconstructed</h4>
    <p>Car sensor data from before 2023 is held by Formula 1 and is not publicly available. A calibrated reconstruction is the standard approach used by independent analysts. Every lap on this page is labelled Real or Reconstructed.</p>
  </div></div>`;
}

function buildMap() {
  const P = D.pts, s = 900 / Math.max(D.w, D.h), ox = (1000 - D.w * s) / 2, oy = (1000 - D.h * s) / 2;
  D.xy = P.map(p => [ox + p[0] * s, oy + p[1] * s]);
  let segs = '';
  for (let i = 1; i < P.length; i++) { const st = P[i][5] > 0 ? 'b' : P[i][4] > 0.97 ? 'f' : 'p'; segs += `<line x1="${D.xy[i - 1][0]}" y1="${D.xy[i - 1][1]}" x2="${D.xy[i][0]}" y2="${D.xy[i][1]}" class="s ${st}"/>`; }
  $('#tlMap').innerHTML = `<polyline class="base" points="${D.xy.map(p => p.join(',')).join(' ')}"/>${segs}<polyline id="tlTrail" class="trail" points=""/><g id="tlCar"><circle r="22" class="halo"/><path d="M-14,-8 L16,0 L-14,8 L-8,0 Z" class="car"/></g>
    <g class="lg"><rect x="20" y="930" width="22" height="8" class="f"/><text x="50" y="939">Full throttle</text><rect x="210" y="930" width="22" height="8" class="p"/><text x="240" y="939">Lifting or turning</text><rect x="440" y="930" width="22" height="8" class="b"/><text x="470" y="939">Braking</text></g>`;
  gsap.fromTo('#tlMap .base', { strokeDasharray: 6000, strokeDashoffset: 6000 }, { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' });
  gsap.fromTo('#tlMap .s', { opacity: 0 }, { opacity: 1, duration: 0.02, stagger: 1.4 / P.length, delay: 0.3 });
}
function at(t) { const P = D.pts; let lo = 0, hi = P.length - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (P[m][2] <= t) lo = m; else hi = m; } return lo; }
function frame(i) {
  const p = D.pts[i], [x, y] = D.xy[i], [nx, ny] = D.xy[Math.min(i + 3, D.xy.length - 1)];
  $('#tlCar').setAttribute('transform', `translate(${x},${y}) rotate(${Math.atan2(ny - y, nx - x) * 180 / Math.PI})`);
  $('#tlTrail').setAttribute('points', D.xy.slice(Math.max(0, i - 40), i + 1).map(q => q.join(',')).join(' '));
  $('#tlV').textContent = Math.round(p[3]); $('#tlG').textContent = p[6]; $('#tlR').textContent = (Math.round(p[7] / 10) * 10).toLocaleString('en');
  $('#tlRb').style.width = ((p[7] - 5000) / 7000 * 100) + '%'; $('#tlTh').style.height = p[4] * 100 + '%'; $('#tlBr').style.height = p[5] * 100 + '%';
  const a0 = D.xy[Math.max(0, i - 3)], a2 = D.xy[Math.min(D.xy.length - 1, i + 3)]; const sgn = Math.sign((x - a0[0]) * (a2[1] - y) - (y - a0[1]) * (a2[0] - x)) || 1;
  const gx = Math.max(-1, Math.min(1, p[8] / 5)) * 50 * sgn, gy = Math.max(-1, Math.min(1, -p[9] / 5)) * 50; const gd = $('#tlGdot'); gd.setAttribute('cx', gx); gd.setAttribute('cy', gy);
  $('#tlGv').textContent = Math.hypot(p[8], p[9]).toFixed(1) + ' g';
  const lit = Math.max(0, Math.min(15, Math.round((p[7] - 9000) / 3000 * 15))); $$('#tlLeds i').forEach((l, k) => l.classList.toggle('on', k < lit));
  const st = p[5] > 0 ? ['BRAKING', 'b'] : p[4] > 0.97 ? ['FULL THROTTLE', 'f'] : ['CORNER', 'p']; const el = $('#tlState'); if (el.dataset.s !== st[1]) { el.textContent = st[0]; el.className = 'tl-state ' + st[1]; el.dataset.s = st[1]; }
  $('#tlLap').textContent = fmt(p[2]);
  if (eng) eng.set(p[7], Math.max(0.15, p[4]));
  drawTraces(i);
}
function drawTraces(i) {
  const cv = $('#tlTr'), g = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1);
  if (cv.width !== cv.clientWidth * dpr) { cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr; }
  const W = cv.width, H = cv.height, P = D.pts, N = P.length, rows = [['SPEED', '#7fd8ff', p => p[3] / 360], ['THROTTLE', '#38e07b', p => p[4]], ['BRAKE', '#ff3b4e', p => p[5]], ['GEAR', '#ffb347', p => p[6] / 8], ['RPM', '#d9a8ff', p => (p[7] - 5000) / 7000]];
  const rh = H / rows.length; g.clearRect(0, 0, W, H); g.font = `${12 * dpr}px JetBrains Mono, monospace`;
  rows.forEach(([lab, col, f], r) => {
    const y0 = r * rh; g.fillStyle = 'rgba(255,255,255,.035)'; g.fillRect(0, y0 + 2 * dpr, W, rh - 4 * dpr);
    const Y = p => y0 + rh - 6 * dpr - Math.max(0, Math.min(1, f(p))) * (rh - 14 * dpr);
    g.beginPath(); for (let k = 0; k < N; k += 2) { const x = k / (N - 1) * W; k ? g.lineTo(x, Y(P[k])) : g.moveTo(x, Y(P[k])); } g.strokeStyle = col + '44'; g.lineWidth = 1.5 * dpr; g.stroke();
    g.beginPath(); for (let k = 0; k <= i; k += 1) { const x = k / (N - 1) * W; k ? g.lineTo(x, Y(P[k])) : g.moveTo(x, Y(P[k])); } g.strokeStyle = col; g.lineWidth = 2.6 * dpr; g.stroke();
    g.fillStyle = col; g.fillText(lab, 10 * dpr, y0 + 17 * dpr);
  });
  const cx = i / (N - 1) * W; g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(cx - dpr, 0, 2 * dpr, H);
}
function drawLaps() {
  const cv = $('#tlLaps'), g = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1); cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
  const W = cv.width, H = cv.height, L = D.lapTimes, n = L.length; const base = D.fast, cap = base * 1.25; const bw = W / n;
  const o = { k: 0 }; gsap.to(o, { k: n, duration: 1.8, ease: 'power2.out', onUpdate: () => {
    g.clearRect(0, 0, W, H); g.font = `${12 * dpr}px JetBrains Mono, monospace`;
    for (let i = 0; i < Math.floor(o.k); i++) {
      const t = L[i], h = Math.max(4 * dpr, (1 - (Math.min(t, cap) - base) / (cap - base)) * (H - 40 * dpr)); const pit = D.pits.includes(i + 1), fast = i + 1 === D.fastLap;
      g.fillStyle = fast ? '#d9a8ff' : pit ? '#ffb347' : t > cap ? '#3a4452' : '#3671c6'; g.fillRect(i * bw + bw * 0.15, H - 22 * dpr - h, bw * 0.7, h);
    }
    g.fillStyle = '#8aa0b4'; g.fillText('Taller bar = faster lap.  Purple: fastest lap ' + fmt(base) + ' (lap ' + D.fastLap + ').  Orange: pit stop.  Grey: safety car or rain, off the scale.', 10 * dpr, H - 6 * dpr);
  } });
}
function loop(ts) {
  if (!play) return; const dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
  if ($('#tl').offsetParent !== null) { lapT = (lapT + dt * rate) % D.T; frame(at(lapT)); }
  raf = requestAnimationFrame(loop);
}
function setSound(on) { sound = on; $('#tlSnd').textContent = on ? 'SOUND ON' : 'SOUND OFF'; if (on) { A.initAudio?.(); if (!eng) eng = A.liveEngine(0.45); } else if (eng) { eng.stop(); eng = null; } }
export async function loadTele(key, story) {
  if (!T) T = await (await fetch('data/tele/laps.json')).json();
  D = T[key]; cur = key; if (!D) return; lapT = 0;
  $('#tlRace').textContent = story.toUpperCase();
  const b = $('#tlBadge'); b.textContent = D.real ? 'REAL TELEMETRY' : 'RECONSTRUCTED'; b.className = 'tl-badge ' + (D.real ? 'real' : 'model');
  $('#tlNote').innerHTML = D.real
    ? `<b>Real telemetry.</b> His fastest lap of the race (lap ${D.fastLap}, ${fmt(D.fast)}): speed, throttle, brake, gear, RPM and the car's position, recorded by the car and published by OpenF1 (${D.src}). G force is derived from the recorded speed and path. Lap times and pit stops: Jolpica F1. <button class="tl-how" type="button">How this was built</button>`
    : `<b>Reconstructed telemetry.</b> Live car data for races before 2023 is not publicly available. Speed, throttle, brake, gear and RPM are reconstructed with a vehicle dynamics model on the real circuit geometry, calibrated to his official fastest lap of ${fmt(D.fast)}. Lap times and pit stops are real. <button class="tl-how" type="button">How this was built</button>`;
  $('#tlNote .tl-how').onclick = () => { A.click(0.3); $('#tlHow').classList.add('on'); gsap.fromTo('#tlHow .th-in > *', { opacity: 0, y: 16 }, { opacity: 1, y: 0, stagger: 0.06, duration: 0.4 }); };
  buildMap(); drawLaps(); frame(0);
  if (!play) { play = true; last = performance.now(); raf = requestAnimationFrame(loop); $('#tlPlay').textContent = 'PAUSE'; }
}
let inited = false, home = null, wetRaf = 0;
export function mountTele(slot) { const tl = $('#tl'); if (!home) { home = document.createComment('tl-home'); tl.parentNode.insertBefore(home, tl); } slot.appendChild(tl); }
export function homeTele() { const tl = $('#tl'); if (home && tl.parentNode !== home.parentNode) home.parentNode.insertBefore(tl, home.nextSibling); setWet(false); }
export function setWet(on) { const tl = $('#tl'); tl.classList.toggle('wet', on); let cv = $('#tlWet'); cancelAnimationFrame(wetRaf); if (!on) { if (cv) cv.remove(); return; }
  if (!cv) { cv = document.createElement('canvas'); cv.id = 'tlWet'; tl.querySelector('.tl-grid').appendChild(cv); } const g = cv.getContext('2d'); let drops = [];
  const step = () => { if (!tl.classList.contains('wet')) return; if (cv.offsetParent) { const W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== W) { cv.width = W; cv.height = H; drops = Array.from({ length: 160 }, () => ({ x: Math.random() * W, y: Math.random() * H, l: 8 + Math.random() * 16, v: 7 + Math.random() * 7 })); }
    g.clearRect(0, 0, W, H); g.strokeStyle = 'rgba(180,210,240,.28)'; g.lineWidth = 1.1; g.beginPath(); drops.forEach(d => { d.y += d.v; d.x -= d.v * 0.15; if (d.y > H) { d.y = -d.l; d.x = Math.random() * W * 1.15; } g.moveTo(d.x, d.y); g.lineTo(d.x + d.l * 0.15, d.y - d.l); }); g.stroke(); }
    wetRaf = requestAnimationFrame(step); }; step(); }
export function initTele() {
  if (inited) return; inited = true;
  document.body.appendChild($('#tlHow'));
  $('#tlPlay').onclick = () => { play = !play; $('#tlPlay').textContent = play ? 'PAUSE' : 'PLAY'; if (play) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (eng) eng.set(5500, 0.1); };
  $('#tlRate').onclick = () => { rate = rate === 1 ? 0.5 : rate === 0.5 ? 0.25 : 1; $('#tlRate').textContent = 'SPEED ' + rate + 'x'; };
  $('#tlSnd').onclick = () => setSound(!sound);
  addEventListener('hashchange', () => { if (location.hash !== '#grid' && location.hash !== '#rain') { setSound(false); } });
  addEventListener('forged:silence', () => { if (sound) setSound(false); });
  // the six explainer cards each draw a small live trace
  $$('.tlc').forEach((c, i) => { const cv = c.querySelector('canvas'), g = cv.getContext('2d'); const k = c.dataset.k; let ph = i;
    const tick = () => { if (!document.contains(cv)) return; if (cv.offsetParent) { cv.width = cv.clientWidth; cv.height = cv.clientHeight; const W = cv.width, H = cv.height; g.clearRect(0, 0, W, H); g.beginPath();
      for (let x = 0; x <= W; x += 2) { const u = (x / W) * 6 + ph; let v = 0;
        if (k === 'sp') v = 0.5 + 0.45 * Math.sin(u) ; if (k === 'th') v = Math.sin(u) > -0.2 ? 1 : 0.15; if (k === 'br') v = Math.sin(u) < -0.75 ? 1 : 0; if (k === 'gr') v = Math.round((0.5 + 0.45 * Math.sin(u)) * 7) / 7; if (k === 'rp') v = ((u * 1.6) % 1) * 0.8 + 0.1; if (k === 'gf') v = Math.abs(Math.sin(u * 1.5)) * 0.9;
        const y = H - 6 - v * (H - 12); x ? g.lineTo(x, y) : g.moveTo(x, y); }
      g.strokeStyle = { sp: '#7fd8ff', th: '#38e07b', br: '#ff3b4e', gr: '#ffb347', rp: '#d9a8ff', gf: '#ffd479' }[k]; g.lineWidth = 2.5; g.stroke(); ph += 0.02; }
      requestAnimationFrame(tick); };
    tick(); });
}
export function revealTele() {
  gsap.fromTo('.tlc', { opacity: 0, y: 40, rotateX: -20 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.8, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: '.tl-cards', start: 'top 85%' } });
}
