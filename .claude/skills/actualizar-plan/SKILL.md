---
name: actualizar-plan
description: Actualiza PLAN_DE_PROYECTO.md en el mismo commit que un cambio relevante, como exige AGENTS.md: versión, bitácora, decisiones D-xxx, cifras C-xx y tareas. Úsala al cerrar cualquier funcionalidad, dato, documento o decisión.
---

# Actualizar el Plan de Proyecto

1. **Versión:** sube en 0.01 la fila "Versión" del encabezado y cambia "Última actualización" a la fecha de hoy (dd-mm-aaaa).
2. **Bitácora (sección 20):** agrega una fila al final: `| versión | fecha | qué cambió y por qué, con D-xxx | quién (con Claude) |`.
3. **Decisiones (sección 17):** para cada decisión nueva, el siguiente D-xxx libre (`grep -o "D-[0-9]\+" PLAN_DE_PROYECTO.md | sort -u | tail -1`): fecha, decisión, motivo, alternativas descartadas, quién, estado (**por confirmar** si Santiago o el equipo no la confirmaron).
4. **Cifras (sección 18):** cada cifra nueva con el siguiente C-xx libre y su fila: fuente, enlace, ubicación exacta, fecha de consulta.
5. **Tareas (sección 13):** marca `[x]` con la fecha de cierre.
6. Nunca reutilices ni renumeres identificadores.
7. `git add PLAN_DE_PROYECTO.md` junto con los archivos del cambio (rutas explícitas, nunca `git add -A`).
