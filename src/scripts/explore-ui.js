(function () {
  const split = document.querySelector('#split');
  const headers = [...document.querySelectorAll('#table-panel thead th')];
  const caption = document.querySelector('#caption');
  if (!split) return;

  function syncTableLabels() {
    const staff = split.value === 'staff';
    (staff ? ['Group', 'Participants', 'Summits', 'Summit rate', 'Deaths'] : ['Period', 'Expeditions', 'Member summits', 'Member summit rate', 'Member deaths'])
      .forEach((label, index) => { if (headers[index]) headers[index].textContent = label; });
  }

  function syncCaption() {
    if (!caption) return;
    const text = caption.textContent;
    if (text.includes('One bar represents one expedition.')) {
      caption.innerHTML = caption.innerHTML.replace('One bar represents one expedition.', 'A bar may represent multiple expeditions.');
    }
  }

  split.addEventListener('change', syncTableLabels);
  syncTableLabels();
  syncCaption();
  if (caption) new MutationObserver(syncCaption).observe(caption, { childList: true, subtree: true });
}());
