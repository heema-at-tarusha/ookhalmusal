// Loads Google Analytics 4 only when a measurement ID is set (specs/003-analytics).
// Never pass a visitor's name, phone number or society to track().
(() => {
  const id = window.OM_CONFIG.gaMeasurementId;
  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }

  window.track = (event, params = {}) => { if (id) gtag('event', event, params); };
  if (!id) return;

  gtag('js', new Date());
  gtag('config', id, {
    allow_google_signals: false,
    allow_ad_personalization_signals: false,
  });

  const script = document.createElement('script');
  script.async = true;
  script.src = 'https://www.googletagmanager.com/gtag/js?id=' + encodeURIComponent(id);
  document.head.append(script);
})();
