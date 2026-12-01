/* Hero: entrada del texto (una vez) y transición hacia Servicios con GSAP + ScrollTrigger (escritorio y con movimiento permitido):
   el hero queda fijo y se oscurece mientras sube Servicios; luego el encabezado de Servicios queda fijo mientras aparecen los 6 logos
   conectados y se esfuma dando paso a las tarjetas. Solo transform y opacity; sin inercia propia (Lenis ya suaviza). */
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
        .fromTo(servicios, { '--borde': 0 }, { '--borde': 1, ease: 'power1.out', duration: 0.35 }, 0);
      // Portada de Servicios (100svh, tamaño hero):
      // 1) Al subir sobre el hero se asienta SOLO el título.
      // 2) Luego la portada queda fija mientras aparecen uno a uno los 6 logos originales (sin fondo ni nombre),
      //    cada uno conectándose con el título, luego se conectan entre sí y finalmente todo se esfuma dando paso a las cards.
      var cab = servicios.querySelector('.seccion-cab'), listaSrv = servicios.querySelector('.srv-lista');
      var cabIn = null, orb = null, tlCab = null, trazarRed = null;
      if (cab) {
        cabIn = document.createElement('div');
        cabIn.className = 'seccion-cab-in';
        while (cab.firstChild) cabIn.appendChild(cab.firstChild);
        cab.appendChild(cabIn);

        var partes = cabIn.querySelectorAll('.etiqueta, h2, .seccion-intro');
        tl.fromTo(partes, { opacity: 0, y: 56 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.12, ease: 'power2.out', immediateRender: true }, 0.38);

        // 6 logos originales en orden circular exacto (GBP → Google → Maps → Gemini → Claude → ChatGPT)
        // Ángulos en radianes sobre una elipse perfecta alrededor del título para que todos los puntos se unan sin cabos sueltos
        var LOGOS_ORB = [
          { src: 'assets/img/logos/gbp.svg',         ang: -2.48, col: '#4285F4', glow: 'rgba(66,133,244,.45)' },
          { src: 'assets/img/logos/google.svg',      ang:  3.14159, col: '#EA4335', glow: 'rgba(66,133,244,.42)' },
          { src: 'assets/img/logos/google-maps.svg', ang:  2.48, col: '#34A853', glow: 'rgba(52,168,83,.45)' },
          { src: 'assets/img/logos/gemini.svg',      ang:  0.66, col: '#8B72E8', glow: 'rgba(139,114,232,.50)' },
          { src: 'assets/img/logos/claude.svg',      ang:  0,    col: '#D97757', glow: 'rgba(217,119,87,.48)' },
          { src: 'assets/img/logos/chatgpt.svg',     ang: -0.66, col: '#E8ECE6', glow: 'rgba(255,255,255,.32)', inv: true }
        ];
        // Orden de aparición: izquierda arriba→abajo (0,1,2) y luego derecha arriba→abajo (5,4,3)
        var ORDEN_AP = [0, 1, 2, 5, 4, 3];

        var NS = 'http://www.w3.org/2000/svg';
        orb = document.createElement('div');
        orb.className = 'srv-orb';
        orb.setAttribute('aria-hidden', 'true');

        var svgNet = document.createElementNS(NS, 'svg');
        svgNet.setAttribute('class', 'srv-orb-net');
        var defs = document.createElementNS(NS, 'defs');
        svgNet.appendChild(defs);
        orb.appendChild(svgNet);

        function crearGrad(id, c1, o1, c2, o2) {
          var g = document.createElementNS(NS, 'linearGradient');
          g.setAttribute('id', id);
          g.setAttribute('gradientUnits', 'userSpaceOnUse');
          var s1 = document.createElementNS(NS, 'stop'); s1.setAttribute('offset', '0%'); s1.setAttribute('stop-color', c1); s1.setAttribute('stop-opacity', o1);
          var s2 = document.createElementNS(NS, 'stop'); s2.setAttribute('offset', '100%'); s2.setAttribute('stop-color', c2); s2.setAttribute('stop-opacity', o2);
          g.appendChild(s1); g.appendChild(s2); defs.appendChild(g);
          return g;
        }
        function crearTrazo(cls, strokeUrl) {
          var p = document.createElementNS(NS, 'path');
          p.setAttribute('class', cls);
          p.setAttribute('pathLength', '1');
          if (strokeUrl) p.setAttribute('stroke', 'url(#' + strokeUrl + ')');
          p.style.strokeDasharray = '1';
          p.style.strokeDashoffset = '1';
          svgNet.appendChild(p);
          return p;
        }

        // 1) Trazos radiales (logo i → nodo interior i) + doble nodo luminoso muy sutil en la llegada
        var rads = LOGOS_ORB.map(function (lg, idx) {
          var gid = 'orb-rad-g-' + idx;
          var grad = crearGrad(gid, lg.col, '0.38', '#a6d23f', '0.32');
          var path = crearTrazo('srv-orb-rad', gid);
          var grp = document.createElementNS(NS, 'g');
          var halo = document.createElementNS(NS, 'circle'); halo.setAttribute('r', '5'); halo.setAttribute('class', 'srv-orb-halo');
          var dot = document.createElementNS(NS, 'circle'); dot.setAttribute('r', '1.9'); dot.setAttribute('class', 'srv-orb-dot');
          grp.appendChild(halo); grp.appendChild(dot); svgNet.appendChild(grp);
          return { path: path, grad: grad, grp: grp, halo: halo, dot: dot };
        });

        // 2) Anillo exterior cerrado (conecta los 6 logos entre sí: 0→1→2→3→4→5→0)
        var anilloExt = LOGOS_ORB.map(function (lg, idx) {
          var next = LOGOS_ORB[(idx + 1) % 6], gid = 'orb-ext-g-' + idx;
          var grad = crearGrad(gid, lg.col, '0.48', next.col, '0.48');
          return { path: crearTrazo('srv-orb-ring', gid), grad: grad };
        });

        // 3) Anillo interior cerrado (conecta los 6 nodos alrededor del título: t0→t1→t2→t3→t4→t5→t0)
        var anilloInt = LOGOS_ORB.map(function () {
          return crearTrazo('srv-orb-inner');
        });

        // 4) 6 logos originales puros (sin fondo ni nombre)
        var orbItems = LOGOS_ORB.map(function (lg) {
          var el = document.createElement('div');
          el.className = 'srv-orb-item' + (lg.inv ? ' srv-orb-item--inv' : '');
          el.style.setProperty('--og', lg.glow);
          el.innerHTML = '<img src="' + lg.src + '" alt="" decoding="async">';
          orb.appendChild(el);
          return el;
        });
        cab.insertBefore(orb, cabIn);

        // Curva cúbica suave sobre una elipse (tangente geométrica exacta entre ángulo a1 y a2)
        function arcoElipse(cx, cy, rx, ry, a1, a2) {
          var da = a2 - a1;
          while (da > Math.PI) da -= Math.PI * 2;
          while (da < -Math.PI) da += Math.PI * 2;
          var k = (4 / 3) * Math.tan(da / 4);
          var c1 = Math.cos(a1), s1 = Math.sin(a1), c2 = Math.cos(a2), s2 = Math.sin(a2);
          var x1 = cx + rx * c1, y1 = cy + ry * s1;
          var x2 = cx + rx * c2, y2 = cy + ry * s2;
          var cp1x = x1 - k * rx * s1, cp1y = y1 + k * ry * c1;
          var cp2x = x2 + k * rx * s2, cp2y = y2 - k * ry * c2;
          return 'M ' + x1.toFixed(1) + ' ' + y1.toFixed(1) +
            ' C ' + cp1x.toFixed(1) + ' ' + cp1y.toFixed(1) + ' ' + cp2x.toFixed(1) + ' ' + cp2y.toFixed(1) + ' ' + x2.toFixed(1) + ' ' + y2.toFixed(1);
        }

        // Recalcula todas las coordenadas en píxeles reales de `cab` para unión exacta en todos los puntos
        trazarRed = function () {
          var W = cab.clientWidth || 1200, H = cab.clientHeight || 720;
          svgNet.setAttribute('viewBox', '0 0 ' + W + ' ' + H);
          var cx = W * 0.5, cy = H * 0.52;
          var rxOut = Math.min(W * 0.455, 560), ryOut = Math.min(H * 0.39, 295);
          var rxIn  = Math.min(W * 0.365, 445), ryIn  = Math.min(H * 0.30, 222);

          var ptsOut = [], ptsIn = [];
          LOGOS_ORB.forEach(function (lg, i) {
            var ca = Math.cos(lg.ang), sa = Math.sin(lg.ang);
            var xo = cx + rxOut * ca, yo = cy + ryOut * sa;
            var xi = cx + rxIn  * ca, yi = cy + ryIn  * sa;
            ptsOut.push({ x: xo, y: yo });
            ptsIn.push({ x: xi, y: yi });
            orbItems[i].style.setProperty('--ox', xo.toFixed(1) + 'px');
            orbItems[i].style.setProperty('--oy', yo.toFixed(1) + 'px');

            // Radial suave del centro exacto del logo al nodo interior exacto
            var mx = (xo + xi) * 0.5, my = (yo + yi) * 0.5;
            rads[i].path.setAttribute('d', 'M ' + xo.toFixed(1) + ' ' + yo.toFixed(1) + ' Q ' + mx.toFixed(1) + ' ' + yo.toFixed(1) + ' ' + xi.toFixed(1) + ' ' + yi.toFixed(1));
            rads[i].grad.setAttribute('x1', xo.toFixed(1)); rads[i].grad.setAttribute('y1', yo.toFixed(1));
            rads[i].grad.setAttribute('x2', xi.toFixed(1)); rads[i].grad.setAttribute('y2', yi.toFixed(1));
            rads[i].halo.setAttribute('cx', xi.toFixed(1)); rads[i].halo.setAttribute('cy', yi.toFixed(1));
            rads[i].dot.setAttribute('cx', xi.toFixed(1));  rads[i].dot.setAttribute('cy', yi.toFixed(1));
          });

          // Anillo exterior e interior: arcos elípticos exactos uniendo cada nodo con el siguiente
          for (var i = 0; i < 6; i++) {
            var j = (i + 1) % 6;
            anilloExt[i].path.setAttribute('d', arcoElipse(cx, cy, rxOut, ryOut, LOGOS_ORB[i].ang, LOGOS_ORB[j].ang));
            anilloExt[i].grad.setAttribute('x1', ptsOut[i].x.toFixed(1)); anilloExt[i].grad.setAttribute('y1', ptsOut[i].y.toFixed(1));
            anilloExt[i].grad.setAttribute('x2', ptsOut[j].x.toFixed(1)); anilloExt[i].grad.setAttribute('y2', ptsOut[j].y.toFixed(1));
            anilloInt[i].setAttribute('d', arcoElipse(cx, cy, rxIn, ryIn, LOGOS_ORB[i].ang, LOGOS_ORB[j].ang));
          }
        };
        trazarRed();
        window.addEventListener('resize', trazarRed);

        // Estado inicial oculto mientras se asienta el título
        gsap.set(orbItems, { opacity: 0, scale: 0.6 });
        gsap.set(rads.map(function (r) { return r.grp; }), { opacity: 0, scale: 0, transformOrigin: 'center center' });

        if (listaSrv) {
          tlCab = gsap.timeline({
            scrollTrigger: {
              trigger: cab,
              start: 'top top',
              end: '+=240%',
              pin: true,
              pinSpacing: true,
              scrub: true,
              invalidateOnRefresh: true,
              onRefresh: trazarRed
            }
          });
          // Respiro inicial (0.00 → 0.10): el título queda asentado y legible solo antes de que empiecen los logos
          // Acto 1 (0.10 → 0.48): aparecen los 6 logos UNO A UNO y cada uno traza su conexión exacta al nodo interior
          ORDEN_AP.forEach(function (idx, paso) {
            var t0 = 0.10 + paso * 0.062;
            tlCab.to(orbItems[idx], { opacity: 1, scale: 1, duration: 0.072, ease: 'power2.out' }, t0)
                 .to(rads[idx].path, { strokeDashoffset: 0, duration: 0.082, ease: 'power1.inOut' }, t0 + 0.022)
                 .to(rads[idx].grp, { opacity: 1, scale: 1, duration: 0.04, ease: 'power2.out' }, t0 + 0.09);
          });
          // Acto 2 (0.50 → 0.66): se cierran el anillo exterior (logos entre sí) y el anillo interior (nodos unidos)
          anilloExt.forEach(function (an, idx) {
            tlCab.to(an.path, { strokeDashoffset: 0, duration: 0.13, ease: 'power1.inOut' }, 0.50 + idx * 0.015);
          });
          anilloInt.forEach(function (p, idx) {
            tlCab.to(p, { strokeDashoffset: 0, duration: 0.13, ease: 'power1.inOut' }, 0.53 + idx * 0.014);
          });
          // Pausa de lectura amplia (0.66 → 0.84): toda la constelación cerrada queda armada y legible
          // Acto 3 (0.84 → 1.00): todo se esfuma suavemente dando paso a las tarjetas
          tlCab.to(orb, { scale: 1.08, opacity: 0, duration: 0.15, ease: 'power1.in' }, 0.84)
               .to(cabIn, { y: -36, scale: 0.96, opacity: 0, duration: 0.16, ease: 'power1.in' }, 0.84);
        }
      }
      return function () {
        fijo.kill(); velo.remove();
        if (trazarRed) window.removeEventListener('resize', trazarRed);
        if (tlCab && tlCab.scrollTrigger) tlCab.scrollTrigger.kill();
        if (orb) orb.remove();
        if (cab && cabIn) {
          gsap.set(cabIn.querySelectorAll('.etiqueta, h2, .seccion-intro'), { clearProps: 'opacity,transform' });
          while (cabIn.firstChild) cab.insertBefore(cabIn.firstChild, cabIn);
          cabIn.remove();
        }
      };
    });
  }
})();
