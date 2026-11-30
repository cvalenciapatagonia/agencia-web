(function () {
  'use strict';

  const LOGOS = {
    acero: 'assets/img/logo-aizen-v1-acero.webp?v=2',
    cobalto: 'assets/img/logo-aizen-v2-cobalto.webp?v=2',
    zafiro: 'assets/img/logo-aizen-v3-zafiro.webp?v=2',
    petroleo: 'assets/img/logo-aizen-v4-petroleo.webp?v=2',
    lima: 'assets/img/logo-aizen-v5-lima.webp?v=2',
    salvia: 'assets/img/logo-aizen-glacial.webp',
    cobre: 'assets/img/logo-aizen-plata.webp',
    champan: 'assets/img/logo-aizen-plata.webp',
    plata: 'assets/img/logo-aizen-plata.webp',
    ambar: 'assets/img/logo-aizen-plata.webp'
  };
  const PHOTOS = {
    santiago: 'assets/img/hero-santiago-editorial.jpg',
    oficina: 'assets/img/hero-oficina-fondo.jpg',
    escritorio: 'assets/img/hero-escritorio-pro.jpg'
  };

  // Drawer lateral y tabs por sección
  window.toggleDrawer = function (open) {
    document.getElementById('drawer').classList.toggle('open', open);
    document.getElementById('openDrawer').classList.toggle('hidden', open);
  };

  window.switchTab = function (id, selector, btn) {
    document.querySelectorAll('.d-tab').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-pane').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById('pane-' + id).classList.add('active');
    if (selector) {
      const target = document.querySelector(selector);
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Atributos en vivo
  window.setA = function (attr, val, recalcDock) {
    document.body.setAttribute(attr, val);
    if (recalcDock) requestAnimationFrame(() => movePill(dock.querySelector('a.on') || links[0]));
  };

  window.setTheme = function (v) {
    document.body.setAttribute('data-theme', v);
    document.getElementById('logoImg').src = LOGOS[v] || LOGOS.acero;
  };

  window.setHeroBg = function (v) {
    document.body.setAttribute('data-hero-bg', v);
    if (PHOTOS[v]) document.getElementById('bgPhoto').src = PHOTOS[v];
  };

  // Velo y opacidad por ángulo
  window.updateVeil = function () {
    const mode = document.getElementById('hVeil').value;
    const v = Number(document.getElementById('hVeilRng').value) / 100;
    const p = Number(document.getElementById('hPhotoRng').value) / 100;
    document.getElementById('vLbl').textContent = Math.round(v * 100) + '%';
    document.getElementById('pLbl').textContent = Math.round(p * 100) + '%';
    document.documentElement.style.setProperty('--photo-op', p.toFixed(2));
    const c = '8, 12, 16';
    const vMid = (v * 0.45).toFixed(2), vFull = v.toFixed(2), vHigh = Math.min(0.98, v + 0.15).toFixed(2);
    let bg = '';
    if (mode === 'dual') bg = `linear-gradient(to bottom, rgba(${c},${vFull}) 0%, rgba(${c},${(v*0.18).toFixed(2)}) 36%, rgba(${c},${(v*0.22).toFixed(2)}) 64%, rgba(${c},${vHigh}) 100%)`;
    else if (mode === 'center') bg = `radial-gradient(ellipse 64% 52% at 50% 46%, rgba(${c},${vFull}) 0%, rgba(${c},${vMid}) 58%, rgba(${c},${(v*0.2).toFixed(2)}) 100%)`;
    else if (mode === 'vignette') bg = `radial-gradient(ellipse 58% 54% at 50% 48%, rgba(${c},${(v*0.1).toFixed(2)}) 0%, rgba(${c},${vMid}) 62%, rgba(${c},${vHigh}) 100%)`;
    else if (mode === 'left') bg = `linear-gradient(to right, rgba(${c},${vHigh}) 0%, rgba(${c},${vMid}) 55%, transparent 100%)`;
    else bg = `linear-gradient(to top, rgba(${c},${vHigh}) 0%, rgba(${c},${vMid}) 52%, transparent 100%)`;
    document.getElementById('photoVeil').style.background = bg;
  };

  // Spotlight en tarjetas de Servicios
  window.spot = function (e, el) {
    const r = el.getBoundingClientRect();
    el.style.setProperty('--sx', (e.clientX - r.left) + 'px');
    el.style.setProperty('--sy', (e.clientY - r.top) + 'px');
  };

  // Dock Tubelight Hero
  const dock = document.getElementById('dock');
  const pill = document.getElementById('pill');
  const links = Array.from(dock.querySelectorAll('a'));
  function movePill(el) {
    if (!el) return;
    const dr = dock.getBoundingClientRect(), er = el.getBoundingClientRect();
    const layout = document.body.getAttribute('data-hero-layout');
    if (layout === 'split') {
      pill.style.width = (dr.width - 16) + 'px';
      pill.style.height = er.height + 'px';
      pill.style.transform = `translate3d(0,${er.top - dr.top - 8}px,0)`;
    } else if (layout === 'poster') {
      pill.style.width = er.width + 'px';
      pill.style.height = er.height + 'px';
      pill.style.transform = `translate3d(${er.left - dr.left}px,${er.top - dr.top - 8}px,0)`;
    } else {
      pill.style.width = er.width + 'px';
      pill.style.height = (dr.height - 16) + 'px';
      pill.style.transform = `translate3d(${er.left - dr.left}px,0,0)`;
    }
    links.forEach(a => a.classList.toggle('on', a === el));
  }
  links.forEach(a => a.addEventListener('mouseenter', () => movePill(a)));

  // ==================== MOTOR REAL GSAP + SCROLLTRIGGER ====================
  let gsapCtx = null;
  function initGsap(mode) {
    if (!window.gsap || !window.ScrollTrigger) return;
    gsap.registerPlugin(ScrollTrigger);
    if (gsapCtx) gsapCtx.revert();
    ScrollTrigger.getAll().forEach(t => t.kill());
    gsap.set('.g-reveal, .g-item, .sec-divider', { clearProps: 'all' });
    if (mode === 'none') return;

    gsapCtx = gsap.context(() => {
      // Líneas divisoras siempre con draw line en modo lines o stagger
      if (mode === 'lines' || mode === 'stagger') {
        gsap.utils.toArray('.sec-divider').forEach(line => {
          gsap.fromTo(line, { scaleX: 0, opacity: 0.2 }, {
            scaleX: 1, opacity: 1, duration: 1.0, ease: 'power3.out',
            scrollTrigger: { trigger: line, start: 'top 88%', toggleActions: 'play none none reverse' }
          });
        });
      }

      gsap.utils.toArray('.sec').forEach(sec => {
        const heads = sec.querySelectorAll('.g-reveal');
        const items = sec.querySelectorAll('.g-item');

        if (mode === 'stagger') {
          gsap.from(heads, { opacity: 0, y: 32, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 80%', toggleActions: 'play none none reverse' } });
          if (items.length) gsap.from(items, { opacity: 0, y: 36, duration: 0.75, stagger: 0.12, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 74%', toggleActions: 'play none none reverse' } });
        } else if (mode === 'scale') {
          gsap.from([...heads, ...items], { opacity: 0, scale: 0.93, y: 16, duration: 0.75, stagger: 0.08, ease: 'power2.out', scrollTrigger: { trigger: sec, start: 'top 78%', toggleActions: 'play none none reverse' } });
        } else if (mode === 'curtain') {
          gsap.from([...heads, ...items], { clipPath: 'inset(0 0 100% 0)', y: 20, duration: 0.85, stagger: 0.1, ease: 'expo.out', scrollTrigger: { trigger: sec, start: 'top 78%', toggleActions: 'play none none reverse' } });
        } else if (mode === 'blur') {
          gsap.from([...heads, ...items], { opacity: 0, filter: 'blur(12px)', y: 20, duration: 0.8, stagger: 0.09, ease: 'power2.out', scrollTrigger: { trigger: sec, start: 'top 78%', toggleActions: 'play none none reverse' } });
        } else if (mode === 'slide') {
          gsap.from(heads, { opacity: 0, x: -36, duration: 0.8, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 80%', toggleActions: 'play none none reverse' } });
          if (items.length) gsap.from(items, { opacity: 0, x: 32, duration: 0.75, stagger: 0.1, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 74%', toggleActions: 'play none none reverse' } });
        } else if (mode === 'glow') {
          gsap.fromTo(sec, { opacity: 0.45 }, { opacity: 1, duration: 0.9, ease: 'power2.out', scrollTrigger: { trigger: sec, start: 'top 80%', toggleActions: 'play none none reverse' } });
        }
      });
    });
    ScrollTrigger.refresh();
  }

  window.setGsapMode = function (v) {
    document.body.setAttribute('data-gsap', v);
    initGsap(v);
  };

  window.replayGsap = function () {
    initGsap(document.getElementById('gGsap').value);
  };

  // Copiar especificación completa de toda la página para Claude
  window.copyAll = function () {
    const gt = id => { const e = document.getElementById(id); return e ? e.options[e.selectedIndex].text : ''; };
    const spec = [
      '=== ESPECIFICACIÓN COMPLETA DE DISEÑO · AIZEN ===',
      'GLOBAL:',
      `- Paleta: ${gt('gTheme')} | Tipografía: ${gt('gFont')} | Transición GSAP: ${gt('gGsap')}`,
      'HERO:',
      `- Navbar: ${gt('hNav')} | Orden: ${gt('hLayout')} | Fondo: ${gt('hBg')}`,
      `- Velo: ${gt('hVeil')} (Velo ${document.getElementById('hVeilRng').value}%, Foto ${document.getElementById('hPhotoRng').value}%)`,
      `- Dock: ${gt('hDock')} | CTA: ${gt('hCta')}`,
      'SERVICIOS:',
      `- Layout: ${gt('sLayout')} | Card: ${gt('sCard')} | Bordes: ${gt('sBorder')} | Hover: ${gt('sHover')}`,
      `- Números: ${gt('sNum')} | Densidad: ${gt('sDensity')} | Íconos: ${gt('sIcon')} | Espaciado: ${gt('sGap')}`,
      'PROYECTOS:',
      `- Layout: ${gt('pLayout')} | Marco: ${gt('pFrame')} | Hover: ${gt('pHover')} | Etiquetas: ${gt('pTags')}`,
      `- Ratio: ${gt('pRatio')} | Radio: ${gt('pRadius')} | Métricas: ${gt('pMetrics')} | Fondo: ${gt('pBg')}`,
      'PROCESO:',
      `- Layout: ${gt('prLayout')} | Conector: ${gt('prConn')} | Número: ${gt('prNum')} | Card: ${gt('prCard')}`,
      `- Alineación: ${gt('prAlign')} | Tiempo: ${gt('prTime')} | Hover: ${gt('prHover')} | Ritmo: ${gt('prPace')}`,
      'CIERRE (COTIZACIÓN + FAQ + CONTACTO):',
      `- Cotización: ${gt('cCot')} | FAQ: ${gt('cFaq')} | Contacto: ${gt('cCta')} | Botón: ${gt('cBtn')}`,
      `- Factores: ${gt('cFac')} | Bordes: ${gt('cRad')} | Fondo: ${gt('cBg')} | Confianza: ${gt('cTrust')}`,
      'Referencia interactiva completa: sitio/estudio-completo.html'
    ].join('\n');
    navigator.clipboard.writeText(spec).then(() => {
      const b = document.getElementById('copyBtn');
      b.textContent = '✓ Especificación completa copiada';
      setTimeout(() => { b.textContent = '📋 Copiar receta completa para Claude'; }, 2400);
    });
  };

  window.addEventListener('load', () => {
    updateVeil();
    movePill(links[0]);
    initGsap('stagger');
  });
  window.addEventListener('resize', () => movePill(dock.querySelector('a.on') || links[0]));
})();
