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
    if (window.lenis) window.lenis.scrollTo(0, { immediate: true }); else window.scrollTo(0, 0);
    if (history.replaceState) history.replaceState(null, '', location.pathname + location.search);
  });

  /* Respaldo: si relato.js no llegó a marcar el hero como listo (error o sin GSAP), el texto igual aparece al cargar */
  window.addEventListener('load', function () { setTimeout(function () { raiz.classList.add('hero-listo'); }, 120); });

  var marcarScroll = function () { raiz.classList.toggle('con-scroll', window.scrollY > 24); };
  marcarScroll();
  window.addEventListener('scroll', marcarScroll, { passive: true });

  var enlacesMenu = Array.prototype.slice.call(document.querySelectorAll('.menu-lista a[href^="#"]'));
  if ('IntersectionObserver' in window && enlacesMenu.length) {
    var seccionActiva = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) {
        if (!e.isIntersecting) return;
        enlacesMenu.forEach(function (a) {
          if (a.getAttribute('href') === '#' + e.target.id) a.setAttribute('aria-current', 'true');
          else a.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    enlacesMenu.forEach(function (a) {
      var sec = document.querySelector(a.getAttribute('href'));
      if (sec) seccionActiva.observe(sec);
    });
    // Fuera de esas secciones (hero, recorrido, preguntas) no se marca ninguna.
    ['inicio', 'recorrido', 'preguntas', 'contacto'].forEach(function (id) {
      var sec = document.getElementById(id);
      if (!sec) return;
      new IntersectionObserver(function (entradas) {
        entradas.forEach(function (e) {
          if (e.isIntersecting) enlacesMenu.forEach(function (a) { a.removeAttribute('aria-current'); });
        });
      }, { rootMargin: '-45% 0px -50% 0px' }).observe(sec);
    });
  }

  /* ---------- Aparición suave de secciones ---------- */
  var bloques = document.querySelectorAll('.seccion-cab, .servicio, .proyecto, .paso, .factores, .faq, .contacto-panel');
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
