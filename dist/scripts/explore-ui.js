(function () {
  const split = document.querySelector('#split');
  const headers = [...document.querySelectorAll('#table-panel thead th')];
  if (!split) return;

  function syncTableLabels() {
    const labels = split.value === 'staff'
      ? ['Group', 'Participants', 'Summits', 'Summit rate', 'Deaths']
      : ['Period', 'Expeditions', 'Member summits', 'Member summit rate', 'Member deaths'];
    labels.forEach((label, index) => {
      const button = headers[index]?.querySelector('button[data-sort]');
      if (button) button.textContent = label;
      else if (headers[index]) headers[index].textContent = label;
    });
  }

  split.addEventListener('change', syncTableLabels);
  syncTableLabels();
}());
