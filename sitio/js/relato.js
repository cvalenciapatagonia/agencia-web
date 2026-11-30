/* Relato con video: "Tu negocio ya trabaja duro".
   Un solo clip (constructora → minimarket → consulta de kinesiología), con su posición (currentTime)
   ligada LINEALMENTE al progreso del scroll dentro de la sección fijada: a la mitad del scroll de la
   sección se ve la mitad del clip, y al detenerse queda en ese cuadro exacto, en cualquier dirección.
   Una sola línea de tiempo de GSAP (pin + scrub), sin suavizado propio: el único suavizado de la
   página es Lenis (ver js/suave.js). El mecanismo del video —carga perezosa como Blob, 48 fps, espera
   a que termine un salto ("seeked") antes de pedir el cuadro más reciente— es el ya aprobado para
   Agencia KAI (commit 4d42b47, rama codex/storytelling-kai).

   Dos dispositivos, dos personas:
     · iPhone del CLIENTE (izquierda): abre una app desde su ícono por cada uno de los 5 resultados del
       sitio (Google, Maps, Perfil/reseñas, WhatsApp, búsqueda con IA) y hace la acción real.
     · iPad del DUEÑO (derecha): el video corre en su pantalla y, apenas el cliente actúa, le llega la
       notificación de eso mismo.

   Línea de tiempo (1 unidad = 1,8 altos de ventana, TOTAL = 14,8):
     0    – 0,55  el fondo aparece y los dispositivos crecen (iPad, luego iPhone)
     0,75 · 3,25 · 5,65 · 7,55 · 8,9   una escena por resultado (título + app + notificación)

   Se activa solo en pantallas ≥900px y sin "reducir movimiento" (gsap.matchMedia, reacciona a resize).
   Fuera de esa condición el contenido en flujo normal (imágenes AVIF + tarjeta de texto por negocio,
   ver CSS) es la página entera: el .mp4 nunca se solicita. */
(function () {
  'use strict';
  var seccion = document.getElementById('relato');
  if (!seccion) return;
  var gsap = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText;
  var marco = seccion.querySelector('.relato-marco');
  var pin = seccion.querySelector('.relato-pin');
  if (!marco || !pin || !gsap || !ST) return;
  gsap.registerPlugin(ST);
  if (Split) gsap.registerPlugin(Split);
  // Sin los refrescos automáticos de DOMContentLoaded y load: cada uno recalculaba todos los pines (~100-250 ms de bloqueo) justo cuando entra el hero.
  // Se refresca solo al cambiar el tamaño de la ventana o la visibilidad, y una vez más al final si el alto de la página cambió.
  ST.config({ autoRefreshEvents: 'visibilitychange,resize' });

  var $ = function (s) { return seccion.querySelector(s); };
  var porIndice = function (atributo, n) {
    var lista = [];
    for (var i = 0; i < n; i++) lista.push($('[' + atributo + '="' + i + '"]'));
    return lista;
  };
  var caps = porIndice('data-cap', 3);
  var ideas = porIndice('data-idea', 2);
  var telefono = $('.relato-telefono');
  var pantallas = porIndice('data-pantalla', 5);
  var apps = porIndice('data-app', 5);
  var notifs = porIndice('data-notif', 5);
  var vistas = porIndice('data-vista', 4);   // apps del dueño: Analytics, Perfil de Empresa, WhatsApp Business, Analytics
  // Teclado del iPhone como el de iOS: sugerencias arriba (QuickType), ⇧ y ⌫, y la tecla de acción según la app.
  var TECLADOS = [
    { ret: 'buscar', sug: ['“cu”', 'Curicó', 'cuando'] },
    { ret: 'buscar', sug: ['“ce”', 'cerca', 'centro'] },
    { ret: 'listo', sug: ['“atención”', 'atención', 'atenciones'] },
    { ret: 'enviar', sug: ['“hora”', 'hora', 'horas'] },
    { ret: 'enviar', sug: ['“kinesiología”', 'kinesiólogo', 'kinesiología,'] }
  ];
  function crearTeclado(pantalla, cfg) {
    var teclado = document.createElement('div');
    teclado.className = 'rp-teclado';
    teclado.setAttribute('aria-hidden', 'true');
    var qt = document.createElement('div');
    qt.className = 'rp-qt';
    cfg.sug.forEach(function (txt) { var c = document.createElement('span'); c.textContent = txt; qt.appendChild(c); });
    teclado.appendChild(qt);
    function especial(clase, txt) { var e = document.createElement('span'); e.className = clase; e.textContent = txt; return e; }
    ['qwertyuiop', 'asdfghjklñ', 'zxcvbnm'].forEach(function (fila, k) {
      var grupo = document.createElement('div');
      grupo.className = 'rp-teclado-fila';
      if (k === 2) grupo.appendChild(especial('rp-tecla-esp', '⇧'));
      Array.from(fila).forEach(function (letra) {
        var tecla = document.createElement('span');
        tecla.className = 'rp-tecla';
        tecla.dataset.letra = letra;
        tecla.textContent = letra.toUpperCase();
        grupo.appendChild(tecla);
      });
      if (k === 2) grupo.appendChild(especial('rp-tecla-esp rp-borrar', '⌫'));
      teclado.appendChild(grupo);
    });
    var inferior = document.createElement('div');
    inferior.className = 'rp-teclado-fila rp-teclado-inferior';
    inferior.innerHTML = '<span class="rp-tecla-esp">123</span><span class="rp-tecla-esp">☺</span><span class="rp-espacio" data-letra=" ">espacio</span><span class="rp-ret">' + cfg.ret + '</span>';
    teclado.appendChild(inferior);
    pantalla.appendChild(teclado);
  }
  [0, 1, 2, 3, 4].forEach(function (i) { if (pantallas[i]) crearTeclado(pantallas[i], TECLADOS[i]); });

  var TOTAL = 29.8;                               // pantallas de scroll mientras la sección está fijada

  // Entrada de cada negocio en pantallas, calculada desde los segundos reales de cada uno en el clip
  // (0–14,92 s) repartidos linealmente: constructora ≈1,7–2,5, minimarket ≈5,4–5,9, consulta ≈9,3–10,0.
  
  // Tarjetas interpretativas, en los tramos donde la cámara solo viaja entre un negocio y otro.
  
  // Cuándo le llega al iPad la notificación de cada escena, contado desde que se abre la app: justo
  // después de la acción del cliente (tocar el resultado, pedir la ruta, publicar, enviar, citar).
  var AVISO_BASE = [1.96, 2.16, 1.56, 1.06, 2.26];
  var ENTRADA_BASE = [0.75, 4.3, 8.0, 13.6, 19.5];   // rama relato-panel: tres pasos por capítulo
  // Momento de cada paso de la explicación (columna izquierda), por capítulo.
  var PASOS_BASE = [[0.62, 1.8, 2.65], [4.17, 5.4, 6.4], [7.87, 9.5, 11.95], [13.47, 14.6, 17.81], [19.37, 20.52, 21.7]];
  // Escribir como en un celular real lleva más tiempo que antes (cadencia humana, sugerencias del buscador): cada capítulo se
  // alarga EXTRA unidades y todo lo que viene después se corre. El capítulo 4 (asistente de WhatsApp) es nuevo y define sus propios tiempos.
  var EXTRA = [0.82, 0.75, 1.9, 2.9, 1.3];
  var ENTRADA_APP = [], AVISO = [], PASOS = [];
  (function () {
    var cum = 0;
    ENTRADA_BASE.forEach(function (e, c) {
      var E = e + cum, b = PASOS_BASE[c];
      ENTRADA_APP.push(E);
      AVISO.push(c === 3 ? 5.96 : AVISO_BASE[c] + EXTRA[c]);
      PASOS.push(c === 3 ? [E - 0.13, E + 3.4, E + 6.3] : [b[0] + cum, b[1] + cum + EXTRA[c], b[2] + cum + EXTRA[c]]);
      cum += EXTRA[c];
    });
  })();
  var FIN_ULTIMO = PASOS[PASOS.length - 1][2] + 1.85;   // fin del último capítulo (después viene el cierre)

  /* ---------- Coreografía (solo ≥900px y sin "reducir movimiento") ---------- */
  var mm = gsap.matchMedia();
  // Escritorio (≥900 px) y móvil (<900 px) comparten la misma línea de tiempo, las mismas apps y el mismo
  // reproductor por capítulos. En móvil cambia la puesta en escena: un solo equipo a la vez (el que habla),
  // cabecera con el paso en curso y controles abajo, al alcance del pulgar (ver css/relato-movil.css).
  mm.add({
    escritorio: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
    movil: '(max-width: 899px) and (prefers-reduced-motion: no-preference)'
  }, function (ctxMM) {
    var movil = !!ctxMM.conditions.movil;
    if (!movil && !ctxMM.conditions.escritorio) return;
    var tocados = [];

    seccion.classList.add(movil ? 'relato-movil' : 'relato-activo');

    /* Móvil: cada equipo vive en su propio "lado" (foto + equipo + pastilla), que entra y sale de la pantalla.
       El cliente entra y sale por la izquierda; el negocio, por la derecha. Se devuelven a su lugar al salir. */
    var rm = null;
    if (movil) {
      rm = { equipo: document.createElement('div'), cliente: document.createElement('div'), negocio: document.createElement('div'), marcas: [] };
      rm.equipo.className = 'rm-equipo';
      rm.cliente.className = 'rm-lado rm-lado--cliente';
      rm.negocio.className = 'rm-lado rm-lado--negocio';
      [[$('.relato-zona--cliente'), rm.cliente], [$('.relato-historia'), rm.cliente], [$('.relato-zona--negocio'), rm.negocio], [$('.relato-escena'), rm.negocio]]
        .forEach(function (par) {
          var el = par[0];
          if (!el) return;
          var marca = document.createComment('lugar original');
          el.parentNode.insertBefore(marca, el);
          rm.marcas.push([el, marca]);
          par[1].appendChild(el);
        });
      rm.equipo.appendChild(rm.cliente);
      rm.equipo.appendChild(rm.negocio);
      marco.appendChild(rm.equipo);
    }
    // Móvil: el iPhone en la mano (misma foto que en escritorio) se acerca hasta que su pantalla ocupa casi todo
    // el alto disponible; la pantalla del equipo se coloca sobre el blanco de la foto.
    function colocarMovil() {
      var z = rm && rm.cliente.querySelector('.relato-zona--cliente');
      if (!z) return;
      var W = rm.cliente.clientWidth, H = rm.cliente.clientHeight;
      if (!W || !H) return;
      var F = { w: 1024, h: 1536, x: 319, y: 333, sw: 394, sh: 840, r: 48 };
      var e = Math.min((H - 28) / F.sh, (W * 0.62) / F.sw);
      var sw = F.sw * e, sh = F.sh * e, x = (W - sw) / 2, y = (H - sh) / 2;
      z.style.backgroundSize = (F.w * e).toFixed(1) + 'px ' + (F.h * e).toFixed(1) + 'px';
      z.style.backgroundPosition = (x - F.x * e).toFixed(1) + 'px ' + (y - F.y * e).toFixed(1) + 'px';
      var s = rm.cliente.style;
      s.setProperty('--rm-x', x.toFixed(1) + 'px'); s.setProperty('--rm-y', y.toFixed(1) + 'px');
      s.setProperty('--rm-w', sw.toFixed(1) + 'px'); s.setProperty('--rm-h', sh.toFixed(1) + 'px');
      s.setProperty('--rm-r', (F.r * e).toFixed(1) + 'px');
    }
    if (movil) {
      colocarMovil();
      window.addEventListener('resize', colocarMovil);
    }

    /* Fotos reales (columna del cliente y del negocio): la foto cubre su columna (background-size:cover,
       centrada) y la pantalla de cada equipo se coloca sobre el rectángulo blanco de la foto, medido en
       píxeles de la imagen original. */
    var FOTOS = {
      cliente: { w: 1024, h: 1536, x: 319, y: 333, sw: 394, sh: 840, r: 48 },
      negocio: { w: 1122, h: 1402, x: 116, y: 435, sw: 891, sh: 600, r: 18 }
    };
    function colocarFotos() {
      var m = marco.getBoundingClientRect();
      Object.keys(FOTOS).forEach(function (k) {
        var z = seccion.querySelector('.relato-zona--' + k), F = FOTOS[k];
        if (!z) return;
        var r = z.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var e = Math.max(r.width / F.w, r.height / F.h);
        var ox = r.left - m.left + (r.width - F.w * e) / 2, oy = r.top - m.top + (r.height - F.h * e) / 2;
        marco.style.setProperty('--f-' + k + '-x', (ox + F.x * e).toFixed(1) + 'px');
        marco.style.setProperty('--f-' + k + '-y', (oy + F.y * e).toFixed(1) + 'px');
        marco.style.setProperty('--f-' + k + '-w', (F.sw * e).toFixed(1) + 'px');
        marco.style.setProperty('--f-' + k + '-h', (F.sh * e).toFixed(1) + 'px');
        marco.style.setProperty('--f-' + k + '-r', (F.r * e).toFixed(1) + 'px');
      });
      marco.classList.add('con-fotos');
    }
    if (!movil) {
      colocarFotos();
      window.addEventListener('resize', colocarFotos);
      ST.addEventListener('refresh', colocarFotos);
    }
    var rotulos = $('.relato-rotulos');
    var contenedorRotulos = rotulos && rotulos.parentNode;
    // Con el panel, los títulos de cada escena quedan sobre el iPhone (no dentro del iPad).
    if (rotulos && !movil) marco.appendChild(rotulos);   // subtítulo centrado bajo los dos dispositivos

    var hero = document.getElementById('inicio');
    // En móvil la introducción («¿Basta con tenerlo?») queda en su flujo normal, sin fijar el hero.
    var introRecorrido = movil ? null : document.querySelector('.intro-recorrido');
    var introLugar = document.createComment('posición de la introducción');
    if (introRecorrido) {
      introRecorrido.parentNode.insertBefore(introLugar, introRecorrido);
      hero.appendChild(introRecorrido);
    }
    var entrada = gsap.timeline({ paused: true });
    var introVista = false, CUADRO_FINAL_INTRO = 4.45;   // canales unidos al sitio + "Te mostramos…"
    if (!movil) entrada.scrollTrigger = ST.create({
      trigger: hero, start: 'top top', end: function () { return '+=' + Math.round(window.innerHeight * (introRecorrido && introRecorrido.querySelector('.ib') ? 3 : 1.7)); },
      pin: true, invalidateOnRefresh: true,
      onUpdate: function (self) {
        if (!introVista) { entrada.progress(self.progress); return; }
        // Ya vista: el contenido queda en su cuadro final (no se repite), pero las transiciones sí se animan con
        // el scroll, hacia adelante y hacia atrás: la intro entra desde el hero y, en su último tramo, se funde con
        // el escenario del relato (teléfono y tablet).
        if (Math.abs(entrada.time() - CUADRO_FINAL_INTRO) > 0.001) entrada.time(CUADRO_FINAL_INTRO);
        var pr = self.progress, cruce = Math.max(0, Math.min(1, (pr - 0.8) / 0.2));
        // el fondo crema de la intro se mantiene sólido durante el cruce (así no se trasluce el hero): se funde
        // solo su contenido, mientras aparece el escenario
        if (introRecorrido) {
          gsap.set(introRecorrido, { autoAlpha: Math.min(1, pr / 0.12) });
          var ibc = introRecorrido.querySelector('.ib');
          if (ibc) gsap.set(ibc, { autoAlpha: 1 - cruce });
        }
        gsap.set(marco, { autoAlpha: cruce });
      }
    });
    if (introRecorrido) {
      var introTexto = introRecorrido.querySelectorAll('.relato-cierre-antes, .relato-h, .relato-p');
      var introLinea = introRecorrido.querySelector('.relato-cierre-linea');
      var ib = introRecorrido.querySelector('.ib');
      entrada.fromTo(introRecorrido, { autoAlpha: 0, yPercent: 8 }, { autoAlpha: 1, yPercent: 0, duration: 0.5, ease: 'power2.out' }, 0);
      if (ib) { introRecorrido.classList.add('ib-activo'); coreografiaIntro(ib); }
      else {
        entrada.fromTo(introTexto, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.22, ease: 'power3.out' }, 0.45)
          .fromTo(introLinea, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, 0.8)
          .to({}, { duration: 0.6 });
      }
    }

    /* Motion graphics de la introducción (todo ligado al scroll del hero fijado):
         1) la pregunta: "Ya tienes tu sitio." + una ventana de navegador sola + "¿Basta con tenerlo?" palabra a palabra
         2) la respuesta: la pregunta se achica y sube, entra "No." y el sitio se pierde entre cientos de puntos
         3) el puente: se encienden los 5 canales unidos al sitio y luego vuelan a su lugar en el índice del relato */
    function coreografiaIntro(ib) {
      var q = function (s) { return ib.querySelector(s); }, qa = function (s) { return Array.prototype.slice.call(ib.querySelectorAll(s)); };
      var lienzo = q('.ib-puntos'), sitio = q('.ib-sitio'), lineas = qa('.ib-lineas line'), canales = qa('.ib-canal');
      var marcoIndice = seccion.querySelector('.relato-indice');
      var botones = Array.prototype.slice.call(seccion.querySelectorAll('.relato-indice [data-indice]'));
      // Geometría: centro del sitio, anillo de canales, puntos de fondo y líneas (se recalcula al cambiar el tamaño)
      var geo = {};
      function medir() {
        var W = ib.clientWidth, H = ib.clientHeight, cx = W / 2, cy = H * 0.63, R = Math.min(W * 0.18, H * 0.24);
        geo = { W: W, H: H, cx: cx, cy: cy };
        canales.forEach(function (c, i) {
          var a = -Math.PI / 2 + i * 2 * Math.PI / canales.length;
          c.style.left = (cx + R * Math.cos(a)) + 'px'; c.style.top = (cy + R * Math.sin(a)) + 'px';
          var l = lineas[i];
          if (l) { l.setAttribute('x1', cx); l.setAttribute('y1', cy); l.setAttribute('x2', cx + R * Math.cos(a)); l.setAttribute('y2', cy + R * Math.sin(a)); }
        });
        q('.ib-lineas').setAttribute('viewBox', '0 0 ' + W + ' ' + H);
        var dpr = Math.min(window.devicePixelRatio || 1, 2), ctx = lienzo.getContext('2d');
        lienzo.width = W * dpr; lienzo.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
        var semilla = 7; function azar() { semilla = (semilla * 9301 + 49297) % 233280; return semilla / 233280; }
        for (var n = 0; n < 420; n++) {
          var x = azar() * W, y = H * 0.18 + azar() * H * 0.8, d = Math.hypot(x - cx, y - cy);
          if (d < Math.min(W, H) * 0.16) continue;               // el sitio queda visible en su hueco
          ctx.fillStyle = 'rgba(196,212,184,' + (0.08 + azar() * 0.2).toFixed(2) + ')';
          ctx.beginPath(); ctx.arc(x, y, 1.6 + azar() * 2.4, 0, Math.PI * 2); ctx.fill();
        }
      }
      medir();
      ST.addEventListener('refreshInit', medir);
      // Hacia dónde vuela cada canal: al botón del índice (posición del índice cuando el relato queda fijado arriba)
      function destino(i, eje) {
        var b = botones[i], c = canales[i];
        if (!b || !c || !marcoIndice) return 0;
        var m = marco.getBoundingClientRect(), r = b.getBoundingClientRect();
        var bx = r.left - m.left + r.width / 2, by = r.top - m.top + r.height / 2;
        var ox = parseFloat(c.style.left), oy = parseFloat(c.style.top);
        return eje === 'x' ? bx - ox : by - oy;
      }
      var e = entrada;
      var palabras = qa('.ib-pregunta > span > span');
      // 1) La pregunta
      e.fromTo(q('.ib-eti'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out' }, 0.2)
        .fromTo(sitio, { autoAlpha: 0, scale: 0.88, y: 24 }, { autoAlpha: 1, scale: 1, y: 0, duration: 0.4, ease: 'power3.out' }, 0.3)
        .fromTo(palabras, { yPercent: 110 }, { yPercent: 0, duration: 0.45, stagger: 0.12, ease: 'power4.out' }, 0.55)
        .to({}, { duration: 0.3 }, 1.15)
      // 2) La respuesta
        .to(q('.ib-pregunta'), { scale: 0.42, y: function () { return -geo.H * 0.1; }, duration: 0.4, ease: 'power3.inOut' }, 1.45)
        .to(q('.ib-eti'), { autoAlpha: 0, duration: 0.2 }, 1.45)
        .fromTo(q('.ib-no'), { autoAlpha: 0, scale: 1.3 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power4.out' }, 1.7)
        .fromTo(lienzo, { autoAlpha: 0, scale: 1.12 }, { autoAlpha: 1, scale: 1, duration: 0.6, ease: 'power2.out' }, 1.85)
        .to(sitio, { scale: 0.62, duration: 0.6, ease: 'power2.inOut' }, 1.85)
        .fromTo(q('.ib-frase1'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out' }, 2.05)
        .to({}, { duration: 0.5 }, 2.45)
      // 3) El puente: los canales
        .to([q('.ib-no'), q('.ib-frase1')], { autoAlpha: 0, y: -14, duration: 0.25, stagger: 0.05, ease: 'power2.in' }, 2.95)
        .to(lienzo, { autoAlpha: 0.22, duration: 0.4 }, 3.0)
        .to(sitio, { scale: 1, duration: 0.45, ease: 'power3.out' }, 3.05)
        .fromTo(lineas, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.3, stagger: 0.08, ease: 'power2.out' }, 3.15)
        .fromTo(canales, { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.3, stagger: 0.08, ease: 'back.out(1.6)' }, 3.25)
        .fromTo(q('.ib-frase2'), { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'power3.out' }, 3.4)
        .to({}, { duration: 0.6 }, 3.9)
      // 4) Los canales vuelan a su lugar en el índice; lo demás se va
        .to([q('.ib-pregunta'), q('.ib-frase2'), sitio], { autoAlpha: 0, y: '-=18', duration: 0.3, stagger: 0.04, ease: 'power2.in' }, 4.5)
        .to(lienzo, { autoAlpha: 0, duration: 0.3 }, 4.5)
        .to(lineas, { autoAlpha: 0, duration: 0.2 }, 4.5)
        .to(canales, { x: function (i) { return destino(i, 'x'); }, y: function (i) { return destino(i, 'y'); }, scale: 0.7,
                       duration: 0.7, stagger: 0.04, ease: 'power3.inOut' }, 4.55)
        .to(canales, { autoAlpha: 0, duration: 0.12, ease: 'power1.in' }, 5.42);   // el índice real aparece en el mismo lugar
    }



    var tl = gsap.timeline({
      defaults: { ease: 'none' },
      paused: true   // se reproduce por capítulos (ver bloque 8); ya no va ligada al scroll
    });
    // Entrada del escenario (primeras ~0,9 pantallas fijadas): aparece el fondo y los dispositivos crecen
    // hasta su tamaño, primero el iPad del negocio y, con un leve desfase, el iPhone del cliente.
    // Con opacity (no visibility) el navegador pinta las capas mientras la sección sube transparente,
    // y no todas juntas en el cuadro en que aparecen.
    tl.fromTo(marco, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06, ease: 'power2.out' }, 0)
      .fromTo($('.relato-escena'), { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power2.out' }, 0.04)
      .fromTo($('.relato-historia'), { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power2.out' }, 0.08)
      .fromTo($('.relato-rol-negocio'), { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 0.25, ease: 'power2.out' }, 0.3);
    tl.set({}, {}, TOTAL);   // la línea de tiempo dura exactamente TOTAL pantallas

    /* ---------- Utilidades de la coreografía (todo vive en la misma línea de tiempo con scrub) ---------- */
    // Escritura real en el iPhone: cada letra aparece con SU tecla (que se hunde y muestra su globo), con ritmo irregular (más pausa
    // al empezar cada palabra) y un cursor que acompaña a la última letra solo mientras se teclea. opc.parcial: cuántas letras se
    // teclean antes de tocar una sugerencia del buscador, que completa el resto de golpe. opc.sug: muestra el autocompletar.
    // Devuelve { fin, toque }: cuándo se teclea la última letra y cuándo se toca la sugerencia.
    var semillaT = 11;
    function azarT() { semillaT = (semillaT * 9301 + 49297) % 233280; return semillaT / 233280; }
    function teclaDe(teclado, ch) {
      var c = ch.toLowerCase();
      var base = c === 'ñ' ? c : c.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
      return /^[a-zñ]$/.test(base) ? teclado.querySelector('[data-letra="' + base + '"]') : null;
    }
    function escribir(el, inicio, dur, porPalabra, opc) {
      if (!el) return { fin: inicio, toque: inicio };
      var pantalla = el.closest('.relato-pantalla');
      var teclado = pantalla && pantalla.querySelector('.rp-teclado');
      if (porPalabra || !Split || !teclado) {   // la respuesta de la IA va por palabras, sin teclado
        var unidades = [el];
        if (Split) { var s0 = Split.create(el, { type: porPalabra ? 'words' : 'words, chars' }); unidades = porPalabra ? s0.words : s0.chars; }
        tocados.push.apply(tocados, unidades);
        tl.fromTo(unidades, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001, ease: 'none', stagger: unidades.length > 1 ? dur / (unidades.length - 1) : 0 }, inicio);
        return { fin: inicio + dur, toque: inicio + dur };
      }
      opc = opc || {};
      var sp = Split.create(el, { type: 'words, chars', charsClass: 'rp-c' });
      var chars = sp.chars, n = chars.length, i;
      tocados.push.apply(tocados, chars);
      var parcial = opc.parcial != null ? Math.min(opc.parcial, n) : n;
      var pesos = [], total = 0;
      for (i = 0; i < parcial; i++) {
        var w = 0.65 + azarT() * 0.9;
        if (i > 0 && chars[i].parentNode !== chars[i - 1].parentNode) w += 0.55;
        pesos.push(w); total += w;
      }
      var T0 = inicio + 0.14, disp = Math.max(0.1, dur - 0.14), acum = 0, tt = [];
      for (i = 0; i < parcial; i++) { tt.push(T0 + acum / total * disp); acum += pesos[i]; }
      var fin = tt[parcial - 1], espacio = teclado.querySelector('[data-letra=" "]');
      var completa = !!opc.parcial && parcial < n;
      var toqueSug = completa ? fin + 0.3 : fin;
      var tOculta = completa ? toqueSug + 0.12 : fin + (opc.accion ? 0.4 : 0.2) + (opc.retardo || 0);
      function toque(tecla, t) {
        if (!tecla) return;
        tocados.push(tecla);
        tl.fromTo(tecla, { backgroundColor: '#ffffff', '--p': 0 }, { backgroundColor: '#aab2bd', '--p': 1, duration: 0.025, ease: 'none', immediateRender: false }, t)
          .to(tecla, { backgroundColor: '#ffffff', '--p': 0, duration: 0.07, ease: 'power1.out' }, t + 0.03);
      }
      // el teclado sube y, con él, el campo de la conversación o de ChatGPT
      tocados.push(teclado);
      tl.fromTo(teclado, { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.2, ease: 'power3.out', immediateRender: false }, inicio)
        .to(teclado, { autoAlpha: 0, yPercent: 100, duration: 0.18, ease: 'power2.in' }, tOculta);
      var campo = pantalla.querySelector('.rp-envio, .rp-ia-compositor');
      if (campo) {
        tocados.push(campo);
        tl.fromTo(campo, { y: 0 }, { y: function () { return -teclado.offsetHeight; }, duration: 0.2, ease: 'power3.out', immediateRender: false }, inicio)
          .to(campo, { y: 0, duration: 0.18, ease: 'power2.in' }, tOculta);
      }
      // si el campo queda detrás del teclado (reseña), la pantalla se desplaza para dejarlo a la vista, como en iOS
      if (opc.alzar) {
        var cont = opc.alzar.closest('.rp-resenas');
        if (cont) {
          tocados.push(cont);
          var subir = function () { return -Math.max(0, cont.offsetTop + opc.alzar.offsetTop + opc.alzar.offsetHeight + 16 - (pantalla.clientHeight - teclado.offsetHeight)); };
          tl.fromTo(cont, { y: 0 }, { y: subir, duration: 0.2, ease: 'power3.out', immediateRender: false }, inicio)
            .to(cont, { y: 0, duration: 0.18, ease: 'power2.in' }, tOculta);
        }
      }
      // letras, teclas y cursor
      for (i = 0; i < n; i++) {
        var ch = chars[i], t = i < parcial ? tt[i] : toqueSug;
        tl.fromTo(ch, { autoAlpha: 0, '--c': 0 }, { autoAlpha: 1, '--c': (i < parcial || i === n - 1) ? 1 : 0, duration: 0.001, ease: 'none' }, t);
        if (i < parcial) {
          toque(teclaDe(teclado, ch.textContent), t - 0.015);
          if (i > 0 && ch.parentNode !== chars[i - 1].parentNode) toque(espacio, t - 0.06);   // la barra espaciadora entre palabras
          if (i < parcial - 1) tl.to(ch, { '--c': 0, duration: 0.001, ease: 'none' }, tt[i + 1]);
        }
      }
      tl.to(chars[n - 1], { '--c': 0, duration: 0.001, ease: 'none' }, tOculta);
      if (completa && parcial - 1 >= 0) tl.to(chars[parcial - 1], { '--c': 0, duration: 0.001, ease: 'none' }, toqueSug);
      // tecla de acción (buscar / enviar), cuando el texto se escribe entero
      var ret = teclado.querySelector('.rp-ret');
      if (opc.accion && ret && !completa) {
        tocados.push(ret);
        tl.fromTo(ret, { backgroundColor: '#aeb4bd', color: '#292c31' }, { backgroundColor: '#0a84ff', color: '#ffffff', duration: 0.04, ease: 'none', immediateRender: false }, fin + 0.12)
          .to(ret, { backgroundColor: '#aeb4bd', color: '#292c31', duration: 0.12, ease: 'power1.out' }, fin + 0.26);
      }
      // la barra de búsqueda: el micrófono pasa a ser una ✕ en cuanto hay texto; en ChatGPT se activa el botón de enviar
      var mic = pantalla.querySelector('.rp-bar-mic'), equis = pantalla.querySelector('.rp-bar-x'), envia = pantalla.querySelector('.rp-ia-enviar');
      if (mic && equis) {
        tocados.push(mic, equis);
        tl.fromTo(mic, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.05, immediateRender: false }, tt[0] + 0.02)
          .fromTo(equis, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.05, immediateRender: false }, tt[0] + 0.02);
      }
      if (envia) { tocados.push(envia); tl.fromTo(envia, { backgroundColor: '#d6d6d6' }, { backgroundColor: '#111111', duration: 0.1, immediateRender: false }, tt[0] + 0.02); }
      // autocompletar del buscador (Google, Maps): aparece tras las primeras letras y se toca la primera sugerencia
      var sug = opc.sug && pantalla.querySelector('.rp-sug');
      if (sug) {
        var fila = sug.querySelector('.rp-sug-fila');
        tocados.push(sug, fila);
        tl.fromTo(sug, { autoAlpha: 0, y: -4 }, { autoAlpha: 1, y: 0, duration: 0.14, ease: 'power3.out', immediateRender: false }, tt[Math.min(3, parcial - 1)]);
        tl.fromTo(fila, { backgroundColor: 'rgba(0,0,0,0)' }, { backgroundColor: 'rgba(0,0,0,.07)', duration: 0.05, immediateRender: false }, toqueSug - 0.05)
          .to(sug, { autoAlpha: 0, duration: 0.1, ease: 'power1.in' }, toqueSug + 0.08);
      }
      return { fin: fin, toque: toqueSug };
    }
    // Escritura sin teclado (el dueño, en el iPad): las letras aparecen una por una.
    function teclear(el, inicio, dur) {
      if (!el) return;
      var unidades = [el];
      if (Split) unidades = Split.create(el, { type: 'words, chars' }).chars;
      tocados.push.apply(tocados, unidades);
      tl.fromTo(unidades, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.001, ease: 'none',
        stagger: unidades.length > 1 ? dur / (unidades.length - 1) : 0 }, inicio);
    }
    function aparecer(el, inicio, desde, dur) {
      if (!el) return;
      tocados.push(el);
      var origen = { autoAlpha: 0 };
      for (var k in desde) origen[k] = desde[k];
      tl.fromTo(el, origen, { autoAlpha: 1, x: 0, y: 0, yPercent: 0, scale: 1, duration: dur || 0.18, ease: 'power3.out' }, inicio);
    }
    // Toque del dedo: se hunde apenas y vuelve.
    function tocar(el, t) {
      if (!el) return;
      tocados.push(el);
      tl.to(el, { scale: 0.95, duration: 0.05, ease: 'power2.out' }, t);
      tl.to(el, { scale: 1, duration: 0.08, ease: 'power2.out' }, t + 0.05);
    }

    // 2) Títulos: uno a la vez, revelado por líneas con máscara (sin blur ni letras fantasma).
    function revelarTitulo(cap, entra, sale) {
      tl.set(cap, { autoAlpha: 1 }, entra);
      if (sale != null) tl.set(cap, { autoAlpha: 0 }, sale + 0.24);
      var titular = cap.querySelector('.relato-h');
      if (!titular) return;
      var previas = [];
      function animar(lineas) {
        previas.forEach(function (a) { a.kill(); });
        previas = [];
        var a = gsap.fromTo(lineas, { yPercent: 105, opacity: 0 }, { yPercent: 0, opacity: 1, duration: 0.55, stagger: 0.06, ease: 'power4.out' });
        tl.add(a, entra); previas.push(a);
        if (sale != null) {
          var b = gsap.to(lineas, { yPercent: -75, opacity: 0, duration: 0.32, stagger: 0.03, ease: 'power2.inOut', immediateRender: false });
          tl.add(b, sale); previas.push(b);
        }
      }
      if (!Split) { animar([titular]); return; }
      Split.create(titular, { type: 'lines', mask: 'lines', linesClass: 'relato-linea', autoSplit: true,
        onSplit: function (self) { animar(self.lines); } });
    }
    var orden = [
      { entra: ENTRADA_APP[0], cap: caps[0] },
      { entra: ENTRADA_APP[1], cap: ideas[0] },
      { entra: ENTRADA_APP[2], cap: caps[1] },
      { entra: ENTRADA_APP[3], cap: ideas[1] },
      { entra: ENTRADA_APP[4], cap: caps[2] }
    ];
    orden.forEach(function (o, i) {
      var siguiente = orden[i + 1];
      if (o.cap) revelarTitulo(o.cap, o.entra, siguiente ? siguiente.entra - 0.24 : null);
    });

    // 3) Lo que hace el cliente dentro de cada app (t = la app ya terminó de abrirse).
    var ESCENAS = [
      function (p, t) {   // Google: escribe «constructora en cu», toca la sugerencia, aparecen los resultados y toca el sitio
        var r = escribir(p.querySelector('.rp-escribe'), t, 1.04, false, { parcial: 18, sug: true });
        aparecer(p.querySelector('.rp-resultados'), r.toque + 0.25, { y: 8 }, 0.25);
        var tuyo = p.querySelector('.rp-fila--tuyo');
        if (tuyo) {
          tocados.push(tuyo);
          tl.fromTo(tuyo, { backgroundColor: 'rgba(74,99,120,0)' }, { backgroundColor: 'rgba(74,99,120,.16)', duration: 0.06 }, r.toque + 0.85);
          tocar(tuyo, r.toque + 0.82);
        }
      },
      function (p, t) {   // Maps: escribe, toca la sugerencia, cae el pin, sube la ficha y pide la ruta
        var r = escribir(p.querySelector('.rp-maps-consulta'), t, 0.79, false, { parcial: 13, sug: true });
        var b = r.toque - 0.35;
        var pin = p.querySelector('.rp-pin'), ficha = p.querySelector('.rp-ficha'), boton = p.querySelector('.rp-boton');
        var panel = p.querySelector('.rp-ruta-panel'), trazos = p.querySelectorAll('.rp-ruta-linea'), origen = p.querySelector('.rp-ruta-origen');
        tl.fromTo(pin, { autoAlpha: 0, y: -18 }, { autoAlpha: 1, y: 0, duration: 0.22, ease: 'back.out(1.4)' }, b + 0.55);
        tl.fromTo(ficha, { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.24, ease: 'power2.out' }, b + 0.8);
        tl.to(boton, { scale: 0.95, duration: 0.07, yoyo: true, repeat: 1 }, b + 1.5);
        tl.to(ficha, { autoAlpha: 0, yPercent: 80, duration: 0.16 }, b + 1.62);
        tl.fromTo(panel, { autoAlpha: 0, yPercent: 35 }, { autoAlpha: 1, yPercent: 0, duration: 0.24, ease: 'power2.out' }, b + 1.66);
        tl.fromTo(trazos, { autoAlpha: 1, strokeDasharray: 300, strokeDashoffset: 300 }, { strokeDashoffset: 0, duration: 0.46, ease: 'power2.inOut' }, b + 1.65);
        tl.fromTo(origen, { autoAlpha: 0, scale: 0.5, transformOrigin: 'center' }, { autoAlpha: 1, scale: 1, duration: 0.18 }, b + 1.66);
        tocados.push.apply(tocados, [pin, ficha, boton, panel, origen].concat(Array.prototype.slice.call(trazos)));
      },
      function (p, t) {   // Perfil: toca las 5 estrellas, se abre la hoja de reseña, escribe y publica
        var estrellas = p.querySelectorAll('.rp-estrellas-in i');
        tocados.push.apply(tocados, estrellas);
        tl.fromTo(estrellas, { color: '#d8d2c6' }, { color: '#e0a93b', duration: 0.03, stagger: 0.05 }, t);
        tl.fromTo(estrellas, { scale: 1 }, { scale: 1.28, duration: 0.035, stagger: 0.05, yoyo: true, repeat: 1, ease: 'power2.out' }, t);
        var hoja = p.querySelector('.rp-hoja'), tHoja = t + 0.5;
        if (hoja) { tocados.push(hoja); tl.fromTo(hoja, { autoAlpha: 0, yPercent: 100 }, { autoAlpha: 1, yPercent: 0, duration: 0.32, ease: 'power3.out' }, tHoja); }
        var r = escribir(p.querySelector('.rp-hoja .rp-escribe'), tHoja + 0.4, 1.74, false, { retardo: 0.3 });
        var tPub = r.fin + 0.33;
        tocar(p.querySelector('.rp-hoja .rp-boton--publicar'), tPub);
        if (hoja) tl.to(hoja, { autoAlpha: 0, yPercent: 100, duration: 0.28, ease: 'power2.in' }, tPub + 0.14);
      },
      function (p, t) {   // WhatsApp: el cliente pide hora; el asistente responde con horas libres; elige y queda agendada
        var texto = p.querySelector('.rp-envio .rp-escribe');
        var r = escribir(texto, t, 1.69, false, {});
        var tEnvio = r.fin + 0.28;
        tocar(p.querySelector('.rp-envio-boton'), tEnvio);
        if (texto) { tocados.push(texto); tl.to(texto, { autoAlpha: 0, duration: 0.01 }, tEnvio + 0.04); }
        aparecer(p.querySelector('.rp-enviado'), tEnvio + 0.04, { scale: 0.86, y: 6 }, 0.16);
        var tics = p.querySelector('.rp-enviado .rp-ticks');
        if (tics) { tocados.push(tics); tl.fromTo(tics, { color: '#9a9a9a' }, { color: '#34b7f1', duration: 0.04 }, tEnvio + 0.3); }
        // el encabezado pasa a «escribiendo…» mientras el asistente prepara la respuesta
        var sub = p.querySelector('.rp-wa-sub-a'), escr = p.querySelector('.rp-wa-sub-b');
        function escribiendo(desde, hasta) {
          tocados.push(sub, escr);
          tl.fromTo(sub, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.06, immediateRender: false }, desde)
            .fromTo(escr, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.06, immediateRender: false }, desde)
            .to(escr, { autoAlpha: 0, duration: 0.05 }, hasta - 0.02)
            .to(sub, { autoAlpha: 1, duration: 0.05 }, hasta - 0.02);
        }
        // la conversación se desplaza hacia arriba a medida que llegan mensajes, como en WhatsApp
        var chat = p.querySelector('.rp-chat'), hijos = chat ? Array.prototype.slice.call(chat.children) : [];
        function desplazar(el, t) {
          if (!chat || !el) return;
          tocados.push.apply(tocados, hijos);
          tl.to(hijos, { y: function () { return -Math.max(0, el.offsetTop + el.offsetHeight + 14 - chat.clientHeight); }, duration: 0.25, ease: 'power2.out' }, t);
        }
        var tBot1 = tEnvio + 1.25;
        escribiendo(tEnvio + 0.5, tBot1);
        aparecer(p.querySelector('.rp-bot-1'), tBot1, { y: 6, scale: 0.96 }, 0.18);
        aparecer(p.querySelector('.rp-bot-opciones'), tBot1 + 0.2, { y: 6 }, 0.2);
        desplazar(p.querySelector('.rp-bot-opciones'), tBot1 + 0.25);
        var op = p.querySelector('.rp-bot-op'), tElige = tBot1 + 1.1;
        if (op) {
          tocados.push(op);
          tocar(op, tElige);
          tl.fromTo(op, { backgroundColor: '#ffffff' }, { backgroundColor: '#dbe9ff', duration: 0.06, immediateRender: false }, tElige + 0.02);
        }
        aparecer(p.querySelector('.rp-enviado-2'), tElige + 0.2, { scale: 0.86, y: 6 }, 0.16);
        desplazar(p.querySelector('.rp-enviado-2'), tElige + 0.22);
        var tics2 = p.querySelector('.rp-enviado-2 .rp-ticks');
        if (tics2) { tocados.push(tics2); tl.fromTo(tics2, { color: '#9a9a9a' }, { color: '#34b7f1', duration: 0.04 }, tElige + 0.45); }
        var tBot2 = tElige + 1.2;
        escribiendo(tElige + 0.6, tBot2);
        aparecer(p.querySelector('.rp-bot-2'), tBot2, { y: 6, scale: 0.96 }, 0.18);
        desplazar(p.querySelector('.rp-bot-2'), tBot2 + 0.04);
      },
      function (p, t) {   // IA: pregunta, el agente busca y lee el sitio, responde citándolo
        var consulta = p.querySelector('.rp-ia-compositor .rp-escribe');
        var r = escribir(consulta, t, 1.74, false, {});
        var d = r.fin - 0.4;
        tocar(p.querySelector('.rp-ia-enviar'), d + 0.38);
        tl.to(p.querySelector('.rp-ia-compositor'), { autoAlpha: 0, duration: 0.08 }, d + 0.48);
        aparecer(p.querySelector('.rp-burbuja--yo'), d + 0.5, { y: 6 }, 0.14);
        aparecer(p.querySelector('.rp-agente'), d + 0.66, { y: 4 }, 0.1);
        var ico = p.querySelector('.rp-agente-ico');
        if (ico) { tocados.push(ico); tl.fromTo(ico, { rotation: 0 }, { rotation: 360, duration: 0.56 }, d + 0.66); }
        var paso1 = p.querySelector('.rp-paso--1'), paso2 = p.querySelector('.rp-paso--2');
        if (paso1 && paso2) {
          tocados.push(paso1, paso2);
          tl.to(paso1, { autoAlpha: 0, duration: 0.04 }, d + 0.92);
          tl.fromTo(paso2, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.04 }, d + 0.92);
        }
        tl.to(p.querySelector('.rp-agente'), { autoAlpha: 0, duration: 0.1 }, d + 1.18);
        aparecer(p.querySelector('.rp-burbuja--ia'), d + 1.22, { y: 6 }, 0.1);
        escribir(p.querySelector('.rp-stream'), d + 1.24, 0.5, true);
        aparecer(p.querySelector('.rp-ia-detalles'), d + 1.76, { y: 7 }, 0.25);
      }
    ];

    // 4) iPhone: ya está en su pantalla de inicio cuando llega la sección; cada app se abre DESDE su
    // ícono (toque + zoom) y se cierra de vuelta hacia él antes de abrir la siguiente.
    if (telefono) {
      var abierta = null, S0 = 0.5, ICONO = 15.5;   // las apps nacen a media escala, recortadas al tamaño y la forma de su ícono
      var inicioHome = telefono.querySelector('.rp-home');
      if (inicioHome) tocados.push(inicioHome);
      // Recorte inicial = el cuadrado redondeado del ícono (en coordenadas de la app, antes de escalar)
      function recorteIcono(p) {
        var cs = getComputedStyle(p), x = parseFloat(cs.getPropertyValue('--x')) || 50, y = parseFloat(cs.getPropertyValue('--y')) || 20;
        var ancho = p.offsetWidth || 1, alto = p.offsetHeight || 2, em = parseFloat(cs.fontSize) || 10;
        var w = ICONO / S0, h = w * ancho / alto, radio = 0.23 * (ICONO / 100 * ancho) / S0 / em;
        return 'inset(' + (y - h / 2).toFixed(2) + '% ' + (100 - x - w / 2).toFixed(2) + '% ' + (100 - y - h / 2).toFixed(2) + '% ' + (x - w / 2).toFixed(2) + '% round ' + radio.toFixed(2) + 'em)';
      }
      var RECORTE_TOTAL = 'inset(0% 0% 0% 0% round 0em)';
      orden.forEach(function (o, i) {
        var p = pantallas[i];
        if (!p) return;
        var E = ENTRADA_APP[i], ini = recorteIcono(p);
        tocados.push(p);
        if (abierta) {
          // cerrar la anterior: vuelve a su ícono; la pantalla de inicio recupera su tamaño
          tl.to(abierta.p, { scale: S0, clipPath: abierta.ini, duration: 0.3, ease: 'power2.inOut' }, E - 0.3)
            .to(abierta.p, { autoAlpha: 0, duration: 0.05, ease: 'none' }, E - 0.3 + 0.25);
          if (inicioHome) tl.fromTo(inicioHome, { scale: 0.94 }, { scale: 1, duration: 0.3, ease: 'power2.inOut', immediateRender: false }, E - 0.3);
        }
        if (apps[i]) {
          tl.to(apps[i], { scale: 0.93, duration: 0.05, ease: 'power2.out' }, E - 0.07);
          tl.to(apps[i], { scale: 1, duration: 0.1, ease: 'power2.out' }, E + 0.25);
        }
        // abrir: crece desde su ícono (recorte + escala con el mismo origen) y fundido corto; el inicio se aleja
        tl.fromTo(p, { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.07, ease: 'none' }, E);
        tl.fromTo(p, { scale: S0, clipPath: ini }, { scale: 1, clipPath: RECORTE_TOTAL, duration: 0.46, ease: 'power2.out' }, E);
        if (inicioHome) tl.fromTo(inicioHome, { scale: 1 }, { scale: 0.94, duration: 0.42, ease: 'power3.out', immediateRender: false }, E);
        if (ESCENAS[i]) ESCENAS[i](p, E + 0.36);
        abierta = { p: p, ini: ini };
      });
    }

    // 5) iPad del dueño: cada acción del cliente llega a la app real donde la vería. La app cambia con el
    //    negocio (fundido corto, como al cambiar de app) y, justo después de la acción, cambia lo que
    //    corresponde: sube una cifra, aparece una fila o se abre el chat.
    var VISTA_DE = [0, 1, 1, 2, 3];
    var telResena = pantallas[2];
    var FOCO_EXTRA = [];   // cambios de turno dentro de una conversación: [quién habla, momento]
    var DIALOGO = {
      2: function (abre) {   // Reseña: el dueño toca Responder, escribe y publica; María lo ve en su iPhone
        var resp = seccion.querySelector('.rpa-respuesta');
        tocar(seccion.querySelector('.rpa-boton--responder'), abre + 0.5);
        tl.set(seccion.querySelector('.rpa-boton--responder'), { display: 'none' }, abre + 0.6);   // sin dejar hueco
        aparecer(resp, abre + 0.6, { y: -6 }, 0.22);
        teclear(resp && resp.querySelector('.rpa-teclea'), abre + 0.78, 0.6);
        tocar(resp && resp.querySelector('.rpa-boton--publicar'), abre + 1.45);
        tl.to(resp && resp.querySelector('.rpa-boton--publicar'), { autoAlpha: 0, duration: 0.12 }, abre + 1.56);
        FOCO_EXTRA.push(['cliente', abre + 1.66]);
        aparecer(telResena && telResena.querySelector('.rp-respuesta-dueno'), abre + 1.78, { y: 18 }, 0.3);
      },
      3: function (abre) {   // Agenda: el hueco de las 17:30 se ocupa solo y queda programado el recordatorio
        var libre = seccion.querySelector('.rpa-ag-celda .rpa-ag-libre');
        if (libre) { tocados.push(libre); tl.fromTo(libre, { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.12, immediateRender: false }, abre + 0.05); }
        aparecer(seccion.querySelector('[data-aparece="3b"]'), abre + 0.95, { y: 8 }, 0.28);
      }
    };
    var $$ = function (sel) { return Array.prototype.slice.call(seccion.querySelectorAll(sel)); };
    vistas.forEach(function (v, k) { if (v) { tocados.push(v); tl.set(v, { autoAlpha: k === 0 ? 1 : 0 }, 0); } });
    orden.forEach(function (o, i) {
      var v = VISTA_DE[i];
      var t = ENTRADA_APP[i] + AVISO[i];
      var aviso = seccion.querySelector('[data-banner="' + i + '"]');
      var abre = aviso ? t + 0.65 : t;   // con aviso: baja, el dueño lo toca y se abre
      if (aviso) {
        tocados.push(aviso);
        tl.fromTo(aviso, { autoAlpha: 0, yPercent: -130 }, { autoAlpha: 1, yPercent: 0, duration: 0.28, ease: 'power3.out' }, t);
        tocar(aviso, t + 0.48);
        tl.to(aviso, { autoAlpha: 0, yPercent: -130, duration: 0.18, ease: 'power2.in' }, t + 0.6);
      }
      // La app anterior sigue en pantalla mientras el cliente actúa; cambia justo antes del resultado.
      if (i > 0 && v !== VISTA_DE[i - 1] && vistas[v]) {
        tl.to(vistas[VISTA_DE[i - 1]], { autoAlpha: 0, scale: 0.985, duration: 0.16, ease: 'power2.in' }, t - 0.42)
          .fromTo(vistas[v], { autoAlpha: 0, scale: 1.015 }, { autoAlpha: 1, scale: 1, duration: 0.22, ease: 'power3.out' }, t - 0.3);
      }
      // Cifras que suben un número (el nuevo entra desde abajo)
      $$('.rpa-cifra[data-escena="' + i + '"]').forEach(function (c) {
        var b = c.querySelectorAll('b');
        tocados.push(b[0], b[1]);
        tl.fromTo([b[0], b[1]], { yPercent: 0 }, { yPercent: -100, duration: 0.22, ease: 'power3.inOut' }, abre);
      });
      // Cifras que suben por segunda vez (tercer número)
      $$('.rpa-cifra[data-escena2="' + i + '"]').forEach(function (c) {
        var b = c.querySelectorAll('b');
        tl.to(b, { yPercent: -200, duration: 0.22, ease: 'power3.inOut' }, abre);
      });
      // Filas que se marcan un momento sin aparecer (ya estaban)
      $$('[data-resalta="' + i + '"]').forEach(function (el) {
        tocados.push(el);
        tl.fromTo(el, { outlineColor: 'rgba(26,115,232,.6)' }, { outlineColor: 'rgba(26,115,232,0)', duration: 0.6, ease: 'power2.out', immediateRender: false }, abre + 0.3);   // la fila ya está a la vista: sin marcar antes de tiempo
      });
      // Barra del minuto actual en Analytics
      $$('[data-crece="' + i + '"]').forEach(function (barra) {
        tocados.push(barra);
        tl.fromTo(barra, { scaleY: 0 }, { scaleY: 1, duration: 0.25, ease: 'power3.out' }, abre);
      });
      // Lo que aparece (fila nueva, reseña, chat de Camila)
      $$('[data-aparece="' + i + '"]').forEach(function (el) {
        tocados.push(el);
        var hueco = el.parentNode.classList.contains('rpa-wa-hueco') ? el.parentNode : null;
        if (hueco) { tocados.push(hueco); tl.fromTo(hueco, { gridTemplateRows: '0fr' }, { gridTemplateRows: '1fr', duration: 0.24, ease: 'power3.out' }, abre); }
        tl.fromTo(el, { autoAlpha: 0, y: hueco ? 0 : -10 }, { autoAlpha: 1, y: 0, duration: 0.26, ease: 'power3.out' }, abre + (hueco ? 0.06 : 0));
        if (el.classList.contains('rpa-resalta')) {
          tl.fromTo(el, { outlineColor: 'rgba(26,115,232,.6)' }, { outlineColor: 'rgba(26,115,232,0)', duration: 0.6, ease: 'power2.out' }, abre + 0.55);
        }
      });
      DIALOGO[i] && DIALOGO[i](abre);
    });

    // 6) Foco: habla uno a la vez. Mientras el cliente actúa, un velo crema cubre el iPad; cuando le llega
    //    el resultado al negocio, el velo pasa al iPhone. El dispositivo sigue sólido (no se transparenta
    //    el fondo): solo cambia la opacidad del velo.
    function velo(contenedor) {
      if (!contenedor) return null;
      var v = document.createElement('span');
      v.className = 'relato-velo';
      v.setAttribute('aria-hidden', 'true');
      contenedor.appendChild(v);
      tocados.push(v);
      return v;
    }
    var turnos = FOCO_EXTRA.slice();
    orden.forEach(function (o, i) {
      turnos.push(['cliente', Math.max(0.56, ENTRADA_APP[i] - 0.12)]);   // empieza el cliente (al tocar la app)
      turnos.push(['negocio', ENTRADA_APP[i] + AVISO[i] - 0.06]);        // le llega al negocio
    });
    turnos.sort(function (a, b) { return a[1] - b[1]; });
    if (!movil) {
      var veloCliente = velo(telefono), veloNegocio = velo($('.relato-escena'));
      var ladoCliente = [veloCliente].filter(Boolean);
      var ladoNegocio = [veloNegocio].filter(Boolean);
      var rolNegocio = $('.relato-zona--negocio') || $('.relato-rol-negocio'), rolCliente = $('.relato-zona--cliente') || $('.relato-rol-cliente');
      var foco = function (veloHabla, veloCalla, rolHabla, rolCalla, t) {
        tl.to(veloCalla, { opacity: 1, duration: 0.2, ease: 'power2.inOut' }, t)
          .to(veloHabla, { opacity: 0, duration: 0.2, ease: 'power2.inOut' }, t);
        if (rolCalla) tl.to(rolCalla, { opacity: 0.45, duration: 0.2, ease: 'power2.inOut' }, t);
        if (rolHabla) tl.to(rolHabla, { opacity: 1, duration: 0.2, ease: 'power2.inOut' }, t);
      };
      turnos.forEach(function (q) {
        if (q[0] === 'cliente') foco(ladoCliente, ladoNegocio, rolCliente, rolNegocio, q[1]);
        else foco(ladoNegocio, ladoCliente, rolNegocio, rolCliente, q[1]);
      });
      var finFoco = ENTRADA_APP[ENTRADA_APP.length - 1] + AVISO[AVISO.length - 1] + 1.2;
      tl.to(ladoCliente.concat(ladoNegocio), { opacity: 0, duration: 0.2, ease: 'power2.inOut' }, finFoco)
        .to([rolCliente, rolNegocio].filter(Boolean), { opacity: 1, duration: 0.2, ease: 'power2.inOut' }, finFoco);
    } else {
      // Móvil: en pantalla solo el equipo que habla. Al cambiar de turno, los dos lados se desplazan juntos
      // (como un carrusel): el cliente sale por la izquierda y el negocio entra por la derecha, y al revés.
      // Solo transform y opacidad; el cambio termina justo antes de que el equipo actúe.
      var LADO = { cliente: { el: rm.cliente, fuera: -100 }, negocio: { el: rm.negocio, fuera: 100 } };
      tocados.push(rm.cliente, rm.negocio);
      tl.set(rm.cliente, { xPercent: -100, autoAlpha: 0 }, 0).set(rm.negocio, { xPercent: 100, autoAlpha: 0 }, 0);
      var habla = null, DUR_CAMBIO = 0.3;
      turnos.forEach(function (q) {
        if (q[0] === habla) return;
        var t = Math.max(0.3, q[1] - DUR_CAMBIO), entra = LADO[q[0]], sale = habla && LADO[habla];
        if (sale) tl.fromTo(sale.el, { xPercent: 0, autoAlpha: 1 }, { xPercent: sale.fuera, autoAlpha: 1, duration: DUR_CAMBIO, ease: 'power3.out', immediateRender: false }, t)
          .set(sale.el, { autoAlpha: 0 }, t + DUR_CAMBIO);
        tl.fromTo(entra.el, { xPercent: entra.fuera, autoAlpha: 1 }, { xPercent: 0, autoAlpha: 1, duration: DUR_CAMBIO, ease: 'power3.out', immediateRender: false }, t);
        habla = q[0];
      });
    }

    // 6b) Puente entre los dos espacios (solo escritorio). Una unión suave oscurece el corte entre las dos fotos y, sobre ella,
    //     una línea fina conecta el iPhone con el iPad: cuando el cliente actúa, una tarjeta sale por la línea y llega al iPad
    //     justo cuando le baja el aviso al dueño. Un solo viaje por capítulo, sin bucles; solo transform y opacidad.
    var puente = null;
    var split = !movil && seccion.querySelector('.relato-split');
    if (split) {
      var AVISOS = ['Visita nueva', 'Indicaciones', 'Reseña nueva', 'Hora agendada', 'Consulta nueva'];
      puente = document.createElement('div');
      puente.className = 'relato-vinculo';
      puente.setAttribute('aria-hidden', 'true');
      puente.innerHTML = '<span class="rpu-hilo"></span><span class="rpu-luz"></span><div class="rpu-pista">' +
        AVISOS.map(function (a) { return '<div class="rpu-viaje"><span class="rpu-tarjeta"><i></i>' + a + '</span></div>'; }).join('') + '</div>';
      var union = document.createElement('div');
      union.className = 'relato-union';
      union.setAttribute('aria-hidden', 'true');
      split.appendChild(union);
      split.appendChild(puente);
      var luz = puente.querySelector('.rpu-luz');
      var viajes = Array.prototype.slice.call(puente.querySelectorAll('.rpu-viaje'));
      var tarjetas = Array.prototype.slice.call(puente.querySelectorAll('.rpu-tarjeta'));
      tocados.push(luz);
      Array.prototype.push.apply(tocados, viajes);
      Array.prototype.push.apply(tocados, tarjetas);
      tl.set(viajes, { xPercent: -100 }, 0).set(tarjetas, { autoAlpha: 0, scale: 0.94 }, 0).set(luz, { opacity: 0 }, 0);
      orden.forEach(function (o, i) {
        if (!viajes[i]) return;
        var t = ENTRADA_APP[i] + AVISO[i], s = t - 0.7;   // llega cuando baja el aviso en el iPad
        tl.fromTo(viajes[i], { xPercent: -100 }, { xPercent: 0, duration: 0.56, ease: 'power3.inOut', immediateRender: false }, s)
          .fromTo(tarjetas[i], { autoAlpha: 0, scale: 0.94 }, { autoAlpha: 1, scale: 1, duration: 0.14, ease: 'power2.out', immediateRender: false }, s)
          .to(tarjetas[i], { autoAlpha: 0, duration: 0.14, ease: 'power2.out' }, t - 0.1)
          .fromTo(luz, { opacity: 0 }, { opacity: 1, duration: 0.2, ease: 'power2.out', immediateRender: false }, s)
          .to(luz, { opacity: 0, duration: 0.3, ease: 'power2.out' }, t - 0.08);
      });
    }

    // 7) Explicación paso a paso (columna izquierda): un capítulo a la vez; cada paso aparece cuando
    //    ocurre en los equipos y el anterior queda atenuado, para leer la secuencia completa.
    var guionCaps = porIndice('data-guion', 5);
    var indice = Array.prototype.slice.call(document.querySelectorAll('.relato-indice [data-indice]'));
    var ESTADO_HECHO = { opacity: 1, backgroundColor: '#1c231e', color: '#eef1e9', scale: 1,
      boxShadow: 'inset 0 0 0 1px rgba(232,240,226,.12)', duration: 0.24, ease: 'power2.out' };
    PASOS.forEach(function (momentos, c) {
      var cap = guionCaps[c];
      if (!cap) return;
      var entra = momentos[0] - 0.14;
      tocados.push(cap);
      if (c > 0 && guionCaps[c - 1]) tl.to(guionCaps[c - 1], { autoAlpha: 0, y: -16, duration: 0.18, ease: 'power2.in' }, entra - 0.04);
      tl.fromTo(cap, { autoAlpha: 0, y: 18 }, { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power3.out' }, entra);
      if (indice[c]) {   // índice: el capítulo en curso se destaca; el anterior queda en color (ya pasó)
        tocados.push(indice[c], indice[c].querySelector('svg'));
        tl.to(indice[c], { opacity: 1, backgroundColor: '#93c02f', color: '#0d110f', scale: 1.06,
          boxShadow: '0 12px 26px -12px rgba(0,0,0,.7)', duration: 0.24, ease: 'power3.out' }, entra)
          .to(indice[c].querySelector('svg'), { filter: 'grayscale(0)', duration: 0.24 }, entra);
        if (c > 0 && indice[c - 1]) tl.to(indice[c - 1], ESTADO_HECHO, entra);
      }
      var ico = cap.querySelector('.rg-ico');   // el ícono del canal entra primero, con un pequeño rebote
      if (ico) { tocados.push(ico); tl.fromTo(ico, { scale: 0.35, autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.55, ease: 'back.out(2)' }, entra + 0.06); }
      var pasos = cap.querySelectorAll('.rg-paso');
      // "Cómo lo logramos": aparece poco después del último paso y queda hasta el capítulo siguiente
      var como = cap.querySelector('.rg-como');
      // En móvil se ve solo el paso en curso (todos ocupan el mismo lugar): el anterior sale hacia arriba y el nuevo
      // entra desde abajo. «Cómo lo logramos» toma ese lugar al final del capítulo y queda durante la pausa.
      var finC = c < PASOS.length - 1 ? PASOS[c + 1][0] - 0.3 : PASOS[c][2] + 1.85;
      var tComo = movil ? finC - 0.3 : momentos[2] + 0.4;
      if (como) { tocados.push(como); tl.fromTo(como, { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 0.32, ease: 'power3.out' }, tComo); }
      if (movil && como && pasos[2]) tl.to(pasos[2], { autoAlpha: 0, y: -10, duration: 0.14, ease: 'power1.out' }, tComo - 0.16);
      momentos.forEach(function (m, k) {
        if (!pasos[k]) return;
        tocados.push(pasos[k]);
        tl.fromTo(pasos[k], { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.3, ease: 'power3.out' }, m);
        if (k > 0) {
          if (movil) tl.to(pasos[k - 1], { autoAlpha: 0, y: -10, duration: 0.14, ease: 'power1.out' }, m - 0.16);   // sale antes de que entre el siguiente: nunca se superponen
          else tl.to(pasos[k - 1], { opacity: 0.4, duration: 0.2, ease: 'power2.out' }, m);
        }
      });
    });
    // Altura estándar: todos los capítulos parten a la misma altura, la que le corresponde al más alto (el 1) centrado en su
    // zona. Así el bloque no cambia de posición según el largo del texto. Se recalcula al cambiar el tamaño de la ventana.
    var guionCont = seccion.querySelector('.relato-guion');
    function fijarAlturaCapitulos() {
      if (!guionCont || !guionCaps.length) return;
      guionCont.style.setProperty('--ajuste', 1);   // se mide sin escala
      var alto = 0;
      guionCaps.forEach(function (g) {
        if (!g) return;
        var cab = g.querySelector('.rg-cab'), como = g.querySelector('.rg-como');
        if (!cab || !como) return;
        alto = Math.max(alto, como.offsetTop + como.offsetHeight - cab.offsetTop);
      });
      // El bloque (el más alto, el capítulo 1) se centra entre la barra superior y los botones, dejando 42 px libres sobre ellos
      // (ahí aparece el aviso «Recorre la solución…»). Si no cabe, se reduce hasta un 14 % en pantallas bajas.
      var nav = seccion.querySelector('.relato-indice'), mr = marco.getBoundingClientRect(), gr = guionCont.getBoundingClientRect();
      var ini = 88, fin = nav ? nav.getBoundingClientRect().top - mr.top - 42 : gr.bottom - mr.top;
      var disp = Math.max(0, fin - ini);
      var f = alto > 0 ? Math.max(0.86, Math.min(1, disp / alto)) : 1;
      var arriba = ini + Math.max(0, (disp - alto * f) / 2);
      guionCont.style.setProperty('--ajuste', f.toFixed(3));
      guionCont.style.setProperty('--cap-desfase', Math.max(0, Math.round((arriba - (gr.top - mr.top)) / f)) + 'px');
    }
    if (!movil) {
      fijarAlturaCapitulos();
      window.addEventListener('resize', fijarAlturaCapitulos);
      ST.addEventListener('refresh', fijarAlturaCapitulos);
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(fijarAlturaCapitulos);
    }
    // Cada ícono del índice reproduce su capítulo desde el inicio.
    var repetir = Array.prototype.slice.call(seccion.querySelectorAll('[data-repetir]'));
    function irACapitulo(ev) { reproducirCap(+ev.currentTarget.getAttribute('data-repetir')); }
    repetir.forEach(function (b) { b.addEventListener('click', irACapitulo); });

    // 8) Reproducción automática por capítulos. La sección ocupa una pantalla (no se fija): al llegar parte el
    //    capítulo 1; al terminar cada uno espera unos segundos (para leer "Cómo lo logramos") y sigue con el
    //    siguiente; después del 6 aparece el cierre. Pausar/Reproducir, anterior y siguiente junto a los íconos.
    //    Se pausa si la sección sale de la pantalla y se retoma al volver.
    var resumen = document.querySelector('.relato-resumen');
    var VEL = 1.4, ESPERA = 3.6, FIN_RELATO = FIN_ULTIMO + 1.9;   // segundos por unidad de la línea de tiempo; pausa entre capítulos
    var reproduccion = null, esperaSiguiente = null, capEnCurso = 0, enPausa = false, empezado = false, aLaVista = false;
    var control = seccion.querySelector('.relato-control');
    var btnPausa = control && control.querySelector('.rc-pausa'), btnAntCap = control && control.querySelector('.rc-ant'), btnSigCap = control && control.querySelector('.rc-sig');
    function inicioCap(c) { return movil && c === 0 ? 0.3 : Math.max(0.3, PASOS[c][0] - 0.2); }   // móvil: el iPhone entra al partir
    function finCap(c) { return c < PASOS.length - 1 ? PASOS[c + 1][0] - 0.3 : PASOS[c][2] + 1.85; }
    // Traspaso del ícono del capítulo: al terminar, el ícono grande junto a «Capítulo N» se encoge y se desvanece en su
    // lugar (sin viajar: así no cruza la caja de descripción) y, un instante después, su botón del índice lo recibe con
    // un rebote y un anillo. Solo en reproducción continua; con pausa, saltos o navegación manual no hay efecto.
    var vuelo = { espera: null, tl: null, destino: null };
    var DURACION_VUELO = 0.8;
    function terminarVuelo() {
      if (vuelo.tl) { vuelo.tl.kill(); vuelo.tl = null; }
      if (vuelo.destino) { vuelo.destino.classList.remove('ri-llega'); vuelo.destino = null; }
    }
    function limpiarVuelo() {
      if (vuelo.espera) { vuelo.espera.kill(); vuelo.espera = null; }
      terminarVuelo();
      guionCaps.forEach(function (g) { if (g) g.classList.remove('vuela'); });
    }
    function lanzarVuelo(c) {
      var cap = guionCaps[c], boton = indice[c];
      if (!cap || !boton || enPausa || !aLaVista) return;
      terminarVuelo();
      cap.classList.add('vuela');   // el ícono grande se va (animación CSS: encoge y se desvanece)
      vuelo.destino = boton;
      vuelo.tl = gsap.timeline()
        .call(function () { boton.classList.add('ri-llega'); }, null, 0.32)   // el botón del índice lo recibe
        .call(function () { boton.classList.remove('ri-llega'); vuelo.destino = null; }, null, DURACION_VUELO + 0.4);
    }
    function detener() {
      if (reproduccion) { reproduccion.kill(); reproduccion = null; }
      if (esperaSiguiente) { esperaSiguiente.kill(); esperaSiguiente = null; }
      limpiarVuelo();
    }
    function actualizarControl() {
      if (!control) return;
      control.classList.toggle('en-pausa', enPausa);
      if (btnPausa) { btnPausa.setAttribute('aria-label', enPausa ? 'Reproducir' : 'Pausar'); btnPausa.title = enPausa ? 'Reproducir' : 'Pausar'; }
      if (btnAntCap) btnAntCap.disabled = capEnCurso === 0;
      if (btnSigCap) btnSigCap.disabled = capEnCurso >= PASOS.length;
    }
    function reproducirCap(c) {
      detener();
      empezado = true;
      if (saltado) enPausa = true;   // tras saltar: cada capítulo se muestra completo, listo para leer
      capEnCurso = Math.max(0, Math.min(PASOS.length, c));
      if (movil) seccion.setAttribute('data-rm-cap', capEnCurso);   // qué parte del iPad se acerca (css)
      seccion.classList.toggle('relato-en-cierre', capEnCurso === PASOS.length);
      if (capEnCurso === PASOS.length) {   // el cierre
        reproduccion = tl.tweenFromTo(finCap(PASOS.length - 1), FIN_RELATO, { duration: 2.4, ease: 'none' });
        saltado = true; marcarSalto();   // terminada: aviso y luego scroll libre
        mostrarPista();
        liberarTrasAviso();
      } else {
        reproduccion = tl.tweenFromTo(inicioCap(capEnCurso), finCap(capEnCurso),
          { duration: (finCap(capEnCurso) - inicioCap(capEnCurso)) * VEL, ease: 'none', onComplete: alTerminarCap });
      }
      if (enPausa || !aLaVista) {
        reproduccion.pause();
        // En pausa, el capítulo elegido se muestra completo (listo para leer); al reproducir, parte desde su inicio
        if (enPausa) tl.time(capEnCurso === PASOS.length ? FIN_RELATO : finCap(capEnCurso) - 0.02);
      }
      actualizarControl();
    }
    function alTerminarCap() {
      var c = capEnCurso;
      esperaSiguiente = gsap.delayedCall(ESPERA, function () { reproducirCap(capEnCurso + 1); });
      if (enPausa || !aLaVista) { esperaSiguiente.pause(); return; }
      vuelo.espera = gsap.delayedCall(ESPERA - DURACION_VUELO - 0.5, function () { lanzarVuelo(c); });   // sale tras leer «Cómo lo logramos»
    }
    function pausar() {
      if (reproduccion) reproduccion.pause(); if (esperaSiguiente) esperaSiguiente.pause();
      if (vuelo.espera) vuelo.espera.pause(); terminarVuelo();   // un vuelo en curso se cierra: no queda nada flotando
      guionCaps.forEach(function (g) { if (g) g.classList.remove('vuela'); });
    }
    function reanudar() {
      if (reproduccion) reproduccion.resume(); if (esperaSiguiente) esperaSiguiente.resume();
      if (vuelo.espera) vuelo.espera.resume();
    }
    function alternarPausa() {
      enPausa = !enPausa;
      if (enPausa) pausar(); else if (!empezado) reproducirCap(0); else reanudar();
      actualizarControl();
    }
    function capAnterior() { reproducirCap(capEnCurso - 1); }
    function capSiguiente() { reproducirCap(capEnCurso + 1); }
    // "Saltar animación": detiene la reproducción y muestra el cierre, con los íconos destacados y el mensaje
    // "Recorre la solución paso a paso con estos botones"; el botón desaparece y el scroll se libera tras el aviso.
    var saltado = false, btnSaltarAnim = seccion.querySelector('.relato-saltar-anim');
    function mostrarPista() {   // aviso breve junto a los íconos: aparece y se difumina
      seccion.classList.remove('pista-aviso'); void seccion.offsetWidth; seccion.classList.add('pista-aviso');
    }
    function marcarSalto() {
      seccion.classList.toggle('relato-saltado', saltado);
    }
    // Tras saltar (o al terminar sola): aviso destacado ~2,5 s y luego el scroll queda libre (sin botón "Continuar")
    var timerLibre = null;
    function liberarTrasAviso() { clearTimeout(timerLibre); timerLibre = setTimeout(liberar, 2500); }
    function saltarOContinuar() {   // "Saltar animación": se queda en la sección, capítulo 1 completo + aviso
      if (saltado) return;
      saltado = true; enPausa = true;
      marcarSalto();
      reproducirCap(0);
      mostrarPista();
      clearTimeout(timerLibre); liberar();   // el scroll queda libre al instante; el aviso sigue visible
      var primero = seccion.querySelector('.relato-indice [data-indice]');
      if (primero) primero.focus({ preventScroll: true });
    }
    if (btnSaltarAnim) btnSaltarAnim.addEventListener('click', saltarOContinuar);
    if (btnPausa) btnPausa.addEventListener('click', alternarPausa);
    if (btnAntCap) btnAntCap.addEventListener('click', capAnterior);
    if (btnSigCap) btnSigCap.addEventListener('click', capSiguiente);
    // La sección se fija un tramo corto (2 pantallas) mientras la animación está en curso, para que no se pase de largo; al saltarla
    // o terminarla (liberar) el tramo se reduce a 1 px y la página sigue de inmediato hacia Servicios.
    var fijacion = movil ? null : ST.create({
      trigger: seccion, start: 'top top', end: function () { return '+=' + Math.round(window.innerHeight * 2); },
      pin: true, invalidateOnRefresh: true
    });
    // Bloqueo: mientras la animación está en curso no se puede bajar más allá de la sección. Se libera al tocar
    // "Saltar animación", cuando la animación termina sola o al usar un enlace del menú. Subir siempre se puede.
    var libre = false;
    function liberar() {
      if (libre) return;
      libre = true; seccion.classList.add('relato-libre');
      // Con la animación saltada o terminada ya no hay nada que retener: se suelta solo el pin del relato (sin refrescar los demás, que dejaba
      // el pin del hero en su posición final y la página en negro al volver arriba). La persona está justo al inicio del tramo, así que no hay salto.
      if (fijacion) fijacion.kill(true);
      if (window.refrescarServicios) window.refrescarServicios();   // las tarjetas de Servicios recalculan solo su posición
    }
    function avisarBloqueo() {
      if (!btnSaltarAnim || avisarBloqueo._t || saltado) return;   // tras saltar ya se ve el aviso
      btnSaltarAnim.classList.remove('llama'); void btnSaltarAnim.offsetWidth; btnSaltarAnim.classList.add('llama');
      avisarBloqueo._t = setTimeout(function () { avisarBloqueo._t = null; }, 900);
    }
    function sujetar() {
      if (libre || !fijacion) return;
      var tope = fijacion.start + 2;
      if (window.scrollY > tope + 1) {
        if (window.lenis) window.lenis.scrollTo(tope, { immediate: true, force: true }); else window.scrollTo(0, tope);
        avisarBloqueo();
      }
    }
    function alClicMenu(ev) { var a = ev.target.closest && ev.target.closest('a[href^="#"]'); if (a && a.getAttribute('href') !== '#inicio') liberar(); }
    if (!movil) {   // en móvil el scroll nunca se bloquea
      if (window.lenis) window.lenis.on('scroll', sujetar);
      window.addEventListener('scroll', sujetar, { passive: true });
      document.addEventListener('click', alClicMenu, true);
    }
    // Parte cuando la sección llega arriba (justo cuando terminan de volar los íconos de la introducción). Si se
    // vuelve a subir, la línea de tiempo vuelve a 0 (escenario oculto) para que la introducción se vea igual.
    function volverCargada() {
      enPausa = true;
      // Queda en el cuadro final de donde iba; si había llegado al cierre, en el final del capítulo 6
      reproducirCap(Math.min(capEnCurso, PASOS.length - 1));
      mostrarPista();
    }
    var tramoRelato = movil ? null : ST.create({
      trigger: seccion, start: 'top 2px',
      onEnter: function () {
        aLaVista = true; seccion.classList.add('relato-en-curso');
        introVista = true;   // desde ahora la introducción queda en su cuadro final
        if (saltado) { volverCargada(); return; }   // ya la vio o la saltó: queda en su cuadro final
        if (!empezado) reproducirCap(0); else if (!enPausa) reanudar();
      },
      onEnterBack: function () { aLaVista = true; seccion.classList.add('relato-en-curso'); if (saltado) volverCargada(); },
      onLeaveBack: function () {
        aLaVista = false; seccion.classList.remove('relato-en-curso'); pausar();
        // Si ya saltó la animación, no se reinicia en esta visita (solo al recargar la página): se oculta el
        // escenario para que la introducción se vea limpia, pero se conserva el capítulo y el modo lectura.
        // nada se rebobina: el escenario se desvanece con el scroll (fundido con la intro)
      }
    });
    // Si la sección sale de la pantalla hacia abajo (o vuelve), pausa y retoma
    var vigia;
    if (!movil) {
      vigia = new IntersectionObserver(function (e) {
        var visible = e[0].isIntersecting;
        if (!empezado) return;
        aLaVista = visible;
        if (visible && !enPausa) reanudar(); else pausar();
      }, { threshold: 0.35 });
      vigia.observe(seccion);
    } else {
      // Móvil: el escenario queda pegado arriba (position: sticky) un tramo corto, con scroll nativo y libre.
      // Parte cuando se ve casi entero; se pausa si sale de la pantalla y se retoma al volver.
      seccion.setAttribute('data-rm-cap', 0);
      tl.time(inicioCap(0));   // escenario listo (sin equipos aún) mientras la persona llega
      vigia = new IntersectionObserver(function (e) {
        var r = e[0].intersectionRatio;
        if (r >= 0.6 && !aLaVista) {
          aLaVista = true; seccion.classList.add('relato-en-curso'); document.documentElement.classList.add('relato-en-pantalla');
          if (!empezado) reproducirCap(0); else if (saltado) volverCargada(); else if (!enPausa) reanudar();
        } else if (r < 0.35 && aLaVista) {
          aLaVista = false; seccion.classList.remove('relato-en-curso'); document.documentElement.classList.remove('relato-en-pantalla');
          pausar();
        }
      }, { threshold: [0, 0.35, 0.6, 0.9] });
      vigia.observe(pin);
    }
    // Móvil: deslizar a los lados cambia de capítulo (sin bloquear el scroll vertical)
    var toque = null;
    function alTocar(ev) { var p = ev.touches[0]; toque = { x: p.clientX, y: p.clientY, t: Date.now() }; }
    function alSoltar(ev) {
      if (!toque) return;
      var p = ev.changedTouches[0], dx = p.clientX - toque.x, dy = p.clientY - toque.y, dt = Date.now() - toque.t;
      toque = null;
      if (Math.abs(dx) < 50 || Math.abs(dx) < Math.abs(dy) * 1.5 || dt > 700) return;
      if (dx < 0 && capEnCurso < PASOS.length) capSiguiente();
      else if (dx > 0 && capEnCurso > 0) capAnterior();
    }
    if (movil) {
      rm.equipo.addEventListener('touchstart', alTocar, { passive: true });
      rm.equipo.addEventListener('touchend', alSoltar, { passive: true });
    }
    actualizarControl();
    function abrirResumen() {
      if (!resumen) return;
      var lista = resumen.querySelector('.rr-capitulos'), pestanas = resumen.querySelector('.rr-pestanas');
      if (!lista.childElementCount) {
        // Un capítulo a la vez (sin scroll): pestañas con los íconos del índice + el capítulo completo, grande
        var iconos = Array.prototype.slice.call(seccion.querySelectorAll('.relato-indice [data-indice] svg'));
        guionCaps.forEach(function (cap, i) {
          if (!cap) return;
          var tab = document.createElement('button');
          tab.type = 'button'; tab.className = 'rr-tab'; tab.setAttribute('role', 'tab'); tab.id = 'rr-tab-' + i;
          tab.setAttribute('aria-controls', 'rr-cap-' + i);
          tab.innerHTML = (iconos[i] ? iconos[i].outerHTML : '') + '<span>' + cap.querySelector('.rg-eti').textContent.split('·').pop().trim() + '</span>';
          tab.addEventListener('click', function () { verCapitulo(i, true); });
          pestanas.appendChild(tab);
          var art = document.createElement('article');
          art.className = 'rr-cap'; art.id = 'rr-cap-' + i; art.setAttribute('role', 'tabpanel'); art.setAttribute('aria-labelledby', 'rr-tab-' + i);
          var pasos = Array.prototype.map.call(cap.querySelectorAll('.rg-paso'), function (p, k) {
            var quien = p.querySelector('.rg-quien');
            return '<li><span class="rr-n">' + (k + 1) + '</span><div><p class="rr-quien ' + quien.className.replace('rg-quien', 'rr-q') + '">' + quien.textContent +
              '</p><p class="rr-txt">' + p.querySelector('.rg-txt').textContent + '</p></div></li>';
          }).join('');
          var como = cap.querySelector('.rg-como-txt');
          art.innerHTML = '<p class="rr-cap-eti">' + cap.querySelector('.rg-eti').textContent + '</p>' +
            '<h3>' + cap.querySelector('.rg-titulo').textContent + '</h3><div class="rr-cap-grilla"><ol>' + pasos + '</ol>' +
            (como ? '<div class="rr-como"><p class="rr-como-eti">Cómo lo logramos</p><p>' + como.textContent + '</p></div>' : '') + '</div>';
          lista.appendChild(art);
        });
        pestanas.addEventListener('keydown', function (ev) {
          if (ev.key !== 'ArrowRight' && ev.key !== 'ArrowLeft') return;
          ev.preventDefault();
          verCapitulo((capActual + (ev.key === 'ArrowRight' ? 1 : -1) + guionCaps.length) % guionCaps.length, true);
        });
      }
      verCapitulo(capActual, false);
      if (window.lenis) window.lenis.stop();
      if (resumen.showModal) resumen.showModal(); else resumen.setAttribute('open', '');
    }
    var capActual = 0;
    function verCapitulo(i, enfocar) {
      capActual = i;
      Array.prototype.forEach.call(resumen.querySelectorAll('.rr-tab'), function (t, k) {
        t.setAttribute('aria-selected', k === i ? 'true' : 'false'); t.tabIndex = k === i ? 0 : -1;
        if (k === i && enfocar) t.focus();
      });
      Array.prototype.forEach.call(resumen.querySelectorAll('.rr-cap'), function (c, k) { c.hidden = k !== i; });
      var ant = resumen.querySelector('.rr-ant'), sig = resumen.querySelector('.rr-sig');
      if (ant) ant.disabled = i === 0;
      if (sig) sig.disabled = i === guionCaps.length - 1;
    }
    function alCerrarResumen() { if (window.lenis) window.lenis.start(); }
    function cerrarResumen() { if (resumen.close) resumen.close(); else resumen.removeAttribute('open'); alCerrarResumen(); }
    var btnCerrar = resumen && resumen.querySelector('.rr-cerrar');
    var btnLeer = seccion.querySelector('.relato-leer-btn');
    function leerDesdeCierre() { capActual = 0; abrirResumen(); }
    if (btnLeer) btnLeer.addEventListener('click', leerDesdeCierre);
    if (btnCerrar) btnCerrar.addEventListener('click', cerrarResumen);
    var btnAnt = resumen && resumen.querySelector('.rr-ant'), btnSig = resumen && resumen.querySelector('.rr-sig');
    function anterior() { if (capActual > 0) verCapitulo(capActual - 1, false); }
    function siguiente() { if (capActual < guionCaps.length - 1) verCapitulo(capActual + 1, false); }
    if (btnAnt) btnAnt.addEventListener('click', anterior);
    if (btnSig) btnSig.addEventListener('click', siguiente);
    if (resumen) resumen.addEventListener('close', alCerrarResumen);

    var cierre = $('.relato-final');
    var cierreTexto = cierre && cierre.querySelectorAll('.relato-cierre-antes, .relato-h, .relato-p, .relato-puente, .relato-leer');
    var cierreLinea = cierre && cierre.querySelector('.relato-cierre-linea');
    if (indice[4]) tl.to(indice[4], ESTADO_HECHO, FIN_ULTIMO + 0.2);
    // (el aviso "Recorre la solución…" no va en la línea de tiempo: ver mostrarPista)
    if (cierre) {
      tl.fromTo(cierre, { autoAlpha: 0, yPercent: 8 }, { autoAlpha: 1, yPercent: 0, duration: 0.8, ease: 'power2.inOut' }, FIN_ULTIMO + 0.2);
      tl.fromTo(cierreTexto, { autoAlpha: 0, y: 28 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.22, ease: 'power3.out' }, FIN_ULTIMO + 0.65);
      tl.fromTo(cierreLinea, { scaleX: 0 }, { scaleX: 1, duration: 0.7, ease: 'power2.inOut' }, FIN_ULTIMO + 1.0);
    }

    // El panel de respuesta de WhatsApp ya no se muestra: la notificación ampliada trae el mismo
    // mensaje y su botón "Responder".
    var respuesta = $('.relato-respuesta');

    return function () {
      if (entrada.scrollTrigger) entrada.scrollTrigger.kill();
      entrada.kill();
      if (introRecorrido && introLugar.parentNode) {
        introLugar.parentNode.insertBefore(introRecorrido, introLugar);
        introLugar.remove();
        gsap.set([introRecorrido, introLinea].concat(Array.from(introTexto)), { clearProps: 'all' });
        introRecorrido.classList.remove('ib-activo');
      }
      gsap.set([hero.querySelector('.hero-texto'), hero.querySelector('.hero-media'), $('.relato-historia'), $('.relato-escena'), $('.relato-rol-negocio')], { clearProps: 'all' });
      if (rotulos && contenedorRotulos) contenedorRotulos.insertBefore(rotulos, telefono);
      Array.prototype.forEach.call(seccion.querySelectorAll('.relato-velo'), function (v) { v.remove(); });
      if (puente) { puente.remove(); var uni = seccion.querySelector('.relato-union'); if (uni) uni.remove(); }
      repetir.forEach(function (b) { b.removeEventListener('click', irACapitulo); });
      window.removeEventListener('resize', fijarAlturaCapitulos);
      ST.removeEventListener('refresh', fijarAlturaCapitulos);
      if (guionCont) { guionCont.style.removeProperty('--cap-desfase'); guionCont.style.removeProperty('--ajuste'); }
      detener();
      if (tramoRelato) tramoRelato.kill();
      if (window.lenis) window.lenis.off('scroll', sujetar);
      window.removeEventListener('scroll', sujetar);
      document.removeEventListener('click', alClicMenu, true);
      seccion.classList.remove('relato-libre');
      if (fijacion) fijacion.kill(true);
      vigia.disconnect();
      if (btnPausa) btnPausa.removeEventListener('click', alternarPausa);
      if (btnSaltarAnim) btnSaltarAnim.removeEventListener('click', saltarOContinuar);
      clearTimeout(timerLibre);
      seccion.classList.remove('relato-en-curso', 'relato-saltado', 'relato-en-cierre', 'pista-aviso');
      if (btnAntCap) btnAntCap.removeEventListener('click', capAnterior);
      if (btnSigCap) btnSigCap.removeEventListener('click', capSiguiente);
      if (btnLeer) btnLeer.removeEventListener('click', leerDesdeCierre);
      if (btnCerrar) btnCerrar.removeEventListener('click', cerrarResumen);
      window.removeEventListener('resize', colocarFotos);
      ST.removeEventListener('refresh', colocarFotos);
      marco.classList.remove('con-fotos');
      seccion.classList.remove('relato-activo', 'relato-movil');
      seccion.removeAttribute('data-rm-cap');
      document.documentElement.classList.remove('relato-en-pantalla');
      if (rm) {
        rm.equipo.removeEventListener('touchstart', alTocar);
        rm.equipo.removeEventListener('touchend', alSoltar);
        window.removeEventListener('resize', colocarMovil);
        rm.marcas.forEach(function (par) { par[1].parentNode.insertBefore(par[0], par[1]); par[1].remove(); });
        rm.equipo.remove();
        var zc = $('.relato-zona--cliente');
        if (zc) { zc.style.backgroundSize = ''; zc.style.backgroundPosition = ''; }
      }
      gsap.set([marco, telefono].concat(caps, ideas, pantallas, apps, notifs, tocados, [respuesta, cierre, cierreLinea], Array.from(cierreTexto || [])).filter(Boolean), { clearProps: 'all' });
    };
  });

  // Con "reducir movimiento": los 5 capítulos quedan apilados y quietos; cada uno aparece con un fundido corto.
  mm.add('(prefers-reduced-motion: reduce)', function () {
    if (!('IntersectionObserver' in window)) return;
    var capsQuietos = Array.prototype.slice.call(seccion.querySelectorAll('.rg-cap'));
    seccion.classList.add('relato-quieto');
    var ojo = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('visto'); ojo.unobserve(e.target); } });
    }, { threshold: 0.15 });
    capsQuietos.forEach(function (c) { ojo.observe(c); });
    return function () {
      ojo.disconnect();
      seccion.classList.remove('relato-quieto');
      capsQuietos.forEach(function (c) { c.classList.remove('visto'); });
    };
  });

  // Un único refresco tardío (tras fuentes y carga, ya pasada la entrada del hero) y solo si el alto de la página cambió
  var altoInicial = document.documentElement.scrollHeight;
  Promise.all([
    document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve(),
    new Promise(function (ok) { if (document.readyState === 'complete') ok(); else window.addEventListener('load', ok, { once: true }); })
  ]).then(function () {
    setTimeout(function () { if (Math.abs(document.documentElement.scrollHeight - altoInicial) > 1) ST.refresh(); }, 2000);
  });

  /* Entrada del hero: se anima con GSAP (los estilos en línea sobreviven cuando ScrollTrigger mueve el hero en el DOM;
     una animación CSS se reiniciaría y parpadearía). Una sola vez, al terminar de montar el pin. */
  requestAnimationFrame(function () {
    var textos = document.querySelectorAll('.hero-texto > *');
    if (textos.length && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      gsap.set(textos, { autoAlpha: 0, y: 18 });
      document.documentElement.classList.add('hero-listo');
      gsap.to(textos, { autoAlpha: 1, y: 0, duration: 0.9, ease: 'power3.out', stagger: 0.08, delay: 0.05, clearProps: 'transform' });
    } else document.documentElement.classList.add('hero-listo');
  });
})();
