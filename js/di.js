// FORGED | Driver Intelligence 360: Max against the champions on six measures, computed from official race results.
import * as A from './audio.js';
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const P = {
  max_verstappen: ['Max Verstappen', '#ffd479', 'NED'], hamilton: ['Lewis Hamilton', '#27f4d2', 'GBR'], michael_schumacher: ['Michael Schumacher', '#ff4040', 'GER', 'https://urstrulyghc-5.github.io/michael-schumacher-f1-performance-intelligence-dashboard/'],
  senna: ['Ayrton Senna', '#9ef25c', 'BRA', 'https://urstrulyghc-5.github.io/ayrton-senna-performance-intelligence/'], vettel: ['Sebastian Vettel', '#5b8cff', 'GER'], alonso: ['Fernando Alonso', '#3fd18a', 'ESP'],
  prost: ['Alain Prost', '#ff8bd0', 'FRA'], leclerc: ['Charles Leclerc', '#ff7a3d', 'MON'], norris: ['Lando Norris', '#ffa14d', 'GBR'], antonelli: ['Kimi Antonelli', '#9be8ff', 'ITA']
};
const AX = [['TITLES', d => d.titles, v => v], ['WINS', d => d.wins, v => v], ['WIN RATE', d => d.wins / d.starts, v => (v * 100).toFixed(1) + '%'], ['POLE RATE', d => d.poles / d.starts, v => (v * 100).toFixed(1) + '%'], ['PODIUM RATE', d => d.podiums / d.starts, v => (v * 100).toFixed(1) + '%'], ['TITLES PER 10 SEASONS', d => d.titles / d.seasons * 10, v => v.toFixed(1)]];
let D = null, on = new Set(['max_verstappen', 'hamilton', 'michael_schumacher', 'senna']), rot = 0, spin = true, zoom = 1, grow = 0, hov = null, raf = 0;

export function diHTML() {
  return `<div class="di" id="di">
    <div class="kick ss-k">DRIVER INTELLIGENCE 360&deg;</div>
    <h3 class="kit-h">Max against the champions.</h3>
    <p class="tl-p">Six measures, from official results of every Grand Prix. Add or remove drivers, drag the radar to turn it, scroll or pinch to zoom, hover for values.</p>
    <div class="di-chips" id="diChips">${Object.entries(P).map(([k, p]) => `<button data-k="${k}" style="--c:${p[1]}" class="${k === 'max_verstappen' ? 'lock' : ''}"><i></i>${p[0]}</button>`).join('')}</div>
    <div class="di-main">
      <div class="di-rad"><canvas id="diCv"></canvas><div class="di-ctl"><button class="nb" id="diPause">PAUSE</button><button class="nb" id="diIn">ZOOM +</button><button class="nb" id="diOut">ZOOM &minus;</button><button class="nb" id="diReset">RESET</button></div><div class="di-tip" id="diTip"></div></div>
      <div class="di-bars" id="diBars"></div>
    </div>
    <div class="di-tbl-w"><table class="di-tbl" id="diTbl"></table></div>
    <p class="tw-src">Method: race entries, wins, podiums and starts from pole are counted from every Grand Prix result in the Jolpica F1 archive (successor to Ergast), to the end of 2026. Rates are per race entry. Titles per 10 seasons uses seasons entered. Each radar axis is scaled to the best value among all ten drivers. Gold marks the best value in each row of the table.</p>
  </div>`;
}
function draw() {
  const cv = $('#diCv'); if (!cv || !D) return; if (!cv.offsetParent) { raf = requestAnimationFrame(draw); return; }
  const dpr = Math.min(2, devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; if (cv.width !== W * dpr) { cv.width = W * dpr; cv.height = H * dpr; }
  const g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  if (spin) rot += 0.0025; const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.31 * zoom, n = AX.length;
  const mx = AX.map(a => Math.max(...Object.values(D).map(a[1])) || 1); const ang = i => rot - Math.PI / 2 + i / n * Math.PI * 2;
  g.lineWidth = 1; for (let r = 1; r <= 5; r++) { g.beginPath(); for (let i = 0; i <= n; i++) { const a = ang(i % n), x = cx + Math.cos(a) * R * r / 5, y = cy + Math.sin(a) * R * r / 5; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.strokeStyle = 'rgba(160,185,210,.16)'; g.stroke(); }
  g.font = '700 12px "JetBrains Mono", monospace'; g.textAlign = 'center'; g.fillStyle = '#9fb3c4';
  AX.forEach((a, i) => { const t = ang(i); g.beginPath(); g.moveTo(cx, cy); g.lineTo(cx + Math.cos(t) * R, cy + Math.sin(t) * R); g.strokeStyle = 'rgba(160,185,210,.22)'; g.stroke(); g.fillText(a[0], cx + Math.cos(t) * (R + 28), cy + Math.sin(t) * (R + 22) + 4); });
  const order = [...on].sort(k => k === 'max_verstappen' ? 1 : -1); const pts = {};
  order.forEach(k => { const d = D[k], c = P[k][1]; g.beginPath(); pts[k] = [];
    AX.forEach((a, i) => { const v = a[1](d) / mx[i] * grow, t = ang(i), x = cx + Math.cos(t) * R * v, y = cy + Math.sin(t) * R * v; pts[k].push([x, y, i]); i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.closePath(); g.fillStyle = c + (k === 'max_verstappen' ? '40' : '1c'); g.fill(); g.lineWidth = k === 'max_verstappen' ? 3 : 2; g.strokeStyle = c; g.stroke();
    pts[k].forEach(([x, y]) => { g.beginPath(); g.arc(x, y, k === 'max_verstappen' ? 4.5 : 3.2, 0, Math.PI * 2); g.fillStyle = c; g.fill(); }); });
  draw.pts = pts; raf = requestAnimationFrame(draw);
}
function bars() {
  const L = [...on].map(k => ({ k, ...D[k] })).sort((a, b) => b.titles - a.titles || b.wins - a.wins); const mw = Math.max(...L.map(d => d.wins)), mt = 7;
  $('#diBars').innerHTML = `<div class="di-bh"><span>TITLES</span><span>WINS</span></div>` + L.map(d => `<div class="di-b ${d.k === 'max_verstappen' ? 'me' : ''}"><b style="color:${P[d.k][1]}">${P[d.k][0]}</b><div class="di-bt"><i class="t" style="--w:${d.titles / mt * 100}%;--c:${P[d.k][1]}"><em>${d.titles}</em></i><i class="w" style="--w:${d.wins / mw * 100}%;--c:${P[d.k][1]}"><em>${d.wins}</em></i></div></div>`).join('');
  gsap.fromTo('#diBars .di-bt i', { width: 0 }, { width: (i, el) => el.style.getPropertyValue('--w'), duration: 1, stagger: 0.05, ease: 'power3.out' });
}
function table() {
  const L = [...on]; const rows = [['Race entries', 'starts'], ['World titles', 'titles'], ['Wins', 'wins'], ['Podiums', 'podiums'], ['Starts from pole', 'poles'], ['Win rate', d => d.wins / d.starts, 1], ['Podium rate', d => d.podiums / d.starts, 1], ['Pole rate', d => d.poles / d.starts, 1], ['Seasons', 'seasons']];
  const val = (d, f) => typeof f === 'function' ? f(d) : d[f]; const fmt = (v, pct) => pct ? (v * 100).toFixed(1) + '%' : v;
  $('#diTbl').innerHTML = `<thead><tr><th></th>${L.map(k => `<th style="color:${P[k][1]}">${P[k][0]}${P[k][3] ? `<a href="${P[k][3]}" target="_blank" rel="noopener">Full dashboard &#8599;</a>` : ''}</th>`).join('')}</tr></thead><tbody>${rows.map(([lab, f, pct]) => { const vs = L.map(k => val(D[k], f)), best = Math.max(...vs);
    return `<tr><td>${lab}</td>${vs.map(v => `<td class="${v === best && L.length > 1 ? 'best' : ''}">${fmt(v, pct)}</td>`).join('')}</tr>`; }).join('')}</tbody>`;
  gsap.fromTo('#diTbl tbody tr', { opacity: 0, x: -16 }, { opacity: 1, x: 0, duration: 0.4, stagger: 0.04 });
}
function refresh() { $$('#diChips button').forEach(b => b.classList.toggle('on', on.has(b.dataset.k))); bars(); table(); }
export async function enterDI() {
  if (!D) {
    D = await (await fetch('data/legends.json')).json();
    $$('#diChips button').forEach(b => b.addEventListener('click', () => { const k = b.dataset.k; if (k === 'max_verstappen') return; A.click(0.3); on.has(k) ? on.delete(k) : on.add(k); refresh(); }));
    const cv = $('#diCv'); let dr = false, lx = 0;
    cv.addEventListener('pointerdown', e => { dr = true; lx = e.clientX; cv.setPointerCapture(e.pointerId); }); cv.addEventListener('pointerup', () => { dr = false; });
    cv.addEventListener('pointermove', e => { if (dr) { rot += (e.clientX - lx) * 0.01; lx = e.clientX; return; } const r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top; let best = null, bd = 14;
      Object.entries(draw.pts || {}).forEach(([k, ps]) => ps.forEach(([px, py, i]) => { const d = Math.hypot(px - x, py - y); if (d < bd) { bd = d; best = [k, i, px, py]; } }));
      const tip = $('#diTip'); if (best) { const [k, i] = best; tip.innerHTML = `<b style="color:${P[k][1]}">${P[k][0]}</b> ${AX[i][0]}: ${AX[i][2](AX[i][1](D[k]))}`; tip.style.left = (x + 14) + 'px'; tip.style.top = (y - 10) + 'px'; tip.style.opacity = 1; } else tip.style.opacity = 0; });
    cv.addEventListener('wheel', e => { e.preventDefault(); zoom = Math.max(0.6, Math.min(1.5, zoom - e.deltaY * 0.001)); }, { passive: false });
    let pd = 0; cv.addEventListener('touchmove', e => { if (e.touches.length === 2) { const d = Math.hypot(e.touches[0].clientX - e.touches[1].clientX, e.touches[0].clientY - e.touches[1].clientY); if (pd) zoom = Math.max(0.6, Math.min(1.5, zoom + (d - pd) * 0.004)); pd = d; } }, { passive: true }); cv.addEventListener('touchend', () => { pd = 0; });
    $('#diPause').onclick = () => { spin = !spin; $('#diPause').textContent = spin ? 'PAUSE' : 'PLAY'; };
    $('#diIn').onclick = () => { zoom = Math.min(1.5, zoom + 0.1); }; $('#diOut').onclick = () => { zoom = Math.max(0.6, zoom - 0.1); }; $('#diReset').onclick = () => { zoom = 1; rot = 0; spin = true; $('#diPause').textContent = 'PAUSE'; };
  }
  refresh(); cancelAnimationFrame(raf); const o = { v: 0 }; grow = 0; gsap.to(o, { v: 1, duration: 1.6, ease: 'power3.out', onUpdate: () => { grow = o.v; } }); draw();
  gsap.fromTo('#diChips button', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.04 });
}
