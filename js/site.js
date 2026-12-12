// FORGED | the platform shell: home, career, chapter strip and menu, shared reveals and grading.
import * as A from './audio.js';
import { buildRecs } from './recs.js';
import { placeMoments, revealMoment } from './moments.js';
import { initBoard, boardEnter } from './quiz.js';
import { initTry, revealHome, revealNudge } from './tryit.js';
import { CAREER, SEASONS, CARS } from '../data/data.js';
import { buildActs, ENTER } from './acts.js';

const gsap = window.gsap; const ST = window.ScrollTrigger; gsap.registerPlugin(ST);
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];

export const CHAPTERS = [
  { id: 'film', n: '00', t: 'The Opening', s: 'The opening, in 73 seconds.', img: 'f1mark', live: 1 },
  { id: 'home', n: '01', t: 'Home', s: 'The man, the numbers, the story.', img: 'cover', live: 1 },
  { id: 'forge', n: '02', t: 'The Forge', s: 'Age 4, his father Jos, the freezing rain.', img: 'ed1', live: 1 },
  { id: 'licence', n: '03', t: 'The Licence', s: 'Formula 1 at 17, before a road licence.', img: 'ed2' , live: 1 },
  { id: 'critics', n: '04', t: 'Critics and Crashes', s: 'Too young, too aggressive. The answer came on Sundays.', img: 'ka1' , live: 1 },
  { id: 'rain', n: '05', t: 'Rain Man', s: 'Brazil 2016. Japan 2022. Brazil 2024.', img: 'sc_rain' , live: 1 },
  { id: 'garage', n: '06', t: 'The Garage', s: 'All 13 cars, 2015 to 2026.', img: 'car_2021', live: 1 },
  { id: 'identity', n: '07', t: 'Team Identity', s: 'Six names, one journey.', img: 'logo5', live: 1 },
  { id: 'vault', n: '08', t: 'Helmets and Suits', s: '12 helmets, 12 suits, 3 karting kits.', img: 'h7', live: 1 },
  { id: 's2021', n: '09', t: '2021', s: 'The war with Hamilton. The last lap.', img: 'ka2' , live: 1 },
  { id: 's2022', n: '10', t: '2022', s: 'Leclerc. A record 15 wins.', img: 'ka3' , live: 1 },
  { id: 's2023', n: '11', t: '2023', s: '19 wins. 10 in a row.', img: 'car_2023' , live: 1 },
  { id: 's2024', n: '12', t: '2024', s: 'The fourth title, sealed in Las Vegas.', img: 'car_2024' , live: 1 },
  { id: 's2025', n: '13', t: '2025', s: '104 points behind. Two short.', img: 'car_2025' , live: 1 },
  { id: 's2026', n: '14', t: '2026', s: 'Written off. Five wins in the last eight.', img: 'ka4' , live: 1 },
  { id: 'grid', n: '15', t: 'Comeback Grid', s: 'Every lap, every place: the real position battles.', img: 'ed5', live: 1 },
  { id: 'atlas', n: '16', t: 'Special Wins Atlas', s: 'All 76 wins on a 3D globe.', img: 'sc_lift', live: 1 },
  { id: 'sim', n: '17', t: 'Simulator Man', s: 'Team Redline to the real world.', img: 'ka1' , live: 1 },
  { id: 'voices', n: '18', t: 'Voice in the Helmet', s: 'Four moments on the radio, 2021 to 2026.', img: 'ed4', live: 1 },
  { id: 'mates', n: '19', t: 'The Other Side of the Garage', s: 'Eight team-mates, head to head.', img: 'car_2019' , live: 1 },
  { id: 'beyond', n: '20', t: 'Beyond F1', s: 'The Nordschleife, the 24 Hours, Daytona.', img: 'en_cover' , live: 1 },
  { id: 'intel', n: '21', t: 'Driver Intelligence', s: 'The championship tower, 2016 to 2026. Max against the best.', img: 'ka3', live: 1 },
  { id: 'regs', n: '22', t: 'Regulations', s: 'Every rule change, a working wing and the throttle.', img: 'sc_pu', live: 1 },
  { id: 'glossary', n: '23', t: 'Glossary', s: 'Every term and abbreviation, with working visuals.', img: 'sc_tyres', live: 1 },
  { id: 'learn', n: '24', t: 'What We Learn', s: 'Belief, preparation, never stop.', img: 'ed3' , live: 1 },
  { id: 'refs', n: '25', t: 'References and Credits', s: 'Every source, and who built this.', img: 'en_daytona_title' , live: 1 }
];

function toast(msg) { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('on'), 2400); }
function go(ch) {
  A.click(0.4);
  if (ch.id === 'film') return window.replayFilm?.();
  closeMenu();
  if (ch.live) { if (location.hash === '#' + ch.id) show(ch.id); else location.hash = ch.id; } else toast(`Chapter ${ch.n}, ${ch.t}, is in production.`);
}

function buildStrip() {
  $('#strip').innerHTML = CHAPTERS.map((c, i) => `<button class="ch" data-i="${i}" aria-label="Chapter ${c.n}: ${c.t}"><img src="assets/img/${c.img}.webp" alt="" loading="lazy"><span class="cn">${c.n}</span><span class="st${c.live ? ' live' : ''}">${c.live ? 'OPEN' : 'COMING'}</span><span class="ct"><b>${c.t}</b><span>${c.s}</span></span></button>`).join('');
  $('#menuGrid').innerHTML = CHAPTERS.map((c, i) => `<button class="mi" data-i="${i}"><img src="assets/img/${c.img}.webp" alt="" loading="lazy"><span><b><span class="n">${c.n}</span>${c.t}</b><small>${c.live ? 'Open now' : 'In production'} | ${c.s}</small></span></button>`).join('');
  $$('.ch, .mi').forEach(b => { b.addEventListener('click', () => go(CHAPTERS[+b.dataset.i])); b.addEventListener('mouseenter', () => A.click(0.12)); });
  $('#stripPrev').addEventListener('click', () => $('#strip').scrollBy({ left: -360, behavior: 'smooth' }));
  $('#stripNext').addEventListener('click', () => $('#strip').scrollBy({ left: 360, behavior: 'smooth' }));
  $('#strip').addEventListener('keydown', e => { if (e.key === 'ArrowRight') $('#strip').scrollBy({ left: 360, behavior: 'smooth' }); if (e.key === 'ArrowLeft') $('#strip').scrollBy({ left: -360, behavior: 'smooth' }); });
}
function buildTabs() {
  $('#tabRow').innerHTML = CHAPTERS.map((c, i) => c.id === 'film' ? '' : `<button class="tab ${c.live ? 'live' : 'soon'}" data-i="${i}" data-id="${c.id}"><span class="n">${c.n}</span>${c.t}</button>`).join('');
  $$('.tab').forEach(b => b.addEventListener('click', () => go(CHAPTERS[+b.dataset.i])));
  $('#tabL').addEventListener('click', () => $('#tabRow').scrollBy({ left: -320 }));
  $('#tabR').addEventListener('click', () => $('#tabRow').scrollBy({ left: 320 }));
}
function setActive(id) {
  $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.id === id));
  const on = $(`.tab[data-id="${id}"]`); if (on) { const r = $('#tabRow'); r.scrollTo({ left: on.offsetLeft - r.clientWidth / 2 + on.clientWidth / 2, behavior: 'smooth' }); }
}
function openMenu() { $('#menu').classList.add('on'); A.whoosh(0.5, true, 0.18); gsap.fromTo('#menuGrid .mi', { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.025, ease: 'power3.out' }); }
function closeMenu() { $('#menu').classList.remove('on'); }

function buildCareer() {
  const stats = [
    { v: CAREER.titles, l: 'World Championships', s: '2021, 2022, 2023, 2024', c: '#d4a64a' },
    { v: CAREER.wins, l: 'Grand Prix wins', s: 'Youngest ever winner, at 18' },
    { v: CAREER.podiums, l: 'Podiums', s: 'Top three finishes' },
    { v: CAREER.poles, l: 'Pole positions', s: 'Fastest in qualifying' },
    { v: CAREER.fastestLaps, l: 'Fastest laps', s: 'In the race' },
    { v: SEASONS.length, l: 'Seasons', s: '2015 to 2026' }
  ];
  $('#stats').innerHTML = stats.map(x => `<div class="stat" style="--c:${x.c || 'var(--red)'}"><b data-to="${x.v}">0</b><span>${x.l}</span><small>${x.s}</small></div>`).join('');
  $('#metricSeg').innerHTML = METRICS.map((m, i) => `<button data-m="${m.k}" class="${i ? '' : 'on'}">${m.l}</button>`).join('');
  $('#beat').innerHTML = SEASONS.map((s, i) => `<div class="bcol${s.pos === 1 ? ' title' : ''}" tabindex="0" role="button" aria-label="Open season ${s.y}" data-i="${i}"><span class="w">0</span><div class="bar"></div><span class="y">${s.y}</span><span class="p">P${s.pos}</span><div class="btip"><b>${s.y}</b> | P${s.pos}, ${s.pts} pts<br>${s.w} wins, ${s.pod} podiums, ${s.pol} poles<br>Click to open</div></div>`).join('');
  $$('#beat .bcol').forEach(c => { c.addEventListener('click', () => pickSeason(+c.dataset.i)); c.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickSeason(+c.dataset.i); } }); });
  $$('#metricSeg button').forEach(b => b.addEventListener('click', () => { $$('#metricSeg button').forEach(x => x.classList.toggle('on', x === b)); A.click(0.3); setMetric(b.dataset.m, true); }));
  $$('#viewSeg button').forEach(b => b.addEventListener('click', () => { $$('#viewSeg button').forEach(x => x.classList.toggle('on', x === b)); A.click(0.3); const heat = b.dataset.v === 'heat'; $('#heat').hidden = !heat; $('#beat').style.display = heat ? 'none' : ''; $('.legend').style.visibility = heat ? 'hidden' : ''; $('#metricSeg').style.visibility = heat ? 'hidden' : ''; $('#beatTitle').textContent = heat ? 'Every season, every measure' : METRICS.find(m => m.k === metric).t; if (heat) playHeat(); else playBars(); }));
  $('#replayBtn').addEventListener('click', () => { A.click(0.3); if ($('#heat').hidden) playBars(); else playHeat(); });
  buildHeat(); setMetric('w', false); pickSeason(SEASONS.length - 1, true);
  $('#asof').textContent = `Figures are ${CAREER.asOf}. Sources: Formula 1, Wikipedia, RacingNews365. Full list in chapter 25.`;
}

// ---------- Season explorer ----------
const METRICS = [
  { k: 'w', l: 'Wins', t: 'Wins by season' }, { k: 'pod', l: 'Podiums', t: 'Podiums by season' }, { k: 'pol', l: 'Poles', t: 'Pole positions by season' },
  { k: 'pts', l: 'Points', t: 'Points by season' }, { k: 'pos', l: 'Position', t: 'Championship position by season' }
];
let metric = 'w', selected = SEASONS.length - 1;
function val(s, k) { return k === 'pos' ? 13 - s.pos : s[k]; }
function lab(s, k) { return k === 'pos' ? 'P' + s.pos : (k === 'pts' ? String(s.pts) : String(s[k])); }
function setMetric(k, animate) {
  metric = k; const m = METRICS.find(x => x.k === k); $('#beatTitle').textContent = m.t;
  const max = Math.max(...SEASONS.map(s => val(s, k)));
  $$('#beat .bcol').forEach((c, i) => { const s = SEASONS[i]; const h = Math.max(2, val(s, k) / max * 88); const bar = c.querySelector('.bar'); c.querySelector('.w').textContent = lab(s, k);
    if (animate) gsap.to(bar, { height: h + '%', duration: 0.8, ease: 'power3.inOut', delay: i * 0.03 }); else bar.style.height = h + '%'; });
}
function playBars() {
  gsap.set('#beat .bar', { scaleY: 0 }); gsap.set('#beat .w', { opacity: 0 });
  $$('#beat .bcol').forEach((c, i) => {
    const s = SEASONS[i], bar = c.querySelector('.bar'), w = c.querySelector('.w'); const t = i * 0.32;
    gsap.to(bar, { scaleY: 1, duration: 0.9, ease: 'power3.out', delay: t });
    const o = { v: 0 }; const target = metric === 'pos' ? s.pos : s[metric];
    gsap.to(w, { opacity: 1, duration: 0.2, delay: t });
    gsap.to(o, { v: target, duration: 0.9, delay: t, ease: 'power2.out', onUpdate: () => { w.textContent = metric === 'pos' ? 'P' + Math.max(1, Math.round(o.v)) : (metric === 'pts' && target % 1 ? o.v.toFixed(1) : Math.round(o.v)); }, onComplete: () => { w.textContent = lab(s, metric); if (s.pos === 1) A.click(0.25); } });
  });
}
function playHeat() {
  const cells = $$('#heat td'); gsap.set(cells, { opacity: 0, scale: 0.4 });
  cells.forEach((td, k) => { const col = +td.dataset.i, row = Math.floor(k / SEASONS.length); gsap.to(td, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)', delay: col * 0.16 + row * 0.07 }); });
}
function buildHeat() {
  const rows = [['Wins', 'w'], ['Podiums', 'pod'], ['Poles', 'pol'], ['Points', 'pts'], ['Position', 'pos']];
  let html = '<table><thead><tr><th></th>' + SEASONS.map(s => `<th>${s.y}</th>`).join('') + '</tr></thead><tbody>';
  rows.forEach(([name, k]) => {
    const vals = SEASONS.map(s => val(s, k)); const mx = Math.max(...vals), mn = Math.min(...vals);
    html += `<tr><th class="r">${name}</th>` + SEASONS.map((s, i) => { const t = (val(s, k) - mn) / ((mx - mn) || 1); const col = s.pos === 1 && k === 'pos' ? `rgba(212,166,74,${0.25 + t * 0.75})` : `rgba(${Math.round(60 + 165 * t)},${Math.round(18 + 10 * t)},${Math.round(28 + 10 * t)},${0.25 + t * 0.75})`; return `<td data-i="${i}" style="background:${col}" title="${s.y} ${name}: ${lab(s, k)}">${lab(s, k)}</td>`; }).join('') + '</tr>';
  });
  html += '</tbody></table><p class="note">Darker red means lower, brighter means higher. Click any cell to open that season.</p>';
  $('#heat').innerHTML = html;
  $$('#heat td').forEach(td => td.addEventListener('click', () => pickSeason(+td.dataset.i)));
}
function carsFor(y) { return CARS.filter(c => c.y === String(y)); }
function pickSeason(i, quiet) {
  selected = i; const s = SEASONS[i]; const cars = carsFor(s.y); const car = cars[cars.length - 1];
  $$('#beat .bcol').forEach((c, k) => c.classList.toggle('sel', k === i)); $$('#heat td').forEach(td => td.classList.toggle('sel', +td.dataset.i === i));
  $('#seasonCard').innerHTML = `<div class="sc-img"><img src="assets/img/${car.id}.webp" alt="${car.name}">${s.pos === 1 ? '<span class="badge">WORLD CHAMPION</span>' : ''}</div>
    <div class="sc-body"><div class="yy">${s.y}</div><div class="tm">${s.team}</div><p class="nt">${car.note}</p>
    <div class="sc-kpis"><div><b>P${s.pos}</b><span>Position</span></div><div><b>${s.pts}</b><span>Points</span></div><div><b>${s.w}</b><span>Wins</span></div><div><b>${s.pod}</b><span>Podiums</span></div><div><b>${s.pol}</b><span>Poles</span></div></div>
    <div class="sc-cars">Car: ${cars.map(c => `${c.name} (${c.pu})`).join(' then ')}</div></div>`;
  if (!quiet) { A.click(0.4); gsap.fromTo('#seasonCard .sc-img img', { scale: 1.12, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.8, ease: 'power3.out' }); gsap.fromTo('#seasonCard .sc-body > *', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06 }); const r = $('#seasonCard').getBoundingClientRect(); if (r.top > innerHeight * 0.8 || r.bottom < 0) $('#seasonCard').scrollIntoView({ behavior: 'smooth', block: 'center' }); }
}

// Chapter grading: each section sets the colour of the whole screen as it enters
const GR = { forge: 'radial-gradient(ellipse at 50% 30%, #ff7a2a, transparent 60%)', garage: 'radial-gradient(ellipse at 50% 30%, #3a8ac0, transparent 60%)', identity: 'radial-gradient(ellipse at 50% 0%, #d4a64a, transparent 60%)', vault: 'radial-gradient(ellipse at 50% 0%, #ffb070, transparent 55%)', about: 'radial-gradient(ellipse at 30% 20%, #d4a64a, transparent 60%)', home: 'radial-gradient(ellipse at 70% 40%, #ff8a3a, transparent 60%)', career: 'radial-gradient(ellipse at 50% 0%, #2a4a7a, transparent 60%)', index: 'radial-gradient(ellipse at 50% 100%, #8a0d0d, transparent 60%)' };
function grades() {
  $$('[data-grade]').forEach(sec => ST.create({ trigger: sec, start: 'top 55%', end: 'bottom 45%', onToggle: self => { if (self.isActive) { $('#siteGrade').style.setProperty('--g', GR[sec.dataset.grade]); const ch = CHAPTERS.find(c => c.id === sec.id); const ch2 = ch || CHAPTERS.find(c => c.id === 'home'); if (ch2) { $('#railN').textContent = ch2.n; $('#railT').textContent = ch2.t; setActive(ch2.id); } } } }));
  ST.create({ start: 0, end: 'max', onUpdate: s => $('#rail').style.setProperty('--p', (s.progress * 100).toFixed(1) + '%') });
}

function reveals() {
  // stats count up
  ST.create({ trigger: '#stats', start: 'top 80%', once: true, onEnter: () => {
    $$('.stat').forEach((el, i) => setTimeout(() => el.classList.add('in'), i * 120));
    $$('#stats b').forEach((b, i) => { const o = { v: 0 }; gsap.to(o, { v: +b.dataset.to, duration: 1.8, delay: i * 0.12, ease: 'power3.out', onUpdate: () => { b.textContent = Math.round(o.v); } }); });
    A.hit(0.25);
  } });
  ST.create({ trigger: '#beat', start: 'top 80%', once: true, onEnter: () => {
    playBars(); gsap.fromTo('#seasonCard', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, delay: 0.8 });
  } });
  $$('[data-r="rise"]').forEach(el => gsap.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  $$('[data-r="mask"]').forEach(el => gsap.fromTo(el, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: 'power3.inOut', scrollTrigger: { trigger: el, start: 'top 85%' } }));
  gsap.fromTo('#strip .ch', { opacity: 0, y: 60 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.05, ease: 'power3.out', scrollTrigger: { trigger: '#strip', start: 'top 85%' } });
  // hero parallax on scroll and pointer
  gsap.to('.home-portrait', { yPercent: 10, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.home-copy', { yPercent: -12, opacity: 0.2, ease: 'none', scrollTrigger: { trigger: '#home', start: 'top top', end: 'bottom top', scrub: true } });
  addEventListener('pointermove', e => { const x = e.clientX / innerWidth - 0.5, y = e.clientY / innerHeight - 0.5; gsap.to('.home-portrait', { x: x * -18, duration: 1.2, ease: 'power2.out' }); gsap.to('.home-bg', { x: x * 30, y: y * 20, duration: 1.6, ease: 'power2.out' }); });
}

function heroIn(fromFilm) {
  const tl = gsap.timeline();
  tl.fromTo('.home-bg', { opacity: 0 }, { opacity: 1, duration: 1.4 }, 0)
    .fromTo('.home-portrait', { opacity: 0, x: 60, filter: 'brightness(.3)' }, { opacity: 1, x: 0, filter: 'brightness(1)', duration: 1.6, ease: 'power3.out' }, 0.2)
    .fromTo('#homeKick', { opacity: 0, letterSpacing: '.6em' }, { opacity: 1, letterSpacing: '.26em', duration: 1.2, ease: 'power3.out' }, 0.4)
    .fromTo('.home-title .ln > span', { yPercent: 110 }, { yPercent: 0, duration: 1.1, stagger: 0.12, ease: 'power4.out' }, 0.5)
    .fromTo('.home-sub', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 1 }, 1.1)
    .fromTo('.home-cta .nb', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1 }, 1.4)
    .fromTo('.num-badge', { opacity: 0 }, { opacity: 1, duration: 1 }, 1.2)
    .fromTo('.cue', { opacity: 0 }, { opacity: 1, duration: 1 }, 2);
  if (fromFilm) A.boom(0.5);
  // number morph 33 > 1 > 3
  const seq = [['33', '2015 to 2021'], ['1', '2022 to 2025'], ['3', '2026 onward']]; let k = 2;
  clearInterval(heroIn.h); heroIn.h = setInterval(() => { k = (k + 1) % 3; const b = $('.num-badge b'), s = $('.num-badge span'); gsap.fromTo(b, { opacity: 0, scale: 1.2 }, { opacity: 1, scale: 1, duration: 0.6, ease: 'power3.out' }); b.textContent = seq[k][0]; s.textContent = 'RACE NUMBER | ' + seq[k][1]; }, 2600);
}

// ---------- Screens: one chapter at a time ----------
let current = null;
const LIVE = () => CHAPTERS.filter(c => c.live && c.id !== 'film');
function screenOf(id) { return document.getElementById('scr-' + id); }
function makeScreens() {
  const box = $('#screens');
  const home = document.createElement('div'); home.className = 'screen'; home.id = 'scr-home';
  ['home', 'about', 'career', 'index'].forEach(id => home.appendChild(document.getElementById(id))); home.appendChild($('.foot'));
  box.appendChild(home);
  $$('#acts > section').forEach(sec => { const d = document.createElement('div'); d.className = 'screen'; d.id = 'scr-' + sec.id; d.appendChild(sec); box.appendChild(d); });
  $$('.screen').forEach(scr => {
    const id = scr.id.slice(4); const L = LIVE(); const i = L.findIndex(c => c.id === id); if (i < 0) return;
    const prev = L[i - 1], next = L[i + 1];
    scr.insertAdjacentHTML('beforeend', `<nav class="pn-bar wrap">${prev ? `<button class="pn-b" data-go="${prev.id}"><small>PREVIOUS</small><b>${prev.n} ${prev.t}</b></button>` : '<span></span>'}${next ? `<button class="pn-b nx" data-go="${next.id}"><small>NEXT CORNER &rsaquo;</small><b>${next.n} ${next.t}</b></button>` : '<span></span>'}</nav>`);
  });
  $$('.pn-b').forEach(b => b.addEventListener('click', () => { location.hash = b.dataset.go; }));
}
function show(id) {
  const scr = screenOf(id) || screenOf('home'); id = scr.id.slice(4);
  if (current === id) { scrollTo(0, 0); return; }
  const first = current === null; const prev = current; current = id;
  if (!first) { A.hushAll(); dispatchEvent(new Event('forged:silence')); }
  const swap = () => {
    $$('.screen').forEach(x => x.classList.toggle('on', x === scr)); scrollTo(0, 0); ST.refresh();
    const ch = CHAPTERS.find(c => c.id === id); if (ch) { $('#railN').textContent = ch.n; $('#railT').textContent = ch.t; setActive(id); }
    const g = scr.querySelector('[data-grade]')?.dataset.grade || id; if (GR[g]) $('#siteGrade').style.setProperty('--g', GR[g]);
    gsap.fromTo(scr, { opacity: 0, scale: 1.03 }, { opacity: 1, scale: 1, duration: 0.9, ease: 'power2.out', clearProps: 'transform,scale' });
    if (id === 'home' && prev !== null) heroIn(false);
    ENTER[id]?.(); revealMoment(id); boardEnter(id); revealNudge(id); if (id === 'home') revealHome();
  };
  if (first) return swap();
  const cc = CHAPTERS.find(c => c.id === id), idx = Math.max(0, CHAPTERS.indexOf(cc)); $('#chN').textContent = cc?.n || ''; $('#chT').textContent = cc?.t || '';
  gsap.killTweensOf(['#wipe', '#chCard', '#chCard h2', '#chCard i']); gsap.set('#chCard', { clearProps: 'clipPath,transform,filter' });
  // every chapter enters with its own lens move
  const FX = {
    forge: 'rack', licence: 'whipR', critics: 'dutch', rain: 'rain', garage: 'shutter', identity: 'iris', vault: 'zoom', s2021: 'whipL', s2022: 'shutterV', s2023: 'iris', s2024: 'rain', s2025: 'dutch', s2026: 'whipR',
    grid: 'shutter', atlas: 'crane', sim: 'zoom', voices: 'rack', mates: 'split', beyond: 'whipL', intel: 'iris', regs: 'shutterV', glossary: 'zoom', learn: 'rack', refs: 'crane', home: 'crane', film: 'zoom' };
  const fx = FX[id] || ['whipR', 'iris', 'shutter', 'zoom'][idx % 4];
  const IN = {
    whipR: [{ clipPath: 'inset(0 0 0 100%)' }, { clipPath: 'inset(0 0 0 0%)', ease: 'power4.inOut' }], whipL: [{ clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', ease: 'power4.inOut' }],
    iris: [{ clipPath: 'circle(0% at 50% 50%)' }, { clipPath: 'circle(75% at 50% 50%)', ease: 'power3.in' }], shutter: [{ clipPath: 'inset(50% 0 50% 0)' }, { clipPath: 'inset(0% 0 0% 0)', ease: 'power3.inOut' }],
    shutterV: [{ clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', ease: 'power3.inOut' }], zoom: [{ scale: 1.5, opacity: 0 }, { scale: 1, opacity: 1, ease: 'power3.out' }],
    rack: [{ opacity: 0, filter: 'blur(24px)' }, { opacity: 1, filter: 'blur(0px)', ease: 'power2.out' }], dutch: [{ rotate: -7, scale: 1.25, opacity: 0 }, { rotate: 0, scale: 1, opacity: 1, ease: 'power3.out' }],
    rain: [{ clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)' }, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', ease: 'power2.in' }], crane: [{ yPercent: -100 }, { yPercent: 0, ease: 'power3.inOut' }],
    split: [{ clipPath: 'polygon(0 0, 0 0, 0 100%, 0 100%)' }, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', ease: 'power4.inOut' }] };
  const [f0, f1] = IN[fx];
  A.zoopReal(0.45, 1.0, fx === 'whipL' ? -1 : 1); if (fx === 'rain') { const st = A.rain?.(0.08); setTimeout(() => st?.(), 1400); }
  gsap.timeline().set('#chCard', { opacity: 1 }).fromTo('#chCard', f0, { ...f1, duration: 0.45 }, 0)
    .fromTo('#chCard h2', { y: 20, letterSpacing: '0.25em', opacity: 0 }, { y: 0, letterSpacing: '0.02em', opacity: 1, duration: 0.45, ease: 'power3.out' }, 0.25)
    .fromTo('#chCard i', { scaleX: 0 }, { scaleX: 1, duration: 0.4, ease: 'power2.out' }, 0.35)
    .call(swap, null, 0.5).to('#chCard', { opacity: 0, duration: 0.4, ease: 'power2.inOut' }, 1.0).set('#chCard', { clearProps: 'clipPath,transform,filter' }, 1.42);
}
document.addEventListener('visibilitychange', () => { if (document.hidden) A.sleep(); else A.wake(); });
addEventListener('hashchange', () => { if (document.documentElement.classList.contains('site-on')) show(location.hash.slice(1) || 'home'); });

let built = false;
export function enterSite(fromFilm = false) {
  document.documentElement.classList.add('site-on');
  if (!built) {
    built = true; buildActs(document.getElementById('acts')); makeScreens(); buildStrip(); buildTabs(); buildCareer(); placeMoments(); initBoard(CHAPTERS); buildRecs(CHAPTERS); initTry(CHAPTERS);
    $('#menuBtn').addEventListener('click', openMenu); $('#menuX').addEventListener('click', closeMenu);
    addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
    $('#filmBtn').addEventListener('click', () => window.replayFilm?.());
    $('#heroFilm').addEventListener('click', () => window.replayFilm?.());
    $('#heroBegin').addEventListener('click', () => { A.click(0.4); location.hash = 'forge'; });
    $('#sndBtn').addEventListener('click', e => { A.setMuted(!A.isMuted()); e.currentTarget.textContent = A.isMuted() ? 'SOUND OFF' : 'SOUND ON'; });
    requestAnimationFrame(() => { grades(); reveals(); ST.refresh(); });
  }
  current = null; show(location.hash.slice(1) || 'home'); scrollTo(0, 0); if ((location.hash.slice(1) || 'home') === 'home') heroIn(fromFilm);
  try { localStorage.setItem('forged_seen', '1'); } catch (e) {}
}
window.enterSite = enterSite;
