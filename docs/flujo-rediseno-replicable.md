> Fuente única actual: `C:\dev\Landing_pages\_sistema\FLUJO_REDISENO.md` (los proyectos lo importan desde su CLAUDE.md). Este archivo queda como copia de respaldo con notas de AL2.

# Flujo de rediseño replicable (el que se usó en DMI Seguridad)

Objetivo: que cualquier chat nuevo (por ejemplo el de AL2 Construcciones) siga el mismo orden, con el mismo cuidado,
y llegue a una propuesta distinta, funcional y acabada al primer intento.

## 0. Por qué funcionó en DMI (lo que hay que copiar)

1. **El `CLAUDE.md` del proyecto traía reglas de diseño.** El de `al2` es el general de `C:\dev` (tipos de sesión, ahorro de tokens, git):
   no dice nada de skills, de revisar antes de mostrar ni de cómo presentar. Ese es el hueco que hay que cerrar (bloque de la sección 1).
2. **Primero se leen las skills y se nombran, antes de proponer nada.** `C:\Skills_rep\INDEX.md` -> cargar las que corresponden
   (agente `lector-de-skills` para las largas) -> decir cuáles se usan en la primera respuesta.
3. **Primero el diagnóstico con evidencia, después las ideas.** Capturas reales, medición y una crítica honesta del sitio actual.
4. **Se elige una dirección creativa con el usuario antes de construir** (2 opciones con nombre y fundamento, una recomendada).
5. **Se aprueba el plan por sección antes de editar** ("explicar en corto y preguntar").
6. **Se trabaja en una rama de git aparte, con respaldo previo.** El sitio publicado no se toca.
7. **Cada tramo se revisa mirando capturas del resultado real** (Chrome sin ventana con Playwright), con fps y errores de consola,
   y recién entonces se muestra.
8. **Una cosa por vez:** base visual y portada -> secciones -> movimiento -> móvil -> auditoría -> medición -> publicación.
9. **Honestidad con los datos:** nada inventado (clientes, cifras, testimonios). Lo dudoso se pregunta.

## 1. Bloque para pegar en el `CLAUDE.md` del proyecto (después del general)

```
## Reglas obligatorias de rediseño
0. Idioma: TODO en español, también el razonamiento. Respuestas directas.
1. Skills antes de proponer. Leer C:\dev\Skills_rep\INDEX.md, cargar las que correspondan (agente lector-de-skills para las largas)
   y NOMBRARLAS en la primera respuesta, antes de proponer nada. Base: 06-auditoria-diseno/impeccable (critique y audit),
   01-diseno-estilos/design-taste-frontend, redesign-existing-projects, high-end-visual-design, 17-referencias-diseno/premium-web-design.
   Con movimiento: 03-animacion-ui (apple-design, design-motion-principles, animation-performance, review-animations) y 04-gsap.
2. Técnica estándar primero (GSAP + ScrollTrigger, Lenis, revelado por líneas, etc.). No apilar dos suavizados.
3. Diagnóstico antes de ideas: capturas con Playwright sin ventana, medición (Lighthouse, largo, fps) y crítica honesta.
4. Proponer DOS direcciones creativas distintas (nombre, idea, por qué encaja con ESTE negocio, riesgo). Una recomendada. Esperar mi elección.
5. Plan por sección y esperar "hazlo" antes de editar. Cambiar solo lo pedido.
6. Rama de git nueva + copia de respaldo antes de tocar. El sitio publicado no se modifica.
7. Revisión antes de mostrar: mirar las capturas del resultado, medir fps, sin errores de consola. No mostrar versiones a medias.
8. Diseñar solo en escritorio; móvil es una etapa aparte al final.
9. NO abrir ningún navegador: al terminar, dejar el enlace clicable (http://localhost:PUERTO/) para abrirlo yo en Chrome.
10. No inventar datos (cifras, clientes, testimonios, fotos que no sean del cliente). Lo dudoso, preguntarlo.
11. Las restricciones del cliente (textos, logo, contacto) están en PRODUCT.md y mandan sobre el gusto.
```

## 2. Mensaje de partida para el chat nuevo

```
Quiero rediseñar este sitio, y la versión que hay en prototipo/ me parece mala. No la arregles: empezamos de cero con el flujo de rediseño.
Antes de proponer nada, lee C:\dev\Skills_rep\INDEX.md, carga las skills que correspondan y dime cuáles son.
Paso 1, sin construir: crea una rama nueva, haz copia de respaldo, deja prototipo/ como "prototipo-v1" y haz el DIAGNÓSTICO del sitio
publicado (capturas de escritorio con Playwright sin ventana, Lighthouse, largo, y crítica con impeccable). Respeta PRODUCT.md
(textos y logo no cambian). Cuéntame qué funciona, qué es genérico y por qué falló el prototipo.
Paso 2: dame DOS direcciones creativas distintas para AL2 (nombre, idea, por qué encaja con una constructora que trabaja en alta
montaña, riesgos), con una recomendada. No construyas nada hasta que yo elija.
Paso 3: plan por sección. Espera mi "hazlo".
```

## 3. El flujo, con una puerta de calidad en cada paso

| Paso | Qué se hace | Puerta (no se avanza sin esto) |
|---|---|---|
| 1. Preparación | Rama nueva, respaldo, leer `PRODUCT.md` y restricciones | Rama creada, sitio publicado intacto |
| 2. Skills | Leer el índice, cargar y nombrar skills | Skills nombradas en la primera respuesta |
| 3. Diagnóstico | Capturas, Lighthouse, largo, texto del sitio, fotos disponibles, crítica | Informe con evidencia, no solo opinión |
| 4. Dirección | 2 opciones con fundamento y 1 recomendada | El usuario elige |
| 5. Plan | Qué cambia por sección, qué se conserva, qué se pregunta | El usuario dice "hazlo" |
| 6. Base y portada | Tipografía, color, grilla, portada | Capturas revisadas, 60 fps, sin errores |
| 7. Secciones | Una a una | Capturas por sección revisadas |
| 8. Movimiento | Técnica estándar, probado con fps | `review-animations` aplicada |
| 9. Móvil | Etapa aparte | Probado con teléfono simulado, sin desbordes |
| 10. Auditoría | Rendimiento, accesibilidad, SEO, código, seguridad | Informe con prioridades |
| 11. Vista previa | Publicar en Netlify y medir online | Puntajes online anotados |
| 12. Cierre | Datos reales, formulario probado, respaldo del sitio anterior | Lista de pendientes sin inventar nada |

## 4. Notas específicas de AL2 (a partir de la captura y de PRODUCT.md)

Lo que se ve en el prototipo actual (diagnóstico rápido, para el chat de AL2):
- La portada es un collage de tres piezas sin jerarquía: panel oscuro, tarjeta beige con el logo y foto. La tarjeta tapa la foto y compite con ella.
- El logo en un recuadro grande beige parece una calcomanía. PRODUCT.md exige el logo en el hero sin alterarlo, pero no exige que sea gigante: puede ir
  a tamaño normal sobre una superficie que lo deje respirar, y dejar la foto de faena como protagonista.
- La mejor evidencia del negocio son las fotos reales de alta montaña y maquinaria. El diseño debe nacer de ahí, no de una tarjeta.
- El párrafo de la portada tiene un guion largo (—): el texto no se cambia sin aprobación del cliente, pero se puede maquetar mejor.
- Restricciones que mandan: textos del cliente no cambian, logo en el hero sin alterar, WhatsApp y cotizador como contacto prioritario,
  sin cifras inventadas, `central-hidro-paso.webp` es foto de banco de imágenes (no usarla como obra de AL2).

Qué cambia respecto a DMI: en DMI se reescribieron textos con aprobación; en AL2 **no**. Todo el rediseño es de forma, jerarquía,
imagen y movimiento.

## 5. Qué NO hacer (errores que producen un resultado malo)

- Construir antes de elegir dirección. Parchear el prototipo malo en vez de volver al diagnóstico.
- Mostrar sin mirar las capturas. Proponer una sola idea.
- Cargar el logo en un recuadro gigante "para cumplir" la restricción.
- Mezclar varios estilos (collage de rectángulos sin una idea dominante por pantalla).
- Cambiar textos, URL o datos del cliente sin preguntar.
