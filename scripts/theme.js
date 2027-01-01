// Apply the saved palette before the stylesheets load, including on deep links.
(function () {
  const key = 'himalayas-explorer-classic-mode';
  const root = document.documentElement;
  try {
    root.classList.toggle('classic-mode', localStorage.getItem(key) === 'on');
  } catch { /* Storage is optional. */ }

  document.addEventListener('DOMContentLoaded', () => {
    const toggle = document.querySelector('.classic-toggle');
    toggle.hidden = false;
    toggle.addEventListener('click', () => {
      const classic = root.classList.toggle('classic-mode');
      try {
        localStorage.setItem(key, classic ? 'on' : 'off');
      } catch { /* The current page can still switch themes. */ }
    });
  });
}());
