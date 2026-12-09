// ============================================================
// The HHH Record — Timeline renderer
// Fetches data/timeline.json and renders entries reverse-chrono,
// grouped by year. Entries can be filtered by tag or by who is
// involved (entities), and linked into storylines (threads).
// ============================================================

(async function () {
  const timelineEl = document.getElementById('timeline');
  const lastUpdatedEl = document.getElementById('last-updated');
  const filterEl = document.getElementById('filter-bar');

  let allEntries = [];
  let byId = new Map();

  try {
    const response = await fetch('data/timeline.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    if (data.lastUpdated && lastUpdatedEl) {
      lastUpdatedEl.textContent = formatDateLong(data.lastUpdated);
    }

    allEntries = [...data.entries].sort((a, b) => b.date.localeCompare(a.date));
    byId = new Map(allEntries.map(e => [e.id, e]));

    window.addEventListener('hashchange', route);
    route();
  } catch (err) {
    console.error('Failed to load timeline:', err);
    timelineEl.innerHTML = '<p class="timeline__loading">Could not load timeline. Please refresh.</p>';
  }

  // ---------- routing: #entity=Name, #tag=Name, #thread=Name, or #entry-id ----------
  function currentFilter() {
    const h = decodeURIComponent(window.location.hash.slice(1));
    const m = h.match(/^(entity|tag|thread)=(.+)$/);
    return m ? { kind: m[1], value: m[2] } : null;
  }

  function route() {
    const filter = currentFilter();
    let entries = allEntries;
    if (filter) {
      entries = allEntries.filter(e => {
        if (filter.kind === 'entity') return (e.entities || []).includes(filter.value);
        if (filter.kind === 'tag') return (e.tags || []).includes(filter.value);
        if (filter.kind === 'thread') return (e.threads || []).some(t => t.name === filter.value);
        return true;
      });
    }
    renderFilterBar(filter, entries.length);
    renderTimeline(entries);

    if (filter) {
      window.scrollTo({ top: 0, behavior: 'instant' });
    } else if (window.location.hash) {
      const target = document.getElementById(decodeURIComponent(window.location.hash.slice(1)));
      if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  }

  function renderFilterBar(filter, count) {
    if (!filterEl) return;
    filterEl.innerHTML = '';
    if (!filter) { filterEl.hidden = true; return; }
    filterEl.hidden = false;
    const kindLabel = { entity: 'Connected to', tag: 'Category', thread: 'Thread' }[filter.kind];
    const p = document.createElement('p');
    p.className = 'filter-bar__text';
    p.textContent = `${kindLabel}: ${filter.value} — ${count} ${count === 1 ? 'entry' : 'entries'}`;
    const clear = document.createElement('a');
    clear.href = '#';
    clear.className = 'filter-bar__clear';
    clear.textContent = 'Show all entries';
    clear.addEventListener('click', ev => {
      ev.preventDefault();
      history.pushState('', document.title, window.location.pathname);
      route();
    });
    filterEl.appendChild(p);
    filterEl.appendChild(clear);
  }

  function renderTimeline(entries) {
    const grouped = [];
    const yearMap = new Map();
    for (const entry of entries) {
      const year = entry.date.slice(0, 4);
      if (!yearMap.has(year)) {
        yearMap.set(year, []);
        grouped.push({ year, entries: yearMap.get(year) });
      }
      yearMap.get(year).push(entry);
    }
    timelineEl.innerHTML = '';
    for (const { year, entries: yearEntries } of grouped) {
      const yearMarker = document.createElement('div');
      yearMarker.className = 'year-marker';
      yearMarker.textContent = year;
      timelineEl.appendChild(yearMarker);
      for (const entry of yearEntries) timelineEl.appendChild(renderEntry(entry));
    }
  }

  function filterLink(kind, value, className) {
    const a = document.createElement('a');
    a.className = className;
    a.href = `#${kind}=${encodeURIComponent(value)}`;
    a.textContent = value;
    return a;
  }

  function entryLink(id, prefix) {
    const target = byId.get(id);
    const a = document.createElement('a');
    a.href = `#${id}`;
    a.textContent = `${prefix} ${target ? target.dateLabel : ''}`;
    if (target) a.title = target.title;
    a.addEventListener('click', ev => {
      // leave any active filter so the linked entry is visible
      ev.preventDefault();
      history.pushState('', document.title, `${window.location.pathname}#${id}`);
      route();
    });
    return a;
  }

  function renderEntry(entry) {
    const article = document.createElement('article');
    article.className = 'entry';
    article.id = entry.id;

    const dateEl = document.createElement('a');
    dateEl.className = 'entry__date';
    dateEl.href = `#${entry.id}`;
    dateEl.textContent = entry.dateLabel;
    article.appendChild(dateEl);

    const titleEl = document.createElement('h2');
    titleEl.className = 'entry__title';
    titleEl.textContent = entry.title;
    article.appendChild(titleEl);

    const bodyEl = document.createElement('div');
    bodyEl.className = 'entry__body';
    for (const para of entry.body.split(/\n\n+/)) {
      const p = document.createElement('p');
      p.textContent = para.trim();
      bodyEl.appendChild(p);
    }
    article.appendChild(bodyEl);

    const footerEl = document.createElement('div');
    footerEl.className = 'entry__footer';

    if (entry.sources && entry.sources.length > 0) {
      const sourcesEl = document.createElement('div');
      sourcesEl.className = 'entry__sources';
      const label = document.createElement('span');
      label.className = 'entry__sources-label';
      label.textContent = 'Sources';
      sourcesEl.appendChild(label);
      const ul = document.createElement('ul');
      for (const source of entry.sources) {
        const li = document.createElement('li');
        const a = document.createElement('a');
        a.href = source.url;
        a.textContent = source.label;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        li.appendChild(a);
        ul.appendChild(li);
      }
      sourcesEl.appendChild(ul);
      footerEl.appendChild(sourcesEl);
    }

    if (entry.threads && entry.threads.length > 0) {
      const threadsEl = document.createElement('div');
      threadsEl.className = 'entry__threads';
      const label = document.createElement('span');
      label.className = 'entry__sources-label';
      label.textContent = 'Thread';
      threadsEl.appendChild(label);
      for (const t of entry.threads) {
        const row = document.createElement('div');
        row.className = 'entry__thread';
        row.appendChild(filterLink('thread', t.name, 'entry__thread-name'));
        const pos = document.createElement('span');
        pos.className = 'entry__thread-pos';
        pos.textContent = ` ${t.position} of ${t.total}`;
        row.appendChild(pos);
        if (t.prev) { row.appendChild(document.createTextNode(' · ')); row.appendChild(entryLink(t.prev, '← prev')); }
        if (t.next) { row.appendChild(document.createTextNode(' · ')); row.appendChild(entryLink(t.next, 'next →')); }
        threadsEl.appendChild(row);
      }
      footerEl.appendChild(threadsEl);
    }

    if (entry.entities && entry.entities.length > 0) {
      const entEl = document.createElement('div');
      entEl.className = 'entry__entities';
      const label = document.createElement('span');
      label.className = 'entry__sources-label';
      label.textContent = 'Connected to';
      entEl.appendChild(label);
      const list = document.createElement('div');
      list.className = 'entry__chips';
      for (const name of entry.entities) list.appendChild(filterLink('entity', name, 'entry__chip'));
      entEl.appendChild(list);
      footerEl.appendChild(entEl);
    }

    if (entry.tags && entry.tags.length > 0) {
      const tagsEl = document.createElement('div');
      tagsEl.className = 'entry__tags';
      for (const tag of entry.tags) tagsEl.appendChild(filterLink('tag', tag, 'entry__tag'));
      footerEl.appendChild(tagsEl);
    }

    article.appendChild(footerEl);
    return article;
  }

  function formatDateLong(iso) {
    const [y, m, d] = iso.split('-').map(Number);
    const months = ['January','February','March','April','May','June',
                    'July','August','September','October','November','December'];
    return `${months[m - 1]} ${d}, ${y}`;
  }
})();
