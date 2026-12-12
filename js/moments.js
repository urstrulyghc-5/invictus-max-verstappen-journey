// FORGED | Moment photos placed inside chapters. Each one sits under a chapter's heading and reveals once, gently.
const gsap = window.gsap;
const M = {
  forge: { img: 'kart_friends', after: '.kt-h', k: 'WHERE IT STARTED', c: 'Karting friends and rivals, years before Formula 1.' },
  s2022: { img: 'ed3', after: '.ss-t', k: '2022 | FRIENDS AND RIVALS', c: 'Leclerc and Verstappen: rivals since karting, title rivals in 2022.' },
  licence: { img: 'car_2015_poster', after: '.lead', k: 'TORO ROSSO STR10 | 2015', c: 'The car of his first Formula 1 season, at 17.' },
  s2021: { img: 'ent_victory', after: '.ss-t', k: 'ABU DHABI 2021', c: 'The first world title, decided on the last lap.' }
};
export function placeMoments() {
  Object.entries(M).forEach(([id, m]) => {
    const sec = document.getElementById(id); if (!sec || sec.querySelector('.mom')) return;
    const at = sec.querySelector(m.after); if (!at) return;
    const f = document.createElement('figure'); f.className = 'mom' + (m.tall ? ' tall' : '');
    f.innerHTML = `<div class="mom-i"><img src="assets/img/${m.img}.webp" alt="${m.c}" loading="lazy"></div><figcaption><b>${m.k}</b><span>${m.c}</span></figcaption>`;
    at.insertAdjacentElement('afterend', f);
  });
}
export function revealMoment(id) {
  const f = document.querySelector(`#${id} .mom`); if (!f || f.dataset.done) return; f.dataset.done = 1;
  gsap.fromTo(f.querySelector('.mom-i'), { clipPath: 'inset(0 50% 0 50%)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.4, ease: 'power3.inOut', scrollTrigger: { trigger: f, start: 'top 85%' } });
  gsap.fromTo(f.querySelector('img'), { scale: 1.12 }, { scale: 1, duration: 2.4, ease: 'power2.out', scrollTrigger: { trigger: f, start: 'top 85%' } });
  gsap.fromTo(f.querySelectorAll('figcaption > *'), { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6, stagger: 0.12, delay: 0.8, scrollTrigger: { trigger: f, start: 'top 85%' } });
}
