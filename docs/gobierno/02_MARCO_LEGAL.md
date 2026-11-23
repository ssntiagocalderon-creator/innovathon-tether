# 02 · Marco legal y cumplimiento

> Versión 1.0 · 23-11-2026. **No es asesoría legal.** Es el mapa que preparó el equipo para que la Oficina General de Asesoría Jurídica y el Oficial de Datos Personales del MTPE lo validen. Cada norma lleva su enlace oficial; lo que no pudimos confirmar en el texto oficial se marca **(por verificar)**.

## 1. Normas que aplican y qué exigen a PURICHAMBA

| # | Norma | Qué pide | Cómo responde la app | Estado |
|---|---|---|---|---|
| L1 | **Ley 29733**, Ley de Protección de Datos Personales | Consentimiento informado, finalidad, proporcionalidad, seguridad, derechos ARCO | Consentimiento expreso al crear cuenta; datos mínimos (celular **o** correo); descarga y borrado desde «Mi cuenta» | Implementado |
| L2 | **Reglamento de la Ley 29733, DS 016-2024-JUS** (publicado el 30-11-2024; rige desde fines de marzo de 2025; derogó el DS 003-2013-JUS) — [gob.pe/ANPD](https://www.gob.pe/institucion/anpd/normas-legales/6554453-16-2024-jus) | Medidas de seguridad, registro del banco de datos, oficial de datos personales, evaluación de impacto cuando corresponda, notificación de incidentes | Seguridad técnica implementada ([01](01_ARQUITECTURA.md) §6); EIPD en [04](04_SEGURIDAD_PRIVACIDAD.md). **Falta:** inscripción del banco de datos ante la ANPD a nombre del MTPE | Parcial (trámite del MTPE) |
| L3 | **DL 1412**, Ley de Gobierno Digital, y su **Reglamento DS 029-2021-PCM** (modificado por DS 098-2025-PCM) — [DL 1412](https://www.gob.pe/institucion/pcm/normas-legales/289706-1412) · [DS 029-2021-PCM](https://www.gob.pe/institucion/pcm/normas-legales/1705101-029-2021-pcm) | Servicios digitales centrados en el ciudadano, interoperabilidad (PIDE), identidad digital (ID GOB.PE), seguridad digital, uso de gob.pe | Diseñada como servicio digital del MTPE; PIDE e ID GOB.PE en la hoja de ruta | Por integrar |
| L4 | **NTP-ISO/IEC 27001** vigente, obligatoria para el SGSI de las entidades públicas (resolución de la PCM; base en el art. 109 del Reglamento de Gobierno Digital **(por verificar número de resolución)**) | Que el servicio entre al Sistema de Gestión de Seguridad de la Información del MTPE | Controles del Anexo A mapeados en [04](04_SEGURIDAD_PRIVACIDAD.md) | Por incorporar al SGSI del MTPE |
| L5 | **Ley 31814**, que promueve el uso de la IA, y su **Reglamento DS 115-2025-PCM** (publicado el 09-09-2025, vigente desde el 22-01-2026) — [gob.pe/PCM](https://www.gob.pe/institucion/pcm/normas-legales/7133522-115-2025-pcm) | Uso de IA basado en riesgos, transparencia, supervisión humana; plazos de adecuación escalonados para el sector público | La IA solo **propone**; la persona confirma cada tarea; el porcentaje es una fórmula fija; se explica en el aviso de privacidad. Clasificación de riesgo propuesta en §3 | Implementado en el diseño; falta la ficha de riesgo formal |
| L6 | **Ley 29973**, Ley General de la Persona con Discapacidad, y el lineamiento de la SGTD de accesibilidad de servicios digitales (WCAG 2.2) — [lineamiento](https://www.gob.pe/96953-lineamiento-para-el-diseno-y-desarrollo-de-servicios-o-plataformas-digitales-accesibles) | Servicios digitales accesibles | Letra grande, botones de 44 px, voz a texto, etiquetas en todos los campos, foco visible | Parcial: falta auditoría WCAG 2.2 AA |
| L7 | **Ley 32069**, Ley General de Contrataciones Públicas, y su Reglamento **DS 009-2025-EF** (vigente desde abril de 2025; modificado en 2026) — [colección OECE](https://www.gob.pe/institucion/oece/colecciones/45029-ley-n-32069-ley-general-de-contrataciones-publicas-y-su-reglamento) | Cómo el MTPE contrata el desarrollo, la nube, la GPU y la mensajería | Ruta de contratación en [03](03_COSTOS.md) §5 | Para la Oficina de Abastecimiento |
| L8 | **Ley 27269**, Ley de Firmas y Certificados Digitales | Solo si el pasaporte se firma digitalmente (nivel "certificado") | Fase 3 | No aplica aún |
| L9 | **Ley 30096**, Ley de Delitos Informáticos | Marco penal ante accesos indebidos | Bitácora de auditoría y registros para la denuncia | Informativo |
| L10 | **Ley 27806**, Ley de Transparencia y Acceso a la Información Pública | Información de interés público, sin exponer datos personales | Cifras agregadas del panel MTPE publicables como datos abiertos | Propuesto |
| L11 | Normas del **sistema de certificación de competencias laborales del MTPE** (estándares, perfiles, centros autorizados) | Que nada en la app se presente como certificación | Aviso permanente: «Nada aquí es una certificación»; nivel de respaldo "declarado" | Implementado |
| L12 | **Propiedad intelectual y licencias** de software | Licencias de dependencias y del código | Dependencias con licencia permisiva (MIT/Apache/ISC/BSD); el código debería cederse al MTPE como software público | Por acordar con el MTPE |

## 2. Datos personales: tratamiento por tratamiento

| Dato | Para qué | Base | Quién lo ve | Cuánto tiempo |
|---|---|---|---|---|
| Celular o correo | Entrar y recuperar la cuenta | Consentimiento | Solo la persona (y el sistema para enviarle el código) | Mientras exista la cuenta |
| Nombre (opcional) | Saludarla | Consentimiento | Solo la persona | Mientras exista la cuenta |
| Relato (texto o voz) | Proponer las tareas | Consentimiento | Nadie más; la voz no se guarda | Mientras exista el pasaporte |
| Tareas confirmadas | Pasaporte y mapa | Consentimiento | La persona; la empresa solo si ella postula o comparte | Mientras exista el pasaporte |
| Contacto al postular | Que la empresa la llame | Consentimiento por aviso | Solo esa empresa | **Por definir** con el MTPE |
| Datos de empresa (RUC, razón social, correo) | Verificar formalidad y avisarle | Interés público / consentimiento | Verificadores del MTPE | Mientras esté registrada |

**Pasaportes sin cuenta:** se recomienda borrarlos tras un plazo sin uso (propuesta: 12 meses; lo fija el MTPE en su política de retención).

## 3. IA: clasificación de riesgo propuesta (Ley 31814 / DS 115-2025-PCM)

Propuesta del equipo, **por validar con la SGTD y el MTPE**. La app **no** decide sobre el acceso a un empleo: no filtra ni ordena a la persona frente a una empresa con IA, no hace perfiles automáticos sobre ella, y cada resultado lo confirma la persona. El orden de postulantes que ve una empresa sale de la fórmula fija "X de Y tareas" con las tareas que **ella** confirmó. Aun así, por tocar el ámbito laboral, recomendamos tratarla con las salvaguardas de un sistema de **riesgo alto**:

1. Supervisión humana en cada paso (ya implementado).
2. Transparencia: la persona ve qué frase suya respalda cada propuesta (cita textual).
3. Registro de los modelos usados (`/api/salud` informa qué modelo hace cada paso).
4. Evaluación de sesgos por región, género y nivel educativo en el piloto (plan de pruebas).
5. Procesamiento local (QVAC) para no enviar relatos a terceros.

## 4. Documentos legales del servicio

| Documento | Estado | Dónde |
|---|---|---|
| Aviso de privacidad en lenguaje simple | Borrador | Pantalla `#/privacidad` (`app/web/src/pantallas/PantallaPrivacidad.jsx`) |
| Términos de uso para personas | Por redactar | — |
| Términos para empresas (solo empleo formal: planilla, sueldo, seguro social) | Reglas implementadas (D-068), texto por redactar | — |
| Inscripción del banco de datos en la ANPD | Trámite del MTPE | — |
| Evaluación de impacto en datos personales | Borrador | [04](04_SEGURIDAD_PRIVACIDAD.md) |
| Convenio MTPE–SUNAT por PIDE | Por gestionar | — |
| Acta de cesión del código al MTPE | Por acordar | — |

## 5. Fuentes consultadas (23-11-2026)

- DS 016-2024-JUS: [ANPD en gob.pe](https://www.gob.pe/institucion/anpd/normas-legales/6554453-16-2024-jus); [nota del MINJUSDH](https://www.gob.pe/institucion/minjus/noticias/1067368-ejecutivo-aprueba-nuevo-reglamento-de-la-ley-de-proteccion-de-datos-personales).
- DS 115-2025-PCM: [PCM en gob.pe](https://www.gob.pe/institucion/pcm/normas-legales/7133522-115-2025-pcm); [resumen oficial](https://www.gob.pe/110224-conoce-el-reglamento-de-la-ley-de-inteligencia-artificial-en-el-peru).
- DL 1412 y DS 029-2021-PCM: [DL 1412](https://www.gob.pe/institucion/pcm/normas-legales/289706-1412), [DS 029-2021-PCM](https://www.gob.pe/institucion/pcm/normas-legales/1705101-029-2021-pcm).
- ID GOB.PE: [ficha oficial](https://www.gob.pe/41781-plataforma-nacional-de-identificacion-y-autenticacion-de-la-identidad-digital-id-gob-pe). PIDE: [ficha oficial](https://www.gob.pe/741-plataforma-de-interoperabilidad-del-estado-pide).
- Accesibilidad: [normativa de accesibilidad digital (PCM)](https://www.gob.pe/institucion/pcm/colecciones/73043-normativas-que-regulan-la-accesibilidad-digital-en-peru); [Ley 29973](https://www.gob.pe/institucion/congreso-de-la-republica/normas-legales/211941-29973).
- Ley 32069 y reglamento: [OECE](https://www.gob.pe/institucion/oece/colecciones/45029-ley-n-32069-ley-general-de-contrataciones-publicas-y-su-reglamento); [contratos menores](https://www.gob.pe/institucion/oece/pages/70088-gestionar-contratos-menores).
- Padrón reducido del RUC: [SUNAT, orientación](https://orientacion.sunat.gob.pe/padron-reducido-del-ruc-para-descarga).
