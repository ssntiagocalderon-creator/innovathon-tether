---
name: verificar-cifras
description: Revisa que toda cifra de un documento, del pitch o de la app tenga código C-xx, fuente oficial que se pueda abrir y fila en la tabla de control de cifras de PLAN_DE_PROYECTO.md. Úsala antes de presentar al MTPE o al jurado, y al escribir costos.
---

# Verificar cifras (regla 1 de AGENTS.md)

1. Busca números en el archivo (porcentajes, montos en S/, cantidades, fechas de normas).
2. Para cada uno:
   - ¿Tiene código `[C-xx]` o es un supuesto `S-xx` declarado como tal? Si no, márcalo.
   - ¿El C-xx existe en la sección 18 del Plan con fuente, enlace, ubicación exacta y fecha de consulta? Usa `grep -n "C-xx" PLAN_DE_PROYECTO.md`.
   - ¿El enlace es oficial (gob.pe, El Peruano, INEI, MTPE, SUNAT, OECE) o un documento descargado en `datos/fuentes/`?
3. Si es un cálculo propio: muestra insumos y fórmula.
4. Si algo no se puede verificar, escribe "(por verificar)". Nunca lo rellenes con un valor plausible.
5. Entrega una tabla: cifra · archivo:línea · estado (ok / sin código / sin fuente / fuente no oficial) · acción.
