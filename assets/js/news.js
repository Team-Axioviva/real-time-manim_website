// News page after the collage: the org newsroom is the source of truth, and
// this section reads its manifest at runtime (GitHub Pages serves news/ with
// `access-control-allow-origin: *`). It draws one category distribution bar and
// two separate indexes — Announcements and Show and tell — each linking back to
// the newsroom reader. Without JS, or when the manifest cannot be reached, the
// section stays a static link to the newsroom.
(() => {
  const host = document.querySelector('[data-rtm-news]');
  if (!host) return;

  const ORG = 'https://team-axioviva.github.io/';
  const lang = (document.documentElement.lang || 'en').toLowerCase().indexOf('zh') === 0 ? 'zh' : 'en';
  const NEWSROOM = ORG + (lang === 'zh' ? 'websites/zh-CN/news.html' : 'websites/en_US/news.html');
  const KNOWN = ['announcements', 'show-and-tell'];
  const PER_GROUP = 4;

  const dist = host.querySelector('[data-news-dist]');
  const bar = host.querySelector('[data-news-dist-bar]');
  const legend = host.querySelector('[data-news-dist-legend]');
  const body = host.querySelector('[data-news-body]');
  const groupsEl = host.querySelector('[data-news-groups]');
  const empty = host.querySelector('[data-news-empty]');
  const groups = Array.from(host.querySelectorAll('[data-news-group]')).map(group => ({
    id: group.getAttribute('data-news-group'),
    list: group.querySelector('[data-news-list]'),
    count: group.querySelector('[data-news-count]'),
    empty: group.querySelector('[data-news-group-empty]'),
  }));

  const labelOf = post => (lang === 'zh' && post.categoryLabelZh ? post.categoryLabelZh : post.categoryLabel) || post.category;

  function shortDate(iso) {
    const parts = String(iso || '').split('-');
    if (parts.length !== 3) return iso || '';
    return lang === 'zh'
      ? `${parts[0]}.${parts[1]}.${parts[2]}`
      : `${parts[1]}.${parts[2]}.${parts[0]}`;
  }

  let rendered = false;

  function fail() {
    if (rendered) return; // keep whatever is on screen
    host.classList.add('is-static');
    if (dist) dist.hidden = true;
    if (groupsEl) groupsEl.hidden = true;
    if (empty) empty.hidden = false;
    if (body) body.hidden = false;
  }

  function rowFor(post) {
    const row = document.createElement('li');
    row.className = 'news-row';
    const link = document.createElement('a');
    link.href = NEWSROOM + '?post=' + encodeURIComponent(post.slug);
    const time = document.createElement('time');
    time.dateTime = post.date;
    time.textContent = shortDate(post.date);
    const title = document.createElement('span');
    title.className = 'news-row-title';
    title.textContent = post.title;
    link.append(time, title);
    row.appendChild(link);
    return row;
  }

  // Auto-fresh: the org deploy refreshes the manifest on a schedule, and this
  // page re-reads it on a ten-minute timer and when the tab comes back, so a
  // visitor left on the page picks up new posts without a reload.
  function load() {
    fetch(ORG + 'news/manifest.json?t=' + Math.round(Date.now() / 60000), { cache: 'no-cache' })
    .then(response => {
      if (!response.ok) throw new Error('HTTP ' + response.status);
      return response.json();
    })
    .then(manifest => {
      const posts = (manifest.posts || []).filter(post => {
        const code = (post.lang || 'all').toLowerCase();
        return code === 'all' || code === '' || code.indexOf(lang) === 0;
      }).sort((a, b) => (a.date === b.date ? 0 : (a.date < b.date ? 1 : -1)));
      if (!posts.length) throw new Error('empty manifest');

      // Distribution: keep the two known categories in a fixed order, then any
      // future category after them, so the bar never shuffles with date order.
      const counts = new Map();
      posts.forEach(post => {
        const id = post.category || 'other';
        if (!counts.has(id)) counts.set(id, { id, label: labelOf(post), count: 0 });
        counts.get(id).count += 1;
      });
      const ids = Array.from(counts.keys());
      const ordered = KNOWN.filter(id => counts.has(id))
        .concat(ids.filter(id => KNOWN.indexOf(id) < 0));
      const total = posts.length;

      if (dist && bar && legend) {
        bar.innerHTML = '';
        legend.innerHTML = '';
        bar.setAttribute('aria-label', ordered
          .map(id => `${counts.get(id).label} ${counts.get(id).count}`).join(', '));
        ordered.forEach((id, index) => {
          const cat = counts.get(id);
          const tone = index % 2;
          const segment = document.createElement('span');
          segment.className = 'news-dist-seg news-fill-' + tone;
          segment.style.width = (cat.count / total * 100) + '%';
          segment.title = `${cat.label} · ${cat.count}`;
          bar.appendChild(segment);

          const key = document.createElement('span');
          key.className = 'news-dist-key';
          const swatch = document.createElement('i');
          swatch.className = 'news-swatch news-fill-' + tone;
          const name = document.createElement('span');
          name.textContent = cat.label;
          const count = document.createElement('b');
          count.textContent = cat.count;
          key.append(swatch, name, count);
          legend.appendChild(key);
        });
        dist.hidden = false;
      }

      // One index per category, in the fixed order of the markup. A category
      // with no posts keeps its head and says so, so both parts are always
      // visible even before the first post lands.
      groups.forEach(group => {
        const items = posts.filter(post => post.category === group.id);
        if (group.count) group.count.textContent = items.length;
        if (group.list) {
          group.list.innerHTML = '';
          items.slice(0, PER_GROUP).forEach(post => group.list.appendChild(rowFor(post)));
        }
        if (group.empty) group.empty.hidden = items.length > 0;
      });
      host.classList.remove('is-static');
      if (groupsEl) groupsEl.hidden = false;
      if (empty) empty.hidden = true;
      if (body) body.hidden = false;
      rendered = true;
    })
    .catch(fail);
  }

  load();
  let lastLoad = Date.now();
  function tick() {
    if (document.visibilityState !== 'visible') return;
    lastLoad = Date.now();
    load();
  }
  setInterval(tick, 10 * 60 * 1000);
  document.addEventListener('visibilitychange', function () {
    if (document.visibilityState === 'visible' && Date.now() - lastLoad > 60 * 1000) tick();
  });
})();
