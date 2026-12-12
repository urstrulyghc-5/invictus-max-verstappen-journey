// FORGED | "Try this": a showcase of the experiences on Home, cues on interactive pieces, and nudges between chapters.
import * as A from './audio.js';
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const st = { get(k, d) { try { return JSON.parse(localStorage.getItem('forged_' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('forged_' + k, JSON.stringify(v)); } catch (e) {} } };
export const EXP = [
  { k: 'drive', v: 'DRIVE', t: 'A real lap, live telemetry', s: 'Speed, gear, brake and G force, with the V6 in your ears.', go: 'grid', sel: '#tl', cue: 'PICK A RACE, PRESS PLAY', c: '#7fd8ff' },
  { k: 'rain', v: 'RIDE', t: 'The wet lap', s: 'Brazil 2024 in the rain, with the real weather of that day.', go: 'rain', sel: '#rlPick', cue: 'PICK A RAIN RACE', c: '#9ec5ff' },
  { k: 'spin', v: 'SPIN', t: 'The globe of 76 wins', s: 'A 3D car drives from his first win to his last.', go: 'atlas', sel: '#atPlay', cue: 'PLAY THE ROUTE', c: '#ffd479' },
  { k: 'compare', v: 'COMPARE', t: 'Driver Intelligence 360°', s: 'Max against Senna, Schumacher, Hamilton and more.', go: 'intel', sel: '#di', cue: 'DRAG THE RADAR', c: '#38e07b' },
  { k: 'start', v: 'START', t: 'The steering wheel', s: 'Press ON, hear the start-up, rev it to the limiter.', go: 'regs', sel: '#wheel', cue: 'PRESS ON', c: '#ff3b4e' },
  { k: 'cabin', v: 'CHOOSE', t: 'The car wheel', s: 'Thirteen cars in cabins. Tap one to bring it in.', go: 'garage', sel: '.cw', cue: 'TAP A CABIN', c: '#d9a8ff' },
  { k: 'kit', v: 'ASSEMBLE', t: 'The full kit', s: 'One season: car, badge, helmets and suits together.', go: 'identity', sel: '#kit', cue: 'PICK A YEAR', c: '#ffb347' },
];
const NUDGE = {
  forge: ['Every season of his kit, side by side.', 'kit'], rain: ['Brazil 2024 started 17th. Watch every place he gained.', 'grid'], garage: ['Hear the V6 start up on the steering wheel.', 'start'],
  s2021: ['Eight points decided it. See where 2021 sits against the legends.', 'compare'], s2023: ['19 wins in one season. Watch the car drive them all on the globe.', 'spin'],
  s2024: ['The title was sealed in the rain in Brazil. Ride that lap.', 'rain'], grid: ['Now see all 76 wins as one journey.', 'spin'], intel: ['Test what you know about him.', 'quiz'], regs: ['See the cars these rules shaped.', 'cabin'], voices: ['Meet the voice on the radio and the people behind him.', null, 'mates']
};
export const tried = () => st.get('tried', []);
function mark(k) { const t = tried(); if (!t.includes(k)) { t.push(k); st.set('tried', t); dispatchEvent(new Event('forged:tried')); } $$(`.cue[data-k="${k}"]`).forEach(c => gsap.to(c, { opacity: 0, scale: 0.6, duration: 0.3, onComplete: () => c.remove() })); }
export function goExp(e) {
  A.click(0.35); location.hash = e.go;
  setTimeout(() => { const el = $(e.sel); if (!el) return; el.scrollIntoView({ behavior: 'smooth', block: 'center' }); el.classList.add('spot'); setTimeout(() => el.classList.remove('spot'), 2600); }, 1100);
}
export function initTry(CH = []) {
  const about = $('#about .wrap'), paths = $('#paths');
  // The Journey Map: the 25 chapters as corners of the real Interlagos lap, where his story turned
  if (about && CH.length && !$('#jmap')) {
    const L = CH.filter(c => c.id !== 'film' && c.id !== 'home');
    about.insertAdjacentHTML('beforeend', `<div class="jmap" id="jmap"><div class="kick">THE JOURNEY MAP</div><h3 class="paths-h">One lap. ${L.length} corners.</h3><p class="jm-s">Every corner is a chapter. Pick one and the lap begins there.</p>
      <div class="jm-box"><svg class="jm-svg" viewBox="-60 -60 756 1120" preserveAspectRatio="xMidYMid meet"><path class="jm-glow"/><path class="jm-line"/><circle r="13" class="jm-car"/><g class="jm-dots"></g></svg><div class="jm-tip" id="jmTip"><small></small><b></b><span></span></div></div></div>`);
    fetch('data/interlagos.json').then(r => r.json()).then(d => {
      const D = 'M' + d.pts.map(p => p.join(' ')).join('L') + 'Z', svg = $('#jmap svg'); svg.querySelectorAll('path').forEach(p => p.setAttribute('d', D));
      const ln = svg.querySelector('.jm-line'), len = ln.getTotalLength(), g = svg.querySelector('.jm-dots'), NS = 'http://www.w3.org/2000/svg', tip = $('#jmTip');
      const showTip = c => { tip.querySelector('small').textContent = 'CORNER ' + c.n; tip.querySelector('b').textContent = c.t; tip.querySelector('span').textContent = c.s; tip.classList.add('on'); };
      L.forEach((c, i) => { const q = ln.getPointAtLength(len * (i + 0.5) / L.length), a = document.createElementNS(NS, 'g'); a.setAttribute('class', 'jm-c'); a.setAttribute('transform', `translate(${q.x} ${q.y})`); a.setAttribute('tabindex', '0'); a.setAttribute('role', 'link'); a.setAttribute('aria-label', c.n + ' ' + c.t);
        a.innerHTML = `<circle r="30"/><text dy="10">${+c.n}</text>`; g.appendChild(a);
        a.addEventListener('pointerenter', () => showTip(c)); a.addEventListener('focus', () => showTip(c)); const go = () => { location.hash = c.id; }; a.addEventListener('click', go); a.addEventListener('keydown', e => { if (e.key === 'Enter') go(); }); });
      showTip(L[0]); ln.style.strokeDasharray = len; ln.style.strokeDashoffset = len;
      gsap.to(ln, { strokeDashoffset: 0, duration: 2.4, ease: 'power2.inOut', scrollTrigger: { trigger: '#jmap', start: 'top 80%' } });
      gsap.fromTo('#jmap .jm-c', { opacity: 0, scale: 0, transformOrigin: 'center' }, { opacity: 1, scale: 1, duration: 0.4, stagger: 0.06, ease: 'back.out(2)', scrollTrigger: { trigger: '#jmap', start: 'top 80%' } });
      const car = svg.querySelector('.jm-car'), st = { u: 0 }; gsap.to(st, { u: 1, duration: 22, repeat: -1, ease: 'none', onUpdate: () => { if (!$('#scr-home')?.classList.contains('on')) return; const q = ln.getPointAtLength(st.u * len); car.setAttribute('cx', q.x); car.setAttribute('cy', q.y); } });
    }).catch(() => {});
  }
  if (about && !$('#showcase')) {
    const html = `<div class="showcase" id="showcase"><div class="kick">INSIDE INVICTUS</div><h3 class="paths-h">Don't just read it. Drive it.</h3>
      <div class="sc-row">${EXP.map(e => `<button class="scx" data-k="${e.k}" style="--c:${e.c}"><em>${e.v}</em><b>${e.t}</b><span>${e.s}</span><i class="scx-go">&#8250;</i></button>`).join('')}</div></div>`;
    paths ? paths.insertAdjacentHTML('beforebegin', html) : about.insertAdjacentHTML('beforeend', html);
    $$('.scx').forEach(b => b.addEventListener('click', () => goExp(EXP.find(e => e.k === b.dataset.k))));
  }
  // cues sit on the interactive piece until it is first used
  EXP.forEach(e => { const el = $(e.sel); if (!el) return; if (false) { const c = document.createElement('span'); c.className = 'cue'; c.dataset.k = e.k; c.textContent = e.cue; if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.appendChild(c); }
    el.addEventListener('pointerdown', () => mark(e.k), { once: false }); });
  addEventListener('click', ev => { if (ev.target.closest('.qz-opts button')) mark('quiz'); });
  // nudges between chapters
  Object.entries(NUDGE).forEach(([id, [txt, k, to]]) => { const sec = document.getElementById(id), lead = sec?.querySelector('.lead, .ss-t'); if (!lead || sec.querySelector('.nudge')) return; const e = EXP.find(x => x.k === k);
    if (false) lead.insertAdjacentHTML('afterend', `<button class="nudge" data-k="${k || ''}" data-to="${to || ''}"><i></i><span>${txt}</span><b>${e ? e.v : 'GO'} &#8250;</b></button>`); });
  $$('.nudge').forEach(b => b.addEventListener('click', () => { if (b.dataset.k) goExp(EXP.find(x => x.k === b.dataset.k)); else { A.click(0.3); location.hash = b.dataset.to; } }));
}
export function revealHome() {
  gsap.fromTo('.scx', { opacity: 0, rotateY: -70, x: -40, transformOrigin: 'left center' }, { opacity: 1, rotateY: 0, x: 0, duration: 0.9, stagger: 0.09, ease: 'power3.out', scrollTrigger: { trigger: '#showcase', start: 'top 85%' } });
}
export function revealNudge(id) { const n = document.querySelector(`#${id} .nudge`); if (n) gsap.fromTo(n, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1, delay: 1.2, ease: 'power3.inOut' }); }
