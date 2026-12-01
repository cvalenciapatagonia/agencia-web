(function () {
  'use strict';

  var config = window.SITIO || {};

  /* ---------- WhatsApp: un solo origen para todos los botones ---------- */
  var numero = String(config.whatsappNumero || '').replace(/\D/g, '');
  var enlacesWa = document.querySelectorAll('[data-whatsapp]');
  if (numero) {
    var url = 'https://wa.me/' + numero +
      (config.whatsappMensaje ? '?text=' + encodeURIComponent(config.whatsappMensaje) : '');
    enlacesWa.forEach(function (a) {
      a.href = url;
      a.target = '_blank';
      a.rel = 'noopener';
    });
  } else {
    var aviso = document.querySelector('.aviso-config');
    if (aviso) aviso.hidden = false;
  }

  /* ---------- Datos de contacto opcionales (config.js): solo se muestran los que tengan valor ---------- */
  var datos = document.querySelector('[data-contacto-datos]');
  if (datos) {
    var hay = false;
    [['correo', config.correo], ['ciudad', config.ciudad], ['horario', config.horario]].forEach(function (par) {
      var fila = datos.querySelector('[data-dato="' + par[0] + '"]');
      if (!fila || !par[1]) return;
      var destino = fila.querySelector('[data-' + par[0] + ']');
      destino.textContent = par[1];
      if (par[0] === 'correo') destino.href = 'mailto:' + par[1];
      fila.hidden = false; hay = true;
    });
    datos.hidden = !hay;
  }

  /* ---------- Formulario de contacto: abre WhatsApp con el mensaje armado (sin servidor) ---------- */
  var form = document.querySelector('[data-form-contacto]');
  if (form) {
    var estado = form.querySelector('[data-form-estado]');
    form.addEventListener('submit', function (ev) {
      ev.preventDefault();
      var primero = null;
      ['nombre', 'contacto', 'mensaje'].forEach(function (n) {
        var campo = form.elements[n], caja = campo.closest('.campo'), err = caja.querySelector('.campo-err');
        var vacio = !campo.value.trim();
        err.hidden = !vacio;
        if (vacio) { caja.setAttribute('data-error', ''); campo.setAttribute('aria-invalid', 'true'); if (!primero) primero = campo; }
        else { caja.removeAttribute('data-error'); campo.removeAttribute('aria-invalid'); }
      });
      if (primero) { primero.focus(); return; }
      if (!numero) { estado.textContent = 'Falta configurar el número de WhatsApp.'; return; }
      var texto = 'Hola, soy ' + form.elements.nombre.value.trim() + '. ' + form.elements.mensaje.value.trim() +
        ' Contacto: ' + form.elements.contacto.value.trim();
      window.open('https://wa.me/' + numero + '?text=' + encodeURIComponent(texto), '_blank', 'noopener');
      estado.textContent = 'Listo. Se abrió WhatsApp con tu mensaje.';
    });
  }

  /* ---------- Menú móvil ---------- */
  var menu = document.querySelector('.menu');
  var menuBtn = document.querySelector('.menu-btn');
  if (menu && menuBtn) {
    var cerrar = function () {
      menu.classList.remove('abierto');
      menuBtn.setAttribute('aria-expanded', 'false');
    };
    menuBtn.addEventListener('click', function () {
      var abierto = menu.classList.toggle('abierto');
      menuBtn.setAttribute('aria-expanded', String(abierto));
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) cerrar();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('abierto')) {
        cerrar();
        menuBtn.focus();
      }
    });
  }

  /* ---------- Navbar: fondo más sólido al bajar y sección activa ---------- */
  var raiz = document.documentElement;
  /* ---------- Logo: siempre vuelve al inicio ----------
     Con el hero fijado por la animación, el navegador cree que #inicio ya está a la vista y no se mueve.
     Se salta directo arriba (sin recorrer toda la animación hacia atrás). */
  var logo = document.querySelector('.cabecera .marca');
  if (logo) logo.addEventListener('click', function (ev) {
    ev.preventDefault();
    ev.stopPropagation();   // si no, Lenis (anchors) también salta a #inicio, que con el hero fijado queda más abajo
    if (window.lenis) window.lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0);
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
  });

  /* ---------- Enlaces a #servicios (respaldo móvil / movimiento reducido): van directo a las cards ---------- */
  document.addEventListener('click', function (ev) {
    if (ev.defaultPrevented) return;
    var a = ev.target.closest && ev.target.closest('a[href="#servicios"]');
    var listaSrv = a && document.querySelector('#servicios .srv-lista');
    if (!listaSrv) return;
    ev.preventDefault();
    ev.stopPropagation();
    var navH = parseFloat(getComputedStyle(raiz).getPropertyValue('--nav-h')) || 64;
    var y = Math.max(0, Math.round(listaSrv.getBoundingClientRect().top + window.scrollY - navH - 16));
    if (window.lenis) window.lenis.scrollTo(y, { duration: 1.1 });
    else window.scrollTo({ top: y, behavior: 'smooth' });
  });

  /* Respaldo: si relato.js no llegó a marcar el hero como listo (error o sin GSAP), el texto igual aparece al cargar */
  window.addEventListener('load', function () { setTimeout(function () { raiz.classList.add('hero-listo'); }, 120); });

  var marcarScroll = function () { raiz.classList.toggle('con-scroll', window.scrollY > 24); };
  marcarScroll();
  window.addEventListener('scroll', marcarScroll, { passive: true });

  /* ---------- Riel centrado tipo dial en el navbar: la sección actual se clava al centro en verde lima ---------- */
  var cabIn = document.querySelector('.cabecera-in');
  var menuLista = document.querySelector('.cabecera .menu-lista');
  var enlacesMenu = menuLista ? Array.prototype.slice.call(menuLista.querySelectorAll('a[href^="#"]')) : [];
  if (cabIn && menu && menuLista && enlacesMenu.length) {
    var pill = document.createElement('li');
    pill.className = 'menu-pill';
    pill.setAttribute('aria-hidden', 'true');
    menuLista.insertBefore(pill, menuLista.firstChild);

    var seccionesMenu = enlacesMenu.map(function (a) { return document.querySelector(a.getAttribute('href')); });
    var secFin = document.getElementById('preguntas') || document.getElementById('contacto');
    var activoActual = -2, pillVisible = false, punteroEnMenu = false;
    var bloqueoIdx = null, bloqueoHasta = 0;

    function posicionarDial(idx, soloPastilla) {
      if (window.innerWidth < 900) {
        menuLista.style.removeProperty('--dial-x');
        return;
      }
      var xCentroBarra = cabIn.clientWidth / 2;
      var baseLista = menu.offsetLeft + menuLista.offsetLeft;
      if (idx >= 0 && enlacesMenu[idx]) {
        var li = enlacesMenu[idx].parentNode;
        var pillX = li.offsetLeft, pillW = li.offsetWidth;
        if (!pillVisible) {
          pill.classList.add('sin-trans');
          menuLista.style.setProperty('--pill-x', pillX + 'px');
          menuLista.style.setProperty('--pill-w', pillW + 'px');
          void pill.offsetWidth;
          pill.classList.remove('sin-trans');
        } else {
          menuLista.style.setProperty('--pill-x', pillX + 'px');
          menuLista.style.setProperty('--pill-w', pillW + 'px');
        }
        menuLista.style.setProperty('--pill-o', '1');
        pillVisible = true;
        if (!soloPastilla) {
          var xCentroItem = baseLista + pillX + pillW / 2;
          var dx = Math.round((xCentroBarra - xCentroItem) * 10) / 10;
          menuLista.style.setProperty('--dial-x', dx + 'px');
        }
      } else {
        menuLista.style.setProperty('--pill-o', '0');
        pillVisible = false;
        if (!soloPastilla) {
          var xCentroLista = baseLista + menuLista.offsetWidth / 2;
          var dxReposo = Math.round((xCentroBarra - xCentroLista) * 10) / 10;
          menuLista.style.setProperty('--dial-x', dxReposo + 'px');
        }
      }
    }

    function aplicarActivo(idx, forzarRiel) {
      if (idx !== activoActual) {
        activoActual = idx;
        menuLista.classList.toggle('en-seccion', idx >= 0);
        enlacesMenu.forEach(function (a, i) {
          if (i === idx) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      }
      posicionarDial(idx, punteroEnMenu && !forzarRiel);
    }

    function detectarSeccion(forzar) {
      var ahora = performance.now();
      if (bloqueoIdx !== null) {
        if (ahora < bloqueoHasta && (!window.lenis || window.lenis.isScrolling || ahora < bloqueoHasta - 950)) {
          if (forzar) posicionarDial(bloqueoIdx, false);
          return;
        }
        bloqueoIdx = null;
      }
      var umbral = window.innerHeight * 0.36;
      var idx = -1;
      if (!secFin || secFin.getBoundingClientRect().top > umbral) {
        for (var i = seccionesMenu.length - 1; i >= 0; i--) {
          var s = seccionesMenu[i];
          if (s && s.getBoundingClientRect().top <= umbral) { idx = i; break; }
        }
      }
      if (idx !== activoActual || forzar) aplicarActivo(idx, false);
    }

    menu.addEventListener('mouseenter', function () { punteroEnMenu = true; });
    menu.addEventListener('mouseleave', function () {
      punteroEnMenu = false;
      posicionarDial(activoActual, false);
    });

    document.addEventListener('click', function (ev) {
      var a = ev.target.closest && ev.target.closest('.cabecera .menu-lista a[href^="#"]');
      if (a) {
        var idx = enlacesMenu.indexOf(a);
        if (idx > -1) {
          bloqueoIdx = idx;
          bloqueoHasta = performance.now() + 1450;
          aplicarActivo(idx, true);
        }
        return;
      }
      if (ev.target.closest && ev.target.closest('.cabecera .marca')) {
        bloqueoIdx = -1;
        bloqueoHasta = performance.now() + 900;
        aplicarActivo(-1, true);
      }
    }, true);

    window.addEventListener('scroll', function () { detectarSeccion(false); }, { passive: true });
    window.addEventListener('resize', function () { detectarSeccion(true); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { detectarSeccion(true); });
    window.addEventListener('load', function () { detectarSeccion(true); });
    detectarSeccion(true);
  }

  /* ---------- Aparición suave de secciones ---------- */
  // Los encabezados (.seccion-cab) los anima GSAP (js/encabezados.js, hero.js y servicios.js): aquí no se repite su entrada
  var bloques = document.querySelectorAll('.proyecto, .paso, .factores, .faq, .contacto-panel');
  if ('IntersectionObserver' in window) {
    var obs = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (e.isIntersecting) {
          e.target.classList.add('a-la-vista');
          obs.unobserve(e.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    bloques.forEach(function (b) {
      b.classList.add('aparece');
      obs.observe(b);
    });
  }
})();
