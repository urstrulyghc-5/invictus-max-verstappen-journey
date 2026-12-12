// FORGED | Chapter 16: Special Wins Atlas. A 3D globe drawn from Natural Earth (public domain) with all 76 wins by venue.
import * as THREE from 'three';
import * as A from './audio.js';
import { WINS, ATLAS } from '../data/data.js';
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const V = {
  barcelona: ['Barcelona', 'Spain', 41.57, 2.26, ['Spain']], sepang: ['Sepang', 'Malaysia', 2.76, 101.74, ['Malaysia', 'Bahrain GP (held in Malaysia)']], mexico: ['Mexico City', 'Mexico', 19.40, -99.09, ['Mexico', 'Mexico City']],
  spielberg: ['Spielberg', 'Austria', 47.22, 14.76, ['Austria', 'Styria']], hockenheim: ['Hockenheim', 'Germany', 49.33, 8.57, ['Germany']], interlagos: ['Interlagos', 'Brazil', -23.70, -46.70, ['Brazil', 'Sao Paulo']],
  silverstone: ['Silverstone', 'Britain', 52.07, -1.02, ['70th Anniversary (Silverstone)', 'Britain']], yas: ['Yas Marina', 'Abu Dhabi', 24.47, 54.60, ['Abu Dhabi']], imola: ['Imola', 'Italy', 44.34, 11.71, ['Emilia Romagna']],
  monaco: ['Monte Carlo', 'Monaco', 43.73, 7.42, ['Monaco']], ricard: ['Paul Ricard', 'France', 43.25, 5.79, ['France']], spa: ['Spa', 'Belgium', 50.44, 5.97, ['Belgium']], zandvoort: ['Zandvoort', 'Netherlands', 52.39, 4.54, ['Netherlands']],
  austin: ['Austin', 'United States', 30.13, -97.64, ['United States']], jeddah: ['Jeddah', 'Saudi Arabia', 21.63, 39.10, ['Saudi Arabia']], miami: ['Miami', 'United States', 25.96, -80.24, ['Miami']], baku: ['Baku', 'Azerbaijan', 40.37, 49.85, ['Azerbaijan']],
  montreal: ['Montreal', 'Canada', 45.50, -73.52, ['Canada']], hungaroring: ['Hungaroring', 'Hungary', 47.58, 19.25, ['Hungary']], monza: ['Monza', 'Italy', 45.62, 9.28, ['Italy']], suzuka: ['Suzuka', 'Japan', 34.84, 136.54, ['Japan']],
  sakhir: ['Sakhir', 'Bahrain', 26.03, 50.51, ['Bahrain']], melbourne: ['Melbourne', 'Australia', -37.85, 144.97, ['Australia']], lusail: ['Lusail', 'Qatar', 25.49, 51.45, ['Qatar']], vegas: ['Las Vegas', 'United States', 36.11, -115.17, ['Las Vegas']],
  shanghai: ['Shanghai', 'China', 31.34, 121.22, ['China']], singapore: ['Marina Bay', 'Singapore', 1.29, 103.86, ['Singapore']]
};
const AT = { barcelona: 'spain', sepang: 'malaysia', mexico: 'mexico', singapore: 'singapore', lusail: 'qatar', interlagos: 'brazil', yas: 'abudhabi', suzuka: 'japan', vegas: 'vegas' };
function venues() {
  const out = Object.entries(V).map(([k, v]) => ({ k, name: v[0], country: v[1], lat: v[2], lon: v[3], years: [] }));
  Object.entries(WINS).forEach(([y, list]) => list.forEach(n => { const v = out.find(o => V[o.k][4].includes(n)); if (v) v.years.push(+y); }));
  return out.filter(v => v.years.length).sort((a, b) => b.years.length - a.years.length);
}
let R = null, VS = null, sel = null;
function route() { const out = []; Object.entries(WINS).forEach(([y, l]) => l.forEach(n => { const k = Object.keys(V).find(k => V[k][4].includes(n)); if (k) out.push({ k, y: +y, n }); })); return out; }
const RT = route();
function carSprite() { const c = document.createElement('canvas'); c.width = 128; c.height = 256; const g = c.getContext('2d');
  g.translate(64, 128); g.fillStyle = '#1e2a5a'; g.beginPath(); g.moveTo(0, -112); g.lineTo(14, -60); g.lineTo(22, 40); g.lineTo(18, 100); g.lineTo(-18, 100); g.lineTo(-22, 40); g.lineTo(-14, -60); g.closePath(); g.fill();
  g.fillStyle = '#e0001b'; g.fillRect(-44, -118, 88, 14); g.fillRect(-40, 98, 80, 18); g.fillStyle = '#ffc906'; g.beginPath(); g.ellipse(0, -84, 8, 22, 0, 0, Math.PI * 2); g.fill();
  g.fillStyle = '#111'; [[-34, -70], [34, -70], [-36, 70], [36, 70]].forEach(([x, y]) => { g.fillRect(x - 10, y - 22, 20, 44); });
  g.fillStyle = '#0b0b0b'; g.beginPath(); g.ellipse(0, -10, 9, 16, 0, 0, Math.PI * 2); g.fill(); g.strokeStyle = '#d9dde3'; g.lineWidth = 3; g.beginPath(); g.arc(0, -14, 12, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
  return c; }
export function atlasHTML() {
  return `<section class="sec act atlas" id="atlas"><div class="wrap">
    <div class="kick" data-r="rise">CHAPTER 16 | SPECIAL WINS ATLAS</div>
    <h2 class="h2" data-r="mask">76 wins.<br>One world.</h2>
    <p class="lead" data-r="rise">Every Grand Prix he has won, on a globe drawn from real map data. The taller the light, the more wins. Drag to turn it, scroll or pinch to zoom, pick a place to fly there. Or play the route: a car drives from his first win to his latest, in order.</p>
    <div class="at">
      <div class="at-globe"><canvas id="atCv"></canvas><div class="at-tip" id="atTip"></div><div class="at-home">Home: the Netherlands, in orange</div>
        <div class="at-ctl"><button class="nb" id="atPrev" aria-label="Previous win">&#8249; WIN</button><button class="nb at-play" id="atPlay">PLAY THE ROUTE</button><button class="nb" id="atNext" aria-label="Next win">WIN &#8250;</button><span id="atStep">76 wins, in order</span></div></div>
      <div class="at-side"><div class="at-card" id="atCard"></div><div class="at-list" id="atList"></div></div>
    </div>
    <p class="tw-src">Map: Natural Earth (public domain). Wins: official results, 2016 to 2026.</p>
  </div></section>`;
}
function ll(lat, lon, r) { const p = (90 - lat) * Math.PI / 180, t = (lon + 180) * Math.PI / 180; return new THREE.Vector3(-r * Math.sin(p) * Math.cos(t), r * Math.cos(p), r * Math.sin(p) * Math.sin(t)); }
function build() {
  const cv = $('#atCv'); const rnd = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); rnd.setPixelRatio(Math.min(2, devicePixelRatio));
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(32, 1, 0.1, 100); cam.position.set(0, 0, 6.2);
  const tex = new THREE.TextureLoader().load('assets/img/globe.webp'); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const globe = new THREE.Group(); scene.add(globe);
  globe.add(new THREE.Mesh(new THREE.SphereGeometry(1.6, 96, 96), new THREE.MeshBasicMaterial({ map: tex })));
  const atm = new THREE.Mesh(new THREE.SphereGeometry(1.68, 64, 64), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false,
    vertexShader: 'varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }',
    fragmentShader: 'varying vec3 n; void main(){ float i = pow(0.75 - dot(n, vec3(0,0,1.0)), 3.0); gl_FragColor = vec4(0.35,0.65,1.0,1.0) * i; }' })); scene.add(atm);
  const pins = [];
  VS.forEach(v => { const h = 0.08 + v.years.length * 0.045; const p0 = ll(v.lat, v.lon, 1.6);
    const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, h, 8), new THREE.MeshBasicMaterial({ color: v.k === 'zandvoort' ? 0xff8a1e : 0xffd479, transparent: true, opacity: 0.95 }));
    const nrm = p0.clone().normalize(); const g = new THREE.Group(); g.position.copy(p0); g.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), nrm); m.position.y = h / 2; g.add(m); g.scale.y = 0.001; globe.add(g); m.userData.g = g;
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 12), new THREE.MeshBasicMaterial({ color: 0xffffff })); dot.position.copy(p0.clone().add(p0.clone().normalize().multiplyScalar(h))); dot.scale.setScalar(0.001); globe.add(dot);
    pins.push({ v, m, dot, p0 }); });
  const st = { rx: 0.35, ry: -0.2, ar: 0.0012, drag: false, lx: 0, ly: 0 };
  cv.addEventListener('pointerdown', e => { st.drag = true; st.lx = e.clientX; st.ly = e.clientY; cv.setPointerCapture(e.pointerId); });
  cv.addEventListener('pointerup', () => { st.drag = false; });
  cv.addEventListener('pointermove', e => { if (st.drag) { st.ry += (e.clientX - st.lx) * 0.006; st.rx = Math.max(-1.2, Math.min(1.2, st.rx + (e.clientY - st.ly) * 0.006)); st.lx = e.clientX; st.ly = e.clientY; } else hover(e); });
  const ray = new THREE.Raycaster(), mp = new THREE.Vector2();
  function hover(e) { const r = cv.getBoundingClientRect(); mp.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mp, cam);
    const hit = ray.intersectObjects(pins.map(p => p.dot), false)[0]; const tip = $('#atTip');
    if (hit) { const p = pins.find(q => q.dot === hit.object); tip.textContent = `${p.v.name}: ${p.v.years.length} win${p.v.years.length > 1 ? 's' : ''}`; tip.style.left = (e.clientX - r.left + 14) + 'px'; tip.style.top = (e.clientY - r.top) + 'px'; tip.style.opacity = 1; cv.style.cursor = 'pointer'; }
    else { tip.style.opacity = 0; cv.style.cursor = 'grab'; } }
  cv.addEventListener('click', e => { const r = cv.getBoundingClientRect(); mp.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); ray.setFromCamera(mp, cam); const hit = ray.intersectObjects(pins.map(p => p.dot), false)[0]; if (hit) pick(pins.find(q => q.dot === hit.object).v.k); });
  cv.addEventListener('wheel', e => { e.preventDefault(); cam.position.z = Math.max(3.6, Math.min(8, cam.position.z + e.deltaY * 0.003)); }, { passive: false });
  let pd = 0; cv.addEventListener('touchmove', e => { if (e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pd) cam.position.z = Math.max(3.6, Math.min(8, cam.position.z - (d - pd) * 0.01)); pd = d; } }, { passive: true }); cv.addEventListener('touchend', () => { pd = 0; });
    // A small 3D Formula 1 car, built from simple shapes. Forward is +Y, roof is +Z, so it can sit on the globe surface.
  const car = new THREE.Group(); const M = c => new THREE.MeshStandardMaterial({ color: c, roughness: 0.45, metalness: 0.35 });
  const navy = M(0x1e2a5a), red = M(0xe0001b), yel = M(0xffc906), blk = M(0x111111), sil = M(0xd9dde3);
  const add = (geo, mat, x, y, z, rx = 0, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); car.add(m); return m; };
  add(new THREE.BoxGeometry(0.05, 0.2, 0.03), navy, 0, 0, 0.022);
  add(new THREE.ConeGeometry(0.022, 0.09, 12), navy, 0, 0.14, 0.018).scale.set(1, 1, 0.6);
  add(new THREE.BoxGeometry(0.085, 0.07, 0.02), navy, 0, -0.03, 0.02);
  add(new THREE.BoxGeometry(0.14, 0.02, 0.006), red, 0, 0.19, 0.01);
  add(new THREE.BoxGeometry(0.1, 0.025, 0.006), red, 0, -0.12, 0.07); add(new THREE.BoxGeometry(0.004, 0.025, 0.05), navy, -0.048, -0.12, 0.048); add(new THREE.BoxGeometry(0.004, 0.025, 0.05), navy, 0.048, -0.12, 0.048);
  add(new THREE.SphereGeometry(0.014, 12, 12), yel, 0, 0.03, 0.04); add(new THREE.TorusGeometry(0.02, 0.003, 6, 16, Math.PI), sil, 0, 0.025, 0.045, Math.PI / 2, 0, 0);
  const wheels = [[-0.055, 0.1], [0.055, 0.1], [-0.058, -0.08], [0.058, -0.08]].map(([x, y]) => add(new THREE.CylinderGeometry(0.022, 0.022, 0.026, 16), blk, x, y, 0.022, 0, 0, Math.PI / 2));
  car.add(new THREE.PointLight(0xffffff, 0.6, 0.6)); car.visible = false; car.scale.setScalar(0.9); globe.add(car);
  scene.add(new THREE.AmbientLight(0xffffff, 1.4)); const sun = new THREE.DirectionalLight(0xffffff, 1.6); sun.position.set(2, 3, 5); scene.add(sun);
  const trailMat = new THREE.LineBasicMaterial({ color: 0xffd479, transparent: true, opacity: 0.85 }); let trail = null;
  function arc(a, b) { const A0 = ll(a.lat, a.lon, 1.6).normalize(), B0 = ll(b.lat, b.lon, 1.6).normalize(); const ang = A0.angleTo(B0); const pts = [];
    for (let i = 0; i <= 64; i++) { const t = i / 64; const v = ang < 1e-4 ? A0.clone() : A0.clone().multiplyScalar(Math.sin((1 - t) * ang) / Math.sin(ang)).add(B0.clone().multiplyScalar(Math.sin(t * ang) / Math.sin(ang))); pts.push(v.normalize().multiplyScalar(1.6 + 0.02 + Math.sin(t * Math.PI) * Math.min(0.5, ang * 0.25))); } return pts; }
  function drive(a, b, done) { const pts = arc(a, b).map(v => v.multiplyScalar(1)); if (trail) { globe.remove(trail); trail.geometry.dispose(); } const geo = new THREE.BufferGeometry().setFromPoints(pts); geo.setDrawRange(0, 0); trail = new THREE.Line(geo, trailMat); globe.add(trail); car.visible = true;
    const o = { t: 0 }; return gsap.to(o, { t: 1, duration: 0.9 + Math.min(1.6, a.lat === b.lat && a.lon === b.lon ? 0 : pts[0].distanceTo(pts[64]) * 0.6), ease: 'power1.inOut', onUpdate: () => { const f = o.t * 64, i = Math.min(63, Math.floor(f)); const p = pts[i].clone().lerp(pts[i + 1], f - i); car.position.copy(p); const n = pts[i + 1].clone().sub(pts[i]); const up = p.clone().normalize();
      car.up.copy(n.lengthSq() > 1e-9 ? n.normalize() : car.up); car.lookAt(p.clone().add(up)); geo.setDrawRange(0, i + 2); wheels.forEach(w => { w.rotation.x += 0.35; }); }, onComplete: done }); }
  function size() { const w = cv.clientWidth, h = cv.clientHeight; rnd.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
  addEventListener('resize', size); size();
  let raf = 0; const loop = () => { if (cv.offsetParent) { if (!st.drag && !st.fly) st.ry += st.ar; globe.rotation.set(st.rx, st.ry, 0); pins.forEach((p, i) => { p.dot.material.color.setHSL(0.13, 1, 0.7 + 0.3 * Math.sin(performance.now() / 400 + i)); }); rnd.render(scene, cam); } raf = requestAnimationFrame(loop); };
  loop();
  return { pins, st, drive, car, grow() { pins.forEach((p, i) => { gsap.to(p.m.userData.g.scale, { y: 1, duration: 1, delay: 0.4 + i * 0.07, ease: 'power3.out' }); gsap.to(p.dot.scale, { x: 1, y: 1, z: 1, duration: 0.5, delay: 0.8 + i * 0.07, ease: 'back.out(2)' }); }); },
    fly(v) { // turn the globe so the venue faces the camera
      const ry = Math.PI / 2 - (v.lon + 180) * Math.PI / 180, rx = v.lat * Math.PI / 180; let t = ry; while (t - st.ry > Math.PI) t -= Math.PI * 2; while (st.ry - t > Math.PI) t += Math.PI * 2;
      st.fly = true; gsap.to(st, { ry: t, rx, duration: 1.6, ease: 'power3.inOut', onComplete: () => { st.fly = false; st.ar = 0.0004; } }); } };
}
function pick(k, quiet) {
  const v = VS.find(x => x.k === k); if (!v) return; sel = k; if (!quiet) A.click(0.35); R.fly(v);
  $$('#atList button').forEach(b => b.classList.toggle('on', b.dataset.k === k));
  const a = ATLAS.find(x => x.k === AT[k]);
  $('#atCard').innerHTML = `<small>${esc(v.country)}</small><b>${esc(v.name)}</b><div class="at-n"><em>${v.years.length}</em><span>win${v.years.length > 1 ? 's' : ''}</span></div><div class="at-y">${v.years.map(y => `<i>${y}</i>`).join('')}</div>${a ? `<h4>${esc(a.head)}</h4><p>${esc(a.s)}</p>` : ''}`;
  gsap.fromTo('#atCard > *', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.06 });
  gsap.fromTo('#atCard .at-y i', { scale: 0 }, { scale: 1, duration: 0.3, stagger: 0.05, delay: 0.3, ease: 'back.out(2)' });
}
let ri = -1, playing = false, tw = null;
function goWin(i, auto) {
  i = Math.max(0, Math.min(RT.length - 1, i)); const w = RT[i], prev = RT[ri] || w; const a = VS.find(v => v.k === prev.k), b = VS.find(v => v.k === w.k); ri = i;
  $('#atStep').textContent = `Win ${i + 1} of ${RT.length}: ${w.n} ${w.y}`;
  pick(w.k, true); if (tw) tw.kill(); tw = R.drive(a, b, () => { A.hit?.(0.2); const p = R.pins.find(p => p.v.k === w.k); if (p) gsap.fromTo(p.dot.scale, { x: 2.6, y: 2.6, z: 2.6 }, { x: 1, y: 1, z: 1, duration: 0.6 }); if (auto && playing) { if (ri < RT.length - 1) setTimeout(() => playing && goWin(ri + 1, true), 350); else stop(); } });
}
addEventListener('forged:silence', () => { if (playing) stop(); });
function stop() { playing = false; $('#atPlay').textContent = 'PLAY THE ROUTE'; }
export function enterAtlas() {
  if (!VS) VS = venues();
  if (!R) { $('#atList').innerHTML = VS.map(v => `<button data-k="${v.k}"><b>${esc(v.name)}</b><span>${v.years.length}</span></button>`).join(''); $$('#atList button').forEach(b => b.addEventListener('click', () => { stop(); pick(b.dataset.k); })); R = build();
    $('#atPlay').onclick = () => { if (playing) return stop(); playing = true; $('#atPlay').textContent = 'PAUSE'; goWin(ri < 0 || ri >= RT.length - 1 ? 0 : ri + 1, true); };
    $('#atNext').onclick = () => { stop(); goWin(ri + 1); }; $('#atPrev').onclick = () => { stop(); goWin(ri - 1); }; }
  R.grow(); gsap.fromTo('#atList button', { opacity: 0, x: 20 }, { opacity: 1, x: 0, stagger: 0.04, duration: 0.4, delay: 0.3 });
  setTimeout(() => pick(sel || 'mexico'), 1400);
}
