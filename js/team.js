// INVICTUS | The team: Oracle Red Bull Racing from 2004 to 2026. And the roots: where he was born, the lesson at Sarno, no idol.
// Every line here is checked against published sources (listed in References).
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const ENG = [[2005, 2005, 'Cosworth', '#8aa0b4'], [2006, 2006, 'Ferrari', '#e8002d'], [2007, 2015, 'Renault', '#ffd400'], [2016, 2018, 'Renault, badged TAG Heuer', '#ffb347'], [2019, 2021, 'Honda', '#ff3b30'], [2022, 2025, 'Red Bull Powertrains, Honda supported', '#3f6fd8'], [2026, 2026, 'Red Bull Ford', '#2fa8ff']];
const NAMES = [[2005, 2012, 'Red Bull Racing'], [2013, 2015, 'Infiniti Red Bull Racing'], [2016, 2017, 'Red Bull Racing'], [2018, 2020, 'Aston Martin Red Bull Racing'], [2021, 2021, 'Red Bull Racing Honda'], [2022, 2026, 'Oracle Red Bull Racing']];
const TITLES = { 2010: 'VET', 2011: 'VET', 2012: 'VET', 2013: 'VET', 2021: 'VER', 2022: 'VER', 2023: 'VER', 2024: 'VER' }, CONS = [2010, 2011, 2012, 2013, 2022, 2023];
const MOMENTS = [
  ['15 Nov 2004', 'The purchase', 'On the last day of the sale, Red Bull bought the Jaguar Formula 1 team. At a test that winter it ran a one-off livery styled on the drink can.'],
  ['2005', 'First race', 'Australia. Cosworth power, a base in Milton Keynes, England, and Christian Horner as team principal from the very first day.'],
  ['2010 to 2013', 'Four doubles', 'Four drivers’ titles for Sebastian Vettel and four constructors’ titles in a row.'],
  ['2016', 'Max arrives', 'Promoted from Toro Rosso after four races. He wins his first Grand Prix for the team at the first attempt, in Spain.'],
  ['2021 to 2024', 'Four for Max', 'Four drivers’ titles in a row, and the constructors’ titles of 2022 and 2023.'],
  ['Jul 2025', 'A new leader', 'Laurent Mekies becomes team principal and CEO, only the second in the team’s history.'],
  ['2026', 'Its own engine', 'Red Bull Ford Powertrains: an engine designed and built in Milton Keynes with Ford, launched in Detroit in a glossy throwback livery.'],
  ['Jan 2027', 'The can returns', 'At the Daytona 24 Hours, Max’s Mercedes-AMG GT3 runs a livery styled on the Red Bull can, the look the team first wore in 2004.']
];
const yx = y => ((y - 2005) / 21.999) * 100;
export function teamHTML() {
  return `<div class="rbt" id="rbt">
    <div class="kick ss-k">THE TEAM</div><h3 class="kit-h">Oracle Red Bull Racing.<br>From a drinks company to a dynasty.</h3>
    <div class="rbt-hero"><img src="assets/img/team_hq.webp" alt="Red Bull Racing headquarters in Milton Keynes" loading="lazy"><div class="rbt-facts">
      <div><small>BASE</small><b>Milton Keynes, England</b></div><div><small>FOUNDER</small><b>Dietrich Mateschitz</b></div><div><small>FIRST RACE</small><b>Australia 2005</b></div>
      <div><small>CONSTRUCTORS&rsquo; TITLES</small><b data-n="6">0</b></div><div><small>DRIVERS&rsquo; TITLES</small><b data-n="8">0</b></div><div><small>TEAM PRINCIPALS</small><b>Horner, then Mekies</b></div></div></div>
    <div class="rbt-tl" id="rbtTl">
      <div class="rbt-row"><span class="rbt-lab">NAME</span><div class="rbt-track">${NAMES.map(([a, b, n]) => `<i class="rbt-seg nm" style="left:${yx(a)}%;width:${yx(b + 1) - yx(a)}%"><em>${n}</em></i>`).join('')}</div></div>
      <div class="rbt-row"><span class="rbt-lab">ENGINE</span><div class="rbt-track">${ENG.map(([a, b, n, c]) => `<i class="rbt-seg en" style="left:${yx(a)}%;width:${yx(b + 1) - yx(a)}%;--c:${c}" title="${a}${a !== b ? ' to ' + b : ''}: ${n}"><em>${n}</em></i>`).join('')}</div></div>
      <div class="rbt-row"><span class="rbt-lab">TITLES</span><div class="rbt-track">${Object.entries(TITLES).map(([y, d]) => `<i class="rbt-star ${d === 'VER' ? 'ver' : ''} ${CONS.includes(+y) ? 'dbl' : ''}" style="left:${yx(+y) + 2.27}%" title="${y}: drivers' title ${d === 'VER' ? 'Verstappen' : 'Vettel'}${CONS.includes(+y) ? ' and constructors\' title' : ''}"><b>${String(y).slice(2)}</b></i>`).join('')}</div></div>
      <div class="rbt-years">${[2005, 2010, 2015, 2020, 2026].map(y => `<span style="left:${yx(y)}%">${y}</span>`).join('')}</div>
      <p class="rbt-key"><i class="ver"></i> Verstappen &nbsp; <i></i> Vettel &nbsp; <i class="dbl"></i> Constructors&rsquo; title the same year</p>
    </div>
    <div class="rbt-ms">${MOMENTS.map(([d, t, s], i) => `<div class="rbt-m ${i === 7 ? 'can' : ''}"><small>${d}</small><b>${t}</b><p>${s}</p></div>`).join('')}</div>
    <div class="rbt-pair"><figure><img src="assets/img/team_lineup.webp" alt="Red Bull cars from 2005 to 2026" loading="lazy"></figure><figure><img src="assets/img/en_daytona27.webp" alt="Daytona 2027 can livery" loading="lazy"></figure></div>
  </div>`;
}
export function revealTeam() {
  const tr = (sel, from, to, trig) => gsap.fromTo(sel, from, { ...to, scrollTrigger: { trigger: trig || sel, start: 'top 85%' } });
  tr('.rbt-hero img', { clipPath: 'inset(0 0 0 100%)', scale: 1.1 }, { clipPath: 'inset(0 0 0 0%)', scale: 1, duration: 1.4, ease: 'power3.inOut' }, '.rbt-hero');
  tr('.rbt-facts > div', { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.6, stagger: 0.1 }, '.rbt-facts');
  $$('.rbt-facts b[data-n]').forEach(el => { const o = { v: 0 }; gsap.to(o, { v: +el.dataset.n, duration: 1.4, ease: 'power2.out', onUpdate: () => el.textContent = Math.round(o.v), scrollTrigger: { trigger: el, start: 'top 90%' } }); });
  tr('.rbt-seg', { scaleX: 0 }, { scaleX: 1, duration: 0.7, stagger: 0.12, ease: 'power3.out' }, '#rbtTl');
  tr('.rbt-star', { scale: 0, rotate: -180 }, { scale: 1, rotate: 0, duration: 0.5, stagger: 0.09, ease: 'back.out(2)', delay: 0.8 }, '#rbtTl');
  $$('.rbt-m').forEach((m, i) => gsap.fromTo(m, { opacity: 0, y: 50, rotateX: 18 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: m, start: 'top 90%' }, delay: (i % 4) * 0.08 }));
  gsap.utils.toArray('.rbt-pair img').forEach((im, i) => gsap.fromTo(im, { yPercent: i ? -8 : 8, scale: 1.12 }, { yPercent: i ? 8 : -8, scale: 1.12, ease: 'none', scrollTrigger: { trigger: im, start: 'top bottom', end: 'bottom top', scrub: true } }));
}
// ---------- The roots, inside The Forge ----------
export function rootsHTML() {
  return `<div class="rt" id="rt">
    <div class="rt-c"><small>THE ROOTS</small><b>Born in Hasselt, Belgium</b><p>30 September 1997. His mother, Sophie Kumpen, was a successful kart racer from Belgium. His father, Jos Verstappen, raced in Formula 1 from 1994 to 2003 and coached him from the age of four. Max races under the Dutch flag.</p></div>
    <div class="rt-c dark"><small>SARNO, ITALY | 2012</small><b>The lesson</b><p>Aged 14, he threw away a winnable KZ2 world title final with one rushed move. As Max has told it, his furious father left him at a petrol station on the drive home. Jos later said he never left him there, he just didn’t speak to him for a week. Max’s own verdict: he needed that kind of treatment.</p></div>
    <div class="rt-c"><small>IN HIS OWN WORDS</small><b>No idol</b><p>He has said he never followed a favourite driver or team growing up and had no posters on his wall. He respected many athletes, but never wanted to copy anyone. He looked after himself.</p></div>
  </div>`;
}
export function revealRoots() { gsap.fromTo('.rt-c', { opacity: 0, y: 60, rotateY: -12 }, { opacity: 1, y: 0, rotateY: 0, duration: 0.9, stagger: 0.18, ease: 'power3.out', scrollTrigger: { trigger: '#rt', start: 'top 85%' } }); }
