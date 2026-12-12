// FORGED | Stage 2 chapters: The Garage, Team Identity, Helmets and Suits.
import * as A from './audio.js';
import { CARS, LOGOS, HELMETS, SUITS, KARTING, SEASONS, WINS, CONSTRUCTORS, PU_ERA, FORGE, KART } from '../data/data.js';
import { FX, fireworkShow } from './fx.js';
import { regsHTML, initRegs, enterRegs } from './regs.js';
import { chaptersHTML, initChapters, ENTER1 } from './chapters1.js';
import { gridHTML, enterGrid } from './grid.js';
import { glossaryHTML, initGlossary, enterGlossary } from './glossary.js';
import { intelHTML, enterIntel } from './intel.js';
import { voicesHTML, initVoices, enterVoices } from './voices.js';
import { atlasHTML, enterAtlas } from './atlas.js';
import { kitHTML, initKit } from './kit.js';
import { teamHTML, revealTeam, rootsHTML, revealRoots } from './team.js';
import { flag } from './flags.js';
import { restHTML, ENTER_REST } from './rest.js';
let sfx = null;
const gsap = window.gsap; const ST = window.ScrollTrigger;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

// ---------------------------------------------------------------- GARAGE
const TITLE_YEARS = ['2021', '2022', '2023', '2024'];
function garage() {
  return `<section class="sec act garage" id="garage">
    <div class="bp-grid"></div>
    <div class="wrap">
      <div class="kick" data-r="rise">CHAPTER 06 | THE GARAGE</div>
      <h2 class="h2" data-r="mask">Every car.<br>2015 to 2026.</h2>
      <p class="lead" data-r="rise">Thirteen cars in twelve seasons: two in 2016, when he moved from Toro Rosso to Red Bull after four races. Each car arrives with its own transition and what it stands for. The four title winners rise into gold.</p>
      <div class="years" id="years" role="tablist" aria-label="Choose a car">${CARS.map((c, i) => `<button role="tab" data-i="${i}" class="${TITLE_YEARS.includes(c.y) ? 'gold' : ''}">${c.y === '2016' ? c.y + (c.name === 'STR11' ? ' A' : ' B') : c.y}<small>${c.name}</small></button>`).join('')}</div>
      <div class="cw top">
        <div class="cw-t"><div class="kick ss-k">THE WHEEL</div><h3 class="kit-h">Pick a cabin.<br>Ride a car.</h3><p class="tl-p">Every car he raced rides its own cabin on the wheel. Gold cabins carry the four title winners. Tap a cabin and that car drives into the bay below, with its own entrance and what it stands for.</p></div>
        <div class="cw-w" id="cw"><div class="cw-rot"><svg class="cw-frame" viewBox="-300 -300 600 600">${CARS.map((c, i) => { const a = i / CARS.length * Math.PI * 2; return `<line x1="0" y1="0" x2="${(Math.cos(a) * 250).toFixed(1)}" y2="${(Math.sin(a) * 250).toFixed(1)}"/>`; }).join('')}<circle r="250"/><circle r="236"/><circle r="38" class="hub"/></svg>
          ${CARS.map((c, i) => { const a = i / CARS.length * Math.PI * 2; return `<button class="cw-cab ${TITLE_YEARS.includes(c.y) ? 'gold' : ''}" data-i="${i}" style="left:${(50 + Math.cos(a) * 41.6).toFixed(2)}%;top:${(50 + Math.sin(a) * 41.6).toFixed(2)}%"><span class="cw-in"><i class="cw-hang"></i><img src="assets/img/${c.id}.webp" alt="${esc(c.name)}" loading="lazy"><b>${c.y} ${esc(c.name)}</b></span></button>`; }).join('')}</div>
          <div class="cw-stand"></div></div>
      </div>
    </div>
    <div class="car-hero" id="carHero">
      <div class="ch-spot"></div><div class="ch-floor"></div>
            <div class="stadium" id="stadium"></div>
      <img id="bayImg" alt="">
      <div class="tfx" id="tfx"></div>
      <div class="seal" id="seal"><b>WORLD</b><span id="sealY">2021</span><b>CHAMPION</b></div>
      <div class="scan" id="scan"></div>
      <button class="bay-arr l" id="bayPrev" aria-label="Previous car">&#8249;</button>
      <button class="bay-arr r" id="bayNext" aria-label="Next car">&#8250;</button>
      <div class="ch-name" id="chName"></div>
    </div>
    <div class="wrap"><div class="car-panels" id="carPanels"></div>
    </div>
  </section>`;
}

// One transition per car, each with what it is meant to say.
const fxAt = (fx, x, y) => { if (!sfx) return; sfx.resize(); const r = $('#carHero').getBoundingClientRect(); sfx.sparks(r.left + r.width * x, r.top + r.height * y, 70, Math.PI, -Math.PI / 2, 700); };
const TRANS = {
  car_2015: { m: 'Blueprint to reality: the first car of a 17-year-old.', fx: (tl, img) => tl
    .call(() => { $('#tfx').className = 'tfx grid'; })
    .fromTo(img, { opacity: 1, clipPath: 'inset(0 100% 0 0)', filter: 'grayscale(1) brightness(.55) sepia(1) hue-rotate(170deg) saturate(4) contrast(1.3)' }, { clipPath: 'inset(0 0% 0 0)', duration: 1.2, ease: 'power2.inOut' })
    .to(img, { filter: 'grayscale(0) brightness(1) sepia(0) hue-rotate(0deg) saturate(1) contrast(1)', duration: 1.0, ease: 'power2.inOut' })
    .call(() => { $('#tfx').className = 'tfx'; }) },
  car_2016_STR11: { m: 'Four races in Toro Rosso colours, then the call.', fx: (tl, img, dir) => tl
    .fromTo(img, { opacity: 0, xPercent: 30 * dir }, { opacity: 1, xPercent: 0, duration: 0.8, ease: 'power3.out' })
    .call(() => { $('#tfx').className = 'tfx rings'; $('#tfx').innerHTML = '<i></i><i></i><i></i><i></i>'; })
    .fromTo('#tfx i', { scale: 0.2, opacity: 0.9 }, { scale: 2.4, opacity: 0, duration: 0.9, stagger: 0.35, ease: 'power2.out', onStart: () => A.beep?.(880, 0.06, 0.05) })
    .call(() => { $('#tfx').innerHTML = ''; $('#tfx').className = 'tfx'; }) },
  car_2016_RB12: { m: 'Promotion: a new garage door opens at Red Bull.', fx: (tl, img) => tl
    .call(() => { $('#tfx').className = 'tfx shutter'; A.ratchet(10, 0.04); })
    .fromTo('#tfx', { yPercent: 0 }, { yPercent: -100, duration: 1.1, ease: 'power2.inOut' }, '<')
    .fromTo(img, { opacity: 1, filter: 'brightness(.3)' }, { filter: 'brightness(1)', duration: 1.1 }, '<')
    .call(() => { $('#tfx').className = 'tfx'; gsap.set('#tfx', { yPercent: 0 }); }) },
  car_2017: { m: 'Raw speed, and a season of retirements before two wins.', fx: (tl, img) => tl
    .fromTo(img, { opacity: 0, scale: 1.25, filter: 'blur(14px) brightness(2.2)' }, { opacity: 1, scale: 1, filter: 'blur(0px) brightness(1)', duration: 0.45, ease: 'power4.out' })
    .to(img, { x: 8, duration: 0.05, yoyo: true, repeat: 5 }).set(img, { x: 0 }) },
  car_2018: { m: 'The aggressive year: crashes early, then wins in Austria and Mexico.', fx: (tl, img, dir) => tl
    .fromTo(img, { opacity: 0, xPercent: 50 * dir }, { opacity: 1, xPercent: 0, duration: 0.5, ease: 'power3.in' })
    .call(() => { fxAt(sfx, 0.5, 0.82); A.hit(0.5); })
    .to(img, { x: -10 * dir, rotation: -0.6 * dir, duration: 0.06, yoyo: true, repeat: 3 }).set(img, { x: 0, rotation: 0 }) },
  car_2019: { m: 'Honda power and the orange army: the first Honda win of the hybrid era.', fx: (tl, img) => tl
    .call(() => { $('#tfx').className = 'tfx orange'; })
    .fromTo('#tfx', { opacity: 0, yPercent: 60 }, { opacity: 1, yPercent: 0, duration: 1.0, ease: 'power2.out' })
    .fromTo(img, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 1.0, ease: 'power3.out' }, '<')
    .to('#tfx', { opacity: 0, duration: 1.2 }).call(() => { $('#tfx').className = 'tfx'; gsap.set('#tfx', { opacity: 1 }); }) },
  car_2020: { m: 'Empty grandstands: a season shortened by Covid.', fx: (tl, img) => tl
    .fromTo(img, { opacity: 0, filter: 'grayscale(1) brightness(.6)' }, { opacity: 1, duration: 1.0 })
    .to(img, { filter: 'grayscale(0) brightness(1)', duration: 1.6, ease: 'sine.inOut' }) },
  car_2025: { m: 'From 104 points behind to two points short.', fx: (tl, img) => tl
    .fromTo(img, { opacity: 0, scale: 0.25, filter: 'blur(6px) brightness(.6)' }, { opacity: 1, scale: 1, filter: 'blur(0px) brightness(1)', duration: 1.6, ease: 'expo.out' })
    .call(() => A.zoopReal(0.5, 1.0, 1), null, '<') },
  car_2026: { m: 'New rules, a new engine, a new number: built again from the ground up.', fx: (tl, img) => tl
    .set(img, { opacity: 1 })
    .fromTo(img, { clipPath: 'inset(0 0 100% 0)', filter: 'brightness(2) saturate(0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.9, ease: 'steps(8)' })
    .to(img, { filter: 'brightness(1) saturate(1)', duration: 0.8 }).call(() => A.anvil()) }
};
// Each title car has its own entrance before the gold: what made that title different
const TFX_IN = (h) => { $('#tfx').innerHTML = h; };
const TITLE_FX = {
  '2021': { m: 'Decided on the last lap of the last race: the chequered flag falls, then the gold.', fx: (tl, img) => tl
    .call(() => { $('#tfx').className = 'tfx cheq'; TFX_IN(''); }).set('#tfx', { opacity: 1, xPercent: 0 })
    .set(img, { opacity: 1, filter: 'brightness(.25)' })
    .to('#tfx', { xPercent: 105, duration: 1.1, ease: 'power3.inOut' }).to(img, { filter: 'brightness(1)', duration: 0.6 }, '<0.4') },
  '2022': { m: 'A record 15 wins: the car builds itself one win at a time.', fx: (tl, img) => tl
    .call(() => { $('#tfx').className = 'tfx slices'; TFX_IN(Array.from({ length: 15 }, () => '<i></i>').join('')); }).set('#tfx', { opacity: 1 })
    .set(img, { opacity: 1 }).to('#tfx i', { scaleY: 0, duration: 0.35, stagger: 0.07, ease: 'power2.in', onStart: () => A.click(0.2) }) },
  '2023': { m: '19 wins from 22 races: gone before you see it arrive.', fx: (tl, img) => tl
    .call(() => { $('#tfx').className = 'tfx streak'; TFX_IN('<i></i>'); }).set('#tfx', { opacity: 1 })
    .fromTo('#tfx i', { xPercent: -120 }, { xPercent: 260, duration: 0.5, ease: 'power4.in' })
    .fromTo(img, { opacity: 0, xPercent: -60, filter: 'blur(20px)' }, { opacity: 1, xPercent: 0, filter: 'blur(0px)', duration: 0.6, ease: 'expo.out' }, '<0.25') },
  '2024': { m: 'The fourth title, sealed by a win in the rain in Brazil: the car dries into gold.', fx: (tl, img) => tl
    .call(() => { $('#tfx').className = 'tfx wetfx'; TFX_IN(''); }).set('#tfx', { opacity: 1 })
    .fromTo(img, { opacity: 0, filter: 'blur(6px) saturate(.3) hue-rotate(190deg) brightness(.7)' }, { opacity: 1, filter: 'blur(0px) saturate(1) hue-rotate(0deg) brightness(1)', duration: 2, ease: 'sine.inOut' })
    .to('#tfx', { opacity: 0, duration: 1.6 }, '<0.4') }
};
let carI = 7, carBusy = false, carTL = null;
function teamPos(c) { return c.id === 'car_2016_STR11' ? 7 : CONSTRUCTORS[+c.y]; }
function panels(c) {
  const s = SEASONS.find(x => x.y === +c.y); const wins = c.id === 'car_2016_STR11' ? [] : (WINS[+c.y] || []);
  const era = c.y === '2026' ? PU_ERA.y2026 : PU_ERA.hybrid; const tp = teamPos(c);
  const teamName = c.id === 'car_2016_STR11' || c.y === '2015' ? 'Toro Rosso' : 'Red Bull';
  const seasonNote = c.y === '2016' ? '<p class="pn">2016 figures cover both cars across the season.</p>' : '';
  return `<div class="pnl"><div class="pnl-h">THE SEASON</div>
      <div class="kpis"><div><b>P${s.pos}</b><span>Drivers' championship</span></div><div><b>${s.w}</b><span>Wins</span></div><div><b>${s.pol}</b><span>Poles</span></div><div><b>${s.pod}</b><span>Podiums</span></div><div><b>${s.pts}</b><span>Points</span></div><div class="${tp === 1 ? 'g' : ''}"><b>P${tp}</b><span>${teamName} in the Constructors'</span></div></div>
      ${seasonNote}<p class="pn">${esc(c.note)}</p></div>
    <div class="pnl"><div class="pnl-h">POWER UNIT | ${esc(c.pu).toUpperCase()}</div><div class="era">${era.label}</div>
      <dl>${era.spec.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>
      <p class="pn">Rule values come from the FIA technical regulations. Teams never publish exact power or torque.</p></div>
    <div class="pnl"><div class="pnl-h">WINS IN THIS CAR | <span class="wc">${wins.length}</span></div>
      ${wins.length ? `<ol class="wins">${wins.map((w, i) => `<li><span>${String(i + 1).padStart(2, '0')}</span>${esc(w)}</li>`).join('')}</ol>` : `<p class="nowin">${c.y === '2015' ? 'No wins in the debut season. Points at 17, and the youngest driver ever to start a Grand Prix.' : 'No wins in the Toro Rosso. After four races he was promoted to Red Bull, and won his very first race for them.'}</p>`}</div>`;
}
function showCar(i, dir = 1, quiet = false) {
  carI = (i + CARS.length) % CARS.length; const c = CARS[carI]; const title = TITLE_YEARS.includes(c.y);
  $$('#years button').forEach((b, k) => { b.classList.toggle('on', k === carI); b.setAttribute('aria-selected', k === carI); });
  const on = $(`#years button[data-i="${carI}"]`); const row = $('#years'); row.scrollTo({ left: on.offsetLeft - row.clientWidth / 2 + on.clientWidth / 2, behavior: 'smooth' });
  const img = $('#bayImg');
  $('#chName').innerHTML = `<b>${esc(c.name)}</b><span>${c.y} | ${esc(c.team)} | #${c.num}</span><em>${esc(title ? (TITLE_FX[c.y]?.m || 'A title year.') : (TRANS[c.id]?.m || ''))}</em>`;
  $('#carPanels').innerHTML = panels(c);
  if (carTL) carTL.kill(); if (sfx && !quiet) { sfx.gen = (sfx.gen || 0) + 1; sfx.p = []; } const tl = carTL = gsap.timeline();
  if (!quiet) { carBusy = true; tl.eventCallback('onComplete', () => { carBusy = false; }); A.zoopReal(0.55, 1.1, dir); }
  const hero = $('#carHero');
  tl.to(img, { xPercent: -30 * dir, opacity: 0, filter: 'blur(12px)', duration: quiet ? 0 : 0.3, ease: 'power2.in' })
    .call(() => { img.src = `assets/img/${c.id}.webp`; img.alt = `${c.name}, ${c.team}, ${c.y}`;  })
    .set('#seal', { opacity: 0, scale: 2 }).set('#stadium', { opacity: 0 });
  if (title) {
    // Championship transition: the car rises out of the dark into gold light, then fireworks and the seal
    if (!quiet && TITLE_FX[c.y]) { tl.set(img, { xPercent: 0, yPercent: 0, scale: 1, clipPath: 'none' }); TITLE_FX[c.y].fx(tl, img); tl.call(() => TFX_IN('')).set(img, { yPercent: 0, scale: 1 }); }
    else tl.set(img, { xPercent: 0, yPercent: 18, scale: 0.94, opacity: 0, clipPath: 'none', filter: 'brightness(.2) sepia(.6)' });
    tl.call(() => { $('#tfx').className = 'tfx gold'; })
      .fromTo('#tfx', { opacity: 0 }, { opacity: 1, duration: 0.8 })
      .to(img, { yPercent: 0, scale: 1, opacity: 1, filter: 'brightness(1) sepia(0)', duration: quiet ? 0 : 1.2, ease: 'power3.out' }, '<0.2')
      .call(() => { if (quiet) return; if (sfx) { sfx.resize(); fireworkShow(sfx, A, 7, 2400); } A.crowd(3.5, 0.2); })
      .call(() => { $('#sealY').textContent = c.y; if (!quiet) A.hit(0.7); }, null, '+=0.3')
      .to('#seal', { opacity: 1, scale: 1, duration: 0.45, ease: 'back.out(2.2)' }, '<')
      .to('#tfx', { opacity: 0.45, duration: 1.2 });
  } else {
    tl.call(() => { $('#tfx').className = 'tfx'; gsap.set('#tfx', { opacity: 1 }); }).set(img, { xPercent: 0, yPercent: 0, scale: 1, opacity: 0, clipPath: 'none', filter: 'none' });
    const T = TRANS[c.id]; if (T && !quiet) T.fx(tl, img, dir); else tl.fromTo(img, { xPercent: 40 * dir, opacity: 0, filter: 'blur(12px) brightness(1.8)' }, { xPercent: 0, opacity: 1, filter: 'blur(0px) brightness(1)', duration: 0.7, ease: 'power3.out' });
    tl.fromTo('#chName em', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.6 }, '-=0.3');
  }
  tl.fromTo('#scan', { xPercent: -100, opacity: 1 }, { xPercent: 100, opacity: 0, duration: 0.9, ease: 'power2.inOut' }, title ? 0.2 : '-=0.5');
  gsap.fromTo('#carPanels .pnl', { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.7, stagger: 0.12, ease: 'power3.out', delay: quiet ? 0 : 0.4 });
  gsap.fromTo('#carPanels .wins li', { opacity: 0, x: -14 }, { opacity: 1, x: 0, duration: 0.35, stagger: 0.07, delay: quiet ? 0.3 : 0.8 });
  gsap.fromTo('#carPanels .kpis b', { opacity: 0, y: 12 }, { opacity: 1, y: 0, duration: 0.4, stagger: 0.06, delay: quiet ? 0.2 : 0.6 });
}

// ---------------------------------------------------------------- THE FORGE
function forge() {
  return `<section class="sec act forge" id="forge">
    <div class="fg-hero"><img src="assets/img/ed1.webp" alt="Max and his father Jos"><div class="fg-shade"></div>
      <div class="wrap fg-copy"><div class="kick">CHAPTER 02 | THE FORGE</div><h2 class="h2">Made, not born.</h2><p class="lead">Before the titles there was a father, a kart, the cold and the rain. This is where he was forged.</p></div></div>
    <div class="wrap">
      <div class="fg-pair" data-r="rise">
        <div class="fg-card"><div class="kick">THE FATHER</div><h3>${FORGE.jos.t}</h3><p>${FORGE.jos.s}</p></div>
        <div class="fg-card michael"><figure><img src="assets/img/ms.webp" alt="A young Max Verstappen with Michael Schumacher"><figcaption>A young Max with Michael Schumacher. Archive photograph.</figcaption></figure><div><div class="kick">THE LEGEND NEXT DOOR</div><h3>${FORGE.michael.t}</h3><blockquote>"${FORGE.michael.q}"</blockquote><p>${FORGE.michael.s}</p></div></div>
      </div>
      <div class="flags" data-r="rise">
        <div class="fl"><canvas data-flag="be"></canvas><small>BORN</small><b>Belgium</b><span>Hasselt, 30 September 1997</span></div>
        <div class="fl-arrow"><i></i></div>
        <div class="fl"><canvas data-flag="nl"></canvas><small>RACES FOR</small><b>The Netherlands</b><span>The nationality of his father, Jos</span></div>
      </div>
      ${rootsHTML()}
      <div class="fg-method" data-r="rise"><div class="kick">THE METHOD</div><h3>${FORGE.method.t}</h3><p>${FORGE.method.s}</p></div>
      <div class="kick kt-k" data-r="rise">THE KARTING YEARS</div>
      <h3 class="kt-h" data-r="mask">From age 4 to World Champion at 15.</h3>
      <div class="kart-line" id="kartLine"><i class="kl-fill" id="klFill"></i>${KART.map((k, i) => `<div class="kt" data-i="${i}"><span class="kt-dot"></span><div class="kt-y">${k.y}</div><div class="kt-c">${k.img ? `<img src="assets/img/${k.img}.webp" alt="" loading="lazy">` : ''}<b>${k.t}</b><p>${k.s}</p></div></div>`).join('')}</div>
    </div>
  </section>`;
}
// ---------------------------------------------------------------- IDENTITY
const LOGO_CAR = { logo1: 0, logo2: 2, logo3: 4, logo4: 7, logo5: 8, logo6: 12 };
function identity() {
  return `<section class="sec act identity" id="identity" data-grade="identity">
    <div class="wrap">
      <div class="kick" data-r="rise">CHAPTER 07 | TEAM IDENTITY</div>
      <h2 class="h2" data-r="mask">Six names.<br>One journey.</h2>
      <p class="lead" data-r="rise">The team changed its name with every new partner. Click a badge to see the car he drove under it.</p>
      <div class="ids">${LOGOS.map((l, i) => `<button class="idc" data-l="${l.id}" style="--d:${i}"><span class="id-y">${l.years}</span><img src="assets/img/${l.id}.webp" alt="${esc(l.name)}" loading="lazy"><b>${esc(l.name)}</b><span class="id-n">${esc(l.note)}</span><span class="id-go">SEE THE CAR</span></button>`).join('')}</div>
      ${teamHTML()}
      ${kitHTML()}
    </div>
  </section>`;
}

// ---------------------------------------------------------------- VAULT
const VAULT = {
  helmets: { list: HELMETS, cls: 'hel', title: 'Helmets', line: '12 special-edition helmets from his defining races: first win, titles, records, home races, Miami 2026 and the farewell to Zandvoort.' },
  suits: { list: SUITS, cls: 'suit', title: 'Race suits', line: '12 suits, from his debut at 17 to the 2026 specials.' },
  karting: { list: KARTING.map(k => ({ id: k.id, race: k.t, y: '', occ: k.occ, story: k.s, tag: 'karting' })), cls: 'kart', title: 'Karting', line: 'Where it began. Three kits, from age 4 to world champion at 15.' }
};
let vTab = 'helmets', vList = [], vI = 0, vTurn = null;
function vault() {
  return `<section class="sec act vault" id="vault" data-grade="vault">
    <div class="wrap">
      <div class="kick" data-r="rise">CHAPTER 08 | HELMETS AND SUITS</div>
      <h2 class="h2" data-r="mask">The vault.</h2>
      <p class="v-note" data-r="rise">Every race, occasion and result here is verified.</p>
      <p class="lead" data-r="rise" id="vLine"></p>
      <div class="ctrl"><div class="seg" id="vSeg" role="tablist"><button class="on" data-t="helmets">Helmets | 12</button><button data-t="suits">Suits | 12</button><button data-t="karting">Karting | 3</button></div><div class="seg" id="vFilter"></div></div>
      <div class="vgrid" id="vgrid"></div>
    </div>
  </section>
  <div class="viewer" id="viewer" role="dialog" aria-label="Viewer">
    <button class="nb v-x" id="vX">CLOSE</button>
    <button class="bay-arr l" id="vPrev" aria-label="Previous">&#8249;</button><button class="bay-arr r" id="vNext" aria-label="Next">&#8250;</button>
    <div class="v-in"><div class="v-img"><div class="v-spot"></div><img id="vImg" alt=""><div class="v-sheen" id="vSheen"></div><div class="v-sweep" id="vSweep"></div></div><div class="v-txt" id="vTxt"></div></div>
  </div>`;
}
function renderVault(filter = 'all') {
  const v = VAULT[vTab]; $('#vLine').textContent = v.line;
  const tags = ['all', ...new Set(v.list.map(x => x.tag))];
  $('#vFilter').innerHTML = vTab === 'karting' ? '' : tags.map(t => `<button data-f="${t}" class="${t === filter ? 'on' : ''}">${t === 'all' ? 'All' : t[0].toUpperCase() + t.slice(1)}</button>`).join('');
  $$('#vFilter button').forEach(b => b.addEventListener('click', () => { A.click(0.3); renderVault(b.dataset.f); }));
  vList = v.list.filter(x => filter === 'all' || x.tag === filter);
  $('#vgrid').className = 'vgrid ' + v.cls;
  $('#vgrid').innerHTML = vList.map((x, i) => `<button class="vc" data-i="${i}"><div class="vc-img"><img src="assets/img/${x.id}.webp" alt="${esc(x.race)} ${x.y}" loading="lazy"></div><div class="vc-t"><b>${esc(x.race)}</b><span>${x.y ? x.y + ' | ' : ''}${esc(x.tag)}</span>${x.occ ? `<em>${esc(x.occ)}</em>` : ''}</div></button>`).join('');
  $$('#vgrid .vc').forEach(b => { b.addEventListener('click', () => { A.click(0.35); gsap.timeline().to(b, { rotateY: 180, scale: 1.04, duration: 0.32, ease: 'power2.in' }).to(b, { rotateY: 360, scale: 1, duration: 0.38, ease: 'power2.out' }).set(b, { rotateY: 0 }).call(() => openViewer(+b.dataset.i), null, 0.45); }); b.addEventListener('mouseenter', () => A.click(0.1));
    b.addEventListener('pointermove', e => { const r = b.getBoundingClientRect(); const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5; gsap.to(b, { rotateY: x * 14, rotateX: -y * 10, duration: 0.4, ease: 'power2.out' }); b.style.setProperty('--mx', (x + 0.5) * 100 + '%'); });
    b.addEventListener('pointerleave', () => gsap.to(b, { rotateY: 0, rotateX: 0, duration: 0.6 })); });
  if (vTab === 'suits') gsap.fromTo('#vgrid .vc-img', { clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)' }, { clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', duration: 1.1, stagger: 0.16, ease: 'power3.inOut' });
  gsap.fromTo('#vgrid .vc', { opacity: 0, y: 60, rotateX: -28, scale: 0.94, filter: 'brightness(.2)' }, { opacity: 1, y: 0, rotateX: 0, scale: 1, filter: 'brightness(1)', duration: 0.9, stagger: 0.16, ease: 'power3.out', onStart: () => {} });
  $$('#vgrid .vc').forEach((b, i) => setTimeout(() => A.click(0.12), 200 + i * 160));
}
function openViewer(i) {
  vI = (i + vList.length) % vList.length; const x = vList[vI];
  $('#viewer').classList.add('on'); A.shutter();
  $('#vImg').src = `assets/img/${x.id}.webp`; $('#vImg').alt = `${x.race} ${x.y}`;
  const lab = vTab === 'karting' ? 'THE MOMENT' : 'THE DESIGN';
  $('#vTxt').innerHTML = `<div class="kick">${esc(x.tag).toUpperCase()}</div><h3>${esc(x.race)}</h3><div class="v-y">${x.y || ''}</div>
    ${x.occ ? `<div class="v-why">THE OCCASION</div><p>${esc(x.occ)}</p>` : ''}<div class="v-why">${lab}</div><p>${esc(x.story)}</p>
    ${x.result ? `<div class="v-why">THE RESULT</div><p class="v-r">${esc(x.result)}</p>` : ''}<div class="v-c">${vI + 1} / ${vList.length} | It turns on its own</div>`;
  gsap.killTweensOf('#vImg'); gsap.set('#vImg', { rotateY: 0 });
  const amp = vTab === 'helmets' ? 26 : vTab === 'suits' ? 16 : 8;
  if (vTab === 'suits') gsap.fromTo('#vImg', { opacity: 0, rotateY: -amp, clipPath: 'polygon(0 0, 100% 0, 100% 0, 0 0)' }, { opacity: 1, rotateY: 0, clipPath: 'polygon(0 0, 100% 0, 100% 100%, 0 100%)', duration: 1.3, ease: 'power3.inOut' });
  else gsap.fromTo('#vImg', { opacity: 0, rotateY: -amp * 2, scale: 0.88, filter: 'brightness(.2)' }, { opacity: 1, rotateY: 0, scale: 1, filter: 'brightness(1)', duration: 1.2, ease: 'power3.out' });
  // turntable: swings like a looping GIF, the light follows the turn
  if (vTurn) vTurn.kill(); vTurn = gsap.timeline({ repeat: -1, delay: 1.3, defaults: { ease: 'sine.inOut' } })
    .to('#vImg', { rotateY: amp, duration: 2.4 }).to('#vImg', { rotateY: -amp, duration: 4.8 }).to('#vImg', { rotateY: 0, duration: 2.4 });
  gsap.killTweensOf('#vSheen'); gsap.fromTo('#vSheen', { xPercent: -60 }, { xPercent: 60, duration: 4.8, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 1.3 });
  gsap.fromTo('#vSweep', { xPercent: -120, opacity: 1 }, { xPercent: 120, opacity: 0, duration: 1.4, ease: 'power2.inOut', delay: 0.4 });
  gsap.fromTo('.v-spot', { opacity: 0 }, { opacity: 1, duration: 0.8 });
  gsap.fromTo('#vTxt > *', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06, delay: 0.2 });
}
function closeViewer() { $('#viewer').classList.remove('on'); if (vTurn) vTurn.kill(); }

// ---------------------------------------------------------------- BUILD
export const ENTER = { ...ENTER1, ...ENTER_REST, grid: () => enterGrid(), glossary: () => enterGlossary(), intel: () => enterIntel(), voices: () => enterVoices(), atlas: () => enterAtlas(), identity: () => { revealTeam(); return gsap.fromTo('.idc img', { rotateY: -720, scale: 0.6, opacity: 0 }, { rotateY: 0, scale: 1, opacity: 1, duration: 1.8, stagger: 0.18, delay: 0.3, ease: 'power3.out' }); }, forge: () => { ENTER1.forge?.(); revealRoots(); }, regs: () => enterRegs(), garage: () => { showCar(carI, 1, true); gsap.set('#bayImg', { opacity: 0 }); ST.create({ trigger: '#carHero', start: 'top 75%', once: true, onEnter: () => { carBusy = false; showCar(carI, 1, false); } }); } };
export function buildActs(mount) {
  mount.insertAdjacentHTML('beforeend', forge() + garage() + identity() + vault() + regsHTML() + chaptersHTML() + gridHTML() + glossaryHTML() + intelHTML() + voicesHTML() + atlasHTML() + restHTML());
  initRegs(); initChapters(); initGlossary(); initVoices();
  const c = document.createElement('canvas'); c.id = 'sfx'; document.body.appendChild(c); sfx = new FX(c);
  // garage
  $$('#years button').forEach(b => b.addEventListener('click', () => { const i = +b.dataset.i; showCar(i, i >= carI ? 1 : -1); }));
  $('#bayPrev').addEventListener('click', () => showCar(carI - 1, -1));
  $('#bayNext').addEventListener('click', () => showCar(carI + 1, 1));
  addEventListener('keydown', e => {
    if ($('#viewer').classList.contains('on')) { if (e.key === 'Escape') closeViewer(); if (e.key === 'ArrowRight') openViewer(vI + 1); if (e.key === 'ArrowLeft') openViewer(vI - 1); return; }
    if (location.hash === '#garage') { if (e.key === 'ArrowRight') showCar(carI + 1, 1); if (e.key === 'ArrowLeft') showCar(carI - 1, -1); }
  });
  showCar(carI, 1, true);
  // karting timeline fills as it scrolls
  gsap.fromTo('#klFill', { scaleY: 0 }, { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '#kartLine', start: 'top 70%', end: 'bottom 70%', scrub: true } });
  $$('#kartLine .kt').forEach(k => gsap.fromTo(k, { opacity: 0, x: 40 }, { opacity: 1, x: 0, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: k, start: 'top 80%', onEnter: () => A.click(0.25) } }));
  // identity
  $$('.idc').forEach(b => b.addEventListener('click', () => { const i = LOGO_CAR[b.dataset.l]; A.click(0.4); location.hash = 'garage'; setTimeout(() => showCar(i, 1), 900); }));
  $$('.cw-cab').forEach(b => b.addEventListener('click', () => { A.click(0.35); $('#carHero').scrollIntoView({ behavior: 'smooth', block: 'center' }); setTimeout(() => showCar(+b.dataset.i, 1), 450); }));
  $$('canvas[data-flag]').forEach(c => flag(c, c.dataset.flag));
  initKit({ car: i => { location.hash = 'garage'; setTimeout(() => showCar(i, 1), 900); }, vault: (t, id) => { location.hash = 'vault'; setTimeout(() => { vTab = t; $$('#vSeg button').forEach(x => x.classList.toggle('on', x.dataset.t === t)); renderVault('all'); openViewer(Math.max(0, vList.findIndex(x => x.id === id))); }, 900); } });
  gsap.fromTo('.idc', { opacity: 0, y: 60, rotateX: -25 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.9, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: '.ids', start: 'top 80%' } });
  // vault
  $$('#vSeg button').forEach(b => b.addEventListener('click', () => { $$('#vSeg button').forEach(x => x.classList.toggle('on', x === b)); vTab = b.dataset.t; A.click(0.35); renderVault('all'); }));
  $('#vX').addEventListener('click', closeViewer); $('#vPrev').addEventListener('click', () => openViewer(vI - 1)); $('#vNext').addEventListener('click', () => openViewer(vI + 1));
  $('#viewer').addEventListener('click', e => { if (e.target.id === 'viewer') closeViewer(); });
  document.body.appendChild($('#viewer'));
  renderVault('all');
}
