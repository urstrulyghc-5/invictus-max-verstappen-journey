import { initTele, mountTele, setWet, loadTele } from './telemetry.js';
// FORGED | Session 1 chapters: The Licence, Critics and Crashes, Rain Man, and the seasons 2021, 2022, 2023.
// Every result below is taken from the official season classification (Wikipedia season pages, checked Dec 2026).
import * as A from './audio.js';
const gsap = window.gsap, ST = window.ScrollTrigger;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// ---------------------------------------------------------------- season data
// [round name, date, race result ('R' = retired), pole, fastest lap, sprint result or '', note]
const CAL = {
  2021: [
    ['Bahrain', '28 Mar', 2, 1, 0, '', 'Passed Hamilton late on but off the track, so he gave the place back. Second by 0.7 seconds.'],
    ['Emilia Romagna', '18 Apr', 1, 0, 0, '', 'A wet start at Imola. Took the lead at turn one and won.'],
    ['Portugal', '2 May', 2, 0, 0, '', ''],
    ['Spain', '9 May', 2, 0, 1, '', ''],
    ['Monaco', '23 May', 1, 0, 0, '', 'First Monaco win. Took the championship lead for the first time.'],
    ['Azerbaijan', '6 Jun', 'R', 0, 1, '', 'Leading with five laps left when a rear tyre failed at full speed.'],
    ['France', '20 Jun', 1, 1, 1, '', 'Passed Hamilton on the second to last lap.'],
    ['Styria', '27 Jun', 1, 1, 0, '', ''],
    ['Austria', '4 Jul', 1, 1, 1, '', 'Grand slam weekend: pole, win, fastest lap.'],
    ['Britain', '18 Jul', 'R', 1, 0, 1, 'Won the first ever sprint, then hit the barrier at Copse after contact with Hamilton: a 51g impact.'],
    ['Hungary', '1 Aug', 9, 0, 0, '', 'Collected in a first lap crash. Ninth in a damaged car.'],
    ['Belgium', '29 Aug', 1, 1, 0, '', 'Rain. Only laps behind the safety car. Half points.'],
    ['Netherlands', '5 Sep', 1, 1, 0, '', 'Home win from pole in front of a sea of orange.'],
    ['Italy', '12 Sep', 'R', 1, 0, 2, 'Collided with Hamilton at the first chicane. His car landed on the Mercedes, the halo took the blow.'],
    ['Russia', '26 Sep', 2, 0, 0, '', 'Started last after an engine change. Rain late on: second.'],
    ['Turkey', '10 Oct', 2, 0, 0, '', 'The white Honda tribute livery.'],
    ['United States', '24 Oct', 1, 1, 0, '', ''],
    ['Mexico City', '7 Nov', 1, 0, 0, '', 'Round the outside of both Mercedes at turn one.'],
    ['Sao Paulo', '14 Nov', 2, 0, 0, 2, ''],
    ['Qatar', '21 Nov', 2, 0, 1, '', 'From seventh on the grid after a penalty.'],
    ['Saudi Arabia', '5 Dec', 2, 0, 0, '', 'The most chaotic race of the year. Level on points going to the final.'],
    ['Abu Dhabi', '12 Dec', 1, 1, 1, '', 'Level on points. A late safety car, fresh softs, one lap. World Champion.']
  ],
  2022: [
    ['Bahrain', '20 Mar', 'R', 0, 0, '', 'Fuel system failure while running second.'],
    ['Saudi Arabia', '27 Mar', 1, 0, 0, '', 'A duel with Leclerc settled in the last laps.'],
    ['Australia', '10 Apr', 'R', 0, 0, '', 'Another fuel problem. 46 points behind Leclerc after three races.'],
    ['Emilia Romagna', '24 Apr', 1, 1, 1, 1, 'A perfect weekend: pole, sprint, win, fastest lap.'],
    ['Miami', '8 May', 1, 0, 1, '', ''],
    ['Spain', '22 May', 1, 0, 0, '', 'Went off into the gravel, recovered, won. Took the championship lead.'],
    ['Monaco', '29 May', 3, 0, 0, '', ''],
    ['Azerbaijan', '12 Jun', 1, 0, 0, '', ''],
    ['Canada', '19 Jun', 1, 1, 0, '', ''],
    ['Britain', '3 Jul', 7, 0, 0, '', 'Floor damage from debris.'],
    ['Austria', '10 Jul', 2, 1, 1, 1, ''],
    ['France', '24 Jul', 1, 0, 0, '', 'Leclerc crashed out of the lead.'],
    ['Hungary', '31 Jul', 1, 0, 0, '', 'From tenth. Spun 360 degrees. Still won.'],
    ['Belgium', '28 Aug', 1, 0, 1, '', 'From 14th after an engine penalty. Won by almost 18 seconds.'],
    ['Netherlands', '4 Sep', 1, 1, 1, '', ''],
    ['Italy', '11 Sep', 1, 0, 0, '', 'From seventh after a grid penalty.'],
    ['Singapore', '2 Oct', 7, 0, 0, '', ''],
    ['Japan', '9 Oct', 1, 1, 0, '', 'Rain-shortened race. Champion for the second time.'],
    ['United States', '23 Oct', 1, 0, 0, '', ''],
    ['Mexico City', '30 Oct', 1, 1, 0, '', 'Win number 14: a new record for one season.'],
    ['Sao Paulo', '13 Nov', 6, 0, 0, 4, ''],
    ['Abu Dhabi', '20 Nov', 1, 1, 0, '', 'Win number 15. 454 points, then a record.']
  ],
  2023: [
    ['Bahrain', '5 Mar', 1, 1, 0, '', ''],
    ['Saudi Arabia', '19 Mar', 2, 0, 1, '', 'From 15th on the grid after a driveshaft failure in qualifying.'],
    ['Australia', '2 Apr', 1, 1, 0, '', ''],
    ['Azerbaijan', '30 Apr', 2, 0, 0, 3, ''],
    ['Miami', '7 May', 1, 0, 1, '', 'From ninth to first. The streak of ten begins.'],
    ['Monaco', '28 May', 1, 1, 0, '', ''],
    ['Spain', '4 Jun', 1, 1, 1, '', ''],
    ['Canada', '18 Jun', 1, 1, 0, '', 'Red Bull Racing\'s 100th Grand Prix win.'],
    ['Austria', '2 Jul', 1, 1, 1, 1, ''],
    ['Britain', '9 Jul', 1, 1, 1, '', ''],
    ['Hungary', '23 Jul', 1, 0, 1, '', ''],
    ['Belgium', '30 Jul', 1, 0, 0, 1, 'From sixth after a grid penalty.'],
    ['Netherlands', '27 Aug', 1, 1, 0, '', 'Ninth win in a row, equalling the record.'],
    ['Italy', '3 Sep', 1, 0, 0, '', 'Tenth win in a row. A new record.'],
    ['Singapore', '17 Sep', 5, 0, 0, '', 'The only race of 2023 he did not finish on the podium.'],
    ['Japan', '24 Sep', 1, 1, 1, '', ''],
    ['Qatar', '8 Oct', 1, 1, 1, 2, 'Champion for the third time on Saturday, in the sprint.'],
    ['United States', '22 Oct', 1, 0, 0, 1, ''],
    ['Mexico City', '29 Oct', 1, 0, 0, '', ''],
    ['Sao Paulo', '5 Nov', 1, 1, 0, 1, ''],
    ['Las Vegas', '18 Nov', 1, 0, 0, '', 'In the Elvis suit.'],
    ['Abu Dhabi', '26 Nov', 1, 1, 1, '', 'Win number 19 of 22.']
  ]
  ,2024: [
    ['Bahrain', '2 Mar', 1, 1, 1, '', 'Grand slam to open the season.'],
    ['Saudi Arabia', '9 Mar', 1, 1, 0, '', ''],
    ['Australia', '24 Mar', 'R', 1, 0, '', 'A rear brake caught fire. First retirement in two years.'],
    ['Japan', '7 Apr', 1, 1, 1, '', ''],
    ['China', '21 Apr', 1, 1, 0, 1, ''],
    ['Miami', '5 May', 2, 1, 0, 1, ''],
    ['Emilia Romagna', '19 May', 1, 1, 0, '', 'Held off Norris by less than a second.'],
    ['Monaco', '26 May', 6, 0, 0, '', ''],
    ['Canada', '9 Jun', 1, 0, 0, '', 'Won in changing conditions.'],
    ['Spain', '23 Jun', 1, 0, 0, '', 'His last win for ten races.'],
    ['Austria', '30 Jun', 5, 1, 0, 1, 'Collided with Norris while fighting for the lead.'],
    ['Britain', '7 Jul', 2, 0, 0, '', ''],
    ['Hungary', '21 Jul', 5, 0, 0, '', ''],
    ['Belgium', '28 Jul', 4, 0, 0, '', 'From 11th after an engine penalty.'],
    ['Netherlands', '25 Aug', 2, 0, 0, '', ''],
    ['Italy', '1 Sep', 6, 0, 0, '', ''],
    ['Azerbaijan', '15 Sep', 5, 0, 0, '', ''],
    ['Singapore', '22 Sep', 2, 0, 0, '', ''],
    ['United States', '20 Oct', 3, 0, 0, 1, ''],
    ['Mexico City', '27 Oct', 6, 0, 0, '', 'Two penalties for his battle with Norris.'],
    ['Sao Paulo', '3 Nov', 1, 0, 1, 4, 'From 17th on the grid, in the rain. The win that decided the title.'],
    ['Las Vegas', '23 Nov', 5, 0, 0, '', 'Fifth was enough. World Champion for the fourth time.'],
    ['Qatar', '1 Dec', 1, 0, 0, 8, ''],
    ['Abu Dhabi', '8 Dec', 6, 0, 0, '', '']
  ],
  2025: [
    ['Australia', '16 Mar', 2, 0, 0, '', ''],
    ['China', '23 Mar', 4, 0, 0, 3, ''],
    ['Japan', '6 Apr', 1, 1, 0, '', 'Pole and the win at Suzuka, his fourth in a row there.'],
    ['Bahrain', '13 Apr', 6, 0, 0, '', ''],
    ['Saudi Arabia', '20 Apr', 2, 1, 0, '', ''],
    ['Miami', '4 May', 4, 1, 0, '', ''],
    ['Emilia Romagna', '18 May', 1, 0, 1, '', 'Round the outside of Piastri at Tamburello on lap one.'],
    ['Monaco', '25 May', 4, 0, 0, '', ''],
    ['Spain', '1 Jun', 10, 0, 0, '', 'A penalty for contact with Russell.'],
    ['Canada', '15 Jun', 2, 0, 0, '', ''],
    ['Austria', '29 Jun', 'R', 0, 0, '', 'Hit by Antonelli at turn three on lap one.'],
    ['Britain', '6 Jul', 5, 1, 0, '', ''],
    ['Belgium', '27 Jul', 4, 0, 0, 1, ''],
    ['Hungary', '3 Aug', 9, 0, 0, '', ''],
    ['Netherlands', '31 Aug', 2, 0, 0, '', '104 points behind the leader after this race.'],
    ['Italy', '7 Sep', 1, 1, 0, '', 'The fastest lap in Formula 1 history for pole, then the win.'],
    ['Azerbaijan', '21 Sep', 1, 1, 1, '', ''],
    ['Singapore', '5 Oct', 2, 0, 0, '', ''],
    ['United States', '19 Oct', 1, 1, 0, 1, ''],
    ['Mexico City', '26 Oct', 3, 0, 0, '', ''],
    ['Sao Paulo', '9 Nov', 3, 0, 0, 4, 'From the pit lane to the podium.'],
    ['Las Vegas', '22 Nov', 1, 0, 1, '', ''],
    ['Qatar', '30 Nov', 1, 0, 0, 4, 'A strategy call that McLaren missed. 12 points behind with one race left.'],
    ['Abu Dhabi', '7 Dec', 1, 1, 0, '', 'Won from pole. Norris finished third and took the title by two points.']
  ],
  2026: [
    ['Australia', '8 Mar', 6, 0, 1, '', 'First race of the new rules, and Ford power.'],
    ['China', '15 Mar', 'R', 0, 0, '', ''],
    ['Japan', '29 Mar', 8, 0, 0, '', ''],
    ['Miami', '3 May', 5, 0, 0, 5, 'The pink Miami helmet.'],
    ['Canada', '24 May', 3, 0, 0, 7, 'First podium of the new era.'],
    ['Monaco', '7 Jun', 'R', 0, 0, '', ''],
    ['Barcelona', '14 Jun', 4, 0, 0, '', ''],
    ['Austria', '28 Jun', 2, 0, 0, '', ''],
    ['Britain', '5 Jul', 'R', 0, 0, 6, 'Rear wing failure.'],
    ['Belgium', '19 Jul', 3, 0, 0, '', ''],
    ['Hungary', '26 Jul', 2, 0, 0, '', ''],
    ['Netherlands', '23 Aug', 'R', 0, 0, 6, 'The last Dutch Grand Prix. Out at the end of lap one.'],
    ['Italy', '6 Sep', 3, 0, 0, '', ''],
    ['Madrid', '13 Sep', 2, 0, 0, '', 'The new Madring street circuit.'],
    ['Azerbaijan', '26 Sep', 2, 0, 0, '', ''],
    ['Bahrain (at Sepang)', '4 Oct', 1, 1, 1, '', 'The Bahrain Grand Prix, moved to Malaysia. His first win of 2026, after 15 races.'],
    ['Singapore', '11 Oct', 1, 1, 0, 1, 'Pole, sprint and Grand Prix. His first Singapore win.'],
    ['United States', '25 Oct', 3, 0, 0, '', ''],
    ['Mexico City', '1 Nov', 1, 0, 0, '', 'From fifth to first.'],
    ['Sao Paulo', '8 Nov', 2, 0, 0, '', 'From 21st on the grid to second.'],
    ['Las Vegas', '21 Nov', 1, 1, 0, '', 'From pole.'],
    ['Qatar', '29 Nov', 4, 0, 0, '', 'Second in the championship confirmed.'],
    ['Abu Dhabi', '6 Dec', 1, 0, 0, '', 'Passed Piastri on lap 57 of 58. A record sixth Abu Dhabi win.']
  ]
};
const SEASON = {
  2021: { car: 'car_2021', title: 'The war.', line: 'Twenty-two rounds against Lewis Hamilton. They arrived at the final race level on points.', stats: [['Wins', 10], ['Poles', 10], ['Podiums', 18], ['Points', 395.5]], pos: 'World Champion',
    beats: [['Monaco', 'First win in the principality, and the championship lead for the first time.'], ['Silverstone', 'Contact at Copse on lap one. A 51g impact. He walked away.'], ['Monza', 'The two cars tangled. His Red Bull ended up on top of the Mercedes, and the halo took the blow.'], ['Abu Dhabi', 'Level on 369.5 points each. A late safety car, a final lap on fresh soft tyres, and the pass at turn five.']] },
  2022: { car: 'car_2022', title: 'The response.', line: 'Two retirements in the first three races. Then he won 15 times, a new record.', stats: [['Wins', 15], ['Poles', 7], ['Podiums', 17], ['Points', 454]], pos: 'World Champion',
    beats: [['The slow start', 'Fuel system failures in Bahrain and Australia. 46 points behind Leclerc.'], ['Hungary', 'Started tenth, spun on his own, and still won.'], ['Spa', 'From 14th on the grid to win by almost 18 seconds.'], ['Suzuka', 'Champion again in the rain, at Honda\'s home race.']] },
  2023: { car: 'car_2023', title: 'The record.', line: '19 wins from 22 races. Ten in a row. The most dominant season in Formula 1 history.', stats: [['Wins', 19], ['Poles', 12], ['Podiums', 21], ['Points', 575]], pos: 'World Champion',
    beats: [['Miami to Monza', 'Ten wins in a row, a Formula 1 record.'], ['Singapore', 'Fifth. The only time all year he missed the podium.'], ['Qatar', 'Champion for the third time in the Saturday sprint.'], ['575 points', 'A record total, and a win rate of 86 percent.']] },
  2024: { car: 'car_2024', title: 'The fourth.', line: 'Seven wins in the first ten races, then ten without one. He held on, and won it in Brazil in the rain.', stats: [['Wins', 9], ['Poles', 8], ['Podiums', 14], ['Points', 437]], pos: 'World Champion',
    beats: [['The fast start', 'Seven wins from the first ten races.'], ['The drought', 'Ten races without a win as McLaren caught up.'], ['Brazil', 'From 17th on a soaking grid to the win.'], ['Las Vegas', 'Fifth place sealed title number four with two races to spare.']] },
  2025: { car: 'car_2025', title: 'Two points.', line: '104 points behind after Zandvoort. Six wins in the last nine races. He missed a fifth title by two points.', stats: [['Wins', 8], ['Poles', 8], ['Podiums', 15], ['Points', 421]], pos: 'Runner-up',
    beats: [['Imola', 'Round the outside of Piastri on the first lap.'], ['Zandvoort', '104 points behind the leader.'], ['Monza', 'The fastest lap in Formula 1 history, then the win.'], ['Abu Dhabi', 'Won from pole. Lost the title by two points.']] },
  2026: { car: 'car_2026', title: 'The comeback.', line: 'New rules, a new Ford-backed engine, and number 3. No win in the first 15 races, then five in the last eight.', stats: [['Wins', 5], ['Poles', 3], ['Podiums', 14], ['Points', 341]], pos: 'Runner-up',
    beats: [['The winter', 'Fifteen races without a win. Retirements in China, Monaco, Silverstone and Zandvoort.'], ['Sepang', 'The Bahrain Grand Prix, run in Malaysia. The first win of the new era.'], ['Brazil', 'From 21st on the grid to second.'], ['Abu Dhabi', 'Passed Piastri on the 57th of 58 laps. A record sixth win there.']] }
};


const RIVAL = {
  2021: { img: 'rival_2021', team: 'Mercedes', who: 'Lewis Hamilton', num: 44, col: '#00d2be', me: 395.5, them: 387.5, line: 'Champion by eight points, on the last lap of the last race.' },
  2022: { img: 'rival_2022', team: 'Ferrari', who: 'Charles Leclerc', num: 16, col: '#dc0000', me: 454, them: 308, line: 'Leclerc led early. By the end, the gap was 146 points.' },
  2023: { img: '', team: 'Red Bull Racing', who: 'Sergio Perez', num: 11, col: '#3671c6', me: 575, them: 285, line: 'No real rival. The runner-up was his own team-mate, 290 points behind.' },
  2024: { img: 'rival_2024', team: 'McLaren', who: 'Lando Norris', num: 4, col: '#ff8000', me: 437, them: 374, line: 'McLaren had the faster car by the end. He won the title by 63 points.' },
  2025: { img: 'rival_2024', team: 'McLaren', who: 'Lando Norris', num: 4, col: '#ff8000', me: 421, them: 423, line: 'Norris took the title by two points.', lost: 1 },
  2026: { img: 'rival_2026', team: 'McLaren', who: 'Oscar Piastri', num: 81, col: '#ff8000', me: 341, them: 200, line: 'The last duel of the year: the pass for the win in Abu Dhabi. The title went to Kimi Antonelli of Mercedes, 101 points ahead.', duel: 1 }
};
function rivalHTML(y) {
  const R = RIVAL[y]; const mx = Math.max(R.me, R.them);
  return `<div class="kick ss-k">${R.duel ? 'THE FINAL DUEL' : 'THE RIVAL'}</div>
  <div class="duel" id="duel${y}" style="--tc:${R.col}"><div class="du-sweep"></div>
    <div class="du-side me"><img src="assets/img/${SEASON[y].car}.webp" alt=""><div class="du-n"><b>Max Verstappen</b><span>Red Bull Racing</span></div></div>
    <div class="du-mid"><div class="du-badge"><span>${R.num}</span></div><div class="du-vs">VS</div></div>
    <div class="du-side them ${R.img ? '' : 'none'}${R.lost ? '' : ''}">${R.img ? `<img src="assets/img/${R.img}.webp" alt="${esc(R.team)} of ${esc(R.who)}" class="${y === 2025 ? 'quiet' : ''}">` : ''}<div class="du-n"><b>${esc(R.who)}</b><span>${esc(R.team)} | #${R.num}</span></div></div>
    <div class="du-bars"><div><span>Verstappen</span><i><b style="--w:${R.me / mx * 100}%"></b></i><em data-to="${R.me}">0</em></div><div class="t"><span>${esc(R.who.split(' ').pop())}</span><i><b style="--w:${R.them / mx * 100}%"></b></i><em data-to="${R.them}">0</em></div></div>
    <p class="du-line">${esc(R.line)}</p>
  </div>`;
}
function enterDuel(y) {
  const root = '#duel' + y; const tl = gsap.timeline({ scrollTrigger: { trigger: root, start: 'top 80%' } });
  tl.fromTo(`${root} .du-sweep`, { xPercent: 110 }, { xPercent: -110, duration: 1.1, ease: 'power2.inOut' })
    .fromTo(`${root} .me img`, { x: -160, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, ease: 'power3.out' }, 0.3)
    .fromTo(`${root} .them img`, { x: 160, opacity: 0 }, { x: 0, opacity: y === 2025 ? 0.55 : 1, duration: 0.9, ease: 'power3.out' }, 0.3)
    .fromTo(`${root} .du-badge`, { rotateY: -540, scale: 0.4, opacity: 0 }, { rotateY: 0, scale: 1, opacity: 1, duration: 1.4, ease: 'power3.out' }, 0.5)
    .fromTo(`${root} .du-vs`, { opacity: 0, scale: 2 }, { opacity: 1, scale: 1, duration: 0.4, ease: 'back.out(2)' }, 1.4)
    .fromTo(`${root} .du-bars b`, { width: '0%' }, { width: (i, el) => el.style.getPropertyValue('--w'), duration: 1.4, stagger: 0.15, ease: 'power3.out' }, 1.5)
    .call(() => $$(`${root} .du-bars em`).forEach(e => { const o = { v: 0 }, to = +e.dataset.to; gsap.to(o, { v: to, duration: 1.4, ease: 'power3.out', onUpdate: () => { e.textContent = to % 1 ? o.v.toFixed(1) : Math.round(o.v); } }); }), null, 1.5)
    .fromTo(`${root} .du-line`, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.6 }, 2.4);
}

function seasonHTML(y) {
  const S = SEASON[y], cal = CAL[y];
  return `<section class="sec act season" id="s${y}" data-grade="career"><div class="wrap">
    <div class="ss-hero"><div class="ss-y" data-count="${y}">${y}</div>
      <div class="ss-t"><div class="kick">CHAPTER ${{ 2021: '09', 2022: '10', 2023: '11', 2024: '12', 2025: '13', 2026: '14' }[y]} | SEASON ${y} | ${esc(S.pos)}</div><h2 class="h2">${esc(S.title)}</h2><p class="lead">${esc(S.line)}</p></div>
      <img class="ss-car" src="assets/img/${S.car}.webp" alt="Red Bull car of ${y}"></div>
    <div class="ss-stats">${S.stats.map(([l, v]) => `<div><b data-to="${v}">0</b><span>${l}</span></div>`).join('')}</div>
    <div class="kick ss-k">THE CALENDAR | ${cal.length} ROUNDS | TAP A RACE</div>
    <div class="cal" id="cal${y}">${cal.map((r, i) => { const cls = r[2] === 1 ? 'w' : r[2] === 'R' ? 'r' : r[2] <= 3 ? 'p' : 'o'; return `<button class="cl ${cls}" data-i="${i}"><small>R${i + 1}</small><b>${r[2] === 'R' ? 'OUT' : 'P' + r[2]}</b><span>${esc(r[0])}</span>${r[3] ? '<i class="pl">POLE</i>' : ''}</button>`; }).join('')}</div>
    <div class="cal-legend"><span class="w">Win</span><span class="p">Podium</span><span class="o">Other finish</span><span class="r">Retired</span></div>
    <div class="cal-card" id="cc${y}"></div>
    ${rivalHTML(y)}
    <div class="kick ss-k">THE MOMENTS</div>
    <div class="beats">${S.beats.map(([h, s], i) => `<div class="bt"><span>${String(i + 1).padStart(2, '0')}</span><b>${esc(h)}</b><p>${esc(s)}</p></div>`).join('')}</div>
  </div></section>`;
}
function pickRace(y, i) {
  const r = CAL[y][i]; $$(`#cal${y} .cl`).forEach((b, k) => b.classList.toggle('on', k === i)); A.click(0.3);
  const res = r[2] === 'R' ? 'Retired' : r[2] === 1 ? 'Winner' : 'Finished P' + r[2];
  $(`#cc${y}`).innerHTML = `<div class="cc-h"><small>Round ${i + 1} | ${esc(r[1])} ${y}</small><b>${esc(r[0])} Grand Prix</b></div><div class="cc-res ${r[2] === 1 ? 'w' : r[2] === 'R' ? 'r' : ''}">${res}</div>
    <div class="cc-tags">${r[3] ? '<span>Pole position</span>' : ''}${r[4] ? '<span>Fastest lap</span>' : ''}${r[5] ? `<span>Sprint P${r[5]}</span>` : ''}</div>${r[6] ? `<p>${esc(r[6])}</p>` : ''}`;
  gsap.fromTo(`#cc${y} > *`, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.45, stagger: 0.06, ease: 'power3.out' });
}
function enterSeason(y) {
  const root = '#s' + y;
  gsap.fromTo(`${root} .ss-y`, { opacity: 0, scale: 1.25, filter: 'blur(14px)' }, { opacity: 0.07, scale: 1, filter: 'blur(0px)', duration: 1.4, ease: 'power3.out' });
  gsap.fromTo(`${root} .ss-car`, { opacity: 0, x: 120 }, { opacity: 1, x: 0, duration: 1.2, delay: 0.3, ease: 'power3.out' });
  gsap.fromTo(`${root} .ss-t > *`, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.12, delay: 0.2, ease: 'power3.out' });
  $$(`${root} .ss-stats b`).forEach((b, k) => { const o = { v: 0 }, to = +b.dataset.to; gsap.to(o, { v: to, duration: 1.6, delay: 0.6 + k * 0.12, ease: 'power3.out', onUpdate: () => { b.textContent = to % 1 ? o.v.toFixed(1) : Math.round(o.v); } }); });
  // calendar: rounds light up one by one, in race order
  gsap.fromTo(`${root} .cl`, { opacity: 0, y: 24, scale: 0.9 }, { opacity: 1, y: 0, scale: 1, duration: 0.45, stagger: 0.07, delay: 1.0, ease: 'back.out(1.6)', onComplete: () => pickRace(y, CAL[y].length - 1) });
  enterDuel(y);
  gsap.fromTo(`${root} .bt`, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.8, stagger: 0.15, ease: 'power3.out', scrollTrigger: { trigger: `${root} .beats`, start: 'top 85%' } });
}

// ---------------------------------------------------------------- The Licence
const LIC = [
  ['3 Oct 2014', 'Suzuka', 'First practice session for Toro Rosso at 17 years and 3 days: the youngest driver ever on track at a Grand Prix weekend.'],
  ['2014', 'Formula 3', 'One season in cars: ten wins in the FIA European Formula 3 Championship, third overall.'],
  ['15 Mar 2015', 'Melbourne', 'Formula 1 debut at 17 years and 166 days, the youngest starter in history. He did not yet have a road driving licence.'],
  ['29 Mar 2015', 'Sepang', 'Seventh place: the youngest points scorer in Formula 1, at 17 years and 180 days.'],
  ['2016', 'The Max rule', 'The FIA set a minimum age of 18 for a superlicence, plus 40 points from junior series. Nobody can now start younger than he did.'],
  ['15 May 2016', 'Barcelona', 'First race for Red Bull Racing. Won at 18 years and 228 days, the youngest winner in Formula 1.']
];
function licenceHTML() {
  return `<section class="sec act licence" id="licence"><div class="wrap">
    <div class="kick" data-r="rise">CHAPTER 03 | THE LICENCE</div>
    <h2 class="h2" data-r="mask">Formula 1 at 17.<br>No road licence.</h2>
    <p class="lead" data-r="rise">He could race at 300 km/h before he was allowed to drive to the circuit.</p>
    <div class="age-meter"><div class="am-l"><small>AGE AT DEBUT</small><b id="ageY">17</b><span>years</span><b id="ageD">166</b><span>days</span></div>
      <div class="am-bar"><i id="ageFill"></i><span style="left:${(17 + 166 / 365 - 16) / 4 * 100}%">Max<br>17.45</span><span class="rule" style="left:50%">Minimum age<br>from 2016: 18</span></div></div>
    <div class="lic">${LIC.map(([d, w, s], i) => `<div class="li"><div class="li-d">${esc(d)}</div><div class="li-w">${esc(w)}</div><p>${esc(s)}</p></div>`).join('')}</div>
    <div class="card-lic" id="cardLic"><div class="cl-top">FIA SUPER LICENCE</div><div class="cl-row"><div class="cl-ph">33</div><div><b>VERSTAPPEN, MAX</b><span>Nationality: Netherlands</span><span>Issued 2015 | Age 17</span><span class="stamp">VALID</span></div></div><div class="cl-note">Illustration, not the real document</div></div>
  </div></section>`;
}
function enterLicence() {
  gsap.fromTo('#ageFill', { width: '0%' }, { width: `${(17 + 166 / 365 - 16) / 4 * 100}%`, duration: 1.6, delay: 0.4, ease: 'power3.out' });
  const o = { d: 0 }; gsap.to(o, { d: 166, duration: 1.6, delay: 0.4, ease: 'power3.out', onUpdate: () => { $('#ageD').textContent = Math.round(o.d); } });
  gsap.fromTo('.li', { opacity: 0, x: -40 }, { opacity: 1, x: 0, duration: 0.7, stagger: 0.18, delay: 0.6, ease: 'power3.out' });
  gsap.fromTo('#cardLic', { opacity: 0, rotateY: -70, y: 30 }, { opacity: 1, rotateY: 0, y: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '#cardLic', start: 'top 85%' }, onComplete: () => gsap.fromTo('#cardLic .stamp', { scale: 2.4, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.35, ease: 'back.out(2)', onStart: () => A.hit(0.4) }) });
}

// ---------------------------------------------------------------- Critics and Crashes
const CRIT = [
  ['2016', 'The rule written for him', 'Rivals complained about his late moves under braking. During 2016 the FIA banned changing direction in the braking zone, a rule many called the Verstappen rule.', 'rule'],
  ['2018', 'Six difficult races', 'A crash in Bahrain qualifying, contact with Vettel in China, a collision with team-mate Ricciardo in Baku, a crash in Monaco practice that ruled him out of qualifying.', 'crash'],
  ['Canada 2018', 'Tired of the questions', 'He told reporters he was tired of being asked about the mistakes. That weekend he finished third.', 'talk'],
  ['Austria 2018', 'The answer', 'Two races later he won at the Red Bull Ring, then won again in Mexico.', 'win'],
  ['Brazil 2018', 'Leading, then hit', 'While leading, he was hit by the lapped Ocon. He finished second, pushed Ocon after the race, and was given public service.', 'crash'],
  ['2021 onward', 'The answer, again', 'Four World Championships. The questions changed.', 'win']
];
function criticsHTML() {
  return `<section class="sec act critics" id="critics"><div class="wrap">
    <div class="kick" data-r="rise">CHAPTER 04 | CRITICS AND CRASHES</div>
    <h2 class="h2" data-r="mask">Too young.<br>Too aggressive.</h2>
    <p class="lead" data-r="rise">The answer always came on Sunday.</p>
    <div class="crit">${CRIT.map(([y, h, s, k], i) => `<div class="cr ${k}"><div class="cr-y">${esc(y)}</div><div class="cr-b"><b>${esc(h)}</b><p>${esc(s)}</p></div><i class="cr-i"></i></div>`).join('')}</div>
    <div class="cr-sum"><div><b>2018</b><span>The year the doubts were loudest. He finished it fourth, with two wins and 11 podiums.</span></div></div>
  </div></section>`;
}
function enterCritics() {
  $$('.cr').forEach((el, i) => {
    const crash = el.classList.contains('crash');
    gsap.fromTo(el, { opacity: 0, x: i % 2 ? 80 : -80 }, { opacity: 1, x: 0, duration: 0.7, ease: crash ? 'power4.in' : 'power3.out', scrollTrigger: { trigger: el, start: 'top 88%' },
      onComplete: () => { if (crash) { gsap.fromTo(el, { x: -8 }, { x: 0, duration: 0.4, ease: 'elastic.out(1.2,0.3)' }); A.hit(0.25); } } });
  });
  gsap.fromTo('.cr-sum', { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.9, scrollTrigger: { trigger: '.cr-sum', start: 'top 88%' } });
}

// ---------------------------------------------------------------- Rain Man
const RAIN = [
  { race: 'Brazil 2016', grid: 4, low: 14, fin: 3, s: 'A late tyre gamble dropped him to 14th with 16 laps left. He passed car after car in the rain to finish third.' },
  { race: 'Germany 2019', grid: 2, low: 2, fin: 1, s: 'Hockenheim in changing conditions. Others crashed, he spun and recovered, and won.' },
  { race: 'Emilia Romagna 2021', grid: 3, low: 3, fin: 1, s: 'A wet start. Took the lead into the first corner and never gave it back.' },
  { race: 'Japan 2022', grid: 1, low: 1, fin: 1, s: 'The rain-shortened race that made him champion for the second time.' },
  { race: 'Sao Paulo 2024', grid: 17, low: 17, fin: 1, s: 'Seventeenth on a soaking grid. Won by almost 20 seconds.' }
];
function rainHTML() {
  return `<section class="sec act rain" id="rain"><canvas class="rain-cv" id="rainCv"></canvas><div class="wrap">
    <div class="kick" data-r="rise">CHAPTER 05 | RAIN MAN</div>
    <h2 class="h2" data-r="mask">When it rains,<br>he gets faster.</h2>
    <p class="lead" data-r="rise">In the wet the grip disappears and the car moves under you. Most drivers survive it. He attacks it.</p>
    <div class="rn">${RAIN.map((r, i) => `<div class="rr" data-i="${i}"><div class="rr-h"><b>${esc(r.race)}</b><span>Grid P${r.grid}${r.low !== r.grid ? ` | dropped to P${r.low}` : ''} | Finished P${r.fin}</span></div>
      <div class="rr-track"><i class="rr-dot" style="left:${(20 - r.grid) / 19 * 100}%"></i><em class="rr-grid" style="left:${(20 - r.grid) / 19 * 100}%">P${r.grid}</em><em class="rr-fin" style="left:${(20 - r.fin) / 19 * 100}%">P${r.fin}</em></div><p>${esc(r.s)}</p></div>`).join('')}</div>
    <div class="rn-axis"><span>P20</span><span>Positions gained to the right</span><span>P1</span></div>
    <div class="kick ss-k">RAIN TELEMETRY</div>
    <h3 class="rl-h">Ride the wet lap.</h3>
    <p class="tl-p">Pick a rain race. The car drives his fastest lap of that race on the real circuit, with speed, gear, braking and grip, and the weather recorded at the circuit that afternoon. Turn the sound on to hear the engine.</p>
    <div class="rl-pick" id="rlPick">${RL.map(r => `<button data-k="${r.k}"><b>${r.t}</b><span>${r.s}</span></button>`).join('')}</div>
    <div class="rl-wx" id="rlWx"></div>
    <div id="rlSlot"></div>
    <p class="tw-src">Weather: Open-Meteo historical archive, hourly values at the circuit during the race. Lap data: as labelled on the lap.</p>
  </div></section>`;
}
const RL = [{ k: 'bra16', t: 'Brazil 2016', s: '14th to 3rd in 16 laps' }, { k: 'ger19', t: 'Germany 2019', s: 'Victory on a drying, crashing day' }, { k: 'bra24', t: 'Brazil 2024', s: '17th to the win' }];
const RWIN = { bra16: [13, 16], ger19: [15, 17], bra24: [12, 15] };
let WX = null, rlCur = 'bra24';
async function rainLab(k) {
  rlCur = k; $$('#rlPick button').forEach(b => b.classList.toggle('on', b.dataset.k === k));
  if (!WX) WX = await (await fetch('data/rainwx.json')).json();
  const [a, b] = RWIN[k], rows = WX[k].filter(r => +r[0].slice(0, 2) >= a && +r[0].slice(0, 2) <= b);
  const sum = rows.reduce((s, r) => s + r[1], 0), t = rows.reduce((s, r) => s + r[2], 0) / rows.length, hu = Math.max(...rows.map(r => r[3])), wi = Math.max(...rows.map(r => r[4]));
  const mx = Math.max(1, ...rows.map(r => r[1]));
  $('#rlWx').innerHTML = `<div class="wx-s"><div><small>RAIN IN RACE HOURS</small><b data-n="${sum.toFixed(1)}">0</b><span>mm</span></div><div><small>AIR TEMPERATURE</small><b data-n="${t.toFixed(1)}">0</b><span>&deg;C</span></div><div><small>HUMIDITY UP TO</small><b data-n="${hu}">0</b><span>%</span></div><div><small>WIND UP TO</small><b data-n="${wi.toFixed(0)}">0</b><span>km/h</span></div></div>
    <div class="wx-bars">${rows.map(r => `<div class="rwb"><i style="--h:${r[1] / mx * 100}%"></i><em>${r[1]} mm</em><span>${r[0]}</span></div>`).join('')}</div>`;
  $$('#rlWx b[data-n]').forEach(el => { const o = { v: 0 }, n = +el.dataset.n, d = String(el.dataset.n).includes('.') ? 1 : 0; gsap.to(o, { v: n, duration: 1.4, ease: 'power2.out', onUpdate: () => el.textContent = o.v.toFixed(d) }); });
  gsap.fromTo('#rlWx .rwb i', { height: '0%' }, { height: (i, el) => el.style.getPropertyValue('--h'), duration: 1.1, stagger: 0.12, ease: 'power3.out' });
  initTele(); mountTele($('#rlSlot')); setWet(true); loadTele(k, RL.find(r => r.k === k).t + ' | wet');
}
let rainOn = false, rainRaf = 0;
addEventListener('forged:silence', () => { if (location.hash !== '#rain') rainOn = false; });
function rainLoop() {
  const cv = $('#rainCv'); if (!cv || !rainOn) return; const g = cv.getContext('2d'); const W = cv.width = cv.clientWidth, H = cv.height = cv.clientHeight;
  const drops = Array.from({ length: 220 }, () => ({ x: Math.random() * W, y: Math.random() * H, l: 10 + Math.random() * 22, v: 9 + Math.random() * 9 }));
  const step = () => { if (!rainOn || location.hash !== '#rain') { rainOn = false; return; } g.clearRect(0, 0, W, H); g.strokeStyle = 'rgba(170,200,230,.22)'; g.lineWidth = 1.2; g.beginPath();
    drops.forEach(d => { d.y += d.v; d.x -= d.v * 0.18; if (d.y > H) { d.y = -d.l; d.x = Math.random() * W * 1.2; } g.moveTo(d.x, d.y); g.lineTo(d.x + d.l * 0.18, d.y - d.l); }); g.stroke(); rainRaf = requestAnimationFrame(step); };
  step();
}
function enterRain() {
  rainOn = true; cancelAnimationFrame(rainRaf); rainLoop(); A.rain?.(3, 0.12);
  if (!$('#rlPick').dataset.on) { $('#rlPick').dataset.on = 1; $$('#rlPick button').forEach(b => b.addEventListener('click', () => { A.click(0.3); rainLab(b.dataset.k); })); }
  rainLab(rlCur);
  $$('.rr').forEach((el, i) => {
    const r = RAIN[i], dot = el.querySelector('.rr-dot'); const L = p => `${(20 - p) / 19 * 100}%`;
    const tl = gsap.timeline({ scrollTrigger: { trigger: el, start: 'top 88%' } });
    tl.fromTo(el, { opacity: 0, y: 30 }, { opacity: 1, y: 0, duration: 0.6 })
      .fromTo(dot, { left: L(r.grid) }, { left: L(r.low), duration: r.low !== r.grid ? 0.6 : 0, ease: 'power2.in' })
      .to(dot, { left: L(r.fin), duration: 1.6, ease: 'power3.out' })
      .fromTo(el.querySelector('.rr-fin'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, '-=0.4');
  });
}

// ---------------------------------------------------------------- wiring
export function chaptersHTML() { return licenceHTML() + criticsHTML() + rainHTML() + [2021, 2022, 2023, 2024, 2025, 2026].map(seasonHTML).join(''); }
export function initChapters() { [2021, 2022, 2023, 2024, 2025, 2026].forEach(y => $$(`#cal${y} .cl`).forEach(b => b.addEventListener('click', () => pickRace(y, +b.dataset.i)))); }
export const ENTER1 = { licence: enterLicence, critics: enterCritics, rain: enterRain, s2021: () => enterSeason(2021), s2022: () => enterSeason(2022), s2023: () => enterSeason(2023), s2024: () => enterSeason(2024), s2025: () => enterSeason(2025), s2026: () => enterSeason(2026) };
