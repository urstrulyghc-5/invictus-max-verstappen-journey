// FORGED | Recommendations: "Choose your path" on home, "If you liked this" at the end of every chapter.
import * as A from './audio.js';
const gsap = window.gsap; const ST = window.ScrollTrigger;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

const PATHS = {
  new: { t: 'New to F1', s: 'Start with the person, then the machines. Every term is explained as you go.', route: ['forge', 'garage', 'vault', 'regs'] },
  fan: { t: 'Fan', s: 'Straight to the cars, the title seasons, the helmets and the suits.', route: ['garage', 'vault', 'identity', 'forge'] },
  data: { t: 'Data lover', s: 'Season charts, every car\'s numbers, the rules and live telemetry.', route: ['career', 'garage', 'regs', 'identity'] }
};
const REC = {
  forge: [['garage', 'See the cars the karting kid grew into.'], ['vault', 'The helmets, starting with a tribute to Jos.'], ['regs', 'Feel the throttle he learned to master.']],
  garage: [['regs', 'Why each car looked the way it did.'], ['identity', 'The six names on the side of the car.'], ['vault', 'What he wore in each of those cars.']],
  identity: [['garage', 'Every car behind each badge.'], ['vault', 'Helmets and suits from the same eras.'], ['forge', 'Where the journey started.']],
  vault: [['forge', 'The father and the legend behind the designs.'], ['garage', 'The cars that went with the helmets.'], ['regs', 'Take the throttle yourself.']],
  regs: [['garage', 'Every car, each with its own transition.'], ['forge', 'Before the rules: a kart in the rain.'], ['vault', 'Twelve helmets, twelve suits.']]
};

export function buildRecs(CHAPTERS) {
  const ch = id => id === 'career' ? { n: '01', t: 'Career in numbers', img: 'cover' } : CHAPTERS.find(c => c.id === id);
  const go = id => { A.click(0.35); if (id === 'career') { location.hash = 'home'; setTimeout(() => $('#career')?.scrollIntoView({ behavior: 'smooth' }), 900); } else location.hash = id; };

  // Choose your path, on home
  const about = $('#about .wrap');
  if (about && !$('#paths')) {
    about.insertAdjacentHTML('beforeend', `<div class="paths" id="paths"><div class="kick">CHOOSE YOUR PATH</div><h3 class="paths-h">Where should you start?</h3>
      <div class="path-cards">${Object.entries(PATHS).map(([k, p]) => `<button class="path" data-p="${k}"><b>${p.t}</b><span>${p.s}</span></button>`).join('')}</div>
      <div class="route" id="route"></div></div>`);
    $$('.path').forEach(b => b.addEventListener('click', () => {
      $$('.path').forEach(x => x.classList.toggle('on', x === b)); A.whoosh(0.4, true, 0.2);
      const p = PATHS[b.dataset.p];
      $('#route').innerHTML = `<i class="route-line"></i>${p.route.map((id, i) => { const c = ch(id); return `<button class="stop" data-go="${id}"><span class="stop-n">${String(i + 1).padStart(2, '0')}</span><img src="assets/img/${c.img}.webp" alt="" loading="lazy"><b>${c.t}</b></button>`; }).join('')}<button class="nb pri route-go" data-go="${p.route[0]}">START THIS PATH</button>`;
      $$('#route [data-go]').forEach(x => x.addEventListener('click', () => go(x.dataset.go)));
      gsap.fromTo('#route .route-line', { scaleX: 0 }, { scaleX: 1, duration: 1.1, ease: 'power3.inOut' });
      gsap.fromTo('#route .stop', { opacity: 0, y: 30, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.6, stagger: 0.18, ease: 'back.out(1.6)', delay: 0.2 });
      gsap.fromTo('#route .route-go', { opacity: 0 }, { opacity: 1, duration: 0.5, delay: 1 });
    }));
    gsap.fromTo('.path', { opacity: 0, y: 40, rotateX: -20 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.8, stagger: 0.14, ease: 'power3.out', scrollTrigger: { trigger: '#paths', start: 'top 80%' } });
  }

  // If you liked this, before the Previous / Next bar of each chapter
  Object.entries(REC).forEach(([id, list]) => {
    const scr = document.getElementById('scr-' + id); if (!scr || scr.querySelector('.liked')) return;
    const bar = scr.querySelector('.pn-bar');
    const html = `<div class="liked wrap"><div class="kick">IF YOU LIKED THIS</div><div class="liked-row">${list.map(([to, why]) => { const c = ch(to); return `<button class="lk" data-go="${to}"><div class="lk-img"><img src="assets/img/${c.img}.webp" alt="" loading="lazy"></div><div class="lk-t"><small>${c.n}</small><b>${c.t}</b><span>${why}</span></div></button>`; }).join('')}</div></div>`;
    if (bar) bar.insertAdjacentHTML('beforebegin', html); else scr.insertAdjacentHTML('beforeend', html);
    const row = scr.querySelector('.liked-row');
    row.querySelectorAll('.lk').forEach(b => b.addEventListener('click', () => go(b.dataset.go)));
    gsap.fromTo(row.querySelectorAll('.lk'), { opacity: 0, y: 50, rotateY: -18 }, { opacity: 1, y: 0, rotateY: 0, duration: 0.8, stagger: 0.16, ease: 'power3.out', scrollTrigger: { trigger: row, start: 'top 85%' } });
  });
}
