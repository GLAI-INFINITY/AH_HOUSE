gsap.registerPlugin(ScrollTrigger);

const mm = gsap.matchMedia();

mm.add({
  desktop: '(min-width: 901px)',
  small: '(max-width: 900px)',
  reduce: '(prefers-reduced-motion: reduce)'
}, ctx => {
  const { small, reduce } = ctx.conditions;
  if (reduce) return;                       // static composition, no pin, no motion
  const k = small ? 0.55 : 1;               // calmer on small screens
  const vh = n => () => window.innerHeight * n * k / 100;
  const vw = n => () => window.innerWidth * n * k / 100;

  // SCROLL PARALLAX: every layer has its own distance, all scrubbed by scroll
  gsap.timeline({
    defaults: { ease: 'none' },
    scrollTrigger: { trigger: '.hero', start: 'top top', end: small ? '+=70%' : '+=120%',
                     pin: true, scrub: 0.8, invalidateOnRefresh: true }
  })
    .to('.background-layer', { y: vh(4), scale: 1 + 0.04 * k }, 0)
    .to('.atmosphere-layer', { y: vh(-8) }, 0)
    .to('.anime-text', { y: vh(-16), x: vw(-7) }, 0)
    .to('.house-text', { y: vh(-7), x: vw(7) }, 0)
    .to('.character-layer', { y: vh(-4), scale: 1 + 0.09 * k }, 0)
    .to('.foreground-details', { y: vh(-4) }, 0)   // same y as character so feet stay on the wall
    .to('.hero-copy', { autoAlpha: 0, y: -40, duration: 0.4 }, 0.55);

  gsap.from('.cards li', { y: 60, autoAlpha: 0, stagger: 0.1, duration: 0.7,
    scrollTrigger: { trigger: '.cards', start: 'top 80%' } });
});

// MOUSE PARALLAX (desktop pointers only), applied to inner wrappers so it never fights scroll
mm.add('(pointer: fine) and (prefers-reduced-motion: no-preference)', () => {
  const movers = gsap.utils.toArray('.mouse').map(el => ({
    d: +el.dataset.depth,
    x: gsap.quickTo(el, 'x', { duration: 0.9, ease: 'power3' }),
    y: gsap.quickTo(el, 'y', { duration: 0.9, ease: 'power3' })
  }));
  const move = e => {
    const px = e.clientX / innerWidth - 0.5, py = e.clientY / innerHeight - 0.5;
    movers.forEach(m => { m.x(px * m.d); m.y(py * m.d * 0.3); });
  };
  addEventListener('pointermove', move);
  return () => removeEventListener('pointermove', move);
});

// Ambient particles (decoration only, not part of the parallax)
(() => {
  const c = document.querySelector('#particles'), g = c.getContext('2d');
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const colours = ['#ffe600', '#3fe0b0', '#e0163c', '#f6f3ea'];
  let dots = [], on = true;
  const size = () => {
    c.width = c.clientWidth; c.height = c.clientHeight;
    dots = Array.from({ length: c.width < 700 ? 35 : 90 }, (_, i) => ({
      x: Math.random() * c.width, y: Math.random() * c.height,
      r: Math.random() * 2.2 + 0.5, v: Math.random() * 0.35 + 0.1, f: colours[i % 4] }));
    draw(false);
  };
  const draw = step => {
    g.clearRect(0, 0, c.width, c.height);
    dots.forEach(d => {
      if (step) { d.y -= d.v; if (d.y < -5) d.y = c.height + 5; }
      g.fillStyle = d.f; g.globalAlpha = 0.65; g.beginPath(); g.arc(d.x, d.y, d.r, 0, 7); g.fill();
    });
  };
  new IntersectionObserver(e => on = e[0].isIntersecting).observe(c);
  addEventListener('resize', size); size();
  if (!still) (function loop() { if (on) draw(true); requestAnimationFrame(loop); })();
})();

document.fonts.ready.then(() => ScrollTrigger.refresh());
