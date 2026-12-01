---
name: diseno-visual-interactivo
description: Guía de diseño visual, interacción y diseño adaptable (responsive) para PURICHAMBA (app/web). Úsala para hacer la app más atractiva e interactiva sin cambiar su flujo (ocupación → qué sabes → confirmar tareas → mapa → detalle con certificación y empleos), para adaptar pantallas a tablet y escritorio, o para revisar jerarquía, color, iconos, estados de carga y movimiento. Complementa a `diseno-paginas-laborales` (contenido y patrones de empleo), no la reemplaza.
---

# Diseño visual e interactivo de PURICHAMBA

Es una app de gobierno (MTPE) para trabajadores independientes. **Gobierno no significa aburrido**: significa confiable, claro y para todos. Atractivo aquí = jerarquía clara, respuesta inmediata a cada toque y que el resultado (mapa, certificación, empleos) se sienta como un logro.

## 0. Reglas que mandan (en este orden)
1. El **flujo y el objetivo no cambian**: recoger lo que la persona sabe → preguntas de confirmación → mapa de transiciones → certificación y empleos. Solo cambia la presentación y la interacción. Nada de cambios en `app/api`.
2. La lista de verificación de `diseno-paginas-laborales` (WCAG 2.2 AA, 44 px, 360 px, lenguaje simple, honestidad visual).
3. **Sin fuentes web ni librerías de UI nuevas** (carga con 3G). Iconos: SVG en línea dentro de un componente `Icono.jsx`.
4. La habilidad `frontend-design` (plugin oficial) se usa para la dirección visual, pero cuando choque con estas reglas, ganan estas: tipografía = la del sistema con una escala bien definida, no una fuente nueva.

## 1. Tokens (proponer cambios aquí, en `:root` de `estilos.css`)
- **Rojo (`--primario`) es marca, no estado.** Úsalo en la barra gob.pe, el nombre de la app y el botón principal. No para "seleccionado", ni para "lo reconoció la IA", ni para errores.
- Agregar un color de **interacción/selección** distinto del rojo (p. ej. azul petróleo oscuro con contraste ≥ 4,5:1) y un tono de **"detectado por IA"** neutro (no rosado).
- Semáforo de cercanía con texto siempre al lado: cerca (verde), media (ámbar), lejos (gris). Nunca solo color.
- Peligro (`#a11`) solo para borrar cuenta / rechazar.
- Espaciado: escala de 5 px como GOV.UK (5, 10, 15, 20, 25, 30, 40, 50, 60) → `--esp-1` … `--esp-9`.
- Radios con jerarquía: tarjetas 12 px, botones 10 px, chips 999 px. No el mismo radio para todo.
- Sombras: una sola, sutil, solo en elementos que se pueden tocar y se elevan (tarjeta seleccionada, barra fija inferior).

## 2. Diseño adaptable (responsive)
Puntos de corte, mobile-first (como GOV.UK: 320 / 641 / 769):
| Ancho | Comportamiento |
|---|---|
| < 641 px | Una columna. Botón principal fijo abajo (`position: sticky; bottom: 0`) en pasos 2 y 3. |
| ≥ 641 px | `.marco` hasta ~760 px. Ocupaciones en 2 columnas. Opciones de respuesta en una fila de 4. |
| ≥ 1024 px | `.marco` hasta ~1120 px. Detalle en 2 columnas: izquierda "lo que tienes / te falta", derecha (sticky) "certifícate" y "empleos". Mapa a la izquierda y lista a la derecha. Paneles de empresa y MTPE a ancho completo. |
- Usar `clamp()` para títulos (`h1: clamp(1.5rem, 1.2rem + 1.5vw, 2.2rem)`), no saltos bruscos.
- Probar a 360, 390, 768, 1024 y 1366 px, y con letra al 200 %.

## 3. Interacción por pantalla (sin cambiar qué hace cada una)
- **Navegación:** cada paso con su propio `#/…` en la URL para que el botón Atrás del celular funcione; respuestas del cuestionario guardadas en `sessionStorage` para no perderlas al recargar.
- **Indicador de pasos** visual (3 segmentos, como `usa-step-indicator`) en lugar de solo "Paso 2 de 3".
- **Qué sabes hacer:** "Prefiero hablar" como opción grande y visible junto al cuadro de texto. Máximo dos caminos visibles.
- **Confirmar tareas:** opciones en una fila con icono (✓ Sí / ~ A veces / ✗ No / ? No sé), barra de progreso fija arriba, desplazarse solo a la siguiente tarea al responder (respetando `prefers-reduced-motion`). Lo reconocido por la IA lleva una etiqueta neutra "Lo dijiste tú" con la cita, no un fondo rojo.
- **Mapa:** el gráfico radial solo con ≥ 3 destinos; si no, la lista es lo principal. Textos del SVG ≥ 12 px reales en 360 px; no cortar el nombre del centro. Al tocar un nodo, resaltar su fila en la lista.
- **Detalle de transición:** tarjeta resumen arriba con chips de salto (Lo que tienes · Lo que te falta · Certifícate · Empleos). Cursos y certificaciones como tarjetas con etiquetas (Gratis, 6 h, Certificación oficial) y botón. Vacantes como tarjetas, no como enlaces en mayúsculas.
- **Certificación y empleos** son la mitad del objetivo: deben verse desde el flujo principal, no solo en el pie de página.
- **Mi cuenta:** borrar cuenta dentro de un `<details>` cerrado.

## 4. Estados y movimiento
- Carga de IA (segundos): esqueletos con la forma del contenido y spinner dentro del botón presionado, con texto que diga qué pasa ("Leyendo lo que contaste…").
- Errores: qué pasó y cómo seguir, junto al lugar del problema, con `role="alert"`.
- Vacíos: siempre con una acción ("Aún no hay vacantes aquí: búscalo en Empleos Perú").
- Movimiento solo como respuesta a una acción (seleccionar, expandir, avanzar) y **un** momento destacado: la aparición del mapa al llegar al paso 3. Todo dentro de `@media (prefers-reduced-motion: no-preference)`.

## 5. Referencias locales (solo lectura)
En `C:\Center\Work\Projects\Ulima\INNOVATHON\referencias-diseno\` (clones parciales, fuera del repo; no ejecutar nada de ahí):
- `govuk-frontend/packages/govuk-frontend/src/govuk/components/` — radios, task-list, summary-list, notification-banner, panel, tag, error-summary, back-link. Cada uno con `README.md`, `template.njk` y SCSS.
- `govuk-frontend/.../settings/` — puntos de corte y espaciado.
- `uswds/packages/` — usa-step-indicator, usa-card, usa-summary-box, usa-process-list, usa-alert, usa-tag, usa-collection.
Copiar **patrones**, no código ni marca: PURICHAMBA es React + CSS propio y sigue la línea gráfica de gob.pe. Accesibilidad para el Estado peruano: "Lineamiento para el diseño y desarrollo de servicios o plataformas digitales accesibles" (gob.pe/96953).

## 6. Entrega
Capturas antes/después a 390 px y a 1280 px en `docs/gobierno/capturas/`, `npm test` y `npx vite build` en `app/web` sin errores, y la lista de verificación de `diseno-paginas-laborales` revisada.
