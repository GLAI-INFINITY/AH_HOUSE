// Spotlight, tilt and shine, rising cards, title reveal
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;

  // Executives spotlight: hover, tap or keyboard. Works with cards loaded from the sheet too.
  const row = document.querySelector('.cards');
  if (row) {
    const light = li => {
      row.querySelectorAll('li').forEach(x => x.classList.toggle('lit', x === li));
      row.classList.toggle('spot', !!li);
    };
    const tabbable = () => row.querySelectorAll('li').forEach(li => li.tabIndex = 0);
    tabbable();
    new MutationObserver(tabbable).observe(row, { childList: true });
    if (mouse) {
      row.addEventListener('pointerover', e => { const li = e.target.closest('li'); if (li) light(li); });
      row.addEventListener('pointerleave', () => light(null));
    } else {
      document.addEventListener('click', e => {
        const li = e.target.closest('.cards li');
        light(li && !li.classList.contains('lit') ? li : null);
      });
    }
    row.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) light(e.target.closest('li')); });
    row.addEventListener('focusout', e => { if (!row.contains(e.relatedTarget)) light(null); });
  }

  // Tilt and shine on glass cards
  let active;
  const rest = () => {
    if (!active) return;
    active.classList.remove('shine');
    active.style.removeProperty('--rx');
    active.style.removeProperty('--ry');
    active = null;
  };
  const move = e => {
    const c = e.target.closest('.card');
    if (c !== active) rest();
    if (!c) return;
    active = c;
    const r = c.getBoundingClientRect(), x = (e.clientX - r.left) / r.width, y = (e.clientY - r.top) / r.height;
    c.classList.add('shine');
    c.style.setProperty('--mx', x * 100 + '%');
    c.style.setProperty('--my', y * 100 + '%');
    if (!calm && mouse) {
      c.style.setProperty('--rx', (0.5 - y) * 9 + 'deg');
      c.style.setProperty('--ry', (x - 0.5) * 9 + 'deg');
    }
  };
  document.addEventListener('pointermove', move);
  document.addEventListener('pointerdown', move);
  ['pointerup', 'pointercancel'].forEach(t => document.addEventListener(t, () => { if (!mouse) rest(); }));
  document.documentElement.addEventListener('pointerleave', rest);

  if (calm) return;

  // Titles: letter by letter, then a brush stroke
  const titles = document.querySelectorAll('.page-head h1, .title');
  titles.forEach(t => {
    let i = 0;
    const words = t.textContent.trim().split(/\s+/);
    t.setAttribute('aria-label', words.join(' '));
    t.replaceChildren(...words.flatMap((word, n) => {
      const w = document.createElement('span');
      w.className = 'w';
      w.setAttribute('aria-hidden', 'true');
      [...word].forEach(ch => {
        const l = document.createElement('span');
        l.className = 'l';
        l.textContent = ch;
        l.style.setProperty('--i', i++);
        w.append(l);
      });
      return n ? [' ', w] : [w];
    }));
    t.classList.add('split');
  });

  const seen = new IntersectionObserver(list => list.filter(x => x.isIntersecting).forEach((x, n) => {
    const el = x.target;
    seen.unobserve(el);
    el.style.transitionDelay = el.classList.contains('rise') ? n * 90 + 'ms' : '';
    el.classList.add('in');
    setTimeout(() => { el.style.transitionDelay = ''; el.classList.remove('rise'); }, 1300);
  }), { threshold: 0.12 });
  titles.forEach(t => seen.observe(t));
  addEventListener('load', () => document.querySelectorAll('.page .card, .block .card').forEach(c => {
    c.classList.remove('reveal');
    c.classList.add('rise');
    seen.observe(c);
  }));
})();

// A charm (emoji + its own movement) on each group and Hall of Fame card, sheet cards included
(() => {
  // [words in the title or names, emoji, animation, glow colour, seconds]
  const charms = [
    [/demi/i, '🌙', 'moon', '#e8558a66', 3],
    [/hentai|18\+|r18/i, '🔞', 'beat', '#ff3b3b66'],
    [/date a live/i, '💘', 'beat', '#ff5fa266', 1.6],
    [/mangaka/i, '✒️', 'write', '#c9c9ff55'],
    [/wallpapers? and amv/i, '🎬', 'shutter', '#5aa8ff66'],
    [/wallpaper/i, '🖼️', 'flip', '#5ad1c766', 3.5],
    [/pocket/i, '🌀', 'spin', '#8a5cff77', 4],
    [/gamer/i, '🎮', 'jiggle', '#4ce08a66'],
    [/brawl/i, '⚔️', 'clash', '#ff7a2f77'],
    [/merch/i, '🛍️', 'swing', '#ff8fd066'],
    [/artlab/i, '🖌️', 'stroke', '#ffa23a66'],
    [/logo/i, '🎨', 'paint', '#4fb8ff66'],
    [/fest/i, '🎆', 'burst', '#b36bff77'],
    [/anime house ghana/i, '🏠', 'hop', '#4ccf6a66'],
    [/ranking/i, '⚡', 'zap', '#ffd43a77'],
    [/website/i, '💻', 'type', '#3ad6ff66', .7],
    [/calendar/i, '📅', 'leaf', '#ff6b5a66', 3.5],
    [/celebrity.*mary/i, '🎀', 'bow', '#ff7ac877'],
    [/celebrity.*zed/i, '😎', 'nod', '#6f8cff77'],
    [/^creator/i, '👑', 'crown', '#ffcf4a88']
  ];
  document.querySelectorAll('[data-sheet="Groups"], [data-sheet="HallOfFame"]').forEach(box => {
    const stamp = () => box.querySelectorAll('.card:not(.stamped)').forEach(card => {
      const text = (card.querySelector('h2, h3')?.textContent || '') + ' ' + (card.querySelector('p')?.textContent || '');
      const [, emoji, anim, glow, time] = charms.find(c => c[0].test(text)) || [0, '🏮', 'swing', '#ff8a3a66'];
      const charm = Object.assign(document.createElement('span'), { className: 'charm' });
      charm.setAttribute('aria-hidden', 'true');
      charm.style.setProperty('--glow', glow);
      charm.style.setProperty('--anim', anim);
      if (time) charm.style.setProperty('--time', time + 's');
      charm.append(Object.assign(document.createElement('b'), { textContent: emoji }));
      card.classList.add('stamped');
      card.append(charm);
    });
    stamp();
    new MutationObserver(stamp).observe(box, { childList: true });
  });
})();

// Falling petals and the torii-red page transition
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const field = document.createElement('div');
  field.className = 'petals';
  field.setAttribute('aria-hidden', 'true');
  for (let i = 0, n = innerWidth < 700 ? 9 : 18; i < n; i++) {
    const p = document.createElement('i');
    p.style.left = Math.random() * 100 + '%';
    p.style.animationDuration = 8 + Math.random() * 9 + 's';
    p.style.animationDelay = -Math.random() * 16 + 's';
    p.style.setProperty('--drift', Math.random() * 200 - 100 + 'px');
    field.append(p);
  }
  document.body.append(field);
  addEventListener('pointermove', e => field.querySelectorAll('i').forEach(p => {
    const r = p.getBoundingClientRect(), dx = r.left - e.clientX, dy = r.top - e.clientY, d = Math.hypot(dx, dy);
    if (d < 90) {
      p.style.translate = `${dx / (d || 1) * 30}px ${dy / (d || 1) * 22}px`;
      setTimeout(() => p.style.translate = '', 400);
    }
  }));

  const sweep = document.createElement('div');
  sweep.className = 'sweep';
  document.body.append(sweep);
  try {
    if (sessionStorage.getItem('sweep')) { sweep.classList.add('in'); sessionStorage.removeItem('sweep'); }
  } catch {}
  document.addEventListener('click', e => {
    const a = e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || a.target || a.hasAttribute('download')) return;
    const url = new URL(a.href);
    const samePage = url.pathname === location.pathname;
    if (url.protocol !== location.protocol || url.host !== location.host || samePage) return;
    e.preventDefault();
    try { sessionStorage.setItem('sweep', '1'); } catch {}
    sweep.className = 'sweep out';
    setTimeout(() => location.href = a.href, 350);
  });
  // Coming back with the Back button must not leave the screen red
  addEventListener('pageshow', e => { if (e.persisted) sweep.className = 'sweep'; });
})();
