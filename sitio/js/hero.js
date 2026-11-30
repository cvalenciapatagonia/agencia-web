/* Hero: el notebook muestra UNA animación breve (la web de la constructora: se completa el formulario y se confirma la solicitud) y queda en reposo
   con el formulario completo. También entra el texto del hero, una sola vez. Solo transform y opacity; el scroll de la página queda libre.
   Con «reducir movimiento» el notebook queda directamente en reposo. Todas las clases del notebook llevan el prefijo hs-. */
(function () {
  'use strict';
  var raiz = document.documentElement;
  if (!document.querySelector('.hs-hero')) return;
  var gsap = window.gsap;
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Entrada del texto (una vez). Sin GSAP o con movimiento reducido solo se marca como listo. */
  var textos = document.querySelectorAll('.hero-texto > *');
  if (gsap && !reducido && textos.length) {
    gsap.set(textos, { autoAlpha: 0, y: 18 });
    raiz.classList.add('hero-listo');
    gsap.to(textos, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.05, clearProps: 'transform' });
  } else raiz.classList.add('hero-listo');

  /* Transición hero → Servicios (GSAP + ScrollTrigger, scrub): el hero queda fijo, se reduce y se oscurece mientras Servicios
     sube y se funde sobre él con un borde degradado, sin corte. Solo transform y opacity; sin inercia propia (Lenis ya suaviza). */
  var ST = window.ScrollTrigger, heroSec = document.querySelector('.hs-hero'), servicios = document.getElementById('servicios');
  if (gsap && ST && heroSec && servicios) {
    gsap.registerPlugin(ST);
    gsap.matchMedia().add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', function () {
      var velo = document.createElement('div'); velo.className = 'hero-velo'; velo.setAttribute('aria-hidden', 'true'); heroSec.appendChild(velo);
      var fijo = ST.create({ trigger: heroSec, start: 'top top', end: 'bottom top', pin: true, pinSpacing: false });
      var tl = gsap.timeline({ scrollTrigger: { trigger: servicios, start: 'top bottom', end: 'top top', scrub: true } });
      // Suave: el texto se desvanece pronto y sube un poco; la foto se aleja apenas y se funde a oscuro; Servicios entra con un borde degradado (CSS)
      tl.to(heroSec.querySelector('.hero-texto'), { y: -40, opacity: 0, ease: 'power1.in', duration: 0.7 }, 0)
        .to(heroSec.querySelector('.hv-fondo'), { scale: 0.97, ease: 'none', duration: 1 }, 0)
        .fromTo(velo, { opacity: 0 }, { opacity: 0.9, ease: 'power1.inOut', duration: 1 }, 0)
        .fromTo(servicios, { '--borde': 0 }, { '--borde': 1, ease: 'power1.out', duration: 0.35 }, 0);   // el borde difuso de Servicios nace al empezar a subir
      return function () { fijo.kill(); velo.remove(); };
    });
  }

  var esc = document.querySelector('.hs-hero .hs-esc'), pc = document.querySelector('.hs-hero .hs-pc');
  if (!esc || !pc) return;
  // Vidrio del notebook en fracciones de la foto: sup-izq, sup-der, inf-izq, inf-der.
  var VIDRIO = [[.6511, .3914], [.9275, .3696], [.617, .7002], [.9028, .7214]];

  function adj(m) { return [m[4]*m[8]-m[5]*m[7], m[2]*m[7]-m[1]*m[8], m[1]*m[5]-m[2]*m[4], m[5]*m[6]-m[3]*m[8], m[0]*m[8]-m[2]*m[6], m[2]*m[3]-m[0]*m[5], m[3]*m[7]-m[4]*m[6], m[1]*m[6]-m[0]*m[7], m[0]*m[4]-m[1]*m[3]]; }
  function mm(a, b) { var c = []; for (var i = 0; i < 3; i++) for (var j = 0; j < 3; j++) { var s = 0; for (var k = 0; k < 3; k++) s += a[3*i+k] * b[3*k+j]; c[3*i+j] = s; } return c; }
  function mv(m, v) { return [m[0]*v[0]+m[1]*v[1]+m[2]*v[2], m[3]*v[0]+m[4]*v[1]+m[5]*v[2], m[6]*v[0]+m[7]*v[1]+m[8]*v[2]]; }
  function base(p) { var m = [p[0][0], p[1][0], p[2][0], p[0][1], p[1][1], p[2][1], 1, 1, 1]; var v = mv(adj(m), [p[3][0], p[3][1], 1]); return mm(m, [v[0], 0, 0, 0, v[1], 0, 0, 0, v[2]]); }
  function proyectar() {
    var w = esc.clientWidth, h = esc.clientHeight;
    var t = mm(base(VIDRIO.map(function (p) { return [p[0] * w, p[1] * h]; })), adj(base([[0, 0], [1512, 0], [0, 982], [1512, 982]])));
    for (var i = 0; i < 9; i++) t[i] /= t[8];
    pc.style.transform = 'matrix3d(' + [t[0], t[3], 0, t[6], t[1], t[4], 0, t[7], 0, 0, 1, 0, t[2], t[5], 0, t[8]].join(',') + ')';
    pc.classList.add('proyectada');
  }
  proyectar();
  window.addEventListener('resize', proyectar);
  if (!gsap) return;

  var $ = function (s) { return document.querySelector('.hs-hero ' + s); };
  var ESC = 1512 / 1024, TOPE = 114, BAJA = 1400;   // escala de la captura, alto del Chrome y cuánto baja la página
  var lienzo = $('.hs-lienzo'), campos = Array.prototype.slice.call(document.querySelectorAll('.hs-hero .hs-campo'));
  var cursor = $('.hs-cursor'), clic = $('.hs-clic'), modal = $('.hs-modal[data-m="0"]');
  gsap.set(lienzo, { scale: ESC });

  // Estado de reposo: la página baja hasta el formulario, ya completo, sin cursor ni confirmación
  function reposo() {
    gsap.set(lienzo, { y: -BAJA });
    gsap.set(campos, { clipPath: 'inset(0 0% 0 0)' });
    gsap.set(modal, { autoAlpha: 0 });
    gsap.set(cursor, { opacity: 0 });
  }
  if (reducido) { reposo(); return; }

  var enviar = { x: 158 * ESC, y: TOPE + 1406 * ESC - BAJA };
  var tl = gsap.timeline({ paused: true });
  tl.set(lienzo, { y: 0 }, 0)
    .set(campos, { clipPath: 'inset(0 100% 0 0)' }, 0)
    .set(modal, { autoAlpha: 0 }, 0)
    .set(cursor, { x: 1040, y: 640, opacity: 0, scale: 1 }, 0)
    .to(lienzo, { y: -BAJA, duration: 1.4, ease: 'power2.inOut' }, 0.4)
    .to(cursor, { opacity: 1, duration: 0.2 }, 1.7)
    .to(campos, { clipPath: 'inset(0 0% 0 0)', duration: 0.28, ease: 'steps(10)', stagger: 0.24 }, 1.9)
    .to(cursor, { x: enviar.x, y: enviar.y, duration: 0.55, ease: 'power2.inOut' }, 3.2)
    .to(cursor, { scale: 0.85, duration: 0.07, yoyo: true, repeat: 1, transformOrigin: '0 0' }, 3.8)
    .fromTo(clic, { x: enviar.x, y: enviar.y, scale: 0, opacity: 0.8 }, { scale: 1.6, opacity: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, 3.8)
    .to(modal, { autoAlpha: 1, duration: 0.2 }, 3.95)
    .fromTo(modal.firstElementChild, { scale: 0.95, y: 12 }, { scale: 1, y: 0, duration: 0.35, ease: 'power3.out' }, 3.95)
    .to(modal, { autoAlpha: 0, duration: 0.3 }, 5.4)
    .to(cursor, { opacity: 0, duration: 0.3 }, 5.4);

  // Arranca cuando la foto y la captura ya cargaron; una sola vez, y queda en reposo
  var imgs = Array.prototype.slice.call(document.querySelectorAll('.hs-hero .hs-lienzo img, .hs-hero .hs-esc > img')), faltan = imgs.length;
  function listo() { if (--faltan <= 0) tl.play(); }
  imgs.forEach(function (i) { if (i.complete) listo(); else i.addEventListener('load', listo); });
  if (!imgs.length) tl.play();
})();
