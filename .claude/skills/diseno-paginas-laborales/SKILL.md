---
name: diseno-paginas-laborales
description: Guía y lista de verificación para diseñar páginas de empleo en PURICHAMBA (avisos, vacantes, mapa de transiciones, pasaporte, registro y panel de empresas, panel MTPE, afiches con QR). Úsala al crear o cambiar cualquier pantalla de app/web, al revisar un diseño o al preparar una página para el Ministerio.
---

# Diseño de páginas laborales

## 1. Antes de diseñar
- ¿Quién usa la pantalla (persona, empresa, verificador MTPE) y qué **una** decisión toma aquí?
- ¿Qué pantalla viene antes y después? (`app/web/src/App.jsx`: pila de pantallas y rutas `#/…`).
- ¿Ya existe un componente o clase para esto? Revisa `app/web/src/componentes/` y `estilos.css`.

## 2. Anatomía de cada pantalla
```
.paso         contexto breve en mayúsculas ("Paso 2 de 3", "Para empresas")
h1            la pregunta o la acción, en palabras de todos los días
.ayuda        una frase que explica qué hacer
contenido     tarjetas, lista o formulario
.boton-principal  la única acción principal, al final
.nota         letra chica: fuente, privacidad, límites
```

## 3. Patrones de empleo
| Elemento | Cómo se muestra | Clase |
|---|---|---|
| Afinidad con otro trabajo | «Tienes X de Y tareas · Z %» + barra verde; nunca solo el % | `.transicion`, `.barra`, `.rotulo-grande` |
| Tarea que ya hace / que falta | Verde con borde a la izquierda / ámbar, con el estándar y su fuente debajo | `.sustento--tiene`, `.sustento--falta`, `.sustento__fuente` |
| Aviso de empresa | Título, empresa, región, **sueldo en S/**, «en planilla con seguro social», sello «Verificada por el MTPE» o «Verificación pendiente», «Tienes X de Y tareas que pide» | `.vacante`, `.vacante__detalle`, `.vacante__cobertura` |
| Vacante externa (Empleos Perú) | Enlace a la fuente con su fecha; nunca se copia el aviso | `.vacante`, `.bolsa` |
| Próximo paso | Curso gratuito (CAPACITA-T) y dónde certificarse | `.cursos` |
| Postular | Explicar antes qué verá la empresa (pasaporte sin nombre + el contacto que deje) | `.formulario`, `.aviso-respaldo` |
| Opciones de respuesta | Sí / A veces / No / No estoy seguro, nada marcado | `.respuestas`, `.respuesta` |
| Estados | Cargando, vacío con salida («Aún no hay… Haz el primero»), error en `role="alert"` | `Estado.jsx`, `.estado--error`, `.estado--ok` |

## 4. Lista de verificación (no cerrar sin esto)
**Contenido**
- [ ] Un solo botón principal; el texto del botón dice lo que pasa («Guardar y entrar», no «Enviar»).
- [ ] Frases de menos de 20 palabras; sin siglas sin explicar (RUC, ECL, MTPE se explican la primera vez).
- [ ] Requisitos en **tareas**, no en títulos ni años.
- [ ] Todo aviso con sueldo, planilla y seguro social; sello de verificación visible.
- [ ] El porcentaje lleva al lado «X de Y tareas» y no se presenta como probabilidad.
- [ ] Nada se presenta como certificación salvo el nivel 3 (`docs/gobierno/05_PROGRAMA_CERTIFICACION.md`).
- [ ] Cifras con C-xx en el Plan; ejemplos ficticios marcados.

**Accesibilidad (WCAG 2.2 AA)**
- [ ] Cada campo con `<label htmlFor>`; ayudas con `aria-describedby`.
- [ ] Objetivos táctiles ≥ 44 × 44 px y separados.
- [ ] Contraste ≥ 4,5:1 (texto) y ≥ 3:1 (bordes e íconos); no depender solo del color (verde/ámbar llevan texto).
- [ ] Foco visible (`:focus-visible` del proyecto) y orden lógico con teclado.
- [ ] Letra del sistema al 200 % sin cortes ni desplazamiento horizontal.
- [ ] Imágenes con texto alternativo; el QR con `aria-label` que dice a dónde lleva.

**Celular sencillo**
- [ ] Se ve bien a 360 px y 390 px; sin desplazamiento horizontal.
- [ ] Sin fuentes web ni librerías nuevas; la pantalla carga con 3G.
- [ ] Teclado correcto: `inputMode="numeric"` para RUC y códigos, `tel` para celular, `type="email"`.
- [ ] `autoComplete` en cuentas (`username`, `current-password`, `new-password`, `one-time-code`).

**Privacidad y confianza**
- [ ] Se dice qué ve la empresa y qué no antes de postular o compartir.
- [ ] No se pide DNI ni datos que la pantalla no necesita.
- [ ] Enlaces externos con `target="_blank" rel="noreferrer"` y solo a fuentes oficiales o bolsas reconocidas.

## 5. Verificar
```bash
cd app/web && npm test && npx vite build
```
Revisar en el navegador a 390 px; si la pantalla cambió, rehacer su captura en `docs/gobierno/capturas/` (agente `qa-accesibilidad`).
