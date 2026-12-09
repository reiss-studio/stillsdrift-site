/* The site's example videos (video[data-loop]).
   - Load nothing until a video comes near the screen (preload="none" in the page), play while it is on screen, pause when it leaves.
   - Never start by themselves when the phone asks for less motion (prefers-reduced-motion) or to save data (Save-Data): the poster stays, and the button plays it.
   - Every video gets a Pause / Play button, and a tap on the video does the same (WCAG 2.2.2: moving content longer than 5 seconds needs a way to stop it).
   Without JavaScript the posters show and nothing moves. */
(function () {
  var vids = document.querySelectorAll('video[data-loop]');
  if (!vids.length) return;

  var still = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : null;
  var conn = navigator.connection || {};
  function calm() { return !!((still && still.matches) || conn.saveData); }

  function setup(v) {
    var box = document.createElement('span');
    box.className = 'vid';
    v.parentNode.insertBefore(box, v);
    box.appendChild(v);

    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'vbtn';
    box.appendChild(btn);

    v.removeAttribute('autoplay');
    v.muted = true;
    v._chosen = '';     /* '' = follow the screen; 'play' or 'pause' = the visitor chose */
    v._seen = false;

    function show() {
      var on = !v.paused;
      btn.setAttribute('aria-label', on ? 'Pause the video' : 'Play the video');
      btn.setAttribute('data-on', on ? '1' : '0');
    }
    function toggle() {
      if (v.paused) { v._chosen = 'play'; go(v); }
      else { v._chosen = 'pause'; v.pause(); }
    }
    btn.addEventListener('click', toggle);
    v.addEventListener('click', toggle);
    v.addEventListener('play', show);
    v.addEventListener('pause', show);
    show();
  }

  function go(v) {
    var p = v.play();
    if (p && p.catch) p.catch(function () { /* blocked (battery saver, data saver): the poster stays and the button says Play */ });
  }

  function update(v) {
    if (v._chosen === 'pause') return;
    if (!v._seen) { if (!v.paused) v.pause(); return; }
    if (v._chosen === 'play' || !calm()) { if (v.paused) go(v); }
  }

  Array.prototype.forEach.call(vids, setup);

  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (list) {
      list.forEach(function (e) {
        e.target._seen = e.isIntersecting;
        update(e.target);
      });
    }, { threshold: 0.25 });
    Array.prototype.forEach.call(vids, function (v) { io.observe(v); });
  } else {
    Array.prototype.forEach.call(vids, function (v) { v._seen = true; update(v); });
  }

  /* The phone setting can change while the page is open. */
  if (still) {
    var onChange = function () {
      Array.prototype.forEach.call(vids, function (v) {
        if (still.matches && !v._chosen && !v.paused) v.pause();
        else update(v);
      });
    };
    if (still.addEventListener) still.addEventListener('change', onChange);
    else if (still.addListener) still.addListener(onChange);
  }
})();
