(function (global) {
  const seasonNames = { 1: 'Spring', 2: 'Summer', 3: 'Autumn', 4: 'Winter' };
  function bool(value) {
    if (typeof value === 'string') return ['1', 'true', 'y', 'yes'].includes(value.trim().toLowerCase());
    return value === true || value === 1;
  }
  function seasonLabel(value) { return seasonNames[value] || 'Season not recorded'; }
  function oxygenLabel(value) { return value === true ? 'Yes' : value === false ? 'No' : 'Not recorded'; }
  function esc(value) { return String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])); }
  function fmt(value) { return Number(value || 0).toLocaleString(); }
  global.HimalayasCommon = { bool, seasonLabel, oxygenLabel, esc, fmt };
  const tableBody = document.querySelector('#table-body');
  if (tableBody) {
    const headers = [...tableBody.closest('table').querySelectorAll('thead th')];
    if (headers.some(header => header.querySelector('button[data-sort]'))) return;
    let sortedColumn = -1;
    let sortDirection = 1;
    const sortTable = column => {
      if (sortedColumn === column) sortDirection *= -1;
      else { sortedColumn = column; sortDirection = 1; }
      [...tableBody.rows].sort((a, b) => {
        const av = a.cells[column].textContent.trim();
        const bv = b.cells[column].textContent.trim();
        const an = Number.parseFloat(av.replace(/[^0-9.-]/g, ''));
        const bn = Number.parseFloat(bv.replace(/[^0-9.-]/g, ''));
        const result = Number.isNaN(an) || Number.isNaN(bn) ? av.localeCompare(bv) : an - bn;
        return (result || a.cells[0].textContent.localeCompare(b.cells[0].textContent)) * sortDirection;
      }).forEach(row => tableBody.appendChild(row));
      headers.forEach((header, index) => {
        header.tabIndex = 0;
        header.style.cursor = 'pointer';
        header.setAttribute('aria-sort', index === sortedColumn ? (sortDirection > 0 ? 'ascending' : 'descending') : 'none');
      });
    };
    headers.forEach((header, index) => {
      header.addEventListener('click', () => sortTable(index));
      header.addEventListener('keydown', event => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); sortTable(index); }
      });
    });
  }
})(window);
