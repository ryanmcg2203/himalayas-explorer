let expeditions = [];
let eightK = new Set();
const $ = selector => document.querySelector(selector);
const metrics = window.HimalayasMetrics;
const fmt = value => Number(value || 0).toLocaleString();
const memberSummits = row => metrics.modeMetrics(row, 'members').summits;
const memberAttempts = row => metrics.modeMetrics(row, 'members').attempts;
const memberDeaths = row => metrics.modeMetrics(row, 'members').deaths;
const hiredStaff = row => metrics.modeMetrics(row, 'hired').attempts;
const hiredSummits = row => metrics.modeMetrics(row, 'hired').summits;
const hiredDeaths = row => metrics.modeMetrics(row, 'hired').deaths;
const eraOrder = ['early', 'expeditionary', 'transitional', 'commercial'];
const eraLabel = { early: 'Early exploration', expeditionary: 'Expeditionary', transitional: 'Transitional', commercial: 'Commercial' };
const tableSortKeys = new Set(['period', 'attempts', 'summits', 'rate', 'deaths']);
const initialParams = new URLSearchParams(window.location.search);
const initialSort = tableSortKeys.has(initialParams.get('sort')) ? initialParams.get('sort') : 'period';
const tableSort = window.HimalayasExploreTableSort = {
  key: initialSort,
  direction: initialParams.get('direction') === 'desc' ? -1 : initialParams.get('direction') === 'asc' ? 1 : initialSort === 'period' ? 1 : -1
};

const is8000 = row => eightK.has(row.mountain);

function fillPeaks() {
  [...new Set(expeditions.map(row => row.mountain))].sort().forEach(name => {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    $('#peak').appendChild(option);
  });
}

function selected() {
  const peak = $('#peak').value;
  return expeditions.filter(row => peak === 'all' || (peak === '8000ers' ? is8000(row) : row.mountain === peak));
}

function groupData(data) {
  const split = $('#split').value;
  const groups = {};
  data.forEach(row => {
    let key = row.year;
    let label = String(row.year);
    if (split === 'decade') { key = Math.floor(row.year / 10) * 10; label = `${key}s`; }
    if (split === 'era') { key = row.era || 'unknown'; label = eraLabel[key] || 'Unknown era'; }
    if (split === 'season') { key = row.season || 0; label = HimalayasCommon.seasonLabel(key); }
    if (split === 'oxygen') { key = row.oxygen === true ? 'Yes' : row.oxygen === false ? 'No' : 'Unknown'; label = HimalayasCommon.oxygenLabel(row.oxygen); }
    if (split === 'staff') {
      const group = groups.members || (groups.members = { key: 'members', label: 'Members', attempts: 0, summits: 0, deaths: 0, memberAttempts: 0 });
      group.attempts += memberAttempts(row); group.summits += memberSummits(row); group.deaths += memberDeaths(row); group.memberAttempts += memberAttempts(row);
      return;
    }
    const group = groups[key] || (groups[key] = { key, label, attempts: 0, summits: 0, deaths: 0, memberAttempts: 0 });
    group.attempts++; group.summits += memberSummits(row); group.deaths += memberDeaths(row); group.memberAttempts += memberAttempts(row);
  });
  if (split === 'staff') groups.hired = { key: 'hired', label: 'Hired/support', attempts: data.reduce((sum, row) => sum + hiredStaff(row), 0), summits: data.reduce((sum, row) => sum + hiredSummits(row), 0), deaths: data.reduce((sum, row) => sum + hiredDeaths(row), 0), memberAttempts: data.reduce((sum, row) => sum + hiredStaff(row), 0) };
  if (split === 'year' && data.length) {
    const min = Math.min(...data.map(row => row.year));
    const max = Math.max(...data.map(row => row.year));
    for (let year = min; year <= max; year++) if (!groups[year]) groups[year] = { key: year, label: String(year), attempts: 0, summits: 0, deaths: 0, memberAttempts: 0 };
  }
  return Object.values(groups).sort((a, b) => split === 'era' ? eraOrder.indexOf(a.key) - eraOrder.indexOf(b.key) : typeof a.key === 'number' ? a.key - b.key : a.label.localeCompare(b.label));
}

function value(group) {
  const metric = $('#metric').value;
  return metric === 'attempts' ? group.attempts : metric === 'summits' ? group.summits : metric === 'deaths' ? group.deaths : group.memberAttempts ? group.summits / group.memberAttempts * 100 : null;
}

function metricName() {
  const split = $('#split').value;
  const metric = $('#metric').value;
  if (split === 'staff') return { attempts: 'Participants', summits: 'Summits', rate: 'Summit rate', deaths: 'Deaths' }[metric];
  return { attempts: 'Expeditions', summits: 'Member summits', rate: 'Member summit rate', deaths: 'Member deaths' }[metric];
}

function niceStep(target) {
  const exponent = Math.floor(Math.log10(Math.max(target, .0001)));
  const base = target / 10 ** exponent;
  return (base <= 1 ? 1 : base <= 2 ? 2 : base <= 5 ? 5 : 10) * 10 ** exponent;
}

function renderChart(groups) {
  const chart = $('#chart');
  const metric = $('#metric').value;
  const split = $('#split').value;
  const peak = $('#peak').value;
  const isRate = metric === 'rate';
  const numeric = split === 'year' || split === 'decade';
  chart.innerHTML = '';
  chart.setAttribute('aria-label', `${metricName()} by ${split} for ${peak === 'all' ? 'all peaks' : peak}`);
  const plotted = groups.filter(group => value(group) !== null);
  if (!plotted.length) { chart.innerHTML = '<div class="empty">No expeditions match this selection.</div>'; return; }
  const rawMax = Math.max(1, ...plotted.map(value));
  const step = isRate ? 25 : Math.max(1, niceStep(rawMax / 4));
  const max = isRate ? 100 : Math.ceil(rawMax / step) * step;
  const rows = plotted.map(group => ({ ...group, _value: value(group) }));
  const hrefFor = group => {
    const suffix = peak === '8000ers' ? '&peak_group=8000ers' : peak !== 'all' ? `&peak=${encodeURIComponent(peak)}` : '';
    return numeric ? `expeditions.html?${split === 'year' ? 'year=' : 'decade='}${encodeURIComponent(group.key)}${suffix}` : null;
  };
  const tooltipFor = group => {
    const detail = isRate ? `${fmt(group.summits)} summits / ${fmt(group.memberAttempts)} participants` : `${fmt(group.attempts)} ${split === 'staff' ? 'participants' : 'expeditions'}`;
    return `${group.label} · ${metricName()}: ${isRate ? group._value.toFixed(1) + '%' : fmt(group._value)} · ${detail}${hrefFor(group) ? ' · Click to explore →' : ''}`;
  };
  const mark = numeric ? Plot.rectY(rows, { x: 'key', y: '_value', interval: split === 'year' ? 1 : 10, fill: '#9de7e0', fillOpacity: group => isRate && group.memberAttempts < 5 ? .58 : 1, href: hrefFor, title: tooltipFor, ariaLabel: tooltipFor }) : Plot.barY(rows, { x: 'label', y: '_value', fill: '#9de7e0', fillOpacity: group => isRate && group.memberAttempts < 5 ? .58 : 1, href: hrefFor, title: tooltipFor, ariaLabel: tooltipFor });
  const plot = Plot.plot({ width: Math.max(chart.clientWidth, 680), height: 290, marginTop: 12, marginRight: 12, marginBottom: 34, marginLeft: 53, style: { background: 'transparent', color: '#91a7a6', fontSize: '10px' }, x: { label: null, tickFormat: numeric ? value => String(value) : undefined, ticks: numeric ? 7 : undefined }, y: { label: null, domain: [0, max], grid: true, tickFormat: isRate ? value => value + '%' : value => fmt(value) }, marks: [mark, Plot.ruleY([0], { stroke: '#263b40' })] });
  chart.appendChild(plot);
  const tip = document.createElement('div'); tip.className = 'plot-tip'; tip.hidden = true; chart.appendChild(tip);
  const showTip = (event, rect) => { const title = rect?.querySelector('title')?.textContent || rect?.getAttribute('aria-label'); if (!title) return; const parts = title.split(' · '); const detail = parts.slice(2).join(' · '); tip.innerHTML = `<strong>${HimalayasCommon.esc(parts[0])}</strong><b>${HimalayasCommon.esc(parts[1] || '')}</b>${detail ? `<span>${HimalayasCommon.esc(detail)}${parts[1]?.toLowerCase().includes('rate') ? ' Member summits ÷ member attempts.' : ''}</span>` : ''}`; tip.hidden = false; const box = chart.getBoundingClientRect(); const rectBox = rect.getBoundingClientRect(); tip.style.left = Math.max(8, Math.min(chart.clientWidth - 228, rectBox.left - box.left + rectBox.width / 2)) + 'px'; tip.style.top = Math.max(8, rectBox.top - box.top - tip.offsetHeight - 8) + 'px'; };
  plot.querySelectorAll('rect').forEach(rect => { rect.tabIndex = 0; rect.addEventListener('pointerenter', event => showTip(event, rect)); rect.addEventListener('focus', event => showTip(event, rect)); rect.addEventListener('pointerleave', () => { tip.hidden = true; }); rect.addEventListener('blur', () => { tip.hidden = true; }); });
}

function periodOrder(a, b) {
  if (typeof a.key === 'number' && typeof b.key === 'number') return a.key - b.key;
  return String(a.label).localeCompare(String(b.label), undefined, { numeric: true, sensitivity: 'base' });
}

function tableSortValue(group, key) {
  if (key === 'attempts') return group.attempts;
  if (key === 'summits') return group.summits;
  if (key === 'rate') return group.memberAttempts ? group.summits / group.memberAttempts * 100 : null;
  if (key === 'deaths') return group.deaths;
  return group.key;
}

function renderTable(groups) {
  const rows = [...groups].sort((a, b) => {
    if (tableSort.key === 'period') return periodOrder(a, b) * tableSort.direction;
    const av = tableSortValue(a, tableSort.key);
    const bv = tableSortValue(b, tableSort.key);
    if (av == null && bv != null) return 1;
    if (bv == null && av != null) return -1;
    return (av == null ? 0 : (av - bv) * tableSort.direction) || periodOrder(a, b);
  });
  $('#table-body').innerHTML = rows.map(group => `<tr><td>${group.label}</td><td>${fmt(group.attempts)}</td><td>${fmt(group.summits)}</td><td>${group.memberAttempts ? (group.summits / group.memberAttempts * 100).toFixed(1) + '% (n=' + fmt(group.memberAttempts) + ')' : '-'}</td><td>${fmt(group.deaths)}</td></tr>`).join('');
  document.querySelectorAll('#table-panel [data-sort]').forEach(button => button.setAttribute('aria-sort', button.dataset.sort === tableSort.key ? tableSort.direction > 0 ? 'ascending' : 'descending' : 'none'));
}

function render() {
  const data = selected();
  const groups = groupData(data);
  const peak = $('#peak').value;
  const metric = $('#metric').value;
  const split = $('#split').value;
  const splitLabel = { year: 'year', decade: 'decade', era: 'era', season: 'season', oxygen: 'oxygen use', staff: 'staff category' }[split];
  $('#chart-title').textContent = `${metricName()} by ${splitLabel}`;
  $('#chart-subtitle').textContent = `${peak === 'all' ? 'All peaks' : peak === '8000ers' ? 'All 8000ers in database' : peak} · ${data.length ? Math.min(...data.map(row => row.year)) + '–' + Math.max(...data.map(row => row.year)) : 'no records'}`;
  $('#caption').innerHTML = split === 'staff'
    ? `<strong>${metricName()} by staff category.</strong> Members and hired/support staff are shown separately.`
    : metric === 'rate'
      ? '<strong>Member summit rate = member summits / member attempts.</strong> Faded bars have fewer than 5 attempts.'
      : metric === 'summits'
        ? '<strong>Member summits.</strong> One expedition can contribute multiple summits.'
        : metric === 'deaths' ? '<strong>Member deaths.</strong> Hired staff are excluded.' : '';
  renderChart(groups); renderTable(groups);
  $('#sum-attempts').textContent = fmt(data.length);
  $('#sum-summits').textContent = fmt(data.reduce((sum, row) => sum + memberSummits(row), 0));
  $('#sum-deaths').textContent = fmt(data.reduce((sum, row) => sum + memberDeaths(row), 0));
  const attempts = data.reduce((sum, row) => sum + memberAttempts(row), 0);
  const summits = data.reduce((sum, row) => sum + memberSummits(row), 0);
  $('#sum-rate').textContent = attempts ? (summits / attempts * 100).toFixed(1) + '%' : '-';
}

['peak', 'metric', 'split'].forEach(id => $('#' + id).addEventListener('change', render));
document.querySelectorAll('#table-panel [data-sort]').forEach(button => button.addEventListener('click', () => {
  const key = button.dataset.sort;
  if (tableSort.key === key) tableSort.direction *= -1;
  else { tableSort.key = key; tableSort.direction = key === 'period' ? 1 : -1; }
  renderTable(groupData(selected()));
  window.HimalayasExploreState?.updateUrl();
}));
$('#chart-view').onclick = () => { $('#chart-view').classList.add('active'); $('#table-view').classList.remove('active'); $('#chart-view').setAttribute('aria-pressed', 'true'); $('#table-view').setAttribute('aria-pressed', 'false'); $('#chart-panel').style.display = 'block'; $('#table-panel').style.display = 'none'; };
$('#table-view').onclick = () => { $('#table-view').classList.add('active'); $('#chart-view').classList.remove('active'); $('#table-view').setAttribute('aria-pressed', 'true'); $('#chart-view').setAttribute('aria-pressed', 'false'); $('#chart-panel').style.display = 'none'; $('#table-panel').style.display = 'block'; };

Promise.all([fetch('expeditions.json'), fetch('peaks.json'), fetch('site_meta.json')]).then(async responses => { if (responses.some(response => !response.ok)) throw Error(); return Promise.all(responses.map(response => response.json())); }).then(([data, peaks, meta]) => { metrics.assertExpeditions(data); expeditions = data; eightK = new Set(peaks.filter(peak => Number(peak.heightM) >= 8000).map(peak => peak.name)); $('#peak-count').textContent = fmt(meta.peakCount); $('#expedition-count').textContent = fmt(meta.expeditionCount); $('#coverage').textContent = meta.coverageStart + '–' + meta.coverageEnd; $('#member-row-count').textContent = fmt(meta.memberRowCount); fillPeaks(); try { render(); } catch (error) { console.error(error); $('#chart').innerHTML = '<div class="empty">The chart could not render. Check the browser console.</div>'; } }).catch(error => { console.error(error); $('#chart').innerHTML = '<div class="empty">Could not load or validate the built site data.</div>'; });
