// INVICTUS | The frame around the opening film. Before it: darkness, the maker's credit, the Earth, the two flags.
// After it: the countdown showcase of everything inside, lights out, the blast, and the title.
// Every text arrives in its own way; every sound is placed on its cut. No grain, no eye, only dark and light.
import * as A from './audio.js';
import { flag } from './flags.js';
import * as THREE from 'three';
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const LI = '<svg viewBox="0 0 72 72" aria-hidden="true"><rect width="72" height="72" rx="8" fill="#0A66C2"/><path fill="#fff" d="M62 62H51.3V43.8c0-5-1.9-7.8-5.9-7.8-4.3 0-6.6 2.9-6.6 7.8V62H28.6V27.3h10.3V32s3.1-5.7 10.4-5.7S62 30.8 62 40.6V62ZM16.4 22.8c-3.5 0-6.4-2.9-6.4-6.4S12.9 10 16.4 10s6.4 2.9 6.4 6.4-2.9 6.4-6.4 6.4ZM11.1 62h10.7V27.3H11.1V62Z"/></svg>';
// the countdown showcase: each number reveals one experience, each in its own way
const MONT = [
  ['sc_tyres', '06', 'THE GARAGE', 'iris'], ['h3', '08', 'HELMETS AND SUITS', 'iris'], ['show_globe', '16', 'SPECIAL WINS ATLAS', 'iris'], ['show_wheel', '06', 'THIRTEEN CARS', 'iris'],
  ['sc_rain', '05', 'RAIN MAN', 'cut'], ['show_rain', '05', 'BRAZIL 2024, IN THE WET', 'cut'],
  ['ed1', '02', 'THE FORGE', 'cut'], ['car_2021', '09', '2021', 'cut'], ['sc_pu', '22', 'REGULATIONS', 'cut'], ['team_hq', '07', 'TEAM IDENTITY', 'cut'], ['en_amg24', '20', 'BEYOND F1', 'cut'], ['ent_champion', '25', 'FOUR TITLES', 'cut']
];
const SHOW = [
  [7, 'show_tele', 'LIVE TELEMETRY', 'Ride a real lap', 'slide'],
  [6, 'show_rain', 'THE RAIN LAP', 'Brazil 2024, in the wet', 'drop'],
  [5, 'show_globe', '76 WINS, ONE WORLD', 'Drive the globe', 'zoom'],
  [4, 'show_radar', 'DRIVER INTELLIGENCE 360°', 'Max against the legends', 'spin'],
  [3, 'show_wheel', 'THIRTEEN CARS', 'Pick a cabin', 'iris'],
  [2, 'show_sw', 'THE STEERING WHEEL', 'Press ON. Hear it live.', 'power'],
  [1, null, 'LIGHTS', '', 'lights']
];
const ROOT = [['car_2021', 'ABU DHABI 2021'], ['sc_rain', 'BRAZIL 2024'], ['ed3', '2022'], ['car_2023', '2023'], ['en_amg24', 'NURBURGRING'], ['kart_friends', 'WHERE IT STARTED'], ['ent_victory', 'FOUR TITLES'], ['car_2026', '2026']];
let built = false, voiceBuf = null, TRK = null, G3 = null;
const RUN = [[55, 14], [56, 13], [57, 12], [58, 11], [59, 10], [60, 9], [61, 8], [62, 7], [65, 6], [66, 5], [67, 4], [69, 3]]; // his real positions, Brazil 2016
function track() { if (TRK) return; fetch('data/interlagos.json').then(r => r.json()).then(d => { TRK = d.pts; const D = 'M' + TRK.map(p => p.join(' ')).join('L') + 'Z'; $$('#prTrk path').forEach(p => p.setAttribute('d', D)); const L = $('#prTrk .line').getTotalLength(); $('#prTrk .line').style.strokeDasharray = L; $('#prTrk .line').style.strokeDashoffset = L; $('#prTrk').dataset.len = L; const c = $('#prTrk .car'); c.setAttribute('cx', TRK[0][0]); c.setAttribute('cy', TRK[0][1]); }).catch(() => {}); }
// a real-looking planet: lit side, dark side, thin atmosphere, turning towards Europe
function globe3d() {
  if (G3) return G3; const cv = $('#prGlobe'); const r = new THREE.WebGLRenderer({ canvas: cv, antialias: true, alpha: true }); r.setPixelRatio(Math.min(2, devicePixelRatio));
  const sc = new THREE.Scene(), cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50); cam.position.set(0, 0, 6.4);
  const ld = new THREE.TextureLoader(), day = ld.load('assets/img/earth_day.webp'), night = ld.load('assets/img/earth_night.webp'); day.colorSpace = night.colorSpace = THREE.SRGBColorSpace; day.anisotropy = night.anisotropy = 8;
  const sunDir = new THREE.Vector3(0.25, 0.4, 0.9).normalize();
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1.6, 128, 128), new THREE.ShaderMaterial({ uniforms: { day: { value: day }, night: { value: night }, sun: { value: sunDir } },
    vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv = uv; vN = normalize(mat3(modelMatrix) * normal); vec4 w = modelMatrix * vec4(position,1.0); vV = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }',
    fragmentShader: 'uniform sampler2D day; uniform sampler2D night; uniform vec3 sun; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ float l = dot(vN, sun); float m = smoothstep(-0.18, 0.25, l); vec3 d = texture2D(day, vUv).rgb * (0.22 + 1.5 * max(l, 0.0)); vec3 n = texture2D(night, vUv).rgb * vec3(1.0, 0.82, 0.55) * 1.6; vec3 c = mix(n, pow(d, vec3(0.82)), m); vec3 h = normalize(sun + vV); float sp = pow(max(dot(vN, h), 0.0), 70.0) * 0.16 * m; float rim = pow(1.0 - max(dot(vN, vV), 0.0), 3.0); c += sp + vec3(0.3,0.55,1.0) * rim * 0.55 * (0.25 + m); gl_FragColor = vec4(c, 1.0); }' }));
  sc.add(earth);
  sc.add(new THREE.Mesh(new THREE.SphereGeometry(1.72, 64, 64), new THREE.ShaderMaterial({ transparent: true, side: THREE.BackSide, depthWrite: false, blending: THREE.AdditiveBlending, vertexShader: 'varying vec3 n; void main(){ n = normalize(normalMatrix * normal); gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }', fragmentShader: 'varying vec3 n; void main(){ float i = pow(0.75 - dot(n, vec3(0,0,1.0)), 4.0); gl_FragColor = vec4(0.32,0.6,1.0,1.0) * i * 1.6; }' })));
  const sun = new THREE.DirectionalLight(0xffffff, 3.2); sun.position.set(-4, 1.5, 3); sc.add(sun); sc.add(new THREE.AmbientLight(0x223355, 0.35));
  const st = { ry: 2.9, rx: 0.2, z: 7.6 }; let raf = 0;
  const ear = $('#prEarth'), pro = $('#pro'); const loop = () => { if (pro.classList.contains('on') && +getComputedStyle(ear).opacity > 0) { const w = cv.clientWidth, h = cv.clientHeight; if (cv.width !== Math.round(w * r.getPixelRatio())) { r.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); } earth.rotation.set(st.rx, st.ry, 0); cam.position.z = st.z; r.render(sc, cam); } raf = requestAnimationFrame(loop); };
  loop(); return (G3 = { st, stop: () => cancelAnimationFrame(raf) });
} const voice = new Audio('assets/audio/simply-lovely.mp3'); voice.preload = 'auto';
export function preloadVoice() { if (voiceBuf) return; A.loadClip('assets/audio/simply-lovely.mp3').then(b => { voiceBuf = b; }).catch(() => {}); }
addEventListener('forged:silence', () => { try { voice.pause(); } catch (e) {} });
function build() {
  if (built) return; built = true;
  document.body.insertAdjacentHTML('beforeend', `<div id="pro">
    <div class="pr-cold cam" id="prCold"><svg class="pr-trk" id="prTrk" viewBox="-40 -40 716 1080"><path class="glow"/><path class="line"/><circle r="16" class="car"/></svg>
      <div class="pr-rain"></div>
      <div class="pr-board"><small id="prL1">INTERLAGOS 2016 &middot; RAINING</small><div class="pr-bd"><span>LAP <b id="prLap">55</b>/71</span><b class="pr-pos" id="prPos">P14</b></div><div class="pr-left" id="prLeft">16 LAPS LEFT</div></div></div>
    <div class="pr-name cam" id="prName"><div class="pr-from">FROM</div><h2 id="prNameH">${'G HARI CHARAN'.split('').map(c => c === ' ' ? '<span class="sp"> </span>' : `<span>${c}</span>`).join('')}</h2><i class="pr-nline"></i></div><i class="pr-light" id="prLight"></i>
    <div class="pr-sign cam" id="prSign"><p class="pr-by">Researched, engineered and designed by</p><div class="pr-sh"><h2 id="prSignH">${'G HARI CHARAN'.split('').map(c => c === ' ' ? '<span class="sp"> </span>' : `<span>${c}</span>`).join('')}</h2><i class="pr-beam"></i></div><svg viewBox="0 0 600 40" class="pr-sig-line"><path d="M10 28 C 120 6, 220 38, 320 20 S 520 8, 590 24" fill="none" stroke="#ffd479" stroke-width="3" stroke-linecap="round"/></svg>
      <a href="https://www.linkedin.com/in/gharicharan/" target="_blank" rel="noopener" aria-label="LinkedIn">${LI}<span>LinkedIn</span></a></div>
    <div class="pr-c2 cam" id="prC2">${'CREATOR OF THE MICHAEL SCHUMACHER AND AYRTON SENNA PERFORMANCE INTELLIGENCE SYSTEMS'.split(' ').map(w => `<span>${w}</span>`).join(' ')}</div>
    <div class="pr-earth" id="prEarth"><canvas id="prGlobe"></canvas></div>
    <div class="pr-flag" id="prBe"><canvas data-f="be"></canvas><b>Born in Belgium.</b></div>
    <div class="pr-flag" id="prNl"><canvas data-f="nl"></canvas><b>Racing for the Netherlands.</b></div>
    <div class="pr-root" id="prRoot"><img alt=""><small></small></div>
    <div class="pr-show" id="prShow"><div class="pr-img"><img alt=""></div><div class="pr-cap"><small></small><b></b></div></div>

    <div class="pr-ltimg" id="prLtImg"><img src="assets/img/cin_lights.webp" alt=""></div>
    <div class="pr-ear2" id="prEar2"><b>Put your earphones in.</b><span>Enter the world of INVICTUS.</span></div>
    <div class="pr-capt" id="prCap"></div>
    <div class="pr-beat" id="prBeat"></div>
    <div class="pr-quiet" id="prLine"><span>Some are born fast.</span><span>He was made fast.</span></div>
    <div class="pr-mont" id="prMont"><div class="pm-img"><img alt=""></div><div class="pm-cap"><small></small><b></b></div></div>
    <div class="pr-num" id="prNum"></div>
    <div class="pr-lights" id="prLights">${'<i></i>'.repeat(5)}</div>
    <div class="pr-flash" id="prFlash"></div>
    <div class="pr-title" id="prTitle"><h1>${'INVICTUS'.split('').map((c, i) => `<span class="${i === 2 ? 'v' : ''}">${c}</span>`).join('')}<i class="pr-sheen"></i></h1>
      <p class="pr-sub">The Max Verstappen Journey</p><div class="pr-radio" id="prRadio"><span class="pr-wave"><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span><small>MAX VERSTAPPEN | TEAM RADIO</small><b><span class="w1">&ldquo;Simply</span> <span class="w2">lovely.&rdquo;</span></b></div><p class="pr-tag" id="prTag"></p></div>
    <i class="pr-bar t"></i><i class="pr-bar b"></i></div>`);
  flag($('#prBe canvas'), 'be'); flag($('#prNl canvas'), 'nl'); track(); [...MONT.map(m => m[0]), ...SHOW.map(m => m[1]).filter(Boolean), 'cin_visor', 'cin_father', 'cin_lastlap', 'cin_lights'].forEach(n => { const i = new Image(); i.src = 'assets/img/' + n + '.webp'; }); try { globe3d(); } catch (e) {}
  SHOW.forEach(s => { if (s[1]) { const im = new Image(); im.src = `assets/img/${s[1]}.webp`; } });
}
const ALL = ['.pr-shot', '#prLtImg', '#prEar2', '#prCap', '#prBeat', '#prLine', '#prMont', '#prCold', '#prGlobe', '#prName', '#prSign', '#prC2', '#prEarth', '#prBe', '#prNl', '#prRoot', '#prShow', '#prNum', '#prLights', '#prFlash', '#prTitle'];
function reset() { const pro = $('#pro'); pro.className = 'on'; gsap.set(pro, { opacity: 1 }); gsap.set(ALL, { opacity: 0, clearProps: 'clipPath,transform,filter' }); gsap.set('.pr-bar', { height: '11%' }); $$('#prLights i').forEach(l => l.classList.remove('on')); }
const bars = (tl, t, open, d = 0.5) => tl.to('.pr-bar', { height: open ? '0%' : '11%', duration: d, ease: 'power3.inOut' }, t);
const beat = (tl, t, v = 0.8, gap = 0.2) => tl.call(() => A.lubdub?.(v, gap), null, t);

// ---------- Before the film: the maker, the Earth, the roots (about 9 s) ----------
export function prologue(short) {
  build(); reset();
  return new Promise(res => {
    const tl = gsap.timeline({ onComplete: res, defaults: { immediateRender: false } }); window.__proTl = tl; let stopPulse = null;
    if (short) return returning(tl);
    let t = 0.4; [0.4, 1.4, 2.4, 3.4, 4.4, 5.4].forEach(x => beat(tl, x, 0.8));
    // COLD OPEN: Interlagos 2016, drawn from the real track. The timing board counts his real climb, P14 to P3.
    t = shot(tl, t + 0.3, 'cin_visor', ['Everyone saw the results.', 'No one saw the rain.'], 4.4, undefined, undefined, '28% 50%') - 0.35; tl.fromTo('#prCold', { opacity: 0 }, { opacity: 1, duration: 0.5 }, t).fromTo('#prCold', { scale: 1.05, rotateX: 14, rotate: -3 }, { scale: 1, rotateX: 0, rotate: 0, duration: 7.5, ease: 'none' }, t)
      .call(() => { const st = A.rain?.(0.07); setTimeout(() => st?.(), 8000); A.swell?.(1.2, 0.1); }, null, t)
      .to('#prTrk .line', { strokeDashoffset: 0, duration: 1.6, ease: 'power2.inOut' }, t).fromTo('#prTrk .glow', { opacity: 0 }, { opacity: 1, duration: 1.6 }, t)
      .fromTo('#prCold .pr-board', { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.6, ease: 'power3.out' }, t + 1.2);
    const tr0 = t + 1.8; let eng = null; tl.call(() => { stopPulse = A.ostinato?.(6.4, 200, 460, 0.07, 2); eng = A.liveEngine?.(0.5); eng?.set(9000, 0.6); }, null, tr0);
    const carRun = { u: 0 }; tl.to(carRun, { u: 4.2, duration: 7.4, ease: 'power1.in', onUpdate: () => { const pth = $('#prTrk .line'), L = +$('#prTrk').dataset.len || 0; if (!L) return; const q = pth.getPointAtLength((carRun.u % 1) * L); $('#prTrk .car').setAttribute('cx', q.x); $('#prTrk .car').setAttribute('cy', q.y); } }, tr0);
    const TT = []; let q = tr0 + 1.0; RUN.forEach((r, i) => { TT.push(q); q += i < 9 ? 0.4 - i * 0.02 : 0; if (i === 9) q += 0.5; if (i === 10) q += 1.5; }); // a held breath on P14, the climb quickening, slow motion at P4, then the snap to P3
    tl.call(() => A.lubdub?.(0.55, 0.26), null, tr0 + 0.2); cap(tl, tr0 + 0.1, 'Fourteenth. Sixteen laps left.', 1.6, true); cap(tl, TT[11] + 0.25, 'The world noticed.', 0.95, true);
    tl.call(() => { stopPulse?.(); eng?.set(5200, 0.35); A.whoosh?.(1.2, false, 0.2); A.lubdub?.(0.6, 0.3); }, null, TT[10] - 0.05).to('#prCold', { scale: 1.1, duration: 1.45, ease: 'sine.inOut' }, TT[10]).to('#prTrk .car', { attr: { r: 26 }, duration: 1.4, ease: 'sine.inOut' }, TT[10])
      .call(() => { eng?.set(11800, 1); A.impact?.(0.6); A.zoopReal?.(0.8, 1.1, 1); }, null, TT[11]).to('#prCold', { scale: 1, duration: 0.18, ease: 'power4.out' }, TT[11]).to('#prTrk .car', { attr: { r: 16 }, duration: 0.2 }, TT[11]);
    RUN.forEach(([lap, pos], i) => { const tt = TT[i]; tl.call(() => { $('#prLap').textContent = lap; $('#prPos').textContent = 'P' + pos; $('#prLeft').textContent = (71 - lap) + ' LAPS LEFT'; if (i) { A.hit(0.32 + i * 0.03); A.tick?.(0.2, true); eng?.set(8200, 0.3); setTimeout(() => eng?.set(9800 + i * 180, 0.95), 110); if (i % 4 === 2) A.zoopReal?.(0.55, 1.0, i % 2 ? 1 : -1); } }, null, tt).fromTo('#prPos', { scale: 1.35, color: i === RUN.length - 1 ? '#ffd479' : '#ffffff' }, { scale: 1, duration: 0.25, ease: 'power3.out' }, tt); });
    t = TT[11] + 1.3; tl.call(() => { stopPulse?.(); eng?.stop(); eng = null; A.impact?.(0.5); }, null, t).to('#prCold', { opacity: 0, duration: 0.45 }, t); t += 0.25;
    // THE EARTH: a real planet turning out of the dark until Belgium and the Netherlands face us, then the fall towards them
    tl.call(() => { globe3d(); A.drone?.(4, 41.2, 0.12); A.swell?.(1.6, 0.12); }, null, t - 0.3).set('#prEarth', { opacity: 1 }, t).fromTo('#prGlobe', { opacity: 0, scale: 0.8 }, { opacity: 1, scale: 1, duration: 1.2, ease: 'power2.out' }, t)
      .call(() => { const g = G3?.st; if (g) { gsap.fromTo(g, { ry: 4.485 - Math.PI * 3, rx: 0.15, z: 7.6 }, { ry: 4.485, rx: 0.9, z: 4.4, duration: 2.6, ease: 'expo.out' }); } }, null, t)
      .call(() => { const g = G3?.st; if (g) gsap.to(g, { z: 2.05, duration: 0.6, ease: 'power3.in' }); A.whoosh(0.7, true, 0.3); }, null, t + 2.3).to('#prEarth', { opacity: 0, duration: 0.3 }, t + 2.65); t += 2.95;
    // BELGIUM, tracking pan: the words drift in on the wind
    tl.call(() => A.whoosh?.(1.6, false, 0.14), null, t).fromTo('#prBe', { opacity: 0, x: 60 }, { opacity: 1, x: -20, duration: 2.1, ease: 'none' }, t)
      .fromTo('#prBe b', { x: -80, opacity: 0, skewX: -12, letterSpacing: '.3em' }, { x: 0, opacity: 1, skewX: 0, letterSpacing: '.04em', duration: 0.9, ease: 'power3.out' }, t + 0.3).set('#prBe', { opacity: 0 }, t + 2.1); t += 2.1;
    // THE NETHERLANDS, hard cut with a slight roll: the words stamp in
    tl.call(() => { A.impact?.(0.6); A.whoosh?.(1.4, false, 0.12); }, null, t).set('#prNl', { opacity: 1 }, t).fromTo('#prNl', { rotate: -2.5, scale: 1.06 }, { rotate: 0, scale: 1, duration: 0.5, ease: 'power3.out' }, t)
      .fromTo('#prNl b', { scale: 1.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.18, ease: 'power4.in' }, t + 0.05).to('#prNl', { opacity: 0, duration: 0.5 }, t + 2.0); t += 2.6;
    let fp = null; tl.call(() => { fp = A.ostinato?.(6.6, 150, 300, 0.06, 1); A.lubdub?.(0.6, 0.3); }, null, t - 0.4);
    t = shot(tl, t - 0.4, 'cin_father', ['Before the trophies, there was a stopwatch.', 'Cold mornings. Wet tracks. No excuses.', 'Few saw what made him.'], 6.4, { scale: 1.12, xPercent: 2 }, { scale: 1, xPercent: -2 }, '42% 50%'); tl.call(() => fp?.(), null, t);
    // THE NAME, slow pull-out: sparks fly in from every direction and each one becomes a letter
    // a racing line of light crosses the dark first, then the name is struck out of it
    tl.set('#prLight', { opacity: 1 }, t).fromTo('#prLight', { xPercent: -120, scaleX: 0.3 }, { xPercent: 120, scaleX: 1, duration: 0.7, ease: 'power3.inOut' }, t).set('#prLight', { opacity: 0 }, t + 0.72)
      .call(() => { A.whoosh(0.5, true, 0.35); }, null, t).call(() => { A.impact?.(0.55); }, null, t + 0.62); t += 0.7;
    tl.set('#prName', { opacity: 1 }, t).fromTo('#prName', { scale: 1.12 }, { scale: 1, duration: 4, ease: 'power2.out' }, t).to('#prName', { y: -10, duration: 4.4, ease: 'none' }, t).fromTo('#prName .pr-from', { opacity: 0, letterSpacing: '1.2em' }, { opacity: 1, letterSpacing: '.6em', duration: 0.8 }, t)
      .call(() => sparkName(), null, t + 0.5).fromTo('#prName .pr-nline', { scaleX: 0 }, { scaleX: 1, duration: 0.5, ease: 'power3.out' }, t + 2.9).call(() => A.swell?.(0.5, 0.12), null, t + 2.8)
      .call(() => A.lubdub?.(0.4, 0.3), null, t + 3.3).to('#prName', { opacity: 0, duration: 0.5 }, t + 4); t += 4.6;
    // WHAT HE MADE BEFORE, slow pan: each word comes into focus
    tl.set('#prC2', { opacity: 1 }, t).fromTo('#prC2', { x: 40 }, { x: -40, duration: 2.6, ease: 'none' }, t).fromTo('#prC2 span', { opacity: 0, filter: 'blur(14px)' }, { opacity: 1, filter: 'blur(0px)', duration: 0.45, stagger: 0.08, ease: 'power2.out' }, t)
      .to('#prC2', { opacity: 0, filter: 'blur(10px)', duration: 0.4 }, t + 2.3); t += 2.8;
    tl.to('#pro', { opacity: 0, duration: 0.4 }, t - 0.4).call(() => { $('#pro').className = ''; }, null, t);
  });
}

function sparkName() {
  const pro = $('#pro'), pr = pro.getBoundingClientRect(); const L = $$('#prNameH span:not(.sp)'); gsap.set(L, { opacity: 0 });
  L.forEach((el, i) => { const r = el.getBoundingClientRect(), x = r.left + r.width / 2 - pr.left, y = r.top + r.height / 2 - pr.top; const a = Math.random() * Math.PI * 2, d = Math.max(pr.width, pr.height) * 0.7;
    const sp = document.createElement('i'); sp.className = 'pr-spark'; pro.appendChild(sp); const delay = i * 0.17;
    gsap.fromTo(sp, { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d, rotate: a * 180 / Math.PI, opacity: 1, scaleX: 1 }, { x, y, scaleX: 0.2, duration: 0.42, delay, ease: 'power3.in', onComplete: () => { sp.remove(); A.hit?.(0.28 + i * 0.02); } });
    gsap.fromTo(el, { opacity: 0, scale: 1.8, color: '#ffffff', textShadow: '0 0 34px #ffb347, 0 0 80px #ff5a1a' }, { opacity: 1, scale: 1, duration: 0.22, delay: delay + 0.42, ease: 'power4.out' });
    gsap.to(el, { color: '#f4f6f8', textShadow: '0 0 0px rgba(0,0,0,0)', duration: 1, delay: delay + 0.6 }); });
}
// the last frame: a beam engraves his name, then it is signed
function signature(tl, t) {
  // the credit first, then the name struck letter by letter, every letter fully lit and held
  tl.set('#prSign', { opacity: 1 }, t).fromTo('#prSign', { scale: 0.96 }, { scale: 1, duration: 5, ease: 'power2.out' }, t)
    .fromTo('#prSign .pr-by', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.6 }, t + 0.1)
    .fromTo('#prSignH span', { opacity: 0, y: 26, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.45, stagger: 0.06, ease: 'power3.out' }, t + 0.5)
    .fromTo('#prSign .pr-beam', { left: '0%', opacity: 1 }, { left: '100%', duration: 1.0, ease: 'none' }, t + 0.5).to('#prSign .pr-beam', { opacity: 0, duration: 0.3 }, t + 1.5)
    .call(() => { A.swell?.(1.6, 0.1); A.impact?.(0.35); }, null, t + 0.5)
    .fromTo('#prSign .pr-sig-line path', { strokeDasharray: 700, strokeDashoffset: 700 }, { strokeDashoffset: 0, duration: 0.9, ease: 'power2.inOut' }, t + 1.4)
    .fromTo('#prSign a', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6 }, t + 2.0);
  return t + 5.6;
}
// ---------- After the film: countdown showcase, lights out, the blast, the title ----------
export function epilogue(stage) {
  build(); reset(); gsap.set('#pro', { opacity: 0 });
  return new Promise(res => { const tl = gsap.timeline({ onComplete: res, defaults: { immediateRender: false } }); window.__proTl = tl; tl.to('#pro', { opacity: 1, duration: 0.5 }, 0); if (stage) tl.to(stage, { opacity: 0, duration: 0.5 }, 0); climax(tl, quiet(tl, lastLap(tl, card(tl, montage(tl, 0.6), ['Too young.', 'Too aggressive.', 'Too much.'], 1.0, 0.5) - 0.3)), false); });
}
// 3. the last lap: the V6 at full roar under the sparks
function lastLap(tl, t) {
  let e = null; tl.call(() => { e = A.liveEngine?.(0.6); e?.set(11000, 1); A.zoopReal?.(0.9, 1.3, 1); A.impact?.(0.6); }, null, t);
  const end = shot(tl, t, 'cin_lastlap', ['Then he stopped asking for permission.'], 3.2, { scale: 1.25, xPercent: 6 }, { scale: 1.02, xPercent: 0 }, '32% 50%');
  tl.call(() => { e?.set(12000, 1); }, null, t + 1.6).call(() => { e?.stop(); e = null; }, null, end); return end - 0.1;
}
// One quiet line in the dark, then silence
// a full-frame cinematic shot with its lines, a slow push-in; returns its end so the next shot can overlap it
function shot(tl, t, img, lines, dur, from = { scale: 1.16, xPercent: 0 }, to = { scale: 1, xPercent: 0 }, pos = '50% 50%') {
  const id = 'ps_' + img; let el = document.getElementById(id);
  if (!el) { el = document.createElement('div'); el.id = id; el.className = 'pr-shot'; el.innerHTML = `<img src="assets/img/${img}.webp" alt="" style="object-position:${pos}"><div class="ps-cap">${lines.map(l => `<span>${l}</span>`).join('')}</div>`; $('#prBeat').before(el); }
  const S = [...el.querySelectorAll('.ps-cap span')], I = el.querySelector('img');
  gsap.set(el, { opacity: 0 }); tl.set(S, { opacity: 0 }, 0).set(el, { opacity: 0 }, 0).fromTo(el, { opacity: 0 }, { opacity: 1, duration: 0.5 }, t).fromTo(I, from, { ...to, duration: dur + 0.5, ease: 'none' }, t);
  const n = S.length, g = (dur - 0.6) / n;
  S.forEach((sp, i) => tl.fromTo(sp, { opacity: 0, y: 14, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.5, ease: 'power3.out' }, t + 0.4 + i * g)
    .to(sp, { opacity: i === n - 1 ? 1 : 0.35, duration: 0.3 }, t + 0.4 + (i + 1) * g - 0.1));
  tl.to(el, { opacity: 0, duration: 0.45 }, t + dur); return t + dur;
}
// a caption over whatever is playing
function cap(tl, t, text, dur, side = false) { tl.call(() => { $('#prCap').textContent = text; $('#prCap').classList.toggle('side', side); }, null, t - 0.01).fromTo('#prCap', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.35 }, t).to('#prCap', { opacity: 0, duration: 0.3 }, t + dur); }
// a single line of text in the dark, like a trailer title card
function card(tl, t, words, hold = 1.6, gap = 0.5) {
  tl.call(() => { $('#prBeat').innerHTML = words.map(w => `<span>${w}</span>`).join(''); }, null, t - 0.01).set('#prBeat', { opacity: 1 }, t)
    .fromTo('#prBeat span', { opacity: 0, y: 16, filter: 'blur(8px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.5, stagger: gap, ease: 'power3.out' }, t)
    .call(() => A.hit?.(0.3), null, t).to('#prBeat', { opacity: 0, duration: 0.4 }, t + hold + (words.length - 1) * gap);
  return t + hold + (words.length - 1) * gap + 0.5;
}
function quiet(tl, t) {
  tl.call(() => { A.hushAll?.(0.4); A.lubdub?.(0.5, 0.3); }, null, t).set('#prLine', { opacity: 1 }, t)
    .fromTo('#prLine span:nth-child(1)', { opacity: 0, y: 14, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power2.out' }, t + 0.2)
    .fromTo('#prLine span:nth-child(2)', { opacity: 0, y: 14, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 0.9, ease: 'power2.out' }, t + 1.4)
    .call(() => A.lubdub?.(0.6, 0.28), null, t + 1.5).to('#prLine', { opacity: 0, duration: 0.5 }, t + 3.0);
  return t + 3.25;
}
// What is inside: split-second glimpses of the chapters, like memories, quickening under the strings. Round shapes are matched cut to cut.
function montage(tl, t) {
  let stop = null; tl.call(() => { stop = A.ostinato?.(3.6, 220, 420, 0.1, 2); }, null, t).set('#prMont', { opacity: 1 }, t);
  MONT.forEach(([img, n, k, how], i) => { const d = Math.max(0.17, 0.42 - i * 0.025), at = t;
    tl.call(() => { $('#prMont img').src = `assets/img/${img}.webp`; $('#prMont small').textContent = 'CHAPTER ' + n; $('#prMont b').textContent = k; A.tick?.(0.16, i > 6); if (i % 3 === 0) A.hit?.(0.22); }, null, at - 0.005);
    if (how === 'iris') tl.fromTo('#prMont .pm-img', { clipPath: 'circle(30% at 50% 50%)', scale: 1.15 }, { clipPath: 'circle(30% at 50% 50%)', scale: 1, duration: d, ease: 'none' }, at);
    else tl.fromTo('#prMont .pm-img', { clipPath: 'inset(0% 0% 0% 0%)', scale: 1.12 }, { clipPath: 'inset(0% 0% 0% 0%)', scale: 1, duration: d, ease: 'none' }, at);
    tl.fromTo('#prMont .pm-cap', { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.1 }, at); t += d; });
  tl.call(() => stop?.(), null, t).set('#prMont', { opacity: 0 }, t);
  return t + 0.25;
}
function climax(tl, t, short) {
  let stopRise = null, stopOst = null; tl.call(() => { stopRise = A.shepard?.(short ? 7 : 9.5, 0.08); stopOst = A.ostinato?.(short ? 6.6 : 9.2, 260, 640, 0.13, 3); }, null, t);
  SHOW.forEach(([n, img, k, s, how], i) => {
    const d = how === 'lights' ? 1.4 : (short ? 0.8 : 1.2) * Math.pow(short ? 0.88 : 0.8, i); // each cut shorter than the last
    // the number is cut out of the black by a blade of light
    tl.call(() => { $('#prNum').textContent = n; A.hit(0.5 + i * 0.07); A.tick?.(0.3, i > 3); A.lubdub?.(0.55 + i * 0.05, 0.16 - i * 0.012); }, null, t)
      .fromTo('#prNum', { opacity: 1, clipPath: 'polygon(0 48%, 100% 52%, 100% 52%, 0 48%)', scale: 1.15 + i * 0.05 }, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', scale: 1, duration: 0.22, ease: 'power3.out' }, t)
      .to('#prNum', { opacity: 0, duration: 0.12 }, t + d * 0.32);
    // the experience behind it, each revealed in its own way
    const at = t + d * 0.3;
    if (how === 'lights') { let rev = null; tl.call(() => { rev = A.liveEngine?.(0.55); rev?.set(7000, 0.5); [0, 1, 2, 3, 4].forEach(k => setTimeout(() => rev?.set(9000 + k * 700, 0.75 + k * 0.05), k * 160)); setTimeout(() => { rev?.stop(); rev = null; }, 1350); }, null, at); tl.set('#prShow', { opacity: 0 }, at).set('#prLtImg', { opacity: 1, filter: 'brightness(0.12)' }, at).fromTo('#prLtImg img', { scale: 1.08 }, { scale: 1, duration: 1.4, ease: 'none' }, at); for (let j = 0; j < 5; j++) tl.call(() => A.beep(660, 0.1, 0.24), null, at + j * 0.16).to('#prLtImg', { filter: `brightness(${(0.3 + j * 0.175).toFixed(2)})`, duration: 0.06 }, at + j * 0.16); t += 0.8 + 0.6; return; }
    tl.call(() => { $('#prShow img').src = `assets/img/${img}.webp`; $('#prShow small').textContent = k; $('#prShow b').textContent = s; }, null, at - 0.01).set('#prShow', { opacity: 1 }, at);
    const I = '#prShow .pr-img', F = { duration: d * 0.5, ease: 'power3.out' };
    if (how === 'slide') tl.fromTo(I, { xPercent: 40, filter: 'blur(16px)', opacity: 0 }, { xPercent: 0, filter: 'blur(0px)', opacity: 1, ...F }, at);
    if (how === 'drop') tl.fromTo(I, { clipPath: 'inset(0 0 100% 0)', opacity: 1, xPercent: 0, filter: 'none' }, { clipPath: 'inset(0 0 0% 0)', ...F }, at);
    if (how === 'zoom') tl.fromTo(I, { scale: 2.2, opacity: 0, clipPath: 'none' }, { scale: 1, opacity: 1, ...F }, at);
    if (how === 'spin') tl.fromTo(I, { rotate: -14, scale: 0.8, opacity: 0 }, { rotate: 0, scale: 1, opacity: 1, ...F }, at);
    if (how === 'iris') tl.fromTo(I, { clipPath: 'circle(0% at 50% 50%)', opacity: 1, rotate: 0 }, { clipPath: 'circle(75% at 50% 50%)', ...F }, at);
    if (how === 'power') tl.fromTo(I, { opacity: 0, filter: 'brightness(3)', clipPath: 'none', rotate: 0 }, { keyframes: [{ opacity: 1, duration: 0.05 }, { opacity: 0.2, duration: 0.05 }, { opacity: 1, filter: 'brightness(1)', duration: 0.2 }] }, at);
    tl.fromTo('#prShow .pr-cap > *', { opacity: 0, y: 18 }, { opacity: 1, y: 0, duration: 0.3, stagger: 0.06 }, at + 0.12).to('#prShow', { opacity: 0, duration: 0.1 }, t + d - 0.08);
    t += d;
  });
  // lights out: everything stops. Half a second of nothing.
  tl.call(() => { $$('#prLights i').forEach(l => l.classList.remove('on')); stopRise?.(); stopOst?.(); A.hushAll?.(0.03); }, null, t).set(['#prLights', '#prLtImg'], { opacity: 0 }, t + 0.02).call(() => A.lubdub?.(0.9, 0.22), null, t + 0.35); cap(tl, t + 0.3, 'Lights out.', 0.55); t += 1.0;
  // the blast
  tl.call(() => { A.impact?.(1); A.zoopReal?.(1, 1.6, 1); A.anvil?.(); }, null, t).fromTo('#prFlash', { opacity: 1 }, { opacity: 0, duration: 1.1, ease: 'power2.out' }, t); bars(tl, t, true, 0.25);
  title(tl, t + 0.05, short);
}
function title(tl, t, short) {
  tl.set('#prTitle', { opacity: 1 }, t).fromTo('#prTitle', { scale: 1.25, rotateX: -8 }, { scale: 1, rotateX: 0, duration: 2.2, ease: 'power3.out' }, t);
  // INVICTUS: each letter white-hot out of the flash, cooling to steel; the V last, burning red
  const L = $$('#prTitle h1 span'), order = [0, 1, 3, 4, 5, 6, 7, 2];
  order.forEach((ix, j) => { const el = L[ix], tt = t + 0.1 + j * (ix === 2 ? 0.16 : 0.11);
    tl.fromTo(el, { opacity: 0, scale: 1.6, color: '#ffffff', textShadow: '0 0 40px #ffb347, 0 0 90px #ff5a1a' }, { opacity: 1, scale: 1, duration: 0.25, ease: 'power4.out' }, tt)
      .to(el, { color: ix === 2 ? '#e10600' : '#f4f6f8', textShadow: ix === 2 ? '0 0 30px rgba(225,6,0,.55)' : '0 0 0px rgba(0,0,0,0)', duration: 0.9 }, tt + 0.2)
      .call(() => (ix === 2 ? (A.anvil?.(), A.impact?.(0.5)) : A.hit(0.32)), null, tt); });
  tl.to('#prTitle h1 span:not(.v)', { keyframes: [{ textShadow: '0 0 26px rgba(255,226,170,.95), 0 0 60px rgba(255,180,90,.5)', color: '#ffffff', duration: 0.18 }, { textShadow: '0 0 0px rgba(0,0,0,0)', color: '#f4f6f8', duration: 0.5 }], stagger: 0.07 }, t + 1.3).call(() => A.sub?.(1.6, 0.9), null, t);
  let t2 = t + 1.3;
  tl.set('#prRadio', { opacity: 0 }, t);
  tl.fromTo('#prTitle .pr-sub', { yPercent: 100, opacity: 0, clipPath: 'inset(0 0 100% 0)' }, { yPercent: 0, opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: 0.7, ease: 'power3.out' }, t2);
  // the engine fades; a beat of silence; then his voice on the radio
  tl.call(() => { A.hushAll?.(0.8); A.staticBurst?.(0.25, 0.08); }, null, t2 + 0.8)
    .call(() => { if (!A.playClip(voiceBuf, 1.25)) { try { voice.currentTime = 0; voice.volume = 1; voice.play().catch(() => {}); } catch (e) {} } }, null, t2 + 1.4)
    .fromTo('#prRadio', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5 }, t2 + 1.2)
    .fromTo('#prRadio .pr-wave i', { scaleY: 0.15 }, { scaleY: () => 0.3 + Math.random() * 0.7, duration: 0.12, repeat: 26, yoyo: true, stagger: { each: 0.02, from: 'center' }, ease: 'sine.inOut' }, t2 + 1.4)
    .fromTo('#prRadio .w1', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }, t2 + 1.85).fromTo('#prRadio .w2', { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5 }, t2 + 3.4)
    .to('#prRadio .pr-wave', { opacity: 0.25, duration: 0.4 }, t2 + 5);
  t2 += 3.9;
  // TOLD IN DATA. FELT IN MOTION. types in like a timing screen
  const tag = 'TOLD IN DATA. FELT IN MOTION.';
  tl.call(() => { $('#prTag').textContent = ''; }, null, t2 + 0.5); tag.split('').forEach((c, i) => tl.call(() => { $('#prTag').textContent = tag.slice(0, i + 1) + (i < tag.length - 1 ? '_' : ''); if (i % 3 === 0) A.tick?.(0.12, true); }, null, t2 + 0.6 + i * 0.035));
  const ts = t2 + 1.6; tl.to('#prTitle', { opacity: 0, duration: 0.5 }, ts);
  let te = card(tl, ts + 0.35, ['Four titles.', 'One mindset.'], 1.1, 0.5) - 0.2;
  tl.set('#prEar2', { opacity: 1 }, te).fromTo('#prEar2 b', { opacity: 0, letterSpacing: '0.3em' }, { opacity: 1, letterSpacing: '0.06em', duration: 0.7, ease: 'power2.out' }, te)
    .fromTo('#prEar2 span', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6 }, te + 0.5).call(() => A.swell?.(1.2, 0.1), null, te).to('#prEar2', { opacity: 0, duration: 0.4 }, te + 2.3);
  const end = signature(tl, te + 2.8);
  tl.to('#pro', { opacity: 0, duration: 0.8 }, end).call(() => { $('#pro').className = ''; }, null, end + 0.85);
}
// returning visitors: one moment of his career (different every visit), the countdown, the blast, the title (about 20 s)
function returning(tl) {
  const r = ROOT[(visits() - 1) % ROOT.length]; let t = 0.3; [0.3, 1.2].forEach(x => beat(tl, x, 0.8));
  tl.call(() => { $('#prRoot img').src = `assets/img/${r[0]}.webp`; $('#prRoot small').textContent = r[1]; A.swell?.(1.2, 0.14); }, null, t)
    .fromTo('#prRoot', { opacity: 0, clipPath: 'inset(48% 0 48% 0)' }, { opacity: 1, clipPath: 'inset(0% 0 0% 0)', duration: 1.1, ease: 'power3.inOut' }, t).fromTo('#prRoot img', { scale: 1.12 }, { scale: 1, duration: 3.4 }, t)
    .to('#prRoot', { opacity: 0, duration: 0.4 }, t + 3); climax(tl, t + 3.5, true);
}
export function visits() { try { return +localStorage.getItem('forged_visits') || 0; } catch (e) { return 0; } }
export function countVisit() { try { localStorage.setItem('forged_visits', visits() + 1); } catch (e) {} }
export const __g = () => G3;
