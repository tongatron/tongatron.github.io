(() => {
  const popup = document.getElementById('xmas-pop');
  if (!popup) return;

  // Ask each visitor only once: remembered as soon as the popup is shown.
  const KEY = 'xmas-pop-seen';
  try {
    if (localStorage.getItem(KEY)) return;
  } catch { /* storage blocked: just show the popup */ }

  const close = () => { popup.hidden = true; };

  popup.querySelector('.xmas-pop__close').addEventListener('click', close);
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !popup.hidden) close();
  });

  setTimeout(() => {
    popup.hidden = false;
    try { localStorage.setItem(KEY, '1'); } catch { /* ignore */ }
  }, 1500);
})();
