(function () {
  const button = document.querySelector('#copy-link');
  const status = document.querySelector('#copy-status');
  const esc = window.HimalayasCommon?.esc || (value => String(value ?? '').replace(/[&<>"']/g, char => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char])));
  if (!button || !status) return;

  function showFallback(url) {
    status.innerHTML = '<label class="share-fallback"><span>Copy this URL</span><input type="text" readonly value="' + esc(url) + '"></label>';
    const input = status.querySelector('input');
    input.focus();
    input.select();
  }

  button.addEventListener('click', async () => {
    const url = window.location.href;
    try {
      if (!navigator.clipboard || !navigator.clipboard.writeText) throw Error('Clipboard unavailable');
      await navigator.clipboard.writeText(url);
      status.textContent = 'Link copied';
    } catch (error) {
      showFallback(url);
    }
  });
}());
