// FORGED | Chapter 21: Driver Intelligence. The championship tower (official final standings 2016 to 2026, Jolpica F1)
// in the style of a broadcast graphic, plus Max against the best.
import * as A from './audio.js';
import { diHTML, enterDI } from './di.js';
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const TEAM = [['Red Bull', '#3671c6'], ['Mercedes', '#27f4d2'], ['Ferrari', '#e8002d'], ['McLaren', '#ff8000'], ['Aston', '#229971'], ['Alpine', '#ff87bc'], ['Renault', '#ffd800'], ['Williams', '#64c4ff'], ['Haas', '#b6babd'], ['Sauber', '#52e252'], ['Alfa', '#b12039'], ['Toro Rosso', '#469bff'], ['AlphaTauri', '#5e8faa'], ['RB F1', '#6692ff'], ['Racing Bulls', '#6692ff'], ['Force India', '#f596c8'], ['Racing Point', '#f596c8'], ['Cadillac', '#c9a227'], ['Audi', '#bb0a30'], ['Manor', '#e10600']];
const col = t => (TEAM.find(([k]) => t.includes(k)) || [0, '#8a96a6'])[1];
const NOTE = { 2016: 'Promoted to Red Bull after four races. Won on his debut for the team.', 2017: 'Speed, and too many retirements. Two wins.', 2018: 'A hard start, a strong finish. Fourth.', 2019: 'Honda power. Three wins, third overall.', 2020: 'Mercedes dominant. Best of the rest.', 2021: 'Champion by eight points, on the last lap.', 2022: 'Champion with 15 wins.', 2023: 'Champion by 290 points. 19 wins.', 2024: 'Champion for the fourth time.', 2025: 'Two points short of a fifth title.', 2026: 'From nowhere to runner-up. Five wins in the last eight races.' };
let S = null, C = null, year = 2021, mode = 'd';

export function intelHTML() {
  return `<section class="sec act intel" id="intel"><div class="wrap">
    <div class="kick" data-r="rise">CHAPTER 21 | DRIVER INTELLIGENCE</div>
    <h2 class="h2" data-r="mask">Where he<br>stands.</h2>
    <p class="lead" data-r="rise">Every final championship table since he joined Red Bull, then Max measured against the champions, 360 degrees.</p>
    <div class="seg tw-mode" id="twMode"><button class="on" data-m="d">Drivers</button><button data-m="c">Constructors</button></div>
    <div class="tw-years" id="twYears">${Array.from({ length: 11 }, (_, i) => 2016 + i).map(y => `<button data-y="${y}">${y}</button>`).join('')}</div>
    <div class="tower" id="tower">
      <div class="tw-head"><div class="tw-logo"><i></i><b id="twTitle">DRIVERS' CHAMPIONSHIP</b></div><span id="twMeta"></span></div>
      <div class="tw-rows" id="twRows"></div>
      <div class="tw-foot"><b id="twMaxP"></b><span id="twNote"></span></div>
    </div>
    <p class="tw-src">Official final standings. Source: Jolpica F1 (Ergast archive).</p>
    ${diHTML()}
  </div></section>`;
}
function row(r, i, lead) {
  const me = r.id === 'max_verstappen', last = r.n.split(' ').slice(-1)[0].toUpperCase(), first = r.n.split(' ').slice(0, -1).join(' ');
  const gap = i === 0 ? 'LEADER' : '-' + (lead - r.pts).toLocaleString('en', { maximumFractionDigits: 1 });
  return `<div class="tw-r ${me ? 'me' : ''}" data-id="${r.id}" style="--tc:${col(r.t)}"><span class="tw-p">${i + 1}</span><i class="tw-c"></i><div class="tw-n"><small>${esc(first)}</small><b>${esc(last)}</b></div><span class="tw-t" style="color:${col(r.t)}">${esc(r.t)}</span><span class="tw-w">${r.w ? r.w + ' W' : ''}</span><span class="tw-pts" data-to="${r.pts}">${r.pts}</span><span class="tw-g">${gap}</span></div>`;
}
function crow(r, i, lead) {
  const me = r.id === 'red_bull'; const gap = i === 0 ? 'LEADER' : '-' + (lead - r.pts).toLocaleString('en', { maximumFractionDigits: 1 });
  return `<div class="tw-r ${me ? 'me' : ''}" data-id="${r.id}" style="--tc:${col(r.n)}"><span class="tw-p">${i + 1}</span><i class="tw-c"></i><div class="tw-n"><small>${esc(r.nat)}</small><b style="color:${me ? '#ffd479' : col(r.n)}">${esc(r.n.toUpperCase())}</b></div><span class="tw-t"></span><span class="tw-w">${r.w ? r.w + ' W' : ''}</span><span class="tw-pts" data-to="${r.pts}">${r.pts}</span><span class="tw-g">${gap}</span></div>`;
}
function show(y, first) {
  if (mode === 'c') return showC(y, first);
  year = y; const L = S[y], top = L.slice(0, 10); const mi = L.findIndex(r => r.id === 'max_verstappen'); const rows = mi >= 10 ? top.concat([L[mi]]) : top;
  $$('#twYears button').forEach(b => b.classList.toggle('on', +b.dataset.y === y)); A.click(0.3);
  const old = {}; $$('#twRows .tw-r').forEach(e => old[e.dataset.id] = e.getBoundingClientRect().top);
  $('#twRows').innerHTML = rows.map((r, i) => row(r, mi >= 10 && i === 10 ? mi : i, L[0].pts)).join('');
  $('#twTitle').textContent = "DRIVERS' CHAMPIONSHIP"; $('#twMeta').textContent = `${y} | FINAL STANDINGS`;
  const me = L[mi]; $('#twMaxP').textContent = `P${mi + 1}`; $('#twNote').textContent = NOTE[y] || '';
  const els = $$('#twRows .tw-r');
  els.forEach((e, i) => {
    const o = old[e.dataset.id]; const n = e.getBoundingClientRect().top;
    if (!first && o !== undefined) gsap.fromTo(e, { y: o - n }, { y: 0, duration: 0.9, ease: 'power3.inOut', delay: i * 0.02 });
    else { const d = 0.35 + 0.16 * i; gsap.fromTo(e, { opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0% 0 0)', duration: 0.75, delay: d, ease: 'power3.inOut' });
      gsap.fromTo(e.querySelector('.tw-c'), { scaleY: 0 }, { scaleY: 1, duration: 0.4, delay: d, ease: 'power2.out' });
      gsap.fromTo(e.querySelectorAll('.tw-n, .tw-t, .tw-w, .tw-g'), { opacity: 0, x: 24 }, { opacity: 1, x: 0, duration: 0.5, stagger: 0.05, delay: d + 0.3, ease: 'power3.out' });
      gsap.fromTo(e, { '--sh': '-30%' }, { '--sh': '130%', duration: 0.9, delay: d + 0.2, ease: 'power2.inOut' }); }
    const p = e.querySelector('.tw-pts'), to = +p.dataset.to, o2 = { v: 0 }; gsap.to(o2, { v: to, duration: 1.4, delay: first ? 0.6 + 0.16 * i : 0.1, ease: 'power2.out', onUpdate: () => { p.textContent = to % 1 ? o2.v.toFixed(1) : Math.round(o2.v); } });
  });
  if (first) gsap.fromTo('.tw-head', { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 0.7, ease: 'power3.inOut' });
  gsap.fromTo('#twRows .tw-r.me', { boxShadow: '0 0 0 0 rgba(255,212,121,0)' }, { boxShadow: '0 0 0 2px rgba(255,212,121,.9)', duration: 0.6, delay: first ? 0.6 + 0.16 * rows.length : 1 });
  gsap.fromTo('.tw-foot > *', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, delay: 0.9 });
}
function showC(y, first) {
  year = y; const L = C[y]; const ri = L.findIndex(r => r.id === 'red_bull');
  $$('#twYears button').forEach(b => b.classList.toggle('on', +b.dataset.y === y)); A.click(0.3);
  $('#twTitle').textContent = "CONSTRUCTORS' CHAMPIONSHIP"; $('#twMeta').textContent = `${y} | FINAL STANDINGS`;
  $('#twRows').innerHTML = L.map((r, i) => crow(r, i, L[0].pts)).join('');
  $('#twMaxP').textContent = `P${ri + 1}`; $('#twNote').textContent = `Red Bull Racing, with ${L[ri].pts.toLocaleString('en')} points${L[ri].w ? ' and ' + L[ri].w + ' wins' : ''}.`;
  $$('#twRows .tw-r').forEach((e, i) => { const d = 0.2 + 0.14 * i;
    gsap.fromTo(e, { opacity: 0, clipPath: 'inset(0 100% 0 0)' }, { opacity: 1, clipPath: 'inset(0 0% 0 0)', duration: 0.7, delay: d, ease: 'power3.inOut' });
    const p = e.querySelector('.tw-pts'), to = +p.dataset.to, o2 = { v: 0 }; gsap.to(o2, { v: to, duration: 1.3, delay: d + 0.2, ease: 'power2.out', onUpdate: () => { p.textContent = to % 1 ? o2.v.toFixed(1) : Math.round(o2.v); } }); });
  gsap.fromTo('.tw-foot > *', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.1, delay: 1.2 });
}
export async function enterIntel() {
  if (!S) { S = await (await fetch('data/standings.json')).json(); C = await (await fetch('data/cstandings.json')).json();
    $$('#twMode button').forEach(b => b.addEventListener('click', () => { mode = b.dataset.m; $$('#twMode button').forEach(x => x.classList.toggle('on', x === b)); show(year, true); })); $$('#twYears button').forEach(b => b.addEventListener('click', () => show(+b.dataset.y))); }
  show(year, true); enterDI();
  gsap.fromTo('#twYears button', { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.04 });
}
