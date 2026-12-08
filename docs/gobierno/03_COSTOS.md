# 03 · Planteamiento de costos para el MTPE

> Versión 1.1 · 25-11-2026 (la 1.0, del 23-11, solo tenía fórmulas). **Regla del equipo: ninguna cifra sin fuente.** Aquí hay tres tipos de números:
> - **Cifras con fuente** (código `C-xx` del Plan): se pueden abrir y comprobar.
> - **Valores de referencia de los supuestos `S-xx`**: cada uno sale de una fuente pública (una convocatoria CAS del Estado, un contrato en el SEACE o una lista de precios). **No son cotizaciones.** Sirven para que la Oficina de Abastecimiento del MTPE tenga un orden de magnitud y los reemplace en su **estudio de mercado** (obligatorio por la Ley 32069).
> - **Parámetros de diseño del equipo** (dedicación, meses, cantidad de servidores): se dicen como tales.
>
> El cálculo está en [`03_costos_calculo.py`](03_costos_calculo.py) (`python3 -I docs/gobierno/03_costos_calculo.py`): si se cambia un valor, cambia el total.

## 1. Cifras de referencia con fuente

| Código | Dato | Valor | Fuente |
|---|---|---|---|
| C-100 | UIT 2026 | S/ 5 500 | [DS 301-2025-EF, El Peruano](https://busquedas.elperuano.pe/dispositivo/NL/2469116-1) |
| C-101 | Contratos menores: hasta 8 UIT (S/ 44 000 en 2026) | 8 × C-100 | [OECE, contratos menores](https://www.gob.pe/institucion/oece/pages/70088-gestionar-contratos-menores) |
| C-102 | PIDE: las entidades se dan la información entre ellas «de manera gratuita» | S/ 0 por consulta | [Decreto Legislativo 1246, art. 2](https://cdn.www.gob.pe/uploads/document/file/104808/_1246_-_14-11-2016_11_54_32_-Dec._Legislativo_N__1246.pdf?v=1643315764) (página 2 del PDF), citado en la [ficha PIDE](https://www.gob.pe/741-plataforma-de-interoperabilidad-del-estado-pide) |
| C-103 | Padrón reducido del RUC: descarga pública | S/ 0 | [SUNAT](https://orientacion.sunat.gob.pe/padron-reducido-del-ruc-para-descarga) |
| C-104 | Modelos de IA de QVAC: se descargan y corren en el propio servidor, sin pago por consulta | S/ 0 por consulta | [Documentación QVAC](https://docs.qvac.tether.io) (Plan, sección 12) |
| C-106 | Tipo de cambio, venta, sistema bancario (SBS), 23-11-2026 | S/ 3,455 por US$ | [BCRP, serie PD04640PD](https://estadisticas.bcrp.gob.pe/estadisticas/series/api/PD04640PD/json/2026-11-10/2026-11-25/esp) |

Las cifras C-107 a C-123 (precios y remuneraciones de referencia) están en cada tabla de la sección 2 y en la tabla de control del Plan.

## 2. Qué cuesta: las cuatro bolsas

### 2.1 Desarrollo hasta producción (una sola vez)

Equipo propuesto para 6 meses (fase 1: producción web + piloto en Lima; fase 2: Android). La dedicación y los meses son parámetros de diseño del equipo. El costo mensual es la **remuneración de una convocatoria CAS reciente de un puesto parecido**, tal como la dicen las bases.

| Rol | Dedicación | Meses | Costo mensual de referencia | Subtotal | Referencia |
|---|---|---|---|---|---|
| S-01 Líder técnico / arquitecto | 1,0 | 6 | S/ 8 500,00 | S/ 51 000,00 | C-113: Jefe(a) del Área de Informática, programa Jóvenes Productivos del MTPE, [CAS 020-2026](https://convocatoriasadm.jovenesproductivos.gob.pe/procesos/S202026.pdf), p. 3 |
| S-02 Desarrollador full-stack (Node/React) | 2,0 | 6 | S/ 6 235,81 | S/ 74 829,72 | C-114: Especialista en Programación Full Stack I, INDECI, [CAS 0035-2026](https://portal.indeci.gob.pe/wp-content/uploads/2026/02/Proceso-CAS-0035-2026-ESPECIALISTA-EN-PROGRAMACI%C3%93N-FULL-STACK-I.pdf), p. 3 |
| S-03 Desarrollador móvil (Capacitor/Android) | 1,0 | 3 | S/ 7 000,00 | S/ 21 000,00 | C-115: Especialista en Programación de Aplicaciones Móviles, JUNTOS (MIDIS), [CAS 155-2026](https://convocatoria.juntos.gob.pe/Convocatoria/DescargarArchivoBases/?id=2192), p. 3 |
| S-04 Diseño UX y accesibilidad | 0,5 | 6 | S/ 5 000,00 | S/ 15 000,00 | C-116: Especialista Diseñador UX/UI, INDECI, [CAS 0085-2025](https://portal.indeci.gob.pe/wp-content/uploads/2025/03/Proceso-CAS-0085-ANALISTA-DISE%C3%91ADOR-UXUI.pdf), p. 3 |
| S-05 QA y pruebas con usuarios | 0,5 | 6 | S/ 7 000,00 | S/ 21 000,00 | C-117: Especialista en Aseguramiento de la Calidad de Software, Migraciones, [CAS 084-2026](https://www.migraciones.gob.pe/Convocatorias%20Cas/Convocatorias%20Cas%202026/Codigos/CAS%20084-2026.pdf), p. 5 |
| S-06 Seguridad: prueba de penetración | servicio | — | — | S/ 61 000,00 | C-118: «Servicio de ethical hacking - EG 2026» de la ONPE, adjudicado en S/ 61 000 (valor referencial S/ 71 951,84), [registro del OECE](https://contratacionesabiertas.oece.gob.pe/api/v1/record/ocds-dgv273-seacev3-1183414) |
| Especialista en competencias (MTPE, contraparte) | 0,5 | 6 | personal del MTPE | no suma | — |
| **Total desarrollo** | | | | **S/ 243 829,72** | |

**Fórmula:** `Desarrollo = Σ (dedicación × meses × costo mensual del rol) + S-06`

**Lo que hay que saber de estos valores:**
- Son la remuneración bruta de cada convocatoria («incluye los montos y afiliaciones de ley»). **No incluyen el aporte del empleador a EsSalud.** Para CAS, SUNAT indica que la base de ese aporte tuvo un tope de 45 % de la UIT en 2020–2023 (C-123); la base de 2026 no se pudo confirmar en una norma, así que la calcula la Oficina de Recursos Humanos.
- Hay rangos: un Analista en Programación Full Stack de INDECI gana S/ 4 735,81 (CAS 0088-2026), y un Programador de TI de INDECOPI, entre S/ 8 000 y S/ 8 800 (2025). Ninguna de estas convocatorias pide Node/React, y la de JUNTOS dice «aplicaciones web y/o móviles», sin nombrar Android.
- La prueba de penetración depende mucho de qué se prueba: EsSalud pagó **S/ 380 000** por la de toda su infraestructura (C-119, [registro del OECE](https://contratacionesabiertas.oece.gob.pe/api/v1/record/ocds-dgv273-seacev3-1164857)). Para una sola aplicación, la referencia más cercana es la de la ONPE.
- Si el desarrollo se contrata a una empresa, el estudio de mercado fija el valor estimado. Con S/ 243 830, el desarrollo es unas 5,5 veces el tope de 8 UIT de los contratos menores (C-101), así que va por un procedimiento de selección.

### 2.2 Infraestructura (mensual)

Escenario B (nube pública) con **precios de lista de Azure, región Brasil Sur, pago por uso, Linux, en US$ y sin impuestos**, consultados el 25-11-2026. Se tomó un solo proveedor para tener un orden de magnitud. El estudio de mercado compara proveedores y considera la residencia de datos que fije el MTPE. La cantidad de cada componente es la del diseño (01_ARQUITECTURA.md). Un mes de uso continuo son 730 horas (365 × 24 / 12).

| Componente | Cantidad | Precio de lista | Por mes | Referencia |
|---|---|---|---|---|
| S-10 VM para la API (4 vCPU, 8 GB: Standard_F4s_v2) | 2 | 0,262 US$/h | US$ 382,52 | C-107: [precio](https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20'Virtual%20Machines'%20and%20armRegionName%20eq%20'brazilsouth'%20and%20armSkuName%20eq%20'Standard_F4s_v2'%20and%20priceType%20eq%20'Consumption') (fila Linux) y [tamaño](https://learn.microsoft.com/en-us/azure/virtual-machines/sizes/compute-optimized/fsv2-series) |
| S-11 Servidor con GPU para la IA (4 vCPU, 28 GB, 1 GPU T4: Standard_NC4as_T4_v3) | 1 | 0,894 US$/h | US$ 652,62 | C-108: [precio](https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20'Virtual%20Machines'%20and%20armRegionName%20eq%20'brazilsouth'%20and%20armSkuName%20eq%20'Standard_NC4as_T4_v3'%20and%20priceType%20eq%20'Consumption') (fila Linux) y [tamaño](https://learn.microsoft.com/en-us/azure/virtual-machines/sizes/gpu-accelerated/ncast4v3-series) |
| S-12 PostgreSQL gestionado (2 vCore + 100 GB) con una réplica del mismo tamaño | 2 | 0,24 US$/h + 0,2185 US$ por GB al mes | US$ 394,10 | C-109: [cómputo](https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20'Azure%20Database%20for%20PostgreSQL'%20and%20armRegionName%20eq%20'brazilsouth'%20and%20productName%20eq%20'Azure%20Database%20for%20PostgreSQL%20Flexible%20Server%20General%20Purpose%20Ddsv5%20Series%20Compute') (fila de 2 vCore) y [almacenamiento](https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20'Azure%20Database%20for%20PostgreSQL'%20and%20armRegionName%20eq%20'brazilsouth'%20and%20productName%20eq%20'Azure%20Database%20for%20PostgreSQL%20Flex%20Server%20Storage'%20and%20skuName%20eq%20'Storage') |
| S-13 WAF + balanceador (Application Gateway WAF v2, 1 unidad de capacidad) | 1 | 0,72 US$/h fijo + 0,0144 US$/h por unidad | US$ 536,11 | C-110: [precio](https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20'Application%20Gateway'%20and%20armRegionName%20eq%20'brazilsouth'%20and%20productName%20eq%20'Application%20Gateway%20WAF%20v2'). El certificado puede ser el del MTPE |
| S-14 Copias de seguridad (500 GB, almacenamiento frío) | 1 | 0,0177 US$ por GB al mes | US$ 8,85 | C-111: [precio](https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20'Storage'%20and%20armRegionName%20eq%20'brazilsouth'%20and%20productName%20eq%20'Blob%20Storage'%20and%20skuName%20eq%20'Cool%20LRS'%20and%20meterName%20eq%20'Cool%20LRS%20Data%20Stored') |
| S-15 Monitoreo y registros (hasta 5 GB al mes) | 1 | primeros 5 GB sin costo; luego 4,60 US$/GB | US$ 0,00 | C-112: [precio](https://prices.azure.com/api/retail/prices?$filter=serviceName%20eq%20'Log%20Analytics'%20and%20armRegionName%20eq%20'brazilsouth'%20and%20meterName%20eq%20'Analytics%20Logs%20Data%20Ingestion') |
| **Total infraestructura** | | | **US$ 1 974,20 = S/ 6 821** | con C-106 |
| **Sin el servidor con GPU** (piloto en modo `sin_ia`) | | | **US$ 1 321,58 = S/ 4 566** | |

**Fórmula:** `Infra/mes = 2×S-10 + S-11 + S-12 + S-13 + S-14 + S-15`

Son parámetros de diseño: que la réplica de la base sea del mismo tamaño, que el WAF use 1 unidad de capacidad y que los registros no pasen de 5 GB al mes. El piloto los mide.

**Dos escenarios para el estudio de mercado:**
- **A. Centro de datos del MTPE:** costo marginal = capacidad libre de OGETIC + la GPU (S-11) si no existe.
- **B. Nube pública contratada:** el de esta tabla, cotizado con el mismo dimensionamiento a los proveedores con región o presencia en el Perú.

### 2.3 Mensajería (variable)

Solo se paga por códigos de recuperación de cuenta: la app no manda publicidad.

**Fórmula:** `Mensajería/mes = cuentas activas × tasa de recuperación × (S-20 si es SMS | S-21 si es correo)`

- S-20: **US$ 0,2476 por SMS** a celulares del Perú (Claro, Entel, Movistar y otros), unos **S/ 0,86**; cada 1 000 códigos por SMS cuestan unos **S/ 855**. C-122: [lista de precios de Twilio para el Perú](https://www.twilio.com/en-us/sms/pricing/pe) («Pricing current as of November 2026»). La pasarela del Estado o otros proveedores pueden costar distinto.
- S-21: correo transaccional (≈ 0 si se usa el correo institucional del MTPE).
- La tasa de recuperación sale del piloto (métrica: códigos pedidos / cuentas activas). Por eso la mensajería no entra en el total de la sección 3.

### 2.4 Operación (mensual)

| Rol | Dedicación | Costo mensual de referencia | Por mes | Referencia |
|---|---|---|---|---|
| S-30 Soporte y mantenimiento (desarrollo) | 1,0 | S/ 7 264,19 | S/ 7 264,19 | C-120: Especialista Funcional en TI (incidencias de aplicativos y pases a producción), Migraciones, [CAS 388-2025](https://www.migraciones.gob.pe/Convocatorias%20Cas/Convocatorias%20Cas%202025/Codigos/CAS%20388-2025.pdf), p. 5 |
| S-31 Actualización de datos (estándares, vacantes, cursos) | 0,25 | S/ 8 000,00 | S/ 2 000,00 | C-121: Especialista de Datos, Migraciones, [CAS 153-2026](https://www.migraciones.gob.pe/Convocatorias%20Cas/Convocatorias%20Cas%202026/Codigos/CAS%20153-2026.pdf), p. 5 |
| Verificadores de empresas (MTPE) | según demanda | personal del MTPE | no suma | — |
| **Total operación** | | | **S/ 9 264,19** | |

Para S-31 se tomó un puesto de especialista; un asistente de análisis de datos de la misma entidad gana S/ 3 000 (CAS 151-2026).

## 3. Total y costo por persona atendida

```
Costo año 1 = Desarrollo + 12 × (Infra/mes + Mensajería/mes + Operación/mes)
Costo por persona = Costo año 1 / personas con pasaporte en el año
```

Con los valores de referencia y sin la mensajería, que depende del piloto:

| Escenario | Cálculo | Año 1 |
|---|---|---|
| Con el servidor con GPU (IA local con QVAC) | S/ 243 830 + 12 × (S/ 6 821 + S/ 9 264) | **S/ 436 850** |
| Sin el servidor con GPU (modo `sin_ia`) | S/ 243 830 + 12 × (S/ 4 566 + S/ 9 264) | **S/ 409 793** |

No incluye el aporte a EsSalud de los puestos CAS (sección 2.1), los impuestos de la nube ni la mensajería. El panel `#/mtpe` ya cuenta pasaportes, cuentas, empresas verificadas, avisos y postulaciones: con eso el MTPE mide el costo por persona y por postulación desde el piloto.

## 4. Lo que **no** cuesta (por diseño)

- **IA sin pago por uso:** los modelos corren en el servidor (C-104). No hay factura por token ni datos que salgan a un tercero.
- **Interoperabilidad y padrón SUNAT:** PIDE gratuita (C-102) y padrón público (C-103).
- **Estándares, perfiles, cursos y centros:** ya los produce el MTPE (matriz, CAPACITA-T, Certifícate).
- **Software libre:** todas las dependencias son de licencia permisiva; no hay licencias por usuario.
- **Sin cuenta obligatoria:** la persona no necesita correo ni SMS para usar la app; la mensajería escala con quien elige crear cuenta.

## 5. Ruta de contratación (Ley 32069)

1. Requerimiento del área usuaria (Dirección de Normalización y Certificación de Competencias Laborales / DGPE) con este documento como base técnica.
2. Estudio de mercado de la Oficina de Abastecimiento: reemplaza los valores de referencia S-01…S-31 por cotizaciones.
3. Si el valor estimado de un componente es ≤ 8 UIT (C-101), contrato menor bajo supervisión del OECE; si es mayor, el procedimiento que corresponda según la ley y su reglamento vigente. Con los valores de referencia, el desarrollo (S/ 243 830) y la prueba de penetración (S/ 61 000) pasan ese tope.
4. Programación en el Plan Anual de Contrataciones y certificación presupuestal.
5. Alternativa sin contratar desarrollo: **convenio con la Universidad de Lima** para un piloto con el equipo actual, y el MTPE pone la infraestructura.

## 6. Piloto recomendado (mínimo costo)

| Elemento | Decisión |
|---|---|
| Alcance | Lima Metropolitana, las 5 ocupaciones del MTPE, 3 meses |
| IA | `sin_ia` o un solo servidor con GPU en el centro de datos del MTPE |
| Mensajería | Correo institucional; SMS solo si la medición lo justifica |
| Verificación de empresas | 1 verificador del MTPE a tiempo parcial con el panel `#/mtpe` |
| Metas medibles | Pasaportes creados, tareas confirmadas por persona, postulaciones, empresas verificadas, satisfacción (encuesta) |

**Orden de magnitud:** con el prototipo actual (sin desarrollo nuevo ni prueba de penetración), en nube pública y sin GPU, son unos **S/ 41 491** en 3 meses: 3 × (S/ 4 566 de infraestructura + S/ 9 264 de operación). Con la infraestructura del MTPE (escenario A), queda sobre todo la operación.

## 7. Lo que no se pudo verificar

- La base del aporte a EsSalud de los trabajadores CAS en 2026 (sección 2.1).
- Una convocatoria CAS que pida Android o Node/React explícitamente: se usaron los puestos más parecidos.
- El volumen real de SMS, registros y unidades de capacidad del WAF: los mide el piloto.
- Precios de nube con región en el Perú: se usó Azure Brasil Sur como referencia.
