// FORGED | Chapter 15: Comeback Grid. Every driver's real position on every lap (data: Jolpica F1 / Ergast results archive).
import * as A from './audio.js';
import { teleHTML, initTele, loadTele, revealTele, homeTele } from './telemetry.js';
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const STORY = {
  bra16: { t: 'Brazil 2016', s: 'Rain, red flags, and a late tyre call that dropped him to 14th with 16 laps left. Then he passed car after car.' },
  ger19: { t: 'Germany 2019', s: 'Hockenheim in changing weather. Others crashed out around him. He spun, recovered, and won.' },
  abu21: { t: 'Abu Dhabi 2021', s: 'The title decider. Second for almost the whole race, first on the only lap that mattered.' },
  hun22: { t: 'Hungary 2022', s: 'Tenth on the grid after a power problem in qualifying. A spin on his own. Still the win.' },
  bel22: { t: 'Belgium 2022', s: 'Fourteenth after an engine penalty. Into the lead by lap 12.' },
  mia23: { t: 'Miami 2023', s: 'Ninth on the grid after a mistake in qualifying. First at the flag.' },
  bra24: { t: 'Brazil 2024', s: 'Seventeenth on a soaking grid. The win that decided the fourth title.' },
  mex26: { t: 'Mexico 2026', s: 'Fifth to first at the track where he has won the most.' },
  bra26: { t: 'Brazil 2026', s: 'Twenty-first on the grid. Second at the flag.' },
  abu26: { t: 'Abu Dhabi 2026', s: 'The final race of 2026, decided on lap 57 of 58.' }
};
const TEAM = [['Red Bull', '#3671c6'], ['Mercedes', '#27f4d2'], ['Ferrari', '#e8002d'], ['McLaren', '#ff8000'], ['Aston', '#229971'], ['Alpine', '#ff87bc'], ['Renault', '#ffd800'], ['Williams', '#64c4ff'], ['Haas', '#b6babd'], ['Sauber', '#52e252'], ['Alfa', '#b12039'], ['Toro Rosso', '#469bff'], ['AlphaTauri', '#5e8faa'], ['RB F1', '#6692ff'], ['Racing Bulls', '#6692ff'], ['Force India', '#f596c8'], ['Racing Point', '#f596c8'], ['Cadillac', '#c9a227'], ['Audi', '#bb0a30'], ['Manor', '#e10600'], ['Sauber', '#52e252']];
const teamCol = t => (TEAM.find(([k]) => t.includes(k)) || [0, '#8a96a6'])[1];

let DATA = null, cur = null, tl = null;
export function gridHTML() {
  return `<section class="sec act gridch" id="grid"><div class="wrap">
    <div class="kick" data-r="rise">CHAPTER 15 | COMEBACK GRID</div>
    <h2 class="h2" data-r="mask">Every lap.<br>Every place.</h2>
    <p class="lead" data-r="rise">The real position of every driver on every lap. His line is the bright one.</p>
    <div class="clab"><div class="clab-h"><span class="kick">CIRCUIT LAB</span><em>The real shape of every circuit, drawn from recorded car positions. Where he started, where he finished. Tap one to replay the race.</em></div><div class="clab-row" id="clab"></div></div>
    <div class="gb-pick" id="gbPick"></div>
    <div class="gb">
      <div class="gb-head"><div><b id="gbRace"></b><p id="gbStory"></p></div>
        <div class="gb-now"><div><small>LAP</small><b id="gbLap">0</b><span id="gbOf"></span></div><div><small>MAX</small><b id="gbPos">P-</b></div><div><small>PLACES GAINED</small><b id="gbGain">0</b></div></div></div>
      <svg id="gbSvg" viewBox="0 0 1200 560" preserveAspectRatio="none" aria-label="Lap by lap positions"></svg>
      <div class="gb-ctl"><button class="nb" id="gbPlay">REPLAY</button><input type="range" id="gbScrub" min="0" max="100" value="100" aria-label="Lap"><span class="gb-src">Data: Jolpica F1 (Ergast archive), official lap positions</span></div>
    </div>
    ${teleHTML()}
  </div></section>`;
}
function draw(key) {
  const R = DATA[key]; cur = key; const ids = Object.keys(R.laps).filter(id => R.drivers[id]);
  const N = Math.max(...ids.map(id => Math.max(...Object.keys(R.laps[id]).map(Number)))); const P = Object.keys(R.drivers).length;
  const W = 1200, H = 560, l = 54, r = 150, t = 20, b = 34; const X = n => l + n / N * (W - l - r), Y = p => t + (p - 1) / (P - 1) * (H - t - b);
  const maxId = ids.find(id => id === 'max_verstappen');
  const path = id => { const D = R.drivers[id]; const pts = [[0, D.grid > 0 ? D.grid : P]]; for (let n = 1; n <= N; n++) if (R.laps[id][n]) pts.push([n, R.laps[id][n]]); return pts; };
  let g = '';
  for (let n = 0; n <= N; n += N > 60 ? 10 : 5) g += `<line x1="${X(n)}" y1="${t}" x2="${X(n)}" y2="${H - b}" class="gx"/><text x="${X(n)}" y="${H - 10}" class="gt" text-anchor="middle">${n || 'GRID'}</text>`;
  [1, 5, 10, 15, 20].filter(p => p <= P).forEach(p => { g += `<text x="${l - 12}" y="${Y(p) + 5}" class="gt" text-anchor="end">P${p}</text>`; });
  const order = ids.filter(id => id !== maxId).concat(maxId ? [maxId] : []);
  const lines = order.map(id => { const D = R.drivers[id], pts = path(id), me = id === maxId, col = me ? '#ffd479' : teamCol(D.team); const last = pts[pts.length - 1];
    return `<g class="gl ${me ? 'me' : ''}" data-id="${id}"><polyline points="${pts.map(([n, p]) => `${X(n)},${Y(p)}`).join(' ')}" style="--c:${col}"/>${me || +D.pos <= 3 ? `<text x="${X(last[0]) + 10}" y="${Y(last[1]) + 5}" class="gn" style="fill:${col}">${esc(D.code)} ${D.pos === '1' ? 'WIN' : 'P' + esc(D.pos)}</text>` : ''}</g>`; }).join('');
  $('#gbSvg').innerHTML = `<defs><clipPath id="gbClip"><rect id="gbRect" x="0" y="0" width="0" height="${H}"/></clipPath></defs>${g}<g clip-path="url(#gbClip)">${lines}</g><circle id="gbDot" r="9" class="gdot"/>`;
  const S = STORY[key]; $('#gbRace').textContent = S.t; $('#gbStory').textContent = S.s; $('#gbOf').textContent = '/ ' + N;
  $$('#gbPick button').forEach(b => b.classList.toggle('on', b.dataset.k === key));
  const mp = maxId ? path(maxId) : [];
  const set = f => { const lap = f * N; $('#gbRect').setAttribute('width', X(lap)); $('#gbLap').textContent = Math.round(lap); $('#gbScrub').value = f * 100;
    if (mp.length) { let p = mp[0][1]; for (const [n, q] of mp) if (n <= lap) p = q; const g0 = mp[0][1]; $('#gbPos').textContent = 'P' + p; $('#gbGain').textContent = Math.max(0, g0 - p); const dot = $('#gbDot'); dot.setAttribute('cx', X(Math.min(lap, mp[mp.length - 1][0]))); dot.setAttribute('cy', Y(p)); } };
  const o = { f: 0 }; if (tl) tl.kill();
  tl = gsap.to(o, { f: 1, duration: Math.min(12, 4 + N / 8), ease: 'none', onUpdate: () => set(o.f), onComplete: () => A.hit?.(0.3) });
  $('#gbScrub').oninput = e => { if (tl) tl.kill(); set(+e.target.value / 100); };
  $('#gbPlay').onclick = () => { A.click(0.3); draw(cur); };
  loadTele(key, S.t);
}
export async function enterGrid() {
  if (!DATA) { try { DATA = await (await fetch('data/battles.json')).json(); } catch (e) { $('#gbStory').textContent = 'Lap data could not be loaded.'; return; } }
  if (!$('#clab').children.length) circuitLab();
  if (!$('#gbPick').children.length) {
    initTele(); revealTele();
    $('#gbPick').innerHTML = Object.keys(STORY).filter(k => DATA[k]).map(k => { const D = DATA[k], m = D.drivers.max_verstappen; return `<button data-k="${k}"><b>${esc(STORY[k].t)}</b><span>P${m.grid || 'PIT'} to ${m.pos === '1' ? 'WIN' : 'P' + m.pos}</span></button>`; }).join('');
    $$('#gbPick button').forEach(b => b.addEventListener('click', () => { A.click(0.3); draw(b.dataset.k); }));
    gsap.fromTo('#gbPick button', { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.07 });
  }
  homeTele(); draw(cur || 'bra24');
}

// Circuit Lab: every replayable race on its real circuit outline, start and finish place, tap to replay
async function circuitLab() {
  let L = null; try { L = await (await fetch('data/tele/laps.json')).json(); } catch (e) { return; }
  const NAME = { interlagos: 'Interlagos', hockenheimring: 'Hockenheim', yas_marina: 'Yas Marina', hungaroring: 'Hungaroring', spa: 'Spa-Francorchamps', miami: 'Miami', rodriguez: 'Hermanos Rodríguez' };
  const keys = Object.keys(L).filter(k => DATA?.[k]);
  $('#clab').innerHTML = keys.map(k => { const P = L[k].pts, D = DATA[k], m = D.drivers.max_verstappen;
    const xs = P.map(p => p[0]), ys = P.map(p => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), sc = 180 / Math.max(x1 - x0, y1 - y0, 1e-6);
    const d = 'M' + P.filter((_, i) => i % 3 === 0).map(p => ((p[0] - x0) * sc + 10).toFixed(1) + ' ' + ((p[1] - y0) * sc + 10).toFixed(1)).join('L') + 'Z';
    const won = m.pos === '1';
    return `<button class="cl-c${won ? ' won' : ''}" data-k="${k}"><svg viewBox="0 0 200 200"><path class="cl-g" d="${d}"/><path class="cl-l" d="${d}"/><circle class="cl-d" r="6"/></svg>
      <small>${D.y} · ${esc(NAME[L[k].circuit] || L[k].circuit)}</small><b>${esc(D.race.replace(' Grand Prix', ' GP'))}</b><span><i>P${m.grid}</i><em>&rarr;</em><i class="f">P${esc(m.pos)}</i></span></button>`; }).join('');
  $$('#clab .cl-c').forEach(c => { const pth = c.querySelector('.cl-l'), dot = c.querySelector('.cl-d'), len = pth.getTotalLength(); pth.style.strokeDasharray = len; pth.style.strokeDashoffset = len;
    const st = { u: 0 }; const tw = gsap.to(st, { u: 1, duration: 4, repeat: -1, ease: 'none', paused: true, onUpdate: () => { const q = pth.getPointAtLength(st.u * len); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); } });
    c.addEventListener('pointerenter', () => tw.play()); c.addEventListener('pointerleave', () => tw.pause());
    c.addEventListener('click', () => { A.click(0.3); draw(c.dataset.k); $$('#clab .cl-c').forEach(x => x.classList.toggle('on', x === c)); $('.gb')?.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
    const q = pth.getPointAtLength(0); dot.setAttribute('cx', q.x); dot.setAttribute('cy', q.y); });
  gsap.to('#clab .cl-l', { strokeDashoffset: 0, duration: 1.6, stagger: 0.12, ease: 'power2.inOut' });
  gsap.fromTo('#clab .cl-c', { opacity: 0, y: 30, rotateX: -25 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.6, stagger: 0.07, ease: 'power3.out' });
}
