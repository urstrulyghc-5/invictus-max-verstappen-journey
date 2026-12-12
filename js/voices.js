// FORGED | Chapter 18: Voice in the Helmet. Team radio moments, words as published by the press. Text only: the audio belongs to Formula 1.
import * as A from './audio.js';
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const MOM = [
  { k: 'ad21', when: 'Abu Dhabi 2021', title: 'The last lap', ctx: 'Level on points with Hamilton. A late safety car, fresh soft tyres, one lap to go. The pass at turn five. The flag.', lines: [['HORNER', 'Max Verstappen, you are the world champion!'], ['', 'He screams inside the helmet. A first World Championship.']], col: '#3671c6' },
  { k: 'ad25', when: 'Abu Dhabi 2025', title: 'Head held high', ctx: 'He won the final race from pole, but Norris finished third and took the title by two points.', lines: [['GP', 'You can be proud of that mate, hold your head up high.'], ['MAX', 'We showed them one final time who\'s boss.'], ['', 'He thanked Honda for all their years together.']], col: '#ffd479' },
  { k: 'mx26', when: 'Mexico City 2026', title: 'Magic Mexico', ctx: 'From fifth on the grid. Ferrari fought itself at the start, Red Bull jumped Leclerc in the pits, and Hamilton chased him to the flag.', lines: [['RED BULL', 'We basically need one of your magic Mexico stints here.'], ['', 'He held off Hamilton\'s Ferrari. His sixth Mexico win. Afterwards he joked it should be called the Maxico Grand Prix.']], col: '#e8002d' },
  { k: 'ad26', when: 'Abu Dhabi 2026', title: 'Eleven years', ctx: 'His last race with race engineer Gianpiero Lambiase, GP, days after losing his uncle Johan. Fifth in the final stint. Then the win, from fourth on the grid, just like their first in Barcelona 2016.', lines: [['GP', 'What a beautiful fairytale, mate. You have just summed up the last 11 years. Thank you very much, my friend.'], ['MAX', 'No, thank you, mate. You gave it everything, as always. So, yeah, thank you. Thank you so much for all those years, mate.']], col: '#d9a8ff' }
];
let cur = 0, run = null, wave = 0, talk = 0;
export function voicesHTML() {
  return `<section class="sec act voices" id="voices"><div class="wrap">
    <div class="kick" data-r="rise">CHAPTER 18 | VOICE IN THE HELMET</div>
    <h2 class="h2" data-r="mask">Four moments<br>on the radio.</h2>
    <p class="lead" data-r="rise">The voice in his ear for eleven years was Gianpiero Lambiase, GP. These are the words, as reported by the press.</p>
    <div class="vo-pick" id="voPick">${MOM.map((m, i) => `<button data-i="${i}" style="--c:${m.col}"><small>${esc(m.when)}</small><b>${esc(m.title)}</b></button>`).join('')}</div>
    <div class="vo" id="vo">
      <div class="vo-top"><div><span class="vo-live"><i></i>TEAM RADIO</span><b id="voWhen"></b></div><button class="nb" id="voReplay">REPLAY</button></div>
      <canvas id="voWave" aria-hidden="true"></canvas>
      <p class="vo-ctx" id="voCtx"></p>
      <div class="vo-lines" id="voLines"></div>
    </div>
    <p class="tw-src">Words as published by Formula1.com, Reuters, RacingNews365, GPblog, ESPN and NL Times. Shown as text; the radio recordings belong to Formula 1.</p>
  </div></section>`;
}
function draw() {
  const cv = $('#voWave'); if (!cv || !cv.offsetParent) { wave = requestAnimationFrame(draw); return; }
  const g = cv.getContext('2d'), dpr = Math.min(2, devicePixelRatio || 1); if (cv.width !== cv.clientWidth * dpr) { cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr; }
  const W = cv.width, H = cv.height, n = 90, bw = W / n, t = performance.now() / 1000; g.clearRect(0, 0, W, H);
  for (let i = 0; i < n; i++) { const a = talk * (0.25 + 0.75 * Math.abs(Math.sin(i * 0.37 + t * 9) * Math.sin(i * 0.11 + t * 3.3))) + 0.04; const h = a * H * 0.9; g.fillStyle = MOM[cur].col; g.globalAlpha = 0.35 + a * 0.65; g.fillRect(i * bw + bw * 0.2, (H - h) / 2, bw * 0.6, h); }
  g.globalAlpha = 1; wave = requestAnimationFrame(draw);
}
function play(i) {
  cur = i; const m = MOM[i]; if (run) run.kill(); A.click(0.35);
  $$('#voPick button').forEach((b, k) => b.classList.toggle('on', k === i));
  $('#voWhen').textContent = m.when; $('#voCtx').textContent = m.ctx; $('#vo').style.setProperty('--c', m.col);
  $('#voLines').innerHTML = m.lines.map(([who, s]) => `<div class="vl ${who ? '' : 'nar'}">${who ? `<small>${esc(who)}</small>` : ''}<p data-t="${esc(s)}"></p></div>`).join('');
  run = gsap.timeline(); run.fromTo('#voCtx', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6 });
  $$('#voLines .vl').forEach(el => {
    const p = el.querySelector('p'), txt = p.dataset.t, spoken = !el.classList.contains('nar'); const o = { n: 0 };
    run.call(() => { if (spoken) { A.beep?.(1400, 0.06, 0.08); A.staticBurst?.(0.15, 0.06); } }).fromTo(el, { opacity: 0, x: -20 }, { opacity: 1, x: 0, duration: 0.35 })
      .to(o, { n: txt.length, duration: Math.max(1, txt.length / (spoken ? 22 : 40)), ease: 'none', onStart: () => { talk = spoken ? 1 : 0.15; }, onUpdate: () => { p.textContent = txt.slice(0, Math.round(o.n)); }, onComplete: () => { talk = 0; } })
      .to({}, { duration: 0.7 });
  });
  if (i === 0) run.call(() => { A.crowd?.(3, 0.2); });
}
export function initVoices() { $$('#voPick button').forEach(b => b.addEventListener('click', () => play(+b.dataset.i))); $('#voReplay').addEventListener('click', () => play(cur)); }
export function enterVoices() { cancelAnimationFrame(wave); draw(); gsap.fromTo('#voPick button', { opacity: 0, y: 24 }, { opacity: 1, y: 0, stagger: 0.1, duration: 0.5 }); setTimeout(() => play(cur), 500); }
