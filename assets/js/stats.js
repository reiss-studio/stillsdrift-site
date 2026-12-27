/* Site usage stats (Google Analytics 4: the app's property, a web stream for stillsdrift.com).
   Counts pages and taps on the main links only. No ads, no ad personalization, no Google signals.

   Who is counted:
   - EU/EEA/UK/Switzerland (by the phone's time zone): nothing loads and nothing is sent until the visitor
     taps Allow in the question at the bottom. Consent Mode also denies cookies by region as a safety net.
   - Elsewhere: on from the start. "Change my choice" on the privacy page turns it off on that device.

   Also, with or without stats: links to the Google Play page get a source tag in Play's referrer
   (utm_source=stillsdrift.com), so Play Console and the app can tell an install came from this site.
   It is a tag on the link, not an ID of the visitor.

   Redirect pages (/s/, short addresses) call SDStats.leave(url) to count the visit before leaving:
   they wait at most about one second, and leave at once when stats are off. */
(function () {
  var ID = 'G-E5GR2EJLEG'; // GA4 web stream "stillsdrift.com website" (Measurement ID, public by design: every page shows it). Set to '' to send nothing.
  var KEY = 'sd_stats'; // 'yes' | 'no': the visitor's choice, kept on this device
  var PLAY = 'https://play.google.com/store/apps/details?id=com.stillsdrift.app';
  var WAITLIST = '1FAIpQLSdRub00q5teK5DKipvCPWjmzTgTQeuPCLfSlpfM9qo3bAy7uw'; // the iPhone waitlist form
  var ASK = ['AT','BE','BG','HR','CY','CZ','DK','EE','FI','FR','DE','GR','HU','IE','IT','LV','LT','LU','MT','NL','PL','PT','RO','SK','SI','ES','SE','IS','LI','NO','GB','CH'];

  var tz = '';
  try { tz = Intl.DateTimeFormat().resolvedOptions().timeZone || ''; } catch (e) {}
  var askFirst = /^Europe\//.test(tz) || /^Atlantic\/(Reykjavik|Canary|Madeira|Azores|Faroe)$/.test(tz);
  var choice = null;
  try { choice = localStorage.getItem(KEY); } catch (e) {}
  var allowed = !!ID && (askFirst ? choice === 'yes' : choice !== 'no');
  var loaded = false;

  function pageName() {
    var p = location.pathname.replace(/\/index\.html$/, '/').replace(/\.html$/, '').replace(/^\/|\/$/g, '');
    return p || 'home';
  }

  // Source tag on Google Play links. The tester page sets its own tag when it was reached from the short link.
  function tagPlayLinks() {
    if (/[?&]src=/.test(location.search)) return;
    var ref = 'utm_source=stillsdrift.com&utm_medium=site&utm_campaign=' + encodeURIComponent(pageName());
    var links = document.querySelectorAll('a[href^="' + PLAY + '"]');
    for (var i = 0; i < links.length; i++) {
      if (links[i].href.indexOf('referrer=') < 0) links[i].href += '&referrer=' + encodeURIComponent(ref);
    }
  }

  window.dataLayer = window.dataLayer || [];
  function gtag() { dataLayer.push(arguments); }

  function load() {
    if (loaded || !ID) return;
    loaded = true;
    window.gtag = gtag;
    var off = { ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied' };
    gtag('consent', 'default', Object.assign({ analytics_storage: 'denied', region: ASK }, off));
    gtag('consent', 'default', Object.assign({ analytics_storage: 'granted' }, off));
    if (choice === 'yes') gtag('consent', 'update', { analytics_storage: 'granted' });
    gtag('set', { allow_google_signals: false, allow_ad_personalization_signals: false });
    gtag('js', new Date());
    gtag('config', ID, window.SD_STATS_NO_PAGEVIEW ? { send_page_view: false } : {});
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + ID;
    document.head.appendChild(s);
  }

  function save(v) {
    choice = v;
    try { localStorage.setItem(KEY, v); } catch (e) {}
    allowed = !!ID && v === 'yes';
    if (allowed) load();
    if (loaded) gtag('consent', 'update', { analytics_storage: v === 'yes' ? 'granted' : 'denied' });
    showState();
  }

  function banner() {
    if (!ID || document.querySelector('.consent')) return;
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

  function showState() {
    var st = document.querySelector('[data-stats-state]');
    if (st) st.textContent = !ID ? '' : allowed ? 'On on this device.' : 'Off on this device.';
  }

  // Which link was tapped (to) and where on the page it is (from)
  function kind(a) {
    var h = a.getAttribute('href') || '';
    if (/\/test\.html/.test(h)) return 'tester_page';
    if (/play\.google\.com\/apps\/testing/.test(h)) return 'play_tester';
    if (/play\.google\.com/.test(h)) return 'play_store';
    if (h.indexOf(WAITLIST) >= 0) return 'ios_waitlist';
    if (/whatsapp\.com|wa\.me/.test(h)) return 'whatsapp';
    if (/^mailto:/.test(h)) return 'email';
    if (/docs\.google\.com\/forms|forms\.gle/.test(h)) return 'form';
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
    if (a && allowed) {
      var k = kind(a);
      if (k) gtag('event', 'cta_click', { to: k, from: place(a), transport_type: 'beacon' });
    }
    if (e.target.closest && e.target.closest('[data-stats-choice]')) {
      try { localStorage.removeItem(KEY); } catch (er) {}
      banner();
    }
  });

  // For redirect pages: count the visit, then go. Never waits more than maxMs.
  window.SDStats = {
    leave: function (url, params, maxMs) {
      var gone = false;
      function go() { if (!gone) { gone = true; location.replace(url); } }
      if (!allowed) return go();
      var p = Object.assign({}, params || {}, { event_callback: go, event_timeout: maxMs || 1000 });
      gtag('event', 'page_view', p);
      setTimeout(go, (maxMs || 1000) + 200);
    }
  };

  if (allowed) load();
  document.addEventListener('DOMContentLoaded', function () {
    tagPlayLinks();
    if (ID && askFirst && !choice && !window.SD_STATS_NO_PAGEVIEW) banner();
    showState();
  });
})();
