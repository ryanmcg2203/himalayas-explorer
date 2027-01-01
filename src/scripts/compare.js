let peaks = [], expeditions = [], seasonMode = 'count', mode = 'peaks';
const $ = selector => document.querySelector(selector), fmt = value => Number(value || 0).toLocaleString(), esc = value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));
const seasonNames = { 1: 'Spring', 2: 'Summer', 3: 'Autumn', 4: 'Winter' }, params = new URLSearchParams(location.search);
function peakById(id) { return peaks.find(peak => peak.peakId === id) || peaks[0]; }
function rowsFor(peak) { return expeditions.filter(row => row.peakId === peak.peakId); }
function rate(peak) { return peak.memberSummitRate == null ? '—' : peak.memberSummitRate.toFixed(1) + '%'; }
function optionList(select) { peaks.slice().sort((a, b) => a.name.localeCompare(b.name)).forEach(peak => { const option = document.createElement('option'); option.value = peak.peakId; option.textContent = peak.name; select.appendChild(option); }); }
function updatePeakUrl(left, right) { const query = new URLSearchParams({ left: left.peakId, right: right.peakId }); if (seasonMode === 'share') query.set('season_mode', 'share'); history.replaceState(null, '', 'compare.html?' + query); }
function seasonKey(row) { return [1, 2, 3, 4].includes(Number(row.season)) ? Number(row.season) : 'unknown'; }
function seasonLabel(key) { return key === 'unknown' ? 'Unknown / not recorded' : seasonNames[key]; }
function expeditionLink(peak, key) { return 'expeditions.html?peak=' + encodeURIComponent(peak.peakId) + '&season=' + encodeURIComponent(key); }
function seasonCell(peak, key, value, scale, mode) { const shown = mode === 'share' ? (value.percent == null ? '—' : value.percent.toFixed(1) + '%') : fmt(value.count); return '<div class="season-cell"><div class="track"><i style="width:' + (scale ? value.value / scale * 100 : 0) + '%"></i></div><a href="' + expeditionLink(peak, key) + '" aria-label="' + esc(peak.name + ', ' + seasonLabel(key) + ': ' + shown) + '">' + shown + '</a></div>'; }
function renderSeasons(left, right, leftRows, rightRows) {
  const keys = [1, 2, 3, 4, 'unknown'];
  const values = peak => { const rows = peak === left ? leftRows : rightRows, known = rows.filter(row => seasonKey(row) !== 'unknown').length; return keys.map(key => { const count = rows.filter(row => seasonKey(row) === key).length, percent = key === 'unknown' || !known ? null : count / known * 100; return { count, percent, value: seasonMode === 'share' && percent != null ? percent : count }; }); };
  const leftValues = values(left), rightValues = values(right), scale = Math.max(1, ...leftValues.concat(rightValues).map(value => value.value));
  $('#season-left-heading').textContent = left.name; $('#season-right-heading').textContent = right.name; $('#season-scale').textContent = seasonMode === 'share' ? 'Share of recorded seasons · shared scale' : 'Expeditions · shared scale';
  $('#season-note').textContent = seasonMode === 'share' ? 'Share uses recorded seasons as the denominator; unknown seasons remain visible as counts.' : 'Counts include every expedition; select a value to open the matching records.';
  $('#season-rows').innerHTML = keys.map((key, index) => '<div class="season"><label>' + seasonLabel(key) + '</label>' + seasonCell(left, key, leftValues[index], scale, seasonMode) + seasonCell(right, key, rightValues[index], scale, seasonMode) + '</div>').join('');
}
function render(pushState = false) {
  const left = peakById($('#left-peak').value), right = peakById($('#right-peak').value); if (!left || !right) return;
  const query = new URLSearchParams({ left: left.peakId, right: right.peakId }); if (seasonMode === 'share') query.set('season_mode', 'share');
  (pushState ? history.pushState : history.replaceState).call(history, null, '', 'compare.html?' + query);
  [['left', left], ['right', right]].forEach(([prefix, peak]) => { $('#' + prefix + '-label').textContent = peak.peakId; $('#' + prefix + '-name').innerHTML = '<a href="peak.html?peak=' + encodeURIComponent(peak.peakId) + '">' + esc(peak.name) + '</a>'; $('#' + prefix + '-meta').textContent = [peak.heightM ? fmt(peak.heightM) + ' m' : 'Height not recorded', peak.location || 'Location not recorded'].join(' · '); $('#' + prefix + '-expeditions').textContent = fmt(peak.expeditions); $('#' + prefix + '-rate').textContent = rate(peak); $('#' + prefix + '-deaths').textContent = fmt(peak.deaths); });
  $('#left-column').innerHTML = '<a href="peak.html?peak=' + encodeURIComponent(left.peakId) + '">' + esc(left.name) + '</a>'; $('#right-column').innerHTML = '<a href="peak.html?peak=' + encodeURIComponent(right.peakId) + '">' + esc(right.name) + '</a>'; $('#left-decade').innerHTML = '<a href="peak.html?peak=' + encodeURIComponent(left.peakId) + '">' + esc(left.name) + '</a>'; $('#right-decade').innerHTML = '<a href="peak.html?peak=' + encodeURIComponent(right.peakId) + '">' + esc(right.name) + '</a>';
  const measures = [['Member attempts', left.memberAttempts, right.memberAttempts], ['Member summits', left.memberSummits, right.memberSummits], ['Member summit rate', rate(left), rate(right)], ['Member deaths', left.memberDeaths, right.memberDeaths], ['Hired deaths', left.hiredDeaths, right.hiredDeaths], ['All deaths', left.deaths, right.deaths]]; $('#detail-rows').innerHTML = measures.map(row => '<tr><td>' + row[0] + '</td><td>' + (typeof row[1] === 'number' ? fmt(row[1]) : row[1]) + '</td><td>' + (typeof row[2] === 'number' ? fmt(row[2]) : row[2]) + '</td></tr>').join('');
  const leftRows = rowsFor(left), rightRows = rowsFor(right), decades = [...new Set([...leftRows, ...rightRows].map(row => Math.floor(row.year / 10) * 10))].sort((a, b) => a - b); $('#decade-rows').innerHTML = decades.map(decade => '<tr><td>' + decade + 's</td><td>' + fmt(leftRows.filter(row => Math.floor(row.year / 10) * 10 === decade).length) + '</td><td>' + fmt(rightRows.filter(row => Math.floor(row.year / 10) * 10 === decade).length) + '</td></tr>').join(''); renderSeasons(left, right, leftRows, rightRows); $('#comparison').hidden = false;
}
function showError(message) { $('#error').hidden = false; $('#error').textContent = message; }
function setActive(button, active) {
  button.classList.toggle('active', active);
  button.setAttribute('aria-pressed', String(active));
}
function setSeasonMode(next) {
  seasonMode = next;
  document.querySelectorAll('[data-season-mode]').forEach(button => setActive(button, button.dataset.seasonMode === seasonMode));
}
function setMode(next, writeUrl = true, pushState = false) {
  mode = next;
  const periods = mode === 'periods';
  $('#period-controls').hidden = !periods;
  document.querySelectorAll('.controls > .field, .controls > .versus').forEach(element => { element.hidden = periods; });
  $('#period-controls').inert = !periods;
  $('#comparison').hidden = false;
  $('#period-comparison').hidden = !periods;
  document.querySelectorAll('#comparison > *:not(#period-comparison)').forEach(element => { element.hidden = periods; element.inert = periods; });
  setActive($('#peaks-mode'), !periods);
  setActive($('#periods-mode'), periods);
  if (periods) renderPeriods(writeUrl, pushState);
  else render(pushState);
}
function periodParams() {
  return new URLSearchParams({ mode: 'periods', peak: $('#period-peak').value, population: $('#period-population').value,
    a_start: $('#period-a-start').value, a_end: $('#period-a-end').value, b_start: $('#period-b-start').value, b_end: $('#period-b-end').value });
}
function renderPeriods(writeUrl = true, pushState = false) {
  const panel = $('#period-comparison'), peakId = $('#period-peak').value;
  const peak = peaks.find(item => item.peakId === peakId);
  const inputs = ['period-a-start', 'period-a-end', 'period-b-start', 'period-b-end'].map(id => Number($('#' + id).value));
  const [aStart, aEnd, bStart, bEnd] = inputs, population = $('#period-population').value;
  if (writeUrl) (pushState ? history.pushState : history.replaceState).call(history, null, '', 'compare.html?' + periodParams());
  if (!peak || inputs.some(value => !Number.isInteger(value) || value < 1900)) { panel.innerHTML = '<div class="period-warning" role="alert">Enter four valid years (1900 or later) to compare periods.</div>'; return; }
  if (aStart > aEnd || bStart > bEnd) { panel.innerHTML = '<div class="period-warning" role="alert">Each period must start on or before it ends.</div>'; return; }
  const inPeriod = (start, end) => expeditions.filter(row => row.peakId === peakId && row.year >= start && row.year <= end);
  const aggregate = items => items.reduce((total, row) => {
    const attempts = population === 'hired' ? row.hiredStaff : population === 'all' ? row.participants : row.teamMembers;
    const summits = population === 'hired' ? row.summitHired : population === 'all' ? row.summiters : row.memberSummiters;
    const deaths = population === 'hired' ? row.hiredDeaths : population === 'all' ? row.deaths : row.memberDeaths;
    return { expeditions: total.expeditions + 1, attempts: total.attempts + Number(attempts || 0), summits: total.summits + Number(summits || 0), deaths: total.deaths + Number(deaths || 0) };
  }, { expeditions: 0, attempts: 0, summits: 0, deaths: 0 });
  const aRows = inPeriod(aStart, aEnd), bRows = inPeriod(bStart, bEnd), a = aggregate(aRows), b = aggregate(bRows);
  const rate = value => value.attempts ? value.summits / value.attempts * 100 : null;
  const overlap = aStart <= bEnd && bStart <= aEnd, years = expeditions.filter(row => row.peakId === peakId).map(row => row.year);
  const coverage = years.length ? `Recorded years for this peak: ${Math.min(...years)}–${Math.max(...years)}.` : 'No expedition years are recorded for this peak.';
  const limited = years.length && (aStart < Math.min(...years) || bStart < Math.min(...years) || aEnd > Math.max(...years) || bEnd > Math.max(...years));
  const warnings = [overlap ? 'The periods overlap.' : '', coverage, limited ? 'One or both periods extend beyond this peak’s recorded coverage.' : ''].filter(Boolean).join(' ');
  const change = (x, y) => y - x;
  const measureRows = [['Expeditions', a.expeditions, b.expeditions], ['Attempts', a.attempts, b.attempts], ['Summits', a.summits, b.summits], ['Summit rate', rate(a) == null ? '—' : rate(a).toFixed(1) + '%', rate(b) == null ? '—' : rate(b).toFixed(1) + '%'], ['Deaths', a.deaths, b.deaths]];
  const label = value => typeof value === 'number' ? fmt(value) : value;
  panel.innerHTML = `<div class="panel-head"><h2>${esc(peak.name)} · period comparison</h2><span>${esc(population === 'members' ? 'member population' : population === 'hired' ? 'hired staff' : 'all participants')}</span></div><div class="period-warning">${esc(warnings || 'Periods are inclusive. This comparison describes recorded counts; it does not establish changes in difficulty or risk.')}</div><div class="table-wrap period-table-wrap" role="region" aria-label="Period comparison table" tabindex="0"><table class="table table-sticky"><thead><tr><th>Measure</th><th>${aStart}–${aEnd}</th><th>${bStart}–${bEnd}</th><th>Change</th></tr></thead><tbody>${measureRows.map((row, index) => `<tr><td>${row[0]}</td><td>${label(row[1])}</td><td>${label(row[2])}</td><td>${index === 3 ? (rate(a) == null || rate(b) == null ? '—' : (rate(b) - rate(a)).toFixed(1) + ' pp') : (change(row[1], row[2]) > 0 ? '+' : '') + fmt(change(row[1], row[2]))}</td></tr>`).join('')}</tbody></table></div><p class="period-note">Swipe or scroll the table horizontally to see all columns.</p><p class="period-note">Period lengths: ${aEnd - aStart + 1} and ${bEnd - bStart + 1} calendar years. Rates use summed counts; zero attempts show as —.</p><p class="period-note"><a href="${'expeditions.html?peak=' + encodeURIComponent(peakId) + '&year_from=' + aStart + '&year_to=' + aEnd}">View ${aStart}–${aEnd} expeditions (${fmt(a.expeditions)})</a> · <a href="${'expeditions.html?peak=' + encodeURIComponent(peakId) + '&year_from=' + bStart + '&year_to=' + bEnd}">View ${bStart}–${bEnd} expeditions (${fmt(b.expeditions)})</a></p>`;
}
document.querySelectorAll('[data-season-mode]').forEach(button => button.addEventListener('click', () => { setSeasonMode(button.dataset.seasonMode); render(); }));
window.addEventListener('popstate', () => location.reload());
$('#peaks-mode').addEventListener('click', () => setMode('peaks', true, true));
$('#periods-mode').addEventListener('click', () => setMode('periods', true, true));
Promise.all([fetch('peaks.json'), fetch('expeditions.json')]).then(async responses => { if (responses.some(response => !response.ok)) throw Error('Comparison data is unavailable'); return Promise.all(responses.map(response => response.json())); }).then(([peakRows, expeditionRows]) => {
  peaks = peakRows; expeditions = expeditionRows; optionList($('#left-peak')); optionList($('#right-peak')); optionList($('#period-peak'));
  const left = peakById(params.get('left') || 'EVER'), right = peakById(params.get('right') || 'AMAD'), availableYears = expeditions.map(row => row.year), min = availableYears.length ? Math.min(...availableYears) : 1900, max = availableYears.length ? Math.max(...availableYears) : min;
  $('#left-peak').value = left.peakId; $('#right-peak').value = right.peakId;
  $('#period-peak').value = peaks.some(peak => peak.peakId === params.get('peak')) ? params.get('peak') : left.peakId;
  const defaults = [min, Math.min(max, min + 19), Math.min(max, min + 20), max];
  ['a_start','a_end','b_start','b_end'].forEach((key, index) => { const value = Number(params.get(key)); $('#period-' + key.replace('_', '-')).value = Number.isInteger(value) && value >= 1900 ? value : defaults[index]; });
  if (['members','hired','all'].includes(params.get('population'))) $('#period-population').value = params.get('population');
  ['left-peak','right-peak'].forEach(id => $('#' + id).addEventListener('change', render));
  ['period-peak','period-population','period-a-start','period-a-end','period-b-start','period-b-end'].forEach(id => $('#' + id).addEventListener(id.startsWith('period-a-') || id.startsWith('period-b-') ? 'input' : 'change', () => renderPeriods()));
  setSeasonMode(params.get('season_mode') === 'share' ? 'share' : 'count');
  setMode(params.get('mode') === 'periods' ? 'periods' : 'peaks', false);
}).catch(error => showError(error.message + '. Run the local data build first.'));
