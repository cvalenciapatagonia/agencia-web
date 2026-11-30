/* Hero v2 · Command Dock: la pastilla tubelight sigue al servicio con el cursor o el foco, y el borde interior se ilumina donde está el cursor.
   Solo transform (la pastilla) y una variable de posición para el foco. */
(function () {
  'use strict';
  var dock = document.querySelector('.hv-dock');
  if (!dock) return;
  var tubo = dock.querySelector('.hv-tubo');
  var links = Array.prototype.slice.call(dock.querySelectorAll('a'));
  function mover(el) {
    if (!el || !tubo) return;
    var d = dock.getBoundingClientRect(), r = el.getBoundingClientRect();
    tubo.style.width = r.width + 'px';
    tubo.style.transform = 'translate3d(' + (r.left - d.left) + 'px,0,0)';
    links.forEach(function (a) { a.classList.toggle('on', a === el); });
  }
  links.forEach(function (a) {
    a.addEventListener('mouseenter', function () { mover(a); });
    a.addEventListener('focus', function () { mover(a); });
  });
  dock.addEventListener('mousemove', function (e) {
    var r = dock.getBoundingClientRect();
    dock.style.setProperty('--mx', (e.clientX - r.left) + 'px');
    dock.style.setProperty('--my', (e.clientY - r.top) + 'px');
  });
  function inicial() { mover(dock.querySelector('a.on') || links[0]); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(inicial);
  window.addEventListener('load', inicial);
  window.addEventListener('resize', inicial);
  inicial();
})();
