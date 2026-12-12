// FORGED | The full kit, season by season: car, team badge, helmets, suits and livery colours move together as one system.
import * as A from './audio.js';
import { CARS, HELMETS, SUITS, LOGOS, SEASONS } from '../data/data.js';
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const YEARS = [2015, 2016, 2017, 2018, 2019, 2020, 2021, 2022, 2023, 2024, 2025, 2026];
const TITLES = [2021, 2022, 2023, 2024];
const LOGO_Y = y => y <= 2015 ? 'logo1' : y === 2016 ? ['logo1', 'logo2'] : y === 2017 ? 'logo2' : y <= 2020 ? 'logo3' : y === 2021 ? 'logo4' : y <= 2025 ? 'logo5' : 'logo6';
const PAL = y => y === 2015 ? ['#1a2b6d', '#e0001b', '#c8ccd2'] : y <= 2021 ? ['#1e2a5a', '#d6001c', '#ffc906'] : y <= 2025 ? ['#0b1a3d', '#e0001b', '#ffc906'] : ['#12224f', '#d9dde3', '#e0001b'];
const ord = n => n + (n % 100 >= 11 && n % 100 <= 13 ? 'th' : ['th', 'st', 'nd', 'rd'][n % 10] || 'th');
let H = {}, cur = 2021;

export function kitHTML() {
  return `<div class="kit" id="kit">
    <div class="kick ss-k">THE FULL KIT, SEASON BY SEASON</div>
    <h3 class="kit-h">One season. Everything he wore and drove.</h3>
    <p class="tl-p">Pick a year. The car, the team badge, the livery colours and the result of that season arrive together. Helmets and suits appear in the seasons that have special editions: designs made for defining races such as his debut, first win, titles, home races, records and farewells. Click any piece to open it in its own chapter.</p>
    <div class="kit-years" id="kitYears">${YEARS.map(y => `<button data-y="${y}" class="${TITLES.includes(y) ? 'gold' : ''}">${y}</button>`).join('')}</div>
    <div class="kit-stage" id="kitStage">
      <div class="kit-band"><i></i><i></i><i></i></div>
      <div class="kit-top"><div class="kit-badges" id="kitBadges"></div><div class="kit-res" id="kitRes"></div></div>
      <div class="kit-main"><div class="kit-cars" id="kitCars"></div>
      <div class="kit-gear"><div id="kitHelW"><small>SPECIAL HELMETS</small><div class="kit-row" id="kitHel"></div></div><div id="kitSuitW"><small>SPECIAL SUITS</small><div class="kit-row" id="kitSuit"></div></div></div></div>
    </div>
  </div>`;
}
function show(y) {
  cur = y; A.whoosh?.(0.25);
  $$('#kitYears button').forEach(b => b.classList.toggle('on', +b.dataset.y === y));
  const cars = CARS.map((c, i) => ({ ...c, i })).filter(c => +c.y === y), hel = HELMETS.filter(h => h.y === y), sui = SUITS.filter(s => s.y === y), S = SEASONS.find(s => s.y === y) || {};
  const logos = [].concat(LOGO_Y(y)).map(id => LOGOS.find(l => l.id === id));
  const P = PAL(y); const st = $('#kitStage'); st.style.setProperty('--k1', P[0]); st.style.setProperty('--k2', P[1]); st.style.setProperty('--k3', P[2]); st.classList.toggle('title', TITLES.includes(y));
  $('#kitBadges').innerHTML = logos.map(l => `<img src="assets/img/${l.id}.webp" alt="${esc(l.name)}" title="${esc(l.name)}">`).join('') + `<span>${esc(logos.map(l => l.name).join(', then '))}</span>`;
  $('#kitRes').innerHTML = `<div><small>CHAMPIONSHIP</small><b>${S.pos ? ord(S.pos) : '-'}</b></div><div><small>WINS</small><b>${S.w ?? '-'}</b></div><div><small>POINTS</small><b>${S.pts ?? '-'}</b></div>${TITLES.includes(y) ? '<em>WORLD CHAMPION</em>' : ''}`;
  $('#kitCars').innerHTML = cars.map(c => `<button class="kc" data-i="${c.i}"><img src="assets/img/${c.id}.webp" alt="${esc(c.name)}"><span><b>${esc(c.name)}</b>${esc(c.team)}</span></button>`).join('');
  const card = (x, t) => `<button class="kg" data-t="${t}" data-id="${x.id}" title="${esc(x.occ || '')}"><img src="assets/img/${x.id}.webp" alt="${esc(x.race)}" loading="lazy"><span>${esc(x.race)}</span><em>${esc(x.occ || '')}</em></button>`;
  $('#kitHel').innerHTML = hel.map(h => card(h, 'helmets')).join(''); $('#kitHelW').hidden = !hel.length;
  $('#kitSuit').innerHTML = sui.map(s => card(s, 'suits')).join(''); $('#kitSuitW').hidden = !sui.length;
  $('#kitStage').classList.toggle('nogear', !hel.length && !sui.length);
  $$('#kitCars .kc').forEach(b => b.onclick = () => H.car?.(+b.dataset.i));
  $$('#kitStage .kg').forEach(b => b.onclick = () => H.vault?.(b.dataset.t, b.dataset.id));
  const tl = gsap.timeline();
  tl.fromTo('.kit-band i', { scaleX: 0 }, { scaleX: 1, duration: 0.9, stagger: 0.08, ease: 'power3.inOut' }, 0)
    .fromTo('#kitBadges img', { rotateY: -540, scale: 0.4, opacity: 0 }, { rotateY: 0, scale: 1, opacity: 1, duration: 1.1, stagger: 0.15, ease: 'power3.out' }, 0.2)
    .fromTo('#kitBadges span, #kitRes > *', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06 }, 0.5)
    .fromTo('#kitCars .kc', { x: 220, opacity: 0, filter: 'blur(8px)' }, { x: 0, opacity: 1, filter: 'blur(0px)', duration: 1, stagger: 0.18, ease: 'power3.out' }, 0.3)
    .fromTo('#kitHel .kg img', { rotateY: 180, opacity: 0 }, { rotateY: 0, opacity: 1, duration: 0.9, stagger: 0.1, ease: 'power3.out' }, 0.7)
    .fromTo('#kitSuit .kg img', { y: 60, opacity: 0 }, { y: 0, opacity: 1, duration: 0.8, stagger: 0.1, ease: 'power3.out' }, 0.8)
    .fromTo('#kitStage .kg span, #kitStage .kg em', { opacity: 0 }, { opacity: 1, duration: 0.5, stagger: 0.04 }, 1.1);
  if (TITLES.includes(y)) tl.fromTo('#kitRes em', { scale: 2, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.7, ease: 'back.out(2)' }, 1);
}
export function initKit(handlers) {
  H = handlers; $$('#kitYears button').forEach(b => b.addEventListener('click', () => { A.click(0.3); show(+b.dataset.y); }));
  show(cur);
}
export function kitYear(y) { if ($('#kitYears')) show(y); }
