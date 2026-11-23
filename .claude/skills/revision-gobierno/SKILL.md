---
name: revision-gobierno
description: Lista de revisión antes de presentar PURICHAMBA a una entidad del Estado (MTPE u otra): funcionalidades, legal, seguridad, costos, accesibilidad y documentos de docs/gobierno/. Úsala antes de cada reunión con el Ministerio o al preparar un entregable oficial.
---

# Revisión antes de presentar al Estado

Recorre y marca. Para cada punto que falle, anota qué falta y quién lo resuelve.

## Producto
- [ ] `npm test` pasa en `app/api` y `app/web`.
- [ ] Recorrido completo en celular (agente `qa-accesibilidad`), capturas al día en `docs/gobierno/capturas/`.
- [ ] Ninguna persona o empresa real en capturas, datos de ejemplo o commits.
- [ ] El aviso "Prototipo de concurso · no es un sitio oficial" sigue visible hasta que el MTPE adopte la app.

## Legal y datos (agente `legal-datos-peru`)
- [ ] `docs/gobierno/02_MARCO_LEGAL.md` con enlaces oficiales vigentes; lo no confirmado dice "(por verificar)".
- [ ] El aviso de privacidad (`#/privacidad`) coincide con lo que guarda `app/api/sql/*.sql`.
- [ ] Descarga y borrado de datos funcionan.

## Seguridad (agente `seguridad-appsec`)
- [ ] Sin hallazgos altos abiertos; `npm audit` sin vulnerabilidades altas.
- [ ] Configuración de producción de `04_SEGURIDAD_PRIVACIDAD.md` §3 lista.

## Costos (agente `costos-sector-publico`, habilidad `verificar-cifras`)
- [ ] Toda cifra de `03_COSTOS.md` con C-xx o declarada como supuesto S-xx.
- [ ] UIT del año vigente.

## Plan
- [ ] `PLAN_DE_PROYECTO.md` actualizado (habilidad `actualizar-plan`).
