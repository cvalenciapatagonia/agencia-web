/* Entrada escalonada de los encabezados de sección (.seccion-cab): etiqueta, título y texto introductorio.
   Solo opacity y translateY (no mueve el layout, sin CLS). Se dispara una vez al entrar la sección (top 80 %).
   Con "reducir movimiento" no se anima. Lenis ya suaviza el scroll. */
(function () {
  'use strict';
  var gsap = window.gsap, ST = window.ScrollTrigger;
  if (!gsap || !ST || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  gsap.registerPlugin(ST);
  var triggers = [];

  Array.prototype.slice.call(document.querySelectorAll('.seccion-cab')).forEach(function (cab) {
    var etiqueta = cab.querySelector('.etiqueta'), titulo = cab.querySelector('h2'), intro = cab.querySelector('.seccion-intro');
    var tl = gsap.timeline({ scrollTrigger: { trigger: cab, start: 'top 80%', once: true } });
    if (etiqueta) tl.fromTo(etiqueta, { opacity: 0 }, { opacity: 1, duration: 0.6, ease: 'power2.out' }, 0);
    if (titulo) tl.fromTo(titulo, { opacity: 0, y: 25 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform' }, 0.15);
    if (intro) tl.fromTo(intro, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8, ease: 'power3.out', clearProps: 'transform' }, 0.3);
    triggers.push(tl.scrollTrigger);
  });

  // relato.js suelta su pin y cambia las alturas: se recalculan solo estos disparadores
  var anterior = window.refrescarServicios;
  window.refrescarServicios = function () {
    if (anterior) anterior();
    triggers.forEach(function (t) { if (t && t.progress === 0) t.refresh(); });
  };
})();
