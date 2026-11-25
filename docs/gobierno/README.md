# PURICHAMBA · Paquete para el Ministerio de Trabajo y Promoción del Empleo

> 23-11-2026 · Plan de Proyecto v0.81. Equipo Innovathon Ulima x Tether 2026.

PURICHAMBA ayuda a las personas a reconocer lo que ya saben hacer, traducirlo a las competencias oficiales del MTPE y ver a qué otros trabajos formales pueden pasar, qué les falta y dónde certificarse.

## Contenido

| # | Documento | Para quién |
|---|---|---|
| 01 | [Estructura y arquitectura](01_ARQUITECTURA.md) | OGETIC |
| 02 | [Marco legal y cumplimiento](02_MARCO_LEGAL.md) | Asesoría Jurídica, Oficial de Datos Personales |
| 03 | [Planteamiento de costos](03_COSTOS.md) | Planeamiento y Presupuesto, Abastecimiento |
| 04 | [Seguridad y evaluación de impacto](04_SEGURIDAD_PRIVACIDAD.md) | Oficial de Seguridad Digital |
| 05 | [Programa de certificación (modelo ChileValora)](05_PROGRAMA_CERTIFICACION.md) | Dirección de certificación de competencias |
| 06 | [Funcionalidades con capturas](06_FUNCIONALIDADES.md) | Todos |
| 07 | [Explicación técnica del funcionamiento](07_EXPLICACION_TECNICA.md) | OGETIC |
| 08 | [Migración a Android](08_MIGRACION_ANDROID.md) | OGETIC |

## Estado de lo que pidió el equipo

| Pedido | Estado |
|---|---|
| Programa de certificación (lo de Chile) | Documento 05 + pantalla `#/certificacion` |
| Registrar experiencia laboral | Ya estaba (capturas 1–3) |
| Resultados / afinidad con otros perfiles | Ya estaba (capturas 4–5) |
| Login | Hecho (D-077) |
| Perfil de cada usuario con correo y teléfono | Hecho (D-077) |
| Método de recuperación de cuenta | Hecho: código por SMS o correo (D-079) |
| Perfil oficial de auxiliar administrativo | Hecho con perfil referencial del CNO 2015 (D-078); el perfil MTPE lo debe aprobar el Ministerio. Además: cuentas oficiales MTPE (verificador/admin) |
| Verificación de las empresas en la app | Hecho: panel MTPE + padrón SUNAT (D-080) |
| QR que dirija a la app | Hecho: `#/qr` + `npm run qr` (D-081) |
| Explicación técnica | Documento 07 |
| Estructura, arquitectura, legal, costos | Documentos 01–04 |
| Agentes para continuar (p. ej. Android) | `.claude/agents/` y `.claude/skills/` (D-083) |
| Agente y skill de diseño de páginas laborales | `disenador-paginas-laborales` y `diseno-paginas-laborales` (plan v0.82) |

**Importante:** "gob.pe" en la cabecera es parte del prototipo de concurso; no es un sitio oficial hasta que el MTPE lo adopte.
