// FORGED | Chapters 17, 19, 20, 24, 25: Simulator Man, The Other Side of the Garage, Beyond F1, What We Learn, References.
import * as A from './audio.js';
import { BEYOND, LEARN, REFS, TEAMMATES, QUOTES } from '../data/data.js';
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SIM = BEYOND.slice(0, 4);
const BADGE = { 'NLS9: debut and victory': 'en_badge_nls9', 'Nurburgring 24 Hours': 'en_badge_24h' };
const GTIMG = { 'The licence, the humble way': 'sc_gt4', 'NLS9: debut and victory': 'en_ferrari', 'The reveal': 'en_tower', 'Nurburgring 24 Hours': 'en_amg24', 'Daytona': 'en_daytona27', 'From sim to real': 'sc_daytona', 'Franz Hermann': 'en_alias', 'GT World Challenge': 'en_portimao' };

const rise = (sel, trig, o = {}) => gsap.fromTo(sel, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.14, ease: 'power3.out', scrollTrigger: { trigger: trig || sel, start: 'top 85%' }, ...o });

// ---------------- 17 Simulator Man
function simHTML() {
  return `<section class="sec act simch" id="sim"><div class="wrap">
    <div class="sim-hero"><img src="assets/img/sim_hero.webp" alt="Max in his simulator rig"></div>
    <div class="kick" data-r="rise">CHAPTER 17 | SIMULATOR MAN</div>
    <h2 class="h2" data-r="mask">Home is<br>a cockpit.</h2>
    <p class="lead" data-r="rise">On race weekends he races. On the nights between, he races online. The sim is where he trains, relaxes and finds drivers.</p>
    <div class="sim-path"><div class="sp-node"><b>SIM</b><span>Team Redline</span></div><i class="sp-line"><em></em></i><div class="sp-node"><b>REAL</b><span>GT3 and the 24 Hours</span></div></div>
    <div class="tl2">${SIM.map(b => `<div class="t2"><div class="t2-d">${esc(b.d)}</div><div><b>${esc(b.t)}</b><p>${esc(b.s)}</p></div></div>`).join('')}</div>
  </div></section>`;
}
function enterSim() { gsap.fromTo('.sim-hero img', { scale: 1.12, opacity: 0 }, { scale: 1, opacity: 1, duration: 2.2, ease: 'power2.out' }); gsap.fromTo('.sp-line em', { width: '0%' }, { width: '100%', duration: 2, ease: 'power2.inOut', delay: 0.4 }); gsap.fromTo('.sp-node', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, stagger: 1.6, duration: 0.6, ease: 'back.out(2)' }); gsap.utils.toArray('#sim .t2').forEach((r, i) => gsap.fromTo(r, { clipPath: 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1, ease: 'power3.inOut', scrollTrigger: { trigger: r, start: 'top 88%' } })); }


const PEOPLE = [
  { role: 'THE FATHER AND FIRST COACH', n: 'Jos Verstappen', y: 'From the first kart', s: 'A Formula 1 driver from 1994 to 2003 who became his son’s mechanic, coach and harshest critic. He built the karts, set the standards and taught him to race in any weather.' },
  { img: 'p_gp', role: 'RACE ENGINEER', n: 'Gianpiero Lambiase', y: 'May 2016 to December 2026', s: 'The voice in his ear through almost his whole Red Bull career. Their first race together and their last, Abu Dhabi 2026, were both wins from fourth on the grid. He moves to McLaren as chief racing officer.' },
  { img: 'ed4', role: 'TEAM PRINCIPAL', n: 'Christian Horner', y: '2005 to July 2025', s: 'Led Red Bull from its first race in 2005 to six drivers’ and eight constructors’ titles, including all four of Max’s championships.' },
  { img: 'ed5', role: 'TEAM PRINCIPAL AND CEO', n: 'Laurent Mekies', y: 'Since July 2025', s: 'Only the second team principal in Red Bull Racing history. First joined the Red Bull family in 2006 as chief engineer at Toro Rosso, the team where Max began.' },
  { img: 'ed3', role: 'FRIEND AND RIVAL', n: 'Charles Leclerc', y: 'From karting to 2022', s: 'Born the same year, rivals since the karting tracks of Europe. In 2022 they met again at the front, and the respect stayed.' },
  { role: 'DESIGNER', n: 'Adrian Newey', y: 'Through the title years', s: 'Red Bull’s chief technical officer, whose cars carried Max to his first titles. Moved on from the team in 2025.' },
  { role: 'POWER UNIT PARTNER', n: 'Honda', y: '2019 to 2025', s: 'The engines behind all four drivers’ titles. The 2021 title was Honda’s first in Formula 1 since 1991.' }
];
function peopleHTML() {
  return `<div class="kick ss-k">THE PEOPLE BEHIND HIM</div><h3 class="pp-h">No driver wins alone.</h3>
    <div class="pp">${PEOPLE.filter(p => p.img).map(p => `<div class="ppc ${p.img ? '' : 'txt'}">${p.img ? `<div class="pp-i"><img src="assets/img/${p.img}.webp" alt="${esc(p.n)}" loading="lazy"></div>` : ''}<div class="pp-t"><small>${p.role}</small><b>${esc(p.n)}</b><em>${esc(p.y)}</em><p>${esc(p.s)}</p></div></div>`).join('')}</div>
    <div class="pp-txt">${PEOPLE.filter(p => !p.img).map(p => `<div class="ppc txt"><div class="pp-t"><small>${p.role}</small><b>${esc(p.n)}</b><em>${esc(p.y)}</em><p>${esc(p.s)}</p></div></div>`).join('')}</div>
    <div class="kick ss-k">THE TEAM-MATES</div>`;
}
// ---------------- 19 The Other Side of the Garage
let H = null;
function matesHTML() {
  return `<section class="sec act mates" id="mates"><div class="wrap">
    <div class="kick" data-r="rise">CHAPTER 19 | THE OTHER SIDE OF THE GARAGE</div>
    <h2 class="h2" data-r="mask">The people<br>around him.</h2>
    <p class="lead" data-r="rise">The father who shaped him, the voice in his ear, the bosses, the rival and friend. Then the team-mates: the first drivers every racer must beat.</p>
    ${peopleHTML()}
    <div class="mt" id="mt"></div>
    <div class="kick ss-k">WHO CAME OUT ON TOP</div><h3 class="pp-h">Max&rsquo;s share against each team-mate.</h3><p class="tl-p">The centre line is an even fight. Each dot shows how far Max moved it his way, or theirs.</p><div class="mtc" id="mtc"></div>
    <p class="tw-src">Races: who was classified ahead. Qualifying: who qualified ahead. Points: Grand Prix points while team-mates (sprints not counted). Source: Jolpica F1 (Ergast archive).</p>
  </div></section>`;
}
async function enterMates() {
  if (!H) { H = await (await fetch('data/h2h.json')).json();
    const order = ['sainz', 'ricciardo', 'gasly', 'albon', 'perez', 'lawson', 'tsunoda', 'hadjar'];
    $('#mt').innerHTML = order.filter(k => H[k]).map(k => { const m = H[k], nm = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, ''), t = TEAMMATES.find(x => nm(m.name).includes(nm(x.n).split(' ').pop())) || {}; const yrs = m.years.length > 1 ? `${m.years[0]} to ${m.years[m.years.length - 1]}` : m.years[0];
      const pc = (a, b) => { const v = a / (a + b) * 100; return a === 0 ? 0 : b === 0 ? 100 : Math.min(93, Math.max(7, v)); }, bar = (a, b, l) => `<div class="mb"><span class="mb-l">${l}</span><div class="mb-t"><i class="hb-a" style="--w:${pc(a, b)}%"><em>${a}</em></i><i class="hb-b" style="--w:${100 - pc(a, b)}%"><em>${b}</em></i></div></div>`;
      return `<div class="mc"><div class="mc-h"><div><small>${esc(yrs)} | ${esc(m.team)}</small><b>${esc(m.name)}</b></div><span>${m.races} races</span></div>${t.c ? `<p class="mc-c">${esc(t.c)}</p>` : ''}
        <div class="mc-k"><span class="hk-a">MAX</span><span class="hk-b">${esc(m.name.split(' ').pop().toUpperCase())}</span></div>${bar(m.raceMax, m.raceMate, 'RACES')}${bar(m.qMax, m.qMate, 'QUALIFYING')}${bar(Math.round(m.ptsMax), Math.round(m.ptsMate), 'POINTS')}</div>`; }).join(''); }
  if (!$('#mtc').dataset.on) { $('#mtc').dataset.on = 1; const order = ['sainz', 'ricciardo', 'gasly', 'albon', 'perez', 'lawson', 'tsunoda', 'hadjar'].filter(k => H[k]), M = [['RACES', 'raceMax', 'raceMate'], ['QUALIFYING', 'qMax', 'qMate'], ['POINTS', 'ptsMax', 'ptsMate']];
    $('#mtc').innerHTML = `<div class="mtc-h"><span></span>${M.map(m => `<span>${m[0]}</span>`).join('')}</div>` + order.map(k => { const m = H[k]; return `<div class="mtc-r"><b>${esc(m.name)}</b>${M.map(([l, a, b]) => { const v = m[a] / (m[a] + m[b] || 1) * 100; return `<div class="mtc-c"><i class="mid"></i><i class="bar ${v >= 50 ? 'mx' : 'tm'}" style="--l:${Math.min(50, v)}%;--w:${Math.abs(v - 50)}%"></i><i class="dot ${v >= 50 ? 'mx' : 'tm'}" style="--p:${v}%"></i><em style="--p:${v}%">${Math.round(v)}%</em></div>`; }).join('')}</div>`; }).join('');
    gsap.fromTo('#mtc .bar', { width: 0, left: '50%' }, { width: (i, el) => el.style.getPropertyValue('--w'), left: (i, el) => el.style.getPropertyValue('--l'), duration: 1.1, stagger: 0.03, ease: 'power3.out', scrollTrigger: { trigger: '#mtc', start: 'top 85%' } });
    gsap.fromTo('#mtc .dot, #mtc em', { left: '50%', opacity: 0 }, { left: (i, el) => el.style.getPropertyValue('--p'), opacity: 1, duration: 1.1, stagger: 0.03, ease: 'power3.out', scrollTrigger: { trigger: '#mtc', start: 'top 85%' } }); }
  $$('.ppc').forEach((c, i) => { gsap.fromTo(c, { opacity: 0, y: 60, rotateX: 8 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 88%' } }); const im = c.querySelector('img'); if (im) gsap.fromTo(im, { scale: 1.15 }, { scale: 1, duration: 2, ease: 'power2.out', scrollTrigger: { trigger: c, start: 'top 88%' } }); });
  gsap.fromTo('.pp-txt .ppc', { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, stagger: 0.15, ease: 'power3.inOut', scrollTrigger: { trigger: '.pp-txt', start: 'top 88%' } });
  $$('.mc').forEach((c, i) => { gsap.fromTo(c, { opacity: 0, x: i % 2 ? 90 : -90, rotateZ: i % 2 ? 2 : -2 }, { opacity: 1, x: 0, rotateZ: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 88%' },
    onComplete: () => gsap.fromTo(c.querySelectorAll('.mb-t i'), { width: '0%' }, { width: (k, el) => el.style.getPropertyValue('--w'), duration: 1.2, stagger: 0.08, ease: 'power3.out' }) }); });
}

// ---------------- 20 Beyond F1
function beyondHTML() {
  const items = BEYOND.filter(b => /2025|2026|2027/.test(b.d) && !/sim to real/i.test(b.t));
  return `<section class="sec act beyondch" id="beyond"><div class="wrap">
    <div class="by-banner"><img src="assets/img/en_cover.webp" alt="Beyond Formula One"></div>
    <div class="kick" data-r="rise">CHAPTER 20 | BEYOND F1</div>
    <h2 class="h2" data-r="mask">The Green Hell.<br>Then Daytona.</h2>
    <p class="lead" data-r="rise">A four-time champion who went back to rookie rules for a licence, won on his GT3 debut, and now heads for the 24 Hours.</p>
    <div class="by">${items.map((b, i) => `<div class="byc ${i % 2 ? 'r' : ''}">${GTIMG[b.t] ? `<div class="by-img"><img src="assets/img/${GTIMG[b.t]}.webp" alt="" loading="lazy">${BADGE[b.t] ? `<img class="by-badge" src="assets/img/${BADGE[b.t]}.webp" alt="">` : ''}</div>` : '<div class="by-img empty"></div>'}<div class="by-t"><div class="by-d">${esc(b.d)}</div><b>${esc(b.t)}</b><p>${esc(b.s)}</p></div></div>`).join('')}</div>
  </div></section>`;
}
function enterBeyond() { gsap.fromTo('.by-banner img', { scale: 1.15, opacity: 0 }, { scale: 1, opacity: 1, duration: 2, ease: 'power2.out' }); gsap.fromTo('.by-badge', { rotateY: -540, scale: 0.4, opacity: 0 }, { rotateY: 0, scale: 1, opacity: 1, duration: 1.6, ease: 'power3.out', stagger: 0.3, delay: 0.8, scrollTrigger: { trigger: '.by-badge', start: 'top 90%' } }); $$('.byc').forEach((c, i) => { gsap.fromTo(c.querySelector('.by-img'), { clipPath: i % 2 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.1, ease: 'power3.inOut', scrollTrigger: { trigger: c, start: 'top 85%' } });
  gsap.fromTo(c.querySelectorAll('.by-t > *'), { opacity: 0, y: 24 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.1, delay: 0.4, scrollTrigger: { trigger: c, start: 'top 85%' } }); }); }

// ---------------- 24 What We Learn
function learnHTML() {
  return `<section class="sec act learnch" id="learn"><div class="wrap">
    <div class="kick" data-r="rise">CHAPTER 24 | WHAT WE LEARN</div>
    <h2 class="h2" data-r="mask">Not just<br>for drivers.</h2>
    <div class="ln">${LEARN.map((l, i) => `<div class="lc"><span>${String(i + 1).padStart(2, '0')}</span><b>${esc(l.t)}</b><p>${esc(l.s)}</p></div>`).join('')}</div>
    <blockquote class="lq"><p>${esc(QUOTES[0].q)}</p><cite>${esc(QUOTES[0].who)}</cite></blockquote>
  </div></section>`;
}
function enterLearn() { $$('.lc').forEach(c => { gsap.fromTo(c.querySelector('b'), { opacity: 0, x: -60 }, { opacity: 1, x: 0, duration: 0.9, ease: 'power3.out', scrollTrigger: { trigger: c, start: 'top 85%' } }); gsap.fromTo(c.querySelectorAll('span, p'), { opacity: 0 }, { opacity: 1, duration: 0.8, delay: 0.3, scrollTrigger: { trigger: c, start: 'top 85%' } }); });
  gsap.fromTo('.lq', { opacity: 0, scale: 0.96 }, { opacity: 1, scale: 1, duration: 1, scrollTrigger: { trigger: '.lq', start: 'top 85%' } }); }

// ---------------- 25 References and Credits
const DATA_SRC = [['Jolpica F1 (successor to the Ergast archive)', 'https://github.com/jolpica/jolpica-f1', 'Results, standings, lap times, pit stops, positions, qualifying.'], ['OpenF1', 'https://openf1.org', 'Real car telemetry and positions, 2023 onwards.'], ['f1-circuits (MIT licence)', 'https://github.com/bacinger/f1-circuits', 'Circuit geometry for the reconstructed laps.'], ['Natural Earth (public domain)', 'https://www.naturalearthdata.com', 'World map for the Atlas globe.']];
function refsHTML() {
  return `<section class="sec act refsch" id="refs"><div class="wrap">
    <div class="kick" data-r="rise">CHAPTER 25 | REFERENCES AND CREDITS</div>
    <h2 class="h2" data-r="mask">Every fact<br>has a source.</h2>
    <div class="kick ss-k">DATA</div>
    <div class="rf-d">${DATA_SRC.map(([n, u, s]) => `<a href="${u}" target="_blank" rel="noopener"><b>${esc(n)}</b><span>${esc(s)}</span></a>`).join('')}</div>
    <div class="kick ss-k">REPORTING</div>
    <div class="rf">${REFS.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`).join('')}</div>
    <div class="kick ss-k">ABOUT INVICTUS</div>
    <div class="notice">
      <p>INVICTUS is an independent, non-commercial tribute to the career of Max Verstappen, created to honour his achievements and to explain Formula 1 to fans of every level.</p>
      <p>It is not affiliated with, endorsed by, or connected to Max Verstappen, Formula 1, the FIA, Oracle Red Bull Racing, or any team, sponsor or partner.</p>
      <p>F1, Formula 1, team names, logos and liveries are trademarks of their respective owners and appear only to identify the people and moments being honoured. Visuals are original illustrations created for INVICTUS; they are not official photographs.</p>
      <p>Radio words are quoted as published by the press, with sources credited. Statistics come from the public sources listed above. Telemetry is labelled as real or reconstructed. The team radio words heard at the end of the opening are Max Verstappen's, as broadcast, credited to him and Oracle Red Bull Racing.</p>
    </div>
    <div class="cnote" id="cnote"><div class="kick ss-k">A CLOSING NOTE</div>
      <p>I came to Formula 1 thinking it was a race of fast cars: quick reflexes, high speed, and the drive to become world champion. The deeper I went, the more I found. Engineering, strategy, data, people, and years of work behind every single lap. There is still so much to learn.</p>
      <p>INVICTUS is my tribute to Max Verstappen. I admire him for his mindset: give everything to what you want to achieve, and nothing to what does not move you forward.</p>
      <p>This was built over many long days and late nights, checking every fact and refining every detail until it felt right.</p>
      <p class="thanks">Thank you for taking this journey. If it gave you even one moment of the feeling it gave me, it was worth it.</p></div>
    <div class="maker"><div class="kick ss-k">ALSO BY G HARI CHARAN</div><div class="mk-row">
      <a class="mk" href="https://urstrulyghc-5.github.io/ayrton-senna-performance-intelligence/" target="_blank" rel="noopener"><small>PERFORMANCE INTELLIGENCE SYSTEM</small><b>Ayrton Senna</b><span>Open the dashboard &#8599;</span></a>
      <a class="mk" href="https://urstrulyghc-5.github.io/michael-schumacher-f1-performance-intelligence-dashboard/" target="_blank" rel="noopener"><small>PERFORMANCE INTELLIGENCE SYSTEM</small><b>Michael Schumacher</b><span>Open the dashboard &#8599;</span></a></div></div>
    <div class="rcredit"><em class="tdfm">TOLD IN DATA. FELT IN MOTION.</em><span>Researched, engineered and designed by</span><b>G Hari Charan</b><a class="li" href="https://www.linkedin.com/in/gharicharan/" target="_blank" rel="noopener" aria-label="G Hari Charan on LinkedIn"><svg viewBox="0 0 72 72" aria-hidden="true"><rect width="72" height="72" rx="8" fill="#0A66C2"/><path fill="#fff" d="M62 62H51.3V43.8c0-5-1.9-7.8-5.9-7.8-4.3 0-6.6 2.9-6.6 7.8V62H28.6V27.3h10.3V32s3.1-5.7 10.4-5.7S62 30.8 62 40.6V62ZM16.4 22.8c-3.5 0-6.4-2.9-6.4-6.4S12.9 10 16.4 10s6.4 2.9 6.4 6.4-2.9 6.4-6.4 6.4ZM11.1 62h10.7V27.3H11.1V62Z"/></svg><span>View the profile</span></a></div>
  </div></section>`;
}
function enterRefs() { gsap.fromTo('.rf-d a', { opacity: 0, scale: 0.9, filter: 'blur(8px)' }, { opacity: 1, scale: 1, filter: 'blur(0px)', duration: 0.8, stagger: 0.12, scrollTrigger: { trigger: '.rf-d', start: 'top 88%' } }); gsap.fromTo('.rf a', { opacity: 0, y: 12 }, { opacity: 1, y: 0, stagger: 0.03, duration: 0.4, scrollTrigger: { trigger: '.rf', start: 'top 90%' } }); rise('.notice p', '.notice'); gsap.fromTo('.cnote p', { opacity: 0, y: 20, filter: 'blur(6px)' }, { opacity: 1, y: 0, filter: 'blur(0px)', duration: 1, stagger: 0.35, scrollTrigger: { trigger: '.cnote', start: 'top 80%' } }); gsap.fromTo('.mk', { opacity: 0, rotateY: -30, x: -30 }, { opacity: 1, rotateY: 0, x: 0, duration: 0.9, stagger: 0.2, scrollTrigger: { trigger: '.maker', start: 'top 85%' } }); gsap.fromTo('.rcredit > *', { opacity: 0, letterSpacing: '.5em' }, { opacity: 1, letterSpacing: (i) => i ? '.04em' : '.2em', duration: 1.4, stagger: 0.3, scrollTrigger: { trigger: '.rcredit', start: 'top 90%' } }); }

export function restHTML() { return simHTML() + matesHTML() + beyondHTML() + learnHTML() + refsHTML(); }
export const ENTER_REST = { sim: enterSim, mates: enterMates, beyond: enterBeyond, learn: enterLearn, refs: enterRefs };
