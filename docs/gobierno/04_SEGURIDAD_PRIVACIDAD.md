# 04 · Seguridad de la información y evaluación de impacto en datos personales

> Versión 1.0 · 23-11-2026. Borrador del equipo para el Oficial de Seguridad Digital y el Oficial de Datos Personales del MTPE.

## 1. Evaluación de impacto en la protección de datos (borrador)

| Pregunta | Respuesta |
|---|---|
| ¿Qué datos personales? | Celular o correo, nombre opcional, relato del trabajo, tareas confirmadas, contacto al postular. Ningún dato sensible por diseño (sin salud, sin DNI, sin biometría; el audio no se guarda) |
| ¿De cuántas personas? | Piloto: miles; escala nacional: cientos de miles (a medir) |
| ¿Población vulnerable? | Sí: personas con baja alfabetización digital, desempleadas o en empleo informal → lenguaje simple, sin obligación de cuenta, sin DNI |
| ¿Decisiones automatizadas? | No. La IA propone; la persona confirma; la empresa decide contratar |
| ¿Transferencias a terceros? | Solo a la empresa a la que la persona decide postular, y solo lo que ella deja. Ninguna transferencia internacional con `IA_MODO=qvac` y la IA en el servidor del MTPE |
| Riesgo principal | Filtración de la base (contactos y relatos) |
| Riesgo secundario | Empresas falsas que capten personas → verificación MTPE (D-080) y solo empleo formal (D-068) |
| Riesgo de la IA | Propuestas erróneas o sesgadas → confirmación humana, cita textual, evaluación de sesgos en el piloto |

### Matriz de riesgos

| Riesgo | Prob. | Impacto | Medida implementada | Medida pendiente |
|---|---|---|---|---|
| Robo de credenciales por fuerza bruta | Media | Alto | Bloqueo tras 5 fallos, límites por IP, scrypt | WAF con límites globales |
| Robo de la base de datos | Baja | Alto | Claves, sesiones y códigos solo como hash | Cifrado en reposo, red privada, mínimo privilegio en la BD |
| Secuestro de cuenta por SIM-swap o correo comprometido | Baja | Medio | Código de un solo uso, 15 min, 5 intentos; cierra todas las sesiones | Aviso al otro canal cuando se cambia la clave |
| Enumeración de cuentas | Media | Bajo | Mismo mensaje y mismo tiempo exista o no la cuenta | — |
| Empresa falsa o informal | Media | Alto | Verificación humana con evidencia SUNAT; rechazada no publica | Consulta PIDE en línea |
| CSRF / XSS | Baja | Medio | Cookie SameSite=Strict + HttpOnly; React escapa el contenido | CSP y HSTS en el proxy |
| Abuso del panel MTPE | Baja | Alto | Roles, auditoría de cada decisión | Doble factor para verificadores; revisión periódica de accesos |
| Fuga del relato a un tercero | Baja | Alto | IA local (QVAC) | Prohibir `PROPUESTAS=tether` en producción (control de configuración) |

## 2. Controles NTP-ISO/IEC 27001 (Anexo A) que ya cubre el código

| Control | Qué hace la app |
|---|---|
| 5.15 Control de acceso / 8.2 Derechos de acceso privilegiado | Roles `persona`, `verificador`, `admin`; rutas del panel con `requerir(rol)` |
| 5.17 Información de autenticación | scrypt con sal; política de clave; bloqueo; recuperación segura |
| 5.34 Privacidad y protección de datos personales | Minimización, consentimiento, descarga y borrado (ARCO) |
| 8.5 Autenticación segura | Sesiones con cookie HttpOnly/SameSite/Secure, caducidad, cierre de todas al cambiar la clave |
| 8.15 Registro (logging) | Bitácora `auditoria`; registros de Fastify sin contenido personal |
| 8.24 Uso de criptografía | Tokens de 256 bits; SHA-256 para tokens y códigos; timing-safe |
| 8.25–8.29 Desarrollo seguro y pruebas | Pruebas automáticas (`npm test`); prueba de punta a punta del flujo de cuentas |

Pendientes del MTPE: 5.23 (servicios en la nube), 8.13 (copias de seguridad), 8.16 (monitoreo), 8.20–8.22 (seguridad de red), 5.24–5.28 (gestión de incidentes y notificación a la ANPD).

## 3. Pruebas de seguridad antes de salir a producción

1. Pentest externo (caja gris) del dominio de producción, incluido el panel MTPE.
2. Revisión de dependencias (`npm audit`) en cada versión; sin vulnerabilidades altas abiertas.
3. Prueba de restauración de copias de seguridad.
4. Revisión de configuración: `COOKIE_SEGURA=si`, `NOTIFICADOR=webhook`, `IA_MODO=qvac` con IA local, `ACCESO_CLAVE` vacía (la cuenta reemplaza a la clave de la demo), `SOLO_EMPRESAS_VERIFICADAS=si`.
5. Auditoría de accesibilidad WCAG 2.2 AA con lectores de pantalla en Android.
