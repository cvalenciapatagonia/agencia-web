/* Arranque: se carga en <head>, antes de pintar la página.
   - Marca que hay JavaScript (clase .js en <html>), para que el CSS prepare las animaciones.
   - Cada carga o recarga empieza en el hero: sin restaurar la posición del navegador ni anclas. */
document.documentElement.classList.add('js');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
if (location.hash) history.replaceState(null, '', location.pathname + location.search);
window.scrollTo(0, 0);
