const menu = document.querySelector('.menu'), links = document.querySelector('#links');
const setMenu = open => { links.classList.toggle('open', open); menu.setAttribute('aria-expanded', open); };
menu.addEventListener('click', () => setMenu(!links.classList.contains('open')));
links.addEventListener('click', () => setMenu(false));

// 18+ confirmation (a reminder only, it cannot verify age)
document.addEventListener('click', e => {
  if (e.target.closest('[data-adult]') && !confirm('This group is for adults only. Are you 18 or older?')) e.preventDefault();
});

// Fade sections in as they scroll into view
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const seen = new IntersectionObserver(list => list.forEach(x => {
    if (x.isIntersecting) { x.target.classList.add('in'); seen.unobserve(x.target); }
  }), { threshold: 0.08 });
  addEventListener('DOMContentLoaded', () => document.querySelectorAll('.page .card, .cta-panel, .foot-cols, .art').forEach(el => {
    el.classList.add('reveal'); seen.observe(el);
  }));
}
