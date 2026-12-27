// Reads your Google Sheet. If a tab is missing, empty or has wrong headings,
// the content already in the page stays.
(() => {
  const id = ((window.SHEET || '').match(/[-\w]{25,}/) || [])[0];
  if (!id) return;

  const make = (tag, text, cls) => Object.assign(document.createElement(tag), { textContent: text || '', className: cls || '' });
  const card = (...kids) => { const c = make('article', '', 'card'); c.append(...kids.filter(k => k.textContent)); return c; };
  const safe = url => /^https:\/\//i.test(url) ? url : '';

  // Script-tag loading works on any host, and even when you open the file directly.
  let n = 0;
  const load = (tab, need) => new Promise(done => {
    const name = 'sheet' + n++, s = document.createElement('script');
    const finish = rows => { delete window[name]; s.remove(); done(rows); };
    window[name] = res => {
      if (res.status === 'error') return finish([]);
      const heads = res.table.cols.map(c => (c.label || '').trim().toLowerCase());
      // Google returns the FIRST tab when a name does not exist, so check the headings.
      if (!need.every(h => heads.includes(h))) return finish([]);
      finish(res.table.rows.map(r => Object.fromEntries(heads.map((h, i) => {
        const c = r.c[i];
        return [h, c && c.v != null ? String(c.f ?? c.v).trim() : ''];
      }))).filter(r => r[need[0]]));
    };
    s.onerror = () => finish([]);
    s.src = `https://docs.google.com/spreadsheets/d/${id}/gviz/tq?sheet=${tab}&headers=1&tqx=out:json;responseHandler:${name}`;
    document.head.append(s);
  });

  const tabs = {
    Groups: [['name', 'description', 'link'], r => {
      const link = safe(r.link), a = make(link ? 'a' : 'div', '', 'card group');
      const adult = /hentai|18\+|r18/i.test(r.name + ' ' + r.description);
      if (link) Object.assign(a, { href: link, target: '_blank', rel: 'noopener' });
      if (adult) a.dataset.adult = '';
      a.append(make('h3', r.name + (adult && !/18/.test(r.name) ? ' · 18+' : '')));
      if (r.description) a.append(make('p', r.description));
      a.append(make('small', link ? 'Join on WhatsApp →' : 'Link coming soon'));
      return a;
    }],
    Events: [['title', 'date', 'description'], r => card(make('small', r.date), make('h3', r.title), make('p', r.description))],
    Announcements: [['title', 'message', 'date'], r => card(make('small', r.date), make('h3', r.title), make('p', r.message))],
    HallOfFame: [['title', 'role', 'names', 'tag'], (r, i) => card(make('small', r.role), make('h2', r.title), make('p', r.names),
      make('span', r.tag, 'tag ' + ['gold', 'blue', 'purple', 'green'][i % 4]))],
    About: [['title', 'text'], r => card(make('h2', r.title), make('p', r.text))],
    Executives: [['name', 'image'], r => {
      const li = make('li'), img = make('img');
      img.src = safe(r.image) || 'assets/' + r.image.replace(/[^\w.-]/g, '');
      img.alt = r.name;
      li.append(img, make('span', r.name));
      return li;
    }]
  };

  document.querySelectorAll('[data-sheet]').forEach(async box => {
    const tab = box.dataset.sheet, [need, build] = tabs[tab];
    let rows = await load(tab, need);
    if (tab === 'About') {
      const intro = rows.find(r => r.title.toLowerCase() === 'intro');
      if (intro) document.querySelector('[data-about-intro]').textContent = intro.text;
      rows = rows.filter(r => r !== intro);
    }
    if (!rows.length) return;
    box.replaceChildren(...rows.map(build));
    const wrap = box.closest('.announcements');
    if (wrap) wrap.hidden = false;
  });
})();
