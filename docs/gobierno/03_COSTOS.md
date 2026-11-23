# 03 · Planteamiento de costos para el MTPE

> Versión 1.0 · 23-11-2026. **Regla del equipo: ninguna cifra sin fuente.** Aquí hay dos tipos de números:
> - **Cifras con fuente** (código `C-xx` del Plan): se pueden abrir y comprobar.
> - **Supuestos `S-xx`**: no son precios, son la base de cálculo para que la Oficina de Abastecimiento del MTPE haga su **estudio de mercado** (obligatorio por la Ley 32069). Cada supuesto dice qué se cotiza y cómo se reemplaza.
> La hoja de cálculo es la fórmula: cambiar un supuesto cambia el total.

## 1. Cifras de referencia con fuente

| Código | Dato | Valor | Fuente |
|---|---|---|---|
| C-100 | UIT 2026 | S/ 5 500 | [DS 301-2025-EF, El Peruano](https://busquedas.elperuano.pe/dispositivo/NL/2469116-1) |
| C-101 | Contratos menores: hasta 8 UIT (S/ 44 000 en 2026) | 8 × C-100 | [OECE, contratos menores](https://www.gob.pe/institucion/oece/pages/70088-gestionar-contratos-menores) |
| C-102 | PIDE: las entidades publican y consumen datos de forma gratuita | S/ 0 por consulta | [Ficha PIDE](https://www.gob.pe/741-plataforma-de-interoperabilidad-del-estado-pide) y norma citada en ella **(por verificar el texto exacto)** |
| C-103 | Padrón reducido del RUC: descarga pública | S/ 0 | [SUNAT](https://orientacion.sunat.gob.pe/padron-reducido-del-ruc-para-descarga) |
| C-104 | Modelos de IA de QVAC: se descargan y corren en el propio servidor, sin pago por consulta | S/ 0 por consulta | [Documentación QVAC](https://docs.qvac.tether.io) (Plan, sección 12) |

## 2. Qué cuesta: las cuatro bolsas

### 2.1 Desarrollo hasta producción (una sola vez)

Equipo propuesto para 6 meses (fase 1: producción web + piloto en Lima; fase 2: Android).

| Rol | Dedicación | Meses | Supuesto de costo mensual |
|---|---|---|---|
| Líder técnico / arquitecto | 1,0 | 6 | S-01 |
| Desarrollador full-stack (Node/React) | 2,0 | 6 | S-02 |
| Desarrollador móvil (Capacitor/Android) | 1,0 | 3 | S-03 |
| Diseño UX y accesibilidad | 0,5 | 6 | S-04 |
| QA y pruebas con usuarios | 0,5 | 6 | S-05 |
| Seguridad (pentest + SGSI) | servicio | — | S-06 (servicio cerrado) |
| Especialista en competencias (MTPE, contraparte) | 0,5 | 6 | personal del MTPE: no suma |

**Fórmula:** `Desarrollo = Σ (dedicación × meses × costo mensual del rol) + S-06`

**Cómo reemplazar S-01…S-05:** cotizar a 3 proveedores o usar las escalas CAS del MTPE si el equipo es interno. Si el desarrollo se contrata a una empresa, el estudio de mercado fija el valor estimado y define si es un procedimiento de selección o no.

### 2.2 Infraestructura (mensual)

| Componente | Cantidad | Supuesto | Nota |
|---|---|---|---|
| VM para la API (4 vCPU, 8 GB) | 2 | S-10 c/u | Réplicas detrás del balanceador |
| Servidor con GPU para la IA (QVAC) | 1 | S-11 | Lo más caro; alternativa: modo `sin_ia` en el piloto y GPU en la escala |
| PostgreSQL gestionado con réplica (100 GB) | 1 | S-12 | O en el centro de datos del MTPE |
| WAF + balanceador + certificado | 1 | S-13 | Puede ser el del MTPE |
| Copias de seguridad (500 GB) | 1 | S-14 | Cifradas, fuera del sitio |
| Monitoreo y registros | 1 | S-15 | |

**Fórmula:** `Infra/mes = 2×S-10 + S-11 + S-12 + S-13 + S-14 + S-15`

**Dos escenarios para el estudio de mercado:**
- **A. Centro de datos del MTPE:** costo marginal = capacidad libre de OGETIC + la GPU (S-11) si no existe.
- **B. Nube pública contratada:** cotizar con el mismo dimensionamiento a los proveedores con región o presencia en el Perú; considerar la residencia de datos que fije el MTPE.

### 2.3 Mensajería (variable)

Solo se paga por códigos de recuperación de cuenta: la app no manda publicidad.

**Fórmula:** `Mensajería/mes = cuentas activas × tasa de recuperación × (S-20 si es SMS | S-21 si es correo)`

- S-20: precio por SMS enviado a celulares del Perú (cotizar con la pasarela del Estado o 3 proveedores).
- S-21: correo transaccional (≈ 0 si se usa el correo institucional del MTPE).
- La tasa de recuperación sale del piloto (métrica: códigos pedidos / cuentas activas).

### 2.4 Operación (mensual)

| Rol | Dedicación | Supuesto |
|---|---|---|
| Soporte y mantenimiento (desarrollo) | 1,0 | S-30 |
| Verificadores de empresas (MTPE) | según demanda | personal del MTPE |
| Actualización de datos (estándares, vacantes, cursos) | 0,25 | S-31 |

## 3. Total y costo por persona atendida

```
Costo año 1 = Desarrollo + 12 × (Infra/mes + Mensajería/mes + Operación/mes)
Costo por persona = Costo año 1 / personas con pasaporte en el año
```

El panel `#/mtpe` ya cuenta pasaportes, cuentas, empresas verificadas, avisos y postulaciones: con eso el MTPE mide el costo por persona y por postulación desde el piloto.

## 4. Lo que **no** cuesta (por diseño)

- **IA sin pago por uso:** los modelos corren en el servidor (C-104). No hay factura por token ni datos que salgan a un tercero.
- **Interoperabilidad y padrón SUNAT:** PIDE gratuita (C-102) y padrón público (C-103).
- **Estándares, perfiles, cursos y centros:** ya los produce el MTPE (matriz, CAPACITA-T, Certifícate).
- **Software libre:** todas las dependencias son de licencia permisiva; no hay licencias por usuario.
- **Sin cuenta obligatoria:** la persona no necesita correo ni SMS para usar la app; la mensajería escala con quien elige crear cuenta.

## 5. Ruta de contratación (Ley 32069)

1. Requerimiento del área usuaria (Dirección de Normalización y Certificación de Competencias Laborales / DGPE) con este documento como base técnica.
2. Estudio de mercado de la Oficina de Abastecimiento: reemplaza S-01…S-31 por cotizaciones.
3. Si el valor estimado de un componente es ≤ 8 UIT (C-101), contrato menor bajo supervisión del OECE; si es mayor, el procedimiento que corresponda según la ley y su reglamento vigente.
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
