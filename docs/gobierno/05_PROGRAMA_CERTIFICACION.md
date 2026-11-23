# 05 · Programa de certificación: aprender del modelo chileno (ChileValora)

> Versión 1.0 · 23-11-2026 · D-082. Propuesta para el MTPE.

## 1. Qué hace Chile

ChileValora es la Comisión del Sistema Nacional de Certificación de Competencias Laborales, creada por la **Ley 20.267 (2008)**. Reconoce formalmente lo que las personas aprendieron trabajando, con estos rasgos:

- **Tripartito:** los estándares (perfiles ocupacionales) se construyen con empresas, trabajadores y Estado.
- **Centros acreditados** evalúan a la persona en su puesto o en una simulación y emiten el certificado.
- **Registro público** de personas certificadas, consultable por nombre, RUN o sector ([ChileAtiende](https://www.chileatiende.gob.cl/fichas/43923-registro-de-personas-certificadas-por-chilevalora)).
- **Llega a quien más lo necesita:** entre 2023 y abril de 2024, el 55 % de las certificaciones fue para personas con educación media completa o menos ([Diario Financiero](https://www.df.cl/economia-y-politica/laboral-personas/trabajadores-certificados-por-chilevalora-seran-reconocidos-por-la)) **(por verificar en el informe oficial)**.
- Publica informes periódicos de personas certificadas ([informe a abril de 2025](https://chilevalora.gob.cl/wp-content/uploads/2025/06/INFORME_PERSONAS_CERTIFICADAS-a-abril-2025.pdf)).

## 2. Qué ya tiene el Perú

El MTPE ya tiene las piezas del lado de la oferta:

| Pieza | En el Perú | Fuente en el repo |
|---|---|---|
| Estándares de competencia | 449 estándares en 192 perfiles ocupacionales | `datos/procesados/mtpe_estandares_competencia.json` (Plan, C-71) |
| Centros autorizados | Listado 2021–2026 al 16-09-2026 | `datos/fuentes/mtpe_centros/` |
| Formación gratuita | CAPACITA-T | `app/datos/cursos.csv` |

**Lo que falta es la puerta de entrada:** que la persona sepa que lo que hace tiene nombre oficial y se puede certificar. Eso es PURICHAMBA.

## 3. Propuesta: tres niveles de respaldo del pasaporte

| Nivel | Quién lo da | En la app | Estado |
|---|---|---|---|
| 1. Declarado | La persona confirma tarea por tarea | Pasaporte actual, con aviso "no es una certificación" | **Implementado** |
| 2. Respaldado | Un empleador verificado o un Centro de Empleo confirma las tareas | Botón "Confirmo que hace estas tareas" para empresas verificadas (D-080) | Propuesto |
| 3. Certificado | Centro de certificación autorizado por el MTPE | El pasaporte muestra el sello y enlaza al registro oficial | Propuesto: requiere registro público de certificados del MTPE (consulta por PIDE) |

La app ya lleva a la persona del nivel 1 al 3: en el detalle de cada transición muestra el curso gratuito y el centro autorizado en Lima para la tarea que falta (D-058), y la pantalla `#/certificacion` explica la ruta.

## 4. Cómo se mediría (como lo hace ChileValora)

| Indicador | De dónde sale |
|---|---|
| Personas con pasaporte declarado | Panel `#/mtpe` |
| Personas que abren la ruta de certificación | Evento de la pantalla `#/certificacion` (por agregar, anónimo) |
| Personas certificadas que llegaron desde la app | Cruce con el registro del MTPE (con consentimiento) |
| Postulaciones a empleos formales | Panel `#/mtpe` |

## 5. Pedido al MTPE

1. Abrir por PIDE la consulta del registro de certificados para mostrar el nivel 3.
2. Aprobar el perfil ocupacional de **auxiliar administrativo**: hoy la app usa un perfil referencial del CNO 2015 del INEI (D-078) porque la matriz no lo tiene.
3. Definir con los centros autorizados un costo social o gratuidad para quienes lleguen desde la app.
