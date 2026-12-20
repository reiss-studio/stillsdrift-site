/* Site usage stats (Google Analytics 4, the same property as the app, web stream).
   Counts pages and taps on the main links only. No ads, no personalization.
   EU/EEA/UK/Switzerland: nothing is stored and no cookie is set until the visitor taps Allow
   (Consent Mode: Google also applies "denied" by region as a safety net).
   Elsewhere: on from the start; "Change my choice" on the privacy page turns it off. */
(function () {
  var ID = ''; // GA4 web stream Measurement ID (G-...). Empty = the site sends nothing.
  if (!ID) return;
  var KEY = 'sd_stats'; // 'yes' | 'no' (the visitor's choice, kept on this device)
  var ASK = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'];
  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var askFirst = /^Europe\//.test(tz) || /^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)$/.test(tz);
  var choice = null;
  try { choice = localStorage.getItem(KEY); } catch (e) {}

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }
  window.gtag = gtag;
  var off = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
  gtag('consent', 'default', Object.assign({ analytics_storage: 'denied', region: ASK }, off));
  gtag('consent', 'default', Object.assign({ analytics_storage: askFirst ? 'denied' : 'granted' }, off));
  if (choice) gtag('consent', 'update', { analytics_storage: choice === 'yes' ? 'granted' : 'denied' });
  gtag('set', { allow_google_signals: false, allow_ad_personalization_signals: false });
  gtag('js', new Date());
  gtag('config', ID);
  var s = document.createElement('script');
  s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
  document.head.appendChild(s);

  function save(v) {
    try { localStorage.setItem(KEY, v); } catch (e) {}
    gtag('consent', 'update', { analytics_storage: v === 'yes' ? 'granted' : 'denied' });
  }
  function banner() {
    if (document.querySelector('.consent')) return;
    var b = document.createElement('div');
    b.className = 'consent'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Usage stats');
    b.innerHTML = '<p>Can we count visits to this site? It helps us see which pages help. No ads, ever. <a href="/privacy.html#site-stats">More</a></p>' +
      '<div><button type="button" class="btn ink-out" data-c="no">No thanks</button><button type="button" class="btn ink" data-c="yes">Allow</button></div>';
    b.addEventListener('click', function (e) {
      var c = e.target.getAttribute && e.target.getAttribute('data-c');
      if (c) { save(c); b.remove(); }
    });
    document.body.appendChild(b);
  }

  // Which link was tapped: where it goes, and where on the page it is
  function kind(a) {
    var h = a.getAttribute('href') || '';
    if (/\/test\.html/.test(h)) return 'android_test_page';
    if (/play\.google\.com\/apps\/testing/.test(h)) return 'play_tester';
    if (/play\.google\.com/.test(h)) return 'play_store';
    if (/docs\.google\.com\/forms|forms\.gle/.test(h)) return 'ios_waitlist';
    if (/whatsapp\.com/.test(h)) return 'whatsapp';
    if (/^mailto:/.test(h)) return 'email';
    return '';
  }
  function place(a) {
    var el = a.closest('header.top, footer, .hero, .closing, .faq, .plans, section[id], main');
    if (!el) return 'other';
    if (el.matches('header.top')) return 'header';
    if (el.matches('footer')) return 'footer';
    if (el.matches('.hero')) return 'hero';
    if (el.matches('.closing')) return 'closing';
    if (el.matches('.faq')) return 'faq';
    if (el.matches('.plans')) return 'plans';
    return el.id || 'main';
  }
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (a) {
      var k = kind(a);
      if (k) gtag('event', 'cta_click', { cta: k, place: place(a), ios: document.documentElement.classList.contains('ios') ? 1 : 0, transport_type: 'beacon' });
    }
    if (e.target.closest && e.target.closest('[data-stats-choice]')) {
      try { localStorage.removeItem(KEY); } catch (er) {}
      banner();
    }
  });
  document.addEventListener('DOMContentLoaded', function () {
    if (askFirst && !choice) banner();
    var st = document.querySelector('[data-stats-state]');
    if (st) st.textContent = (choice === 'no' || (askFirst && choice !== 'yes')) ? 'Off on this device.' : 'On on this device.';
  });
})();
