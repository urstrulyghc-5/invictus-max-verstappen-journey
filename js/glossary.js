// FORGED | Chapter 23: Glossary. Every term a Formula 1 fan should know, in three levels, with working visuals.
import * as A from './audio.js';
const gsap = window.gsap;
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// [term, definition, level (1 beginner, 2 intermediate, 3 advanced), category, visual key or '', Max moment or '']
const G = [
  // ---- Race weekend
  ['Grand Prix', 'A race weekend and its main race on Sunday. French for "great prize".', 1, 'Weekend'],
  ['Free practice (FP1, FP2, FP3)', 'Sessions before qualifying where teams test set-ups and tyres. Sprint weekends have only one.', 1, 'Weekend'],
  ['Qualifying', 'The session that sets the starting order. Three parts: Q1, Q2 and Q3.', 1, 'Weekend'],
  ['Q1, Q2, Q3', 'The three parts of qualifying. The slowest drivers drop out after Q1 and Q2; the fastest ten fight for pole in Q3.', 1, 'Weekend'],
  ['Pole position', 'First place on the grid, for the fastest lap in qualifying.', 1, 'Weekend', '', '51 poles in his career by the end of 2026.'],
  ['Grid', 'The starting order, two by two, decided by qualifying and any penalties.', 1, 'Weekend'],
  ['Formation lap', 'One slow lap before the start, to warm tyres and brakes and form up on the grid.', 1, 'Weekend'],
  ['Lights out', 'The start. Five red lights come on one by one, then all go out together.', 1, 'Weekend', 'lights'],
  ['Sprint', 'A short Saturday race of about 100 km at some weekends. Points for the top eight: 8, 7, 6, 5, 4, 3, 2, 1.', 1, 'Weekend', '', 'He won the first ever sprint, at Silverstone in 2021.'],
  ['Sprint qualifying', 'A shorter qualifying session that sets the grid for the sprint.', 2, 'Weekend'],
  ['Parc fermé', 'French for "closed park". After qualifying the cars are locked: almost no set-up changes are allowed before the race.', 2, 'Weekend'],
  ['Scrutineering', 'Technical checks by the FIA that every car meets the rules.', 3, 'Weekend'],
  ['Chequered flag', 'Black and white squares. The race is over.', 1, 'Weekend', 'flags'],
  ['Podium', 'The top three finishers, on the steps after the race.', 1, 'Weekend', '', '141 podiums by the end of 2026.'],
  ['Cool-down lap', 'The slow lap after the flag, back to parc fermé.', 1, 'Weekend'],
  // ---- Flags and race control
  ['Green flag', 'The track is clear. Racing can resume.', 1, 'Flags', 'flags'],
  ['Yellow flag', 'Danger ahead. Slow down, no overtaking. Double yellow: be ready to stop.', 1, 'Flags', 'flags'],
  ['Red flag', 'The session is stopped. All cars return to the pit lane.', 1, 'Flags', 'flags', 'Brazil 2024 was red flagged in the rain. He won it from 17th.'],
  ['Blue flag', 'A faster car is about to lap you. Let it through.', 1, 'Flags', 'flags'],
  ['Black and white flag', 'A warning for unsporting behaviour, like repeated track limit offences.', 2, 'Flags', 'flags'],
  ['Black flag', 'Disqualified. Return to the pits.', 2, 'Flags', 'flags'],
  ['Black flag with orange circle', 'Your car is damaged or unsafe. Pit now. Often called the meatball flag.', 2, 'Flags', 'flags'],
  ['Red and yellow striped flag', 'Slippery surface ahead: oil, water or debris.', 2, 'Flags', 'flags'],
  ['Race control', 'The FIA officials who run the race: flags, safety car and penalties.', 2, 'Flags'],
  ['Race director', 'The FIA official in charge of running each session.', 2, 'Flags', '', 'His decisions on the final lap of Abu Dhabi 2021 led to a review of the rules.'],
  ['Stewards', 'The panel that investigates incidents and hands out penalties.', 2, 'Flags'],
  // ---- Rules and penalties
  ['Points system', 'Top ten score 25, 18, 15, 12, 10, 8, 6, 4, 2, 1. The extra point for fastest lap was dropped from 2025.', 1, 'Rules'],
  ['Track limits', 'All four wheels beyond the white lines means a deleted lap time, and repeated offences mean a penalty.', 2, 'Rules', 'limits'],
  ['Time penalty', 'Five or ten seconds added at a pit stop or to the race time.', 2, 'Rules'],
  ['Drive-through penalty', 'Drive through the pit lane at the speed limit without stopping.', 2, 'Rules'],
  ['Stop-go penalty', 'Stop in your pit box for ten seconds; nobody may work on the car.', 2, 'Rules'],
  ['Grid penalty', 'Starting further back, for example for using too many engine parts.', 2, 'Rules', '', 'Spa 2022: from 14th after an engine penalty to the win.'],
  ['Penalty points', 'Points on a driver\'s superlicence for offences. Twelve within twelve months brings a one-race ban.', 3, 'Rules'],
  ['Superlicence', 'The licence needed to race in Formula 1. Requires age 18 and 40 points from junior series.', 2, 'Rules', '', 'The age rule was brought in after he raced at 17.'],
  ['Pit lane speed limit', 'Usually 80 km/h, sometimes 60 km/h at tight circuits.', 1, 'Rules'],
  ['107% rule', 'A driver slower than 107% of the fastest Q1 time may not be allowed to start.', 3, 'Rules'],
  ['Unsafe release', 'Sending a car out of its pit box into the path of another. A penalty for the team.', 3, 'Rules'],
  ['Moving under braking', 'Changing direction in the braking zone. Banned in 2016.', 3, 'Rules', '', 'Often called the Verstappen rule.'],
  // ---- Strategy
  ['Pit stop', 'A stop in the pit lane to change tyres. The best crews do it in under 2.5 seconds.', 1, 'Strategy', 'pit'],
  ['Pit window', 'The range of laps when a stop makes sense.', 2, 'Strategy'],
  ['Undercut', 'Pitting before a rival. Fresh tyres let you lap faster while he is on old tyres, so you come out ahead.', 2, 'Strategy', 'undercut'],
  ['Overcut', 'Staying out longer than a rival and gaining time on a clear track before your own stop.', 2, 'Strategy', 'undercut'],
  ['One-stop, two-stop', 'How many pit stops a strategy plans for.', 1, 'Strategy'],
  ['Free pit stop', 'A stop under the safety car, which costs much less time because everyone is slow.', 2, 'Strategy', '', 'Abu Dhabi 2021: a late stop for fresh soft tyres decided the title.'],
  ['Tyre offset', 'Having fresher or softer tyres than a rival at the same point of the race.', 3, 'Strategy'],
  ['Track position', 'Being ahead on the road. At some tracks it matters more than tyre advantage.', 2, 'Strategy'],
  ['Delta', 'The time difference to a reference: a rival, a target lap, or a required speed.', 2, 'Strategy'],
  ['Box, box', 'The radio call to pit this lap.', 1, 'Strategy'],
  ['Lift and coast', 'Lifting off the throttle before the braking point to save fuel and brakes.', 3, 'Strategy'],
  // ---- Tyres
  ['Tyre compounds', 'Dry tyres come in soft (red), medium (yellow) and hard (white). Softer is faster but wears sooner.', 1, 'Tyres', 'tyres'],
  ['Intermediates', 'Green-marked tyres for a damp or drying track.', 1, 'Tyres', 'tyres'],
  ['Full wets', 'Blue-marked tyres for heavy rain. They clear water from under the car.', 1, 'Tyres', 'tyres'],
  ['Mandatory compound rule', 'In a dry race each driver must use at least two different dry compounds.', 2, 'Tyres'],
  ['Degradation (deg)', 'How fast a tyre loses grip as it wears and heats.', 2, 'Tyres'],
  ['Graining', 'Small rubber pieces rolling up on the surface of a tyre that is too cold, cutting grip.', 3, 'Tyres'],
  ['Blistering', 'Bubbles inside an overheated tyre that tear off chunks of rubber.', 3, 'Tyres'],
  ['Tyre warm-up', 'Getting tyres into their working temperature window, about 100 degrees Celsius.', 2, 'Tyres'],
  ['Flat spot', 'A worn patch from locking a wheel under braking. Causes vibration.', 2, 'Tyres'],
  ['Lock-up', 'A wheel stops turning under braking, with a puff of tyre smoke.', 1, 'Tyres'],
  // ---- Car and aerodynamics
  ['Downforce', 'Air pushing the car onto the track. More downforce means more grip in corners.', 1, 'Car', 'down'],
  ['Drag', 'Air resistance slowing the car on the straights. The price of downforce.', 1, 'Car', 'down'],
  ['Front wing', 'The wing at the nose. Makes downforce and shapes the air for the rest of the car.', 1, 'Car'],
  ['Rear wing', 'The wing at the back, adjustable between low and high downforce for each circuit.', 1, 'Car', 'drs'],
  ['DRS', 'Drag Reduction System, 2011 to 2025. A rear wing flap opened within one second of the car ahead in set zones.', 2, 'Car', 'drs'],
  ['Floor', 'The underside of the car. Since 2022 it makes most of the downforce.', 2, 'Car', 'ground'],
  ['Ground effect', 'Tunnels under the floor speed the air up, lowering the pressure and sucking the car to the track.', 3, 'Car', 'ground', 'The rules of his 2022, 2023 and 2024 titles.'],
  ['Porpoising', 'The car bouncing on straights as the floor stalls and recovers. Common in 2022.', 3, 'Car', 'porpoise'],
  ['Diffuser', 'The upswept rear of the floor where the fast air under the car slows and expands.', 3, 'Car'],
  ['Sidepods', 'The body sections beside the driver, holding the radiators.', 2, 'Car'],
  ['Halo', 'The titanium hoop over the cockpit. Compulsory since 2018.', 1, 'Car', '', 'Monza 2021: it protected Hamilton when Max\'s car landed on top.'],
  ['Monocoque', 'The carbon-fibre survival cell around the driver.', 2, 'Car'],
  ['Dirty air', 'Turbulent air behind a car. It steals downforce from the car following.', 2, 'Car', 'dirty'],
  ['Slipstream (tow)', 'The low-drag pocket behind a car on a straight. The car behind goes faster.', 2, 'Car', 'tow'],
  ['Set-up', 'How a car is adjusted for a track: wing angles, ride height, suspension, brake balance.', 2, 'Car'],
  ['Understeer', 'The front tyres lose grip first. The car runs wide.', 2, 'Car'],
  ['Oversteer', 'The rear tyres lose grip first. The back steps out.', 2, 'Car', '', 'He is known for liking a pointy car that turns in sharply.'],
  ['Ride height', 'How high the car sits. Lower makes more downforce, until the floor touches the road.', 3, 'Car'],
  ['Plank', 'A wooden strip under the car. If worn too thin, the car is disqualified.', 3, 'Car'],
  ['Wind tunnel', 'Where teams test scale models of their cars. Time is limited by the rules.', 3, 'Car'],
  ['CFD', 'Computational Fluid Dynamics: simulating airflow on computers.', 3, 'Car'],
  // ---- Power unit
  ['Power unit (PU)', 'The whole engine package: petrol engine plus hybrid electric system.', 1, 'Power'],
  ['V6 turbo hybrid', 'A 1.6-litre V6 petrol engine with a turbo, plus electric motors. Used since 2014.', 2, 'Power', 'ers'],
  ['ERS', 'Energy Recovery System. Collects energy under braking and gives it back as extra power.', 2, 'Power', 'ers'],
  ['MGU-K', 'Motor generator on the crankshaft. Harvests braking energy and adds power. 350 kW from 2026.', 3, 'Power', 'ers'],
  ['MGU-H', 'Motor generator on the turbo. Removed for 2026.', 3, 'Power'],
  ['Energy store', 'The battery that holds the recovered energy.', 3, 'Power', 'ers'],
  ['Fuel flow limit', 'From 2014 to 2025, fuel flow was capped at 100 kg per hour above 10,500 rpm.', 3, 'Power'],
  ['Rev limit', '15,000 rpm. Racing shift points sit much lower, near 12,000.', 2, 'Power'],
  ['Engine allocation', 'Each driver may use only a set number of each engine part per season. More means a grid penalty.', 3, 'Power'],
  ['Sustainable fuel', '2026 engines run on fully sustainable fuel.', 2, 'Power'],
  // ---- Driving
  ['Racing line', 'The fastest path around the track: wide on entry, the apex, wide on exit.', 1, 'Driving', 'line'],
  ['Apex', 'The innermost point of a corner on the racing line.', 1, 'Driving', 'line'],
  ['Braking zone', 'Where drivers brake for a corner. Overtakes happen here.', 1, 'Driving'],
  ['Late braking', 'Braking later than a rival to pass on the inside.', 1, 'Driving', '', 'One of his signatures.'],
  ['Trail braking', 'Easing off the brake while turning in, so the car rotates into the corner.', 3, 'Driving', 'trail'],
  ['Divebomb', 'A very late lunge up the inside from far back.', 2, 'Driving'],
  ['Switchback', 'Crossing back under a car that just passed you, to re-pass on the exit.', 3, 'Driving'],
  ['Defending', 'Covering the inside line to stop a pass. One move only.', 2, 'Driving'],
  ['Brake balance', 'How braking is split front to rear. Drivers adjust it corner by corner.', 3, 'Driving'],
  ['Engine braking', 'Slowing from the engine when off the throttle.', 3, 'Driving'],
  // ---- Data and the team
  ['Telemetry', 'Live data sent from the car: speed, throttle, brake, gear, temperatures.', 1, 'Data', 'tele'],
  ['Sector', 'Each lap is split into three timed sectors.', 1, 'Data'],
  ['Purple sector', 'The fastest sector of anyone in the session. Green: your own best. Yellow: slower.', 1, 'Data'],
  ['Race engineer', 'The engineer who talks to the driver on the radio.', 1, 'Data', '', 'Gianpiero Lambiase, GP, with him since 2016.'],
  ['Simulator', 'A full car cockpit with screens, used to learn tracks and test set-ups.', 2, 'Data'],
  ['Long run', 'Many laps in practice to study tyre wear and race pace.', 2, 'Data'],
  ['Quali sim', 'A practice lap run like a qualifying lap, with low fuel and new tyres.', 2, 'Data'],
  // ---- Safety
  ['Safety car (SC)', 'A car that leads the field slowly after an incident. Gaps close up.', 1, 'Safety', 'sc'],
  ['Virtual safety car (VSC)', 'Every driver must slow to a set lap time. No car comes out.', 2, 'Safety', 'sc'],
  ['Medical car', 'Follows the field on lap one and rushes to crashes.', 1, 'Safety'],
  ['HANS device', 'A collar that holds the helmet to the shoulders in a crash.', 2, 'Safety'],
  ['Gravel trap', 'Gravel run-off that slows a car leaving the track.', 1, 'Safety'],
  ['Barrier', 'The wall of tyres, foam or steel at the edge of the track.', 1, 'Safety', '', 'Silverstone 2021: a 51g impact.'],
  // ---- Championship and money
  ['Drivers\' Championship', 'The title for the driver with the most points.', 1, 'Championship', '', 'Four times: 2021, 2022, 2023, 2024.'],
  ['Constructors\' Championship', 'The title for the team, adding both drivers\' points.', 1, 'Championship'],
  ['Cost cap', 'The yearly spending limit per team: $135 million from 2023, $215 million from 2026 with a wider scope.', 3, 'Championship'],
  ['Aero testing limits', 'Wind tunnel and CFD time handed out in reverse championship order. Winners get the least.', 3, 'Championship'],
  ['Concorde Agreement', 'The contract between Formula 1, the FIA and the teams.', 3, 'Championship'],
  ['FIA', 'Fédération Internationale de l\'Automobile, the governing body that writes and enforces the rules.', 1, 'Championship'],
  ['FOM', 'Formula One Management, which runs the commercial side of the sport.', 2, 'Championship'],
  ['Grand slam', 'Pole, win, fastest lap and leading every lap in one race.', 2, 'Championship', '', 'He has done it, including Austria 2021 and Bahrain 2024.'],
  ['Hat-trick', 'Pole, win and fastest lap in one race.', 2, 'Championship'],
  // ---- 2026 rules
  ['Active aerodynamics', '2026: front and rear wing elements move. Low drag on straights, high downforce in corners.', 2, '2026', 'drs'],
  ['Straight mode and corner mode', 'The two 2026 aero settings, switched by the car on set straights.', 3, '2026', 'drs'],
  ['Overtake mode', '2026: a car within one second of the car ahead gets extra electrical energy to attack.', 2, '2026'],
  ['Smaller cars', '2026 cars are shorter, narrower and lighter than before.', 1, '2026'],
  ['50 percent electric', 'In 2026 close to half the power is electric.', 2, '2026', 'ers']
];
const CATS = ['All', 'Weekend', 'Flags', 'Rules', 'Strategy', 'Tyres', 'Car', 'Power', 'Driving', 'Data', 'Safety', 'Championship', '2026'];
const ABBR = [['DRS', 'Drag Reduction System'], ['ERS', 'Energy Recovery System'], ['MGU-K', 'Motor Generator Unit, Kinetic'], ['MGU-H', 'Motor Generator Unit, Heat'], ['PU', 'Power Unit'], ['ICE', 'Internal Combustion Engine'], ['SC', 'Safety Car'], ['VSC', 'Virtual Safety Car'], ['DNF', 'Did Not Finish'], ['DNS', 'Did Not Start'], ['DSQ', 'Disqualified'], ['FP1, FP2, FP3', 'Free Practice sessions'], ['Q1, Q2, Q3', 'The three qualifying parts'], ['SQ1, SQ2, SQ3', 'Sprint qualifying parts'], ['FL', 'Fastest Lap'], ['PB', 'Personal best'], ['CFD', 'Computational Fluid Dynamics'], ['FIA', 'Federation Internationale de l\'Automobile'], ['FOM', 'Formula One Management'], ['RPM', 'Revolutions per minute'], ['HANS', 'Head and Neck Support'], ['GP', 'Grand Prix, and the nickname of his engineer Gianpiero Lambiase'], ['P1, P2...', 'Position: first, second'], ['WDC', 'World Drivers\' Championship'], ['WCC', 'World Constructors\' Championship'], ['RBR', 'Red Bull Racing'], ['RBPT', 'Red Bull Powertrains'], ['TD', 'Technical Directive, an FIA clarification of the rules'], ['DOTD', 'Driver of the Day, voted by fans']];
const LV = { 1: 'Beginner', 2: 'Intermediate', 3: 'Advanced' };

// ------------------------------------------------ working visuals (SVG, animated with GSAP)
const VIS = {
  drs: { h: 'DRS and active aero', s: 'The flap opens, the air passes through, drag falls.', svg: `<path d="M40 150 C100 120,200 116,280 132 C220 140,130 150,40 162Z" fill="#203a75"/><g class="flap"><path d="M150 110 C190 92,250 90,300 100 C260 106,210 112,150 122Z" fill="#d01f2f"/></g>${[60, 90, 120].map(y => `<path class="air" d="M0 ${y} L320 ${y}" stroke="#7fd8ff" stroke-width="2" stroke-dasharray="10 14" fill="none"/>`).join('')}`,
    run: el => { gsap.to(el.querySelector('.flap'), { rotation: -28, svgOrigin: '300 100', duration: 0.9, yoyo: true, repeat: -1, repeatDelay: 1.2, ease: 'power2.inOut' }); gsap.to(el.querySelectorAll('.air'), { strokeDashoffset: -48, duration: 0.8, repeat: -1, ease: 'none' }); } },
  undercut: { h: 'The undercut', s: 'Blue pits first. On fresh tyres it laps faster and comes out ahead.', svg: `<line x1="20" y1="150" x2="300" y2="150" stroke="#333b47" stroke-width="2"/><text x="20" y="172" class="vt">LAP 20</text><text x="300" y="172" class="vt" text-anchor="end">LAP 24</text><circle class="a" cx="60" cy="80" r="12" fill="#3671c6"/><circle class="b" cx="90" cy="110" r="12" fill="#ff8000"/><text class="pit vt" x="40" y="50" fill="#ffd479">PIT</text>`,
    run: el => { const tl = gsap.timeline({ repeat: -1, repeatDelay: 1 }); tl.set(el.querySelector('.a'), { attr: { cx: 60 } }).set(el.querySelector('.b'), { attr: { cx: 90 } }).fromTo(el.querySelector('.pit'), { opacity: 0 }, { opacity: 1, duration: 0.3 }).to(el.querySelector('.a'), { attr: { cx: 40 }, duration: 0.6 }).to(el.querySelector('.pit'), { opacity: 0, duration: 0.3 }).to(el.querySelector('.a'), { attr: { cx: 280 }, duration: 2.2, ease: 'power1.in' }).to(el.querySelector('.b'), { attr: { cx: 240 }, duration: 2.2, ease: 'none' }, '<'); } },
  dirty: { h: 'Dirty air', s: 'The car behind sits in turbulence and loses downforce.', svg: `<rect x="190" y="90" width="90" height="26" rx="6" fill="#3671c6"/><rect class="f" x="60" y="90" width="90" height="26" rx="6" fill="#ff8000"/>${[0, 1, 2, 3, 4].map(i => `<path class="w" d="M190 ${92 + i * 6} q-15 -8 -30 0 t-30 0" stroke="#9fb3c4" stroke-width="1.6" fill="none" opacity=".6"/>`).join('')}<rect x="60" y="140" width="90" height="10" fill="#1b222c"/><rect class="bar" x="60" y="140" width="90" height="10" fill="#38e07b"/><text x="60" y="170" class="vt">DOWNFORCE</text>`,
    run: el => { gsap.to(el.querySelectorAll('.w'), { x: -20, duration: 0.5, repeat: -1, yoyo: true, stagger: 0.08 }); gsap.to(el.querySelector('.bar'), { attr: { width: 45 }, duration: 1.4, yoyo: true, repeat: -1, ease: 'sine.inOut' }); gsap.to(el.querySelector('.f'), { y: 3, duration: 0.12, repeat: -1, yoyo: true }); } },
  tow: { h: 'Slipstream', s: 'Behind a car on a straight, drag falls and speed rises.', svg: `<rect class="l" x="200" y="90" width="80" height="24" rx="6" fill="#3671c6"/><path d="M200 92 L60 80 L60 124 L200 112Z" fill="rgba(127,216,255,.12)"/><rect class="t" x="40" y="90" width="80" height="24" rx="6" fill="#ff8000"/>`,
    run: el => { gsap.to(el.querySelector('.t'), { attr: { x: 110 }, duration: 1.6, repeat: -1, yoyo: true, ease: 'sine.inOut' }); } },
  ground: { h: 'Ground effect', s: 'The floor narrows the gap to the road. Air speeds up, pressure drops, the car is sucked down.', svg: `<path d="M20 90 L300 90 L300 110 C240 110,200 140,160 140 C120 140,80 110,20 110Z" fill="#20283a"/><line x1="0" y1="165" x2="320" y2="165" stroke="#3a4452" stroke-width="3"/>${[0, 1, 2].map(i => `<path class="u" d="M0 ${148 + i * 5} C100 ${148 + i * 5},120 ${152 + i * 3},160 ${152 + i * 3} S240 ${148 + i * 5},320 ${148 + i * 5}" stroke="#7fd8ff" stroke-width="2" stroke-dasharray="8 10" fill="none"/>`).join('')}<path class="arr" d="M160 40 L160 80 M150 70 L160 82 L170 70" stroke="#38e07b" stroke-width="4" fill="none"/>`,
    run: el => { gsap.to(el.querySelectorAll('.u'), { strokeDashoffset: -36, duration: 0.35, repeat: -1, ease: 'none' }); gsap.to(el.querySelector('.arr'), { y: 8, duration: 0.6, repeat: -1, yoyo: true }); } },
  porpoise: { h: 'Porpoising', s: 'Too close to the ground the floor stalls, the car rises, grips, drops again.', svg: `<line x1="0" y1="150" x2="320" y2="150" stroke="#3a4452" stroke-width="3"/><g class="car"><rect x="110" y="110" width="110" height="26" rx="8" fill="#3671c6"/><circle cx="130" cy="140" r="12" fill="#111"/><circle cx="200" cy="140" r="12" fill="#111"/></g>`,
    run: el => { gsap.to(el.querySelector('.car'), { y: -12, duration: 0.18, repeat: -1, yoyo: true, ease: 'sine.inOut' }); } },
  tyres: { h: 'The five tyres', s: 'Soft, medium, hard for the dry. Intermediate and full wet for rain.', svg: [['#e8002d', 'SOFT'], ['#ffd12e', 'MEDIUM'], ['#f0f0f0', 'HARD'], ['#43b02a', 'INTER'], ['#0067ad', 'WET']].map(([c, n], i) => `<g transform="translate(${36 + i * 62},85)"><g class="ty"><circle r="26" fill="#111" stroke="#2a2f38" stroke-width="5" stroke-dasharray="6 4"/><circle r="19" fill="none" stroke="${c}" stroke-width="3"/><circle r="9" fill="#333"/><text y="50" text-anchor="middle" class="vt">${n}</text></g></g>`).join(''),
    run: el => { gsap.to(el.querySelectorAll('.ty circle:first-child'), { rotation: 360, transformOrigin: '50% 50%', duration: 2, repeat: -1, ease: 'none' }); gsap.fromTo(el.querySelectorAll('.ty'), { y: 20, opacity: 0 }, { y: 0, opacity: 1, stagger: 0.12, duration: 0.5 }); } },
  ers: { h: 'Energy recovery', s: 'Braking charges the battery. Accelerating sends the power back to the wheels.', svg: `<rect x="40" y="80" width="70" height="50" rx="6" fill="#1b222c" stroke="#ffd479"/><text x="75" y="110" text-anchor="middle" class="vt">MGU-K</text><rect x="210" y="80" width="70" height="50" rx="6" fill="#1b222c" stroke="#38e07b"/><rect class="lvl" x="214" y="84" width="62" height="42" fill="#38e07b" opacity=".35"/><text x="245" y="110" text-anchor="middle" class="vt">BATTERY</text><circle class="e" cx="110" cy="105" r="6" fill="#7fd8ff"/><text class="m vt" x="160" y="60" text-anchor="middle" fill="#ff3b4e">BRAKING</text>`,
    run: el => { const e = el.querySelector('.e'), m = el.querySelector('.m'), lv = el.querySelector('.lvl'); gsap.timeline({ repeat: -1 }).call(() => { m.textContent = 'BRAKING: CHARGE'; m.setAttribute('fill', '#ff3b4e'); }).fromTo(e, { attr: { cx: 110 } }, { attr: { cx: 210 }, duration: 1, ease: 'none', repeat: 2 }).to(lv, { attr: { width: 62 }, duration: 0.3 }, '<').call(() => { m.textContent = 'ACCELERATING: DEPLOY'; m.setAttribute('fill', '#38e07b'); }).fromTo(e, { attr: { cx: 210 } }, { attr: { cx: 110 }, duration: 1, ease: 'none', repeat: 2 }).to(lv, { attr: { width: 14 }, duration: 3, ease: 'none' }, '<'); } },
  line: { h: 'The racing line', s: 'Wide on entry, clip the apex, wide on exit. The straightest path is the fastest.', svg: `<path d="M30 40 L230 40 A60 60 0 0 1 290 100 L290 180" stroke="#2a313c" stroke-width="44" fill="none"/><path class="rl" d="M40 28 L200 28 C255 28 285 70 275 110 L300 180" stroke="#ffd479" stroke-width="3" fill="none" stroke-dasharray="400" stroke-dashoffset="400"/><circle cx="268" cy="62" r="6" fill="#ff3b4e"/><text x="250" y="88" class="vt" fill="#ff3b4e">APEX</text>`,
    run: el => { gsap.to(el.querySelector('.rl'), { strokeDashoffset: 0, duration: 2, repeat: -1, repeatDelay: 0.6, ease: 'power1.inOut' }); } },
  trail: { h: 'Trail braking', s: 'Brake pressure fades as the steering comes in. The car rotates into the corner.', svg: `<path class="br" d="M20 40 L90 40 L210 150 L300 150" stroke="#ff3b4e" stroke-width="3" fill="none" stroke-dasharray="400" stroke-dashoffset="400"/><path class="st" d="M20 150 L90 150 L210 50 L300 50" stroke="#7fd8ff" stroke-width="3" fill="none" stroke-dasharray="400" stroke-dashoffset="400"/><text x="20" y="30" class="vt" fill="#ff3b4e">BRAKE</text><text x="20" y="175" class="vt" fill="#7fd8ff">STEERING</text>`,
    run: el => { gsap.to(el.querySelectorAll('.br,.st'), { strokeDashoffset: 0, duration: 2, repeat: -1, repeatDelay: 0.8, ease: 'none' }); } },
  sc: { h: 'Safety car', s: 'The field closes up behind the safety car. A ten-second lead can vanish.', svg: `<line x1="10" y1="110" x2="310" y2="110" stroke="#333b47" stroke-width="2"/><rect x="250" y="100" width="34" height="20" rx="4" fill="#ffd12e"/><text x="252" y="140" class="vt">SC</text>${[0, 1, 2, 3, 4].map(i => `<rect class="c" x="${20 + i * 55}" y="102" width="26" height="16" rx="4" fill="${i === 0 ? '#3671c6' : '#8a96a6'}"/>`).join('')}`,
    run: el => { gsap.to(el.querySelectorAll('.c'), { x: (i) => [180, 140, 110, 80, 50][i], duration: 2, repeat: -1, yoyo: true, repeatDelay: 0.8, ease: 'power2.inOut', stagger: 0.05 }); } },
  pit: { h: 'The pit stop', s: 'Twenty people, four wheels, about two seconds.', svg: `<rect x="110" y="80" width="110" height="34" rx="8" fill="#3671c6"/>${[[118, 120], [200, 120], [118, 74], [200, 74]].map(([x, y]) => `<circle class="wh" cx="${x}" cy="${y}" r="13" fill="#111" stroke="#333"/>`).join('')}<text class="tm" x="165" y="170" text-anchor="middle" style="font:700 30px var(--mono,monospace);fill:#ffd479">0.00</text>`,
    run: el => { const t = el.querySelector('.tm'); gsap.timeline({ repeat: -1, repeatDelay: 1 }).fromTo(el.querySelectorAll('.wh'), { opacity: 1 }, { opacity: 0.2, duration: 0.3, stagger: 0.05 }).to(el.querySelectorAll('.wh'), { opacity: 1, duration: 0.3, stagger: 0.05 }).fromTo({ v: 0 }, { v: 0 }, { v: 2.1, duration: 2.1, ease: 'none', onUpdate() { t.textContent = this.targets()[0].v.toFixed(2); } }, 0); } },
  flags: { h: 'The flags', s: 'Each flag is an instruction. Ignore one and a penalty follows.', svg: [['#43b02a', 'GREEN'], ['#ffd12e', 'YELLOW'], ['#e8002d', 'RED'], ['#0067ad', 'BLUE'], ['url(#chq)', 'END']].map(([c, n], i) => `<g transform="translate(${20 + i * 60},40)"><line x1="0" y1="0" x2="0" y2="110" stroke="#9fb3c4" stroke-width="3"/><path class="fl" d="M0 0 C15 -6 30 6 46 0 L46 30 C30 36 15 24 0 30Z" fill="${c}"/><text x="2" y="130" class="vt">${n}</text></g>`).join('') + '<defs><pattern id="chq" width="12" height="12" patternUnits="userSpaceOnUse"><rect width="6" height="6" fill="#fff"/><rect x="6" y="6" width="6" height="6" fill="#fff"/><rect x="6" width="6" height="6" fill="#111"/><rect y="6" width="6" height="6" fill="#111"/></pattern></defs>',
    run: el => { gsap.to(el.querySelectorAll('.fl'), { attr: { d: 'M0 0 C15 6 30 -6 46 0 L46 30 C30 24 15 36 0 30Z' }, duration: 0.6, repeat: -1, yoyo: true, stagger: 0.1, ease: 'sine.inOut' }); } },
  limits: { h: 'Track limits', s: 'One wheel on the white line is fine. All four beyond it is not.', svg: `<rect x="0" y="60" width="320" height="80" fill="#2a313c"/><line x1="0" y1="140" x2="320" y2="140" stroke="#fff" stroke-width="5"/><g class="car"><rect x="130" y="95" width="60" height="26" rx="6" fill="#3671c6"/></g><text class="ok vt" x="160" y="45" text-anchor="middle" fill="#38e07b">OK</text>`,
    run: el => { const c = el.querySelector('.car'), t = el.querySelector('.ok'); gsap.timeline({ repeat: -1, repeatDelay: 0.6 }).to(c, { y: 18, duration: 1, onComplete: () => { t.textContent = 'OK: ON THE LINE'; t.setAttribute('fill', '#38e07b'); } }).to(c, { y: 34, duration: 1, onComplete: () => { t.textContent = 'TRACK LIMITS: LAP DELETED'; t.setAttribute('fill', '#ff3b4e'); } }).to(c, { y: 0, duration: 1, delay: 0.8, onStart: () => { t.textContent = ''; } }); } },
  lights: { h: 'Lights out', s: 'Five red lights, one per second. When they all go out, the race starts.', svg: [0, 1, 2, 3, 4].map(i => `<g transform="translate(${40 + i * 60},70)"><rect x="-22" y="-30" width="44" height="80" rx="8" fill="#111"/><circle class="lt" cy="-6" r="14" fill="#2a0a0a"/><circle class="lt" cy="26" r="14" fill="#2a0a0a"/></g>`).join(''),
    run: el => { const L = [...el.querySelectorAll('g')]; const tl = gsap.timeline({ repeat: -1, repeatDelay: 1.5 }); L.forEach((g, i) => tl.to(g.querySelectorAll('.lt'), { attr: { fill: '#ff1e1e' }, duration: 0.05 }, i * 0.8)); tl.to(el.querySelectorAll('.lt'), { attr: { fill: '#2a0a0a' }, duration: 0.05 }, '+=1.2'); } },
  down: { h: 'Downforce and drag', s: 'More wing pushes the car down for grip, but slows it on the straights.', svg: `<rect x="110" y="100" width="110" height="28" rx="8" fill="#3671c6"/><path class="d" d="M165 40 L165 90 M155 80 L165 92 L175 80" stroke="#38e07b" stroke-width="5" fill="none"/><path class="g" d="M300 114 L235 114 M247 104 L233 114 L247 124" stroke="#ff3b4e" stroke-width="5" fill="none"/><text x="180" y="50" class="vt" fill="#38e07b">DOWNFORCE</text><text x="240" y="150" class="vt" fill="#ff3b4e">DRAG</text>`,
    run: el => { gsap.to(el.querySelector('.d'), { y: 8, duration: 0.6, repeat: -1, yoyo: true }); gsap.to(el.querySelector('.g'), { x: -8, duration: 0.6, repeat: -1, yoyo: true }); } },
  tele: { h: 'Telemetry', s: 'Live data from the car. See it for his real races in chapter 15.', svg: `<polyline class="tr" points="${Array.from({ length: 33 }, (_, i) => `${i * 10},${120 - Math.abs(Math.sin(i / 3)) * 70}`).join(' ')}" stroke="#7fd8ff" stroke-width="3" fill="none" stroke-dasharray="600" stroke-dashoffset="600"/>`,
    run: el => { gsap.to(el.querySelector('.tr'), { strokeDashoffset: 0, duration: 2.4, repeat: -1, ease: 'none' }); } }
};

export function glossaryHTML() {
  return `<section class="sec act glossary" id="glossary"><div class="wrap">
    <div class="kick" data-r="rise">CHAPTER 23 | GLOSSARY</div>
    <h2 class="h2" data-r="mask">Speak<br>Formula 1.</h2>
    <p class="lead" data-r="rise">${G.length} terms and ${ABBR.length} abbreviations, from your first race to the engineer's room. Many are linked to a moment in his career.</p>
    <div class="kick ss-k">SEE IT WORK | ${Object.keys(VIS).length} CONCEPTS</div>
    <div class="gv" id="gv">${Object.entries(VIS).map(([k, v]) => `<div class="gvc" data-k="${k}"><svg viewBox="0 0 320 190">${v.svg}</svg><b>${esc(v.h)}</b><p>${esc(v.s)}</p></div>`).join('')}</div>
    <div class="kick ss-k">EVERY TERM</div>
    <div class="gs"><input id="gq" type="search" placeholder="Search any term, for example undercut" aria-label="Search the glossary">
      <div class="seg" id="glv"><button class="on" data-l="0">All levels</button><button data-l="1">Beginner</button><button data-l="2">Intermediate</button><button data-l="3">Advanced</button></div></div>
    <div class="gcat" id="gcat">${CATS.map((c, i) => `<button class="${i ? '' : 'on'}" data-c="${c}">${c}</button>`).join('')}</div>
    <div class="gcount" id="gcount"></div>
    <div class="gl" id="gl"></div>
    <div class="kick ss-k">ABBREVIATIONS</div>
    <div class="gab">${ABBR.map(([a, b]) => `<div><b>${esc(a)}</b><span>${esc(b)}</span></div>`).join('')}</div>
  </div></section>`;
}
let fl = { q: '', l: 0, c: 'All' };
function render() {
  const q = fl.q.toLowerCase(); const list = G.filter(g => (!fl.l || g[2] === fl.l) && (fl.c === 'All' || g[3] === fl.c) && (!q || (g[0] + ' ' + g[1]).toLowerCase().includes(q)));
  $('#gcount').textContent = `${list.length} of ${G.length} terms`;
  $('#gl').innerHTML = list.map(g => `<div class="gi l${g[2]}"><div class="gi-h"><b>${esc(g[0])}</b><span>${LV[g[2]]} | ${esc(g[3])}</span></div><p>${esc(g[1])}</p>${g[5] ? `<em>${esc(g[5])}</em>` : ''}${g[4] ? `<button class="gi-v" data-v="${g[4]}">SEE IT WORK</button>` : ''}</div>`).join('') || '<p class="gnone">No term matches. Try another word.</p>';
  gsap.fromTo('#gl .gi', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.35, stagger: Math.min(0.03, 0.6 / Math.max(1, list.length)) });
  $$('#gl .gi-v').forEach(b => b.addEventListener('click', () => { const c = $(`.gvc[data-k="${b.dataset.v}"]`); A.click(0.3); c.scrollIntoView({ behavior: 'smooth', block: 'center' }); gsap.fromTo(c, { outlineColor: 'rgba(255,212,121,1)' }, { outlineColor: 'rgba(255,212,121,0)', duration: 2.4, delay: 0.6 }); }));
}
export function initGlossary() {
  $('#gq').addEventListener('input', e => { fl.q = e.target.value; render(); });
  $$('#glv button').forEach(b => b.addEventListener('click', () => { $$('#glv button').forEach(x => x.classList.toggle('on', x === b)); fl.l = +b.dataset.l; A.click(0.25); render(); }));
  $$('#gcat button').forEach(b => b.addEventListener('click', () => { $$('#gcat button').forEach(x => x.classList.toggle('on', x === b)); fl.c = b.dataset.c; A.click(0.25); render(); }));
  render();
  $$('.gvc').forEach(c => VIS[c.dataset.k].run(c.querySelector('svg')));
}
export function enterGlossary() {
  gsap.fromTo('.gvc', { opacity: 0, y: 40, rotateX: -18 }, { opacity: 1, y: 0, rotateX: 0, duration: 0.7, stagger: 0.07, ease: 'power3.out' });
}
