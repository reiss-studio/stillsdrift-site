/* The big dice on the home page: the app's own 3D cube. It rolls once when it first comes into view, and on every tap.
   With reduced motion it only changes its face. Without JavaScript the cube still shows, standing still. */
(function () {
  var btn = document.querySelector('.bigdice'); if (!btn) return;
  var cube = btn.querySelector('.cube'), faces = cube.querySelectorAll('i');
  var ROT = { 1: [0, 0], 2: [0, -90], 3: [-90, 0], 4: [90, 0], 5: [0, 90], 6: [0, 180] };
  var NORMAL = { 1: [0, 0, 1], 6: [0, 0, -1], 2: [1, 0, 0], 5: [-1, 0, 0], 3: [0, -1, 0], 4: [0, 1, 0] };
  var at = 5, turns = 0;

  function show() {
    var r = ROT[at], tf = 'rotateX(-24deg) rotateY(32deg) rotateX(' + (r[0] + 360 * turns) + 'deg) rotateY(' + (r[1] + 360 * turns) + 'deg)';
    cube.style.transform = tf;
    if (!window.DOMMatrix) return;
    // Light from the upper right, in front: each face gets its brightness from where it ends up
    var m = new DOMMatrix(tf);
    for (var i = 0; i < faces.length; i++) {
      var n = NORMAL[faces[i].className.slice(1)];
      var x = m.m11 * n[0] + m.m21 * n[1] + m.m31 * n[2], y = m.m12 * n[0] + m.m22 * n[1] + m.m32 * n[2], z = m.m13 * n[0] + m.m23 * n[1] + m.m33 * n[2];
      faces[i].style.setProperty('--l', (0.74 + 0.34 * Math.max(0, x * 0.35 - y * 0.75 + z * 0.56)).toFixed(3));
    }
  }
  function roll() {
    var f = at; while (f === at) f = 1 + Math.floor(Math.random() * 6);
    at = f; turns++; show();
  }

  show();
  btn.addEventListener('click', roll);
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (e) { if (e[0].isIntersecting) { io.disconnect(); setTimeout(roll, 350); } }, { threshold: 0.6 });
    io.observe(btn);
  }
})();
