# Plan de Proyecto: Innovathon Ulima x Tether 2026

| Campo | Valor |
|---|---|
| Versión | 0.4 |
| Última actualización | 21-10-2026 |
| Responsable del documento | Santiago Calderón |
| Estado del proyecto | **Fase 0: preparación** (antes del Open Day) |
| Repositorio | `ssntiagocalderon-creator/innovathon-tether` (privado) |

## Cómo usar este documento

Este es el documento maestro del proyecto. Explica qué estamos construyendo, por qué y cómo, y deja rastro de cada cambio para poder auditarlo.

- **Se actualiza con cada cambio relevante** (idea, alcance, arquitectura, datos, cronograma, equipo). Cada actualización sube la versión y agrega una línea en la [Bitácora de cambios](#14-bitácora-de-cambios).
- **Toda decisión** queda en el [Registro de decisiones](#12-registro-de-decisiones) con su fecha, su motivo y lo que se descartó.
- **Toda cifra** que se use en el pitch, el prototipo o este documento tiene un código `[C-xx]` que remite a la [Tabla de control de cifras](#13-tabla-de-control-de-cifras), con fuente, enlace, ubicación exacta y fecha de consulta. No se agregan cifras sin fila en esa tabla.
- Las tareas del [Plan de trabajo](#8-plan-de-trabajo) se marcan `[x]` al cerrarse, indicando la fecha.

---

## 1. Resumen ejecutivo

**El problema.** 7 de cada 10 trabajadores peruanos tienen empleo informal [C-01]. Aprendieron su oficio en la práctica, sin certificados, y no saben nombrar lo que saben hacer ni demostrarlo a un empleador. El Estado ya certifica competencias, evaluando a la persona principalmente en su propio puesto [C-11b], pero llega a muy poca gente: 59 415 certificados entre 2010 y abril de 2023 [C-11] y más de 4500 en los seis meses previos a mayo de 2026 [C-31], frente a unos 12,3 millones de trabajadores informales [C-10].

**La propuesta (provisional): "Pasaporte de Oficio".** Es un módulo para el portal de empleo de gob.pe con IA que corre en infraestructura propia (QVAC de Tether), de modo que los datos del trabajador no salen del ecosistema usuario/Ministerio. En el concurso es un prototipo, no un servicio oficial. El trabajador:
1. **Cuenta lo que hace**, por voz o por escrito.
2. **Revisa y corrige** las competencias oficiales que la IA le propone. Nada se acepta sin su confirmación, y cada propuesta muestra de qué frase suya salió.
3. **No se le fuerza a encajar.** Si su oficio no está en el catálogo oficial, se le dice y se conserva lo que sabe hacer.
4. **Ve opciones cercanas:** qué ya hace, qué le falta y si hay demanda en su región, sin porcentajes engañosos.
5. **Recibe un primer paso verificable** que encaja con su horario y presupuesto: un curso o la certificación oficial del MTPE.
6. **Arma su pasaporte** con niveles de respaldo: lo que declaró, lo que tiene fotos o referencias y lo certificado oficialmente.

**Lo que ya está hecho (Fase 0).**
- Investigación del problema con fuentes oficiales.
- Base de datos con los 449 estándares de competencia del MTPE.
- Prueba técnica de QVAC. La voz a texto en español funciona: Parakeet tuvo 4,3 % y 5,1 % de error por palabra en audio sintético [C-26]. Relacionar el relato con competencias oficiales no es confiable con un modelo de 4B. Con 8B no se vieron aprobaciones absurdas en 2 casos, pero sin un set de prueba con respuestas correctas es solo una hipótesis (D-010).
- Auditoría integral hecha por Codex (`docs/auditoria/`) y revisada en la v0.4: se adoptaron sus mejoras a la idea y sus correcciones de rigor (sección 15.1).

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

### Cronograma oficial

| Fecha | Etapa | Lugar |
|---|---|---|
| hasta 20-10, 23:59 | Inscripción individual (**Santiago inscrito el 20-10**) | Formulario Zoho |
| 21-10 | Anuncio de registrados confirmados | Correo |
| vie 23-10, 16–18 h | **Open Day:** el MTPE expone los insights del reto y se arman los equipos | Torre O2, piso 10 |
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

## 4. La solución propuesta: "Pasaporte de Oficio" (provisional)

> El nombre y el alcance final se deciden con el equipo en el Open Day. Esta sección describe la propuesta que llevamos.

### 4.1 Usuarios

| Usuario | Qué necesita |
|---|---|
| **Trabajador informal** (usuario principal) | Saber qué sabe hacer en lenguaje oficial, qué trabajos mejores tiene cerca y cómo llegar a ellos sin dejar de ganar |
| **Empleador** | Confiar en lo que el postulante dice que sabe hacer |
| **MTPE / centros de certificación** | Que más gente llegue a certificarse. A futuro, saber qué oficios no tienen estándar (potencial; no se construye en el concurso) |

### 4.2 Flujo

1. **Cuéntame tu chamba.** El trabajador cuenta con sus palabras lo que hace ("arreglo celulares, cambio pantallas…"), **por voz o por escrito**, con las mismas funciones en ambos casos (D-013). Luego revisa lo que la app entendió y puede corregirlo antes de seguir.
2. **Esto es lo que sabes hacer.** La IA separa el relato en actividades y **propone** los estándares oficiales del MTPE que podrían corresponder, como preguntas simples: "¿Cortas piezas de tela siguiendo un molde?". La persona responde *Sí, lo hago*, *A veces o con ayuda*, *No* o *No estoy seguro*, y nada viene marcado de antemano (D-004). Cada propuesta muestra la frase del relato de la que salió. Si la persona corrige o borra esa frase, desaparece todo lo que dependía de ella: **corrección en cascada** (D-012).
3. **Si no encajas, no te forzamos.** Cuando una actividad no calza con ningún estándar, la app lo dice: "No encontramos un estándar para esta actividad en el catálogo del MTPE (versión 04-09-2026)". La actividad se conserva en el pasaporte como declarada. Las ocupaciones parecidas que sí tienen estándar se muestran solo como exploración, explicando qué comparten y qué no (D-011).
4. **Demuéstralo (opcional).** La persona puede agregar fotos de su trabajo o pedir a un cliente o jefe que lo confirme. Puede avanzar sin hacerlo, y una foto no convierte nada en "certificado" (D-014).
5. **Opciones cercanas.** Para cada ocupación cercana se muestran por separado tres cosas (D-015):
   - lo que ya haces: actividades compartidas;
   - lo que falta o todavía no se ha evaluado;
   - la demanda en tu región, con fuente, año y territorio. Una proyección de demanda no es una vacante abierta.

   No hay porcentajes de compatibilidad ni mensajes de "perfil completo".
6. **Tu primer paso.** La app pregunta en lenguaje simple por horario, presupuesto y si la persona puede desplazarse, con las opciones "no sé" y "prefiero no decir". Solo recomienda opciones verificables que encajen (D-016): un curso de CAPACITA-T, un centro de certificación autorizado u otra fuente oficial. Según el MTPE, la evaluación para certificarse se hace principalmente en el propio puesto [C-11b]; las condiciones de cada centro (costo, lugar, horario) se verifican caso por caso. Si no hay ninguna opción compatible, se dice y se ofrece ajustar las condiciones.
7. **Tu pasaporte.** Resume lo que la persona sabe hacer, con un **nivel de respaldo** para cada afirmación (sección 4.3). Es privado por defecto. Antes de compartir se muestra exactamente lo que verá el empleador ("recibo de lo compartido"), y compartir es voluntario (D-014). *Pendiente de diseño con el MTPE: cómo se valida un pasaporte compartido.*

### 4.3 Niveles de respaldo del pasaporte

| Nivel | Qué significa | Ejemplo |
|---|---|---|
| **Declarado** | La persona dice que lo hace y lo confirmó en la app | "Corto piezas de tela siguiendo un molde" |
| **Con material aportado** | Además subió fotos o documentos. Su autenticidad no está verificada | Fotos de uniformes que confeccionó |
| **Con referencia** | Un cliente o jefe lo confirmó; se indica quién y cómo | Confirmación de la dueña de un taller |
| **Certificado oficialmente** | Lo certificó un centro autorizado por el MTPE y se puede verificar en la fuente oficial | Certificado de competencia laboral en costura |

No es una escala automática: subir una foto o recibir una referencia no convierte una habilidad en "certificada". Ninguna afirmación dice "certificado por IA".

### 4.4 Qué la hace distinta

- **Voz o texto, sin formularios largos.** Pensada para quien no escribe mucho ni conoce términos técnicos (D-013).
- **La persona corrige a la IA.** Ve de dónde sale cada propuesta y, si la corrige, todo lo que dependía de ella se ajusta solo (D-012).
- **Derecho a no encajar.** No obliga a nadie a ponerse la etiqueta de un oficio ajeno (D-011).
- **Un pasaporte honesto.** Muestra el nivel de respaldo de cada afirmación, que es justamente lo que el reto valora ante el empleador (D-014).
- **Recomendaciones explicables que terminan en una acción posible,** según el horario, el presupuesto y la región de la persona (D-015, D-016).
- **Completa al Estado en vez de competir con él.** Lleva gente al sistema de certificación que ya existe y que funciona [C-32].
- **Privacidad por diseño.** La IA corre en infraestructura propia con QVAC, sin nube de terceros.
- **Potencial futuro: datos para el MTPE.** De forma agregada y anónima, podría mostrar qué oficios no tienen estándar para priorizar nuevos estándares. No se construye en el concurso.

### 4.5 Qué NO es (fuera de alcance)

- **No certifica.** La certificación oficial la hace el MTPE con centros autorizados. Nosotros orientamos y preparamos.
- **No es un servicio oficial.** En el concurso es un prototipo y se rotula siempre así (R8).
- **No reemplaza** Empleos Perú ni el Certificado Único Laboral. Se integra a ellos.
- **No toma decisiones automáticas** sobre las competencias de la persona sin su confirmación.
- **No muestra porcentajes** de empleabilidad o compatibilidad, ni mensajes de "perfil completo".
- **No fuerza a nadie** a encajar en un oficio ajeno.
- **No inventa** cursos, vacantes ni demanda. Si no hay datos, lo dice.

### 4.6 Cómo responde a la rúbrica

| Criterio | Cómo lo cubrimos |
|---|---|
| Comprensión del reto (25 %) | Datos oficiales verificados; indicio propio de que el catálogo no cubre oficios comunes como la reparación de celulares [C-24]; insights del Open Day |
| Prototipo (25 %) | Recorrido navegable por voz o texto, con QVAC funcionando en local y la persona corrigiendo y confirmando |
| Creatividad (20 %) | Corrección en cascada, derecho a no encajar, pasaporte con niveles de respaldo y primer paso según la realidad de la persona |
| Viabilidad (20 %) | Usa estándares, certificación (más de 400 centros autorizados [C-33]) y portal que ya existen; IA local factible (sección 7) |
| Storytelling (10 %) | Un caso que el catálogo cubre (Rosa, costurera en Juliaca) y uno que no (Jhon, técnico de celulares en SJL). Ambas son personas ficticias con datos reales |

### 4.7 Ideas complementarias (para evaluar con el equipo)

Vienen de la auditoría (`docs/auditoria/06_PROPUESTAS_INNOVACION.md`). Son ideas, no decisiones:

- **Modo acompañante.** Un familiar u orientador ayuda con el celular, pero la persona decide qué declarar y qué compartir. Al terminar, el acompañante pierde el acceso.
- **Pausa segura en un celular compartido.** Un botón "terminar y ocultar mis datos" limpia la pantalla; al volver, el relato no aparece en la pantalla de inicio.
- **Costo de oportunidad de un curso.** Muestra cuántas horas y traslados exige cada opción para que la persona compare. No calcula ingresos si ella no los da.
- **Microevaluaciones prácticas.** Situaciones concretas del oficio para que la persona vea qué le conviene practicar. Requieren rúbricas de especialistas y nunca certifican.

---

## 5. Arquitectura técnica (propuesta)

```
[Celular / navegador del trabajador]
        │  audio o texto, respuestas, fotos (opcionales)
        ▼
[Módulo web en el portal de empleo de gob.pe]  ← prototipo: maqueta, NO sitio oficial
        │
        ▼
[Backend Node.js del MTPE con QVAC]  ← los datos no salen del ecosistema usuario/MTPE
   ├─ Voz a texto: Parakeet TDT 0.6B v3
   ├─ Actividades y preguntas simples: Qwen3 (4B o mayor)
   ├─ Búsqueda por significado: EmbeddingGemma 300M + base vectorial local de QVAC
   └─ Cálculos sin IA: cercanía a perfiles, demanda por región
        │
        ▼
[Datos oficiales]  Matriz de estándares MTPE · Demanda ocupacional (EDO) · CNO 2015
```

- **Por qué backend y no navegador:** QVAC corre en Node.js/Bare y en Android/iOS (Expo, solo dispositivo físico), pero no en el navegador (D-006). El reto pide justamente un backend con QVAC.
- **App móvil:** posible en una fase posterior. En el celular correría la parte liviana (voz). La parte pesada iría al backend.
- **Qué significa "local":** la IA corre dentro de la infraestructura autorizada (el backend), no en servicios de terceros. El audio sí viaja del celular al backend, y debe ir cifrado: no se promete que no salga del teléfono.
- **Pasaporte:** privado por defecto y con niveles de respaldo (D-014). Si se comparte con un QR, este solo da acceso a lo que la persona eligió mostrar: no certifica nada ni lleva datos personales. Queda pendiente definir con el MTPE cómo se valida.
- La arquitectura detallada que propone la auditoría (`docs/auditoria/07_ARQUITECTURA_PROPUESTA.md`) se revisa con el equipo después del Open Day (D-019).

---

## 6. Datos

| Conjunto | Estado | Archivo | Fuente |
|---|---|---|---|
| Estándares de competencia laboral (449; 434 vigentes en 185 perfiles) | ✅ Procesado | `datos/procesados/mtpe_estandares_competencia.json/.csv` | MTPE, matriz 04-09-2026 |
| Demanda ocupacional 2026 (nacional) | 📄 Solo PDF | `datos/fuentes/mtpe_edo_2026_peru.pdf` | MTPE, EDO 2026 |
| Demanda ocupacional por territorio | ⏳ Pendiente | — | El MTPE publica informes EDO 2026 por territorio, por ejemplo [Lima Provincias](https://www.gob.pe/institucion/mtpe/informes-publicaciones/7519051-demanda-de-ocupaciones-en-lima-provincias-2026). Bajar el del territorio de la demo. Es una proyección de empresas formales de 20 o más trabajadores, no una lista de vacantes [C-20] |
| Ocupaciones CNO 2015 (códigos y nombres) | ⚠️ Bloqueado | `datos/fuentes/inei_cno_2015.pdf` | El texto del PDF sale desordenado (D-007); buscar otra fuente |
| Centros de certificación autorizados | ⏳ Pendiente | — | [Directorio "Certifícate" del MTPE](https://mtpe.trabajo.gob.pe/certificatuscompetencias/certificate/). Hay más de 400 centros [C-33]. Curar los del oficio y territorio de la demo, verificando autorización, costo, lugar y contacto |
| Cursos gratuitos CAPACITA-T | ⏳ Pendiente | — | [Catálogo oficial del MTPE](https://capacitacionlaboral.trabajo.gob.pe/cursos/). Un certificado de curso no equivale a una certificación de competencias |

Reglas: `datos/fuentes/` no se edita; todo lo procesado sale de `datos/scripts/`.

---

## 7. Prueba técnica de QVAC (Fase 0)

Prueba desechable en `spike-qvac/`. Equipo de prueba: MacBook con Apple M5 y 16 GB de RAM, usando GPU. Audios: dos **personas ficticias** generadas con voz sintética (voz "Paulina", es-MX), sin ruido.

La calidad de la voz a texto se mide con la **tasa de error por palabra (WER)**: palabras sustituidas, omitidas o agregadas, divididas entre las palabras del guion (D-018). La medida original de `voz.mjs` ("% de palabras del guion") solo contaba cuántas palabras del guion aparecían, sin importar el orden ni las palabras de más, así que no medía precisión [C-26].

### 7.1 Resultados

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

### 7.2 Conclusiones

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

---

## 8. Plan de trabajo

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
- [ ] Prueba con audio real de una persona (Santiago consigue a alguien)
- [ ] Búsqueda a nivel de perfil para el recall y la ocupación puente (sección 7.2)
- [ ] Confirmar inscripción (correo del 21-10)
- [ ] Bocetos de las pantallas del flujo (4.2), incluidas la corrección, el caso "no encajas" y el pasaporte con niveles de respaldo
- [ ] Casos de personas ficticias con datos reales (Rosa, Jhon y al menos uno rural/agrícola)
- [ ] Demanda ocupacional del territorio de la demo (informe EDO 2026 regional)
- [ ] Curar de 3 a 5 primeros pasos verificables (cursos CAPACITA-T y centros autorizados) para los oficios de Rosa y Jhon
- [ ] Pitch de 1 minuto de la idea para presentarla al equipo en el Open Day

### Fase 1: Open Day (vie 23-10)
- [ ] Escuchar los insights del MTPE y anotarlos en este plan (sección 11)
- [ ] Hacer las preguntas abiertas (sección 11)
- [ ] Presentar la idea al equipo y decidir juntos (registrar como decisión)
- [ ] Revisar con el equipo las recomendaciones pendientes de la auditoría (sección 15.1) y registrar cuáles se adoptan
- [ ] Repartir roles (sección 9) e invitar al equipo al repositorio

### Fase 2: Workshops (sáb 24-10)
- [ ] Validar el flujo con facilitadores de Innova Ulima y Tether
- [ ] Resolver dudas técnicas de QVAC con Tether
- [ ] Cerrar el alcance del prototipo (qué pantallas y qué parte funciona de verdad), considerando la propuesta de alcance acotado de la auditoría (sección 15.1)

### Fase 3: Desarrollo (lun 26 – jue 29-10)
- [ ] 26-10: estructura del prototipo + backend QVAC mínimo (⚠️ Santiago tiene el comité de Pampa Verde ese día)
- [ ] 27-10: flujo completo navegable (voz o texto → revisión y corrección → competencias → opciones cercanas → primer paso → pasaporte)
- [ ] 28-10: pruebas con usuarios reales (al menos 3 personas) + ajustes
- [ ] 29-10: pitch, ensayo con cronómetro (3 min) y respuestas a preguntas probables

### Fase 4: Demo Day (vie 30-10)
- [ ] Pitch y demo
- [ ] Registrar resultado y aprendizajes en este plan

---

## 9. Equipo y roles

Equipo de 5, asignado en el Open Day. Roles propuestos (se ajustan con el equipo):

| Rol | Responsabilidad | Persona |
|---|---|---|
| Producto / datos | Visión de la solución, datos oficiales, coherencia con el reto | Santiago Calderón |
| Desarrollo | Prototipo y backend QVAC | por definir (con apoyo de IA: Claude, Codex) |
| Diseño UX | Pantallas, pruebas con usuarios | por definir |
| Investigación de usuario | Entrevistas con trabajadores reales | por definir |
| Pitch y storytelling | Guion, diapositivas, ensayo | por definir |

---

## 10. Riesgos y mitigaciones

| # | Riesgo | Probabilidad / impacto | Mitigación |
|---|---|---|---|
| R1 | El equipo prefiere otra idea | Media / alto | Llevar la idea con datos, pero co-crear; la investigación y los datos sirven para cualquier variante |
| R2 | Los insights del MTPE cambian el foco | Media / medio | No construir el producto antes del Open Day (D-002) |
| R3 | La IA local se equivoca al relacionar competencias | Alta con 4B (comprobado); con 8B, sin medir (solo 2 casos) / alto | La persona revisa y corrige (D-004, D-012); 8B como candidato (D-010); búsqueda por perfil; set de pruebas con respuestas correctas |
| R4 | Oficios sin estándar oficial | Alta (indicio: C-24) / medio | Derecho a no encajar (D-011); ocupación puente solo como exploración; a futuro, datos agregados para el MTPE |
| R5 | Audio real con ruido, acento o lenguas originarias | Media / alto | Probar con voces reales; alternativa por texto; preguntar por quechua en el Open Day |
| R6 | Poco tiempo de Santiago (clases, comité del 26-10) | Alta / medio | Adelantar la Fase 0 y repartir roles |
| R7 | Que el jurado perciba una ventaja injusta por el trabajo previo | Baja / alto | Ser transparentes: se investigó y se probó la tecnología antes; el producto se construye en el concurso |
| R8 | Que la maqueta de gob.pe se confunda con un sitio oficial | Baja / medio | Rotular siempre como "prototipo de concurso"; no publicarla como sitio real |
| R9 | Usar datos personales reales | Baja / alto | Personas ficticias en las pruebas. Audios reales solo con consentimiento, sin apellido, DNI ni dirección; el audio y sus resultados quedan en `spike-qvac/audio/reales/` (excluida de git, D-017) y se borran al terminar. Al revisar resultados con un asistente de IA (Claude o Codex), el texto pasa por ese servicio: se revisan métricas y códigos, no el relato completo |
| R10 | Prometer más de lo que la solución hace: certificación, integración oficial, vacantes o porcentajes | Media / alto | Niveles de respaldo (D-014), sin porcentajes (D-015), primer paso solo verificable (D-016) y rótulo de prototipo (R8) |
| R11 | Intentar cumplir en 4 días exigencias de un producto real (seguridad, accesibilidad, pruebas automáticas) y no llegar al Demo Day | Media / alto | Las recomendaciones de construcción se revisan después del Open Day (D-019). En el concurso se muestran como ruta a producción, sin construirlas |

---

## 11. Preguntas abiertas e insights del Open Day

**Preguntas para el MTPE y Tether:**
1. ¿Existe una versión digital de los perfiles ocupacionales con unidades de competencia y criterios de desempeño, más detallada que la matriz?
2. ¿Hay acceso a datos de vacantes de Empleos Perú por región?
3. ¿QVAC soporta quechua o aymara? ¿Qué hardware tendría el backend del MTPE?
4. ¿Se espera un módulo web, una app móvil o ambos? ¿Debe conectarse con el Certificado Único Laboral?
5. ¿Qué formato tiene el entregable del prototipo? ¿Se puede usar código o datos preparados antes del concurso?
6. ¿Cómo imaginan que un empleador verifique las competencias?
7. ¿Qué se considera una "integración demostrable" con el portal de gob.pe en un prototipo de concurso?
8. ¿El MTPE puede compartir, en formato de datos, el catálogo de cursos y de centros de certificación por región?

**Insights del Open Day:** *(completar el 23-10)*

---

## 12. Registro de decisiones

| ID | Fecha | Decisión | Motivo | Alternativas descartadas |
|---|---|---|---|---|
| D-001 | 20-10-2026 | Repositorio privado en la cuenta `ssntiagocalderon-creator`; el equipo entra como colaborador | Compartir con el equipo y con Codex sin hacerlo público | Repo público |
| D-002 | 20-10-2026 | Antes del Open Day solo se adelanta preparación (investigación, datos, prueba técnica), no el producto | Los insights del MTPE pueden cambiar el foco; el equipo debe co-crear; las bases piden seguir los procedimientos definidos durante el concurso | Llegar con la app terminada |
| D-003 | 20-10-2026 | Voz a texto con Parakeet TDT 0.6B v3 | Mejor calidad y unas 10 veces más rápido que Whisper small (sección 7). *Motivo corregido en v0.4:* la cifra original "97 % frente a 88–96 %" medía cobertura de palabras, no precisión; con WER, Parakeet tuvo 5,1 % y 4,3 % de error frente a 22,0 % y 5,3 % de Whisper [C-26] | Whisper small |
| D-004 | 20-10-2026 | La IA **propone** competencias, la **persona confirma** y el **MTPE certifica**. *Detallada por D-012 (v0.4).* | El modelo local de 4B inventa relaciones absurdas al decidir solo (sección 7) | Asignación automática de competencias |
| D-005 | 20-10-2026 | Dos capas: estándar oficial cuando existe; "ocupación puente" cuando el oficio no tiene estándar. *Ajustada por D-011 (v0.4): el puente solo se muestra como exploración.* | El catálogo no cubre oficios como la reparación de celulares [C-24] (*v0.4: es un indicio, no una prueba exhaustiva*) | Mostrar solo estándares oficiales |
| D-006 | 20-10-2026 | QVAC en un backend Node.js, no en el navegador | QVAC no corre en el navegador; el reto pide un backend con QVAC | IA en el navegador |
| D-007 | 20-10-2026 | No usar las descripciones del cuerpo del CNO 2015 extraídas del PDF | El PDF mezcla columnas y atribuiría tareas a la ocupación equivocada | Extraer igual y corregir a mano |
| D-008 | 20-10-2026 | *Reformulada como hipótesis por D-010 (v0.4).* Para verificar la relación actividad-estándar en el backend se usa Qwen3 8B (o mayor), un par a la vez | Con 4B aprobó pares absurdos; con 8B, 0 falsos positivos en los 2 casos de prueba (sección 7). Medir con más casos antes de darlo por cerrado | Qwen3 4B; juzgar todos los candidatos en una sola consulta (v1) |
| D-009 | 20-10-2026 | Registrar la auditoría solicitada como trabajo documental, sin modificar código fuente ni adoptar sus propuestas como implementación aprobada | El encargo autoriza inspección, pruebas no destructivas y documentos; separar evidencia, hipótesis y recomendaciones. Las decisiones D-001 a D-008 se preservan; las conclusiones de calidad de 8B siguen requiriendo evaluación controlada | Implementar automáticamente las recomendaciones o interpretar dos ejemplos como validación suficiente |
| D-010 | 21-10-2026 | D-008 pasa a ser hipótesis: Qwen3 8B es el **candidato** para verificar la relación actividad-estándar, no una decisión. Se decide con un set de relatos con respuestas correctas definidas de antemano | Dos casos ficticios no permiten saber si 8B comete menos errores o solo omite más (auditoría 03; C-30) | Dar por cerrado el uso de 8B |
| D-011 | 21-10-2026 | Derecho a no encajar: si una actividad no calza con ningún estándar, se dice "no encontramos un estándar en este catálogo" y la actividad se conserva como declarada. Las ocupaciones parecidas solo se muestran como exploración, explicando qué comparten y qué no | La "ocupación puente" por similitud propuso oficios ajenos (sección 7) y el catálogo tiene vacíos [C-24]. Auditoría: I12, UX-08, IA-06 | Asignar siempre el estándar más parecido |
| D-012 | 21-10-2026 | Trazabilidad y corrección en cascada: cada propuesta muestra la frase de la que salió; la persona responde *Sí, lo hago*, *A veces o con ayuda*, *No* o *No estoy seguro*, sin nada marcado de antemano; corregir o borrar una frase retira lo que dependía de ella | Evita que la persona acepte por autoridad y que la IA decida sola; en la prueba, la "confirmación" la hacía la IA (sección 7). Auditoría: I11, UX-02, IA-02 | Confirmar con sí/no sin mostrar el origen |
| D-013 | 21-10-2026 | Voz y texto con las mismas funciones; la persona revisa y corrige la transcripción antes de seguir | Incluye a quien no puede o no quiere hablar, tiene el micrófono bloqueado o está en un lugar ruidoso o sin privacidad. Auditoría: UX-04 | Solo voz |
| D-014 | 21-10-2026 | Pasaporte con niveles de respaldo por afirmación (declarado, con material aportado, con referencia, certificado oficialmente), privado por defecto. Antes de compartir se muestra exactamente lo que verá el empleador. Nunca "certificado por IA" | Credibilidad ante el empleador sin prometer más de lo que se prueba: una foto, una referencia o un QR no certifican una competencia. Auditoría: I05, I10, I15, SEG-04 | Pasaporte único con un QR "verificable" y sin niveles |
| D-015 | 21-10-2026 | Opciones cercanas sin porcentajes ni "perfil completo": se muestran por separado lo que ya hace, lo que falta o no se ha evaluado y la demanda en su región con fuente, año y territorio | Contar estándares no mide aptitud ni probabilidad de contratación, y una proyección de demanda no es una vacante. Auditoría: IA-05, UX-03, INT-02 | "Estás a X pasos" o un porcentaje de compatibilidad |
| D-016 | 21-10-2026 | Primer paso solo con ofertas verificables (CAPACITA-T, centros autorizados u otra fuente oficial), filtradas por el horario, el presupuesto y el desplazamiento que declare la persona. Si no hay opción compatible, se dice | No inventar cursos ni condiciones; el reto pide un primer paso "realista". Auditoría: I04, INT-03 | Recomendar cursos genéricos redactados por la IA |
| D-017 | 21-10-2026 | Los resultados de pruebas con audio real se guardan en `spike-qvac/audio/reales/resultados/`, excluida de git | Los scripts guardaban el relato completo en `resultados/`, que sí se sube a GitHub. Auditoría: SEG-01 | Confiar en no hacer commit de esos archivos |
| D-018 | 21-10-2026 | La calidad de la voz a texto se mide con la tasa de error por palabra (WER) | La medida original ("% de palabras del guion") no penaliza las palabras de más ni el orden, y exageraba la calidad [C-26]. Auditoría: IA-01 | Seguir usando "% de palabras del guion" |
| D-019 | 21-10-2026 | Las recomendaciones de construcción de la auditoría (arquitectura, backlog B01–B34, seguridad, pruebas, estimaciones) y su propuesta de demo y pitch se revisan con el equipo después del Open Day; no se adoptan ahora | Todavía no hay equipo ni alcance acordado, y antes del Open Day solo se prepara (D-002) | Adoptarlas ahora |

---

## 13. Tabla de control de cifras

Fecha de consulta: **20-10-2026**, salvo C-31 a C-33 (**21-10-2026**). Fuentes:
- **INEI-EPEN:** INEI, *Comportamiento de los indicadores del mercado laboral a nivel nacional y en 27 ciudades, enero-diciembre 2025* (informe técnico, febrero 2026). <https://m.inei.gob.pe/media/MenuRecursivo/boletines/01-informe-tecnico-empleo-nacional.pdf>
- **MTPE-EDO:** MTPE-DISEL, *Demanda ocupacional en Perú* (EDO al 2026, 26-01-2026). <https://cdn.www.gob.pe/uploads/document/file/9787299/7490464-peru_informe-edo-al-2026-26-01-2026.pdf>
- **MTPE-CERT:** MTPE, nota de prensa del 02-04-2023. <https://www.gob.pe/institucion/mtpe/noticias/737109-mtpe-cerca-de-60-mil-personas-certificaron-formalmente-sus-competencias-laborales-en-el-pais>
- **MTPE-CERT26:** MTPE, nota de prensa del 21-05-2026. <https://www.gob.pe/institucion/mtpe/noticias/1395698-mtpe-mas-de-4500-trabajadores-certificaron-sus-competencias-laborales>
- **EP-2026:** El Peruano, 10-04-2026. <https://elperuano.pe/noticia/293214-mtpe-otorgara-certificados-de-competencia-laboral-a-costureras-panaderos-entre-otros-oficios>
- **MTPE-MATRIZ:** MTPE, Matriz de Estándares de Competencia Laboral, 04-09-2026. <https://www.gob.pe/institucion/mtpe/informes-publicaciones/2992036-matriz-de-estandares-de-competencia-laboral>
- **INEI-TIC:** INEI, nota de prensa del 26-06-2026 (ENAHO, I trimestre 2026). <https://www.gob.pe/institucion/inei/noticias/1412359-el-62-7-de-los-hogares-del-pais-tuvo-conexion-a-internet-entre-los-meses-de-enero-y-marzo-de-2026>
- **BASES:** Bases Innovathon Ulima x Tether (enlace en la sección 2).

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

---

## 14. Bitácora de cambios

| Versión | Fecha | Cambio | Autor |
|---|---|---|---|
| 0.1 | 20-10-2026 | Creación del plan: concurso, problema, solución propuesta, arquitectura, datos, resultados de la prueba técnica, plan de trabajo, riesgos, decisiones D-001 a D-007 y tabla de control C-01 a C-25 | Santiago Calderón (con Claude) |
| 0.2 | 20-10-2026 | Resultado de la prueba con Qwen3 8B: 0 falsos positivos en 2 casos. Nueva decisión D-008. Hallazgos de recall y de la ocupación puente. Nuevas tareas (audio real, búsqueda por perfil). Carpeta de audios reales excluida de git (R9) | Santiago Calderón (con Claude) |
| 0.3 | 20-10-2026 | Registro documental de auditoría integral: diagnóstico, técnica, IA/QVAC, seguridad/integraciones, UX, innovación, arquitectura propuesta, roadmap, pruebas, concurso, backlog y resumen. Nueva D-009 y control C-26 a C-30; se preserva la actualización 0.2 concurrente. Sin modificar código fuente ni ejecutar inferencia nueva | Codex, por encargo de Santiago Calderón |
| 0.4 | 21-10-2026 | Revisión de la auditoría de Codex. **Mejoras a la idea adoptadas:** flujo rehecho (voz o texto, corrección en cascada, derecho a no encajar, opciones cercanas sin porcentajes, primer paso verificable, pasaporte con niveles de respaldo), ideas complementarias (4.7) y sección 15.1 con lo que se adoptó y lo que no. **Correcciones de rigor:** WER en lugar de "97 %", C-24 como indicio, "principalmente" en C-11b, 185 perfiles vigentes, 8B como hipótesis y `confirmadas` = salidas de la IA. Nuevas cifras C-31 a C-33 (MTPE, mayo de 2026) y fuentes para el primer paso. Decisiones D-010 a D-019. Resultados de audios reales fuera de git (D-017) | Santiago Calderón (con Claude) |

## 15. Auditoría integral y propuestas pendientes

Punto de entrada: [Resumen ejecutivo](docs/auditoria/RESUMEN_EJECUTIVO.md). Corte principal auditado: `c24523f1bee8a64a21a8a1d2a9bdeee128415c69` (Plan 0.1). Durante la revisión, otro proceso creó `1248b91cb4d417c6c8402b19e37f632eccdd766b`, incorporando esta versión 0.2 previa, artefactos 8B y documentos de auditoría todavía en redacción; se preservaron. El complemento 8B fue leído, no ejecutado por la auditoría, y se distingue del corte principal.

El dictamen recomienda mantener el problema y el concepto, modificar significativamente validación/compatibilidad/credibilidad y acotar el primer producto. El repositorio sigue siendo preparación con un spike, sin aplicación navegable. QVAC experimental existe; confirmación humana, persistencia de trabajador, evidencia privada, recomendaciones territoriales y pasaporte siguen requiriendo implementación.

Advertencia metodológica del auditor sobre las cifras existentes: el 97 % es cobertura léxica, no precisión ASR; C-26 documenta WER bajo normalización explícita. La búsqueda de palabras sin coincidencia no acredita ausencia exhaustiva de estándares para un oficio. Dos artefactos 8B sin conjunto etiquetado no establecen una tasa de falsos positivos ni validación general. Estas observaciones no reescriben la historia experimental de 0.2 ni adoptan un cambio de modelo.

Las propuestas de arquitectura, plazos, prioridades y umbrales de los documentos son recomendaciones para revisión del equipo. No se ha autorizado ni ejecutado implementación de producto. Los principios que deben decidirse primero son trazabilidad y corrección, semántica de niveles de evidencia, fuentes territoriales/formativas y límites de tratamiento de datos reales.

### 15.1 Revisión de la auditoría (v0.4, 21-10-2026)

Santiago revisó la auditoría con Claude y decidió pasar al plan **las mejoras a la idea y las correcciones de rigor**. Las recomendaciones de construcción y de estrategia del concurso se revisan con el equipo después del Open Day (D-019).

| Recomendación de la auditoría | Documento | Estado en el plan |
|---|---|---|
| Medir la voz con WER, no con "% de palabras del guion" | 03 (IA-01) | ✅ Adoptada: D-018, sección 7 |
| Tratar el resultado de 8B como hipótesis | 03, resumen | ✅ Adoptada: D-010 |
| Una búsqueda sin coincidencias no prueba que no exista un estándar | 01, 03 (IA-06) | ✅ Adoptada: C-24, sección 3.2 |
| La evaluación es "principalmente" en el propio puesto; no generalizar | 04 (INT-03), 10 | ✅ Adoptada: C-11b, paso 6 del flujo |
| Separar la propuesta de la IA de la confirmación de la persona | 03 (IA-02), 05 (UX-02) | ✅ Adoptada en el diseño: D-012. Pendiente en el código (sección 7.2) |
| Derecho a no encajar; no forzar una ocupación puente | 03 (IA-06), 05 (UX-08), 06 (I12) | ✅ Adoptada: D-011 |
| Trazabilidad y corrección en cascada | 06 (I11) | ✅ Adoptada: D-012 |
| Voz y texto con las mismas funciones | 05 (UX-04) | ✅ Adoptada: D-013 |
| Niveles de respaldo y "recibo de lo compartido" en el pasaporte | 06 (I05, I10, I15) | ✅ Adoptada: D-014, sección 4.3 |
| Compatibilidad sin porcentajes ni "perfil completo" | 03 (IA-05), 05 (UX-03) | ✅ Adoptada: D-015 |
| Primer paso según las condiciones de la persona y solo con oferta verificable | 04 (INT-03), 06 (I04) | ✅ Adoptada: D-016 |
| Resultados con datos reales fuera de git | 04 (SEG-01) | ✅ Adoptada: D-017 |
| Modo acompañante, pausa segura, costo de oportunidad, microevaluaciones | 06 (I13, I16, I14, I02) | 🔍 En evaluación: sección 4.7 |
| Alcance acotado de la demo, guion de 180 s y tres momentos demostrativos | 10 | ⏳ Pendiente: revisar con el equipo (D-019) |
| Arquitectura, backlog B01–B34, seguridad, pruebas y estimaciones | 04, 07, 08, 09, 11 | ⏳ Pendiente: después del Open Day (D-019) |
| Posponer los datos agregados para el MTPE | 08 | ↔️ Matizada: no se construyen, pero se mencionan en el pitch como potencial futuro (sección 4.4) |
| Exigencias de producto real (accesibilidad WCAG, Ley 29733, integración continua, SBOM, mediciones repetidas) | 04, 05, 09 | ↔️ Matizada: son correctas para un producto; en el concurso se muestran como ruta a producción, sin construirlas (R11) |
