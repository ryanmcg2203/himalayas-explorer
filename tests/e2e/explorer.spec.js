const { test, expect } = require('@playwright/test');
const fixtures = require('./fixtures');

async function installFixtures(page, overrides = {}) {
  const data = {
    'expeditions.json': fixtures.expeditions,
    'peaks.json': fixtures.peaks,
    'people.json': fixtures.people,
    'expedition_members.json': fixtures.members,
    'person_activity.json': fixtures.members,
    'site_meta.json': fixtures.siteMeta,
    ...overrides,
  };
  await page.route('**/*.json', route => {
    const name = new URL(route.request().url()).pathname.split('/').pop();
    if (!(name in data)) return route.continue();
    const value = data[name];
    if (value === null) return route.fulfill({ status: 404, body: 'missing' });
    return route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(value) });
  });
}

test.describe('Explore archive', () => {
  test('selects Everest and preserves it after refresh', async ({ page }) => {
    await installFixtures(page);
    await page.goto('/index.html');
    await expect(page.locator('#chart svg')).toBeVisible();
    await page.selectOption('#peak', 'Everest');
    await expect(page.locator('#chart-subtitle')).toContainText('Everest');
    await expect(page.locator('#sum-attempts')).toHaveText('2');
    await page.reload();
    await expect(page.locator('#peak')).toHaveValue('Everest');
    await expect(page.locator('#sum-attempts')).toHaveText('2');
  });

  test('switches chart and table, and changes grouping', async ({ page }) => {
    await installFixtures(page);
    await page.goto('/index.html');
    await page.selectOption('#split', 'era');
    await expect(page.locator('#chart-title')).toHaveText('Expeditions by era');
    await page.selectOption('#metric', 'summits');
    await expect(page.locator('#chart-title')).toHaveText('Member summits by era');
    await page.click('#table-view');
    await expect(page.locator('#table-panel')).toBeVisible();
    await expect(page.locator('#chart-panel')).toBeHidden();
    await expect(page.locator('#table-body')).toContainText('Commercial');
    await expect(page.locator('#table-body')).toContainText('1950–1969 · Expeditionary');
    await page.selectOption('#split', 'season');
    await expect(page.locator('#table-body')).toContainText('Not recorded');
  });

  test('preserves the 8,000 m group when opening a chart period', async ({ page }) => {
    await installFixtures(page);
    await page.goto('/index.html');
    await page.selectOption('#peak', '8000ers');
    await expect(page.locator('#chart-subtitle')).toContainText('All 8000ers');
    await page.locator('#chart svg rect').first().click();
    await expect(page).toHaveURL(/year=1980.*peak_group=8000ers/);
    await expect(page.locator('#chips')).toContainText('Peak group: 8,000 m+');
    await expect(page.locator('#result-note')).toContainText('2 expeditions');
    await page.reload();
    await expect(page.locator('#chips')).toContainText('Peak group: 8,000 m+');
    await page.click('[data-sort="id"]');
    await page.reload();
    await expect(page.locator('#result-note')).toContainText('2 expeditions');
  });
});

test('copies the current Explore view link', async ({ page }) => {
  await installFixtures(page);
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('/index.html');
  await page.selectOption('#peak', 'Everest');
  await page.selectOption('#split', 'era');
  await page.click('#copy-link');
  await expect(page.locator('#copy-status input')).toHaveValue(/peak=Everest/);
  await expect(page.locator('#copy-status input')).toHaveValue(/split=era/);
  const desktopFallback = await page.locator('#copy-status input').evaluate(input => ({
    width: input.getBoundingClientRect().width,
    background: getComputedStyle(input).backgroundColor,
    color: getComputedStyle(input).color,
  }));
  expect(desktopFallback.width).toBeGreaterThan(180);
  expect(desktopFallback.background).toBe('rgb(255, 255, 255)');
  expect(desktopFallback.color).toBe('rgb(17, 17, 17)');

  await page.setViewportSize({ width: 390, height: 844 });
  await page.reload();
  await page.click('#copy-link');
  const mobileFallback = await page.locator('#copy-status input').evaluate(input => ({
    width: input.getBoundingClientRect().width,
    right: input.getBoundingClientRect().right,
    background: getComputedStyle(input).backgroundColor,
  }));
  expect(mobileFallback.width).toBeGreaterThan(260);
  expect(mobileFallback.right).toBeLessThanOrEqual(390);
  expect(mobileFallback.background).toBe('rgb(255, 255, 255)');
});

test('renders expedition year and outcome from legacy export fields', async ({ page }) => {
  const legacyExpeditions = fixtures.expeditions.map(({ sourceLabel, sourceResult, ...row }) => ({
    ...row,
    label: sourceLabel,
    result: sourceResult,
  }));
  await installFixtures(page, { 'expeditions.json': legacyExpeditions });
  await page.goto('/expeditions.html');
  const row = page.locator('#rows tr').filter({ hasText: 'EVR-1990' });
  await expect(row).toContainText('1990');
  await expect(row).toContainText('Summit');
});

test('keeps expedition peak, year, and outcome as separate visible columns', async ({ page }) => {
  await installFixtures(page);
  await page.goto('/expeditions.html');
  await expect(page.locator('thead th').nth(1)).toContainText('Peak');
  await expect(page.locator('thead th').nth(2)).toContainText('Year');
  await expect(page.locator('thead th').nth(6)).toContainText('Outcome');
  await expect(page.locator('.legend')).toHaveCount(0);
  await expect(page.locator('#rows tr').first().locator('td')).toHaveCount(7);
});

test('Explore uses the same table class and core styling as Compare', async ({ page }) => {
  await installFixtures(page);
  await page.goto('/index.html');
  await page.click('#table-view');
  await expect(page.locator('#table-panel')).toBeVisible();
  await expect(page.locator('#table-panel table')).toHaveClass('table');
  const exploreStyle = await page.locator('#table-panel table').evaluate(table => {
    const header = table.querySelector('th');
    const cell = table.querySelector('td');
    return {
      borderCollapse: getComputedStyle(table).borderCollapse,
      fontSize: getComputedStyle(table).fontSize,
      headerPadding: getComputedStyle(header).padding,
      cellPadding: getComputedStyle(cell).padding,
      headerColor: getComputedStyle(header).color,
    };
  });

  await page.goto('/compare.html?left=EVEREST&right=K2');
  const compareStyle = await page.locator('.detail .table').evaluate(table => {
    const header = table.querySelector('th');
    const cell = table.querySelector('td');
    return {
      borderCollapse: getComputedStyle(table).borderCollapse,
      fontSize: getComputedStyle(table).fontSize,
      headerPadding: getComputedStyle(header).padding,
      cellPadding: getComputedStyle(cell).padding,
      headerColor: getComputedStyle(header).color,
    };
  });
  expect(exploreStyle).toEqual(compareStyle);

  await page.goto('/index.html');
  await page.click('#table-view');
  await page.setViewportSize({ width: 390, height: 844 });
  const tableRegion = page.locator('#table-panel .explore-table-wrap');
  await expect(tableRegion).toBeVisible();
  await expect(page.locator('.table-scroll-note')).toBeVisible();
  const overflow = await tableRegion.evaluate(region => ({
    clientWidth: region.clientWidth,
    scrollWidth: region.scrollWidth,
    tableMinWidth: getComputedStyle(region.querySelector('table')).minWidth,
  }));
  expect(overflow.scrollWidth).toBeGreaterThan(overflow.clientWidth + 100);
  expect(overflow.tableMinWidth).toBe('760px');
  await tableRegion.focus();
  await tableRegion.evaluate(region => { region.scrollLeft = region.scrollWidth; });
  expect(await tableRegion.evaluate(region => region.scrollLeft)).toBeGreaterThan(0);
  const finalColumn = await page.locator('#table-panel th:last-child').evaluate(header => header.getBoundingClientRect().right);
  const regionBounds = await tableRegion.boundingBox();
  expect(finalColumn).toBeLessThanOrEqual(regionBounds.x + regionBounds.width);
});

test('Explore table sorts every measure, styles the active header, and restores sort state from the URL', async ({ page }) => {
  await installFixtures(page);
  await page.goto('/index.html?view=table');
  const firstPeriod = page.locator('#table-body tr:first-child td:first-child');
  await expect(firstPeriod).toHaveText('1980');
  await expect(page.locator('[data-sort="period"]')).toHaveAttribute('aria-sort', 'ascending');

  const attempts = page.locator('[data-sort="attempts"]');
  await attempts.click();
  await expect(attempts).toHaveAttribute('aria-sort', 'descending');
  await expect(firstPeriod).toHaveText('1980');
  await expect(page).toHaveURL(/sort=attempts&direction=desc/);
  expect(await attempts.evaluate(button => getComputedStyle(button, '::after').content)).toBe('" ↓"');
  expect(await attempts.evaluate(button => getComputedStyle(button).textShadow)).toBe('none');

  await page.reload();
  await expect(page.locator('[data-sort="attempts"]')).toHaveAttribute('aria-sort', 'descending');
  await expect(page.locator('#table-body tr:first-child td:first-child')).toHaveText('1980');

  await page.locator('[data-sort="attempts"]').click();
  await expect(page.locator('[data-sort="attempts"]')).toHaveAttribute('aria-sort', 'ascending');
  await expect(page.locator('#table-body tr:first-child td:first-child')).toHaveText('1981');
  await page.locator('[data-sort="summits"]').click();
  await expect(page.locator('[data-sort="summits"]')).toHaveAttribute('aria-sort', 'descending');
  await expect(page.locator('#table-body tr:first-child td:first-child')).toHaveText('1990');
  await page.locator('[data-sort="rate"]').click();
  await expect(page.locator('[data-sort="rate"]')).toHaveAttribute('aria-sort', 'descending');
  await expect(page.locator('#table-body tr:first-child td:first-child')).toHaveText('1990');
  await page.locator('[data-sort="deaths"]').click();
  await expect(page.locator('[data-sort="deaths"]')).toHaveAttribute('aria-sort', 'descending');
  await expect(page.locator('#table-body tr:first-child td:first-child')).toHaveText('2020');
  await page.selectOption('#split', 'staff');
  await expect(page.locator('[data-sort="period"]')).toHaveText('Group');
  await expect(page.locator('[data-sort="attempts"]')).toHaveText('Participants');
  await expect(page.locator('[data-sort="deaths"]')).toHaveAttribute('aria-sort', 'descending');
});

test('copies the current Compare view link', async ({ page }) => {
  await installFixtures(page);
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.goto('/compare.html?left=EVEREST&right=K2');
  await page.click('#copy-link');
  await expect(page.locator('#copy-status input')).toHaveValue(/left=EVEREST/);
  await expect(page.locator('#copy-status input')).toHaveValue(/right=K2/);
});

test('compares inclusive periods with weighted rates and restored URL state', async ({ page }) => {
  await installFixtures(page);
  await page.goto('/compare.html');
  await page.click('#periods-mode');
  await page.selectOption('#period-peak', 'EVEREST');
  await page.selectOption('#period-population', 'members');
  await page.fill('#period-a-start', '1990');
  await page.fill('#period-a-end', '1999');
  await page.fill('#period-b-start', '2000');
  await page.fill('#period-b-end', '2020');
  await page.locator('#period-b-end').press('Tab');
  await expect(page.locator('#period-comparison')).toContainText('1990–1999');
  await expect(page.locator('#period-comparison')).toContainText('2000–2020');
  await expect(page.locator('#period-comparison')).toContainText('20.0%');
  await expect(page.locator('#period-comparison a[href*="year_from=1990"]')).toBeVisible();
  await page.reload();
  await expect(page.locator('#periods-mode')).toHaveClass(/active/);
  await expect(page.locator('#period-peak')).toHaveValue('EVEREST');
});

test('period mode keeps URL state in sync, validates ranges, and hides inactive controls', async ({ page }) => {
  await installFixtures(page);
  await page.goto('/compare.html?left=EVEREST&right=K2');
  await page.click('#periods-mode');
  await page.selectOption('#period-peak', 'EVEREST');
  await page.selectOption('#period-population', 'hired');
  await page.fill('#period-a-start', '1990');
  await page.fill('#period-a-end', '1989');
  await expect(page.locator('#period-comparison')).toContainText('must start on or before');
  await expect(page.locator('#left-peak')).toBeHidden();
  await expect(page.locator('#period-peak')).toBeVisible();
  await page.fill('#period-a-end', '1999');
  await expect(page).toHaveURL(/mode=periods.*population=hired.*a_start=1990.*a_end=1999/);
  await page.reload();
  await expect(page.locator('#period-population')).toHaveValue('hired');
  await expect(page.locator('#period-a-start')).toHaveValue('1990');
  await page.click('#peaks-mode');
  await expect(page.locator('#period-peak')).toBeHidden();
  await expect(page.locator('#left-peak')).toBeVisible();
  await page.goBack();
  await expect(page.locator('#periods-mode')).toHaveClass(/active/);
  await expect(page.locator('#period-peak')).toBeVisible();
});

test('Compare selectors stay usable and copied period links retain every selection', async ({ page }) => {
  await installFixtures(page);
  await page.addInitScript(() => Object.defineProperty(navigator, 'clipboard', { value: undefined }));
  await page.setViewportSize({ width: 1348, height: 900 });
  await page.goto('/compare.html?left=EVEREST&right=K2');
  for (const selector of ['#left-peak', '#right-peak']) {
    const dimensions = await page.locator(selector).evaluate(element => ({ width: element.getBoundingClientRect().width, scrollWidth: element.scrollWidth }));
    expect(dimensions.width).toBeGreaterThan(180);
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width + 2);
  }
  await page.setViewportSize({ width: 390, height: 844 });
  for (const selector of ['#left-peak', '#right-peak']) {
    const dimensions = await page.locator(selector).evaluate(element => ({ width: element.getBoundingClientRect().width, scrollWidth: element.scrollWidth }));
    expect(dimensions.width).toBeGreaterThan(260);
    expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.width + 2);
  }
  await page.click('#periods-mode');
  await page.selectOption('#period-peak', 'EVEREST');
  await page.selectOption('#period-population', 'hired');
  await page.fill('#period-a-start', '1990');
  await page.fill('#period-a-end', '1999');
  await page.fill('#period-b-start', '2000');
  await page.fill('#period-b-end', '2020');
  await page.click('#copy-link');
  const copied = new URL(await page.locator('#copy-status input').inputValue());
  expect(copied.searchParams.get('mode')).toBe('periods');
  expect(copied.searchParams.get('peak')).toBe('EVEREST');
  expect(copied.searchParams.get('population')).toBe('hired');
  expect(copied.searchParams.get('a_start')).toBe('1990');
  expect(copied.searchParams.get('a_end')).toBe('1999');
  expect(copied.searchParams.get('b_start')).toBe('2000');
  expect(copied.searchParams.get('b_end')).toBe('2020');
});

test('changes population on a peak record', async ({ page }) => {
  await installFixtures(page);
  await page.goto('/peak.html?peak=EVEREST');
  await expect(page.locator('#name')).toHaveText('Everest');
  await page.selectOption('#population', 'hired');
  await expect(page.locator('#attempt-label')).toHaveText('Hired-staff attempts');
  await expect(page.locator('#stat-attempts')).toHaveText('35');
});

test('navigates from a chart mark to filtered expeditions', async ({ page }) => {
  await installFixtures(page);
  await page.goto('/index.html');
  await expect(page.locator('#chart svg')).toBeVisible();
  await page.locator('#chart svg rect').first().click();
  await expect(page).toHaveURL(/expeditions\.html\?year=/);
  await expect(page.locator('#result-note')).toContainText('expedition');
});

test('filters and sorts peaks', async ({ page }) => {
  await installFixtures(page);
  await page.goto('/peaks.html');
  await page.selectOption('#minimum', '50');
  await expect(page.locator('#rows')).toContainText('Everest');
  await expect(page.locator('#rows')).not.toContainText('K2');
  await page.click('[data-sort="name"]');
  await expect(page.locator('[data-sort="name"]')).toHaveAttribute('aria-sort', 'ascending');
});

test('opens a climber profile', async ({ page }) => {
  await installFixtures(page);
  await page.goto('/people.html');
  await page.click('a.result', { trial: false });
  await expect(page.locator('#profile')).toBeVisible();
  await expect(page.locator('#profile-name')).toHaveText('Alice Sherpa');
  await expect(page.locator('#timeline')).toBeVisible();
  await expect(page.locator('#timeline-rows')).toContainText('1990');
  await page.click('#timeline-rows .timeline-year');
  await expect(page).toHaveURL(/person=alice-test&year=2020/);
  await expect(page.locator('#timeline-rows .selected')).toContainText('2020');
});

test('filters people by citizenship and era with shareable URL state', async ({ page }) => {
  await installFixtures(page);
  await page.goto('/people.html');
  await page.selectOption('#citizenship', 'Nepal');
  await page.selectOption('#era', 'commercial');
  await expect(page).toHaveURL(/citizenship=Nepal&era=commercial/);
  await expect(page.locator('#result-count')).toContainText('1 profile matching');
  await expect(page.locator('a.result')).toHaveCount(1);
  await page.reload();
  await expect(page.locator('#citizenship')).toHaveValue('Nepal');
  await expect(page.locator('#era')).toHaveValue('commercial');
  await expect(page.locator('a.result')).toHaveCount(1);
});

test('compares seasons with counts, shares, unknowns, and exact record links', async ({ page }) => {
  await installFixtures(page);
  await page.goto('/compare.html?left=EVEREST&right=K2');
  await expect(page.locator('#season-rows')).toContainText('Spring');
  await expect(page.locator('#season-rows .season').nth(0).locator('a').first()).toHaveText('1');
  await expect(page.locator('#season-rows .season').nth(0).locator('a').first()).toHaveAttribute('href', /peak=EVEREST.*season=1/);
  await page.click('[data-season-mode="share"]');
  await expect(page.locator('#season-scale')).toContainText('Share of recorded seasons');
  await expect(page.locator('#season-rows .season').nth(0).locator('a').first()).toHaveText('50.0%');
  await page.goto('/compare.html?left=EVEREST&right=LOHTSE');
  await expect(page.locator('#season-rows')).toContainText('Unknown / not recorded');
  await expect(page.locator('#season-rows .season').nth(4).locator('a').first()).toHaveText('0');
  await expect(page.locator('#season-rows .season').nth(4).locator('a').last()).toHaveText('1');
  await page.click('#season-rows .season:nth-child(5) a[href*="peak=LOHTSE"]');
  await expect(page).toHaveURL(/expeditions\.html\?peak=LOHTSE&season=unknown/);
  await expect(page.locator('#result-note')).toContainText('1 expeditions');
});

test('shows a useful missing-data state', async ({ page }) => {
  await installFixtures(page, { 'expeditions.json': null });
  await page.goto('/index.html');
  await expect(page.locator('#chart')).toContainText('Could not load or validate');
});

test('shows methodology from the current snapshot and hides unknown release metadata', async ({ page }) => {
  await installFixtures(page);
  await page.goto('/methodology.html');
  await expect(page.locator('#coverage-years')).toHaveText('1990–2021');
  await expect(page.locator('#archive-release-fact')).toBeHidden();
  await expect(page.locator('.worked-example')).toContainText('3 member summits ÷ 10 member attempts = 30.0%');
  await expect(page.locator('a[href="https://www.himalayandatabase.com/online.html"]')).toBeVisible();
});

test.describe('Mobile navigation', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('opens the navigation menu', async ({ page }) => {
    await installFixtures(page);
    await page.goto('/index.html');
    await page.click('.nav-toggle');
    await expect(page.locator('.topbar')).toHaveClass(/nav-open/);
    await expect(page.locator('.site-nav')).toBeVisible();
  });
});

test.describe('Classic interface', () => {
  const navy = 'rgb(0, 0, 128)';
  const maroon = 'rgb(128, 0, 0)';
  const white = 'rgb(255, 255, 255)';

  test.beforeEach(async ({ page }) => {
    await installFixtures(page);
  });

  test('shows the two-peak brand mark in Classic mode', async ({ page }) => {
    await page.goto('/index.html');
    const mark = page.locator('.mark');
    await expect(mark).toBeVisible();
    const peaks = await mark.evaluate(element => ({
      before: getComputedStyle(element, '::before').backgroundColor,
      after: getComputedStyle(element, '::after').backgroundColor,
      width: getComputedStyle(element, '::before').width,
      height: getComputedStyle(element, '::before').height,
    }));
    expect(peaks.before).toBe('rgb(255, 255, 255)');
    expect(peaks.after).toBe('rgb(255, 255, 255)');
    expect(peaks.width).not.toBe('0px');
    expect(peaks.height).not.toBe('0px');
  });

  test('recolours linked and categorical marks and preserves the current view', async ({ page }) => {
    await page.goto('/index.html?split=decade');
    const bar = page.locator('#chart svg rect').first();
    await expect(bar).toHaveCSS('fill', navy);
    await expect(page.locator('#chart svg text').first()).toHaveCSS('fill', 'rgb(0, 0, 0)');
    await expect(page.locator('.chart-wrap')).toHaveCSS('background-color', white);
    await expect(page.locator('#split')).toHaveValue('decade');
    await expect(page).toHaveURL(/split=decade/);
    await page.reload();
    await expect(bar).toHaveCSS('fill', navy);
    await page.locator('#chart svg a').first().focus();
    await expect(page.locator('.plot-tip')).toContainText('1980s');
    await expect(page.locator('.plot-tip b')).toHaveCSS('color', navy);
    await page.selectOption('#split', 'season');
    await expect(bar).toHaveCSS('fill', navy);
    await expect(page.locator('#chart svg a')).toHaveCount(0);
  });

  test('keeps series colours stable and highlights actions only', async ({ page }) => {
    await page.goto('/compare.html?left=EVEREST&right=K2');
    for (const selector of ['#detail-rows', '#decade-rows']) {
      const row = page.locator(selector + ' tr').first();
      const background = await row.evaluate(element => getComputedStyle(element).backgroundColor);
      await row.hover();
      await expect(row).toHaveCSS('background-color', background);
    }
    const rows = page.locator('#season-rows .season');
    await expect(rows).toHaveCount(5); // Four seasons plus unknown / not recorded.
    for (const row of await rows.all()) {
      await expect(row.locator('.track i').first()).toHaveCSS('background-color', navy);
      await expect(row.locator('.track i').last()).toHaveCSS('background-color', maroon);
    }
    await page.click('[data-season-mode="share"]');
    await expect(page.locator('[data-season-mode="share"]')).toHaveAttribute('aria-pressed', 'true');
    await page.click('#periods-mode');
    await expect(page.locator('#periods-mode')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('.period-table-wrap td').first()).toHaveCSS('position', 'sticky');
    await expect(page.locator('.period-table-wrap td').first()).toHaveCSS('background-color', 'rgb(192, 192, 192)');
  });

  test('draws the latest selection after changing views in table view', async ({ page }) => {
    await page.goto('/index.html?split=staff&view=table&peak=Everest');
    await expect(page.locator('[data-sort="period"]')).toHaveText('Group');
    await expect(page.locator('#peak')).toHaveValue('Everest');
    await page.selectOption('#split', 'decade');
    await page.click('#chart-view');
    await expect(page.locator('#chart svg rect').first()).toHaveCSS('fill', navy);
    await expect(page.locator('#chart')).toHaveAccessibleName('Expeditions by decade for Everest');
    await page.click('#table-view');
    await page.selectOption('#split', 'season');
    await page.click('#chart-view');
    await expect(page.locator('#chart')).toHaveAccessibleName('Expeditions by season for Everest');
    await expect(page.locator('#chart svg a')).toHaveCount(0);
  });

  test('keeps nested labels readable and sparklines independent of link focus', async ({ page }) => {
    await page.goto('/peaks.html');
    const peak = page.locator('.peak-name').first();
    await peak.hover();
    await expect(peak).toHaveCSS('background-color', navy);
    await expect(peak.locator('strong')).toHaveCSS('color', white);
    await expect(peak.locator('small')).toHaveCSS('color', white);
    await expect(page.locator('.spark polyline').first()).toHaveCSS('stroke', navy);
    await expect(page.locator('.spark circle').first()).toHaveCSS('fill', maroon);
    await page.goto('/people.html');
    const person = page.locator('a.result').first();
    await person.focus();
    await expect(person).toBeFocused();
    await expect(person).toHaveCSS('background-color', navy);
    await expect(person.locator('small b').first()).toHaveCSS('color', white);
    await expect(person.locator('.confidence')).toHaveCSS('color', white);
  });

  test('keeps navigation and data available when storage is blocked', async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(() => Object.defineProperty(window, 'localStorage', {
      get() { throw new DOMException('Storage blocked', 'SecurityError'); }
    }));
    await page.setViewportSize({ width: 360, height: 800 });
    await page.goto('/index.html');
    await expect(page.locator('#chart svg')).toBeVisible();
    await page.click('.nav-toggle');
    await expect(page.locator('.site-nav')).toHaveCSS('background-color', navy);
    await expect(page.locator('.site-nav a[href="peaks.html"]')).toHaveCSS('color', white);
    await page.click('.site-nav a[href="peaks.html"]');
    await expect(page.locator('.peak-name').first()).toBeVisible();
    expect(errors).toEqual([]);
  });

  test('keeps overflow inside the data panels in Classic mode', async ({ page }) => {
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
    page.on('response', response => { if (response.status() >= 400) errors.push(response.url()); });
    const views = [
      ['/index.html', '#chart svg'],
      ['/peaks.html', '.peak-name'],
      ['/peak.html?peak=EVEREST', '#year-table td'],
      ['/compare.html?left=EVEREST&right=K2', '.season-cell'],
      ['/people.html', '.result'],
      ['/expeditions.html', '#rows td'],
      ['/expedition.html?id=EVR-1990', '#member-roster td'],
      ['/methodology.html', '#coverage-years'],
    ];
    for (const [url, ready] of views) {
      await page.goto(url);
      await expect(page.locator(ready).first()).toBeVisible();
      const layout = await page.evaluate(() => ({
        overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
        classic: document.documentElement.classList.contains('classic-mode')
      }));
      expect(layout.overflow, url + ' in classic mode').toBeLessThanOrEqual(1);
      expect(layout.classic).toBe(true);
    }
    expect(errors).toEqual([]);
  });
});
