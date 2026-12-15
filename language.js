(() => {
  const url = new URL(location.href);
  const key = 'tongatron.language';
  const requested = url.searchParams.get('lang');
  const isLanguage = value => value === 'it' || value === 'en';

  // Carry the choice in the link too, including in private windows with storage disabled.
  document.addEventListener('DOMContentLoaded', () => {
    const link = document.querySelector('.language-link');
    if (!link) return;
    const target = new URL(link.href);
    target.search = location.search;
    target.searchParams.set('lang', link.hreflang);
    const updateLink = () => {
      target.hash = location.hash;
      link.href = target.href;
    };
    updateLink();
    window.addEventListener('hashchange', updateLink);
  });

  let preference;
  if (isLanguage(requested)) {
    preference = requested;
    try { localStorage.setItem(key, preference); } catch {}
    url.searchParams.delete('lang');
    history.replaceState(history.state, '', url);
  } else {
    try { preference = localStorage.getItem(key); } catch {}
  }

  // Count only the page the visitor actually sees.
  function showPage() {
    document.documentElement.style.removeProperty('visibility');
    const analytics = document.getElementById('page-analytics');
    if (analytics) document.head.append(document.importNode(analytics.content, true));
  }

  // Explicit English links always work. Only the original URLs negotiate language.
  if (document.documentElement.lang === 'en') return showPage();

  function select(language) {
    if (language === 'en') {
      url.pathname = '/en' + url.pathname;
      location.replace(url);
    } else {
      showPage();
    }
  }

  if (isLanguage(preference)) return select(preference);

  async function detect() {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 1200);
    try {
      const response = await fetch('https://api.tongatron.org/cdn-cgi/trace', {
        signal: controller.signal, credentials: 'omit', referrerPolicy: 'no-referrer', cache: 'no-store'
      });
      if (response.ok) {
        const country = (await response.text()).match(/^loc=([A-Z]{2})$/m)?.[1];
        if (country && country !== 'XX') return country === 'IT' ? 'it' : 'en';
      }
    } finally {
      clearTimeout(timeout);
    }
  }

  document.documentElement.style.visibility = 'hidden';
  const fallback = /^it(-|$)/i.test(navigator.language) ? 'it' : 'en';
  detect().then(language => select(language || fallback), () => select(fallback));
})();
