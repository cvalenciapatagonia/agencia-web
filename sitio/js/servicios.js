/* Servicios: tarjetas apiladas (cada una sube, queda fija y la de abajo se reduce y oscurece) y, al final, la pila se abre en fila tipo acordeón
   (una vez; luego queda como bloque estático y se elige qué tarjeta abrir). Cada tarjeta reproduce su demostración UNA vez cuando queda fija;
   el resultado queda visible. Sin bucles ni demostraciones simultáneas.
   Las demostraciones son las animaciones que ya existían, adaptadas a la tarjeta:
   · Sitios web y Apps: el Chrome del hero (constructora + almacén; agenda de la consulta), plano y escalado al ancho de la tarjeta.
   · SEO y Automatización: las pantallas del iPhone del relato (búsqueda en Google de Constructora KAI; asistente de WhatsApp).
   Con «reducir movimiento» cada demo queda directamente en su cuadro final. Lenis ya suaviza el scroll: aquí no se agrega inercia. */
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

  /* =========================== Chrome del hero (plano) =========================== */
  var ESC = 1512 / 1024, TOPE = 42;   // solo la barra de navegación sobre la página
  function prepararChrome(d) {
    var cont = q(d, '.demo-chrome'), pc = q(d, '.hs-pc');
    function escalar() { var k = cont.clientWidth / 1512; pc.style.transform = 'scale(' + k + ')'; pc.style.height = Math.ceil(cont.clientHeight / k) + 'px'; pc.classList.add('proyectada'); }
    escalar();
    window.addEventListener('resize', escalar);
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

  // Apps: la agenda de la consulta (baja a la agenda, elige servicio, día y hora, confirma)
  function demoApps(d) {
    var c = prepararChrome(d);
    var L = q(d, '.hs-lienzo'), m2 = q(d, '.hs-modal[data-m="2"]'), BAJA = c.baja(L, 1080);
    gsap.set(q(d, '.hs-pag'), { opacity: 1 });
    gsap.set(L, { y: 0 }); gsap.set(qa(d, '.hs-sel'), { opacity: 0 }); gsap.set(m2, { autoAlpha: 0 });
    gsap.set(c.cursor, { x: 1040, y: 640, opacity: 0, scale: 1 });
    var tl = gsap.timeline({ paused: true });
    tl.to(L, { y: -BAJA, duration: 1.0, ease: 'power2.inOut' }, 0.5).to(c.cursor, { opacity: 1, duration: 0.2 }, 1.5);
    var s1 = c.punto(195, 882, BAJA), d19 = c.punto(511, 949, BAJA), h1030 = c.punto(837, 870, BAJA), conf = c.punto(838, 974, BAJA);
    c.ir(tl, s1, 1.7, 0.45); c.pulsar(tl, s1, 2.2); tl.to(q(d, '.hs-sel--chip'), { opacity: 1, duration: 0.12 }, 2.25);
    c.ir(tl, d19, 2.4, 0.45); c.pulsar(tl, d19, 2.9); tl.to(q(d, '.hs-sel--dia'), { opacity: 1, duration: 0.12 }, 2.95);
    c.ir(tl, h1030, 3.1, 0.45); c.pulsar(tl, h1030, 3.6); tl.to(q(d, '.hs-sel--hora'), { opacity: 1, duration: 0.12 }, 3.65);
    c.ir(tl, conf, 3.8, 0.45); c.pulsar(tl, conf, 4.3);
    c.modal(tl, m2, 4.45);                                     // la hora agendada queda a la vista
    tl.to(c.cursor, { opacity: 0, duration: 0.3 }, 4.9);
    tl.hitos = [2.3, 4.5];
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

  // SEO: Google en el celular — escribe «constructora en cu», toca la sugerencia, aparecen los resultados y toca el sitio de Constructora KAI
  function demoSeo(d) {
    var p = q(d, '.relato-pantalla');
    crearTeclado(p, { ret: 'buscar', sug: ['“cu”', 'Curicó', 'cuando'] });
    var tl = gsap.timeline({ paused: true }), u = utilidades(tl), t = 0.3;
    var r = u.escribir(q(p, '.rp-escribe'), t, 1.6, { parcial: 18, sug: true });
    u.aparecer(q(p, '.rp-resultados'), r.toque + 0.25, { y: 8 }, 0.35);
    var tuyo = q(p, '.rp-fila--tuyo');
    if (tuyo) {
      tl.fromTo(tuyo, { backgroundColor: 'rgba(74,99,120,0)' }, { backgroundColor: 'rgba(74,99,120,.16)', duration: 0.12 }, r.toque + 1.3);
      u.tocar(tuyo, r.toque + 1.25);
    }
    tl.hitos = [r.toque + 0.35, r.toque + 1.3];
    return tl;
  }

  // Automatización: WhatsApp — la clienta pide hora; el asistente responde con horas libres; elige las 17:30 y queda agendada
  function demoAuto(d) {
    var p = q(d, '.relato-pantalla');
    crearTeclado(p, { ret: 'enviar', sug: ['“hora”', 'hora', 'horas'] });
    var tl = gsap.timeline({ paused: true }), u = utilidades(tl), t = 0.3;
    var texto = q(p, '.rp-envio .rp-escribe');
    var r = u.escribir(texto, t, 1.9, {});
    var tEnvio = r.fin + 0.3;
    u.tocar(q(p, '.rp-envio-boton'), tEnvio);
    if (texto) tl.to(texto, { autoAlpha: 0, duration: 0.01 }, tEnvio + 0.04);
    u.aparecer(q(p, '.rp-enviado'), tEnvio + 0.04, { scale: 0.86, y: 6 }, 0.18);
    var tics = q(p, '.rp-enviado .rp-ticks');
    if (tics) tl.fromTo(tics, { color: '#9a9a9a' }, { color: '#34b7f1', duration: 0.06 }, tEnvio + 0.4);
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
    var tBot1 = tEnvio + 1.4;
    escribiendo(tEnvio + 0.6, tBot1);
    u.aparecer(q(p, '.rp-bot-1'), tBot1, { y: 6, scale: 0.96 }, 0.22);
    u.aparecer(q(p, '.rp-bot-opciones'), tBot1 + 0.25, { y: 6 }, 0.22);
    desplazar(q(p, '.rp-bot-opciones'), tBot1 + 0.3);
    var op = q(p, '.rp-bot-op'), tElige = tBot1 + 1.3;
    if (op) { u.tocar(op, tElige); tl.fromTo(op, { backgroundColor: '#ffffff' }, { backgroundColor: '#dbe9ff', duration: 0.08, immediateRender: false }, tElige + 0.02); }
    u.aparecer(q(p, '.rp-enviado-2'), tElige + 0.25, { scale: 0.86, y: 6 }, 0.18);
    desplazar(q(p, '.rp-enviado-2'), tElige + 0.27);
    var tics2 = q(p, '.rp-enviado-2 .rp-ticks');
    if (tics2) tl.fromTo(tics2, { color: '#9a9a9a' }, { color: '#34b7f1', duration: 0.06 }, tElige + 0.55);
    var tBot2 = tElige + 1.4;
    escribiendo(tElige + 0.7, tBot2);
    u.aparecer(q(p, '.rp-bot-2'), tBot2, { y: 6, scale: 0.96 }, 0.22);
    desplazar(q(p, '.rp-bot-2'), tBot2 + 0.05);
    tl.hitos = [tBot1, tBot2];
    return tl;
  }

  var DEMOS = { web: demoWeb, apps: demoApps, seo: demoSeo, auto: demoAuto };

  /* =========================== Orquestación: apilado + acordeón =========================== */
  var lista = document.querySelector('[data-cartas]');
  var cartas = qa(lista, '.carta');
  var srvs = cartas.map(function (c) { return q(c, '.srv'); });

  // Cada demo con su «Lo que ganas» (un punto por hito) y la luz del separador que baja con el avance
  var lineas = srvs.map(function (t) {
    var fab = DEMOS[t.getAttribute('data-srv')], demo = q(t, '.srv-demo');
    if (!fab || !demo) return null;
    var linea = fab(demo);
    var ganas = qa(t, '.srv-gana li'), luz = q(t, '.srv-sep-luz'), punto = q(t, '.srv-sep-punto'), sep = q(t, '.srv-sep');
    (linea.hitos || []).forEach(function (h, i) {
      if (ganas[i]) linea.fromTo(ganas[i], { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.45, ease: 'power3.out' }, h);
    });
    var D = linea.duration();
    if (luz) linea.fromTo(luz, { scaleY: 0 }, { scaleY: 1, duration: D, ease: 'none' }, 0);
    if (punto && sep) {
      linea.fromTo(punto, { opacity: 0, y: 0 }, { opacity: 1, duration: 0.2 }, 0)
        .to(punto, { y: function () { return sep.clientHeight; }, duration: D, ease: 'none' }, 0)
        .to(punto, { opacity: 0, duration: 0.3 }, D);
    }
    return linea;
  });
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
    var topeDe = function (el) { return parseFloat(getComputedStyle(el).top) || 100; };

    /* ---------- Fase A: cada tarjeta sube y queda fija; la de abajo se reduce y se oscurece. Su demo corre cuando queda fija ---------- */
    var fasesA = [];
    cartas.forEach(function (carta, i) {
      triggers.push(ST.create({ trigger: carta, start: function () { return 'top top+=' + (topeDe(carta) + 2); }, once: true, onEnter: function () { jugar(i); } }));
      var sig = cartas[i + 1];
      if (!sig) return;
      var tl = gsap.timeline({ scrollTrigger: { trigger: sig, start: 'top bottom-=80', end: function () { return 'top top+=' + topeDe(sig); }, scrub: true, invalidateOnRefresh: true } });
      // La que llega empieza apagada (velo oscuro, sin mezclarse con la de abajo) y gana protagonismo al acercarse a su lugar;
      // la de abajo solo se reduce y se oscurece en la segunda mitad del recorrido.
      tl.fromTo(srvs[i + 1], { '--vela': 0.78 }, { '--vela': 0, duration: 1, ease: 'power2.in' }, 0)
        .to(srvs[i], { scale: 0.94, duration: 0.5, ease: 'none' }, 0.5)
        .to(srvs[i], { '--vela': 0.55, duration: 0.5, ease: 'none' }, 0.5);
      triggers.push(tl.scrollTrigger); fasesA.push(tl);
    });

    /* ---------- Fase B: con la última demo terminada, la pila se abre en fila (una vez). Abierta la 1.ª; las demás, tiras ---------- */
    lista.classList.add('cartas--fila-lista-previa');
    var relleno = document.createElement('div'); relleno.className = 'carta-relleno'; relleno.setAttribute('aria-hidden', 'true');
    lista.appendChild(relleno); creados.push(relleno);
    var tira = [], boton = [], cuerpo = [];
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
    });
    gsap.set(tira, { opacity: 0 });

    var W = 0, S = 0, Wo = 0;
    function medir() {
      W = lista.clientWidth;
      S = Math.max(96, Math.min(132, Math.round(W * 0.11)));
      Wo = W - (N - 1) * S;
      lista.style.setProperty('--fila-s', S + 'px');
      lista.style.setProperty('--fila-wo', Wo + 'px');
    }
    // x de la tarjeta i con la k abierta: las anteriores, tiras a la izquierda; las siguientes, a la derecha de la abierta
    function destino(i, k) { return i <= k ? i * S : (i - 1) * S + Wo; }
    function dy(i) { return -(topeDe(cartas[i]) - topeDe(cartas[0])); }
    medir();

    var reproducida = false, activa = 0, lista_ = false, tweens = [];
    function finalizar() {
      // Bloque estático: las tarjetas dejan de ser sticky y quedan superpuestas en una celda; el cambio se compensa con el scroll (sin salto)
      var arriba = srvs[0].getBoundingClientRect().top;
      var tope = lista.getBoundingClientRect().top + window.scrollY;
      lista.classList.add('cartas--final');
      gsap.set(srvs, { y: 0 });
      var nuevo = Math.max(0, Math.round(tope - arriba));
      if (window.lenis) window.lenis.scrollTo(nuevo, { immediate: true, force: true }); else window.scrollTo(0, nuevo);
      ST.getAll().forEach(function (t) { if (t.trigger && t.trigger.nodeType === 1 && (lista.compareDocumentPosition(t.trigger) & 4)) t.refresh(); });
      lista_ = true; lista.classList.add('fila-lista');
    }
    function reproducir() {
      if (reproducida) return;
      reproducida = true;
      medir();
      lineas.forEach(function (l) { if (l && l.progress() < 1) l.progress(1); });
      fasesA.forEach(function (tl) { if (tl.scrollTrigger) { var k = triggers.indexOf(tl.scrollTrigger); if (k > -1) triggers.splice(k, 1); tl.scrollTrigger.kill(); } tl.kill(); });
      var todo = [].concat.apply([], cuerpo);
      var tl = gsap.timeline({ onComplete: finalizar });
      tl.to(todo, { opacity: 0, duration: 0.25, ease: 'power1.in' }, 0)
        .call(function () { lista.classList.add('cartas--fila'); }, null, 0.27);   // el Chrome conserva su escala: en la tarjeta abierta se ve su parte izquierda, sin franja vacía
      for (var i = 0; i < N; i++) {
        (function (i) {
          var ini = 0.3 + (N - 1 - i) * 0.1, s = srvs[i];
          if (i > 0) tl.to(s, { x: destino(i, 0), y: dy(i), duration: 1.0, ease: 'power3.inOut' }, ini);
          if (i < N - 1) tl.to(s, { scale: 1, duration: 0.9, ease: 'power3.inOut' }, ini);
          tl.to(s, { '--vela': i === 0 ? 0 : 0.35, duration: 0.9, ease: 'power3.inOut' }, ini);
          if (i === 0) tl.to(cuerpo[0], { opacity: 1, duration: 0.45, ease: 'power2.out' }, 1.1);
          else tl.to(tira[i], { opacity: 1, duration: 0.45, ease: 'power2.out' }, 1.0);
        })(i);
      }
    }
    var ultima = lineas[N - 1];
    if (ultima) ultima.eventCallback('onComplete', function () { gsap.delayedCall(0.6, reproducir); });

    /* ---------- Interacción (con la fila ya completa) ---------- */
    function parar() { tweens.forEach(function (t) { t.kill(); }); tweens = []; }
    // Al presionar una tarjeta: se abre (ocupa el espacio de la abierta) y repite su demostración desde el inicio
    var repeticion = null;
    function repetir(k) {
      var l = lineas[k];
      if (!l) return;
      if (repeticion) repeticion.kill();
      lineas.forEach(function (o) { if (o && o !== l && o.isActive()) o.progress(1); });
      repeticion = gsap.delayedCall(k === activa ? 0 : 0.5, function () { l.restart(); });
    }
    function abrir(k, conRepeticion) {
      if (!lista_) return;
      if (k === activa) { if (conRepeticion) repetir(k); return; }
      activa = k; parar();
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
    // Clic o Enter en una tira: se abre esa tarjeta y repite su demo. Clic en la demo de la tarjeta abierta: la repite.
    boton.forEach(function (b, i) { b.addEventListener('click', function () { abrir(i, true); }); });
    srvs.forEach(function (s, i) {
      var demo = q(s, '.srv-demo');
      if (demo) demo.addEventListener('click', function () { if (lista_ && i === activa) repetir(i); });
    });
    // Enlaces del hero (#srv-…): con la fila lista, además de llevar a Servicios abren esa tarjeta
    function alEnlace(ev) {
      var a = ev.target.closest && ev.target.closest('a[href^="#srv-"]');
      if (!a || !lista_) return;
      var k = srvs.indexOf(document.querySelector(a.getAttribute('href')));
      if (k > -1) setTimeout(function () { abrir(k, true); }, 400);
    }
    document.addEventListener('click', alEnlace);

    return function () {
      parar(); if (repeticion) repeticion.kill(); triggers.forEach(function (t) { t && t.kill(); });
      window.removeEventListener('resize', alRedimensionar); document.removeEventListener('click', alEnlace);
      lista.classList.remove('cartas--fila', 'fila-lista', 'cartas--final', 'cartas--fila-lista-previa');
      creados.forEach(function (n) { n.remove(); });
    };
  });
})();
