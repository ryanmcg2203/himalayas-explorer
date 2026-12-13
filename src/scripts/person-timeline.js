(function () {
  const $ = selector => document.querySelector(selector);
  const fmt = value => Number(value || 0).toLocaleString();
  const esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
  const params = new URLSearchParams(location.search), key = params.get('person');
  if (!key || !$('#timeline')) return;
  function render(rows) {
    const years = [...new Set(rows.map(row => row.year))].sort((a, b) => b - a), selected = params.get('year');
    $('#timeline').hidden = false;
    $('#timeline-rows').innerHTML = years.length ? years.map(year => {
      const yearRows = rows.filter(row => row.year === year), peaks = new Set(yearRows.map(row => row.mountain).filter(Boolean)), summits = yearRows.filter(row => row.summit).length, active = String(year) === selected;
      const records = yearRows.map(row => '<a href="expedition.html?id=' + encodeURIComponent(row.expeditionId) + '">' + esc(row.mountain) + ' · ' + esc(row.status || 'Role not recorded') + '</a>').join(' · ');
      return '<div class="timeline-row' + (active ? ' selected' : '') + '"><a class="timeline-year" href="people.html?person=' + encodeURIComponent(key) + '&year=' + year + '">' + year + '</a><span>' + fmt(yearRows.length) + ' expedition' + (yearRows.length === 1 ? '' : 's') + ' · ' + fmt(peaks.size) + ' peak' + (peaks.size === 1 ? '' : 's') + ' · ' + fmt(summits) + ' recorded summit' + (summits === 1 ? '' : 's') + '</span><span class="timeline-records">' + records + '</span></div>';
    }).join('') : '<div class="empty">No activity rows found for this profile.</div>';
  }
  fetch('person_activity.json').then(response => { if (!response.ok) throw Error('Compact activity data is unavailable'); return response.json(); }).then(rows => render(rows.filter(row => row.personKey === key))).catch(error => { $('#timeline').hidden = false; $('#timeline-rows').innerHTML = '<div class="empty">' + esc(error.message) + '.</div>'; });
}());
