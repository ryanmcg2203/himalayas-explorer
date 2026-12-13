(function () {
  const chartPanel = document.querySelector('#chart-panel');
  const chartView = document.querySelector('#chart-view');
  if (!chartPanel || !chartView) return;

  function rerenderVisibleChart() {
    if (chartPanel.style.display !== 'none' && typeof window.render === 'function') window.render();
  }

  chartView.addEventListener('click', () => requestAnimationFrame(rerenderVisibleChart));

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(rerenderVisibleChart, 120);
  });
}());
