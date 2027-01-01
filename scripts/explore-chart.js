// Reuse the current groups when a theme switch, resize or view change
// alters the available space. A hidden chart has no measurable dimensions.
function responsiveChart(chart, draw) {
  let groups;
  let width;
  let height;
  let frame;

  function redraw() {
    if (!groups || !chart.clientWidth) return;
    width = chart.clientWidth;
    height = chart.clientHeight;
    draw(chart, groups);
  }

  const observer = new ResizeObserver(() => {
    if (!chart.clientWidth || (width === chart.clientWidth && height === chart.clientHeight)) return;
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(redraw);
  });
  observer.observe(chart);

  return nextGroups => {
    cancelAnimationFrame(frame);
    groups = nextGroups;
    width = undefined;
    redraw();
  };
}
