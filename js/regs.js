// FORGED | Chapter 22: Regulations. Era timeline with cars, a working rear wing, and a throttle you can drive.
import * as A from './audio.js';
import { REGS } from '../data/data.js';
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

const ERA_CAR = { '2014': 'car_2015', '2016': 'car_2016_RB12', '2017': 'car_2017', '2018': 'car_2018', '2021': 'car_2021', '2022': 'car_2022', '2026': 'car_2026' };
const ERA_CAP = { '2014': 'Toro Rosso STR10, 2015: his first car, one year into the hybrid era', '2016': 'Red Bull RB12, 2016', '2017': 'Red Bull RB13, 2017', '2018': 'Red Bull RB14, 2018', '2021': 'Red Bull RB16B, 2021', '2022': 'Red Bull RB18, 2022', '2026': 'Red Bull RB22, 2026' };

export function regsHTML() {
  return `<section class="sec act regs" id="regs" data-grade="career">
  <div class="wrap">
    <div class="kick" data-r="rise">CHAPTER 22 | REGULATIONS</div>
    <h2 class="h2" data-r="mask">The rules that<br>shaped his cars.</h2>
    <p class="lead" data-r="rise">Every era changed what the car could do. Pick a rule change to see the car he raced under it, open the rear wing yourself, then take the throttle.</p>

    <div class="rg-era">
      <div class="rg-list" id="rgList">${REGS.map((r, i) => `<button data-i="${i}"><span>${r.y}</span><b>${r.t}</b></button>`).join('')}</div>
      <div class="rg-stage"><div class="rg-glow"></div><img id="rgCar" alt=""><div class="rg-cap" id="rgCap"></div>
        <div class="rg-txt"><div class="rg-y" id="rgY"></div><h3 id="rgT"></h3><p id="rgS"></p></div></div>
    </div>

    <div class="kick rg-k" data-r="rise">THE WING LAB</div>
    <h3 class="rg-h" data-r="mask">Open the wing. Watch the drag fall.</h3>
    <div class="wing-lab">
      <div class="wing-stage" id="wingStage">
        <img class="wg-base" src="assets/img/wing_base.webp" alt="Rear wing of the Red Bull RB20">
        <img class="wg-flap" id="wingFlap" src="assets/img/wing_flap.webp" alt="">
        <svg class="wg-flow" viewBox="0 0 960 720" preserveAspectRatio="none"><g id="flow" fill="none" stroke="#7fd8ff" stroke-width="3" stroke-linecap="round"></g></svg>
        <div class="wg-gap" id="wingGap">SLOT OPEN</div>
        <div class="wg-front" id="wingFront">FRONT WING FLAPS FLATTEN TOO</div>
        <div class="wg-tag" id="wingTag"></div>
        <div class="wg-src">RB20 rear wing, 2024 | from the RB20 livery</div>
      </div>
      <div class="wing-ui">
        <div class="seg" id="wingSeg"><button class="on" data-m="closed">Closed | corners</button><button data-m="drs">DRS open | 2011 to 2025</button><button data-m="active">Straight mode | 2026</button></div>
        <div class="meters"><div><span>Drag</span><i><b id="mDrag"></b></i></div><div><span>Downforce</span><i><b id="mDown"></b></i></div></div>
        <p id="wingTxt"></p>
      </div>
    </div>

    <div class="kick rg-k" data-r="rise">THE THROTTLE</div>
    <h3 class="rg-h" data-r="mask">Take the wheel. Rev it to the limit.</h3>
    <div class="thr">
      <div class="wheel off" id="wheel">
        <div class="wh-grip l"></div><div class="wh-grip r"></div>
        <button class="paddle l" id="padL" aria-label="Shift down">&minus;</button><button class="paddle r" id="padR" aria-label="Shift up">+</button>
        <div class="wh-body" id="whBody">
          <div class="leds" id="tLeds">${Array.from({ length: 15 }, (_, i) => `<i class="${i < 5 ? 'g' : i < 10 ? 'r' : 'b'}"></i>`).join('')}</div>
          <div class="wh-screen">
            <div class="thr-main"><div class="thr-g"><span>GEAR</span><b id="tGear">N</b></div>
              <div class="thr-r"><span>RPM</span><b id="tRpm">0</b><span>KM/H</span><b id="tKmh">0</b></div></div>
            <div class="thr-msg" id="tMsg">Press ON to start the engine</div>
            <div class="thr-bars"><div><span>THROTTLE</span><i><b id="tThr"></b></i></div><div><span>BRAKE</span><i><b id="tBrk" class="br"></b></i></div><div><span>G FORCE</span><em id="tG">0.0</em></div></div>
            <div class="boot" id="boot"></div>
          </div>
          <div class="wh-row">
            <button class="wb pit" id="tPit">PIT<small>80 km/h</small></button>
            <span class="rot"><i></i><small>BRAKE BIAS</small></span><span class="rot"><i></i><small>DIFF</small></span><span class="rot"><i></i><small>ENGINE</small></span>
            <button class="wb ign" id="tOn">ON</button>
          </div>
        </div>
      </div>
      <div class="thr-ctl">
        <button class="pad gas" id="tGas">THROTTLE<small>hold | W or up arrow | ON first: Enter</small></button>
        <button class="pad shift" id="tShift">SHIFT UP<small>right paddle | E or space</small></button>
        <button class="pad brake" id="tBrake">BRAKE<small>hold | S or down arrow</small></button>
        <label class="auto"><input type="checkbox" id="tAuto"> Automatic gears</label>
      </div>
      <canvas id="tele" aria-label="Live telemetry: speed, rpm, throttle, brake and g force"></canvas>
      <p class="thr-note">The best upshift is around 12,000 rpm, far below the 15,000 rpm limit: from 2014 to 2025 fuel flow was capped at 100 kg per hour above 10,500 rpm, so revving higher brought almost no extra power. A simplified model for feel, not team data.</p>
    </div>
  </div></section>`;
}

// ------------------------------------------------------------ era timeline
let eraI = -1;
function showEra(i) {
  if (i === eraI) return; const dir = i > eraI ? 1 : -1; eraI = i; const r = REGS[i];
  $$('#rgList button').forEach((b, k) => b.classList.toggle('on', k === i)); A.click(0.3);
  const tl = gsap.timeline();
  tl.to('#rgCar', { xPercent: -25 * dir, opacity: 0, filter: 'blur(10px)', duration: 0.28, ease: 'power2.in' })
    .call(() => { $('#rgCar').src = `assets/img/${ERA_CAR[r.y]}.webp`; $('#rgCar').alt = ERA_CAP[r.y]; $('#rgCap').textContent = ERA_CAP[r.y]; $('#rgY').textContent = r.y; $('#rgT').textContent = r.t; $('#rgS').textContent = r.s; })
    .fromTo('#rgCar', { xPercent: 30 * dir, opacity: 0, filter: 'blur(10px) brightness(1.6)' }, { xPercent: 0, opacity: 1, filter: 'blur(0px) brightness(1)', duration: 0.7, ease: 'power3.out' })
    .fromTo('.rg-txt > *', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.08 }, '-=0.45');
}

// ------------------------------------------------------------ wing lab
const WING = {
  closed: { flap: 0, drag: 0.9, down: 0.95, tag: 'Flap closed: maximum downforce for the corners', txt: 'In corners the wing works at full angle. The air is turned upwards, the car is pushed into the track, and it can carry more speed through the bend. The price is drag.' },
  drs: { flap: 46, drag: 0.55, down: 0.55, tag: 'DRS open: the upper flap lifts, the slot opens', txt: 'From 2011 to 2025 a driver within one second of the car ahead at a detection point could open the rear flap in a DRS zone. Less drag, a higher top speed, an easier overtake. It closed the moment he braked.' },
  active: { flap: 42, drag: 0.5, down: 0.5, tag: '2026: front and rear wing elements move together', txt: 'From 2026 DRS is gone. Every car switches its front and rear wing elements to a low drag straight mode on the straights and back to corner mode for grip. Attacking now comes from extra electrical energy instead.' }
};
let flowT = null;
const FY = [30, 90, 150, 210, 270];
function buildFlow() {
  $('#flow').innerHTML = FY.map((y, k) => `<path class="fl" d="M0 ${y} C 300 ${y}, 600 ${y}, 960 ${y}" stroke-dasharray="18 22" opacity="${0.22 + (k % 2) * 0.14}"/>`).join('');
  flowT = gsap.to('#flow .fl', { strokeDashoffset: -400, duration: 1.2, ease: 'none', repeat: -1 });
}
function setWing(m) {
  const w = WING[m]; $$('#wingSeg button').forEach(b => b.classList.toggle('on', b.dataset.m === m)); A.click(0.35);
  gsap.to('#wingFlap', { rotateX: w.flap, duration: 1.0, ease: 'power3.inOut' });
  gsap.to('#wingGap', { opacity: m === 'closed' ? 0 : 1, duration: 0.5, delay: m === 'closed' ? 0 : 0.6 });
  gsap.to('#wingFront', { opacity: m === 'active' ? 1 : 0, duration: 0.5 });
  gsap.to('#mDrag', { width: w.drag * 100 + '%', duration: 0.9, ease: 'power3.out' }); gsap.to('#mDown', { width: w.down * 100 + '%', duration: 0.9, ease: 'power3.out' });
  // closed: air is turned up hard by the wing; open: it runs almost straight through the slot
  $$('#flow .fl').forEach((p, k) => {
    const y = FY[k]; const bend = m === 'closed' ? -(90 - k * 8) : -(22 - k * 2);
    gsap.to(p, { attr: { d: `M0 ${y} C 300 ${y}, 560 ${y}, 700 ${y + bend * 0.5} S 900 ${y + bend}, 960 ${y + bend}` }, duration: 1.0, ease: 'power3.inOut' });
  });
  if (flowT) flowT.timeScale(m === 'closed' ? 0.7 : 1.7);
  $('#wingTag').textContent = w.tag; $('#wingTxt').textContent = w.txt; gsap.fromTo('#wingTxt', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 });
  if (m !== 'closed') { A.whoosh(0.5, true, 0.3); setTimeout(() => A.click(0.5), 700); }
}

// ------------------------------------------------------------ throttle and telemetry
const TOP = [0, 110, 150, 185, 220, 255, 285, 315, 340];   // km/h at 15,000 rpm in each gear
const LIMIT = 15000, IDLE = 4000, BEST = 12000;
const S = { power: 'off', pit: false, v: 0, gear: 1, rpm: 0, thr: 0, brk: 0, g: 0, gas: false, brake: false, auto: false, lim: 0, lastShift: 0, on: false };
let eng = null, raf = 0, last = 0, hist = [], tcv, tctx, dpr = 1;
const kmh = () => S.v * 3.6;
function shift(up = true) {
  if (up) { if (S.gear >= 8) return; const r = S.rpm; S.gear++; S.lastShift = performance.now(); A.gearShift();
    msg(r > 12400 ? (r >= LIMIT - 150 ? 'Late: you hit the limiter' : 'A little late') : r < 11400 ? 'Early shift' : 'Perfect shift', r >= 11400 && r <= 12400 ? 'ok' : 'warn'); }
  else if (S.gear > 1) { S.gear--; A.pops(2, 0.25); }
}
let msgT = 0; function msg(t, c = '') { const m = $('#tMsg'); m.textContent = t; m.className = 'thr-msg ' + c; clearTimeout(msgT); msgT = setTimeout(() => { m.className = 'thr-msg'; }, 900); }
function step(dt) {
  if (S.power !== 'run') { S.thr = 0; S.brk += ((S.brake ? 1 : 0) - S.brk) * Math.min(1, dt * 12); S.v = Math.max(0, S.v - dt * 20); S.g = 0; if (S.power === 'off') S.rpm = Math.max(0, S.rpm - dt * 6000); return; }
  S.thr += ((S.gas ? 1 : 0) - S.thr) * Math.min(1, dt * 9); S.brk += ((S.brake ? 1 : 0) - S.brk) * Math.min(1, dt * 12);
  const k = 15000 / TOP[S.gear]; let rpm = Math.max(IDLE, kmh() * k);
  const v = Math.max(S.v, 3); let drive = Math.min(12.5, 735000 / (800 * v)) * S.thr;
  if (S.pit && kmh() >= 80) drive = Math.min(drive, 0.00109 * S.v * S.v + 0.25);   // pit limiter holds 80 km/h
  if (rpm >= LIMIT) { drive = 0; S.lim += dt; } else S.lim = 0;
  const shiftCut = performance.now() - S.lastShift < 60 ? 0.2 : 1;
  const a = drive * shiftCut - 0.00109 * S.v * S.v - S.brk * (12 + 0.0035 * S.v * S.v) - (S.v > 0.5 ? 0.25 : 0);
  S.v = Math.max(0, S.v + a * dt); S.g += (a / 9.81 - S.g) * Math.min(1, dt * 8);
  rpm = Math.max(IDLE, kmh() * k);
  const ft = (performance.now() - (S.flareT || 0)) / 1000; if (ft < 1.5) rpm = Math.max(rpm, IDLE + 3400 * Math.exp(-ft * 3) * Math.min(1, ft * 10));
  if (S.lim > 0) rpm = LIMIT - 280 * Math.abs(Math.sin(S.lim * 40));      // bouncing on the limiter
  if (!S.gas && !S.brake && rpm < IDLE + 300 && S.v < 1) rpm = IDLE + Math.sin(performance.now() / 90) * 60;
  // automatic gears and auto downshifts under braking
  if (S.auto && S.gas && rpm > BEST && S.gear < 8) shift(true);
  if (rpm < 7200 && S.gear > 1 && (S.brake || !S.gas) && kmh() * (15000 / TOP[S.gear - 1]) < 12800) shift(false);
  if (S.prevGas && !S.gas && S.rpm > 9500) A.pops(3 + (Math.random() * 3 | 0), 0.3); S.prevGas = S.gas;
  S.rpm = rpm;
  if (eng) eng.set(rpm, Math.max(0.12, S.thr));
  // the wheel buzzes with the engine, harder on the limiter
  const buzz = (rpm / LIMIT) * 0.6 + (S.lim > 0 ? 1.4 : 0); $('#whBody').style.transform = `translate(${(Math.random() - 0.5) * buzz}px, ${(Math.random() - 0.5) * buzz}px)`;
}
function draw() {
  $('#tGear').textContent = S.power !== 'run' ? 'N' : S.v < 0.3 && !S.gas ? 'N' : S.gear; $('#tRpm').textContent = Math.round(S.rpm / 10) * 10; $('#tKmh').textContent = Math.round(kmh());
  $('#tThr').style.width = S.thr * 100 + '%'; $('#tBrk').style.width = S.brk * 100 + '%'; $('#tG').textContent = (S.g >= 0 ? '+' : '') + S.g.toFixed(1);
  const lit = Math.max(0, Math.min(15, Math.round((S.rpm - 9000) / (BEST - 9000) * 15))); const flash = S.rpm > BEST + 200 && (performance.now() / 70 | 0) % 2;
  $$('#tLeds i').forEach((l, i) => l.classList.toggle('on', flash ? true : i < lit)); $('#tLeds').classList.toggle('flash', !!flash);
  if (S.power === 'run' && S.rpm > BEST + 200 && !S.auto && S.gear < 8) $('#tMsg').textContent = 'SHIFT NOW';
  else if ($('#tMsg').textContent === 'SHIFT NOW') $('#tMsg').textContent = '';
  // telemetry: last 8 seconds
  const W = tcv.width, H = tcv.height; tctx.clearRect(0, 0, W, H);
  const rows = [['SPEED KM/H', '#7fd8ff', p => p.kmh / 350], ['RPM', '#ffb347', p => (p.rpm - 3000) / 12500], ['THROTTLE', '#38e07b', p => p.thr], ['BRAKE', '#ff3b4e', p => p.brk], ['G FORCE', '#d9a8ff', p => (p.g + 5) / 7]];
  const rh = H / rows.length; tctx.font = `${12 * dpr}px JetBrains Mono, monospace`; tctx.lineJoin = tctx.lineCap = 'round';
  rows.forEach(([lab, col, f], r) => {
    const y0 = r * rh; tctx.fillStyle = 'rgba(255,255,255,.04)'; tctx.fillRect(0, y0 + 2 * dpr, W, rh - 4 * dpr);
    if (!hist.length) return;
    const pts = hist.map((p, i) => [W * (1 - (hist.length - 1 - i) / 480), y0 + rh - 6 * dpr - Math.max(0, Math.min(1, f(p))) * (rh - 16 * dpr)]);
    const gr = tctx.createLinearGradient(0, y0, 0, y0 + rh); gr.addColorStop(0, col + '55'); gr.addColorStop(1, col + '00');
    tctx.beginPath(); tctx.moveTo(pts[0][0], y0 + rh); pts.forEach(([x, y]) => tctx.lineTo(x, y)); tctx.lineTo(W, y0 + rh); tctx.fillStyle = gr; tctx.fill();
    tctx.beginPath(); pts.forEach(([x, y], i) => i ? tctx.lineTo(x, y) : tctx.moveTo(x, y)); tctx.strokeStyle = col; tctx.lineWidth = 2.4 * dpr; tctx.stroke();
    tctx.fillStyle = col; tctx.fillText(lab, 12 * dpr, y0 + 18 * dpr);
    const p = hist[hist.length - 1]; const val = [Math.round(p.kmh), Math.round(p.rpm), Math.round(p.thr * 100) + '%', Math.round(p.brk * 100) + '%', p.g.toFixed(1) + ' g'][r];
    tctx.textAlign = 'right'; tctx.fillText(val, W - 12 * dpr, y0 + 18 * dpr); tctx.textAlign = 'left';
  });
}
function loop(t) {
  if (!S.on) return; const dt = Math.min(0.033, (t - last) / 1000 || 0.016); last = t;
  if ($('#regs').offsetParent !== null) { step(dt); hist.push({ kmh: kmh(), rpm: S.rpm, thr: S.thr, brk: S.brk, g: S.g }); if (hist.length > 480) hist.shift(); draw(); }
  raf = requestAnimationFrame(loop);
}
function sizeTele() { dpr = Math.min(2, devicePixelRatio || 1); tcv.width = tcv.clientWidth * dpr; tcv.height = tcv.clientHeight * dpr; }
function startThrottle() { if (S.on) return; S.on = true; last = performance.now(); raf = requestAnimationFrame(loop); }
function wakeEngine() { A.initAudio?.(); }
let pwrBusy = false;
function powerOn() {
  if (pwrBusy || S.power !== 'off') return; pwrBusy = true; A.initAudio?.(); S.power = 'boot';
  const w = $('#wheel'); w.classList.remove('off'); w.classList.add('booting'); A.click(0.6); A.beep(1320, 0.08, 0.15);
  const lines = ['INVICTUS OS', 'POWER UNIT ........ OK', 'ERS ............... OK', 'GEARBOX ........... OK', 'FUEL PRESSURE ..... OK', 'READY'];
  $('#boot').innerHTML = ''; lines.forEach((l, i) => setTimeout(() => { $('#boot').insertAdjacentHTML('beforeend', `<div>${l}</div>`); A.beep(1800 + i * 120, 0.03, 0.06); }, 150 + i * 170));
  $$('#tLeds i').forEach((l, i) => { setTimeout(() => l.classList.add('on'), 200 + i * 40); setTimeout(() => l.classList.remove('on'), 900 + i * 20); });
  setTimeout(() => { msg('STARTER', 'warn'); A.starter(1.5, 0.35); gsap.to(S, { rpm: 600, duration: 1.4, ease: 'none' }); }, 1250);
  setTimeout(() => { // the engine catches: a flare to about 7,000 rpm, then it settles to idle
    S.power = 'run'; eng = A.liveEngine(0.55); A.hit(0.5); A.pops(3, 0.25);
    w.classList.remove('booting'); $('#boot').innerHTML = ''; $('#tOn').textContent = 'OFF'; $('#tOn').classList.add('live');
    S.flareT = performance.now();
    msg('ENGINE RUNNING | hold THROTTLE', 'ok'); pwrBusy = false;
  }, 2800);
}
function powerOff() {
  if (pwrBusy || S.power !== 'run') return; pwrBusy = true; S.power = 'off'; S.gas = false; A.click(0.6);
  if (eng) { const e = eng; eng = null; gsap.to({ r: S.rpm }, { r: 0, duration: 1.4, ease: 'power2.in', onUpdate() { e.set(Math.max(800, this.targets()[0].r), 0.12); }, onComplete: () => e.stop() }); }
  msg('ENGINE OFF'); $('#tOn').textContent = 'ON'; $('#tOn').classList.remove('live');
  setTimeout(() => { $('#wheel').classList.add('off'); A.click(0.4); S.gear = 1; pwrBusy = false; $('#tMsg').textContent = 'Press ON to start the engine'; }, 1500);
}

export function initRegs() {
  $$('#rgList button').forEach(b => b.addEventListener('click', () => showEra(+b.dataset.i)));
  buildFlow(); $$('#wingSeg button').forEach(b => b.addEventListener('click', () => setWing(b.dataset.m)));
  tcv = $('#tele'); tctx = tcv.getContext('2d'); sizeTele(); addEventListener('resize', sizeTele);
  const hold = (el, key) => { const on = e => { e.preventDefault(); if (key === 'gas' && S.power !== 'run') { msg('Press ON first', 'warn'); gsap.fromTo('#tOn', { scale: 1.15 }, { scale: 1, duration: 0.4 }); return; } S[key] = true; el.classList.add('down'); }; const off = () => { S[key] = false; el.classList.remove('down'); };
    el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointerleave', off); el.addEventListener('pointercancel', off); };
  hold($('#tGas'), 'gas'); hold($('#tBrake'), 'brake');
  $('#tShift').addEventListener('click', () => { if (S.power === 'run') shift(true); });
  $('#padR').addEventListener('click', () => { if (S.power === 'run') { shift(true); gsap.fromTo('#padR', { x: 0 }, { x: 6, duration: 0.06, yoyo: true, repeat: 1 }); } });
  $('#padL').addEventListener('click', () => { if (S.power === 'run') { shift(false); A.gearShift(); gsap.fromTo('#padL', { x: 0 }, { x: -6, duration: 0.06, yoyo: true, repeat: 1 }); } });
  $('#tOn').addEventListener('click', () => S.power === 'off' ? powerOn() : powerOff());
  $('#tPit').addEventListener('click', () => { S.pit = !S.pit; $('#tPit').classList.toggle('live', S.pit); A.beep(S.pit ? 900 : 600, 0.08, 0.15); msg(S.pit ? 'PIT LIMITER ON' : 'PIT LIMITER OFF'); });
  $('#tAuto').addEventListener('change', e => { S.auto = e.target.checked; A.click(0.3); });
  const keys = { KeyW: 'gas', ArrowUp: 'gas', KeyS: 'brake', ArrowDown: 'brake' };
  addEventListener('keydown', e => { if (location.hash !== '#regs') return; if (keys[e.code]) { e.preventDefault(); if (keys[e.code] === 'gas' && S.power !== 'run') { if (!e.repeat) msg('Press ON first', 'warn'); } else S[keys[e.code]] = true; } if ((e.code === 'KeyE' || e.code === 'Space') && !e.repeat) { e.preventDefault(); if (S.power === 'run') shift(true); } if (e.code === 'KeyQ' && !e.repeat && S.power === 'run') { shift(false); A.gearShift(); } if (e.code === 'Enter' && !e.repeat) { e.preventDefault(); S.power === 'off' ? powerOn() : powerOff(); } });
  addEventListener('keyup', e => { if (keys[e.code]) S[keys[e.code]] = false; });
  addEventListener('forged:silence', () => { if (S.power === 'run') { if (eng) { eng.stop(); eng = null; } S.power = 'off'; S.gas = S.brake = false; $('#wheel').classList.add('off'); $('#tOn').textContent = 'ON'; $('#tOn').classList.remove('live'); } });
  addEventListener('hashchange', () => { if (location.hash !== '#regs' && S.power === 'run') { if (eng) { eng.stop(); eng = null; } S.power = 'off'; S.gas = S.brake = false; $('#wheel').classList.add('off'); $('#tOn').textContent = 'ON'; $('#tOn').classList.remove('live'); } });
}
export function enterRegs() {
  eraI = -1; gsap.fromTo('#rgList button', { opacity: 0, x: -30 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.09, ease: 'power3.out', onComplete: () => {} });
  setTimeout(() => showEra(0), 300); setWing('closed'); sizeTele(); startThrottle();
}
