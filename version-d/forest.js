// Moving forest background. Shows a still picture for reduced motion or data saver.
(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches || (navigator.connection && navigator.connection.saveData);
  const v = document.createElement(still ? 'img' : 'video');
  v.className = 'forest';
  v.setAttribute('aria-hidden', 'true');
  if (still) { v.src = 'assets/forest.webp'; v.alt = ''; }
  else {
    Object.assign(v, { muted: true, loop: true, autoplay: true, playsInline: true, poster: 'assets/forest.webp' });
    v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
    ['mp4', 'webm'].forEach(t => v.append(Object.assign(document.createElement('source'), { src: 'assets/forest.' + t, type: 'video/' + t })));
  }
  document.body.prepend(v);
})();
