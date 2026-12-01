/* Servicios: tarjetas apiladas (cada una sube, queda fija y la de abajo se reduce y oscurece) y, al final, la pila se abre en fila tipo acordeón
   (una vez; luego queda como una sección normal de la página, sin pin ni transición que la cubra, y se elige qué tarjeta abrir). Cada tarjeta reproduce su demostración UNA vez cuando queda fija;
   el resultado queda visible. Sin bucles ni demostraciones simultáneas.
   Las demostraciones son las animaciones que ya existían, adaptadas a la tarjeta:
   · Sitios web y Apps: el Chrome del hero (constructora + almacén; agenda de la consulta), plano y escalado al ancho de la tarjeta.
   · SEO y Automatización: las pantallas del iPhone del relato (búsqueda en Google de Constructora KAI; asistente de WhatsApp).
   Con «reducir movimiento» cada demo queda directamente en su cuadro final. Lenis ya suaviza el scroll: aquí no se agrega inercia ni se limita la velocidad. */
(function () {
  'use strict';
  var gsap = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
  var tarjetas = Array.prototype.slice.call(document.querySelectorAll('.srv'));
  if (!tarjetas.length || !gsap || !ST) return;
  gsap.registerPlugin(ST);
  if (Split) gsap.registerPlugin(Split);
  var reducido = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var q = function (r, s) { return r.querySelector(s); };
  var qa = function (r, s) { return Array.prototype.slice.call(r.querySelectorAll(s)); };

  // Las tarjetas cambian de ancho al pasar a la fila o al expandirse: solo se reescalan las demos.
  // (Un «resize» falso de la ventana hacía que ScrollTrigger recalculara todo con pines activos y el hero quedaba en negro al volver arriba.)
  function reescalarDemos() { document.dispatchEvent(new Event('servicios:reescalar')); }

  /* =========================== Chrome del hero (plano) =========================== */
  var ESC = 1512 / 1024, TOPE = 42;   // solo la barra de navegación sobre la página
  function prepararChrome(d) {
    var cont = q(d, '.demo-chrome'), pc = q(d, '.hs-pc');
    function escalar() { var k = cont.clientWidth / 1512; pc.style.transform = 'scale(' + k + ')'; pc.style.height = Math.ceil(cont.clientHeight / k) + 'px'; pc.classList.add('proyectada'); }
    escalar();
    window.addEventListener('resize', escalar);
    document.addEventListener('servicios:reescalar', escalar);   // al cambiar el ancho de la tarjeta (fila, expandir, contraer)
    gsap.set(qa(d, '.hs-lienzo'), { scale: ESC });
    var cursor = q(d, '.hs-cursor'), clic = q(d, '.hs-clic');
    // con la pantalla más alta que la original, la página baja solo hasta que su borde inferior toca el de la ventana (sin franja vacía)
    function baja(lienzo, b) { var img = q(lienzo, 'img'); var alto = (+img.getAttribute('height')) * ESC; return Math.max(0, Math.min(b, Math.round(alto - (pc.offsetHeight - TOPE)))); }
    return {
      pc: pc, cursor: cursor, baja: baja,
      punto: function (x, y, baja) { return { x: x * ESC, y: TOPE + y * ESC - baja }; },
      ir: function (tl, p, t, dur) { tl.to(cursor, { x: p.x, y: p.y, duration: dur || 0.5, ease: 'power2.inOut' }, t); },
      pulsar: function (tl, p, t) {
        tl.to(cursor, { scale: 0.85, duration: 0.07, yoyo: true, repeat: 1, transformOrigin: '0 0' }, t)
          .fromTo(clic, { x: p.x, y: p.y, scale: 0, opacity: 0.8 }, { scale: 1.6, opacity: 0, duration: 0.4, ease: 'power2.out', immediateRender: false }, t);
      },
      modal: function (tl, m, t, sale) {
        tl.to(m, { autoAlpha: 1, duration: 0.2 }, t)
          .fromTo(m.firstElementChild, { scale: 0.95, y: 12 }, { scale: 1, y: 0, duration: 0.35, ease: 'power3.out', immediateRender: false }, t);
        if (sale != null) tl.to(m, { autoAlpha: 0, duration: 0.2 }, sale);
      }
    };
  }

  // Sitios web: la constructora (baja al formulario, se completa, estimación, solicitud enviada) y luego el almacén (agrega dos productos y compra)
  function demoWeb(d) {
    var c = prepararChrome(d);
    var pags = qa(d, '.hs-pag'), L = pags.map(function (p) { return q(p, '.hs-lienzo'); });
    var BAJA = [c.baja(L[0], 1400), c.baja(L[1], 520)];
    var url = q(d, '.hs-url');
    var m0 = q(d, '.hs-modal[data-m="0"]'), m1 = q(d, '.hs-modal[data-m="1"]'), est = q(d, '.hs-estimacion');
    function inicial() {
      gsap.set(L, { y: 0 }); gsap.set(pags[0], { opacity: 1 }); gsap.set(pags[1], { opacity: 0 });
      gsap.set(qa(d, '.hs-campo'), { clipPath: 'inset(0 100% 0 0)' });
      gsap.set(qa(d, '.hs-agregado'), { opacity: 0 });
      gsap.set(q(d, '.hs-carro'), { x: 0, xPercent: 105 });
      gsap.set([m0, m1, est], { autoAlpha: 0 });
      gsap.set(c.cursor, { x: 1040, y: 640, opacity: 0, scale: 1 });
    }
    inicial();
    var tl = gsap.timeline({ paused: true });
    tl.call(function () { url.textContent = 'constructorakai.cl'; }, null, 0.01)   // al repetir, vuelve a la constructora
      .to(L[0], { y: -BAJA[0], duration: 1.4, ease: 'power2.inOut' }, 0.5)
      .to(c.cursor, { opacity: 1, duration: 0.2 }, 1.8)
      .to(qa(pags[0], '.hs-campo'), { clipPath: 'inset(0 0% 0 0)', duration: 0.28, ease: 'steps(10)', stagger: 0.26 }, 2.0);
    var enviar = c.punto(158, 1406, BAJA[0]);
    c.ir(tl, enviar, 3.2, 0.55); c.pulsar(tl, enviar, 3.8);
    // estimación referencial antes de la solicitud formal
    var caja = est.firstElementChild;
    tl.to(est, { autoAlpha: 1, duration: 0.2 }, 3.95)
      .fromTo(caja, { scale: 0.95, y: 12 }, { scale: 1, y: 0, duration: 0.35, ease: 'power3.out', immediateRender: false }, 3.95)
      .fromTo(qa(est, '.hs-est-fila'), { autoAlpha: 0, x: -10 }, { autoAlpha: 1, x: 0, duration: 0.25, stagger: 0.18, ease: 'power2.out', immediateRender: false }, 4.15)
      .fromTo(qa(est, '.hs-est-total, .hs-est-nota, .hs-est-boton'), { autoAlpha: 0, y: 6 }, { autoAlpha: 1, y: 0, duration: 0.25, stagger: 0.12, ease: 'power2.out', immediateRender: false }, 4.95);
    var boton = q(est, '.hs-est-boton');
    var bx = boton.offsetWidth / 2, by = boton.offsetHeight / 2, e = boton;
    while (e && e !== c.pc) { bx += e.offsetLeft; by += e.offsetTop; e = e.offsetParent; }
    c.ir(tl, { x: bx, y: by }, 5.3, 0.5); c.pulsar(tl, { x: bx, y: by }, 5.85);
    tl.to(est, { autoAlpha: 0, duration: 0.2 }, 6.0);
    c.modal(tl, m0, 6.05, 7.5);
    // almacén
    // segundo sitio: cambia la dirección y entra la tienda (sin pestañas: solo la barra de navegación)
    tl.call(function () { url.textContent = 'buenvecino.cl'; }, null, 7.9)
      .to(pags[0], { opacity: 0, duration: 0.3 }, 7.9).fromTo(pags[1], { opacity: 0 }, { opacity: 1, duration: 0.3, immediateRender: false }, 7.9)
      .to(L[1], { y: -BAJA[1], duration: 1.0, ease: 'power2.inOut' }, 8.4);
    var a1 = c.punto(112, 834, BAJA[1]), a2 = c.punto(349, 834, BAJA[1]);
    c.ir(tl, a1, 9.4, 0.45); c.pulsar(tl, a1, 9.9); tl.to(q(d, '.hs-agr-1'), { opacity: 1, duration: 0.12 }, 9.95);
    c.ir(tl, a2, 10.1, 0.4); c.pulsar(tl, a2, 10.55); tl.to(q(d, '.hs-agr-2'), { opacity: 1, duration: 0.12 }, 10.6);
    tl.to(q(d, '.hs-carro'), { xPercent: 0, duration: 0.45, ease: 'power3.out' }, 10.8);
    var pagar = { x: 1512 - 215, y: TOPE + 324 };
    c.ir(tl, pagar, 11.3, 0.5); c.pulsar(tl, pagar, 11.85);
    c.modal(tl, m1, 12.0);                                     // la compra confirmada queda a la vista
    tl.to(c.cursor, { opacity: 0, duration: 0.3 }, 12.4);
    tl.hitos = [4.0, 6.1, 12.05];
    return tl;
  }

  // Apps: 7 s de interacción en aplicación web (notebook) + 6 s en modelo de iPhone responsivo (total ~13 s, igual que Sitios web)
  function demoApps(d) {
    var c = prepararChrome(d);
    var nb = q(d, '.nb'), movil = q(d, '.apps-movil');
    var L = q(d, '.hs-lienzo'), m2 = q(d, '.hs-modal[data-m="2"]'), BAJA = c.baja(L, 1080);
    gsap.set(q(d, '.hs-pag'), { opacity: 1 });
    gsap.set(L, { y: 0 }); gsap.set(qa(d, '.hs-sel'), { opacity: 0 }); gsap.set(m2, { autoAlpha: 0 });
    gsap.set(c.cursor, { x: 1040, y: 640, opacity: 0, scale: 1 });
    if (movil) gsap.set(movil, { autoAlpha: 0, y: 26, scale: 0.92 });

    var tl = gsap.timeline({ paused: true });
    // --- Parte 1 (0.0 s → 7.0 s): Aplicación web en el notebook ---
    tl.to(L, { y: -BAJA, duration: 1.35, ease: 'power2.inOut' }, 0.45)
      .to(c.cursor, { opacity: 1, duration: 0.25 }, 1.75);
    var s1 = c.punto(195, 882, BAJA), d19 = c.punto(511, 949, BAJA), h1030 = c.punto(837, 870, BAJA), conf = c.punto(838, 974, BAJA);
    c.ir(tl, s1, 2.0, 0.55); c.pulsar(tl, s1, 2.6); tl.to(q(d, '.hs-sel--chip'), { opacity: 1, duration: 0.16 }, 2.66);
    c.ir(tl, d19, 2.95, 0.55); c.pulsar(tl, d19, 3.55); tl.to(q(d, '.hs-sel--dia'), { opacity: 1, duration: 0.16 }, 3.62);
    c.ir(tl, h1030, 3.9, 0.55); c.pulsar(tl, h1030, 4.5); tl.to(q(d, '.hs-sel--hora'), { opacity: 1, duration: 0.16 }, 4.56);
    c.ir(tl, conf, 4.85, 0.55); c.pulsar(tl, conf, 5.45);
    c.modal(tl, m2, 5.6);
    tl.to(c.cursor, { opacity: 0, duration: 0.25 }, 6.15);

    // --- Parte 2 (7.0 s → 13.0 s): Misma app en modelo de iPhone responsivo ---
    if (movil) {
      var chip = q(movil, '.app-chip--1'), dia = q(movil, '.app-dia--19'), hora = q(movil, '.app-hora--1030');
      var btn = q(movil, '.app-ios-btn'), ok = q(movil, '.app-ios-ok'), okBox = q(movil, '.app-ok-box'), push = q(movil, '.app-push');
      tl.to(nb, { opacity: 0.14, scale: 0.93, duration: 0.55, ease: 'power2.inOut' }, 6.95)
        .fromTo(movil, { autoAlpha: 0, y: 26, scale: 0.92 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.65, ease: 'power3.out' }, 7.05)
        // Selecciona servicio en móvil (paleta original Kinesiología Vital → petróleo clínico #357481)
        .to(chip, { scale: 0.94, duration: 0.08, yoyo: true, repeat: 1 }, 8.05)
        .to(chip, { backgroundColor: '#357481', borderColor: '#2d6571', color: '#ffffff', duration: 0.18 }, 8.1)
        // Selecciona día Jue 19
        .to(dia, { scale: 0.94, duration: 0.08, yoyo: true, repeat: 1 }, 8.9)
        .to(dia, { backgroundColor: '#357481', borderColor: '#2d6571', color: '#ffffff', duration: 0.18 }, 8.95)
        // Selecciona hora 10:30
        .to(hora, { scale: 0.94, duration: 0.08, yoyo: true, repeat: 1 }, 9.75)
        .to(hora, { backgroundColor: '#357481', borderColor: '#2d6571', color: '#ffffff', duration: 0.18 }, 9.8)
        // Confirma hora en la app móvil
        .to(btn, { scale: 0.95, duration: 0.09, yoyo: true, repeat: 1 }, 10.65)
        .fromTo(ok, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25 }, 10.85)
        .fromTo(okBox, { scale: 0.9, y: 12 }, { scale: 1, y: 0, duration: 0.35, ease: 'power3.out' }, 10.85)
        // Notificación push iOS confirmando recordatorio
        .fromTo(push, { autoAlpha: 0, yPercent: -120 }, { autoAlpha: 1, yPercent: 0, duration: 0.42, ease: 'power3.out' }, 11.45)
        .to({}, { duration: 0.01 }, 12.7);
    }

    tl.hitos = [2.6, 5.65, 11.45];
    return tl;
  }

  /* =========================== iPhone del relato (utilidades copiadas de relato.js) =========================== */
  function crearTeclado(pantalla, cfg) {
    var teclado = document.createElement('div');
    teclado.className = 'rp-teclado'; teclado.setAttribute('aria-hidden', 'true');
    var qt = document.createElement('div'); qt.className = 'rp-qt';
    cfg.sug.forEach(function (txt) { var s = document.createElement('span'); s.textContent = txt; qt.appendChild(s); });
    teclado.appendChild(qt);
    function especial(clase, txt) { var e = document.createElement('span'); e.className = clase; e.textContent = txt; return e; }
    ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'].forEach(function (fila, k) {
      var grupo = document.createElement('div'); grupo.className = 'rp-teclado-fila';
      if (k === 2) grupo.appendChild(especial('rp-tecla-esp', '⇧'));
      Array.from(fila).forEach(function (letra) {
        var tecla = document.createElement('span'); tecla.className = 'rp-tecla'; tecla.dataset.letra = letra; tecla.textContent = letra.toUpperCase(); grupo.appendChild(tecla);
      });
      if (k === 2) grupo.appendChild(especial('rp-tecla-esp rp-borrar', '⌫'));
      teclado.appendChild(grupo);
    });
    var inferior = document.createElement('div'); inferior.className = 'rp-teclado-fila rp-teclado-inferior';
    inferior.innerHTML = '<span class="rp-tecla-esp">123</span><span class="rp-tecla-esp">☺</span><span class="rp-espacio" data-letra=" ">espacio</span><span class="rp-ret">' + cfg.ret + '</span>';
    teclado.appendChild(inferior);
    pantalla.appendChild(teclado);
  }
  function utilidades(tl) {
    var semillaT = 11;
    function azarT() { semillaT = (semillaT * 9301 + 49297) % 233280; return semillaT / 233280; }
    function teclaDe(teclado, ch) {
      var c = ch.toLowerCase(), base = c === 'ñ' ? c : c.normalize('NFD').replace(/[̀-ͯ]/g, '');
      return /^[a-zñ]$/.test(base) ? teclado.querySelector('[data-letra="' + base + '"]') : null;
    }
    function escribir(el, inicio, dur, opc) {
      if (!el) return { fin: inicio, toque: inicio };
      var pantalla = el.closest('.relato-pantalla'), teclado = pantalla && pantalla.querySelector('.rp-teclado');
      opc = opc || {};
      if (!Split || !teclado) {
        tl.fromTo(el, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.2 }, inicio);
        return { fin: inicio + dur, toque: inicio + dur };
      }
      var sp = Split.create(el, { type: 'words, chars', charsClass: 'rp-c' });
      var chars = sp.chars, n = chars.length, i;
      var parcial = opc.parcial != null ? Math.min(opc.parcial, n) : n;
      var pesos = [], total = 0;
      for (i = 0; i < parcial; i++) { var w = 0.65 + azarT() * 0.9; if (i > 0 && chars[i].parentNode !== chars[i - 1].parentNode) w += 0.55; pesos.push(w); total += w; }
      var T0 = inicio + 0.14, disp = Math.max(0.1, dur - 0.14), acum = 0, tt = [];
      for (i = 0; i < parcial; i++) { tt.push(T0 + acum / total * disp); acum += pesos[i]; }
      var fin = tt[parcial - 1], espacio = teclado.querySelector('[data-letra=" "]');
      var completa = !!opc.parcial && parcial < n, toqueSug = completa ? fin + 0.3 : fin;
      var tOculta = completa ? toqueSug + 0.12 : fin + 0.2;
      function toque(tecla, t) {
        if (!tecla) return;
        tl.fromTo(tecla, { backgroundColor: '#ffffff', '--p': 0 }, { backgroundColor: '#aab2bd', '--p': 1, duration: 0.025, ease: 'none', immediateRender: false }, t)
          .to(tecla, { backgroundColor: '#ffffff', '--p': 0, duration: 0.07, ease: 'power1.out' }, t + 0.03);
      }
      tl.fromTo(teclado, { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.2, ease: 'power3.out', immediateRender: false }, inicio)
        .to(teclado, { autoAlpha: 0, yPercent: 100, duration: 0.18, ease: 'power2.in' }, tOculta);
      var campo = pantalla.querySelector('.rp-envio');
      if (campo) {
        tl.fromTo(campo, { y: 0 }, { y: function () { return -teclado.offsetHeight; }, duration: 0.2, ease: 'power3.out', immediateRender: false }, inicio)
          .to(campo, { y: 0, duration: 0.18, ease: 'power2.in' }, tOculta);
      }
      for (i = 0; i < n; i++) {
        var ch = chars[i], t = i < parcial ? tt[i] : toqueSug;
        tl.fromTo(ch, { autoAlpha: 0, '--c': 0 }, { autoAlpha: 1, '--c': (i < parcial || i === n - 1) ? 1 : 0, duration: 0.001, ease: 'none' }, t);
        if (i < parcial) {
          toque(teclaDe(teclado, ch.textContent), t - 0.015);
          if (i > 0 && ch.parentNode !== chars[i - 1].parentNode) toque(espacio, t - 0.06);
          if (i < parcial - 1) tl.to(ch, { '--c': 0, duration: 0.001, ease: 'none' }, tt[i + 1]);
        }
      }
      tl.to(chars[n - 1], { '--c': 0, duration: 0.001, ease: 'none' }, tOculta);
      if (completa && parcial - 1 >= 0) tl.to(chars[parcial - 1], { '--c': 0, duration: 0.001, ease: 'none' }, toqueSug);
      var mic = pantalla.querySelector('.rp-bar-mic'), equis = pantalla.querySelector('.rp-bar-x');
      if (mic && equis) {
        tl.fromTo(mic, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.05, immediateRender: false }, tt[0] + 0.02)
          .fromTo(equis, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05, immediateRender: false }, tt[0] + 0.02);
      }
      var sug = opc.sug && pantalla.querySelector('.rp-sug');
      if (sug) {
        var fila = sug.querySelector('.rp-sug-fila');
        tl.fromTo(sug, { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.14, ease: 'power3.out', immediateRender: false }, tt[Math.min(3, parcial - 1)]);
        tl.fromTo(fila, { backgroundColor: 'rgba(0,0,0,0)' }, { backgroundColor: 'rgba(0,0,0,.07)', duration: 0.05, immediateRender: false }, toqueSug - 0.05)
          .to(sug, { autoAlpha: 0, duration: 0.1, ease: 'power1.in' }, toqueSug + 0.08);
      }
      return { fin: fin, toque: toqueSug };
    }
    function aparecer(el, inicio, desde, dur) {
      if (!el) return;
      var origen = { autoAlpha: 0 }; for (var k in desde) origen[k] = desde[k];
      tl.fromTo(el, origen, { autoAlpha: 1, x: 0, y: 0, yPercent: 0, scale: 1, duration: dur || 0.18, ease: 'power3.out' }, inicio);
    }
    function tocar(el, t) {
      if (!el) return;
      tl.to(el, { scale: 0.95, duration: 0.05, ease: 'power2.out' }, t).to(el, { scale: 1, duration: 0.08, ease: 'power2.out' }, t + 0.05);
    }
    return { escribir: escribir, aparecer: aparecer, tocar: tocar };
  }

  // SEO: 1) Google Search (Constructora KAI) → 2) Google Maps (pin, ficha y trazado de ruta) → 3) Google Business (5 estrellas, reseña y respuesta del dueño)
  function demoSeo(d) {
    var p0 = q(d, '.relato-pantalla[data-pantalla="0"]');
    var p1 = q(d, '.relato-pantalla[data-pantalla="1"]');
    var p2 = q(d, '.relato-pantalla[data-pantalla="2"]');
    crearTeclado(p0, { ret: 'buscar', sug: ['“cu”', 'Curicó', 'cuando'] });
    if (p2) crearTeclado(p2, { ret: 'listo', sug: ['“atención”', 'excelente', 'recomendado'] });
    var tl = gsap.timeline({ paused: true }), u = utilidades(tl), t = 0.25;

    // Pantalla 0: Google Search
    gsap.set(p0, { autoAlpha: 1 });
    if (p1) gsap.set(p1, { autoAlpha: 0 });
    if (p2) gsap.set(p2, { autoAlpha: 0 });
    var r0 = u.escribir(q(p0, '.rp-escribe'), t, 1.35, { parcial: 18, sug: true });
    u.aparecer(q(p0, '.rp-resultados'), r0.toque + 0.22, { y: 8 }, 0.32);
    var tuyo = q(p0, '.rp-fila--tuyo');
    if (tuyo) {
      tl.fromTo(tuyo, { backgroundColor: 'rgba(74,99,120,0)' }, { backgroundColor: 'rgba(74,99,120,.16)', duration: 0.12 }, r0.toque + 1.05);
      u.tocar(tuyo, r0.toque + 1.0);
    }
    // Notificación 1 en el panel del negocio: nueva visita desde Google
    u.aparecer(q(d, '.seo-notif--1'), r0.toque + 1.15, { y: 12, scale: 0.96 }, 0.35);

    // Pantalla 1: Google Maps (ruta)
    var tMaps = r0.toque + 1.85;
    if (p1) {
      tl.to(p0, { autoAlpha: 0, duration: 0.22, ease: 'power1.in' }, tMaps)
        .fromTo(p1, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'power2.out' }, tMaps + 0.08);
      var pin = q(p1, '.rp-pin'), ficha = q(p1, '.rp-ficha'), btn = q(p1, '.rp-boton');
      var panel = q(p1, '.rp-ruta-panel'), trazos = qa(p1, '.rp-ruta-linea'), origen = q(p1, '.rp-ruta-origen');
      var b = tMaps + 0.35;
      tl.fromTo(pin, { autoAlpha: 0, y: -18 }, { autoAlpha: 1, y: 0, duration: 0.28, ease: 'back.out(1.4)' }, b)
        .fromTo(ficha, { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.3, ease: 'power2.out' }, b + 0.25)
        .to(btn, { scale: 0.94, duration: 0.08, yoyo: true, repeat: 1 }, b + 1.05)
        .to(ficha, { autoAlpha: 0, yPercent: 80, duration: 0.18 }, b + 1.2)
        .fromTo(panel, { autoAlpha: 0, yPercent: 35 }, { autoAlpha: 1, yPercent: 0, duration: 0.28, ease: 'power2.out' }, b + 1.25)
        .fromTo(trazos, { autoAlpha: 1, strokeDasharray: 300, strokeDashoffset: 300 }, { strokeDashoffset: 0, duration: 0.65, ease: 'power2.inOut' }, b + 1.24)
        .fromTo(origen, { autoAlpha: 0, scale: 0.5, transformOrigin: 'center' }, { autoAlpha: 1, scale: 1, duration: 0.2 }, b + 1.25);
      // Notificación 2 en el panel del negocio: solicitud de ruta en Google Maps
      u.aparecer(q(d, '.seo-notif--2'), b + 1.35, { y: 12, scale: 0.96 }, 0.35);
    }

    // Pantalla 2: Google Business Profile (comentarios y 5 estrellas + respuesta del dueño)
    var tGbp = tMaps + 2.75;
    if (p2) {
      tl.to(p1 || p0, { autoAlpha: 0, duration: 0.22, ease: 'power1.in' }, tGbp)
        .fromTo(p2, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.25, ease: 'power2.out' }, tGbp + 0.08);
      var estrellas = qa(p2, '.rp-estrellas-in i');
      var g = tGbp + 0.45;
      tl.fromTo(estrellas, { color: '#d8d2c6' }, { color: '#e0a93b', duration: 0.05, stagger: 0.07 }, g)
        .fromTo(estrellas, { scale: 1 }, { scale: 1.28, duration: 0.05, stagger: 0.07, yoyo: true, repeat: 1, ease: 'power2.out' }, g);
      var r2 = u.escribir(q(p2, '.rp-campo .rp-escribe'), g + 0.45, 1.05, {});
      u.tocar(q(p2, '.rp-boton--publicar'), r2.fin + 0.22);
      u.aparecer(q(p2, '.rp-respuesta-dueno'), r2.fin + 0.52, { y: 18 }, 0.38);
      // Notificación 3 en el panel del negocio: nueva reseña 5 estrellas respondida
      u.aparecer(q(d, '.seo-notif--3'), r2.fin + 0.4, { y: 12, scale: 0.96 }, 0.38);
      tl.to({}, { duration: 0.75 }, r2.fin + 0.95);
    }

    tl.hitos = [r0.toque + 0.35, tMaps + 0.6, tGbp + 0.5];
    return tl;
  }

  // Automatización: Teléfono (cliente en WhatsApp) + Tablet del dueño (WhatsApp Business sincronizado)
  function demoAuto(d) {
    var p = q(d, '.relato-pantalla');
    crearTeclado(p, { ret: 'enviar', sug: ['“hora”', 'hora', 'horas'] });
    var tl = gsap.timeline({ paused: true }), u = utilidades(tl), t = 0.3;
    var telefono = q(d, '.demo-movil'), portada = q(d, '.srv-auto-portada'), ipad = q(d, '.demo-ipad');
    var anguloPortada = { transformPerspective: 1000, xPercent: 4, yPercent: -1, scale: 0.92, rotationY: -12, rotationZ: 4 };
    if (!reducido) {
      gsap.set(telefono, anguloPortada);
      if (ipad) gsap.set(ipad, { opacity: 0.85, x: 18, scale: 0.96 });
      tl.fromTo(telefono, anguloPortada,
        { xPercent: 0, yPercent: 0, scale: 1, rotationY: 0, rotationZ: 0, duration: 0.68, ease: 'power2.inOut' }, 0)
        .fromTo(portada, { opacity: 1 }, { opacity: 0, duration: 0.27, ease: 'power2.out' }, 0.28);
      if (ipad) tl.to(ipad, { opacity: 1, x: 0, scale: 1, duration: 0.68, ease: 'power2.out' }, 0.12);
      t = 0.66;
    } else if (portada) {
      gsap.set(portada, { opacity: 0 });
    }
    var texto = q(p, '.rp-envio .rp-escribe');
    var r = u.escribir(texto, t, 1.7, {});
    var tEnvio = r.fin + 0.28;
    u.tocar(q(p, '.rp-envio-boton'), tEnvio);
    if (texto) tl.to(texto, { autoAlpha: 0, duration: 0.01 }, tEnvio + 0.04);
    u.aparecer(q(p, '.rp-enviado'), tEnvio + 0.04, { scale: 0.86, y: 6 }, 0.18);
    var tics = q(p, '.rp-enviado .rp-ticks');
    if (tics) tl.fromTo(tics, { color: '#9a9a9a' }, { color: '#34b7f1', duration: 0.06 }, tEnvio + 0.38);

    // Sincronización en la tablet del dueño: entra el chat de Camila y se abre la conversación
    if (ipad) {
      var hueco = q(ipad, '.rpa-wa-hueco'), abierto = q(ipad, '.rpa-wa-abierto');
      if (hueco) tl.to(hueco, { gridTemplateRows: '1fr', duration: 0.35, ease: 'power2.out' }, tEnvio + 0.25);
      if (abierto) tl.fromTo(abierto, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.28, ease: 'power2.out' }, tEnvio + 0.45);
      u.aparecer(q(ipad, '.rpa-wa-in-1'), tEnvio + 0.55, { y: 8 }, 0.24);
    }

    var sub = q(p, '.rp-wa-sub-a'), escr = q(p, '.rp-wa-sub-b');
    function escribiendo(desde, hasta) {
      if (!sub || !escr) return;
      tl.fromTo(sub, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.06, immediateRender: false }, desde)
        .fromTo(escr, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06, immediateRender: false }, desde)
        .to(escr, { autoAlpha: 0, duration: 0.05 }, hasta - 0.02)
        .to(sub, { autoAlpha: 1, duration: 0.05 }, hasta - 0.02);
    }
    var chat = q(p, '.rp-chat'), hijos = chat ? Array.prototype.slice.call(chat.children) : [];
    function desplazar(el, t2) {
      if (!chat || !el) return;
      tl.to(hijos, { y: function () { return -Math.max(0, el.offsetTop + el.offsetHeight + 14 - chat.clientHeight); }, duration: 0.3, ease: 'power2.out' }, t2);
    }
    var tBot1 = tEnvio + 1.3;
    escribiendo(tEnvio + 0.55, tBot1);
    u.aparecer(q(p, '.rp-bot-1'), tBot1, { y: 6, scale: 0.96 }, 0.22);
    u.aparecer(q(p, '.rp-bot-opciones'), tBot1 + 0.25, { y: 6 }, 0.22);
    desplazar(q(p, '.rp-bot-opciones'), tBot1 + 0.3);
    if (ipad) u.aparecer(q(ipad, '.rpa-wa-out-1'), tBot1 + 0.15, { y: 8 }, 0.24);

    var op = q(p, '.rp-bot-op'), tElige = tBot1 + 1.25;
    if (op) { u.tocar(op, tElige); tl.fromTo(op, { backgroundColor: '#25382b', color: '#f2f8f3' }, { backgroundColor: '#93c02f', color: '#0b110d', duration: 0.1, immediateRender: false }, tElige + 0.02); }
    u.aparecer(q(p, '.rp-enviado-2'), tElige + 0.25, { scale: 0.86, y: 6 }, 0.18);
    desplazar(q(p, '.rp-enviado-2'), tElige + 0.27);
    var tics2 = q(p, '.rp-enviado-2 .rp-ticks');
    if (tics2) tl.fromTo(tics2, { color: '#9a9a9a' }, { color: '#34b7f1', duration: 0.06 }, tElige + 0.5);
    if (ipad) u.aparecer(q(ipad, '.rpa-wa-in-2'), tElige + 0.35, { y: 8 }, 0.22);

    var tBot2 = tElige + 1.3;
    escribiendo(tElige + 0.65, tBot2);
    u.aparecer(q(p, '.rp-bot-2'), tBot2, { y: 6, scale: 0.96 }, 0.22);
    desplazar(q(p, '.rp-bot-2'), tBot2 + 0.05);
    if (ipad) u.aparecer(q(ipad, '.rpa-wa-out-2'), tBot2 + 0.18, { y: 8 }, 0.26);

    tl.hitos = [tBot1, tBot2];
    return tl;
  }

  var DEMOS = { web: demoWeb, apps: demoApps, seo: demoSeo, auto: demoAuto };

  /* =========================== Orquestación: apilado + acordeón =========================== */
  var lista = document.querySelector('[data-cartas]');
  var cartas = qa(lista, '.carta');
  var srvs = cartas.map(function (c) { return q(c, '.srv'); });

  // Logos originales oficiales (sin fondo ni nombre) correspondientes a cada servicio
  var LOGOS_SRV = {
    web: [{ s: 'google.svg' }, { s: 'chrome.svg' }, { s: 'google-maps.svg' }, { s: 'whatsapp.svg' }],
    apps: [{ s: 'app-store.svg' }, { s: 'google-play.svg' }, { s: 'android.svg' }, { s: 'chrome.svg' }],
    seo: [{ s: 'google.svg' }, { s: 'google-maps.svg' }, { s: 'gbp.svg' }, { s: 'chatgpt.svg', inv: true }, { s: 'claude.svg' }, { s: 'gemini.svg' }],
    auto: [{ s: 'whatsapp.svg' }, { s: 'google-calendar.svg' }, { s: 'gmail.svg' }, { s: 'chatgpt.svg', inv: true }, { s: 'claude.svg' }, { s: 'gemini.svg' }]
  };
  srvs.forEach(function (t) {
    var k = t.getAttribute('data-srv'), txt = q(t, '.srv-txt'), listaLg = LOGOS_SRV[k];
    if (!txt || !listaLg || q(txt, '.srv-logos')) return;
    var wrap = document.createElement('div');
    wrap.className = 'srv-logos';
    wrap.setAttribute('aria-hidden', 'true');
    wrap.innerHTML = listaLg.map(function (lg) {
      return '<span class="srv-logo' + (lg.inv ? ' srv-logo--inv' : '') + '"><img src="assets/img/logos/' + lg.s + '" alt="" loading="lazy" decoding="async"></span>';
    }).join('');
    txt.appendChild(wrap);
  });

  // Cada demo con su «Lo que ganas» (3 hitos uniformes), logos y luz del separador.
  // Todas se extienden/normalizan exactamente a la misma duración natural de «Sitios web a medida» (srvs[0]).
  var durWeb = 0;
  var lineas = srvs.map(function (t, idxSrv) {
    var fab = DEMOS[t.getAttribute('data-srv')], demo = q(t, '.srv-demo');
    if (!fab || !demo) return null;
    var linea = fab(demo);
    var ganas = qa(t, '.srv-gana li'), logos = qa(t, '.srv-logo'), luz = q(t, '.srv-sep-luz'), punto = q(t, '.srv-sep-punto'), sep = q(t, '.srv-sep');
    if (logos.length) {
      linea.fromTo(logos, { opacity: 0, y: 10, scale: 0.78 }, { opacity: 1, y: 0, scale: 1, duration: 0.42, stagger: 0.08, ease: 'power2.out' }, 0.25);
    }
    var D0 = Math.max(linea.duration(), 0.1);
    var hitos = (linea.hitos || []).slice();
    // Asegura 3 hitos de descripción para que todas las tarjetas tengan el mismo ritmo narrativo
    while (hitos.length < ganas.length) {
      var frac = (hitos.length + 1) / (ganas.length + 0.35);
      hitos.push(Math.min(D0 * 0.9, D0 * frac));
    }
    ganas.forEach(function (g, i) {
      linea.fromTo(g, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out' }, hitos[i] != null ? hitos[i] : D0 * 0.8);
    });
    var D = linea.duration();
    if (luz) linea.fromTo(luz, { scaleY: 0 }, { scaleY: 1, duration: D, ease: 'none' }, 0);
    if (punto && sep) {
      linea.fromTo(punto, { opacity: 0, y: 0 }, { opacity: 1, duration: 0.2 }, 0)
        .to(punto, { y: function () { return sep.clientHeight; }, duration: D, ease: 'none' }, 0)
        .to(punto, { opacity: 0, duration: 0.3 }, D);
    }
    D = linea.duration();
    if (idxSrv === 0) durWeb = Math.max(D, 12);
    else if (durWeb > 0 && D > 0) linea.timeScale(D / durWeb);
    return linea;
  });
  if (!durWeb) durWeb = 13.5;
  if (reducido) { lineas.forEach(function (l) { if (l) l.progress(1); }); return; }   // sin movimiento: resultados a la vista, sin apilado

  // Una demo a la vez: si llega la siguiente tarjeta, la anterior salta a su resultado
  var actual = null;
  function jugar(i) {
    var l = lineas[i];
    if (!l || l.jugada) return;
    l.jugada = true;
    if (actual && actual !== l && actual.progress() < 1) actual.progress(1);
    actual = l; l.play();
  }

  var mm = gsap.matchMedia();

  // Pantallas angostas: lista normal; cada demo corre al entrar su tarjeta
  mm.add('(max-width: 899px)', function () {
    cartas.forEach(function (c, i) { ST.create({ trigger: c, start: 'top 70%', once: true, onEnter: function () { jugar(i); } }); });
  });

  mm.add('(min-width: 900px)', function () {
    var N = cartas.length, triggers = [], creados = [];

    /* ---------- Preparación de tiras, botones cerrar y medidas del acordeón ---------- */
    lista.classList.add('cartas--escena');
    var FOTOS_FINALES = {
      web: 'assets/img/srv-foto-web.jpg?v=6',
      apps: 'assets/img/srv-foto-apps.jpg?v=7',
      seo: 'assets/img/srv-foto-seo.jpg?v=5',
      auto: 'assets/img/srv-foto-auto.jpg?v=6'
    };
    var tira = [], boton = [], cuerpo = [], cerrarBtn = [];
    srvs.forEach(function (s, i) {
      cuerpo[i] = qa(s, '.srv-txt, .srv-sep, .srv-demo');
      var h3 = q(s, 'h3'), ico = q(s, '.srv-ico');
      var tr = document.createElement('div'); tr.className = 'carta-tira'; tr.setAttribute('aria-hidden', 'true');
      if (ico) tr.appendChild(ico.cloneNode(true));
      var tv = document.createElement('p'); tv.className = 'carta-tira-t'; tv.textContent = h3.textContent; tr.appendChild(tv);
      var bt = document.createElement('button'); bt.type = 'button'; bt.className = 'carta-abrir';
      bt.setAttribute('aria-label', 'Ver ' + h3.textContent); bt.setAttribute('aria-expanded', i === 0 ? 'true' : 'false');
      s.appendChild(tr); s.appendChild(bt);
      tira[i] = tr; boton[i] = bt; creados.push(tr, bt);

      var kFoto = s.getAttribute('data-srv'), demoEl = q(s, '.srv-demo');
      if (kFoto && FOTOS_FINALES[kFoto] && demoEl) {
        s.classList.add('srv--con-foto');
        var fp = document.createElement('div');
        fp.className = 'srv-foto-panel'; fp.setAttribute('aria-hidden', 'true');
        fp.innerHTML = '<img src="' + FOTOS_FINALES[kFoto] + '" alt="" loading="lazy" decoding="async">';
        demoEl.appendChild(fp); creados.push(fp);
      }

      var pl = document.createElement('button');
      pl.type = 'button'; pl.className = 'srv-play';
      pl.setAttribute('aria-label', 'Reproducir animación de ' + (h3 ? h3.textContent : 'este servicio'));
      pl.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#ico-reproducir"/></svg><span>Reproducir animación</span>';
      s.appendChild(pl); creados.push(pl);

      var cx = document.createElement('button');
      cx.type = 'button'; cx.className = 'srv-cerrar';
      cx.setAttribute('aria-label', 'Cerrar la animación de ' + (h3 ? h3.textContent : 'este servicio'));
      cx.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><use href="#ico-cerrar"/></svg>';
      s.appendChild(cx); creados.push(cx); cerrarBtn[i] = cx;
    });
    gsap.set(tira, { opacity: 0 });

    // Distancia desde el borde superior de la pantalla a la que queda fija la tarjeta durante el escenario
    function margenPin() {
      var navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64;
      return Math.max(navH + 10, Math.round((window.innerHeight - lista.offsetHeight) * 0.52));
    }
    var W = 0, S = 0, Wo = 0;
    function medir() {
      // La lista sube hasta quedar justo donde se fija cuando la órbita termina de esfumarse: así la primera tarjeta ya está en su lugar, sin subir ni dejar un tramo vacío
      lista.style.marginTop = -(window.innerHeight - margenPin()) + 'px';
      W = lista.clientWidth;
      S = Math.max(72, Math.min(96, Math.round(W * 0.068)));
      Wo = W - (N - 1) * S;
      lista.style.setProperty('--fila-s', S + 'px');
      lista.style.setProperty('--fila-wo', Wo + 'px');
    }
    // x de la tarjeta i con la k abierta: las anteriores, tiras a la izquierda; las siguientes, a la derecha de la abierta
    function destino(i, k) { return i <= k ? i * S : (i - 1) * S + Wo; }
    medir();

    var reproducida = false, activa = 0, lista_ = false, tweens = [], terminada = false;

    function marcarAbierta(k) {
      srvs.forEach(function (s, i) { s.classList.toggle('srv--abierta', i === k); });
    }
    function enFila(si) {
      if (si === lista.classList.contains('cartas--fila')) return;
      lista.classList.toggle('cartas--fila', si);
      if (si) marcarAbierta(activa);
      else srvs.forEach(function (s) { s.classList.remove('srv--abierta'); });
      requestAnimationFrame(reescalarDemos);
    }

    /* ---------- Escenario ÚNICO pineado (tlMaster): las 4 tarjetas viven superpuestas en el mismo cuadro (sin sticky).
       Secuencia estricta e irrompible:
         1) Tarjeta 1 completa (100 %) → sube Tarjeta 2 encima (Tarjeta 1 queda pegada atrás)
         2) Tarjeta 2 completa (100 %) → sube Tarjeta 3 encima (Tarjetas 1 y 2 quedan pegadas atrás)
         3) Tarjeta 3 completa (100 %) → sube Tarjeta 4 encima (Tarjetas 1, 2 y 3 quedan pegadas atrás)
         4) Tarjeta 4 completa (100 %) → AHÍ MISMO en la misma pantalla pineada se agrupan las 4 en fila acordeón
         5) Respiro final con el acordeón ordenado y legible a pantalla completa antes de pasar a Proyectos ---------- */
    srvs.forEach(function (s, i) {
      gsap.set(s, { x: 0, y: 0, yPercent: i === 0 ? 0 : 112, scale: 1, '--vela': i === 0 ? 0 : 0.78 });
    });

    var todo = [].concat.apply([], cuerpo);
    var tlMaster = gsap.timeline({ paused: true });
    tlMaster.fromTo(lista, { opacity: 0 }, { opacity: 1, duration: 1, ease: 'power1.out' }, 0);   // en su lugar, sin moverse: la órbita ya se esfumó
    var cursorT = 0, inicioT = [];

    for (var i = 0; i < N; i++) {
      inicioT[i] = cursorT;   // la tarjeta i ya está arriba y empieza su demo
      var l = lineas[i];
      if (l) {
        l.paused(false);
        tlMaster.add(l, cursorT);
        // En GSAP 3, totalDuration() NO incluye timeScale: dividir por l.timeScale() da la duración real exacta (durWeb)
        cursorT += l.totalDuration() / (l.timeScale() || 1);
      } else {
        cursorT += durWeb;
      }
      cursorT += 0.75; // respiro con el cuadro final completado al 100 % antes de pasar a la siguiente tarjeta o al acordeón
      if (i < N - 1) {
        // Sube la tarjeta siguiente desde abajo mientras la actual se encoge y oscurece detrás (permaneciendo pegada)
        tlMaster.to(srvs[i + 1], { yPercent: 0, '--vela': 0, duration: 1.5, ease: 'power2.inOut' }, cursorT)
                .to(srvs[i], { scale: 0.94, '--vela': 0.55, duration: 1.15, ease: 'power1.inOut' }, cursorT + 0.35);
        cursorT += 1.55;
      }
    }

    // Inmediatamente después de terminar la 4ª tarjeta, ahí mismo en la pantalla pineada, se abre la fila acordeón
    var tAcordeon = cursorT;
    tlMaster.to(todo, { opacity: 0, duration: 0.38, ease: 'power1.in' }, tAcordeon);
    for (var j = 0; j < N; j++) {
      (function (j) {
        var ini = tAcordeon + 0.42 + (N - 1 - j) * 0.16, s = srvs[j];
        if (j > 0) tlMaster.to(s, { x: function () { return destino(j, 0); }, duration: 1.35, ease: 'power2.inOut' }, ini);
        if (j < N - 1) tlMaster.to(s, { scale: 1, duration: 1.2, ease: 'power2.inOut' }, ini);
        tlMaster.to(s, { '--vela': j === 0 ? 0 : 0.35, duration: 1.2, ease: 'power2.inOut' }, ini);
        if (j === 0) tlMaster.to(cuerpo[0], { opacity: 1, duration: 0.5, ease: 'power2.out' }, tAcordeon + 1.85);
        else tlMaster.to(tira[j], { opacity: 1, duration: 0.5, ease: 'power2.out' }, tAcordeon + 1.75);
      })(j);
    }
    // Respiro final: el acordeón armado queda quieto y a la vista un tramo de scroll (sus tiras ya se pueden presionar) antes de soltarse
    tlMaster.to({}, { duration: 8 }, tAcordeon + 2.45);   // ≈0,8 pantallas de scroll con el acordeón quieto
    var PANTALLAS = 7;   // alturas de pantalla de scroll que dura el escenario: ≈1,7 por tarjeta (la skill scroll-world-storytelling recomienda 0,7–1,8 por escena)

    var stMaster = null;
    function terminar() {
      if (terminada) return;
      terminada = true; reproducida = true;
      tlMaster.progress(1);
      enFila(true);
      var yAntes = lista.getBoundingClientRect().top;
      if (stMaster) stMaster.kill(true, true);   // revierte el pin (quita su espaciador); la posición se compensa más abajo y el estado final se vuelve a fijar
      triggers.length = 0;
      // Desengancha cada sub-demo del master para que «Ver animación» pueda reproducirlas libremente con clic
      lineas.forEach(function (l) {
        if (!l) return;
        tlMaster.remove(l);
        gsap.globalTimeline.add(l, gsap.globalTimeline.time());   // sin padre, GSAP no la reproduciría al presionar «Ver animación»
        l.pause(l.duration());
      });
      lista.classList.remove('cartas--escena');
      lista.classList.add('cartas--final', 'fila-lista');
      srvs.forEach(function (s, idx) {
        gsap.set(s, { x: destino(idx, 0), y: 0, yPercent: 0, scale: 1, '--vela': idx === 0 ? 0 : 0.35 });
        gsap.set(cuerpo[idx], { opacity: idx === 0 ? 1 : 0 });
        gsap.set(tira[idx], { opacity: idx === 0 ? 0 : 1 });
      });
      var topeDoc = lista.getBoundingClientRect().top + window.scrollY;
      var nuevo = Math.max(0, Math.round(topeDoc - yAntes));
      if (window.lenis) { window.lenis.resize(); window.lenis.scrollTo(nuevo, { immediate: true, force: true }); }
      else window.scrollTo(0, nuevo);
      // Un salto del menú que cruzó el escenario: la página quedó más corta, así que se retoma hacia su destino real
      if (destinoNav && !lista.contains(destinoNav) && window.lenis) {
        var dn = destinoNav; destinoNav = null;
        requestAnimationFrame(function () { window.lenis.scrollTo(dn, { duration: 0.9 }); });
      }
      lista_ = true;
      gsap.set(lista, { opacity: 1 });   // kill(true) devuelve la animación al inicio y dejaba la lista invisible: al volver arriba el acordeón se queda visible, sin rebobinar
      ST.getAll().forEach(function (t) { if (t.trigger && t.trigger.nodeType === 1 && (lista.compareDocumentPosition(t.trigger) & 4)) t.refresh(); });
    }

    stMaster = ST.create({
      trigger: lista,
      start: function () { return 'top top+=' + margenPin(); },
      end: function () { return '+=' + Math.round(window.innerHeight * PANTALLAS); },
      pin: true,
      pinSpacing: true,
      scrub: true,
      animation: tlMaster,
      invalidateOnRefresh: true,
      onRefreshInit: medir,
      onUpdate: function () {
        if (!terminada) enFila(tlMaster.time() >= tAcordeon + 0.35);
      },
      onLeave: terminar
    });
    triggers.push(stMaster);

    // Saltos del menú y del dock: los enlaces a una tarjeta (#servicios, #srv-…) aterrizan en el momento de esa tarjeta; los demás los resuelve Lenis.
    // Si el escenario termina durante el salto, la página se acorta y el destino cambia: terminar() lo retoma. Si la persona toma el scroll, se cancela.
    var destinoNav = null, finNav = null;
    function soltarNav() { destinoNav = null; clearTimeout(finNav); }
    function alClicAncla(ev) {
      var a = ev.target.closest && ev.target.closest('a[href^="#"]');
      if (!a) return;
      var href = a.getAttribute('href');
      destinoNav = document.querySelector(href);
      clearTimeout(finNav); finNav = setTimeout(soltarNav, 6000);
      var esServicios = href === '#servicios';
      var k = esServicios ? 0 : (/^#srv-/.test(href) ? srvs.indexOf(destinoNav) : -1);
      if (k < 0) return;
      ev.preventDefault(); ev.stopPropagation();
      // Si el escenario ya terminó (acordeón en la página), aterriza directo en las cards saltando la portada introductoria
      if (terminada || !stMaster) {
        var yFila = Math.max(0, Math.round(lista.getBoundingClientRect().top + window.scrollY - margenPin()));
        if (window.lenis) window.lenis.scrollTo(yFila, { duration: 1.1 });
        else window.scrollTo({ top: yFila, behavior: 'smooth' });
        if (!esServicios && lista_) setTimeout(function () { abrir(k); }, 350);
        return;
      }
      // Mientras el escenario está activo: #servicios o #srv-… aterrizan directo en la card correspondiente (sin pasar por la intro)
      var tDest = esServicios ? 0.05 : (inicioT[k] + 0.15);
      var y = stMaster.start + tDest / tlMaster.duration() * (stMaster.end - stMaster.start);
      if (window.lenis) window.lenis.scrollTo(Math.round(y), { duration: 1.25 });
      else window.scrollTo({ top: Math.round(y), behavior: 'smooth' });
    }
    document.addEventListener('click', alClicAncla, true);
    window.addEventListener('wheel', soltarNav, { passive: true });
    window.addEventListener('touchstart', soltarNav, { passive: true });

    /* ---------- Interacción (con la fila ya completa) ---------- */
    function parar() { tweens.forEach(function (t) { t.kill(); }); tweens = []; }
    // Al presionar una tarjeta: se abre (ocupa el espacio de la abierta) y repite su demostración desde el inicio
    var repeticion = null, expandida = -1;
    function contraer() {
      var k = expandida;
      if (k < 0) return;
      expandida = -1;
      var volverFoco = srvs[k].contains(document.activeElement);
      if (repeticion) repeticion.kill();
      if (lineas[k]) lineas[k].eventCallback('onComplete', null);
      gsap.to(cuerpo[k], {
        opacity: 0, duration: 0.18, ease: 'power1.in', onComplete: function () {
          srvs[k].classList.remove('srv--viva', 'srv--expandida');
          requestAnimationFrame(reescalarDemos);
          gsap.to(srvs[k], { x: destino(k, activa), duration: 0.55, ease: 'power3.inOut', onComplete: function () { cartas[k].style.zIndex = ''; } });
          if (lineas[k]) lineas[k].progress(1).pause();   // al cerrar a mitad, la fila muestra el resultado final (no un cuadro a medias)
          if (volverFoco) { var pl = q(srvs[k], '.srv-play'); if (pl) pl.focus({ preventScroll: true }); }
          gsap.to(cuerpo[k], { opacity: 1, duration: 0.35, ease: 'power2.out', delay: 0.3 });
        }
      });
    }
    function repetir(k) {
      var l = lineas[k];
      if (!l || !lista_) return;
      if (expandida === k) { if (repeticion) repeticion.kill(); l.restart(); return; }
      lineas.forEach(function (o) { if (o && o !== l && o.isActive()) o.progress(1); });
      expandida = k;
      cartas[k].style.zIndex = '10';                                    // sobre las demás tarjetas de la fila
      gsap.to(cuerpo[k], {
        opacity: 0, duration: 0.18, ease: 'power1.in', onComplete: function () {
          srvs[k].classList.add('srv--viva', 'srv--expandida');           // vuelve a su diseño original (40 % texto · 60 % demo)
          requestAnimationFrame(reescalarDemos);
          gsap.to(srvs[k], { x: 0, '--vela': 0, duration: 0.6, ease: 'power3.inOut' });
          gsap.to(cuerpo[k], { opacity: 1, duration: 0.4, ease: 'power2.out', delay: 0.35 });
          if (cerrarBtn[k]) cerrarBtn[k].focus({ preventScroll: true });
          repeticion = gsap.delayedCall(0.75, function () {
            l.eventCallback('onComplete', function () { repeticion = gsap.delayedCall(1.6, contraer); });   // al terminar, vuelve a la fila
            l.restart();
          });
        }
      });
    }
    function abrir(k, conRepeticion) {
      if (!lista_) {
        if (!lista.classList.contains('cartas--fila')) return;
        terminar();
      }
      if (expandida > -1) contraer();
      if (k === activa) { if (conRepeticion) repetir(k); return; }
      activa = k; marcarAbierta(k); parar();
      if (repeticion) repeticion.kill();
      srvs.forEach(function (s, i) {
        tweens.push(gsap.to(s, { x: destino(i, k), '--vela': i === k ? 0 : 0.35, duration: 0.55, ease: 'power4.out' }));
        tweens.push(gsap.to(cuerpo[i], { opacity: i === k ? 1 : 0, duration: 0.3, ease: 'power2.out' }));
        tweens.push(gsap.to(tira[i], { opacity: i === k ? 0 : 1, duration: 0.3, ease: 'power2.out' }));
        boton[i].setAttribute('aria-expanded', String(i === k));
      });
      if (conRepeticion) repetir(k);
    }
    function alRedimensionar() {
      medir();
      if (reproducida) { parar(); srvs.forEach(function (s, i) { gsap.set(s, { x: destino(i, activa) }); }); }
    }
    window.addEventListener('resize', alRedimensionar);
    // Clic o Enter en una tira: se abre esa tarjeta con su cuadro de ejemplo. El botón play corre la demo (y la repite).
    boton.forEach(function (b, i) { b.addEventListener('click', function () { abrir(i); }); });
    srvs.forEach(function (s, i) {
      var pl = q(s, '.srv-play');
      if (pl) pl.addEventListener('click', function () {
        if (!lista.classList.contains('cartas--fila')) return;
        if (!lista_) terminar();
        if (i === activa) repetir(i);
        else abrir(i, true);
      });
    });
    cerrarBtn.forEach(function (cx) { cx.addEventListener('click', contraer); });
    function alTecla(ev) { if (ev.key === 'Escape' && expandida > -1) contraer(); }
    document.addEventListener('keydown', alTecla);

    return function () {
      parar(); if (repeticion) repeticion.kill();
      triggers.forEach(function (t) { t && t.kill(); });
      gsap.set(lista, { clearProps: 'transform,opacity,marginTop' });
      gsap.set(srvs, { clearProps: 'transform,opacity,--vela' });
      window.removeEventListener('resize', alRedimensionar);
      document.removeEventListener('click', alClicAncla, true); document.removeEventListener('keydown', alTecla);
      window.removeEventListener('wheel', soltarNav); window.removeEventListener('touchstart', soltarNav); soltarNav();
      lista.classList.remove('cartas--escena', 'cartas--fila', 'fila-lista', 'cartas--final');
      srvs.forEach(function (s) { s.classList.remove('srv--con-foto', 'srv--abierta'); });
      creados.forEach(function (n) { n.remove(); });
    };
  });
})();
