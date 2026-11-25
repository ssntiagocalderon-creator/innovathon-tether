# 01 · Estructura y arquitectura de PURICHAMBA para el MTPE

> Versión 1.0 · 23-11-2026 · Plan de Proyecto v0.81 (D-077 a D-083). Documento para la presentación al Ministerio de Trabajo y Promoción del Empleo (MTPE).
> Estado: **prototipo funcional**. Lo marcado como *producción* es la propuesta para operar como servicio del Estado y se ajusta con la Oficina General de Tecnologías de la Información (OGETIC) del MTPE.

## 1. Qué es, en una línea

Una web pensada para el celular (y luego app Android) donde una persona cuenta en sus palabras lo que sabe hacer, la IA le **propone** qué tareas oficiales del MTPE describe, **ella confirma** cada una, y la app le muestra a qué otros trabajos puede pasar ("tienes 2 de 3 tareas"), qué le falta, dónde capacitarse y certificarse, y empleos formales de empresas verificadas.

## 2. Componentes

```mermaid
flowchart LR
  subgraph Celular["Celular de la persona / empresa / verificador"]
    W["Web PURICHAMBA<br/>React + Vite<br/>(Android: Capacitor, fase 2)"]
  end
  subgraph MTPE["Infraestructura del MTPE (o nube contratada)"]
    WAF["WAF + HTTPS<br/>(dominio gob.pe)"]
    API["API Node.js (Fastify)<br/>cuentas · perfiles · transiciones<br/>empresas · panel MTPE"]
    IA["IA local QVAC<br/>Qwen3 · Laya · EmbeddingGemma<br/>Parakeet (voz)"]
    DB[("PostgreSQL 16 + pgvector<br/>cifrado en reposo")]
    BK[("Copias de seguridad<br/>cifradas")]
  end
  subgraph Estado["Servicios del Estado"]
    PIDE["PIDE<br/>(SUNAT: RUC activo y habido)"]
    IDG["ID GOB.PE / ID-PERÚ<br/>(fase 2: entrar con DNI)"]
    MSG["Pasarela de correo / SMS<br/>(notificador webhook)"]
    EP["Empleos Perú · CAPACITA-T<br/>Certifícate (enlaces)"]
  end
  W -->|HTTPS| WAF --> API
  API --> IA
  API --> DB --> BK
  API -.->|webhook| MSG
  API -.->|convenio| PIDE
  W -.->|fase 2| IDG
  W -->|enlaces| EP
```

| Capa | Hoy (prototipo) | Producción propuesta |
|---|---|---|
| Interfaz | `app/web`: React 19 + Vite, una sola página, letra grande, pensada para celulares sencillos (D-043) | Igual, servida desde un dominio `*.gob.pe`; guía de estilo de gob.pe; app Android con Capacitor ([08](08_MIGRACION_ANDROID.md)) |
| API | `app/api`: Node.js ≥ 22.17, Fastify 5 | Igual, 2+ réplicas detrás del balanceador; límite de intentos en Redis o WAF |
| IA | QVAC (`@qvac/sdk`) **en el mismo servidor**: el relato no sale de la máquina (regla 4 de AGENTS.md) | Servidor con GPU propio del MTPE; el modo "Tether" (servidor externo) **no** se usa con datos reales |
| Datos | PostgreSQL 16 + pgvector (Docker o PGlite) | PostgreSQL gestionado o en el centro de datos del MTPE, cifrado en reposo, réplica y copias diarias |
| Mensajes | `NOTIFICADOR=consola` o `demo` (código en pantalla) | `NOTIFICADOR=webhook` hacia la pasarela de correo y SMS que contrate o ya tenga el MTPE |
| RUC | Dígito verificador + padrón reducido de SUNAT cargado localmente (`npm run padron:importar`) | Consulta por **PIDE** con convenio MTPE–SUNAT; el padrón local queda de respaldo |
| Identidad | Cuenta propia: celular o correo + clave (D-077) | Se agrega "Entrar con ID GOB.PE" (DNI) como opción, sin quitar la cuenta simple |

## 3. Estructura del repositorio

```
app/
  api/
    sql/001_esquema.sql      ocupaciones, competencias, perfiles, empresas, avisos, postulaciones
    sql/002_cuentas.sql      usuarios, sesiones, recuperaciones, verificación, padrón SUNAT, auditoría
    src/
      claves.js              hash scrypt de claves, tokens, validación de celular y correo
      sesion.js              cookie HttpOnly SameSite=Strict, roles, auditoría
      notificador.js         envío de códigos (consola / demo / webhook)
      padron.js              consulta del padrón SUNAT
      limite.js              límite de intentos por IP
      rutas/cuentas.js       crear cuenta, entrar, mi perfil, recuperar, mis datos, borrar cuenta
      rutas/admin.js         panel MTPE: verificar empresas, cifras agregadas, auditoría
      rutas/…                ocupaciones, perfiles, transiciones, vacantes, voz, empresas
    scripts/                 esquema, carga de datos, cuenta MTPE, padrón SUNAT, QR
    test/                    pruebas automáticas (npm test)
  web/src/pantallas/         una pantalla por archivo (ocupación, sabes, mapa, detalle, cuenta, MTPE, QR…)
  datos/                     lo que edita el equipo: ocupaciones, tareas, equivalencias, vacantes, cursos
datos/fuentes/               documentos oficiales sin editar (MTPE, INEI)
docs/gobierno/               este paquete para el Ministerio
.claude/agents, .claude/skills  agentes y habilidades especializadas para seguir el proyecto
```

## 4. Modelo de datos (resumen)

```mermaid
erDiagram
  usuarios ||--o{ sesiones : abre
  usuarios ||--o{ recuperaciones : pide
  usuarios ||--o{ perfiles : "es dueña de (opcional)"
  ocupaciones ||--o{ competencias : tiene
  perfiles ||--o{ perfil_competencia : confirma
  competencias ||--o{ perfil_competencia : ""
  empresas ||--o{ avisos : publica
  avisos ||--o{ aviso_competencia : pide
  avisos ||--o{ postulaciones : recibe
  perfiles ||--o{ postulaciones : hace
  usuarios ||--o{ empresas : "verifica (rol verificador)"
```

Datos personales que existen y dónde: celular o correo y nombre opcional (`usuarios`), el relato (`perfiles.descripcion`), el contacto que la persona deja al postular (`postulaciones.contacto`). **No** se guardan DNI, dirección, foto ni audio.

## 5. Roles y permisos

| Rol | Cómo se obtiene | Qué puede hacer |
|---|---|---|
| Visitante | Sin cuenta | Todo el recorrido: elegir ocupación, contar, confirmar, ver el mapa, compartir su pasaporte, postular |
| Persona (`persona`) | Crea su cuenta con celular o correo | Lo anterior + ver sus pasaportes desde otro celular, QR del pasaporte, editar sus datos, descargar y borrar todo |
| Empresa | Registro con RUC → enlace privado a su panel | Publicar avisos formales, ver postulantes que decidieron postular |
| Verificador MTPE (`verificador`) | `npm run cuenta:mtpe -- <correo> verificador` (solo el equipo técnico del MTPE) | Panel `#/mtpe`: verificar o rechazar empresas con evidencia de SUNAT, ver cifras agregadas |
| Administrador MTPE (`admin`) | Igual, con `admin` | Lo anterior + bitácora de auditoría |

## 6. Seguridad aplicada (ya implementado)

- **Claves:** hash scrypt (N=16384, r=8, p=1) con sal única por cuenta; nunca se guardan en claro. Se rechazan claves de menos de 8 caracteres y las más obvias.
- **Sesiones:** token aleatorio de 256 bits en cookie `HttpOnly`, `SameSite=Strict`, `Secure` en https (`COOKIE_SEGURA=si`); en la base solo queda su SHA-256. Caducan a los 7 días (`SESION_HORAS`).
- **Fuerza bruta:** 5 claves erradas bloquean la cuenta 15 minutos; límites por IP para entrar, crear cuentas y pedir códigos. El tiempo de respuesta es el mismo exista o no la cuenta.
- **Recuperación:** código de 6 dígitos, 15 minutos, 5 intentos, un solo uso, guardado como hash; cambiar la clave cierra todas las sesiones. La respuesta no revela si la cuenta existe.
- **Mínimo privilegio:** el panel MTPE exige rol; una empresa rechazada no publica y sus avisos se ocultan.
- **Auditoría:** cada verificación, rechazo, asignación de rol y borrado de cuenta queda en `auditoria`.
- **IA:** la IA solo propone; el porcentaje sale de una fórmula fija (D-052) y cada tarea la confirma la persona (D-004, D-012). Con `IA_MODO=qvac` el relato y la voz se procesan en el propio servidor.

Pendiente para producción (ver [04](04_SEGURIDAD_PRIVACIDAD.md)): WAF, cabeceras CSP/HSTS en el proxy, cifrado de la base en reposo, gestión de secretos, pruebas de penetración, monitoreo y SGSI bajo NTP-ISO/IEC 27001.

## 7. Despliegue propuesto

| Ambiente | Para qué | Infraestructura |
|---|---|---|
| Desarrollo | Equipo | Laptop: PGlite o Docker, `IA_MODO=sin_ia` |
| Pruebas (QA) | Pruebas con usuarios y accesibilidad | 1 VM 4 vCPU / 16 GB, sin GPU, datos ficticios |
| Producción | Servicio público | 2 VM para la API (4 vCPU / 8 GB), 1 servidor con GPU para QVAC, PostgreSQL con réplica, WAF y balanceador |

Escalamiento: la API no guarda estado (las sesiones están en la base), así que se agregan réplicas. La IA es el cuello de botella: se dimensiona por solicitudes por minuto con la prueba de carga del plan de pruebas y, si hace falta, se agregan servidores de IA. Sin la IA, la app sigue funcionando con reglas (`IA_MODO=sin_ia`).

## 8. Interoperabilidad con el Estado

| Servicio | Para qué | Estado |
|---|---|---|
| PIDE (Plataforma de Interoperabilidad del Estado) | Consultar RUC activo y habido en SUNAT al verificar empresas | Propuesto; requiere convenio. Hoy: padrón reducido público |
| ID GOB.PE / ID-PERÚ | Entrar con DNI para quien lo prefiera; elevar el nivel de respaldo del pasaporte | Fase 2 |
| Empleos Perú | Vacantes reales enlazadas; a futuro, publicar los avisos verificados también allí | Enlaces hoy |
| CAPACITA-T y Certifícate | Cursos gratuitos y centros de certificación autorizados | Enlaces hoy ([05](05_PROGRAMA_CERTIFICACION.md)) |
| Datos abiertos | Cifras agregadas y anónimas del uso (por ocupación y región) | Propuesto |

## 9. Cómo correrlo

Ver `app/README.md`. Novedades de esta versión:

```bash
cd app/api
npm run db:esquema                                   # aplica 001 y 002
CLAVE_NUEVA='<clave>' npm run cuenta:mtpe -- verificador@trabajo.gob.pe verificador
npm run padron:importar -- padron_reducido_ruc.txt --solo-20   # opcional
npm run qr -- https://<dirección pública>             # QR para afiches
```

Variables nuevas en `.env`: `URL_PUBLICA`, `SESION_HORAS`, `COOKIE_SEGURA`, `NOTIFICADOR` (`consola`/`demo`/`webhook`), `NOTIFICADOR_URL`, `NOTIFICADOR_TOKEN`, `SOLO_EMPRESAS_VERIFICADAS`.
