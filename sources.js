// The HHH Record — linked source index
// Generated in the browser from the same canonical timeline data.

(async function () {
  const summaryEl = document.getElementById('source-summary');
  const indexEl = document.getElementById('source-index');
  const lastUpdatedEl = document.getElementById('last-updated');

  try {
    const response = await fetch('data/timeline.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    const entries = [...data.entries].sort((a, b) => b.date.localeCompare(a.date));
    const citations = entries.flatMap(entry => entry.sources || []);
    const uniqueUrls = new Set(citations.map(source => source.url));
    const sourcedEntries = entries.filter(entry => entry.sources && entry.sources.length > 0);
    const gaps = entries.length - sourcedEntries.length;

    summaryEl.textContent = `${citations.length} citations · ${uniqueUrls.size} unique links · ${sourcedEntries.length} of ${entries.length} events currently sourced · ${gaps} open source gaps`;
    indexEl.innerHTML = '';

    for (const entry of entries) {
      const section = document.createElement('section');
      section.className = 'source-record';

      const heading = document.createElement('h2');
      const eventLink = document.createElement('a');
      eventLink.href = `/#${entry.id}`;
      eventLink.textContent = entry.title;
      heading.appendChild(eventLink);
      section.appendChild(heading);

      const date = document.createElement('p');
      date.className = 'source-record__date';
      date.textContent = entry.dateLabel;
      section.appendChild(date);

      if (entry.sources && entry.sources.length > 0) {
        const list = document.createElement('ul');
        for (const source of entry.sources) {
          const item = document.createElement('li');
          const link = document.createElement('a');
          link.href = source.url;
          link.textContent = source.label;
          link.target = '_blank';
          link.rel = 'noopener noreferrer';
          item.appendChild(link);
          list.appendChild(item);
        }
        section.appendChild(list);
      } else {
        const gap = document.createElement('p');
        gap.className = 'source-record__gap';
        gap.textContent = 'Open source gap — no citation is currently attached to this entry.';
        section.appendChild(gap);
      }

      indexEl.appendChild(section);
    }

    if (data.lastUpdated && lastUpdatedEl) {
      lastUpdatedEl.textContent = formatDateLong(data.lastUpdated);
    }
  } catch (error) {
    console.error('Failed to load source index:', error);
    summaryEl.textContent = 'The source index could not be loaded. Please refresh.';
  }

  function formatDateLong(iso) {
    const [year, month, day] = iso.split('-').map(Number);
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December'];
    return `${months[month - 1]} ${day}, ${year}`;
  }
})();
