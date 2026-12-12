// FORGED | Knowledge check at the end of chapters, and the Pit Board that keeps suggesting where to go next.
import * as A from './audio.js';
import { EXP, tried, goExp } from './tryit.js';
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem('forged_' + k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem('forged_' + k, JSON.stringify(v)); } catch (e) {} } };

// Every answer below is stated, with its source, somewhere in the chapters.
const Q = {
  forge: [['How old was Max when he started karting?', ['4', '7', '10'], 0, 'He began in Minimax karts in Belgium at age 4, with his father Jos as coach.'],
    ['At what age did he become KZ World Champion?', ['13', '15', '17'], 1, 'He won the KZ World Championship in 2013, aged 15.']],
  licence: [['How old was he at his Formula 1 debut in Australia 2015?', ['17', '18', '19'], 0, 'He started his first Grand Prix at 17, before he had a road licence.'],
    ['Where did he win on his first race for Red Bull?', ['Monaco 2016', 'Spain 2016', 'Austria 2016'], 1, 'Spain 2016: first race for the team, first win, aged 18.']],
  rain: [['In Brazil 2016, where was he with 16 laps left?', ['5th', '9th', '14th'], 2, 'A late tyre gamble dropped him to 14th. He finished third.'],
    ['From which grid slot did he win Brazil 2024?', ['17th', '10th', '4th'], 0, 'From 17th on the grid, in the rain. The win that decided the title.']],
  garage: [['How many Formula 1 cars did he race from 2015 to 2026?', ['12', '13', '14'], 1, 'Thirteen: two in 2016, when he moved from Toro Rosso to Red Bull.'],
    ['Which car won a record 15 races in one season?', ['RB16B', 'RB18', 'RB20'], 1, 'The RB18 of 2022.']],
  s2021: [['By how many points did he win the 2021 title?', ['2', '8', '14'], 1, '395.5 to 387.5 over Lewis Hamilton, decided on the last lap.']],
  s2023: [['How many of the 22 races did he win in 2023?', ['15', '17', '19'], 2, '19 wins from 22 races.']],
  s2025: [['By how many points did he miss the 2025 title?', ['2', '8', '21'], 0, 'Lando Norris won it by two points.']],
  s2026: [['Who won the 2026 drivers’ title?', ['Oscar Piastri', 'Kimi Antonelli', 'Max Verstappen'], 1, 'Kimi Antonelli of Mercedes, 101 points ahead of Max in second.']],
  grid: [['How many places did he gain in Brazil 2024?', ['10', '16', '19'], 1, 'From 17th to the win: 16 places.']],
  atlas: [['Which venues have given him the most wins?', ['Spa and Zandvoort', 'Mexico City and Yas Marina', 'Monza and Suzuka'], 1, 'Six wins each at Mexico City and Yas Marina.']],
  mates: [['Which team-mate shared the most races with him?', ['Daniel Ricciardo', 'Sergio Perez', 'Yuki Tsunoda'], 1, 'Sergio Perez: 90 races together, 2021 to 2024.'],
    ['Who was his race engineer from May 2016 to the end of 2026?', ['Gianpiero Lambiase', 'Christian Horner', 'Laurent Mekies'], 0, 'GP Lambiase, who moves to McLaren as chief racing officer.']],
  voices: [['Who told him "you are the world champion" on the radio in 2021?', ['Gianpiero Lambiase', 'Christian Horner', 'Helmut Marko'], 1, 'Christian Horner, on the cool-down lap in Abu Dhabi.']],
  regs: [['What does DRS stand for?', ['Downforce Reduction Setting', 'Drag Reduction System', 'Direct Rear Stall'], 1, 'Drag Reduction System: the flap opens to cut drag on the straights. Used from 2011 to 2025.']],
  intel: [['How many drivers’ titles has he won?', ['3', '4', '5'], 1, 'Four: 2021, 2022, 2023 and 2024.']],
  beyond: [['Under which alias did he test at the Nordschleife in 2025?', ['Franz Hermann', 'Max Emilian', 'Jos Junior'], 0, 'Franz Hermann, in an Emil Frey Ferrari 296 GT3.']]
};
const TOTAL = Object.values(Q).reduce((s, a) => s + a.length, 0);

function box(id) {
  return `<div class="qz" data-c="${id}"><div class="qz-h"><span class="kick">CHECK YOURSELF</span><em class="qz-n"></em></div><div class="qz-body"></div></div>`;
}
function render(el) {
  const id = el.dataset.c, list = Q[id], ans = store.get('quiz', {}); const k = list.findIndex((q, i) => ans[id + i] === undefined);
  const done = list.filter((q, i) => ans[id + i] !== undefined).length; el.querySelector('.qz-n').textContent = `${done} of ${list.length} answered`;
  const body = el.querySelector('.qz-body');
  if (k < 0) { const right = list.filter((q, i) => ans[id + i] === q[2]).length; body.innerHTML = `<p class="qz-done">${right} of ${list.length} right in this chapter. ${score().right} of ${TOTAL} across INVICTUS.</p><div class="qz-btns"><button class="nb qz-card">MAKE MY SCORE CARD</button><button class="nb qz-again">TRY AGAIN</button></div>`;
    body.querySelector('.qz-card').onclick = scoreCard; body.querySelector('.qz-again').onclick = () => { const a = store.get('quiz', {}); list.forEach((q, i) => delete a[id + i]); store.set('quiz', a); render(el); }; return; }
  const q = list[k];
  body.innerHTML = `<h4>${esc(q[0])}</h4><div class="qz-opts">${q[1].map((o, i) => `<button data-i="${i}">${esc(o)}</button>`).join('')}</div><p class="qz-ex"></p>`;
  gsap.fromTo(body.querySelectorAll('h4, .qz-opts button'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.07 });
  body.querySelectorAll('.qz-opts button').forEach(b => b.onclick = () => {
    const i = +b.dataset.i, ok = i === q[2]; const a = store.get('quiz', {}); a[id + k] = i; store.set('quiz', a);
    body.querySelectorAll('.qz-opts button').forEach((x, j) => { x.disabled = true; x.classList.toggle('ok', j === q[2]); x.classList.toggle('no', j === i && !ok); });
    ok ? A.hit?.(0.35) : A.click(0.3);
    const ex = body.querySelector('.qz-ex'); ex.innerHTML = `<b>${ok ? 'Right.' : 'Not this time.'}</b> ${esc(q[3])} <button class="nb qz-next">NEXT</button>`;
    gsap.fromTo(ex, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.4 }); ex.querySelector('.qz-next').onclick = () => render(el);
    board();
  });
}
function score() { const a = store.get('quiz', {}); let right = 0, done = 0; Object.entries(Q).forEach(([id, l]) => l.forEach((q, i) => { if (a[id + i] !== undefined) { done++; if (a[id + i] === q[2]) right++; } })); return { right, done }; }
function scoreCard() {
  const { right, done } = score(); const c = document.createElement('canvas'); c.width = 1080; c.height = 1350; const g = c.getContext('2d');
  const bg = g.createLinearGradient(0, 0, 0, 1350); bg.addColorStop(0, '#0b1a3d'); bg.addColorStop(1, '#07090c'); g.fillStyle = bg; g.fillRect(0, 0, 1080, 1350);
  ['#1e2a5a', '#e0001b', '#ffc906'].forEach((col, i) => { g.fillStyle = col; g.fillRect(i * 360, 0, 360, 16); });
  g.fillStyle = '#fff'; g.textAlign = 'center'; g.font = '900 120px "Big Shoulders Display", sans-serif'; g.fillText('INVICTUS', 540, 260);
  g.font = '600 34px Archivo, sans-serif'; g.fillStyle = '#cfd8e2'; g.fillText('The Max Verstappen Journey', 540, 320); g.font = '700 22px "JetBrains Mono", monospace'; g.fillStyle = '#ffd479'; g.fillText('TOLD IN DATA. FELT IN MOTION.', 540, 370);
  g.font = '900 360px "Big Shoulders Display", sans-serif'; g.fillStyle = '#ffd479'; g.fillText(String(right), 540, 760);
  g.font = '700 48px "JetBrains Mono", monospace'; g.fillStyle = '#fff'; g.fillText(`OUT OF ${TOTAL} QUESTIONS`, 540, 850);
  g.font = '600 34px Archivo, sans-serif'; g.fillStyle = '#9fb3c4'; g.fillText(`${done} answered across ${Object.keys(Q).length} chapters`, 540, 920);
  g.font = '700 30px "JetBrains Mono", monospace'; g.fillStyle = '#ffd479'; g.fillText(right >= TOTAL * 0.8 ? 'PIT WALL LEVEL' : right >= TOTAL * 0.5 ? 'RACE ENGINEER LEVEL' : 'ROOKIE LEVEL', 540, 1040);
  const url = c.toDataURL('image/png'); A.click(0.3);
  let m = $('#qzModal'); if (!m) { document.body.insertAdjacentHTML('beforeend', `<div class="qzm" id="qzModal" role="dialog" aria-label="Your score card"><div class="qzm-in"><img id="qzImg" alt="Your INVICTUS score card"><div class="qzm-b"><a class="nb qzm-save" id="qzSave" download="INVICTUS score card.png">SAVE IMAGE</a><button class="nb" id="qzClose">CLOSE</button></div><p class="qzm-n">On a phone, press and hold the card to save it.</p></div></div>`); m = $('#qzModal');
    $('#qzClose').onclick = () => m.classList.remove('on'); m.addEventListener('click', e => { if (e.target === m) m.classList.remove('on'); }); }
  $('#qzImg').src = url; $('#qzSave').href = url; m.classList.add('on');
  gsap.fromTo('#qzImg', { scale: 0.85, opacity: 0, rotateX: 12 }, { scale: 1, opacity: 1, rotateX: 0, duration: 0.7, ease: 'power3.out' });
}

// ---------------- Pit Board
let CH = [], current = '', pbT = 0;
const NEXT = { home: ['forge', 'garage'], forge: ['licence', 'rain'], licence: ['critics', 's2021'], critics: ['rain', 'grid'], rain: ['grid', 's2024'], garage: ['identity', 'regs'], identity: ['vault', 'garage'], vault: ['identity', 's2021'],
  s2021: ['voices', 's2022'], s2022: ['s2023', 'mates'], s2023: ['intel', 's2024'], s2024: ['rain', 's2025'], s2025: ['s2026', 'intel'], s2026: ['voices', 'beyond'], grid: ['atlas', 'rain'], atlas: ['grid', 'sim'],
  sim: ['beyond', 'regs'], voices: ['mates', 's2021'], mates: ['voices', 'intel'], beyond: ['sim', 'learn'], intel: ['atlas', 'mates'], regs: ['glossary', 'garage'], glossary: ['regs', 'grid'], learn: ['refs', 'forge'], refs: ['home', 'learn'] };
const FACTS = ['He started a Grand Prix at 17, before he could legally drive a road car.', 'Six wins each at Mexico City and Yas Marina, his two strongest venues.', 'In 2023 he won 19 of the 22 races.', 'His 2016 Spain win came on his first race for Red Bull.', 'GP Lambiase was his race engineer from May 2016 to the end of 2026.', 'He won Brazil 2024 from 17th on the grid, in the rain.', 'He lost the 2025 title by two points.', 'He raced a GT3 Ferrari at the Nordschleife under the name Franz Hermann.'];
export function initBoard(chapters) {
  CH = chapters.filter(c => c.live && c.id !== 'home');
  if (false) document.body.insertAdjacentHTML('beforeend', `<aside class="pb" id="pb" aria-label="Pit board"><button class="pb-x" id="pbX" aria-label="Fold the pit board">&#8722;</button><div class="pb-k" id="pbK">PIT BOARD</div><div class="pb-p"><i id="pbBar"></i></div><div class="pb-c" id="pbC"></div><a class="pb-go" id="pbGo"></a><button class="pb-ex" id="pbEx"></button><button class="pb-sc" id="pbSc">MY SCORE CARD</button><p class="pb-f" id="pbF"></p></aside>`);
  if ($('#pb')) $('#pbX').onclick = () => { $('#pb').classList.toggle('min'); store.set('pbmin', $('#pb').classList.contains('min')); };
  if ($('#pb')) { if (store.get('pbmin', false)) $('#pb').classList.add('min');
  $('#pbSc').onclick = scoreCard; addEventListener('forged:tried', board);
  $('#pbK').onclick = () => $('#pb').classList.remove('min'); $('#pb').addEventListener('mouseenter', () => clearTimeout(pbT)); }
  // quiz boxes at the end of each chapter that has questions
  if (false) Object.keys(Q).forEach(id => { const w = document.querySelector(`#${id} > .wrap, #${id} .wrap:last-of-type`); if (w && !w.querySelector('.qz')) { w.insertAdjacentHTML('beforeend', box(id)); render(w.querySelector('.qz')); } });
}
export function boardEnter(id) {
  current = id; const seen = store.get('visited', []); if (!seen.includes(id)) { seen.push(id); store.set('visited', seen); }
  board(); const pb = $('#pb'); if (!pb) return; clearTimeout(pbT);
  if (id === 'home') { pb.classList.add('min', 'hide'); return; } pb.classList.remove('hide');
  if (!store.get('pbmin', false)) { pb.classList.remove('min'); gsap.fromTo(pb, { x: 30, opacity: 0 }, { x: 0, opacity: 1, duration: 0.6, delay: 1.2 }); pbT = setTimeout(() => { if (!pb.matches(':hover')) pb.classList.add('min'); }, 6000);
    const fold = () => { if (scrollY > 400 && !pb.matches(':hover')) { pb.classList.add('min'); removeEventListener('scroll', fold); } }; addEventListener('scroll', fold, { passive: true }); }
}
function board() {
  if (!$('#pb')) return; const seen = store.get('visited', []); const n = CH.filter(c => seen.includes(c.id)).length;
  $('#pbBar').style.width = (n / CH.length * 100) + '%';
  const { right, done } = score();
  $('#pbC').textContent = `${n} of ${CH.length} chapters explored${done ? ` | Quiz ${right}/${done}` : ''}`;
  const opts = (NEXT[current] || []).concat(CH.map(c => c.id)); const nx = opts.find(k => !seen.includes(k) && CH.some(c => c.id === k)) || (NEXT[current] || ['home'])[0];
  const c = CH.find(x => x.id === nx) || CH[0]; const go = $('#pbGo'); go.href = '#' + c.id; go.innerHTML = `<small>${seen.includes(c.id) ? 'GO BACK TO' : 'NEXT ON THE BOARD'}</small><b>${c.n} ${esc(c.t)}</b><span>${esc(c.s)}</span>`;
  const tr = tried(), nx2 = EXP.find(e => !tr.includes(e.k)); const ex = $('#pbEx'); ex.innerHTML = nx2 ? `<small>EXPERIENCES ${tr.length} / ${EXP.length} | TRY</small><b>${nx2.v} ${nx2.t}</b>` : `<small>EXPERIENCES ${EXP.length} / ${EXP.length}</small><b>All tried. Pit wall level.</b>`; ex.onclick = () => nx2 && goExp(nx2);
  $('#pbF').textContent = 'Did you know: ' + FACTS[Math.floor(Math.random() * FACTS.length)];
}
