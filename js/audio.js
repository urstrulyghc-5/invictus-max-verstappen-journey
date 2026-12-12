// FORGED audio engine. Every sound is synthesised live with the Web Audio API.
let ctx = null, master = null, comp = null, muted = false, noiseBuf = null, offline = false, vtime = 0;

export function audioReady() { return !!ctx; }
export function initOffline(dur, sr = 48000) { ctx = null; offline = true; muted = false; initAudio(new OfflineAudioContext(2, Math.ceil(sr * dur), sr)); }
export function renderOffline() { return ctx.startRendering(); }
export function initAudio(given) {
  if (ctx && !given) { if (ctx.state === 'suspended') ctx.resume(); return; }
  ctx = given || new (window.AudioContext || window.webkitAudioContext)();
  comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4; comp.attack.value = 0.004; comp.release.value = 0.2;
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.85;
  master.connect(comp); comp.connect(ctx.destination);
  const len = ctx.sampleRate * 2; noiseBuf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
}
export function setMuted(m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.85, ctx.currentTime, 0.05); }
export function isMuted() { return muted; }
const now = () => (offline ? vtime : ctx.currentTime);
export function setVTime(t) { vtime = t; }
function noise(loop = false) { const s = ctx.createBufferSource(); s.buffer = noiseBuf; s.loop = loop; return s; }
function env(g, t, a, peak, dec, end = 0.0001) { g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(end, t + a + dec); }
function out(node, vol = 1, pan = 0) { const g = ctx.createGain(); g.gain.value = vol; if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; node.connect(g); g.connect(p); p.connect(master); } else { node.connect(g); g.connect(master); } return g; }
function ok() { return ctx && !muted && ctx.state === 'running'; }

// Low stadium hum before the start
export function hum(dur = 6, vol = 0.35) {
  if (!ok()) return; const t = now();
  const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 41;
  const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = 55.3;
  const n = noise(true); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 180;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + dur * 0.4); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g); o2.connect(g); n.connect(f); f.connect(g); out(g, 1);
  [o, o2, n].forEach(s => { s.start(t); s.stop(t + dur + 0.1); });
}

// Metallic impact: thud, crack and an inharmonic ring
export function hit(power = 1, pan = 0) {
  if (!ok()) return; const t = now();
  const th = ctx.createOscillator(); th.type = 'sine'; th.frequency.setValueAtTime(140 * power, t); th.frequency.exponentialRampToValueAtTime(38, t + 0.25);
  const tg = ctx.createGain(); env(tg, t, 0.004, 0.9 * power, 0.4); th.connect(tg); out(tg, 1, pan); th.start(t); th.stop(t + 0.5);
  const n = noise(); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400 + Math.random() * 1500; bp.Q.value = 0.8;
  const ng = ctx.createGain(); env(ng, t, 0.002, 0.7 * power, 0.12); n.connect(bp); bp.connect(ng); out(ng, 1, pan); n.start(t); n.stop(t + 0.2);
  [1, 2.76, 5.4, 8.93].forEach((r, i) => {
    const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 310 * r * (0.97 + Math.random() * 0.06);
    const g = ctx.createGain(); env(g, t, 0.002, 0.12 * power / (i + 1), 0.9 - i * 0.15); o.connect(g); out(g, 1, pan); o.start(t); o.stop(t + 1.1);
  });
}
// Ratchet / wheel gun burst
export function ratchet(count = 8, rate = 0.035) {
  if (!ok()) return; const t = now();
  for (let i = 0; i < count; i++) {
    const n = noise(); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 3800; bp.Q.value = 4;
    const g = ctx.createGain(); env(g, t + i * rate, 0.001, 0.5, 0.025); n.connect(bp); bp.connect(g); out(g, 0.8); n.start(t + i * rate); n.stop(t + i * rate + 0.05);
  }
}
export function click(v = 0.3) {
  if (!ok()) return; const t = now();
  const o = ctx.createOscillator(); o.type = 'square'; o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(600, t + 0.03);
  const g = ctx.createGain(); env(g, t, 0.001, v * 0.25, 0.04); const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 900;
  o.connect(f); f.connect(g); out(g); o.start(t); o.stop(t + 0.06);
}
export function whoosh(dur = 0.6, up = true, v = 0.4) {
  if (!ok()) return; const t = now(); const n = noise(); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 1.4;
  f.frequency.setValueAtTime(up ? 300 : 3000, t); f.frequency.exponentialRampToValueAtTime(up ? 3200 : 250, t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * 0.6); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f); f.connect(g); out(g); n.start(t); n.stop(t + dur + 0.05);
}
// Start light beep
export function beep(freq = 880, d = 0.16, v = 0.25) {
  if (!ok()) return; const t = now(); const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = freq;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.005); g.gain.setValueAtTime(v, t + d - 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); out(g); o.start(t); o.stop(t + d + 0.02);
}
// Camera shutter for the reveal galleries
export function shutter() {
  if (!ok()) return; const t = now();
  [0, 0.06].forEach((d, i) => { const n = noise(); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = i ? 2200 : 4200; f.Q.value = 2; const g = ctx.createGain(); env(g, t + d, 0.001, 0.4, 0.05); n.connect(f); f.connect(g); out(g); n.start(t + d); n.stop(t + d + 0.08); });
}
// Radio squelch then static bed
export function radio(dur = 1.4) {
  if (!ok()) return; const t = now(); const n = noise(); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1700; f.Q.value = 0.9;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.01); g.gain.exponentialRampToValueAtTime(0.05, t + 0.12); g.gain.setValueAtTime(0.05, t + dur - 0.15); g.gain.exponentialRampToValueAtTime(0.3, t + dur - 0.05); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f); f.connect(g); out(g); n.start(t); n.stop(t + dur + 0.05);
  beep(1250, 0.06, 0.12);
}

// The V6. A 1.6 litre four stroke V6 fires 3 times per revolution: f = rpm / 20 Hz.
export function v6(opts = {}) {
  if (!ctx) return { set() {}, stop() {} };
  const t = now(); const bus = ctx.createGain(); bus.gain.value = 0.0001;
  const shaper = ctx.createWaveShaper(); const curve = new Float32Array(1024);
  for (let i = 0; i < 1024; i++) { const x = i / 512 - 1; curve[i] = Math.tanh(x * 3.2); } shaper.curve = curve;
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600; lp.Q.value = 1.6;
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 60;
  const oscs = [[1, 'sawtooth', 0.5], [2, 'square', 0.18], [0.5, 'sawtooth', 0.35], [1.5, 'sawtooth', 0.12], [3, 'triangle', 0.08]].map(([m, type, v]) => {
    const o = ctx.createOscillator(); o.type = type; const g = ctx.createGain(); g.gain.value = v; o.connect(g); g.connect(shaper); o.start(t); return { o, m };
  });
  // firing roughness via amplitude modulation
  const am = ctx.createOscillator(); am.type = 'sine'; const amg = ctx.createGain(); amg.gain.value = 0.25; am.connect(amg);
  const vca = ctx.createGain(); vca.gain.value = 0.75; amg.connect(vca.gain); am.start(t);
  shaper.connect(vca); vca.connect(lp); lp.connect(hp); hp.connect(bus);
  // turbo whistle and exhaust air
  const tw = ctx.createOscillator(); tw.type = 'sine'; const twg = ctx.createGain(); twg.gain.value = 0.0; tw.connect(twg); twg.connect(bus); tw.start(t);
  const n = noise(true); const nf = ctx.createBiquadFilter(); nf.type = 'bandpass'; nf.frequency.value = 900; nf.Q.value = 0.6; const ng = ctx.createGain(); ng.gain.value = 0.08; n.connect(nf); nf.connect(ng); ng.connect(bus); n.start(t);
  const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  if (pan) { bus.connect(pan); pan.connect(master); } else bus.connect(master);
  const vol = opts.vol ?? 0.5;
  function set(rpm, tt = 0.08, v = vol, p = 0) {
    const tn = now(); const f = rpm / 20;
    oscs.forEach(({ o, m }) => o.frequency.setTargetAtTime(f * m, tn, tt));
    am.frequency.setTargetAtTime(f * 0.5, tn, tt);
    lp.frequency.setTargetAtTime(900 + rpm * 0.32, tn, tt);
    tw.frequency.setTargetAtTime(2200 + rpm * 0.35, tn, tt * 3);
    twg.gain.setTargetAtTime(Math.min(0.05, rpm / 300000), tn, tt * 2);
    bus.gain.setTargetAtTime(muted ? 0.0001 : v, tn, 0.05);
    if (pan) pan.pan.setTargetAtTime(p, tn, 0.05);
  }
  function stop(fade = 0.4) {
    const tn = now(); bus.gain.setTargetAtTime(0.0001, tn, fade / 4);
    setTimeout(() => { oscs.forEach(({ o }) => o.stop()); am.stop(); tw.stop(); n.stop(); }, fade * 1000 + 200);
  }
  return { set, stop };
}
// Rev sweep: ignition, blips and a climb
export function revSequence(points, vol = 0.5) {
  // points: [ms, rpm, smoothing]. Converted to the physical engine model.
  if (!ok()) return null; const pts = []; let prev = points[0][1];
  points.forEach(([ms, rpm, tt]) => { const t = ms / 1000; pts.push([t, prev, rpm > prev ? 1 : 0.1]); pts.push([t + Math.max(0.06, (tt ?? 0.08) * 3), rpm, rpm > prev ? 1 : 0.1]); prev = rpm; });
  const end = pts[pts.length - 1][0] + 0.6; pts.push([end, 3800, 0.15]);
  return playEngine(pts, end + 0.2, vol);
}
// Pass by with Doppler: the card "zoop"
export function zoop(v = 0.45) { passBy(v, 1.3); }
export function screech(dur = 1.2, v = 0.3) {
  if (!ok()) return; const t = now(); const n = noise(); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.Q.value = 9;
  f.frequency.setValueAtTime(1900, t); for (let i = 1; i < 12; i++) f.frequency.linearRampToValueAtTime(1500 + Math.random() * 900, t + i * dur / 12);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.08); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f); f.connect(g); out(g); n.start(t); n.stop(t + dur + 0.05);
}
// Hydraulic lift: whine rising, then a clunk at the top
export function lift(dur = 3) {
  if (!ok()) return; const t = now(); const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(70, t); o.frequency.linearRampToValueAtTime(118, t + dur);
  const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; const g = ctx.createGain();
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.12, t + 0.3); g.gain.setValueAtTime(0.12, t + dur - 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f); f.connect(g); out(g); o.start(t); o.stop(t + dur + 0.1);
  setTimeout(() => hit(0.6), dur * 1000);
}
// Firework: launch hiss, delayed bang (sound travels slower than light), crackle tail
export function firework(distance = 0.5, pan = 0) {
  if (!ok()) return; const delay = 0.15 + distance * 0.6; const t = now() + delay;
  const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(90, t); o.frequency.exponentialRampToValueAtTime(30, t + 0.6);
  const g = ctx.createGain(); env(g, t, 0.003, 0.7 * (1 - distance * 0.5), 0.8); o.connect(g); out(g, 1, pan); o.start(t); o.stop(t + 1);
  const n = noise(); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 1200 - distance * 700;
  const ng = ctx.createGain(); env(ng, t, 0.002, 0.6 * (1 - distance * 0.4), 0.7); n.connect(lp); lp.connect(ng); out(ng, 1, pan); n.start(t); n.stop(t + 0.9);
  for (let i = 0; i < 22; i++) { const tt = t + 0.25 + Math.random() * 1.3; const c = noise(); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 3000; const cg = ctx.createGain(); env(cg, tt, 0.001, 0.08 * Math.random() * (1 - distance * 0.6), 0.03); c.connect(hp); hp.connect(cg); out(cg, 1, pan + (Math.random() - 0.5) * 0.4); c.start(tt); c.stop(tt + 0.05); }
}
// Crowd swell
export function crowd(dur = 4, v = 0.25) {
  if (!ok()) return; const t = now(); const n = noise(true); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 700; f.Q.value = 0.4;
  const f2 = ctx.createBiquadFilter(); f2.type = 'peaking'; f2.frequency.value = 1600; f2.gain.value = 6;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * 0.35); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f); f.connect(f2); f2.connect(g); out(g); n.start(t); n.stop(t + dur + 0.1);
}
// Rain bed (returns stopper) and distant thunder
export function rain(v = 0.18) {
  if (!ctx) return () => {}; const t = now(); const n = noise(true); const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 1200;
  const f2 = ctx.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = 7000; const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(muted ? 0.0001 : v, t + 1.5);
  n.connect(f); f.connect(f2); f2.connect(g); g.connect(master); n.start(t); n.stop(t + 30);
  return () => { const tn = now(); g.gain.cancelScheduledValues(tn); g.gain.setTargetAtTime(0.0001, tn, 0.4); };
}
export function thunder(v = 0.5) {
  if (!ok()) return; const t = now() + 0.3; const n = noise(); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.setValueAtTime(400, t); f.frequency.exponentialRampToValueAtTime(80, t + 3);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.15); g.gain.exponentialRampToValueAtTime(0.0001, t + 3.2);
  n.connect(f); f.connect(g); out(g); n.start(t); n.stop(t + 3.4);
}
// Forge: hammer on anvil and fire roar
export function anvil() { hit(0.8); if (!ok()) return; const t = now(); const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = 1870; const g = ctx.createGain(); env(g, t, 0.001, 0.15, 1.6); o.connect(g); out(g); o.start(t); o.stop(t + 1.7); }
export function fire(dur = 2.5, v = 0.25) {
  if (!ok()) return; const t = now(); const n = noise(); const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 500;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.2); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  n.connect(f); f.connect(g); out(g); n.start(t); n.stop(t + dur + 0.05);
  for (let i = 0; i < 14; i++) { const tt = t + Math.random() * dur * 0.8; const c = noise(); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2500 + Math.random() * 3000; const cg = ctx.createGain(); env(cg, tt, 0.001, 0.12 * Math.random(), 0.02); c.connect(bp); bp.connect(cg); out(cg); c.start(tt); c.stop(tt + 0.04); }
}
// GT3 engine: deeper, slower, a different world
export function gt3(v = 0.4) {
  if (!ok()) return; const e = v6({ vol: v }); e.set(3000, 0.01, v);
  setTimeout(() => e.set(7400, 0.5, v), 200); setTimeout(() => e.set(5200, 0.1, v), 1400); setTimeout(() => e.set(7600, 0.5, v), 1600); setTimeout(() => e.stop(0.6), 2600);
}
export function gearShift() { click(0.6); setTimeout(() => hit(0.15), 10); }

// ---------------------------------------------------------------------------
// REAL-ENGINE MODEL. Instead of oscillators, this renders the actual physics of
// a V6: a train of exhaust pulses (three per crank revolution), each pulse a
// pressure bump plus combustion noise, cylinder to cylinder variation, bank
// imbalance, gear shifts, overrun crackle, turbo whine and MGU-K electric whine.
// The pulses are then shaped by exhaust resonances in the live filter chain.
// points: [[seconds, rpm, load 0..1], ...]
export function renderEngine(points, dur) {
  const sr = ctx.sampleRate, N = Math.floor(dur * sr); const buf = ctx.createBuffer(2, N, sr);
  const L = buf.getChannelData(0), R = buf.getChannelData(1);
  let pi = 0, phase = 0, cyl = 0, e1 = 0, e2 = 0, en = 0, pop = 0, tp = 0, kp = 0, last = 0;
  const d1 = Math.exp(-1 / (0.0017 * sr)), d2 = Math.exp(-1 / (0.00028 * sr)), dn = Math.exp(-1 / (0.0026 * sr)), dp = Math.exp(-1 / (0.006 * sr));
  const cylVar = [1, 0.93, 1.06, 0.97, 1.03, 0.9];
  for (let i = 0; i < N; i++) {
    const t = i / sr; while (pi < points.length - 2 && t > points[pi + 1][0]) pi++;
    const a = points[pi], b = points[pi + 1] || a; const k = b[0] > a[0] ? Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))) : 0;
    const rpm = a[1] + (b[1] - a[1]) * k, load = a[2] + (b[2] - a[2]) * k;
    phase += rpm / 20 / sr;
    if (phase >= 1) {
      phase -= 1; const amp = (0.25 + 0.75 * load) * cylVar[cyl] * (cyl % 2 ? 1.07 : 0.93) * (0.9 + Math.random() * 0.2);
      e1 += amp; e2 += amp; en += amp * (0.3 + 0.5 * load);
      if (load < 0.25 && rpm > 6500 && Math.random() < 0.06) pop += 1.4 + Math.random();
      cyl = (cyl + 1) % 6;
    }
    e1 *= d1; e2 *= d2; en *= dn; pop *= dp;
    const n = Math.random() * 2 - 1;
    let s = (e1 - e2) * 1.6 + en * n * 0.55 + pop * n * 0.9;
    tp += (2300 + rpm * 0.16) / sr; kp += (rpm / 5.2) / sr;
    s += Math.sin(tp * 6.2832) * 0.035 * (0.3 + load) + Math.sin(kp * 6.2832) * 0.02 * load;
    s = s - last * 0.2; last = s; // gentle DC trim
    L[i] = s; R[i] = s;
  }
  let peak = 0; for (let i = 0; i < N; i++) peak = Math.max(peak, Math.abs(L[i]));
  const g = 0.9 / (peak || 1); for (let i = 0; i < N; i++) { L[i] *= g; R[i] = L[i]; }
  return buf;
}
function engineChain(vol) {
  const inG = ctx.createGain(); const sh = ctx.createWaveShaper(); const c = new Float32Array(2048);
  for (let i = 0; i < 2048; i++) { const x = i / 1024 - 1; c[i] = Math.tanh(x * 2.2) / Math.tanh(2.2); } sh.curve = c; inG.connect(sh);
  const sum = ctx.createGain();
  [[150, 0.8, 1.0], [480, 1.2, 0.9], [1350, 1.5, 0.6], [3300, 2, 0.32], [7200, 1.5, 0.1]].forEach(([f, q, g]) => { const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q; const gg = ctx.createGain(); gg.gain.value = g; sh.connect(bp); bp.connect(gg); gg.connect(sum); });
  const dry = ctx.createGain(); dry.gain.value = 0.25; sh.connect(dry); dry.connect(sum);
  const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 38; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 11000;
  const outG = ctx.createGain(); outG.gain.value = vol; const pan = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  sum.connect(hp); hp.connect(lp); lp.connect(outG); if (pan) { outG.connect(pan); pan.connect(master); } else outG.connect(master);
  return { inG, outG, lp, pan };
}
// Play a rendered engine clip. Returns a stopper.
export function playEngine(points, dur, vol = 0.55) {
  if (!ok()) return { stop() {} };
  const src = ctx.createBufferSource(); src.buffer = renderEngine(points, dur); const ch = engineChain(vol); src.connect(ch.inG); src.start(now());
  return { stop(f = 0.2) { const t = now(); ch.outG.gain.setTargetAtTime(0.0001, t, f / 3); setTimeout(() => { try { src.stop(); } catch (e) {} }, f * 1000 + 100); } };
}
// A real pass-by: steady high rpm with gear change, Doppler pitch drop, pan and air absorption.
export function passBy(v = 0.6, dur = 1.6) {
  if (!ok()) return; const t = now();
  const src = ctx.createBufferSource(); src.buffer = renderEngine([[0, 11800, 1], [dur * 0.45, 12600, 1], [dur * 0.5, 10900, 0.2], [dur * 0.55, 11200, 1], [dur, 12000, 1]], dur);
  const ch = engineChain(0.0001); src.connect(ch.inG);
  src.playbackRate.setValueAtTime(1.13, t); src.playbackRate.setValueAtTime(1.13, t + dur * 0.38); src.playbackRate.linearRampToValueAtTime(0.84, t + dur * 0.56);
  ch.outG.gain.setValueAtTime(0.0001, t); ch.outG.gain.exponentialRampToValueAtTime(v, t + dur * 0.42); ch.outG.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  ch.lp.frequency.setValueAtTime(12000, t + dur * 0.45); ch.lp.frequency.exponentialRampToValueAtTime(1800, t + dur);
  if (ch.pan) { ch.pan.pan.setValueAtTime(-0.9, t); ch.pan.pan.linearRampToValueAtTime(0.9, t + dur); }
  src.start(t); src.stop(t + dur + 0.05);
  whoosh(dur * 0.8, true, 0.12);
}
// Wheel gun: the tyre change sound
export function wheelGun() { ratchet(14, 0.018); setTimeout(() => hit(0.25), 260); }

// ---------------------------------------------------------------------------
// RECORDED ENGINE. A real high-rev recording drives every engine moment.
// Loop region 0.4 to 4.0 s is a steady full-throttle section; its pitch is
// moved with the rev counter. Fallback to the physical model if not loaded.
let eBuf = null;
export async function loadEngine(url) {
  try { const r = await fetch(url); const ab = await r.arrayBuffer(); eBuf = await ctx.decodeAudioData(ab); return true; } catch (e) { console.warn('engine sample', e); return false; }
}
const REF = 10600; // rpm the recording sits at
// points: [[t, rpm, load]] ; returns stopper
export function sampleRun(points, dur, vol = 0.7, pan = 0) {
  if (!ok()) return { stop() {} };
  if (!eBuf) return playEngine(points, dur, vol * 0.8);
  const t0 = now(); const src = ctx.createBufferSource(); src.buffer = eBuf; src.loop = true; src.loopStart = 0.45; src.loopEnd = 4.0;
  const g = ctx.createGain(); g.gain.value = 0.0001; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 14000;
  const sh = ctx.createBiquadFilter(); sh.type = 'lowshelf'; sh.frequency.value = 180; sh.gain.value = 5;
  src.connect(sh); sh.connect(lp); lp.connect(g);
  if (ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); p.connect(master); } else g.connect(master);
  points.forEach(([t, rpm, load], i) => {
    const r = Math.max(0.32, Math.min(1.45, rpm / REF)); const gv = Math.max(0.0001, vol * (0.3 + 0.7 * load));
    const lf = 2200 + 11000 * load;
    if (i === 0) { src.playbackRate.setValueAtTime(r, t0); g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(gv, t0 + 0.05); lp.frequency.setValueAtTime(lf, t0); }
    else { src.playbackRate.linearRampToValueAtTime(r, t0 + t); g.gain.linearRampToValueAtTime(gv, t0 + t); lp.frequency.linearRampToValueAtTime(lf, t0 + t); }
  });
  g.gain.setTargetAtTime(0.0001, t0 + dur - 0.15, 0.08);
  src.start(t0, 0.45); src.stop(t0 + dur + 0.3);
  return { stop(f = 0.15) { const t = now(); g.gain.cancelScheduledValues(t); g.gain.setTargetAtTime(0.0001, t, f / 3); try { src.stop(t + f + 0.1); } catch (e) {} } };
}
// The zoop: a real pass-by with Doppler, built from the recording
export function zoopReal(v = 0.8, dur = 1.25, dir = 1) {
  if (!ok()) return; if (!eBuf) return passBy(v, dur);
  const t = now(); const src = ctx.createBufferSource(); src.buffer = eBuf;
  const g = ctx.createGain(); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
  const p = ctx.createStereoPanner ? ctx.createStereoPanner() : null;
  src.connect(lp); lp.connect(g); if (p) { g.connect(p); p.connect(master); } else g.connect(master);
  src.playbackRate.setValueAtTime(1.16, t); src.playbackRate.setValueAtTime(1.16, t + dur * 0.36); src.playbackRate.linearRampToValueAtTime(0.82, t + dur * 0.58);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * 0.42); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  lp.frequency.setValueAtTime(9000, t); lp.frequency.linearRampToValueAtTime(15000, t + dur * 0.42); lp.frequency.exponentialRampToValueAtTime(1500, t + dur);
  if (p) { p.pan.setValueAtTime(-0.95 * dir, t); p.pan.linearRampToValueAtTime(0.95 * dir, t + dur); }
  src.start(t, 1.0); src.stop(t + dur + 0.05);
  whoosh(dur * 0.7, true, 0.14);
}
// Engine dies: revs fall away to nothing
export function stall(v = 0.6) {
  if (!ok()) return; if (!eBuf) return;
  const t = now(); const src = ctx.createBufferSource(); src.buffer = eBuf; const g = ctx.createGain(); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass';
  src.connect(lp); lp.connect(g); g.connect(master);
  src.playbackRate.setValueAtTime(0.95, t); src.playbackRate.exponentialRampToValueAtTime(0.18, t + 2.2);
  g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.3);
  lp.frequency.setValueAtTime(9000, t); lp.frequency.exponentialRampToValueAtTime(300, t + 2.2);
  src.start(t, 1.5); src.stop(t + 2.4);
}

// ---------------------------------------------------------------------------
// SCORE. Drones, heartbeat, risers, sub booms and a driving pulse.
export function heartbeat(beats = 3, bpm = 60, v = 0.55) {
  if (!ok()) return; const t0 = now(); const iv = 60 / bpm;
  for (let i = 0; i < beats; i++) [0, 0.17].forEach((o, k) => {
    const t = t0 + i * iv + o; const s = ctx.createOscillator(); s.type = 'sine'; s.frequency.setValueAtTime(k ? 62 : 70, t); s.frequency.exponentialRampToValueAtTime(34, t + 0.18);
    const g = ctx.createGain(); env(g, t, 0.006, v * (k ? 0.7 : 1), 0.22); s.connect(g); out(g); s.start(t); s.stop(t + 0.3);
  });
}
export function drone(dur = 8, root = 55, v = 0.16) {
  if (!ctx) return () => {}; const t = now(); const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(muted ? 0.0001 : v, t + Math.min(3, dur * 0.3)); g.gain.setValueAtTime(muted ? 0.0001 : v, t + dur - 1.5); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 380; lp.Q.value = 2; const lfo = ctx.createOscillator(); lfo.frequency.value = 0.12; const lg = ctx.createGain(); lg.gain.value = 140; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(t); lfo.stop(t + dur);
  [[root, 'sawtooth', 0.5], [root * 1.004, 'sawtooth', 0.5], [root * 1.5, 'triangle', 0.25], [root / 2, 'sine', 0.9]].forEach(([f, ty, a]) => { const o = ctx.createOscillator(); o.type = ty; o.frequency.value = f; const og = ctx.createGain(); og.gain.value = a; o.connect(og); og.connect(lp); o.start(t); o.stop(t + dur); });
  lp.connect(g); g.connect(master);
  return () => { const tn = now(); g.gain.cancelScheduledValues(tn); g.gain.setTargetAtTime(0.0001, tn, 0.3); };
}
export function riser(dur = 2, v = 0.3) {
  if (!ok()) return; const t = now(); const n = noise(); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 3; bp.frequency.setValueAtTime(200, t); bp.frequency.exponentialRampToValueAtTime(7000, t + dur);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + dur * 0.95); g.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05);
  n.connect(bp); bp.connect(g); out(g); n.start(t); n.stop(t + dur + 0.1);
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(880, t + dur); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2400;
  const og = ctx.createGain(); og.gain.setValueAtTime(0.0001, t); og.gain.exponentialRampToValueAtTime(v * 0.35, t + dur * 0.95); og.gain.exponentialRampToValueAtTime(0.0001, t + dur + 0.05); o.connect(lp); lp.connect(og); out(og); o.start(t); o.stop(t + dur + 0.1);
}
export function boom(v = 1) {
  if (!ok()) return; const t = now(); const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(95, t); o.frequency.exponentialRampToValueAtTime(28, t + 1.4);
  const g = ctx.createGain(); env(g, t, 0.005, 1.0 * v, 1.6); const ws = ctx.createWaveShaper(); const c = new Float32Array(512); for (let i = 0; i < 512; i++) { const x = i / 256 - 1; c[i] = Math.tanh(x * 2.5); } ws.curve = c;
  o.connect(ws); ws.connect(g); out(g); o.start(t); o.stop(t + 1.8); hit(0.7 * v);
}
export function pulse(dur = 4, bpm = 140, v = 0.5) {
  if (!ok()) return; const t0 = now(); const iv = 60 / bpm; const n = Math.floor(dur / iv);
  for (let i = 0; i < n; i++) { const t = t0 + i * iv; const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.setValueAtTime(130, t); o.frequency.exponentialRampToValueAtTime(42, t + 0.12);
    const g = ctx.createGain(); env(g, t, 0.003, v * (i % 4 === 0 ? 1 : 0.7), 0.2); o.connect(g); out(g); o.start(t); o.stop(t + 0.25);
    if (i % 2) { const nn = noise(); const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 7000; const ng = ctx.createGain(); env(ng, t, 0.001, v * 0.18, 0.05); nn.connect(hp); hp.connect(ng); out(ng); nn.start(t); nn.stop(t + 0.08); } }
}
export function staticBurst(dur = 0.4, v = 0.25) {
  if (!ok()) return; const t = now(); const n = noise(); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2400; bp.Q.value = 0.7; const g = ctx.createGain();
  g.gain.setValueAtTime(v, t); g.gain.setValueAtTime(v, t + dur - 0.02); g.gain.linearRampToValueAtTime(0, t + dur); n.connect(bp); bp.connect(g); out(g); n.start(t); n.stop(t + dur);
}

// Live engine for the throttle: the real recording, pitch and filter follow rpm and load in real time.
export function liveEngine(vol = 0.6) {
  if (!ok() || !eBuf) return { set() {}, stop() {} };
  const src = ctx.createBufferSource(); src.buffer = eBuf; src.loop = true; src.loopStart = 0.45; src.loopEnd = 4.0;
  const g = ctx.createGain(); g.gain.value = 0.0001; const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3000;
  const sh = ctx.createBiquadFilter(); sh.type = 'lowshelf'; sh.frequency.value = 180; sh.gain.value = 5;
  src.connect(sh); sh.connect(lp); lp.connect(g); g.connect(master); src.playbackRate.value = 0.4; src.start();
  return {
    set(rpm, load) { const t = ctx.currentTime; src.playbackRate.setTargetAtTime(Math.max(0.3, Math.min(1.5, rpm / REF)), t, 0.03); g.gain.setTargetAtTime(vol * (0.22 + 0.78 * load), t, 0.05); lp.frequency.setTargetAtTime(1800 + 12000 * load, t, 0.05); },
    stop() { const t = ctx.currentTime; g.gain.setTargetAtTime(0.0001, t, 0.12); src.stop(t + 0.6); }
  };
}
// Overrun: short sharp crackles from the exhaust when the throttle is lifted at high rpm.
export function pops(n = 4, v = 0.35) {
  if (!ok()) return;
  for (let i = 0; i < n; i++) {
    const t = now() + i * (0.05 + Math.random() * 0.07); const s = noise(); const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 900; f.Q.value = 1.4;
    const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * (0.6 + Math.random() * 0.4), t + 0.004); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
    s.connect(f); f.connect(g); out(g); s.start(t); s.stop(t + 0.08);
  }
}
// Starter motor: an electric whine that climbs as it spins the engine over, with the cylinders thumping through.
export function starter(dur = 1.5, v = 0.35) {
  if (!ok()) return; const t = now();
  const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.setValueAtTime(380, t); o.frequency.exponentialRampToValueAtTime(1150, t + dur);
  const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900; f.Q.value = 2.5;
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v * 0.5, t + 0.08); g.gain.setValueAtTime(v * 0.5, t + dur - 0.1); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(f); f.connect(g); out(g); o.start(t); o.stop(t + dur + 0.05);
  const n = Math.round(dur * 9); for (let i = 0; i < n; i++) { const tt = t + i * dur / n * (1 - i / n * 0.35); const s = noise(); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 260; const gg = ctx.createGain(); gg.gain.setValueAtTime(0.0001, tt); gg.gain.exponentialRampToValueAtTime(v * 0.9, tt + 0.01); gg.gain.exponentialRampToValueAtTime(0.0001, tt + 0.09); s.connect(lp); lp.connect(gg); out(gg); s.start(tt); s.stop(tt + 0.12); }
}
// Chapter change: everything still playing fades out over half a second; new sounds start on a fresh bus.
export function hushAll(fade = 0.45) {
  if (!ctx || !master) return; const old = master, t = ctx.currentTime;
  old.gain.cancelScheduledValues(t); old.gain.setValueAtTime(old.gain.value, t); old.gain.linearRampToValueAtTime(0, t + fade);
  master = ctx.createGain(); master.gain.value = muted ? 0 : 0.85; master.connect(comp);
  setTimeout(() => { try { old.disconnect(); } catch (e) {} }, (fade + 0.15) * 1000);
}

// Silence everything when the visitor leaves the browser tab; modules reset their own loops on the 'forged:silence' event.
export function silence() { if (!ctx) return; hushAll(0.08); dispatchEvent(new Event('forged:silence')); }
export function sleep() { silence(); if (ctx && ctx.state === 'running' && ctx.suspend) ctx.suspend(); }
export function wake() { if (ctx && ctx.state === 'suspended' && ctx.resume) ctx.resume(); }

// ---------- Opening sound kit ----------
// One lub-dub heartbeat, heard from inside the chest: a deep thump, then a shorter, slightly higher one, through a low-pass "body" filter with a small room.
export function lubdub(v = 0.8, gap = 0.2) {
  if (!ok()) return; const t0 = now(); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 240; lp.Q.value = 0.7;
  const dl = ctx.createDelay(); dl.delayTime.value = 0.045; const fb = ctx.createGain(); fb.gain.value = 0.18; lp.connect(dl); dl.connect(fb); fb.connect(lp); out(lp);
  [[0, 58, 1, 0.2], [gap, 74, 0.62, 0.14]].forEach(([o, f, a, d]) => { const t = t0 + o;
    const s = ctx.createOscillator(); s.type = 'sine'; s.frequency.setValueAtTime(f, t); s.frequency.exponentialRampToValueAtTime(f * 0.55, t + d);
    const g = ctx.createGain(); env(g, t, 0.008, v * a, d); s.connect(g); g.connect(lp); s.start(t); s.stop(t + d + 0.1);
    const n = noise(); const nf = ctx.createBiquadFilter(); nf.type = 'lowpass'; nf.frequency.value = 120; const ng = ctx.createGain(); env(ng, t, 0.004, v * a * 0.5, 0.06); n.connect(nf); nf.connect(ng); ng.connect(lp); n.start(t); n.stop(t + 0.12); });
}
// The endless rise: several octaves of the same tone climbing together, each fading in at the bottom and out at the top, so it seems to rise forever.
export function shepard(dur = 10, v = 0.12) {
  if (!ok()) return () => {}; const t0 = now(); const bus = ctx.createGain(); bus.gain.setValueAtTime(0.0001, t0); bus.gain.exponentialRampToValueAtTime(v, t0 + 1.5); out(bus); const oscs = [];
  const base = 55, oct = 6, cyc = 4;
  for (let k = 0; k < oct; k++) { const o = ctx.createOscillator(); o.type = 'sine'; const g = ctx.createGain(); o.connect(g); g.connect(bus);
    for (let s = 0; s <= dur * 20; s++) { const t = t0 + s / 20, ph = ((k + (s / 20) / cyc) % oct) / oct, f = base * Math.pow(2, ph * oct); o.frequency.setValueAtTime(f, t); g.gain.setValueAtTime(Math.max(0.0001, Math.sin(Math.PI * ph) ** 2) * 0.35, t); }
    o.start(t0); o.stop(t0 + dur + 0.2); oscs.push(o); }
  return () => { try { bus.gain.cancelScheduledValues(now()); bus.gain.setValueAtTime(bus.gain.value, now()); bus.gain.linearRampToValueAtTime(0.0001, now() + 0.03); oscs.forEach(o => o.stop(now() + 0.05)); } catch (e) {} };
}
// A clock tick: a short, bright, dry click.
export function tick(v = 0.35, hi = false) {
  if (!ok()) return; const t = now(); const n = noise(); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = hi ? 5200 : 3600; bp.Q.value = 6;
  const g = ctx.createGain(); env(g, t, 0.001, v, 0.035); n.connect(bp); bp.connect(g); out(g); n.start(t); n.stop(t + 0.06);
  const o = ctx.createOscillator(); o.type = 'square'; o.frequency.value = hi ? 2200 : 1600; const og = ctx.createGain(); env(og, t, 0.001, v * 0.15, 0.02); o.connect(og); out(og); o.start(t); o.stop(t + 0.04);
}
// A deep impact with a sub drop, for hard cuts and the blast.
export function impact(v = 0.9) {
  if (!ok()) return; const t = now(); const s = ctx.createOscillator(); s.type = 'sine'; s.frequency.setValueAtTime(90, t); s.frequency.exponentialRampToValueAtTime(28, t + 1.2);
  const g = ctx.createGain(); env(g, t, 0.004, v, 1.4); s.connect(g); out(g); s.start(t); s.stop(t + 1.6);
  const n = noise(); const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(3000, t); lp.frequency.exponentialRampToValueAtTime(150, t + 0.8); const ng = ctx.createGain(); env(ng, t, 0.002, v * 0.6, 0.9); n.connect(lp); lp.connect(ng); out(ng); n.start(t); n.stop(t + 1);
}
// A soft reverse swell that leads into text appearing.
export function swell(d = 0.9, v = 0.18) {
  if (!ok()) return; const t = now(); const n = noise(); const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2; bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(2600, t + d);
  const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + d * 0.95); g.gain.exponentialRampToValueAtTime(0.0001, t + d + 0.05); n.connect(bp); bp.connect(g); out(g); n.start(t); n.stop(t + d + 0.1);
}

// A short recording decoded into the same sound system as the engine, so it plays whenever the rest of the sound plays.
export async function loadClip(url) { if (!ctx) initAudio(); const b = await (await fetch(url)).arrayBuffer(); return await new Promise((res, rej) => ctx.decodeAudioData(b, res, rej)); }
export function playClip(buf, v = 1) { if (!ok() || !buf) return false; const s = ctx.createBufferSource(); s.buffer = buf; const g = ctx.createGain(); g.gain.value = v; s.connect(g); out(g); s.start(); return true; }
export function audioRunning() { return !!ctx && ctx.state === 'running'; }
// The restless pulse: one short, bowed note repeating fast, the pattern speeding up and layers joining as tension builds.
// Original; built only from the technique (repetition, acceleration, layering, then silence).
export function ostinato(dur = 10, bpm0 = 260, bpm1 = 520, v = 0.14, layers = 3) {
  if (!ok()) return () => {}; const t0 = now(), bus = ctx.createGain(); bus.gain.setValueAtTime(0.0001, t0); bus.gain.exponentialRampToValueAtTime(v, t0 + 0.6); out(bus);
  const notes = [146.83, 146.83, 174.61, 146.83, 220, 146.83, 196, 174.61]; // D3 D3 F3 D3 A3 D3 G3 F3
  const nodes = []; let t = t0, i = 0;
  while (t < t0 + dur) { const p = (t - t0) / dur, bpm = bpm0 + (bpm1 - bpm0) * p * p, step = 60 / bpm, f = notes[i % notes.length];
    const L = 1 + Math.floor(p * layers);
    for (let k = 0; k < L; k++) { // a short bowed string note (spiccato): two slightly detuned saws, a bow-noise edge, body resonances, a fast attack
      const fr = f * [1, 2, 0.5][k], g = ctx.createGain(), a = (k ? 0.5 : 1) * (0.55 + 0.45 * p), lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 2600 + p * 1800; lp.Q.value = 0.7;
      const b1 = ctx.createBiquadFilter(); b1.type = 'peaking'; b1.frequency.value = 480; b1.gain.value = 5; b1.Q.value = 1.2; const b2 = ctx.createBiquadFilter(); b2.type = 'peaking'; b2.frequency.value = 2900; b2.gain.value = 4; b2.Q.value = 1.6;
      [0, 7].forEach(dt => { const o = ctx.createOscillator(); o.type = 'sawtooth'; o.frequency.value = fr; o.detune.value = dt - 3.5; o.connect(lp); o.start(t); o.stop(t + step); nodes.push(o); });
      lp.connect(b1); b1.connect(b2); b2.connect(g); g.connect(bus);
      const len = Math.max(0.02, step * 0.85); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(a * 0.5, t + 0.018); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    }
    t += step; i++; }
  const dr = ctx.createOscillator(); dr.type = 'sawtooth'; dr.frequency.setValueAtTime(36.7, t0); dr.frequency.exponentialRampToValueAtTime(73.4, t0 + dur); const dl = ctx.createBiquadFilter(); dl.type = 'lowpass'; dl.frequency.setValueAtTime(120, t0); dl.frequency.exponentialRampToValueAtTime(900, t0 + dur);
  const dg = ctx.createGain(); dg.gain.setValueAtTime(0.0001, t0); dg.gain.exponentialRampToValueAtTime(0.5, t0 + dur); dr.connect(dl); dl.connect(dg); dg.connect(bus); dr.start(t0); dr.stop(t0 + dur + 0.1); nodes.push(dr);
  return () => { try { const n = now(); bus.gain.cancelScheduledValues(n); bus.gain.setValueAtTime(bus.gain.value, n); bus.gain.linearRampToValueAtTime(0.0001, n + 0.02); nodes.forEach(o => { try { o.stop(n + 0.03); } catch (e) {} }); } catch (e) {} };
}

// A deep sub-bass drop felt in the chest under the title
export function sub(dur = 1.6, v = 0.9) {
  if (!ok()) return; const t = now(), o = ctx.createOscillator(), g = ctx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(62, t); o.frequency.exponentialRampToValueAtTime(30, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + dur); o.connect(g); out(g); o.start(t); o.stop(t + dur + 0.05);
}
