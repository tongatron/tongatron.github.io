// Christmas "Buy me a coffee" popup, shared by tongatron.org and its subdomains
// (ZOOM MultiStomp Studio and PatternMachine load this same file):
//   <script src="https://tongatron.org/xmas-popup.js?v=2" defer></script>
// A site can use its own text with data-message="..." on the script tag.
// Shown until 25 December 2026 23:00, at most once a day per visitor across all the sites.
// To try it on localhost: localStorage.setItem('xmas-preview', '1')
(() => {
  const ENDS = Date.parse('2026-12-25T23:00:00+01:00'); // Italian time
  const COOKIE = 'xmas_pop';
  const message = document.currentScript?.dataset.message; // only readable while the script runs

  const host = location.hostname;
  const ours = host === 'tongatron.org' || host.endsWith('.tongatron.org');
  let preview = false;
  try { preview = Boolean(localStorage.getItem('xmas-preview')); } catch { /* storage blocked */ }
  if (!ours && !preview) return; // keeps local development and automated tests clean

  // Never inside an embed, nor in PatternMachine's live performance mode
  const query = new URLSearchParams(location.search);
  if (window.top !== window || query.has('embed') || query.has('live')) return;

  const now = new Date();
  const today = `${now.getFullYear()}-${now.getMonth() + 1}-${now.getDate()}`;
  const seenToday = () => document.cookie.split('; ').includes(`${COOKIE}=${today}`);
  const over = () => Date.now() >= ENDS;
  if (over() || seenToday()) return;

  const image = 'https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png'; // official button

  const show = () => {
    if (over() || seenToday()) return; // another tab may have shown it meanwhile
    // Wait until the page's own modal dialogs are closed
    if (document.querySelector('dialog[open]')) { setTimeout(show, 1000); return; }

    // The cookie is on tongatron.org, so every subdomain sees it
    const domain = ours ? '; Domain=tongatron.org' : '';
    const secure = location.protocol === 'https:' ? '; Secure' : '';
    document.cookie = `${COOKIE}=${today}; Max-Age=172800; Path=/; SameSite=Lax${domain}${secure}`;

    // Shadow DOM: the styles of the page and of the popup cannot touch each other
    const box = document.createElement('div');
    box.id = 'xmas-pop-host';
    box.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;z-index:2147483000';
    const root = box.attachShadow({ mode: 'open' });
    root.innerHTML = `
      <style>
        .pop { position: fixed; right: 20px; bottom: 20px; box-sizing: border-box;
          width: min(340px, calc(100vw - 32px)); padding: 24px; background: #1f1f1f;
          border: 1px solid #3f3f3f; border-top: 3px solid #f5c400; border-radius: 6px;
          box-shadow: 0 18px 50px rgba(0, 0, 0, .55); color: #f2f2f2; text-align: center;
          font-family: Manrope, system-ui, sans-serif; }
        h2 { margin: 0 20px 8px; font: 700 20px/1.2 Fraunces, Georgia, serif; }
        p { margin: 0 0 16px; color: #c2c2c2; font-size: 13px; line-height: 1.5; }
        a { display: inline-block; color: #f5c400; font-weight: 700; }
        img { display: block; width: 217px; max-width: 100%; height: auto; }
        button { position: absolute; top: 6px; right: 6px; width: 32px; height: 32px; padding: 0;
          border: 0; border-radius: 6px; background: none; color: #8f8f8f; font-size: 22px;
          line-height: 1; cursor: pointer; }
        button:hover { color: #f2f2f2; background: #262626; }
        button:focus-visible, a:focus-visible { outline: 2px solid #f5c400; }
      </style>
      <aside class="pop" lang="en" role="dialog" aria-labelledby="title">
        <button type="button" aria-label="Close">&times;</button>
        <h2 id="title">Christmas is coming 🎄</h2>
        <p>If you'd like to give me a little gift towards maintaining and hosting this site:</p>
        <a href="https://buymeacoffee.com/tongatron" target="_blank" rel="noopener"><img src="${image}" alt="Buy me a coffee ☕"></a>
      </aside>`;
    if (message) root.querySelector('p').textContent = message;

    const onKey = event => {
      if (event.key === 'Escape' && !document.querySelector('dialog[open]')) close();
    };
    const close = () => {
      box.remove();
      document.removeEventListener('keydown', onKey);
    };
    root.querySelector('button').addEventListener('click', close);
    document.addEventListener('keydown', onKey);
    document.body.append(box);
  };

  setTimeout(show, 1500);
})();
