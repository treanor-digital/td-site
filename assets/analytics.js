/* ==========================================================================
   Google Analytics 4 (TD-11)
   Inactive until GA_ID is set. When Kevin creates the GA4 property:
   1. Paste the Measurement ID below (format G-XXXXXXXXXX).
   2. Update privacy/index.html to describe GA4 (draft in the TD update summary).
   Google signals and ad personalization are turned off. Events sent:
   - generate_lead      after a form POST succeeds (main.js fires td:form-success)
   - book_call_click    clicks on the Google Calendar booking link
   - mailto_click       clicks on any mailto: link
   ========================================================================== */
(() => {
  const GA_ID = ''; // TODO TD-11: set to the GA4 Measurement ID

  if (!/^G-[A-Z0-9]+$/.test(GA_ID)) return;
  if (!window.location.protocol.startsWith('http')) return;

  const s = document.createElement('script');
  s.async = true;
  s.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(GA_ID);
  document.head.appendChild(s);

  window.dataLayer = window.dataLayer || [];
  function gtag() {
    window.dataLayer.push(arguments);
  }
  window.gtag = gtag;
  gtag('js', new Date());
  gtag('config', GA_ID, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  document.addEventListener('td:form-success', (e) => {
    gtag('event', 'generate_lead', { form_name: e.detail?.formName || '' });
  });

  document.addEventListener('click', (e) => {
    const a = e.target.closest?.('a[href]');
    if (!a) return;
    const href = a.getAttribute('href') || '';
    if (href.startsWith('https://calendar.app.google/')) {
      gtag('event', 'book_call_click', { link_location: window.location.pathname });
    } else if (href.startsWith('mailto:')) {
      gtag('event', 'mailto_click', { link_location: window.location.pathname });
    }
  });
})();
