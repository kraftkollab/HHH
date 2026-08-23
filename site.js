// Shared site metadata drawn from the canonical timeline record.

(async function () {
  const dateEls = document.querySelectorAll('[data-last-updated]');
  if (dateEls.length === 0) return;

  try {
    const response = await fetch('data/timeline.json', { cache: 'no-cache' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (!data.lastUpdated) return;

    const formattedDate = formatDateLong(data.lastUpdated);
    for (const dateEl of dateEls) dateEl.textContent = formattedDate;
  } catch (error) {
    console.error('Failed to load shared site metadata:', error);
  }

  function formatDateLong(iso) {
    const [year, month, day] = iso.split('-').map(Number);
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
                    'July', 'August', 'September', 'October', 'November', 'December'];
    return `${months[month - 1]} ${day}, ${year}`;
  }
})();
