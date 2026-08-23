// ============================================================
// The HHH Record — Timeline renderer
// Fetches data/timeline.json and renders entries reverse-chrono,
// grouped by year.
// ============================================================

(async function () {
  const timelineEl = document.getElementById('timeline');
  const lastUpdatedEl = document.getElementById('last-updated');

  try {
    const response = await fetch('data/timeline.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();

    if (data.lastUpdated && lastUpdatedEl) {
      lastUpdatedEl.textContent = formatDateLong(data.lastUpdated);
    }

    const entries = [...data.entries].sort((a, b) => b.date.localeCompare(a.date));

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

      for (const entry of yearEntries) {
        timelineEl.appendChild(renderEntry(entry));
      }
    }

    if (window.location.hash) {
      const target = document.querySelector(window.location.hash);
      if (target) target.scrollIntoView({ behavior: 'instant', block: 'start' });
    }
  } catch (err) {
    console.error('Failed to load timeline:', err);
    timelineEl.innerHTML = '<p class="timeline__loading">Could not load timeline. Please refresh.</p>';
  }

  function renderEntry(entry) {
    const article = document.createElement('article');
    article.className = 'entry';
    article.id = entry.id;

    const dateEl = document.createElement('span');
    dateEl.className = 'entry__date';
    dateEl.textContent = entry.dateLabel;
    article.appendChild(dateEl);

    const titleEl = document.createElement('h2');
    titleEl.className = 'entry__title';
    titleEl.textContent = entry.title;
    article.appendChild(titleEl);

    const bodyEl = document.createElement('div');
    bodyEl.className = 'entry__body';
    const paragraphs = entry.body.split(/\n\n+/);
    for (const para of paragraphs) {
      const p = document.createElement('p');
      const text = para.trim();
      const evidenceLabel = text.match(/^(Event|Claim|Context|Unknown):\s*/);
      if (evidenceLabel) {
        const strong = document.createElement('strong');
        strong.textContent = `${evidenceLabel[1]}: `;
        p.appendChild(strong);
        p.appendChild(document.createTextNode(text.slice(evidenceLabel[0].length)));
      } else {
        p.textContent = text;
      }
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

    if (entry.tags && entry.tags.length > 0) {
      const tagsEl = document.createElement('div');
      tagsEl.className = 'entry__tags';
      for (const tag of entry.tags) {
        const tagEl = document.createElement('span');
        tagEl.className = 'entry__tag';
        tagEl.textContent = tag;
        tagsEl.appendChild(tagEl);
      }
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
