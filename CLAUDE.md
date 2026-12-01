# AIZEN · sitio web

Sitio estático (HTML, CSS y JS sin framework) de AIZEN, agencia de desarrollo web para pymes, profesionales y empresas en Chile.
Estado detallado y pendientes: `docs/estado-proyecto.md`.

## Reglas obligatorias de trabajo

0. **Idioma: TODO en español, también el razonamiento interno (thinking).** El usuario no habla inglés y ve el
   razonamiento en pantalla. Pensar, planificar, escribir avisos, descripciones de comandos, resúmenes y botones
   siempre en español, sin excepción.

1. **Skills antes de proponer.** Antes de cualquier tarea de diseño, animación, scroll o transición, leer
   `C:\dev\Skills_rep\INDEX.md`, cargar las skills que correspondan y **nombrarlas en la primera respuesta**,
   antes de proponer nada. Para leer skills largas, usar el agente `lector-de-skills` (devuelve solo las reglas aplicables).
   Skills clave de este proyecto:
   - Relato con video y scroll: `05-scroll-3d/scroll-world-storytelling`
   - Diseño de nivel agencia: `01-diseno-estilos/high-end-visual-design`, `17-referencias-diseno/premium-web-design`
   - Movimiento: `03-animacion-ui/apple-design`, `03-animacion-ui/design-motion-principles`
   - Coreografía con scroll: `04-gsap/gsap-scrolltrigger`, `04-gsap/gsap-plugins`
   - Rendimiento: `03-animacion-ui/animation-performance`
2. **Técnica estándar primero.** Usar la solución establecida en sitios premium (GSAP + ScrollTrigger, Lenis,
   secuencias de cuadros en canvas, revelado de texto por líneas, tarjetas apiladas). No inventar soluciones propias
   si existe una estándar. No apilar dos suavizados (Lenis ya suaviza: no agregar inercia propia encima).
3. **Revisión antes de mostrar.** Toda animación o transición se revisa con `03-animacion-ui/review-animations`
   y se mide (fps) antes de presentarla. No mostrar versiones a medias.
4. **Alcance.** Desde el 2026-12-01 la rama de pruebas **`prueba-hero-anti-generico` se trabaja como si fuera `main`**
   (carpeta `C:\dev\Personales\Agencia_web-oscuro`, puerto 5184). Es la versión vigente de **AIZEN (tema oscuro)** y los
   cambios se hacen directamente ahí. La rama `main` (carpeta `C:\dev\Personales\Agencia_web`, puerto 5181) quedó en la última
   versión guardada y solo se toca si el usuario lo pide; commit y push, también solo cuando los pida. La antigua versión clara
   quedó reemplazada. La rama `video-fondo-negro` (carpeta `C:\dev\Personales\Agencia_web-video`) solo se toca si el usuario
   lo pide explícitamente. Cambiar solo lo pedido; antes de cambios de diseño grandes, explicar en corto y preguntar.
5. **Revisión de diseño solo en escritorio**; móvil va al final, en etapa aparte.
6. **Mostrar resultados**: NO abrir ningún navegador (ni Chrome ni el navegador interno). Al terminar, enviar una
   notificación y dejar el enlace clicable para que el usuario lo abra en Chrome, por ejemplo
   [http://localhost:5184/](http://localhost:5184/). Para verificar y medir: Chrome sin ventana con Playwright.

## Arquitectura (definida por el usuario el 2026-12-01)

`sitio/` es lo que se publica (GitHub Pages, `.github/workflows/pages.yml`) y solo contiene:
- `index.html`: estructura y contenido, sin estilos ni scripts escritos dentro. Los íconos van en el sprite SVG del inicio del `<body>`.
- `css/`: los estilos. El orden de carga en `index.html` importa, porque los archivos posteriores sobrescriben a los anteriores.
- `js/`: el comportamiento. `arranque.js` va en `<head>` y el resto al final del `<body>`; las librerías, en `js/vendor/`.
- `assets/`: imágenes (`assets/img/`) y logos (`assets/img/logos/`).

Pruebas, bocetos, referencias y archivos sin uso van en `laboratorio/`, fuera de lo publicado; nunca en `sitio/`.

## Servidores locales

- **Sitio vigente** (rama `prueba-hero-anti-generico`, se trabaja como `main`): `node servidor.mjs 5184` en `C:\dev\Personales\Agencia_web-oscuro` → http://localhost:5184/
- Laboratorio (páginas de prueba y bocetos): `node servidor.mjs 5185 laboratorio` en `C:\dev\Personales\Agencia_web-oscuro` → http://localhost:5185/
- `main` (última versión guardada; solo si el usuario lo pide): `node servidor.mjs 5181` en `C:\dev\Personales\Agencia_web` → http://localhost:5181/
- Versión con video (`video-fondo-negro`): `node servidor.mjs 5183` en `C:\dev\Personales\Agencia_web-video` → http://localhost:5183/

