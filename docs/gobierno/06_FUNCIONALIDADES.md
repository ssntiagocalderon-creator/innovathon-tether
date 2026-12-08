# 06 · Funcionalidades de la app (con capturas)

> Capturas tomadas el 23-11-2026 de la app corriendo en modo `sin_ia` (reglas, sin descargar modelos), en un celular de 390 px de ancho. Todas las personas y empresas son **ficticias**. Las capturas 07, 11 y 12 se rehicieron el 25-11-2026: la empresa ficticia usaba el RUC de una empresa real y los QR apuntaban a una dirección local. Ahora los RUC son inventados y la dirección es `https://purichamba.example`, un nombre reservado para ejemplos; el MTPE pone la suya con `URL_PUBLICA`. Para rehacerlas: ver §4.

## 1. Lo que ya estaba

### Registrar experiencia laboral

| Paso | Captura |
|---|---|
| **1. ¿A qué te dedicas?** Las 5 ocupaciones del MTPE. Auxiliar administrativo ya está habilitado con su perfil referencial (D-078). Región con lista o GPS. | ![Inicio](capturas/01_inicio_ocupacion.png) |
| **2. ¿Qué sabes hacer?** La persona escribe o habla («Prefiero hablar», voz a texto local con Parakeet). | ![Registrar experiencia](capturas/02_registrar_experiencia.png) |
| **3. Confirma tus tareas.** La IA propone con la frase textual que lo respalda; la persona responde Sí / A veces / No / No estoy seguro. Nada viene marcado. | ![Confirmar tareas](capturas/03_confirmar_tareas.png) |

### Recibir resultados y afinidad con otros perfiles

| Paso | Captura |
|---|---|
| **4. Mapa de afinidad.** A qué otros trabajos puede pasar, con «Tienes 2 de 3 tareas · 67 %» (fórmula fija, D-052). | ![Mapa](capturas/04_mapa_afinidad.png) |
| **5. Detalle.** Lo que ya hace, lo que le falta, el curso gratuito, dónde certificarse, vacantes reales y avisos de empresas. | ![Detalle](capturas/05_detalle_transicion.png) |

## 2. Lo nuevo (lo que faltaba)

| Funcionalidad | Qué hace | Captura |
|---|---|---|
| **Crear cuenta** (D-077) | Con celular **o** correo, una clave y el aviso de privacidad. El pasaporte que acaba de hacer pasa a su cuenta. Opcional: la app sigue funcionando sin cuenta. | ![Crear cuenta](capturas/06_crear_cuenta.png) |
| **Perfil de usuario** con correo y teléfono (D-077) | Mis pasaportes, QR del pasaporte para el empleador, editar nombre/celular/correo, cambiar clave, descargar mis datos y borrar mi cuenta. | ![Mi cuenta](capturas/07_mi_cuenta_perfil.png) |
| **Login** (D-077) | Un solo campo «correo o celular». Bloqueo tras 5 intentos. | ![Login](capturas/08_login.png) |
| **Recuperación de cuenta** (D-079) | Código de 6 números por SMS o correo, 15 minutos. En la captura, modo demostración (el código se ve en pantalla; en producción llega por SMS). | ![Recuperar](capturas/09_recuperar_cuenta.png) |
| **Perfil oficial de auxiliar administrativo** (D-078) | La matriz del MTPE no tiene ese perfil. Usamos las 5 tareas oficiales del grupo 4417 del CNO 2015 (INEI), que lista «Auxiliar administrativo», marcadas como perfil referencial no certificable. | ver captura 1 |
| **Cuenta oficial del MTPE y verificación de empresas** (D-080) | Las empresas se registran con RUC; un verificador del MTPE las aprueba o rechaza con la evidencia de SUNAT (padrón reducido o consulta RUC). Cifras agregadas sin datos personales. Todo queda en auditoría. | ![Panel MTPE](capturas/11_panel_mtpe_verificacion.png) |
| Registro de empresas | El formulario de la empresa (ya existía) ahora entra a la cola de verificación. | ![Empresa](capturas/10_empresa_registro.png) |
| **QR que dirige a la app** (D-081) | Pantalla `#/qr` lista para imprimir como afiche; `npm run qr -- <url>` genera el QR en SVG y PNG de alta resolución para imprenta. | ![QR](capturas/12_qr_app.png) |
| **Programa de certificación** (D-082) | Los tres niveles de respaldo y dónde certificarse ([05](05_PROGRAMA_CERTIFICACION.md)). | ![Certificación](capturas/13_programa_certificacion.png) |
| Aviso de privacidad | En lenguaje simple, borrador para el MTPE ([02](02_MARCO_LEGAL.md)). | ![Privacidad](capturas/14_aviso_privacidad.png) |

## 3. Cómo se probó

- `npm test` en `app/api`: 48 pruebas, incluidas las nuevas de claves, celulares, correos, límite de intentos, cookies y padrón SUNAT.
- Prueba de punta a punta (31 pasos) contra la API con una base de prueba aparte: crear cuenta, vincular pasaporte, rechazar duplicados, entrar y salir, recuperar con código (incluye código errado y reusado), panel MTPE con permisos, verificar empresa, auditoría, descarga de datos y borrado de cuenta en cascada.

## 4. Rehacer las capturas

Con la app corriendo (`npm run demo` en `app/api`, con `NOTIFICADOR=demo` para ver el código de recuperación) y una cuenta MTPE creada con `npm run cuenta:mtpe`, el agente `qa-accesibilidad` de `.claude/agents/` sabe recorrer las pantallas y volver a tomarlas.

Las capturas 07, 11 y 12 también se pueden rehacer sin el agente con `capturas/rehacer_07_11_12.mjs` (Chrome sin ventana con `playwright-core`); el archivo explica cómo.
