let data = [];


let peaks = [];


let eightKPeakIds = new Set();


let peakGroup = 'all';


let sortKey = 'year';


let sortDirection = -1;


let page = 1;


const pageSize = 50;


const $ = selector => document.querySelector(selector);


const fmt = HimalayasCommon.fmt;


const esc = HimalayasCommon.esc;



function params() { return new URLSearchParams(location.search);

 }

function updateUrl() {
  const query = new URLSearchParams();


  const existing = params();


  const q = $('#search').value.trim();


  const peak = $('#peak').value;


  const year = $('#year').value;

  const season = $('#season').value;


  const era = $('#era').value;


  const result = $('#result').value;


  const deaths = $('#deaths').value;


  if (q) query.set('q', q);


  if (peak !== 'all') query.set('peak', peak);


  if (peakGroup !== 'all') query.set('peak_group', peakGroup);


  if (year !== 'all') query.set('year', year);

  if (season !== 'all') query.set('season', season);


  if (era !== 'all') query.set('era', era);


  if (result !== 'all') query.set('result', result);


  if (deaths !== 'all') query.set('deaths', deaths);


  if (existing.get('decade')) query.set('decade', existing.get('decade'));
  if (existing.get('year_from')) query.set('year_from', existing.get('year_from'));
  if (existing.get('year_to')) query.set('year_to', existing.get('year_to'));


  if (sortKey !== 'year' || sortDirection !== -1) {
    query.set('sort', sortKey);


    query.set('dir', sortDirection > 0 ? 'asc' : 'desc');


  }
  if (page > 1) query.set('page', page);


  history.replaceState(null, '', location.pathname + (query.toString() ? '?' + query : ''));


}

function value(row, key) {
  return key === 'outcome' ? outcomeLabel(row) : key === 'id' ? row.id : key === 'year' ? row.year : row[key];


}

function outcomeLabel(row) {
  return row.sourceLabel || row.label || row.sourceResult || row.result || 'Outcome not recorded';
}

function compare(a, b) {
  const av = value(a, sortKey);


  const bv = value(b, sortKey);


  if (av == null && bv == null) return a.id.localeCompare(b.id);


  if (av == null) return 1;


  if (bv == null) return -1;


  const result = typeof av === 'number' && typeof bv === 'number' ? av - bv : String(av).localeCompare(String(bv));


  return result || a.id.localeCompare(b.id);


}

function activeRows() {
  const query = $('#search').value.trim().toLowerCase();

  const season = $('#season').value;
  const rawYearFrom = params().get('year_from');
  const rawYearTo = params().get('year_to');
  const yearFrom = rawYearFrom === null ? null : Number(rawYearFrom);
  const yearTo = rawYearTo === null ? null : Number(rawYearTo);


  return data.filter(row =>
    (!query || row.searchKey.includes(query)) &&
    (peakGroup === 'all' || eightKPeakIds.has(row.peakId)) &&
    ($('#peak').value === 'all' || row.peakId === $('#peak').value) &&
    (!Number.isFinite(yearFrom) || row.year >= yearFrom) &&
    (!Number.isFinite(yearTo) || row.year <= yearTo) &&
    ($('#year').value === 'all' || String(row.year) === $('#year').value) &&
    (season === 'all' || ([1, 2, 3, 4].includes(Number(row.season)) ? String(row.season) : 'unknown') === season) &&
    ($('#era').value === 'all' || row.era === $('#era').value) &&
    ($('#result').value === 'all' || ($('#result').value === 'summit' ? row.hasRecordedSummit : $('#result').value === 'undisputed' ? row.hasUndisputedSummit : $('#result').value === 'fail' ? row.sourceResult === 'fail' : !row.hasRecordedSummit && row.sourceResult !== 'fail')) &&
    ($('#deaths').value === 'all' || ($('#deaths').value === 'yes' ? Number(row.deaths) > 0 : Number(row.deaths) === 0))
  ).sort((a, b) => compare(a, b) * sortDirection);


}

function chip(label, clear) { return '<button class="chip" data-clear="' + clear + '">' + esc(label) + ' ×</button>';

 }

function render() {
  const rows = activeRows();


  const totalPages = Math.max(1, Math.ceil(rows.length / pageSize));


  if (page > totalPages) page = totalPages;


  const visible = rows.slice((page - 1) * pageSize, page * pageSize);


  $('#result-note').textContent = rows.length ? 'Showing ' + fmt((page - 1) * pageSize + 1) + '–' + fmt(Math.min(page * pageSize, rows.length)) + ' of ' + fmt(rows.length) + ' expeditions' : '0 expeditions';


  const chips = [];


  if (peakGroup !== 'all') chips.push(chip('Peak group: 8,000 m+', 'peak_group'));


  if ($('#peak').value !== 'all') chips.push(chip('Peak: ' + $('#peak').selectedOptions[0].textContent, 'peak'));


  if ($('#year').value !== 'all') chips.push(chip('Year: ' + $('#year').value, 'year'));
  if (params().get('year_from') || params().get('year_to')) chips.push(chip('Years: ' + (params().get('year_from') || 'start') + '–' + (params().get('year_to') || 'end'), 'period'));

  if ($('#season').value !== 'all') chips.push(chip('Season: ' + $('#season').selectedOptions[0].textContent, 'season'));


  if ($('#era').value !== 'all') chips.push(chip('Era: ' + $('#era').selectedOptions[0].textContent, 'era'));


  if (params().get('decade')) chips.push(chip('Decade: ' + params().get('decade') + 's', 'decade'));


  if ($('#result').value !== 'all') chips.push(chip($('#result').selectedOptions[0].textContent, 'result'));


  if ($('#deaths').value !== 'all') chips.push(chip($('#deaths').selectedOptions[0].textContent, 'deaths'));


  $('#chips').innerHTML = chips.join('');


  $('#rows').innerHTML = visible.length ? visible.map(row => '<tr><td><a href="expedition.html?id=' + encodeURIComponent(row.id) + '">' + esc(row.id) + '</a><span class="sub">' + esc(row.leaderName || (row.leaderKind === 'role' ? row.leaderOrRole : 'Leader not recorded')) + '</span></td><td><a href="peak.html?peak=' + encodeURIComponent(row.peakId) + '">' + esc(row.mountain) + '</a><span class="sub">' + esc(HimalayasCommon.seasonLabel(row.season)) + '</span></td><td>' + esc(row.year ?? 'Year not recorded') + '</td><td>' + fmt(row.participants) + '<span class="sub">' + fmt(row.teamMembers) + ' members · ' + fmt(row.hiredStaff) + ' hired</span></td><td>' + fmt(row.memberSummiters) + '<span class="sub">' + fmt(row.summitHired) + ' hired</span></td><td>' + fmt(row.deaths) + '<span class="sub">' + fmt(row.memberDeaths) + ' member · ' + fmt(row.hiredDeaths) + ' hired</span></td><td><span class="pill ' + (row.hasRecordedSummit ? 'summit' : row.sourceResult === 'fail' ? 'tragedy' : '') + '">' + esc(outcomeLabel(row)) + '</span></td></tr>').join('') : '<tr><td colspan="7" class="empty">No expeditions match those filters.</td></tr>';


  $('#pager').innerHTML = totalPages > 1 ? '<button ' + (page === 1 ? 'disabled' : '') + ' data-page="prev">Previous</button><span>Page ' + page + ' of ' + totalPages + '</span><button ' + (page === totalPages ? 'disabled' : '') + ' data-page="next">Next</button>' : '';


  document.querySelectorAll('[data-sort]').forEach(button => button.setAttribute('aria-sort', button.dataset.sort === sortKey ? (sortDirection > 0 ? 'ascending' : 'descending') : 'none'));


}

function clearFilter(key) {
  if (key === 'period') {
    const query = params();
    query.delete('year_from');
    query.delete('year_to');
    history.replaceState(null, '', location.pathname + (query.toString() ? '?' + query : ''));
    return location.reload();
  }
  if (key === 'decade') {
    const query = params();

 query.delete('decade');

 history.replaceState(null, '', location.pathname + (query.toString() ? '?' + query : ''));

 return location.reload();


  }
  if (key === 'peak_group') peakGroup = 'all';


  else $('#' + key).value = 'all';


  page = 1;


  updateUrl();


  render();


}

function loadState() {
  const query = params();


  const rawPeak = query.get('peak');


  const matchedPeak = peaks.find(peak => peak.peakId === rawPeak || peak.name === rawPeak);


  $('#search').value = query.get('q') || '';


  $('#peak').value = matchedPeak ? matchedPeak.peakId : 'all';


  peakGroup = query.get('peak_group') === '8000ers' ? '8000ers' : 'all';


  $('#year').value = query.get('year') || 'all';

  $('#season').value = ['all', '1', '2', '3', '4', 'unknown'].includes(query.get('season')) ? query.get('season') : 'all';


  $('#era').value = query.get('era') || 'all';


  $('#result').value = query.get('result') || 'all';


  $('#deaths').value = query.get('deaths') || 'all';


  sortKey = query.get('sort') || 'year';


  sortDirection = query.get('dir') === 'asc' ? 1 : -1;


  page = Math.max(1, Number(query.get('page') || 1));


  const rawDecade = query.get('decade');


  if (rawDecade !== null) data = data.filter(row => Math.floor(row.year / 10) * 10 === Number(rawDecade));


  render();


}

document.querySelectorAll('[data-sort]').forEach(button => {
  const activate = () => { if (sortKey === button.dataset.sort) sortDirection *= -1;

 else { sortKey = button.dataset.sort;

 sortDirection = sortKey === 'year' ? -1 : 1;

 } page = 1;

 updateUrl();

 render();

 };


  button.addEventListener('click', activate);


  button.addEventListener('keydown', event => { if (event.key === 'Enter' || event.key === ' ') { event.preventDefault();

 activate();

 } });


});


$('#search').addEventListener('input', () => { clearTimeout(window.searchTimer);

 window.searchTimer = setTimeout(() => { page = 1;

 updateUrl();

 render();

 }, 150);

 });


['peak', 'year', 'season', 'era', 'result', 'deaths'].forEach(id => $('#' + id).addEventListener('change', () => { if (id === 'peak' && $('#peak').value !== 'all') peakGroup = 'all';

 page = 1;

 updateUrl();

 render();

 }));


$('#minimum')?.addEventListener('change', () => { page = 1;

 updateUrl();

 render();

 });


$('#chips').addEventListener('click', event => { const button = event.target.closest('[data-clear]');

 if (button) clearFilter(button.dataset.clear);

 });


$('#pager').addEventListener('click', event => { const button = event.target.closest('[data-page]');

 if (!button) return;

 page += button.dataset.page === 'next' ? 1 : -1;

 updateUrl();

 render();

 });



Promise.all([fetch('expeditions.json'), fetch('peaks.json')]).then(async responses => {
  if (responses.some(response => !response.ok)) throw Error('Required expedition data files are missing');


  return Promise.all(responses.map(response => response.json()));


}).then(([rows, peakRows]) => {
  data = rows.map(row => ({ ...row, searchKey: [row.mountain, row.leaderName, row.leaderOrRole, row.route, row.id, row.sourceId].filter(Boolean).join(' ').toLowerCase() }));


  peaks = peakRows;


  eightKPeakIds = new Set(peaks.filter(peak => Number(peak.heightM) >= 8000).map(peak => peak.peakId));


  peaks.slice().sort((a, b) => a.name.localeCompare(b.name)).forEach(peak => { const option = document.createElement('option');

 option.value = peak.peakId;

 option.textContent = peak.name;

 $('#peak').appendChild(option);

 });


  [...new Set(data.map(row => row.year).filter(Number.isFinite))].sort((a, b) => b - a).forEach(year => { const option = document.createElement('option');

 option.value = year;

 option.textContent = year;

 $('#year').appendChild(option);

 });


  loadState();


}).catch(error => { $('#result-note').textContent = 'Data unavailable';

 $('#rows').innerHTML = '<tr><td colspan="6" class="empty"><strong>' + esc(error.message) + '</strong><br>Run scripts/build_data.py, dbt build, and scripts/export_site_data.py, then reload this page.</td></tr>';

 });
