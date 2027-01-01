(function () {
  const params = new URLSearchParams(window.location.search);
  const defaults = { peak: 'all', metric: 'attempts', split: 'year', view: 'chart', sort: 'period' };
  const valid = {
    metric: new Set(['attempts', 'summits', 'rate', 'deaths']),
    split: new Set(['year', 'decade', 'era', 'season', 'oxygen', 'staff']),
    view: new Set(['chart', 'table']),
    sort: new Set(['period', 'attempts', 'summits', 'rate', 'deaths'])
  };

  const sort = valid.sort.has(params.get('sort')) ? params.get('sort') : defaults.sort;
  const tableSort = {
    key: sort,
    direction: params.get('direction') === 'asc' ? 1 : params.get('direction') === 'desc' ? -1 : sort === 'period' ? 1 : -1
  };

  function applyPeak() {
    const peak = params.get('peak');
    const select = document.querySelector('#peak');
    if (peak && [...select.options].some(option => option.value === peak)) select.value = peak;
  }

  function applyView(view) {
    const selected = valid.view.has(view) ? view : defaults.view;
    for (const name of valid.view) {
      const active = name === selected;
      document.querySelector('#' + name + '-view').setAttribute('aria-pressed', String(active));
      document.querySelector('#' + name + '-panel').hidden = !active;
    }
  }

  function updateUrl() {
    const next = new URLSearchParams();
    ['peak', 'metric', 'split'].forEach(name => {
      const value = document.querySelector('#' + name).value;
      if (value !== defaults[name]) next.set(name, value);
    });
    const view = document.querySelector('#table-panel').hidden ? 'chart' : 'table';
    if (view !== defaults.view) next.set('view', view);
    if (tableSort.key !== defaults.sort || tableSort.direction !== 1) {
      next.set('sort', tableSort.key);
      next.set('direction', tableSort.direction > 0 ? 'asc' : 'desc');
    }
    const query = next.toString();
    history.replaceState(null, '', query ? 'index.html?' + query : 'index.html');
  }

  window.HimalayasExploreState = { applyPeak, tableSort, updateUrl };

  for (const name of ['metric', 'split']) {
    const value = params.get(name);
    if (valid[name].has(value)) document.querySelector('#' + name).value = value;
  }

  ['metric', 'split', 'peak'].forEach(name => document.querySelector('#' + name).addEventListener('change', updateUrl));
  for (const view of valid.view) {
    document.querySelector('#' + view + '-view').addEventListener('click', () => {
      applyView(view);
      updateUrl();
    });
  }
  applyView(params.get('view'));
}());
