# Plan de Proyecto: Innovathon Ulima x Tether 2026

| Campo | Valor |
|---|---|
| Versión | 0.21 |
| Última actualización | 24-10-2026 |
| Responsable del documento | Santiago Calderón |
| Estado del proyecto | **Fase 1: equipo formado.** Open Day hecho el 23-10; workshops el 24-10 |
| Repositorio | `ssntiagocalderon-creator/innovathon-tether` (privado) |

## Cómo leer y auditar este documento

Este es el documento maestro del proyecto: explica qué construimos, por qué y cómo, y deja rastro de cada cambio para poder auditarlo. Tiene cuatro partes:

- **Parte I. Qué y por qué:** el concurso y el problema.
- **Parte II. La solución:** las dos partes de la app y cómo se conectan.
- **Parte III. Cómo lo haremos:** arquitectura, datos, prueba técnica, plan de trabajo, equipo, riesgos y preguntas abiertas.
- **Parte IV. Control y auditoría:** decisiones, cifras, auditorías y bitácora.

Reglas para mantenerlo:

- **Se actualiza con cada cambio relevante.** Cada actualización sube la versión y agrega una fila en la [bitácora de cambios](#20-bitácora-de-cambios).
- **Toda decisión** va al [registro de decisiones](#17-registro-de-decisiones) con su fecha, su motivo, las alternativas descartadas, quién la tomó y su estado. Las marcadas **por confirmar** no se implementan hasta que Santiago o el equipo las confirmen.
- **Toda cifra o dato** que se use en el pitch, el prototipo o este documento lleva un código `[C-xx]` que remite a la [tabla de control de cifras](#18-tabla-de-control-de-cifras), con fuente, enlace, ubicación exacta y fecha de consulta.
- Las tareas del [plan de trabajo](#13-plan-de-trabajo) se marcan `[x]` al cerrarse, con su fecha.
- Los identificadores (`D-xxx`, `C-xx`, `R-xx`) nunca se reutilizan ni se renumeran.

### Índice

**Parte I. Qué y por qué**
1. [Resumen ejecutivo](#1-resumen-ejecutivo)
2. [El concurso](#2-el-concurso)
3. [El problema](#3-el-problema)

**Parte II. La solución**

4. [La solución en una página](#4-la-solución-en-una-página)
5. [Parte 1: Mi pasaporte](#5-parte-1-mi-pasaporte)
6. [Parte 2: Red de oportunidades](#6-parte-2-red-de-oportunidades)
7. [Cómo se conectan las dos partes](#7-cómo-se-conectan-las-dos-partes)
8. [Qué la hace distinta, sus límites y su encaje con el reto](#8-qué-la-hace-distinta-sus-límites-y-su-encaje-con-el-reto)
9. [Ideas complementarias (para evaluar con el equipo)](#9-ideas-complementarias-para-evaluar-con-el-equipo)

**Parte III. Cómo lo haremos**

10. [Arquitectura técnica (propuesta)](#10-arquitectura-técnica-propuesta)
11. [Datos](#11-datos)
12. [Prueba técnica de QVAC (Fase 0)](#12-prueba-técnica-de-qvac-fase-0)
13. [Plan de trabajo](#13-plan-de-trabajo)
14. [Equipo y roles](#14-equipo-y-roles)
15. [Riesgos y mitigaciones](#15-riesgos-y-mitigaciones)
16. [Preguntas abiertas e insights del Open Day](#16-preguntas-abiertas-e-insights-del-open-day)

**Parte IV. Control y auditoría**

17. [Registro de decisiones](#17-registro-de-decisiones)
18. [Tabla de control de cifras](#18-tabla-de-control-de-cifras)
19. [Auditorías](#19-auditorías)
20. [Bitácora de cambios](#20-bitácora-de-cambios)

---

# Parte I. Qué y por qué

## 1. Resumen ejecutivo

**El problema.** 7 de cada 10 trabajadores peruanos tienen empleo informal [C-01]. Aprendieron su oficio en la práctica, sin certificados, y no saben nombrar lo que saben hacer ni demostrarlo a un empleador. El Estado ya certifica competencias, evaluando a la persona principalmente en su propio puesto [C-11b], pero llega a muy poca gente: 59 415 certificados entre 2010 y abril de 2023 [C-11] y más de 4500 en los seis meses previos a mayo de 2026 [C-31], frente a unos 12,3 millones de trabajadores informales [C-10].

**La propuesta (provisional): "Pasaporte de Oficio".** Es una app para el portal de empleo de gob.pe, con IA que corre en infraestructura propia (QVAC de Tether), formada por **dos partes conectadas**:

1. **Mi pasaporte, para el trabajador.** Cuenta lo que sabe hacer, por voz o por escrito; la IA le propone competencias oficiales y él las confirma o corrige. Arma un pasaporte con niveles de respaldo y recibe un primer paso verificable hacia la certificación oficial.
2. **Red de oportunidades, para quien necesita un servicio o personal.** Personas, empresas e instituciones publican lo que necesitan; la app avisa a los trabajadores que califican; los interesados postulan, y quien publica elige a una o varias personas mirando sus pasaportes y opiniones. Al terminar, el trabajo se califica, y esa calificación vuelve al pasaporte como referencia: con cada trabajo, el trabajador acumula reputación (trabajos hechos, calificaciones y comentarios), como los repartidores en las apps.

**La idea central:** *el trabajo que haces hoy se convierte en la prueba que te faltaba.* Cada trabajo conseguido en la Red suma una referencia; las referencias respaldan la certificación, y la certificación abre mejores oportunidades. En el camino, la app ayuda a formalizarse por dos lados: competencias certificadas por el MTPE y trabajo registrado, con RUC si trabaja por su cuenta o en planilla si lo contratan [C-34] [C-35] [C-36] (D-032). Así responde a lo que piden las bases: avanzar *"sin empezar de cero ni dejar de generar ingresos mientras lo logra"*.

En el concurso es un prototipo, no un servicio oficial.

**Lo que ya está hecho (Fase 0).**
- Investigación del problema con fuentes oficiales.
- Base de datos con los 449 estándares de competencia del MTPE.
- Prueba técnica de QVAC. La voz a texto en español funciona: Parakeet tuvo 4,3 % y 5,1 % de error por palabra en audio sintético [C-26]. Relacionar el relato con competencias oficiales no es confiable con un modelo de 4B. Con 8B no se vieron aprobaciones absurdas en 2 casos, pero sin un set de prueba con respuestas correctas es solo una hipótesis (D-010).
- Auditoría integral hecha por Codex (`docs/auditoria/`) y revisada en la v0.4: se adoptaron sus mejoras a la idea y sus correcciones de rigor (sección 19.2).
- Concepto de dos partes y reorganización de este plan (v0.5).
- Reputación que se gana trabajando y reglas de entrada a la Red (v0.6 y v0.7), ejemplos de pedidos (v0.11) y regla del RUC (v0.12).
- Segunda auditoría de Codex, sobre el plan v0.7 (sección 19.4).
- Pitch de 1 minuto y hoja de una página para el Open Day (v0.10).
- Open Day (23-10): el equipo aceptó la idea (D-036) y el MTPE presentó lo que espera del reto (sección 16).

**Lo que falta decidir.** Lo más importante es D-037: si el prototipo se centra en las transiciones entre ocupaciones, que es lo que el MTPE fijó como mínimo en el Open Day (sección 16). Además siguen **por confirmar** en el registro de decisiones (sección 17) D-024, D-027 y D-028, y la calificación de ida y vuelta en D-026.

---

## 2. El concurso

| Dato | Detalle |
|---|---|
| Organiza | Centro de Emprendimiento e Innovación (Innova Ulima) + Tether |
| Brinda el reto | Ministerio de Trabajo y Promoción del Empleo (MTPE) |
| Bases | [PDF oficial](https://www.ulima.edu.pe/sites/default/files/centers/files/1_bases_innovathon_ulima_x_tether_0.pdf) · [página del evento](https://events.ulima.edu.pe/innovathon-ulima-tether) |
| Participantes | Alumnos de pregrado y posgrado de la Ulima; los primeros 60 inscritos |
| Equipos | 5 personas, armados por team building en el Open Day (no se eligen) |
| Asistencia | Para recibir constancias se exige al menos el 80 % de participación y presentar el proyecto final |
| Propiedad intelectual | Los participantes conservan la titularidad; la Ulima puede difundir la solución mencionando al equipo |
| Premios por equipo | 1.º USDT 1000 · 2.º USDT 600 · 3.º USDT 500. Se pagan en una billetera virtual y, según las bases, no se pueden retirar ni transferir a cuentas bancarias |
| Entregables | Un mockup, el PPT del pitch y un MVP navegable. Innova Ulima pidió tener en cuenta el trabajo en equipo, el entendimiento del desafío y que la solución se base en datos [C-50] |

### Cronograma oficial

| Fecha | Etapa | Lugar |
|---|---|---|
| hasta 20-10, 23:59 | Inscripción individual (**Santiago inscrito el 20-10**) | Formulario Zoho |
| 21-10 | Anuncio de registrados confirmados | Las bases no indican el medio |
| vie 23-10, 16–18 h | **Open Day:** el MTPE expone los insights del reto y se arman los equipos (**hecho**; sección 16) | Torre O2, piso 10 |
| sáb 24-10, 9–16 h | **Workshops** con facilitadores de Innova Ulima y Tether | Torre O2, piso 10 |
| lun 26 a jue 29-10 | **Desarrollo** + mentorías virtuales | Zoom / coworking |
| vie 30-10, 9–13 h | **Demo Day:** pitch de 3 min + preguntas del jurado | Torre O2, piso 10 |

### El reto (texto de las bases)

> ¿Cómo podríamos ayudar a las personas a reconocer y traducir las competencias que ya tienen para que accedan a un mejor trabajo o se reinventen en ocupaciones afines?

Requisitos que piden las bases:
- Identificar las competencias de personas que aprendieron en trabajos informales, independientes o en la práctica, sin certificados.
- Mostrar ocupaciones compatibles **con demanda en su territorio**.
- Proponer un **primer paso formativo realista** según el tiempo, los recursos y los intereses de cada persona.
- Se valora que las competencias **puedan presentarse de forma creíble ante un empleador**.
- Funcionar como integración al portal de empleo de gob.pe, con un backend que corre IA sobre **QVAC** para que los datos no salgan del ecosistema usuario/MTPE.

### Rúbrica

| Criterio | Peso | Qué pregunta el jurado |
|---|---|---|
| Comprensión del reto | 25 % | ¿Entiende el problema y al público objetivo? |
| Prototipo | 25 % | ¿Qué tan fácil y atractivo es interactuar con la solución? |
| Creatividad e innovación | 20 % | ¿Aporta un enfoque distinto o disruptivo? |
| Viabilidad y potencial | 20 % | ¿Es factible? ¿Incluye insights del usuario? |
| Presentación y storytelling | 10 % | ¿Se comunicó con claridad y de forma atractiva? |

---

## 3. El problema

### 3.1 Tamaño y perfil

- **70,2 %** de los ocupados tuvo empleo informal en 2025 [C-01]. Equivale a unos **12,3 millones de personas** [C-10].
- La informalidad sube en estos grupos:
  - Zona rural: **94,8 %**, frente a 64,5 % urbana [C-02].
  - Negocios de 1 a 10 trabajadores: **88,6 %** [C-05].
  - Agricultura, pesca y minería: **91,1 %**. Construcción: 76,2 %. Comercio: 71,8 % [C-07].
  - Personas con estudios hasta primaria: **94,6 %**. Con secundaria: 81,2 % [C-06].
  - Mujeres: **72,7 %**. Jóvenes de 14 a 24 años: **84,9 %** [C-03] [C-04].
  - Por ciudad: Juliaca llega a **82,3 %** y Lima Metropolitana y Callao a 54,8 % [C-09].

### 3.2 La brecha de reconocimiento

- El MTPE ya certifica competencias laborales. Según el Ministerio, la evaluación se hace **principalmente en el propio puesto de trabajo** [C-11b], y hay más de **400 centros de certificación autorizados** [C-33].
- **Qué pide hoy la certificación:** ser mayor de edad y tener más de 6 meses de experiencia en un estándar aprobado por el MTPE, acreditada con contratos, constancias o una declaración jurada; con eso, la persona pasa por una evaluación [C-38]. Las páginas del MTPE no indican costo ni duración (sección 16, pregunta 9), y el servicio gratuito que daba el programa Impulsa Perú figura como inhabilitado desde 2021 [C-39].
- Pero llega a poca gente. Entre 2010 y abril de 2023 se certificaron **59 415 personas** [C-11]: menos de 1 por cada 200 trabajadores informales de hoy [C-13]. Es una comparación de orden de magnitud, porque las cifras son de años distintos. En los seis meses previos a mayo de 2026 se certificaron más de **4500** [C-31].
- Cuando llega, funciona: según el MTPE, el **63 %** de esas personas se insertó en el sector formal el mismo mes de su acreditación [C-32]. Es un dato declarado por el Ministerio; la nota no publica la metodología.
- El catálogo tiene **434 estándares vigentes** en 185 perfiles ocupacionales, concentrados en manufactura y construcción [C-12]. **Hay oficios informales comunes que no aparecen:** ninguno de los 449 estándares menciona celulares ni electrónica en su texto [C-24]. Es un indicio y no una prueba exhaustiva: una búsqueda de palabras no garantiza que no exista un estándar equivalente con otro nombre.

### 3.3 Lo que piden las empresas

- En 2026 se proyectan **425 625 puestos nuevos** [C-14]:
  - El **77,9 %** solo exige hasta secundaria [C-16].
  - La **mitad** pide experiencia previa [C-19].
  - Las competencias más pedidas son **responsabilidad (85,5 %)** y **disposición para el aprendizaje (82,3 %)** [C-17].
  - El **52,6 %** exige competencias digitales, sobre todo de navegación básica [C-18].
- **Límite de esta fuente:** la encuesta solo cubre empresas formales privadas de 20 o más trabajadores [C-20]. No ve la economía informal.

### 3.4 Acceso digital

- El **96,0 %** de los hogares tiene telefonía móvil [C-22] y el **90,7 %** de los usuarios de internet se conecta desde el celular [C-23].
- Solo el **62,7 %** de los hogares tiene internet, y en zona rural apenas el **25,0 %** [C-21].
- Conclusión: la solución debe estar pensada primero para el celular y tolerar mala conexión.

### 3.5 Insight central

El trabajador informal **sí tiene** lo que piden las empresas (experiencia, responsabilidad, oficio). Lo que le falta es **traducirlo** al lenguaje oficial y **probarlo**. El Estado ya tiene la forma de validarlo, la certificación, pero casi nadie llega a ella.

---

# Parte II. La solución

## 4. La solución en una página

### 4.1 Las dos partes

| | Parte 1: Mi pasaporte | Parte 2: Red de oportunidades |
|---|---|---|
| **Para quién** | El trabajador | Quien necesita un servicio o personal: personas, empresas e instituciones |
| **Qué resuelve** | Nombrar, respaldar y certificar lo que sabe hacer | Conseguir trabajo hoy, mientras avanza |
| **Qué hace la IA** | Traduce el relato a competencias oficiales; la persona confirma | Traduce el pedido a competencias oficiales; quien publica confirma |
| **Resultado** | Un pasaporte con niveles de respaldo | Trabajos hechos y calificados, que vuelven al pasaporte como referencias |

### 4.2 El círculo virtuoso

```
Mi pasaporte ──► acceso a la Red ──► trabajos ──► calificaciones
     ▲                                                  │
     │                                                  ▼
mejores oportunidades ◄── certificación ◄── referencias en el pasaporte
```

Cada vuelta deja algo que hoy el trabajador informal no tiene: un historial de trabajos reales, con referencias, que lo acerca a la certificación y a mejores empleos.

### 4.3 Formalidad por dos lados

Según el INEI, un trabajador independiente es informal cuando su negocio no está registrado en SUNAT, aunque esté certificado [C-34] [C-35]. Certificarse y formalizarse son cosas distintas, y la app acompaña las dos:

| Formalidad | Qué demuestra | Quién la da | Qué hace la app |
|---|---|---|---|
| **De competencias** | Que sabe hacer el trabajo | El MTPE, con más de 400 centros autorizados [C-33] | Lo prepara y lo lleva a certificarse (Parte 1, paso 6) |
| **Del trabajo** | Que su trabajo está registrado | SUNAT, con RUC y recibo por honorarios, si es independiente [C-36]; la planilla con seguridad social, si es empleado [C-34] | Lo guía para sacar su RUC y emitir su recibo cuando trabaja por su cuenta. Es obligatorio para servicios a empresas e instituciones y no se pide en un empleo en planilla (D-032) |

### 4.4 Qué gana cada actor

- **El trabajador:** ingresos mientras avanza, un historial que hoy no tiene y un camino claro hacia la certificación y la formalidad.
- **Quien publica** (persona, empresa o institución): encuentra a alguien confiable, con competencias y referencias que puede revisar antes de elegir.
- **El Ministerio de Trabajo:** más personas llegan a su certificación y a empleos formales. A futuro, de forma agregada y anónima, podría ver qué oficios se piden y cuáles no tienen estándar. Esto no se construye en el concurso.
- **Tether:** su IA (QVAC) resuelve un problema público en los dos lados de la app, cuidando los datos de las personas.

---

## 5. Parte 1: Mi pasaporte

### 5.1 Flujo

1. **Cuéntame tu chamba.** El trabajador cuenta con sus palabras lo que hace ("arreglo celulares, cambio pantallas…"), **por voz o por escrito**, con las mismas funciones en ambos casos (D-013). Luego revisa lo que la app entendió y puede corregirlo antes de seguir.
2. **Esto es lo que sabes hacer.** La IA separa el relato en actividades y **propone** los estándares oficiales del MTPE que podrían corresponder, como preguntas simples: "¿Cortas piezas de tela siguiendo un molde?". La persona responde *Sí, lo hago*, *A veces o con ayuda*, *No* o *No estoy seguro*, y nada viene marcado de antemano (D-004). Cada propuesta muestra la frase del relato de la que salió. Si la persona corrige o borra esa frase, desaparece todo lo que dependía de ella: **corrección en cascada** (D-012).
3. **Si no encajas, no te forzamos.** Cuando una actividad no calza con ningún estándar, la app lo dice: "No encontramos un estándar para esta actividad en el catálogo del MTPE (versión 04-09-2026)". La actividad se conserva en el pasaporte como declarada. Las ocupaciones parecidas que sí tienen estándar se muestran solo como exploración, explicando qué comparten y qué no (D-011).
4. **Demuéstralo (opcional).** La persona puede agregar fotos de su trabajo o pedir a un cliente o jefe que lo confirme. Puede avanzar sin hacerlo, y una foto no convierte nada en "certificado" (D-014).
5. **Opciones cercanas.** Para cada ocupación cercana se muestran por separado tres cosas (D-015):
   - lo que ya haces: actividades compartidas;
   - lo que falta o todavía no se ha evaluado;
   - la demanda en tu región, con fuente, año y territorio: la proyección del MTPE y las vacantes que se publicaron en su bolsa de trabajo, con su fecha (sección 10.1). Ni una proyección ni una vacante pasada son una vacante abierta.

   No hay porcentajes de compatibilidad ni mensajes de "perfil completo".
6. **Tu primer paso.** La app pregunta en lenguaje simple por horario, presupuesto y si la persona puede desplazarse, con las opciones "no sé" y "prefiero no decir". Solo recomienda opciones verificables que encajen (D-016): un curso de CAPACITA-T, un centro de certificación autorizado u otra fuente oficial. Según el MTPE, la evaluación para certificarse se hace principalmente en el propio puesto [C-11b]; las condiciones de cada centro (costo, lugar, horario) se verifican caso por caso. Si no hay ninguna opción compatible, se dice y se ofrece ajustar las condiciones.
7. **Tu pasaporte.** Resume lo que la persona sabe hacer, con un **nivel de respaldo** para cada afirmación (sección 5.2). Es privado por defecto. Antes de compartir se muestra exactamente lo que verá el empleador ("recibo de lo compartido"), y compartir es voluntario (D-014). *Pendiente de diseño con el MTPE: cómo se valida un pasaporte compartido.*

**Para entrar a la Red de oportunidades** (Parte 2) basta con registrar su DNI, el primer nivel de identidad (sección 6.4), y tener al menos una competencia confirmada; la selfie y las referencias previas son opcionales (D-029, D-030, D-034). Para prestar un servicio a una empresa o institución necesita, además, RUC; para postular a un empleo en planilla, no (sección 7).

### 5.2 Niveles de respaldo del pasaporte

| Nivel | Qué significa | Ejemplo |
|---|---|---|
| **Declarado** | La persona dice que lo hace y lo confirmó en la app | "Corto piezas de tela siguiendo un molde" |
| **Con material aportado** | Además subió fotos o documentos. Su autenticidad no está verificada | Fotos de prendas que confeccionó |
| **Con referencia** | Un cliente o jefe lo confirmó; se indica quién y cómo | Confirmación de la dueña de un taller |
| **Certificado oficialmente** | Lo certificó un centro autorizado por el MTPE y se puede verificar en la fuente oficial | Certificado de competencia laboral en costura |

No es una escala automática: subir una foto o recibir una referencia no convierte una habilidad en "certificada". Ninguna afirmación dice "certificado por IA".

---

## 6. Parte 2: Red de oportunidades

> Las reglas de esta parte son nuevas (v0.5). Varias están **por confirmar** (sección 17). La auditoría del 20-10 no las evaluó (sección 19.3); la del plan v0.7 sí, y sus hallazgos se siguen en la sección 19.4.

### 6.1 Quién publica y qué se publica

**Quién publica (D-024, por confirmar).** Personas que necesitan un servicio en su casa (albañilería, carpintería, reparar un celular) y, sobre todo, empresas e instituciones que buscan personal, como una empresa de confecciones que necesita costureras (D-031). Para arrancar se prioriza la demanda institucional, porque publica pedidos más grandes y recurrentes, está más cerca del empleo formal y suele necesitar comprobante.

**Qué se publica (D-023).**

| Tipo | Ejemplo | Relación entre las partes | Cómo se formaliza |
|---|---|---|---|
| **Servicio puntual** (tipo freelance) | "Necesito un carpintero para arreglar la puerta de mi casa" | El trabajador presta el servicio por su cuenta | RUC y recibo por honorarios electrónico [C-36]: obligatorio si el servicio es para una empresa o institución, recomendado si es para una persona (D-032) |
| **Empleo** | "Empresa de confecciones busca costureras con experiencia" | La empresa contrata al trabajador | En planilla, con seguridad social [C-34]; no se pide RUC [C-37]; se conecta con Empleos Perú |

### 6.2 Flujo

1. **Publicar.** Quien necesita algo lo describe con sus palabras, por voz o por escrito; por ejemplo, una empresa de confecciones escribe: "Buscamos costureras con experiencia en máquina recta". Con el mismo traductor de la Parte 1, la IA propone las competencias oficiales que se requieren (en este caso, costura de prendas de vestir), y quien publica las confirma o corrige (D-028). También indica la zona, las fechas, el tipo (servicio o empleo), el pago ofrecido o "a convenir", si exige certificación y, si quiere, un nivel mínimo de identidad (D-034).
2. **Avisar.** La app avisa a los trabajadores que califican, según reglas visibles (sección 6.3). Ninguna IA elige ni ordena a las personas (D-025).
3. **Postular.** Cada trabajador decide si postula. Recién entonces quien publica puede ver su pasaporte, con lo que el trabajador eligió mostrar (D-014), además de su foto, su nombre completo, las zonas donde busca trabajo y su nivel de identidad. Todavía no ve su DNI (D-033).
4. **Elegir.** Quien publica compara a los postulantes: sus competencias con el nivel de respaldo de cada una, su reputación en la Red (trabajos hechos, calificación y comentarios) y la zona. Puede filtrar "solo certificados" y elige a una o varias personas (sección 7.1).
5. **Confirmar, trabajar y pagar.** El trabajador confirma que va; antes de hacerlo, la app le avisa que quien lo contrató verá su número de DNI. Recién entonces quien contrata recibe sus datos de contacto y su DNI, que puede ver hasta que termina el trabajo (D-033). Al llegar, le pide su DNI físico y revisa que el nombre, la foto y el número coincidan con el perfil. Las partes se coordinan. En la primera versión, el pago se hace fuera de la app (D-027): si es un servicio, el trabajador emite su recibo por honorarios cuando tiene RUC, que es obligatorio con empresas e instituciones (D-032); si es un empleo, la empresa lo pone en planilla.
6. **Calificar.** Al terminar, quien publicó califica el trabajo: cumplimiento, calidad, puntualidad y trato, y confirma si quien llegó era la persona del perfil. El trabajador, por su lado, confirma si lo recibió la persona que publicó el pedido (D-034). Se propone que el trabajador también califique a quien lo contrató: pago a tiempo y trato (D-026).
7. **Volver al pasaporte.** La calificación entra al pasaporte del trabajador como **referencia de un trabajo real hecho en la Red**, con su fecha. Cuando suma referencias, la app le sugiere certificarse (Parte 1, paso 6).

### 6.3 A quién le llega un aviso

Un trabajador recibe el aviso de un pedido cuando se cumplen todas estas condiciones:

- tiene **confirmadas** en su pasaporte las competencias que pide el pedido. Si el pedido no corresponde a ningún estándar oficial (por ejemplo, reparar celulares), se avisa a quienes **declararon esa actividad** fuera del catálogo, y así se indica (D-011);
- registró su **DNI** para entrar a la Red y tiene el nivel de identidad que pide el pedido, si pide uno (sección 6.4, D-034);
- busca trabajo en la **zona** del pedido; puede elegir varias (D-033);
- tiene **RUC**, si el pedido es un servicio para una empresa o institución; para un empleo en planilla no se pide (D-032);
- **activó los avisos** para ese tipo de trabajo.

Los avisos no exponen a nadie: quien publica solo ve a quienes deciden postular.

### 6.4 Confianza y seguridad

**Identidad por niveles (D-034).** Funciona como los niveles de respaldo del pasaporte: nadie queda fuera y cada nivel suma confianza.

| Nivel | Cómo se logra | Qué muestra el perfil |
|---|---|---|
| **DNI registrado** | Toma una foto de su DNI y la IA lee su nombre y su número; el nombre del perfil sale del DNI | "DNI registrado" |
| **Rostro verificado** | Una IA compara una selfie con la foto del DNI. Si no coincide, por ejemplo porque la foto tiene muchos años [C-42], se queda en el nivel anterior, sin bloqueo | "Rostro verificado" |
| **Confirmado en persona** | Al calificar, cada cliente confirma que quien llegó era la persona del perfil. Si dice que no, se genera un reporte y lo revisa una persona | "Confirmado por N clientes" |

- Para entrar a la Red basta el primer nivel. Quien publica ve el nivel y puede pedir uno mínimo; por ejemplo, "rostro verificado" para un trabajo dentro de su casa.
- El DNI no se pide al registrarse: el pasaporte se puede armar sin él. Se pide para entrar a la Red y, del otro lado, para publicar.
- Antes de la selfie, la app pide consentimiento por escrito, porque los datos biométricos son datos sensibles [C-41]. Las fotos se borran después de verificar y solo queda el resultado.
- En el concurso, los dos primeros niveles funcionan de verdad: el LLM de QVAC que acepta imágenes lee el DNI (por probar, sección 12.2) y un modelo abierto compara los rostros en nuestro backend, porque QVAC no trae uno [C-43]. En la versión real, el Ministerio podría usar ID gob.pe, la plataforma del Estado que verifica la identidad en línea a través de RENIEC con tres niveles de confianza [C-45], o el servicio facial de RENIEC para instituciones con convenio [C-40].
- El trabajador también confirma, al terminar, que lo recibió la persona que publicó el pedido, porque él también entra a una casa ajena. Si dice que no, se genera un reporte (D-034).

**Qué ve quien publica y cuándo (D-033).**

| Momento | Qué ve |
|---|---|
| Cuando el trabajador postula | Foto, nombre completo, zonas donde busca trabajo, nivel de identidad, competencias con su respaldo y reputación. Sin DNI |
| Cuando lo contrata y el trabajador confirma que va | Además, sus datos de contacto y su número de DNI, solo hasta que termina el trabajo. La app avisa al trabajador antes de que confirme, y solo lo ve un cliente que también registró su DNI |
| Al llegar | Revisa el DNI físico (nombre, foto y número) y confirma en la app que es la persona del perfil |
| Si es un empleo | La empresa le pide el DNI directamente para la planilla |

Nunca se muestran la dirección ni la fecha de nacimiento. El DNI no aparece antes porque contratar en la app es solo un clic, ya que el pago se hace fuera (D-027), y alguien podría publicar pedidos falsos para juntar datos de trabajadores (R24).

**Otras reglas:**

- **Se califica el trabajo, no a la persona.** No se aceptan comentarios sobre edad, género, origen o apariencia: se pueden reportar y se retiran.
- **Botón de reporte** de abusos, desde cualquiera de los dos lados.
- **La app conecta, no emplea.** El acuerdo es entre las partes. La responsabilidad legal de la plataforma está por evaluar (R18).

---

## 7. Cómo se conectan las dos partes

### 7.1 Entrada a la Red y reputación (D-029 y D-030)

**La idea de Santiago (D-029):** la reputación se gana trabajando, como los repartidores en las apps. Las referencias previas son opcionales: si el trabajador las tiene, suman desde el primer día. Reemplaza los niveles de acceso de D-021.

**Para entrar a la Red** bastan dos cosas: su DNI registrado, que es el primer nivel de identidad (sección 6.4), y al menos una competencia confirmada en su pasaporte (D-030, ajustada por D-034). Los niveles más altos de identidad suman confianza, porque muchas veces el trabajador entra a la casa de alguien, pero no son obligatorios.

**Qué ve quien publica en el perfil de cada postulante** (sección 6.4, D-033):
- foto, nombre completo y zonas donde busca trabajo;
- nivel de identidad: DNI registrado, rostro verificado y cuántos clientes lo confirmaron en persona (D-034);
- trabajos completados en la Red, en total y por oficio;
- calificación promedio, con el número de calificaciones;
- comentarios de clientes, con fecha y tipo de trabajo;
- competencias con su nivel de respaldo (sección 5.2) y la insignia oficial si está certificado;
- referencias externas, si las tiene, separadas de lo ganado en la Red;
- la etiqueta "Nuevo en la Red" mientras no tenga trabajos.

Ejemplo ficticio:

```
Rosa Mamani Quispe · Juliaca y alrededores       ✔ Rostro verificado
Confirmada en persona por 18 clientes
Costura de prendas · Corte de piezas
★ 4,8 (23 calificaciones) · 31 trabajos en la Red
🏅 Certificada en costura de prendas (MTPE)
"Hizo los arreglos a tiempo y con muy buen acabado" — Vecina, marzo
```

**Reglas para que la reputación sea justa (D-030):**
1. Solo califica quien contrató por la Red: no hay reseñas falsas.
2. Se califica el trabajo, no a la persona (sección 6.4).
3. El trabajador puede responder a un comentario.
4. Nadie es expulsado automáticamente por una calificación baja: lo revisa una persona y el trabajador tiene oportunidad de mejorar.
5. Los postulantes se muestran por orden de llegada, no por estrellas; quien publica puede filtrar si quiere. Así el nuevo no queda invisible.

**Diferencia con las apps de reparto:** allá la app asigna el pedido, así que un repartidor nuevo igual recibe trabajo. Aquí elige quien publica: si todos eligen al de más estrellas, el nuevo nunca consigue su primer trabajo y se repite el "no tienes experiencia" que queremos resolver. Por eso existen la regla 5 y la etiqueta "Nuevo en la Red" (R20).

**Certificación:** no reemplaza la reputación, le suma la insignia oficial. Cuando el trabajador acumula varios trabajos bien calificados, la app le sugiere certificarse. Los empleos quedan abiertos a todos, y quien publica puede filtrar "solo certificados".

### 7.2 Formalización en el camino (D-022 y D-032)

- La app explica en lenguaje simple qué es el RUC y cómo emitir un recibo por honorarios electrónico, paso a paso [C-36].
- El RUC es **obligatorio** para prestar servicios a empresas e instituciones, que suelen pedir comprobante, y **recomendado** para servicios a personas. **No se pide** para un empleo en planilla: quien solo trabaja como dependiente no debe inscribirse en el RUC, salvo excepciones puntuales [C-37] (D-032).
- Probablemente a muchas personas les dé temor el RUC por los impuestos y los trámites. Es una hipótesis que hay que validar con trabajadores (R16).

### 7.3 La historia para el pitch (propuesta)

**Rosa, costurera en Juliaca** (persona ficticia):

1. Cuenta su trabajo en un minuto. La app le propone "costura de prendas de vestir" y "corte de piezas", y ella confirma.
2. Registra su DNI, se toma una selfie que coincide con la foto del DNI y entra a la Red. La referencia de una clienta de antes aparece como referencia externa.
3. Una vecina publica que necesita arreglos de ropa. La app avisa a las costureras de la zona; Rosa postula y la vecina la elige.
4. Cuando Rosa llega, la vecina revisa su DNI. Al terminar, la califica, deja un comentario y confirma que era la persona del perfil. Su perfil suma su primer trabajo en la Red, y su pasaporte gana una referencia de un trabajo real.
5. Con cada trabajo bien calificado, Rosa construye su reputación, y la app le sugiere certificarse en costura de prendas de vestir.
6. *Seis meses después*, ya certificada, ve que una empresa de confecciones busca costureras. Postula, la empresa revisa su pasaporte y la contrata en planilla.

**Jhon, técnico de celulares** (persona ficticia). Su oficio no aparece en el catálogo oficial [C-24]. Igual entra a la Red como "Nuevo en la Red", con dos referencias externas de clientes, y recibe pedidos de reparación de celulares, marcados como actividad fuera del catálogo. Con cada trabajo va construyendo su reputación.

**Un vecino que necesita un carpintero o un albañil** para un arreglo en su casa publica su pedido, pide que tengan el rostro verificado y elige entre los postulantes mirando sus calificaciones de clientes reales. Cuando llega el trabajador, revisa su DNI.

---

## 8. Qué la hace distinta, sus límites y su encaje con el reto

### 8.1 Qué la hace distinta

- **El pasaporte sirve para algo hoy.** La Red convierte el perfil en trabajo, y cada trabajo en una referencia (D-020, D-026).
- **Reputación que se gana trabajando,** como en las apps de reparto, pero con un camino hacia la certificación y la formalidad (D-029).
- **Formalidad por dos lados.** Competencias certificadas por el MTPE y trabajo registrado: con RUC si trabaja por su cuenta, en planilla si lo contratan (D-022, D-032).
- **Identidad sin trabas.** Basta el DNI para empezar; la selfie y la confirmación de cada cliente suman confianza, y nadie queda fuera por una foto antigua (D-034).
- **El mismo traductor para los dos lados.** El trabajador y quien publica hablan con sus palabras; la IA lo traduce a competencias oficiales y las personas confirman (D-028).
- **Voz o texto, sin formularios largos.** Pensada para quien no escribe mucho ni conoce términos técnicos (D-013).
- **La persona corrige a la IA.** Ve de dónde sale cada propuesta y, si la corrige, todo lo que dependía de ella se ajusta solo (D-012).
- **Derecho a no encajar.** No obliga a nadie a ponerse la etiqueta de un oficio ajeno (D-011).
- **Un pasaporte honesto.** Muestra el nivel de respaldo de cada afirmación, que es justamente lo que el reto valora ante el empleador (D-014).
- **Recomendaciones explicables que terminan en una acción posible,** según el horario, el presupuesto y la región de la persona (D-015, D-016).
- **Completa al Estado en vez de competir con él.** Lleva gente al sistema de certificación que ya existe y que funciona [C-32].
- **Privacidad por diseño.** La IA corre en infraestructura propia con QVAC, sin nube de terceros.
- **Potencial futuro: datos para el MTPE.** De forma agregada y anónima, podría mostrar qué oficios no tienen estándar para priorizar nuevos estándares. No se construye en el concurso.

### 8.2 Qué NO es

- **No certifica.** La certificación oficial la hace el MTPE con centros autorizados. Nosotros orientamos y preparamos.
- **No es un servicio oficial.** En el concurso es un prototipo y se rotula siempre así (R8).
- **No reemplaza** Empleos Perú ni el Certificado Único Laboral. Se integra a ellos.
- **No toma decisiones automáticas** sobre las competencias de la persona sin su confirmación.
- **No muestra porcentajes** de empleabilidad o compatibilidad, ni mensajes de "perfil completo".
- **No fuerza a nadie** a encajar en un oficio ajeno.
- **No inventa** cursos, vacantes ni demanda. Si no hay datos, lo dice.
- **No es una agencia de empleo ni un empleador.** Conecta a las partes; el acuerdo es entre ellas.
- **No procesa pagos** en la primera versión, tampoco con USDT (D-027).
- **No elige ni ordena candidatos con IA.** Elige quien publica (D-025).
- **No es una app de cachuelos informales.** Empuja hacia la certificación y la formalización; exige RUC para servicios a empresas e instituciones (D-032).
- **No expone el DNI.** Solo lo ve quien ya contrató, y hasta que termina el trabajo (D-033).

### 8.3 Cómo responde a las bases del reto

| Lo que piden las bases | Cómo lo cubrimos |
|---|---|
| Identificar las competencias de quien aprendió en la práctica, sin certificados | Parte 1, pasos 1 a 3 |
| Mostrar ocupaciones compatibles con demanda en su territorio | Parte 1, paso 5, con la proyección del MTPE y las vacantes de su bolsa de trabajo (sección 10.1) |
| Proponer un primer paso formativo realista según tiempo, recursos e intereses | Parte 1, paso 6 |
| Que las competencias puedan presentarse de forma creíble ante un empleador | Niveles de respaldo (sección 5.2) y referencias de trabajos reales hechos en la Red (sección 6) |
| Acceder a un mejor empleo "sin empezar de cero ni dejar de generar ingresos mientras lo logra" | Red de oportunidades: ingresos mientras avanza y camino a empleos (sección 6) |
| Integración al portal de empleo de gob.pe, con un backend que corre IA sobre QVAC | Integración en tres niveles (sección 10.1) y arquitectura (sección 10) |

### 8.4 Cómo responde a la rúbrica

| Criterio | Cómo lo cubrimos |
|---|---|
| Comprensión del reto (25 %) | Datos oficiales verificados; formalidad entendida como dos cosas distintas, según el INEI [C-34] [C-35]; indicio de que el catálogo no cubre oficios comunes como la reparación de celulares [C-24]; insights del Open Day |
| Prototipo (25 %) | Propuesta: la Parte 1 funcionando con QVAC (voz o texto, corrección y pasaporte) y la Parte 2 navegable con datos simulados y rotulados. Se decide con el equipo |
| Creatividad (20 %) | Círculo virtuoso trabajo → referencia → certificación; el mismo traductor para los dos lados; formalidad por dos lados; corrección en cascada; derecho a no encajar |
| Viabilidad (20 %) | Se apoya en lo que ya existe: certificación (más de 400 centros autorizados [C-33]), recibo por honorarios de SUNAT [C-36], Empleos Perú y los datos abiertos del MTPE [C-46] [C-47], y en la versión real los componentes del Estado, como ID gob.pe [C-45]; arranque con demanda institucional (D-024); IA local factible (sección 12) |
| Storytelling (10 %) | La historia de Rosa de punta a punta y el caso de Jhon (sección 7.3) |

---

## 9. Ideas complementarias (para evaluar con el equipo)

Son ideas, no decisiones. Las cuatro primeras vienen de la auditoría (`docs/auditoria/06_PROPUESTAS_INNOVACION.md`); las tres últimas surgieron con la Red de oportunidades (v0.5):

- **Modo acompañante.** Un familiar u orientador ayuda con el celular, pero la persona decide qué declarar y qué compartir. Al terminar, el acompañante pierde el acceso.
- **Pausa segura en un celular compartido.** Un botón "terminar y ocultar mis datos" limpia la pantalla; al volver, el relato no aparece en la pantalla de inicio.
- **Costo de oportunidad de un curso.** Muestra cuántas horas y traslados exige cada opción para que la persona compare. No calcula ingresos si ella no los da.
- **Microevaluaciones prácticas.** Situaciones concretas del oficio para que la persona vea qué le conviene practicar. Requieren rúbricas de especialistas y nunca certifican.
- **Pagos protegidos dentro de la app.** El dinero se libera cuando el trabajo se confirma. Suma confianza, pero también complejidad y regulación; no va en la primera versión (D-027).
- **Equipos para pedidos grandes.** Varias costureras se juntan para un pedido grande, cada una con su pasaporte.
- **Pedidos recurrentes.** Empresas que publican el mismo pedido cada temporada, por ejemplo una empresa de confecciones que busca personal en temporada alta.

---

# Parte III. Cómo lo haremos

## 10. Arquitectura técnica (propuesta)

```
[Celular o navegador]
   ├─ Trabajador: audio o texto, respuestas, fotos (opcionales)
   └─ Quien publica: pedido con sus palabras, elección, calificación
        │
        ▼
[Módulo en el portal de empleo de gob.pe]  ← prototipo: maqueta, NO sitio oficial
   ├─ Parte 1: Mi pasaporte
   └─ Parte 2: Red de oportunidades (pedidos, avisos, postulaciones, calificaciones)
        │
        ▼
[Backend Node.js del MTPE con QVAC]  ← los datos no salen del ecosistema usuario/MTPE
   ├─ Voz a texto: Parakeet TDT 0.6B v3
   ├─ Relato o pedido → actividades → competencias propuestas: Qwen3 (4B o mayor)
   ├─ Búsqueda por significado: EmbeddingGemma 300M + base vectorial local de QVAC
   ├─ Identidad: lectura del DNI con el LLM de QVAC que acepta imágenes (por probar) + comparación de rostros con un modelo abierto
   └─ Reglas sin IA: cercanía a perfiles, filtros del primer paso, entrada a la Red, niveles de identidad y a quién avisar
        │
        ▼
[Datos oficiales]  Estándares MTPE · Demanda ocupacional (EDO) · Vacantes y competencias de la bolsa de trabajo · CAPACITA-T · Centros de certificación
[Por acordar]      ID gob.pe o RENIEC · SUNAT · Empleos Perú · Módulo de notificaciones del Estado
```

- **La IA es la misma en las dos partes:** traduce a competencias oficiales lo que dicen las personas, sean trabajadores o quienes publican. A quién avisar, cómo filtrar y cómo ordenar se decide con reglas visibles, sin IA (D-025).
- **Integraciones externas** (ID gob.pe, RENIEC, SUNAT, Empleos Perú, notificaciones): en el concurso se simulan y se rotulan como simuladas. En un piloto real dependen de acuerdos con cada institución (secciones 10.1 y 16).
- **Identidad (D-034):** QVAC no trae un modelo de reconocimiento facial [C-43], así que la comparación de rostros usa un modelo abierto que corre en el mismo backend, sin nube de terceros. Las fotos se borran después de verificar y solo queda el resultado.
- **Notificaciones:** canal por definir (en la app o por SMS). Se evitan canales que entreguen datos de las personas a terceros. En la versión real, el candidato es el módulo de notificaciones del Estado [C-45].
- **Por qué backend y no navegador:** QVAC corre en Node.js/Bare y en Android/iOS (Expo, solo dispositivo físico), pero no en el navegador (D-006). El reto pide justamente un backend con QVAC.
- **App móvil:** posible en una fase posterior. En el celular correría la parte liviana (voz). La parte pesada iría al backend.
- **Qué significa "local":** la IA corre dentro de la infraestructura autorizada (el backend), no en servicios de terceros. El audio sí viaja del celular al backend, y debe ir cifrado: no se promete que no salga del teléfono.
- **Pasaporte:** privado por defecto y con niveles de respaldo (D-014). Si se comparte con un QR, este solo da acceso a lo que la persona eligió mostrar: no certifica nada ni lleva datos personales. Queda pendiente definir con el MTPE cómo se valida.
- La arquitectura detallada que propone la auditoría (`docs/auditoria/07_ARQUITECTURA_PROPUESTA.md`) se revisa con el equipo después del Open Day (D-019).

### 10.1 Integración con gob.pe en tres niveles (D-035)

Las bases piden que la solución sea una integración al portal de empleo de gob.pe. Para eso, el Estado publica guías y componentes para hacer servicios digitales en gob.pe, y el MTPE publica como datos abiertos las vacantes de su bolsa de trabajo. Con eso, la integración se propone en tres niveles:

| Nivel | Qué es | En el concurso | En la versión real |
|---|---|---|---|
| **1. Que se vea como gob.pe** | La guía de estilos oficial define colores, tipografía, cabecera y componentes. Los servicios hechos con sus lineamientos deben usar la cabecera de gob.pe [C-44] | El prototipo la sigue, rotulado siempre como prototipo de concurso (R8) | Igual, sin el rótulo |
| **2. Que use las piezas del Estado** | Componentes que cualquier entidad pública puede reutilizar, como ID gob.pe, el módulo de notificaciones, los formularios web y la Plataforma de Interoperabilidad del Estado. ID gob.pe verifica en línea la identidad a través de RENIEC, con tres niveles de confianza que la entidad elige según el riesgo [C-45] | Se simulan y se rotulan como simulados | El MTPE los conecta como entidad pública: ID gob.pe para la identidad (D-034) y el módulo de notificaciones para los avisos |
| **3. Que use datos del Ministerio** | Empleos Perú, el portal de empleo del MTPE [C-46], y los datos abiertos de su bolsa de trabajo: cada aviso publicado, con su lugar, y las competencias que pide [C-47] | Vacantes reales por región en las opciones cercanas (Parte 1, paso 5), siempre con su fecha, y los empleos enlazados a Empleos Perú | Conexión directa con Empleos Perú |

- **Lo que muestran los datos abiertos:** son 53 233 avisos publicados entre 2022 y octubre de 2024. Ninguno de los 280 avisos que mencionan costura, confección o textil en su nombre es de Puno, y 245 son de Lima [C-48]. Para Rosa, en Juliaca, la app no inventa demanda (D-015): muestra lo que hay, y la Red le da trabajo mientras tanto.
- **Otra forma de nombrar las competencias.** Cada aviso trae una ocupación en el campo ESCO, que el diccionario de datos define como el clasificador ocupacional de la vacante, y competencias con nombres como "coser telas" o "arreglar prendas de vestir" [C-47] [C-48]. No son los estándares del MTPE que usa el pasaporte, así que para cruzarlos la IA tendría que relacionar ambos (por probar, sección 12.2).
- Si esto cuenta como "integración demostrable", se valida con el MTPE (sección 16, pregunta 7).

---

## 11. Datos

| Conjunto | Estado | Archivo | Fuente |
|---|---|---|---|
| Estándares de competencia laboral (449; 434 vigentes en 185 perfiles) | ✅ Procesado | `datos/procesados/mtpe_estandares_competencia.json/.csv` | MTPE, matriz 04-09-2026 |
| Demanda ocupacional 2026 (nacional) | 📄 Solo PDF | `datos/fuentes/mtpe_edo_2026_peru.pdf` | MTPE, EDO 2026 |
| Demanda ocupacional por territorio | ⏳ Pendiente | — | El MTPE publica informes EDO 2026 por territorio, por ejemplo [Lima Provincias](https://www.gob.pe/institucion/mtpe/informes-publicaciones/7519051-demanda-de-ocupaciones-en-lima-provincias-2026). Bajar el del territorio de la demo. Es una proyección de empresas formales de 20 o más trabajadores, no una lista de vacantes [C-20] |
| Vacantes de la bolsa de trabajo del MTPE (datos abiertos): 53 233 avisos de 2022 a octubre de 2024 | ⏳ Por procesar | — | Cada fila es un aviso, con lugar, sector, experiencia pedida y ocupación ESCO [C-47] [C-48]. Archivo del 07-08-2025, con licencia Open Data Commons Attribution. Son vacantes pasadas: se muestran con su fecha y nunca como vacantes abiertas (D-015) |
| Competencias de esas vacantes (datos abiertos) | ⏳ Por procesar | — | Cada fila es una competencia que pide un aviso, unida por AVISOID [C-47]. Archivo del 29-04-2025. Todos los avisos del archivo de vacantes tienen competencias, y este archivo trae además 14 926 avisos que no están en el de vacantes [C-48] |
| Ocupaciones CNO 2015 (códigos y nombres) | ⚠️ Bloqueado | `datos/fuentes/inei_cno_2015.pdf` | El texto del PDF sale desordenado (D-007); buscar otra fuente |
| Centros de certificación autorizados | ⏳ Pendiente | — | [Directorio "Certifícate" del MTPE](https://mtpe.trabajo.gob.pe/certificatuscompetencias/certificate/). Hay más de 400 centros [C-33]. Curar los del oficio y territorio de la demo, verificando autorización, costo, lugar y contacto |
| Cursos gratuitos CAPACITA-T | ⏳ Pendiente | — | [Catálogo oficial del MTPE](https://capacitacionlaboral.trabajo.gob.pe/cursos/). Un certificado de curso no equivale a una certificación de competencias |
| Pedidos, trabajadores y calificaciones para la demo de la Red | ⏳ Pendiente | — | Datos **simulados** y rotulados como tales, con personas e instituciones ficticias |
| Fotos de DNI y selfies para probar la identidad | ⏳ Pendiente | — | Solo de integrantes del equipo, con su consentimiento por escrito, fuera de git y borradas después de la prueba (R9, R25) |

Reglas: `datos/fuentes/` no se edita; todo lo procesado sale de `datos/scripts/`.

---

## 12. Prueba técnica de QVAC (Fase 0)

> La prueba cubre solo la Parte 1: del relato a las competencias. Aplicar el mismo método a los pedidos de la Parte 2 (D-028) todavía no se ha probado.

Prueba desechable en `spike-qvac/`. Equipo de prueba: MacBook con Apple M5 y 16 GB de RAM, usando GPU. Audios: dos **personas ficticias** generadas con voz sintética (voz "Paulina", es-MX), sin ruido.

La calidad de la voz a texto se mide con la **tasa de error por palabra (WER)**: palabras sustituidas, omitidas o agregadas, divididas entre las palabras del guion (D-018). La medida original de `voz.mjs` ("% de palabras del guion") solo contaba cuántas palabras del guion aparecían, sin importar el orden ni las palabras de más, así que no medía precisión [C-26].

### 12.1 Resultados

| Etapa | Resultado | Detalle |
|---|---|---|
| Voz a texto: Parakeet TDT 0.6B v3 | ✅ Error por palabra (WER) de **5,1 %** (Jhon) y **4,3 %** (Rosa) [C-26]; 0,2–0,3 s por audio de ~40 s | `resultados/voz.json` |
| Voz a texto: Whisper small | ⚠️ WER de **22,0 %** (Jhon) y **5,3 %** (Rosa) [C-26]; 2,0–2,7 s; **omitió una frase completa** en el audio de Jhon | `resultados/voz.json` |
| Separar el relato en actividades (Qwen3 4B) | ✅ Actividades correctas con su cita; 10–25 s | Una cita mal asignada en el caso de Jhon |
| Relación automática con estándares, v1 (juzga 25 candidatos a la vez) | ❌ Acierta lo central en Rosa (costura, corte), pero inventa competencias y citas; en otra corrida repitió y mezcló estándares sin relación; 77–82 s. La lista que el código llama `confirmadas` son salidas de la IA, no confirmaciones de la persona | `competencias.mjs` |
| Relación automática con estándares, v2 (sí/no por par) | ❌ El modelo dice "sí" a pares absurdos ("enseño a mi sobrino" → niñera; "explico qué tiene el equipo" → operador de excavadora); 21 s. Aquí también decide la IA, no la persona | `competencias_v2.mjs` |
| Relación automática con estándares, v2 con Qwen3 8B | ⚠️ **No aprobó pares absurdos** en los 2 casos. Rosa: 3 competencias del oficio correcto (costura de prendas, corte de piezas y tendido de tela; la última es discutible). Jhon: 0, coherente con que su oficio no aparece en el catálogo. Sin un set con respuestas correctas no se puede saber si son menos errores o más omisiones (D-010). ~50–56 s por relato | `resultados/v2-*-QWEN3_8B_INST_Q4_K_M.json` |
| Recall de la búsqueda | ⚠️ Solo propone lo que la búsqueda trae. "Saco los moldes" no recuperó el estándar de Trazador/Tizador, que sí existe | Mismo archivo |
| "Ocupación puente" por similitud | ❌ Para Jhon sugiere extintores o luminotecnia en lugar de "Soporte técnico de computadoras y redes" | Mismo archivo |
| Cobertura del catálogo | Indicio: ninguno de los 449 estándares menciona celulares o electrónica [C-24] | Lo más cercano para Jhon: "Soporte técnico de computadoras y redes" |

### 12.2 Conclusiones

1. La **voz en español funciona** y es rápida: Parakeet tuvo 4,3 % y 5,1 % de error por palabra [C-26]. Pero son audios sintéticos y limpios: falta probar con voces reales, ruido y acento peruano. Con esta medida, que "treinta y cuatro" salga como "34" también cuenta como error.
2. La IA local **sí sirve para entender el relato** (separar actividades).
3. **El tamaño del modelo parece importar.** Con 4B, la IA aprueba relaciones absurdas. Con 8B no aprobó ninguna absurda en 2 casos, pero es una hipótesis hasta medirlo con un set de respuestas correctas (D-010).
4. **La confirmación de la persona (D-004, D-012) todavía no está implementada.** En la prueba, la lista `confirmadas` la decide la IA. En el producto, la IA propone y la persona decide.
5. La búsqueda por significado **encuentra los estándares correctos cuando existen**, pero mezclados con ruido y **a veces se le escapan** (Trazador/Tizador). Los puntajes de similitud (0,28–0,54) no permiten fijar un umbral confiable.
6. La "ocupación puente" **no se puede sacar de la similitud por actividad**: hay que buscarla por perfil, usando el relato completo. Y aun así solo se muestra como exploración (D-011).
7. **Siguientes experimentos:**
   - Buscar a nivel de perfil (185 con estándares vigentes) con el relato completo, para mejorar el recall y encontrar la ocupación puente.
   - Armar un set de relatos ficticios con la respuesta esperada para medir precisión, recall y omisiones: 10 como mínimo; la auditoría sugiere 30 [C-29].
   - En la próxima iteración de la prueba, medir la voz con WER (D-018) y renombrar `confirmadas` como `propuestas`.
   - Probar con audio real: al menos 1 persona grabada con consentimiento. El audio va en `spike-qvac/audio/reales/` y sus resultados en `spike-qvac/audio/reales/resultados/`, ambas excluidas de git (D-017).
   - Probar si el LLM de QVAC que acepta imágenes lee bien el nombre, el número y la fecha de emisión de un DNI, y medir cómo afecta la antigüedad de la foto a la comparación de rostros, con fotos del equipo y su consentimiento (D-034, R23).
   - Probar si la IA relaciona las competencias del MTPE con las de los avisos de la bolsa de trabajo (sección 10.1), para mostrar vacantes que calzan con el pasaporte.

---

## 13. Plan de trabajo

### Fase 0: Preparación (20–22 oct)
- [x] Investigar el concurso y la inscripción (20-10)
- [x] Inscripción de Santiago (20-10)
- [x] Investigación del problema con fuentes oficiales (20-10)
- [x] Base de datos de estándares MTPE (20-10)
- [x] Prueba técnica de QVAC: voz y relación con competencias (20-10)
- [x] Repositorio y Plan de Proyecto (20-10)
- [x] Auditoría integral documental del repositorio, IA, seguridad, UX y concurso; entregables en `docs/auditoria/` (20-10). Sin implementación de producto; recomendaciones pendientes de decisión del equipo.
- [x] Resultado de Qwen3 8B y conclusión de la prueba (20-10)
- [x] Revisión de la auditoría de Codex: mejoras a la idea y correcciones de rigor pasadas al plan v0.4 (21-10)
- [x] Resultados de pruebas con audio real fuera de git (21-10)
- [x] Concepto de dos partes: Mi pasaporte y Red de oportunidades (22-10)
- [x] Reorganización del plan en cuatro partes, v0.5 (22-10)
- [ ] Prueba con audio real: Santiago graba dos audios (el guion de Jhon y un personaje de cocina) y luego una persona conocida
- [ ] Búsqueda a nivel de perfil para el recall y la ocupación puente (sección 12.2)
- [ ] Confirmar la admisión entre los 60 inscritos. El registro sí llegó: al enviar el formulario, Zoho mostró "Tu registro llegó correctamente" (20-10). No se encontró el anuncio de confirmados del 21-10; se consulta a innovaulima@ulima.edu.pe
- [ ] Bocetos de las pantallas de la Parte 1 (5.1), incluidas la corrección, el caso "no encajas" y el pasaporte con niveles de respaldo
- [ ] Bocetos de las pantallas de la Parte 2 (6.2): publicar, aviso, postular, elegir y calificar
- [ ] Casos de personas ficticias con datos reales (Rosa, Jhon y al menos uno rural/agrícola)
- [ ] Demanda ocupacional del territorio de la demo (informe EDO 2026 regional)
- [ ] Procesar los datos abiertos de vacantes y competencias de la bolsa de trabajo (sección 11)
- [ ] Curar de 3 a 5 primeros pasos verificables (cursos CAPACITA-T y centros autorizados) para los oficios de Rosa y Jhon
- [x] Pitch de 1 minuto para presentar la idea al equipo en el Open Day (22-10): [guion](docs/pitch/pitch_open_day.md) y hoja de una página para el celular (página privada en claude.ai; el enlace está en el guion)
- [ ] Confirmar las decisiones marcadas "por confirmar" (sección 17)
- [x] Auditoría del plan vigente v0.7, incluida la Red de oportunidades y la formalización (22-10). [Informe y acciones propuestas](docs/auditoria/12_AUDITORIA_PLAN_PROYECTO.md); registro en sección 19.4. No implica implementación ni adopción automática de recomendaciones.

### Fase 1: Open Day (vie 23-10)
- [x] Escuchar los insights del MTPE y anotarlos en este plan (sección 16) (23-10)
- [ ] Hacer las preguntas abiertas (sección 16)
- [x] Presentar la idea al equipo y decidir juntos (23-10): el equipo aceptó la idea (D-036)
- [ ] Presentar al equipo las dos partes de la app y las decisiones por confirmar (sección 17)
- [ ] Revisar con el equipo las recomendaciones pendientes de la auditoría (sección 19.2) y los hallazgos AP-02 a AP-12 de la auditoría del plan (sección 19.4), y registrar cuáles se adoptan
- [ ] Repartir roles (sección 14) e invitar al equipo al repositorio

### Fase 2: Workshops (sáb 24-10)
- [ ] Decidir con el equipo el reenfoque en las transiciones entre ocupaciones (D-037)
- [ ] Pedir al MTPE o a Innova Ulima la presentación del Open Day en PDF (fuente de C-49 y C-50)
- [ ] Revisar cómo conectar con Computrabajo y LinkedIn: si ofrecen alguna vía oficial o solo enlaces a sus búsquedas, respetando sus términos de uso
- [ ] Validar el flujo con facilitadores de Innova Ulima y Tether
- [ ] Resolver dudas técnicas de QVAC con Tether
- [ ] Decidir con el equipo qué parte de la Red se construye y qué se simula
- [ ] Cerrar el alcance del prototipo (qué pantallas y qué parte funciona de verdad), considerando la propuesta de alcance acotado de la auditoría (sección 19.2)

### Fase 3: Desarrollo (lun 26 – jue 29-10)
*Propuesta; el reparto final se decide con el equipo (D-019).*
- [ ] 26-10: estructura del prototipo con la guía de estilos de gob.pe (sección 10.1) + backend QVAC mínimo (⚠️ Santiago tiene el comité de Pampa Verde ese día)
- [ ] 27-10: Parte 1 completa (voz o texto → revisión y corrección → competencias → opciones cercanas → primer paso → pasaporte)
- [ ] 28-10: Parte 2 con datos simulados (publicar → avisar → postular → elegir → confirmar → calificar → referencia en el pasaporte) e identidad por niveles (D-034) + pruebas con usuarios reales (al menos 3 personas)
- [ ] 29-10: pitch, ensayo con cronómetro (3 min) y respuestas a preguntas probables

### Fase 4: Demo Day (vie 30-10)
- [ ] Pitch y demo
- [ ] Registrar resultado y aprendizajes en este plan

---

## 14. Equipo y roles

Equipo de 5, asignado en el Open Day. Roles propuestos (se ajustan con el equipo):

| Rol | Qué hace | Qué entrega y cuándo | Persona |
|---|---|---|---|
| **Producto y datos** | Cuida que todo responda al reto, decide con el equipo y registra las decisiones en este plan. Se ocupa de los datos oficiales y las cifras con fuente, y coordina el desarrollo con Claude y Codex desde su Mac, donde corre QVAC | Alcance cerrado el sáb 24; plan al día; cifras del pitch verificadas | Santiago Calderón |
| **Desarrollo** | Arma las pantallas web pensadas para el celular y las conecta con el servidor de QVAC; deja un enlace para probar la app | Estructura el lun 26, Parte 1 el mar 27, Parte 2 e identidad el mié 28 | por definir (con Santiago y apoyo de IA: Claude, Codex) |
| **Diseño de la experiencia** | Dibuja las pantallas de las dos partes y de la identidad antes de programarlas, cuida que las entienda alguien que no escribe mucho y escribe los textos de la interfaz | Bocetos el dom 25; revisión de las pantallas cada día | por definir |
| **Investigación y demanda** | Entrevista a trabajadores reales y a quienes publicarían pedidos (vecinos, talleres, empresas). Valida las hipótesis abiertas, como el arranque de la Red (R12), el temor al RUC (R16) y si aceptarían registrar su DNI y tomarse una selfie (D-034), y consigue frases reales para el pitch | 3 a 5 entrevistas hasta el mar 27; pruebas del prototipo con al menos 3 personas el mié 28 | por definir |
| **Pitch y demo** | Escribe el guion de 3 minutos, arma las diapositivas y el recorrido de la demo, ensaya con cronómetro y prepara respuestas a las preguntas probables del jurado | Borrador del guion el mar 27; ensayo final el jue 29 | por definir |

Si nadie del equipo programa, el código lo hacen Santiago, Claude y Codex, y Desarrollo prepara los datos simulados de la demo (sección 11) y prueba cada pantalla. *v0.18: se pasa de seis a cinco roles, uno por persona; Alianzas y demanda se une a Investigación.*

---

## 15. Riesgos y mitigaciones

| # | Riesgo | Probabilidad / impacto | Mitigación |
|---|---|---|---|
| R1 | El equipo prefiere otra idea | **Resuelto el 23-10** / alto | El equipo aceptó la idea (D-036). Antes: llevarla con datos y co-crear |
| R2 | Los insights del MTPE cambian el foco | **Ocurrió el 23-10** / alto | El MTPE centró el reto en las transiciones entre ocupaciones (sección 16). Se propone reenfocar el prototipo (D-037). Como no se construyó el producto antes (D-002), no hay código que rehacer |
| R3 | La IA local se equivoca al relacionar competencias | Alta con 4B (comprobado); con 8B, sin medir (solo 2 casos) / alto | La persona revisa y corrige (D-004, D-012); 8B como candidato (D-010); búsqueda por perfil; set de pruebas con respuestas correctas |
| R4 | Oficios sin estándar oficial | Alta (indicio: C-24) / medio | Derecho a no encajar (D-011); ocupación puente solo como exploración; a futuro, datos agregados para el MTPE |
| R5 | Audio real con ruido, acento o lenguas originarias | Media / alto | Probar con voces reales; alternativa por texto; preguntar por quechua en el Open Day |
| R6 | Poco tiempo de Santiago (clases, comité del 26-10) | Alta / medio | Adelantar la Fase 0 y repartir roles |
| R7 | Que el jurado perciba una ventaja injusta por el trabajo previo | Baja / alto | Ser transparentes: se investigó y se probó la tecnología antes; el producto se construye en el concurso |
| R8 | Que la maqueta de gob.pe se confunda con un sitio oficial | Media / alto (sube en v0.19, porque seguirá la guía de estilos de gob.pe) | Rotular siempre como "prototipo de concurso", también en la cabecera (D-035); no publicarla como sitio real ni dejarla abierta en internet después del concurso |
| R9 | Usar datos personales reales | Baja / alto | Personas ficticias en las pruebas. Audios reales solo con consentimiento, sin apellido, DNI ni dirección; el audio y sus resultados quedan en `spike-qvac/audio/reales/` (excluida de git, D-017) y se borran al terminar. Al revisar resultados con un asistente de IA (Claude o Codex), el texto pasa por ese servicio: se revisan métricas y códigos, no el relato completo |
| R10 | Prometer más de lo que la solución hace: certificación, integración oficial, vacantes o porcentajes | Media / alto | Niveles de respaldo (D-014), sin porcentajes (D-015), primer paso solo verificable (D-016) y rótulo de prototipo (R8) |
| R11 | Intentar cumplir en 4 días exigencias de un producto real (seguridad, accesibilidad, pruebas automáticas) y no llegar al Demo Day | Media / alto | Las recomendaciones de construcción se revisan después del Open Day (D-019). En el concurso se muestran como ruta a producción, sin construirlas |
| R12 | La Red arranca vacía: sin pedidos no llegan trabajadores, y sin trabajadores no llegan pedidos | Alta / alto | Empezar con demanda institucional (D-024), un oficio y una región; entrada sin exigir referencias ni certificación, para que haya trabajadores desde el inicio (D-029) |
| R13 | Inseguridad en servicios a domicilio | Media / alto | Identidad por niveles y revisión del DNI al llegar (D-033, D-034), calificaciones y botón de reporte (sección 6.4) |
| R14 | Sesgos o discriminación al elegir o al calificar | Media / alto | La IA no elige ni ordena (D-025); se califica el trabajo, no a la persona; criterios visibles; reportes |
| R15 | Que la Red se vea como una app de cachuelos que mantiene la informalidad | Media / alto | Formalidad por dos lados (D-022) y empleos en planilla (D-023) |
| R16 | Temor al RUC y a los impuestos (hipótesis) | Media / medio | Explicación simple y paso a paso; obligatorio solo para servicios a empresas e instituciones, nunca para empleos (D-032); validarlo con trabajadores |
| R17 | La Red duplica el alcance del prototipo para 4 días | Alta / alto | Parte 2 con datos simulados y rotulados; lo que se construye se decide con el equipo (D-019, R11) |
| R18 | Responsabilidad legal de la plataforma si un servicio sale mal | Media / alto | La app conecta y no emplea; términos claros; consultarlo con mentores (sección 16, pregunta 13) |
| R19 | La auditoría del 20-10 no evaluó la Red de oportunidades | Revisión realizada el 22-10 / medio | Auditoría del plan v0.7 completada (sección 19.4). AP-01 ya se atendió (D-032); los demás hallazgos de reglas, reputación y operación siguen pendientes de decisión y resolución; la revisión no acredita un piloto seguro |
| R20 | Los nuevos no consiguen su primer trabajo porque quien publica elige siempre a los de más estrellas | Alta / alto | Postulantes por orden de llegada, etiqueta "Nuevo en la Red" y referencias externas visibles (D-030) |
| R21 | Reseñas falsas, calificaciones infladas o comentarios injustos | Media / medio | Solo califica quien contrató por la Red, el trabajador puede responder y hay revisión humana antes de cualquier sanción (D-030) |
| R22 | Que Santiago no esté entre los 60 admitidos (se inscribió el último día) | Media / alto | Consultar a Innova Ulima, preguntar por lista de espera y asistir al Open Day; plan B: Ideathon RAEE-CICLA (cierra el 29-10) o la siguiente Innovathon, reutilizando este plan |
| R23 | Fotos antiguas del DNI: la comparación de rostros puede fallar, y desde los 60 años el DNI no caduca [C-42] | Alta, sin medir / medio | Identidad por niveles: si no coincide, no bloquea; queda como "DNI registrado" y suma confirmaciones de clientes (D-034). Medir el efecto con fotos del equipo (sección 12.2) |
| R24 | Que alguien publique pedidos falsos para juntar nombres, fotos y DNI de trabajadores | Media / alto | El DNI se muestra solo cuando los dos aceptaron, con aviso previo al trabajador, a un cliente con DNI registrado y hasta que termina el trabajo (D-033); botón de reporte |
| R25 | Tratar datos biométricos, que la ley considera sensibles [C-41] | Media / alto | Consentimiento por escrito antes de la selfie; comparación en nuestro backend, sin nube de terceros; fotos borradas después de verificar; en las pruebas, solo fotos del equipo con su consentimiento (R9) |

---

## 16. Preguntas abiertas e insights del Open Day

**Preguntas para el MTPE y Tether:**
1. ¿Existe una versión digital de los perfiles ocupacionales con unidades de competencia y criterios de desempeño, más detallada que la matriz?
2. ¿Hay acceso a datos de vacantes de Empleos Perú por región?
3. ¿QVAC soporta quechua o aymara? ¿Qué hardware tendría el backend del MTPE?
4. ¿Se espera un módulo web, una app móvil o ambos? ¿Debe conectarse con el Certificado Único Laboral?
5. ¿Qué formato tiene el entregable del prototipo? ¿Se puede usar código o datos preparados antes del concurso?
6. ¿Cómo imaginan que un empleador verifique las competencias?
7. Proponemos integrarnos en tres niveles (sección 10.1): seguir la guía de estilos de gob.pe, usar los datos abiertos de vacantes y simular ID gob.pe y el módulo de notificaciones. ¿Eso cuenta como "integración demostrable" en un prototipo de concurso, o esperan algo más?
8. ¿El MTPE puede compartir, en formato de datos, el catálogo de cursos y de centros de certificación por región?
9. ¿Cuánto tarda y cuánto cuesta certificarse en un centro autorizado?
10. ¿Al MTPE le interesaría una red de servicios con trabajadores verificados, o prefiere enfocarse en vacantes formales de Empleos Perú?
11. ¿El MTPE ya usa ID gob.pe [C-45] o el servicio de verificación facial de RENIEC [C-40], o podría usarlos en un piloto?
12. ¿Se podría enlazar con SUNAT para guiar la obtención del RUC y la emisión del recibo por honorarios?
13. Para los mentores: ¿qué responsabilidad tendría la plataforma si un servicio sale mal?
14. ¿Un centro de certificación aceptaría como prueba de experiencia las constancias o calificaciones de trabajos hechos en la Red? Hoy la experiencia se acredita con contratos, constancias o declaración jurada [C-38].
15. Para Tether: ¿QVAC tiene, o tendrá, un modelo para comparar rostros o leer documentos? Hoy no trae reconocimiento facial [C-43].
16. ¿Hay un entorno de pruebas de ID gob.pe o de Empleos Perú que podamos usar en el concurso?

**Insights del Open Day (23-10-2026).** Lo que presentaron el MTPE e Innova Ulima [C-49] [C-50], resumido, y lo que anotó Santiago:

- **El centro del reto son las transiciones entre ocupaciones.** El MTPE pide una solución que identifique y visualice posibles transiciones entre ocupaciones, a partir de las competencias que la persona ya tiene y de las que tendría que fortalecer o desarrollar. Lo plantea como hacer visibles las conexiones entre ocupaciones: "no es solo recomendar otro trabajo".
- **Lo que no se ve:** mucha gente no sabe en qué otras ocupaciones podría trabajar con lo que ya sabe, y la experiencia informal es difícil de demostrar.
- **Una transición no depende solo de las competencias.** También cuentan la demanda laboral en su territorio, la capacitación accesible y el perfil vocacional y los intereses de la persona.
- **Lo que esperan, en cinco pasos:** identificar las competencias de la persona; descubrir conexiones con otras ocupaciones; ver qué competencias se aprovechan y cuáles hay que fortalecer; visualizar las transiciones posibles; y sumar de a pocos la demanda territorial y la capacitación.
- **Mínimo esperado, un prototipo funcional:** elegir una ocupación, identificar ocupaciones relacionadas y entender qué competencias sustentan esa conexión. No se espera cubrir todas las ocupaciones del Perú; basta un grupo acotado de perfiles.
- **Ocupaciones para empezar:** personal de limpieza, auxiliares administrativos (con un mapa funcional), operador de almacén, cajeros y vendedores de tiendas. Cuatro tienen perfiles o estándares vigentes en la matriz que ya procesamos; para auxiliares administrativos solo aparece un perfil cercano, Compras-Adquisiciones [C-51].
- **Respuestas del MTPE a preguntas frecuentes:** no existe una base de transiciones, y encontrarlas es parte de la innovación; dos ocupaciones se relacionan por las competencias que comparten y las que no, y hay que mostrar sustento técnico y mecanismos de validación; se puede armar una base de conocimiento propia estructurando la información oficial; la demanda y la capacitación son deseables, pero la prioridad es la conexión entre ocupaciones; y la IA puede identificar competencias de forma preliminar, pero eso no es una evaluación ni una certificación.
- **Lo que podrían desarrollar los equipos, según el MTPE:** procesar los perfiles ocupacionales para compararlos, usar IA para encontrar conexiones según las competencias, una herramienta interactiva que muestre qué competencias se comparten, cuáles faltan y las rutas de transición, y vincular de a pocos la demanda y la capacitación.
- **Innova Ulima:** los entregables son un mockup, el PPT del pitch y un MVP navegable. La rúbrica es la misma de las bases (sección 2) [C-50].
- **Notas de Santiago en la charla:** se espera algo declarativo, y la solución no tiene que validar necesariamente lo que dice el usuario. Está dirigida a la ciudadanía, no al personal del Ministerio. También anotó "Computrabajo, LinkedIn, redes de trabajo sirven": lo dijo el personal del MTPE, y Santiago entiende que podría servir conectar esas plataformas con la solución (es su interpretación, no una cita).

**Qué cambia para nuestra propuesta** (análisis de Claude; la decisión es D-037, por confirmar):
- **Lo que ya encaja:** identificar las competencias con las palabras de la persona (Parte 1), que la IA no certifique (D-014), el derecho a no encajar (D-011) y los datos de demanda y capacitación que ya tenemos (secciones 10.1 y 11).
- **Lo que cambia de peso:** las opciones cercanas (Parte 1, paso 5), que hoy son un paso secundario y "solo exploración", pasarían a ser el centro del prototipo, con sustento técnico y un mecanismo de validación. La Red de oportunidades no es lo que pide el MTPE: pasaría a visión a futuro, o a una versión liviana que, en lugar de una bolsa propia, conecte cada transición con vacantes reales de plataformas que ya funcionan: Empleos Perú y los datos abiertos del MTPE (sección 10.1), y quizá Computrabajo o LinkedIn.
- **Lo que quedaría fuera del prototipo** si se aprueba D-037: las reglas de identidad, reputación y RUC de la Red (D-022, D-029, D-030 y D-032 a D-034). Quedan registradas para una versión posterior.
- **Ejemplos:** la demo usaría las cinco ocupaciones del MTPE en lugar de costura, carpintería y celulares (D-031).

---

# Parte IV. Control y auditoría

## 17. Registro de decisiones

| ID | Fecha | Decisión | Motivo | Alternativas descartadas | Quién y estado |
|---|---|---|---|---|---|
| D-001 | 20-10-2026 | Repositorio privado en la cuenta `ssntiagocalderon-creator`; el equipo entra como colaborador | Compartir con el equipo y con Codex sin hacerlo público | Repo público | Claude, a pedido de Santiago · vigente |
| D-002 | 20-10-2026 | Antes del Open Day solo se adelanta preparación (investigación, datos, prueba técnica), no el producto | Los insights del MTPE pueden cambiar el foco; el equipo debe co-crear; las bases piden seguir los procedimientos definidos durante el concurso | Llegar con la app terminada | Santiago, sobre propuesta de Claude · vigente |
| D-003 | 20-10-2026 | Voz a texto con Parakeet TDT 0.6B v3 | Mejor calidad y unas 10 veces más rápido que Whisper small (sección 12). *Motivo corregido en v0.4:* la cifra original "97 % frente a 88–96 %" medía cobertura de palabras, no precisión; con WER, Parakeet tuvo 5,1 % y 4,3 % de error frente a 22,0 % y 5,3 % de Whisper [C-26] | Whisper small | Claude (prueba técnica) · vigente |
| D-004 | 20-10-2026 | La IA **propone** competencias, la **persona confirma** y el **MTPE certifica**. *Detallada por D-012 (v0.4).* | El modelo local de 4B inventa relaciones absurdas al decidir solo (sección 12) | Asignación automática de competencias | Claude (prueba técnica) · vigente, detallada por D-012 |
| D-005 | 20-10-2026 | Dos capas: estándar oficial cuando existe; "ocupación puente" cuando el oficio no tiene estándar. *Ajustada por D-011 (v0.4): el puente solo se muestra como exploración.* | El catálogo no cubre oficios como la reparación de celulares [C-24] (*v0.4: es un indicio, no una prueba exhaustiva*) | Mostrar solo estándares oficiales | Claude (prueba técnica) · vigente, ajustada por D-011 |
| D-006 | 20-10-2026 | QVAC en un backend Node.js, no en el navegador | QVAC no corre en el navegador; el reto pide un backend con QVAC | IA en el navegador | Claude (prueba técnica) · vigente |
| D-007 | 20-10-2026 | No usar las descripciones del cuerpo del CNO 2015 extraídas del PDF | El PDF mezcla columnas y atribuiría tareas a la ocupación equivocada | Extraer igual y corregir a mano | Claude (datos) · vigente |
| D-008 | 20-10-2026 | *Reformulada como hipótesis por D-010 (v0.4).* Para verificar la relación actividad-estándar en el backend se usa Qwen3 8B (o mayor), un par a la vez | Con 4B aprobó pares absurdos; con 8B, 0 falsos positivos en los 2 casos de prueba (sección 12). Medir con más casos antes de darlo por cerrado | Qwen3 4B; juzgar todos los candidatos en una sola consulta (v1) | Claude (prueba técnica) · reformulada como hipótesis por D-010 |
| D-009 | 20-10-2026 | Registrar la auditoría solicitada como trabajo documental, sin modificar código fuente ni adoptar sus propuestas como implementación aprobada | El encargo autoriza inspección, pruebas no destructivas y documentos; separar evidencia, hipótesis y recomendaciones. Las decisiones D-001 a D-008 se preservan; las conclusiones de calidad de 8B siguen requiriendo evaluación controlada | Implementar automáticamente las recomendaciones o interpretar dos ejemplos como validación suficiente | Codex · vigente |
| D-010 | 21-10-2026 | D-008 pasa a ser hipótesis: Qwen3 8B es el **candidato** para verificar la relación actividad-estándar, no una decisión. Se decide con un set de relatos con respuestas correctas definidas de antemano | Dos casos ficticios no permiten saber si 8B comete menos errores o solo omite más (auditoría 03; C-30) | Dar por cerrado el uso de 8B | Santiago, sobre propuesta de Claude (21-10) · vigente |
| D-011 | 21-10-2026 | Derecho a no encajar: si una actividad no calza con ningún estándar, se dice "no encontramos un estándar en este catálogo" y la actividad se conserva como declarada. Las ocupaciones parecidas solo se muestran como exploración, explicando qué comparten y qué no | La "ocupación puente" por similitud propuso oficios ajenos (sección 12) y el catálogo tiene vacíos [C-24]. Auditoría: I12, UX-08, IA-06 | Asignar siempre el estándar más parecido | Santiago, sobre propuesta de Claude (21-10) · vigente |
| D-012 | 21-10-2026 | Trazabilidad y corrección en cascada: cada propuesta muestra la frase de la que salió; la persona responde *Sí, lo hago*, *A veces o con ayuda*, *No* o *No estoy seguro*, sin nada marcado de antemano; corregir o borrar una frase retira lo que dependía de ella | Evita que la persona acepte por autoridad y que la IA decida sola; en la prueba, la "confirmación" la hacía la IA (sección 12). Auditoría: I11, UX-02, IA-02 | Confirmar con sí/no sin mostrar el origen | Santiago, sobre propuesta de Claude (21-10) · vigente |
| D-013 | 21-10-2026 | Voz y texto con las mismas funciones; la persona revisa y corrige la transcripción antes de seguir | Incluye a quien no puede o no quiere hablar, tiene el micrófono bloqueado o está en un lugar ruidoso o sin privacidad. Auditoría: UX-04 | Solo voz | Santiago, sobre propuesta de Claude (21-10) · vigente |
| D-014 | 21-10-2026 | Pasaporte con niveles de respaldo por afirmación (declarado, con material aportado, con referencia, certificado oficialmente), privado por defecto. Antes de compartir se muestra exactamente lo que verá el empleador. Nunca "certificado por IA" | Credibilidad ante el empleador sin prometer más de lo que se prueba: una foto, una referencia o un QR no certifican una competencia. Auditoría: I05, I10, I15, SEG-04 | Pasaporte único con un QR "verificable" y sin niveles | Santiago, sobre propuesta de Claude (21-10) · vigente |
| D-015 | 21-10-2026 | Opciones cercanas sin porcentajes ni "perfil completo": se muestran por separado lo que ya hace, lo que falta o no se ha evaluado y la demanda en su región con fuente, año y territorio | Contar estándares no mide aptitud ni probabilidad de contratación, y una proyección de demanda no es una vacante. Auditoría: IA-05, UX-03, INT-02 | "Estás a X pasos" o un porcentaje de compatibilidad | Santiago, sobre propuesta de Claude (21-10) · vigente |
| D-016 | 21-10-2026 | Primer paso solo con ofertas verificables (CAPACITA-T, centros autorizados u otra fuente oficial), filtradas por el horario, el presupuesto y el desplazamiento que declare la persona. Si no hay opción compatible, se dice | No inventar cursos ni condiciones; el reto pide un primer paso "realista". Auditoría: I04, INT-03 | Recomendar cursos genéricos redactados por la IA | Santiago, sobre propuesta de Claude (21-10) · vigente |
| D-017 | 21-10-2026 | Los resultados de pruebas con audio real se guardan en `spike-qvac/audio/reales/resultados/`, excluida de git | Los scripts guardaban el relato completo en `resultados/`, que sí se sube a GitHub. Auditoría: SEG-01 | Confiar en no hacer commit de esos archivos | Santiago, sobre propuesta de Claude (21-10) · vigente |
| D-018 | 21-10-2026 | La calidad de la voz a texto se mide con la tasa de error por palabra (WER) | La medida original ("% de palabras del guion") no penaliza las palabras de más ni el orden, y exageraba la calidad [C-26]. Auditoría: IA-01 | Seguir usando "% de palabras del guion" | Santiago, sobre propuesta de Claude (21-10) · vigente |
| D-019 | 21-10-2026 | Las recomendaciones de construcción de la auditoría (arquitectura, backlog B01–B34, seguridad, pruebas, estimaciones) y su propuesta de demo y pitch se revisan con el equipo después del Open Day; no se adoptan ahora | Todavía no hay equipo ni alcance acordado, y antes del Open Day solo se prepara (D-002) | Adoptarlas ahora | Santiago, sobre propuesta de Claude (21-10) · vigente |
| D-020 | 22-10-2026 | La app tiene dos partes conectadas: **Mi pasaporte** (inscripción, perfil, respaldos, certificación y formalización) y **Red de oportunidades** (quien necesita un servicio o personal publica un pedido, la app avisa a quienes califican, ellos postulan y quien publica elige a una o varias personas) | El pasaporte solo no genera ingresos y nadie lo usa "del otro lado". La Red le da uso inmediato y responde a las bases: avanzar "sin dejar de generar ingresos mientras lo logra" | Solo el pasaporte (v0.4) | Santiago (idea suya, 22-10) · vigente |
| D-021 | 22-10-2026 | Acceso a la Red por niveles: **declarado** (todavía no aparece), **verificado** con identidad y al menos una referencia (servicios puntuales, "en camino a certificarse") y **certificado** (destacado y también empleos). Quien publica puede filtrar "solo certificados" | Mantiene la certificación como gran premio sin dejar fuera a quien aún no se certifica ni a oficios sin estándar (D-011). Con solo certificados, la Red arrancaría casi vacía [C-31] | Solo personas certificadas (planteamiento inicial de Santiago); acceso libre | Claude (propuesta) · **reemplazada por D-029** (22-10) |
| D-022 | 22-10-2026 | Formalización en el camino: la app guía para sacar RUC y emitir el recibo por honorarios electrónico. Es obligatorio para postular a pedidos de empresas e instituciones y recomendado para pedidos de personas | Según el INEI, un independiente sin registro en SUNAT es informal aunque esté certificado [C-34] [C-35]. Las empresas e instituciones suelen pedir comprobante | No tocar la formalización tributaria; exigir RUC a todos | Santiago aprobó la idea de un trabajo independiente formal (22-10) · vigente. La regla de obligatoriedad fue **reemplazada por D-032** (22-10) |
| D-023 | 22-10-2026 | Dos tipos de oportunidades: **servicios puntuales** (tipo freelance, con recibo por honorarios) y **empleos** (en planilla, conectados con Empleos Perú) | Los servicios dan ingresos mientras se avanza; los empleos son el destino formal que busca el MTPE | Solo servicios puntuales; solo empleos | Claude (propuesta), confirmada por Santiago con sus ejemplos (22-10) · vigente. La conexión con Empleos Perú, que seguía como propuesta, la confirmó Santiago al aprobar D-035 (23-10) |
| D-024 | 22-10-2026 | Publican personas y, sobre todo, empresas e instituciones (talleres, colegios, municipalidades). Para arrancar se prioriza la demanda institucional | Publica pedidos más grandes y recurrentes, está más cerca del empleo formal y ayuda a que la Red no arranque vacía (R12) | Solo hogares; solo empresas | Claude (propuesta) · **por confirmar** |
| D-025 | 22-10-2026 | Elige quien publica. La IA no elige ni ordena candidatos: la app avisa según reglas visibles (competencias confirmadas, nivel de acceso, zona y RUC cuando corresponde). *v0.13: los niveles de acceso de D-021 ya no existen; en su lugar cuentan la entrada a la Red de D-030 y el nivel de identidad que pida el pedido (D-034, v0.15).* | Aplica el principio de D-004 (la IA propone, las personas deciden) y evita sesgos y decisiones automáticas sobre quién consigue trabajo, terreno que la auditoría señala como delicado | Ordenar candidatos con IA | Santiago (quien publica elige) y Claude (reglas sin IA) · vigente |
| D-026 | 22-10-2026 | Al terminar un trabajo, quien publicó lo califica y esa calificación entra al pasaporte como referencia de un trabajo real. Se califica el trabajo, no a la persona. Además, el trabajador califica a quien lo contrató | Construye el historial laboral que hoy no tienen los informales (círculo virtuoso) y protege también al trabajador | Calificaciones sin vínculo con el pasaporte; calificar solo al trabajador | Santiago (calificaciones y opiniones) y Claude (vínculo con el pasaporte) · vigente. La calificación de ida y vuelta es propuesta de Claude · **por confirmar** |
| D-027 | 22-10-2026 | Sin pagos dentro de la app en la primera versión, tampoco con USDT | Los pagos suman complejidad, riesgos y regulación, y no son lo que evalúa el reto | Pagos protegidos en la app; pagos en USDT | Claude (propuesta) · **por confirmar** |
| D-028 | 22-10-2026 | Publicar un pedido usa el mismo "traductor" de la Parte 1: quien publica lo describe con sus palabras, la IA propone las competencias oficiales requeridas y quien publica las confirma | Permite avisar por competencias oficiales sin que nadie tenga que conocer el catálogo, y reutiliza la misma tecnología | Formulario con una lista de oficios | Claude (propuesta) · **por confirmar** |
| D-029 | 22-10-2026 | La reputación en la Red se construye trabajando: cantidad de trabajos completados, calificaciones y comentarios de los clientes, como los repartidores en las apps. Las referencias previas son opcionales: si el trabajador las tiene, suman desde el primer día. Reemplaza los niveles de acceso de D-021 | Exigir referencias o certificación para entrar dejaba fuera justamente a quien más necesita empezar. La reputación ganada en trabajos reales es el historial que hoy no tienen los informales | Niveles de acceso con referencias obligatorias (D-021); solo personas certificadas | Santiago (22-10) · vigente |
| D-030 | 22-10-2026 | Reglas de entrada y reputación: para entrar bastan identidad verificada y al menos una competencia confirmada; solo califica quien contrató por la Red; se califica el trabajo, no a la persona; el trabajador puede responder; nadie es expulsado automáticamente por una calificación baja; los postulantes se muestran por orden de llegada, con la etiqueta "Nuevo en la Red"; la certificación suma una insignia y los empleos quedan abiertos a todos, con filtro "solo certificados" | A diferencia de las apps de reparto, aquí elige quien publica: sin estas reglas, los nuevos no conseguirían su primer trabajo y la reputación podría ser injusta o falsa (R20, R21) | Ordenar por estrellas; permitir calificar sin un trabajo hecho en la Red; expulsión automática | Claude (propuesta), confirmada por Santiago (22-10) · vigente. La exigencia de identidad verificada para entrar fue **reemplazada por D-034** (22-10) |
| D-031 | 22-10-2026 | Los ejemplos de oportunidades son empresas que buscan personal (por ejemplo, una empresa de confecciones que necesita costureras) y vecinos que necesitan un servicio en su casa (albañilería, carpintería, reparar un celular). Se retira el ejemplo del colegio que encarga uniformes | Reflejan mejor los dos tipos de oportunidad (empleo y servicio) y evitan un caso de producción y venta de bienes que la auditoría de Codex (AP-02) señaló como ambiguo en lo tributario | Colegio que encarga uniformes como ejemplo central | Santiago (22-10) · vigente |
| D-032 | 22-10-2026 | Regla del RUC: obligatorio para prestar servicios a empresas e instituciones; recomendado para servicios a personas; no se pide para postular a un empleo en planilla | Quien solo trabaja como dependiente no debe inscribirse en el RUC, salvo excepciones puntuales [C-37]. Exigirlo según quién publica habría excluido a quienes postulan a un empleo (hallazgo AP-01 de la auditoría de Codex) | RUC obligatorio para todo pedido de empresas e instituciones (regla anterior de D-022) | Santiago, sobre propuesta de Claude (22-10) · vigente |
| D-033 | 22-10-2026 | Qué ve quien publica, según el momento: al postular, foto, nombre completo, zonas donde el trabajador busca trabajo, nivel de identidad, competencias y reputación, sin DNI; cuando lo contrata y el trabajador confirma que va, además sus datos de contacto y su número de DNI, solo hasta que termina el trabajo; al llegar, quien contrata revisa el DNI físico y confirma en la app que es la persona del perfil; si es un empleo, la empresa pide el DNI directamente. Nunca se muestran la dirección ni la fecha de nacimiento | Quien contrata necesita saber a quién recibe, pero el DNI a la vista de todos los que reciben una postulación facilitaría la suplantación y la recolección de datos (R24). La ley pide que los datos sean adecuados, relevantes y no excesivos para su finalidad [C-41]. Como contratar en la app es solo un clic (D-027), el DNI aparece cuando los dos aceptaron, con aviso previo al trabajador y solo para un cliente que también registró su DNI | DNI visible en el perfil; mostrar solo los últimos 3 dígitos del DNI; mostrar dónde vive el trabajador | Santiago (nombre completo, zonas donde busca trabajo, DNI solo al contratar y revisión al llegar) y Claude (sin DNI antes de contratar y las salvaguardas), 22-10 · vigente |
| D-034 | 22-10-2026 | Identidad por niveles de respaldo, sin bloquear la entrada: **DNI registrado** (foto del DNI; la IA lee el nombre y el número, y el nombre del perfil sale del DNI), **rostro verificado** (una IA compara una selfie con la foto del DNI; si no coincide, la persona se queda en el nivel anterior) y **confirmado en persona** (al calificar, cada cliente confirma que quien llegó era la persona del perfil; si dice que no, se reporta y lo revisa una persona). Para entrar a la Red basta el primer nivel; quien publica ve el nivel y puede pedir uno mínimo. Consentimiento por escrito antes de la selfie y fotos borradas después de verificar. En la versión real, el rostro se compara con RENIEC. *v0.19: también puede usarse ID gob.pe [C-45] (D-035).* | Muchas fotos del DNI tienen años, y desde los 60 el DNI no caduca [C-42]: exigir que el rostro coincida habría dejado fuera a muchas personas. Los datos biométricos son sensibles y su consentimiento debe darse por escrito [C-41]. El servicio de RENIEC requiere convenio y se paga por consulta [C-40], así que no se puede usar en el concurso. La exigencia de identidad verificada de D-030 se reemplaza por el primer nivel | Selfie contra la foto del DNI como filtro obligatorio; videollamada con una persona cuando el rostro no coincide (Santiago la descartó: "una traba gigante"); solo RENIEC; verificación simulada | Claude (niveles) y Santiago (revisión del DNI al llegar), confirmada por Santiago (22-10) · vigente. Que el trabajador también confirme a quien lo recibió: propuesta de Claude, confirmada por Santiago (22-10) · vigente |
| D-035 | 23-10-2026 | Integración con gob.pe en tres niveles: el prototipo sigue la guía de estilos de gob.pe, rotulado como prototipo; usa piezas del Estado, como ID gob.pe y el módulo de notificaciones, simuladas en el concurso y conectadas por el MTPE en la versión real; y usa datos del Ministerio: los avisos y competencias de su bolsa de trabajo, y los empleos se conectan con Empleos Perú | Las bases piden una integración al portal de empleo de gob.pe. El Estado publica guías y componentes reutilizables para eso [C-44] [C-45], y el MTPE publica datos abiertos de vacantes con sus competencias [C-47]. ID gob.pe usa tres niveles de confianza, la misma idea que D-034 | Una maqueta libre que no siga la guía; solo un enlace a Empleos Perú | Claude (propuesta), aprobada por Santiago (23-10) · vigente. Se valida con el MTPE (pregunta 7) |
| D-036 | 23-10-2026 | El equipo adopta Pasaporte de Oficio como su idea para el concurso y acuerda desarrollarla | Al equipo le gustó la idea cuando Santiago la presentó en el Open Day | Otra idea del equipo | Equipo de Santiago (23-10) · vigente |
| D-037 | 24-10-2026 | Reenfocar el prototipo en las transiciones entre ocupaciones: la persona cuenta su trabajo o elige su ocupación, la IA identifica sus competencias y la app muestra ocupaciones relacionadas, qué competencias comparte, cuáles le faltan y la ruta para llegar, con sustento técnico y un mecanismo de validación. Se empieza con las cinco ocupaciones que propuso el MTPE. La demanda territorial y la capacitación se suman de a pocos. La Red de oportunidades pasa a visión a futuro o a una versión liviana que conecte con vacantes reales de Empleos Perú y de plataformas como Computrabajo o LinkedIn | Es el mínimo que fijó el MTPE y la prioridad que marcó en sus respuestas [C-49]. La comprensión del reto pesa 25 % en la rúbrica | Mantener la Red de oportunidades como centro del prototipo | Claude (propuesta) · **por confirmar** con Santiago y el equipo |

---

## 18. Tabla de control de cifras

Fecha de consulta: **20-10-2026**, salvo C-31 a C-33 (**21-10-2026**) y C-34 a C-43 (**22-10-2026**) y C-44 a C-51 (**23-10-2026**). Fuentes:
- **INEI-EPEN:** INEI, *Comportamiento de los indicadores del mercado laboral a nivel nacional y en 27 ciudades, enero-diciembre 2025* (informe técnico, febrero 2026). <https://m.inei.gob.pe/media/MenuRecursivo/boletines/01-informe-tecnico-empleo-nacional.pdf>
- **MTPE-EDO:** MTPE-DISEL, *Demanda ocupacional en Perú* (EDO al 2026, 26-01-2026). <https://cdn.www.gob.pe/uploads/document/file/9787299/7490464-peru_informe-edo-al-2026-26-01-2026.pdf>
- **MTPE-CERT:** MTPE, nota de prensa del 02-04-2023. <https://www.gob.pe/institucion/mtpe/noticias/737109-mtpe-cerca-de-60-mil-personas-certificaron-formalmente-sus-competencias-laborales-en-el-pais>
- **MTPE-CERT26:** MTPE, nota de prensa del 21-05-2026. <https://www.gob.pe/institucion/mtpe/noticias/1395698-mtpe-mas-de-4500-trabajadores-certificaron-sus-competencias-laborales>
- **EP-2026:** El Peruano, 10-04-2026. <https://elperuano.pe/noticia/293214-mtpe-otorgara-certificados-de-competencia-laboral-a-costureras-panaderos-entre-otros-oficios>
- **MTPE-MATRIZ:** MTPE, Matriz de Estándares de Competencia Laboral, 04-09-2026. <https://www.gob.pe/institucion/mtpe/informes-publicaciones/2992036-matriz-de-estandares-de-competencia-laboral>
- **INEI-TIC:** INEI, nota de prensa del 26-06-2026 (ENAHO, I trimestre 2026). <https://www.gob.pe/institucion/inei/noticias/1412359-el-62-7-de-los-hogares-del-pais-tuvo-conexion-a-internet-entre-los-meses-de-enero-y-marzo-de-2026>
- **BASES:** Bases Innovathon Ulima x Tether (enlace en la sección 2).
- **INEI-CSEI:** INEI, Cuenta Satélite de la Economía Informal (serie 2007-2019), capítulo II "La informalidad en la economía nacional". <https://www.inei.gob.pe/media/MenuRecursivo/publicaciones_digitales/Est/Lib1764/cap02.pdf>
- **SUNAT-RHE:** SUNAT, folleto "Pasos para emitir recibo por honorarios electrónico". <https://personas.sunat.gob.pe/sites/default/files/inline-files/Recibo_honorarios.pdf>
- **SUNAT-RUC:** SUNAT, Reglamento de la Ley del RUC (Resolución de Superintendencia N.° 210-2004/SUNAT), texto consolidado con modificaciones hasta 2024. <https://www.sunat.gob.pe/legislacion/superin/2004/210-2004.pdf>
- **MTPE-CCL:** MTPE, portal "Certificación de Competencias Laborales", página "¿Qué es?" (sin fecha visible). <https://mtpe.trabajo.gob.pe/certificatuscompetencias/que-es/>
- **IMPULSA-CCL:** gob.pe, servicio "Solicitar la certificación de competencias laborales" del programa Impulsa Perú (último cambio: 16-01-2022). <https://www.gob.pe/10203-solicitar-la-certificacion-de-competencias-laborales>
- **RENIEC-FACIAL:** gob.pe, servicio "Solicitar acceso al servicio de verificación de identidad de personas en Reniec", opción "Utilizar web service biométrico facial" (último cambio: 24-09-2021). <https://www.gob.pe/13551-solicitar-acceso-al-servicio-de-verificacion-de-identidad-de-personas-en-reniec-utilizar-web-service-biometrico-facial>
- **LEY-29733:** Ley N.° 29733, Ley de Protección de Datos Personales, texto con concordancias publicado por el MINSA. <https://www.minsa.gob.pe/Recursos/OGTI/SINADEF/Ley-29733.pdf>
- **RENIEC-60:** RENIEC, nota del 26-08-2026 sobre los DNI que no caducan. <https://identidad.reniec.gob.pe/b/mas-de-5-3-millones-de-ciudadanos-de-60-anos-a-mas-cuentan-con-dni-que-no-caduca>
- **QVAC-DOCS:** Tether, documentación de QVAC (SDK v0.22), índice para agentes. <https://docs.qvac.tether.io/llms.txt>
- **GUIAS-GOBPE:** Plataforma de guías de gob.pe, "Estándares y guías para la digitalización": [guía de estilos](https://guias.servicios.gob.pe/creacion-servicios-digitales/estilos/index), [cabecera](https://guias.servicios.gob.pe/creacion-servicios-digitales/estilos/cabecera), [componentes reutilizables](https://guias.servicios.gob.pe/creacion-servicios-digitales/reutilizables/index) e [ID gob.pe](https://guias.servicios.gob.pe/creacion-servicios-digitales/reutilizables/idgobpe).
- **EMPLEOS-PERU:** gob.pe, servicio "Buscar trabajo en el portal Empleos Perú" del MTPE (último cambio: 07-05-2025). <https://www.gob.pe/23475-buscar-trabajo-en-el-portal-empleos-peru>
- **DATOS-MTPE:** Plataforma Nacional de Datos Abiertos, conjuntos del MTPE "[Vacantes de la Bolsa de Trabajo](https://www.datosabiertos.gob.pe/dataset/vacantes-de-la-bolsa-de-trabajo-ministerio-de-trabajo-y-promoci%C3%B3n-del-empleo-mtpe)" (archivo Dataset_Vacantes_07.08.2025.csv y su diccionario de datos) y "[Competencias de las vacantes de la Bolsa de Trabajo](https://www.datosabiertos.gob.pe/dataset/competencias-de-las-vacantes-de-la-bolsa-de-trabajo-ministerio-de-trabajo-y-promoci%C3%B3n-del)" (archivo DataSet_Datos_Competencia_29.04.2025.csv).
- **OPEN-DAY:** presentación del MTPE y de Innova Ulima en el Open Day del 23-10-2026. Fuente: 13 fotos de las diapositivas tomadas por Santiago (WhatsApp, de 5:04 a 5:11 p. m.). Falta pedir la presentación en PDF.

| ID | Cifra | Valor | Fuente | Ubicación en la fuente |
|---|---|---|---|---|
| C-01 | Tasa de empleo informal, Perú 2025 | 70,2 % (2024: 70,9 %) | INEI-EPEN | Cuadro N° 1.20 |
| C-02 | Empleo informal rural / urbano 2025 | 94,8 % / 64,5 % | INEI-EPEN | Gráfico N° 1.15 y texto adjunto |
| C-03 | Empleo informal mujeres / hombres 2025 | 72,7 % / 68,2 % | INEI-EPEN | Cuadro N° 1.21; Cuadro N° 09 (anexo) |
| C-04 | Empleo informal por edad 2025: 14–24 / 25–44 / 45+ | 84,9 % / 65,3 % / 70,8 % | INEI-EPEN | Cuadro N° 1.21 |
| C-05 | Empleo informal en empresas de 1 a 10 / 11 a 50 / 51+ trabajadores | 88,6 % / 44,0 % / 15,6 % | INEI-EPEN | Texto de la sección 1.7 |
| C-06 | Empleo informal por nivel educativo: hasta primaria / secundaria / sup. no universitaria / sup. universitaria | 94,6 % / 81,2 % / 55,4 % / 37,9 % | INEI-EPEN | Gráfico N° 1.16 (cada par informal + formal suma 100) |
| C-07 | Empleo informal por rama 2025: agricultura, pesca y minería / manufactura / construcción / comercio / servicios | 91,1 / 64,1 / 76,2 / 71,8 / 57,6 % | INEI-EPEN | Cuadro N° 1.22 |
| C-08 | Población ocupada 2025 | 17 575 200 | INEI-EPEN | Texto de la sección 1.8 (niveles de empleo) |
| C-09 | Empleo informal por ciudad 2025: Juliaca / Lima Metrop. y Callao | 82,3 % / 54,8 % | INEI-EPEN | Texto de la sección de ciudades y Gráfico N° 2.3 |
| C-10 | Trabajadores con empleo informal 2025 (**cálculo propio**) | ≈ 12 337 790 | C-08 × C-01 | 17 575 200 × 0,702 |
| C-11 | Personas certificadas en competencias laborales, 2010 a abril de 2023 | 59 415 | MTPE-CERT | Párrafo 2 |
| C-11b | La evaluación de certificación se hace **principalmente** en el propio puesto de trabajo | (cualitativo) | EP-2026 | Sección "Estos son los pasos para obtenerlo": "principalmente en su propio puesto de trabajo". *Corregido en v0.4: antes decía "se hace en el propio puesto".* |
| C-12 | Estándares en la matriz: total / vigentes al 20-10-2026 / perfiles (todos) / perfiles con al menos un estándar vigente / filas con código CNO. Sectores con más estándares (de los 449): manufactura / construcción | 449 / 434 / 192 / 185 / 89. Manufactura 160 / construcción 68 | MTPE-MATRIZ (**cálculo propio**) | `datos/scripts/matriz_a_json.py`: vigente si la fecha de vencimiento o de prórroga es ≥ 20-10-2026. *v0.4: se agregan los 185 perfiles vigentes y los conteos por sector; la v0.1 decía por error "434 estándares en 192 perfiles". Verificado el 21-10-2026.* |
| C-13 | Certificados frente a informales (**cálculo propio**, años distintos) | 0,48 % (≈ 1 de cada 208) | C-11 ÷ C-10 | 59 415 ÷ 12 337 790 |
| C-14 | Nuevos puestos demandados 2026: total / temporales / continuos | 425 625 / 79,0 % / 89 325 | MTPE-EDO | Resumen ejecutivo |
| C-15 | Ocupación más demandada 2026: peones agrícolas y ganaderos | 165 656 (38,9 %) | MTPE-EDO | Sección 1.1.4 |
| C-16 | Puestos 2026 que solo exigen educación básica hasta secundaria | 77,9 % | MTPE-EDO | Resumen ejecutivo |
| C-17 | Competencias más requeridas: responsabilidad / disposición para el aprendizaje | 85,5 % / 82,3 % | MTPE-EDO | Sección 1.1.7 |
| C-18 | Puestos que exigen competencias digitales / puestos con navegación digital básica | 52,6 % / 165 879 | MTPE-EDO | Resumen ejecutivo |
| C-19 | Puestos que exigen experiencia previa | 5 de cada 10 | MTPE-EDO | Resumen ejecutivo |
| C-20 | Cobertura de la EDO: empresas privadas formales de 20 o más trabajadores | (metodológico) | MTPE-EDO | Metodología, punto 2 |
| C-21 | Hogares con internet I-2026: nacional / rural | 62,7 % / 25,0 % | INEI-TIC | Párrafos 1–2 |
| C-22 | Hogares con telefonía móvil I-2026 | 96,0 % | INEI-TIC | Sección "El 96,0 % de los hogares…" |
| C-23 | Usuarios de internet (6+ años) que acceden por celular I-2026 | 90,7 % | INEI-TIC | Sección "El 90,7 % de la población usuaria…" |
| C-24 | Estándares de la matriz (los 449, vigentes o no) que mencionan celulares o electrónica | 0 | MTPE-MATRIZ (**cálculo propio**) | Búsqueda de `celular` y `electr[oó]nic` en todos los campos de la matriz procesada. Es un indicio, no una prueba de que no exista un estándar equivalente con otro nombre. *v0.4: antes decía "vigentes", pero se buscó en los 449. Verificado de nuevo el 21-10-2026.* |
| C-25 | "7 de cada 10 trabajadores" sin certificados (afirmación del reto) | 7 de 10 | BASES | Sección "Reto"; coherente con C-01 |
| C-26 | WER recalculado sobre transcripciones históricas, no nueva inferencia | Whisper Jhon 26/118 = 22,034 %; Rosa 5/94 = 5,319 %; Parakeet Jhon 6/118 = 5,085 %; Rosa 4/94 = 4,255 % | Cálculo auditor con guiones y JSON guardados | [03_AUDITORIA_IA_QVAC.md](docs/auditoria/03_AUDITORIA_IA_QVAC.md), sección Voz: distancia de edición/N; minúsculas, sin diacríticos/puntuación, sin normalizar números. Consulta 20-10-2026. *Verificado por Claude el 21-10-2026 con el mismo método: resultado idéntico.* |
| C-27 | Recuentos y comprobaciones de preparación de la auditoría | 185 perfiles entre filas vigentes; 89 de 449 filas con CNO; 4 scripts JS y 2 Python pasan sintaxis; npm audit 0 avisos conocidos, 236 dependencias | Cálculos/ejecuciones de auditoría, fuente local y registro npm | [02_AUDITORIA_TECNICA.md](docs/auditoria/02_AUDITORIA_TECNICA.md), comprobaciones y metodología. No son pruebas de producto. Consulta 20-10-2026 |
| C-28 | Calificaciones y estimaciones propuestas por la auditoría | Notas 0–10 por categoría; demo 10–16 jornadas-persona; MVP 4–6 semanas adicionales; producción 8–12 semanas técnicas adicionales | Juicio y estimación propios, no estadística ni plazo prometido | [01_DIAGNOSTICO_GENERAL.md](docs/auditoria/01_DIAGNOSTICO_GENERAL.md), escala; [08_ROADMAP_DESARROLLO.md](docs/auditoria/08_ROADMAP_DESARROLLO.md), desglose/supuestos. No incluye esperas institucionales. Fecha 20-10-2026 |
| C-29 | Tamaños y umbrales iniciales del plan de pruebas, pendientes de adopción y ejecución | Corpus inicial 30 relatos; al menos 30 mediciones por configuración; piloto al menos 5 participantes; objetivos de calidad/latencia descritos en el plan | Metas propias de diseño, no resultados observados ni requisitos oficiales | [09_PLAN_PRUEBAS.md](docs/auditoria/09_PLAN_PRUEBAS.md), metodología, denominadores, limitaciones y objetivos provisionales. Fecha 20-10-2026 |
| C-30 | Bandas incrementales de innovación y evidencia histórica adicional | Bandas S/M/L/XL y métricas/duplicados/tiempos del spike detallados por caso | Estimación propia / cálculo de artefactos conservados, respectivamente | [06_PROPUESTAS_INNOVACION.md](docs/auditoria/06_PROPUESTAS_INNOVACION.md), IN-E1; [03_AUDITORIA_IA_QVAC.md](docs/auditoria/03_AUDITORIA_IA_QVAC.md), casos y complemento 8B con hashes. No extrapolar a población. Fecha 20-10-2026 |
| C-31 | Personas que certificaron sus competencias laborales en los seis meses previos a la nota | más de 4500 | MTPE-CERT26 | Párrafo que empieza "Más de 4500 trabajadores validaron…" |
| C-32 | Personas certificadas que se insertaron en el sector formal el mismo mes de su acreditación (**dato declarado por el MTPE; la nota no publica la metodología**) | 63 % | MTPE-CERT26 | Párrafo que empieza "Como resultado de esta iniciativa…". El subtítulo dice "durante el primer mes" y el cuerpo, "durante el mismo mes" |
| C-33 | Entidades autorizadas como Centros de Certificación de Competencias Laborales | más de 400 | MTPE-CERT26 | Párrafo que empieza "El servicio se brinda…" |
| C-34 | Definición de empleo informal (INEI): independientes cuya unidad productiva pertenece al sector informal; asalariados sin seguridad social financiada por su empleador; trabajadores familiares no remunerados | (cualitativo) | INEI-EPEN | Sección 1.7, "Tasa de empleo informal y formal", primer párrafo |
| C-35 | Definición de sector informal (INEI): unidades productivas no constituidas en sociedad del sector hogares que no están registradas en la administración tributaria (SUNAT) | (cualitativo) | INEI-CSEI | Capítulo II, sección 2.1 "El sector informal" |
| C-36 | El recibo por honorarios electrónico se emite en el portal de SUNAT con Clave SOL; los pagos recibidos se registran en el portal o en la APP Personas | (cualitativo) | SUNAT-RHE | Pasos para emitir el recibo y nota final del folleto |
| C-37 | Las personas naturales que perciben exclusivamente rentas de quinta categoría (trabajo dependiente) no deben inscribirse en el RUC, salvo excepciones puntuales | (cualitativo) | SUNAT-RUC | Artículo 3, encabezado (modificado en 2024) e inciso a) (vigente desde el 1.6.2017). Excepciones: tener otro motivo de inscripción del artículo 2, o ser extranjero domiciliado en los casos que el inciso señala |
| C-38 | Requisitos para certificarse: ser mayor de edad (18 años a más) y tener más de 6 meses de experiencia laboral en un estándar aprobado por el MTPE, acreditada con contratos, constancias y/o declaración jurada. Luego, la persona pasa por un proceso de evaluación | (cualitativo) | MTPE-CCL | Párrafo que empieza "Quienes accedan a este proceso deben cumplir los siguientes requisitos" y párrafo "Este procedimiento consiste en…". La página no indica costo, duración ni vigencia del certificado |
| C-39 | El servicio gratuito de certificación del programa Impulsa Perú figura como "inhabilitado desde el 1 de enero de 2021" | (cualitativo) | IMPULSA-CCL | Aviso bajo el título. La página, con último cambio del 16-01-2022, pedía DNI, 18 años a más, estar desempleado, subempleado o en riesgo de perder el empleo, estudios hasta superior incompleta y experiencia en el perfil |
| C-40 | Servicio de RENIEC para instituciones o empresas que necesitan saber si la imagen de un rostro corresponde al titular de un DNI: requiere un convenio de suministro de información; el programa pide el DNI, captura el rostro y responde si corresponde o no | S/ 0,70 por consulta | RENIEC-FACIAL | Secciones "Utilizar web service biométrico facial", "Requisitos" y "Antes de iniciar, debes saber". La página tiene como último cambio el 24-09-2021 |
| C-41 | Ley 29733: los datos biométricos que por sí mismos identifican al titular son datos sensibles; el consentimiento para tratar datos sensibles debe darse por escrito; todo tratamiento debe ser adecuado, relevante y no excesivo a su finalidad | (cualitativo) | LEY-29733 | Artículo 2, numeral 5; artículo 13, numeral 13.6; artículo 7 |
| C-42 | Quienes tienen 60 años o más cuentan con un DNI sin fecha de caducidad y no necesitan renovarlo solo por su antigüedad | (cualitativo) | RENIEC-60 | Párrafo que empieza "De acuerdo con la Ley N.° 30490" |
| C-43 | Componentes de IA de QVAC: LLM con soporte de imágenes, embeddings, voz a texto (Parakeet y Whisper), traducción, texto a voz y generación de imágenes y de música. No incluye reconocimiento facial ni un componente específico para leer documentos | (cualitativo) | QVAC-DOCS | Sección "Ecosystem / Addons" del índice |
| C-44 | La guía de estilos de gob.pe define los elementos de Gob.pe y de los servicios digitales trabajados con la misma metodología: colores, tipografía, cabecera, botones, tarjetas y otros componentes. "Si el servicio digital fue desarrollado según los lineamientos y las guías, debe utilizar la cabecera de Gob.pe" | (cualitativo) | GUIAS-GOBPE | Páginas "Guía de estilos" y "Cabecera", sección "¿Cuándo usar este componente?" |
| C-45 | Componentes reutilizables para entidades públicas, entre ellos ID gob.pe, la Plataforma de Interoperabilidad del Estado, el módulo de notificaciones, los formularios web y los pagos digitales. ID gob.pe verifica en línea la identidad de las personas, autentica a los peruanos a través de RENIEC y prevé tres niveles de confianza que la entidad elige según el riesgo | (cualitativo) | GUIAS-GOBPE | Páginas "Componentes reutilizables" e "ID gob.pe", primeros párrafos |
| C-46 | Empleos Perú es el portal del MTPE para buscar trabajo: pide DNI y correo, se crea una cuenta, se completa el perfil, se busca por tipo de empleo y lugar, y se postula | (cualitativo) | EMPLEOS-PERU | Secciones "Requisitos" y "Hazlo de forma digital" |
| C-47 | Datos abiertos del MTPE: cada fila del conjunto de vacantes es un aviso publicado en la bolsa de trabajo, con lugar, sector, experiencia pedida y ocupación (campo ESCO, "clasificador ocupacional de la vacante"); el conjunto de competencias trae las competencias que pide cada aviso (0 o más). Licencia Open Data Commons Attribution | (cualitativo) | DATOS-MTPE | Fichas de los dos conjuntos y diccionario de datos de vacantes (campo ESCO) |
| C-48 | Avisos del archivo de vacantes / creados entre 2022 y octubre de 2024 / avisos con costura, confección o textil en el nombre / de ellos, en Lima / en Puno / avisos del archivo de competencias que no están en el de vacantes (**cálculo propio**) | 53 233 / todos menos 7 de 2021 (último: 17-10-2024) / 280 / 245 / 0 / 14 926 | DATOS-MTPE (**cálculo propio**) | Archivos descargados el 23-10-2026 (SHA-256 que empieza por 327c8d0817af601b y 969b414093f72fea). Búsqueda de "costur", "confecci", "textil", "remallad" y "recubrid" en NOMBREAVISO: es un indicio, porque un aviso puede describir la costura con otras palabras |
| C-49 | Lo que presentó el MTPE: el reto como transiciones entre ocupaciones a partir de competencias; los cinco pasos que espera; el prototipo funcional mínimo; las cinco ocupaciones para empezar; sus respuestas a preguntas frecuentes; y lo que podrían desarrollar los equipos | (cualitativo) | OPEN-DAY | Diapositivas 3, 5, 6, 12 y 13, y las tituladas "No es solo recomendar otro trabajo", "¿Qué podrías desarrollar?", "Prototipo funcional" y "Ocupaciones para empezar" |
| C-50 | Innova Ulima: entregables (mockup, PPT del pitch y MVP navegable), puntos a tener en cuenta (trabajo en equipo, entendimiento del desafío, solución basada en datos y MVP navegable) y la misma rúbrica de las bases, con 3 minutos de pitch y preguntas del jurado | (cualitativo) | OPEN-DAY | Diapositivas "Entregables", "¡A tener en cuenta!" y "¿Cómo se evalúa?" |
| C-51 | Ocupaciones para empezar que tienen perfiles o estándares vigentes en la matriz del MTPE (**cálculo propio**): limpieza (Servicios de Limpieza, M2981001), operador de almacén (Operaciones de Almacén, H2452001), cajeros (Caja en Establecimientos Comerciales, G2347002) y vendedores (estándares Ventas, G2347007, y Post Ventas, G2347008). Para auxiliares administrativos solo aparece un perfil cercano (Compras-Adquisiciones, H2452004) | 4 de 5 | MTPE-MATRIZ (**cálculo propio**) | Búsqueda en perfil, nombre y descripción de `datos/procesados/mtpe_estandares_competencia.json`. Todos los citados están vigentes al 20-10-2026 |

---

## 19. Auditorías

### 19.1 Auditoría integral de Codex (20-10-2026)

Punto de entrada: [Resumen ejecutivo](docs/auditoria/RESUMEN_EJECUTIVO.md). Corte principal auditado: `c24523f1bee8a64a21a8a1d2a9bdeee128415c69` (Plan 0.1). Durante la revisión, otro proceso creó `1248b91cb4d417c6c8402b19e37f632eccdd766b`, incorporando esta versión 0.2 previa, artefactos 8B y documentos de auditoría todavía en redacción; se preservaron. El complemento 8B fue leído, no ejecutado por la auditoría, y se distingue del corte principal.

El dictamen recomienda mantener el problema y el concepto, modificar significativamente validación/compatibilidad/credibilidad y acotar el primer producto. El repositorio sigue siendo preparación con un spike, sin aplicación navegable. QVAC experimental existe; confirmación humana, persistencia de trabajador, evidencia privada, recomendaciones territoriales y pasaporte siguen requiriendo implementación.

Advertencia metodológica del auditor sobre las cifras existentes: el 97 % es cobertura léxica, no precisión ASR; C-26 documenta WER bajo normalización explícita. La búsqueda de palabras sin coincidencia no acredita ausencia exhaustiva de estándares para un oficio. Dos artefactos 8B sin conjunto etiquetado no establecen una tasa de falsos positivos ni validación general. Estas observaciones no reescriben la historia experimental de 0.2 ni adoptan un cambio de modelo.

Las propuestas de arquitectura, plazos, prioridades y umbrales de los documentos son recomendaciones para revisión del equipo. No se ha autorizado ni ejecutado implementación de producto. Los principios que deben decidirse primero son trazabilidad y corrección, semántica de niveles de evidencia, fuentes territoriales/formativas y límites de tratamiento de datos reales.

### 19.2 Revisión de la auditoría (v0.4, 21-10-2026)

Santiago revisó la auditoría con Claude y decidió pasar al plan **las mejoras a la idea y las correcciones de rigor**. Las recomendaciones de construcción y de estrategia del concurso se revisan con el equipo después del Open Day (D-019).

| Recomendación de la auditoría | Documento | Estado en el plan |
|---|---|---|
| Medir la voz con WER, no con "% de palabras del guion" | 03 (IA-01) | ✅ Adoptada: D-018, sección 12 |
| Tratar el resultado de 8B como hipótesis | 03, resumen | ✅ Adoptada: D-010 |
| Una búsqueda sin coincidencias no prueba que no exista un estándar | 01, 03 (IA-06) | ✅ Adoptada: C-24, sección 3.2 |
| La evaluación es "principalmente" en el propio puesto; no generalizar | 04 (INT-03), 10 | ✅ Adoptada: C-11b, paso 6 de la Parte 1 |
| Separar la propuesta de la IA de la confirmación de la persona | 03 (IA-02), 05 (UX-02) | ✅ Adoptada en el diseño: D-012. Pendiente en el código (sección 12.2) |
| Derecho a no encajar; no forzar una ocupación puente | 03 (IA-06), 05 (UX-08), 06 (I12) | ✅ Adoptada: D-011 |
| Trazabilidad y corrección en cascada | 06 (I11) | ✅ Adoptada: D-012 |
| Voz y texto con las mismas funciones | 05 (UX-04) | ✅ Adoptada: D-013 |
| Niveles de respaldo y "recibo de lo compartido" en el pasaporte | 06 (I05, I10, I15) | ✅ Adoptada: D-014, sección 5.2 |
| Compatibilidad sin porcentajes ni "perfil completo" | 03 (IA-05), 05 (UX-03) | ✅ Adoptada: D-015 |
| Primer paso según las condiciones de la persona y solo con oferta verificable | 04 (INT-03), 06 (I04) | ✅ Adoptada: D-016 |
| Resultados con datos reales fuera de git | 04 (SEG-01) | ✅ Adoptada: D-017 |
| Modo acompañante, pausa segura, costo de oportunidad, microevaluaciones | 06 (I13, I16, I14, I02) | 🔍 En evaluación: sección 9 |
| Alcance acotado de la demo, guion de 180 s y tres momentos demostrativos | 10 | ⏳ Pendiente: revisar con el equipo (D-019) |
| Arquitectura, backlog B01–B34, seguridad, pruebas y estimaciones | 04, 07, 08, 09, 11 | ⏳ Pendiente: después del Open Day (D-019) |
| Posponer los datos agregados para el MTPE | 08 | ↔️ Matizada: no se construyen, pero se mencionan en el pitch como potencial futuro (sección 8.1) |
| Exigencias de producto real (accesibilidad WCAG, Ley 29733, integración continua, SBOM, mediciones repetidas) | 04, 05, 09 | ↔️ Matizada: son correctas para un producto; en el concurso se muestran como ruta a producción, sin construirlas (R11) |

### 19.3 Alcance adicional identificado para auditar

- La **Red de oportunidades** (Parte 2), sus reglas (D-020 a D-030) y la formalización no existían cuando se hizo la auditoría del 20-10. Se solicitó revisar la versión vigente antes del desarrollo (R19); esa revisión del plan se completó el 22-10 (sección 19.4).
- El alcance adicional incluye el arranque en frío de la Red, el sistema de reputación (D-029, D-030), la seguridad en servicios a domicilio, los sesgos al elegir o calificar, la responsabilidad de la plataforma, la privacidad de quienes publican y postulan, y el encaje con el reto. La implementación futura seguirá necesitando sus propias pruebas.

### 19.4 Auditoría del plan v0.7 (22-10-2026)

Informe: [Auditoría del Plan de Proyecto](docs/auditoria/12_AUDITORIA_PLAN_PROYECTO.md). Corte auditado: `3375c46825a77a4bbd4ee04dcd12b19892c3a61b`. La revisión comenzó con v0.5 e incorporó los cambios concurrentes de v0.6/v0.7: no se reportan como vigentes las restricciones de referencias/certificación que D-029/D-030 ya reemplazaron.

El dictamen recomienda mantener las dos partes aprobadas y precisar reglas de formalización, elegibilidad, reputación e historial, junto con una entrega y comprobaciones mínimas para el concurso. Los hallazgos AP-01 a AP-12 separan hechos, riesgos y recomendaciones con acciones y criterios de aceptación. Distinguen un prototipo simulado de un piloto con contratación o datos reales.

Este registro únicamente documenta la revisión solicitada. No modifica las decisiones de producto D-020/D-029/D-030, no confirma las propuestas pendientes ni autoriza implementación. No hubo cambios de código fuente, inferencia nueva, contratación real o contacto con terceros. Las recomendaciones deben revisarse con Santiago o el equipo según D-019 y las reglas del documento.

**Seguimiento de los hallazgos** (v0.13, 22-10-2026): AP-01 se atendió con D-032 (v0.12). AP-02 se atendió en parte: D-031 retiró el ejemplo del colegio que encarga uniformes, pero falta orientar según el tipo de actividad (empleo dependiente, servicio personal o actividad empresarial). AP-03 a AP-12 siguen pendientes de revisión con Santiago o el equipo (sección 13, Fase 1).

---

## 20. Bitácora de cambios

| Versión | Fecha | Cambio | Autor |
|---|---|---|---|
| 0.1 | 20-10-2026 | Creación del plan: concurso, problema, solución propuesta, arquitectura, datos, resultados de la prueba técnica, plan de trabajo, riesgos, decisiones D-001 a D-007 y tabla de control C-01 a C-25 | Santiago Calderón (con Claude) |
| 0.2 | 20-10-2026 | Resultado de la prueba con Qwen3 8B: 0 falsos positivos en 2 casos. Nueva decisión D-008. Hallazgos de recall y de la ocupación puente. Nuevas tareas (audio real, búsqueda por perfil). Carpeta de audios reales excluida de git (R9) | Santiago Calderón (con Claude) |
| 0.3 | 20-10-2026 | Registro documental de auditoría integral: diagnóstico, técnica, IA/QVAC, seguridad/integraciones, UX, innovación, arquitectura propuesta, roadmap, pruebas, concurso, backlog y resumen. Nueva D-009 y control C-26 a C-30; se preserva la actualización 0.2 concurrente. Sin modificar código fuente ni ejecutar inferencia nueva | Codex, por encargo de Santiago Calderón |
| 0.4 | 21-10-2026 | Revisión de la auditoría de Codex. **Mejoras a la idea adoptadas:** flujo rehecho (voz o texto, corrección en cascada, derecho a no encajar, opciones cercanas sin porcentajes, primer paso verificable, pasaporte con niveles de respaldo), ideas complementarias (4.7) y sección 15.1 con lo que se adoptó y lo que no. **Correcciones de rigor:** WER en lugar de "97 %", C-24 como indicio, "principalmente" en C-11b, 185 perfiles vigentes, 8B como hipótesis y `confirmadas` = salidas de la IA. Nuevas cifras C-31 a C-33 (MTPE, mayo de 2026) y fuentes para el primer paso. Decisiones D-010 a D-019. Resultados de audios reales fuera de git (D-017) | Santiago Calderón (con Claude) |
| 0.5 | 22-10-2026 | **Nuevo concepto y reestructuración.** La app pasa a tener dos partes, Mi pasaporte y Red de oportunidades (D-020), con acceso por niveles, formalización por dos lados, dos tipos de oportunidades, quién publica, elección sin IA, calificaciones que vuelven al pasaporte, sin pagos en la app y el mismo traductor para los pedidos (D-021 a D-028; varias por confirmar). El documento se reorganiza en cuatro partes con índice: las secciones se renumeran, las referencias internas se actualizan y los IDs no cambian. El registro de decisiones suma la columna "Quién y estado". Nuevas fuentes C-34 a C-36 (INEI y SUNAT), riesgos R12 a R19 y preguntas 9 a 13 | Santiago Calderón (con Claude) |
| 0.6 | 22-10-2026 | Modelo de reputación de la Red: idea de Santiago de acumular trabajos, calificaciones y comentarios, como en las apps de reparto, con referencias opcionales (D-029, que reemplaza D-021). Reglas de entrada y reputación propuestas por Claude, por confirmar (D-030). Se actualizan las secciones 1, 5.1, 6.2, 6.3, 7.1, 7.3, 8.1 y 19.3; nuevos riesgos R20 y R21 | Santiago Calderón (con Claude) |
| 0.7 | 22-10-2026 | Santiago confirma las reglas de entrada y reputación: D-030 pasa a vigente. Se actualizan las secciones 1, 5.1 y 7.1 | Santiago Calderón (con Claude) |
| 0.8 | 22-10-2026 | Registro documental de la auditoría del plan v0.7 y la Red de oportunidades: informe `12_AUDITORIA_PLAN_PROYECTO.md`, sección 19.4, tarea de auditoría cerrada y R19 actualizado. Se preservan las decisiones aprobadas; hallazgos y recomendaciones pendientes de revisión, sin cambios de código ni adopción automática | Codex, por encargo de Santiago Calderón |
| 0.9 | 22-10-2026 | Estado de la inscripción: el registro llegó (confirmación de Zoho del 20-10), pero no se encontró el anuncio de confirmados del 21-10. Se corrige el cronograma: las bases no indican por qué medio se anuncia (antes decía "Correo", sin fuente). Nuevo riesgo R22. *Este cambio se subió primero como v0.8 (commit 86fcc06) y, por error de Claude, sobrescribió el registro de la auditoría de Codex (v0.8), que se restauró sin cambios a partir del historial de la sesión de Codex* | Santiago Calderón (con Claude) |
| 0.10 | 22-10-2026 | Pitch de 1 minuto para el Open Day: guion en `docs/pitch/pitch_open_day.md` y hoja de una página para el celular. Tarea de la Fase 0 cerrada | Santiago Calderón (con Claude) |
| 0.11 | 22-10-2026 | Ejemplos de la Red ajustados por Santiago: empresas que buscan personal y vecinos que necesitan un servicio en su casa (D-031). D-023 queda confirmada en sus dos tipos; la conexión con Empleos Perú sigue por confirmar. Se actualizan las secciones 1, 5.2, 6.1, 6.2, 7.1, 7.3, 9 y 14, el guion y la hoja | Santiago Calderón (con Claude) |
| 0.12 | 22-10-2026 | Regla del RUC ajustada por Santiago (D-032, que reemplaza la regla de obligatoriedad de D-022): obligatorio para servicios a empresas e instituciones, recomendado para servicios a personas y no se pide para empleos en planilla. Atiende el hallazgo AP-01 de la auditoría de Codex. Nueva fuente C-37 (Reglamento del RUC). Se actualizan las secciones 1, 4.3, 5.1, 6.1, 6.3, 7.2, 8.2 y 15, y el README | Santiago Calderón (con Claude) |
| 0.13 | 22-10-2026 | Revisión de vigencia del plan pedida por Santiago. Se alinean con D-032 las secciones 1, 6.1, 6.2 y 8.1; la arquitectura (sección 10) y D-025 dejan de citar los niveles de acceso de D-021; el resumen suma lo hecho entre v0.6 y v0.12; la nota de la sección 6 y R19 reconocen la auditoría del plan v0.7, y la sección 19.4 suma el seguimiento de sus hallazgos. Datos oficiales sobre la certificación en la sección 3.2 (C-38 y C-39), nueva pregunta 14 y nueva tarea en la Fase 1. En el README, la prueba técnica remite a la sección 12 y la estructura incluye `docs/` | Santiago Calderón (con Claude) |
| 0.14 | 22-10-2026 | Hoja de una página (versión 4): se agrega "Cómo funciona, paso a paso", el recorrido del trabajador en 7 pasos para presentarlo al equipo en el Open Day. El paso de la certificación se marca como fuera de la app, con los requisitos del Ministerio (C-38). En la versión 3 (22-10), la frase de formalidad de la hoja ya se había alineado con D-032 | Santiago Calderón (con Claude) |
| 0.15 | 22-10-2026 | Identidad y datos visibles, decididos por Santiago con Claude. Qué ve quien publica según el momento, con el DNI solo cuando ya contrató y revisado al llegar (D-033). Identidad por niveles de respaldo (DNI registrado, rostro verificado y confirmado en persona) que no bloquea la entrada a la Red (D-034, que reemplaza la exigencia de identidad verificada de D-030). Nuevas fuentes C-40 a C-43 (RENIEC, Ley 29733 y QVAC), riesgos R23 a R25 y pregunta 15; cambia la pregunta 11. Se actualizan las secciones 1, 5.1, 6.2, 6.3, 6.4, 7.1, 7.3, 8.1, 8.2, 8.4, 10, 11, 12.2, 13, 15, 16 y 17, y la hoja de una página (versión 5) | Santiago Calderón (con Claude) |
| 0.16 | 22-10-2026 | Santiago confirma que el trabajador también confirme, al terminar, que lo recibió la persona que publicó el pedido; con eso D-034 queda vigente completa. Se actualizan las secciones 1, 6.2 y 6.4 | Santiago Calderón (con Claude) |
| 0.17 | 22-10-2026 | Hoja de una página (versión 6), a pedido de Santiago: nueva sección "Qué es, en concreto", antes de las dos partes. Explica que la solución es una integración al portal de empleo de gob.pe conectada a un servidor con QVAC, y que para el usuario funciona como una app en el navegador del celular (sección 10) | Santiago Calderón (con Claude) |
| 0.18 | 22-10-2026 | Roles para el equipo, a pedido de Santiago: cinco, uno por persona, con qué hace cada uno y qué entrega y cuándo; Alianzas y demanda se une a Investigación. Siguen siendo una propuesta que se ajusta con el equipo (sección 14) | Santiago Calderón (con Claude) |
| 0.19 | 23-10-2026 | Integración con gob.pe en tres niveles, aprobada por Santiago (D-035): que se vea como gob.pe, que use las piezas del Estado (ID gob.pe, notificaciones) y que use datos del Ministerio (Empleos Perú y los datos abiertos de su bolsa de trabajo). Con D-035, Santiago confirma la conexión con Empleos Perú que estaba pendiente en D-023, y la versión real de D-034 suma ID gob.pe. Nueva sección 10.1, fuentes C-44 a C-48, R8 sube, cambian las preguntas 7 y 11 y se agrega la 16. Se actualizan las secciones 1, 5.1, 6.4, 8.3, 8.4, 10, 11, 12.2, 13, 15, 16 y 17 | Santiago Calderón (con Claude) |
| 0.20 | 24-10-2026 | Open Day: el equipo aceptó la idea (D-036) y se registran los insights del MTPE y de Innova Ulima a partir de las fotos de Santiago (C-49 y C-50). El MTPE centra el reto en las transiciones entre ocupaciones y pide como mínimo elegir una ocupación, ver las relacionadas y las competencias que las conectan, empezando por cinco ocupaciones; cuatro tienen perfiles vigentes en la matriz (C-51). Claude propone reenfocar el prototipo (D-037, por confirmar). R1 se resuelve y R2 ocurrió. Se actualizan las secciones 1, 2, 13, 15, 16 y 17 | Santiago Calderón (con Claude) |
| 0.21 | 24-10-2026 | Santiago aclara su nota del Open Day: el MTPE mencionó que plataformas como Computrabajo y LinkedIn sirven, y él entiende que podría servir conectarlas con la solución. D-037 (por confirmar) incluye conectar las transiciones con vacantes reales de esas plataformas en lugar de una bolsa propia. Nueva tarea en la Fase 2. Se actualizan las secciones 13, 16 y 17 | Santiago Calderón (con Claude) |
