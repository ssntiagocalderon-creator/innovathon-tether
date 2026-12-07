# 07 · Explicación técnica del funcionamiento de la app

> Versión 1.0 · 23-11-2026. Para el equipo técnico del MTPE (OGETIC). El detalle de cada decisión está en `PLAN_DE_PROYECTO.md` (códigos D-xxx).

## 1. El recorrido de una persona, por dentro

```mermaid
sequenceDiagram
  participant P as Persona (celular)
  participant W as Web
  participant A as API
  participant I as IA local (QVAC)
  participant B as Base de datos
  P->>W: Elige "Cajero de tienda" y cuenta lo que hace (texto o voz)
  W->>A: POST /api/voz (audio PCM 16 kHz) [opcional]
  A->>I: Parakeet transcribe en memoria (el audio no se guarda)
  W->>A: POST /api/perfiles {ocupación, relato, región}
  A->>I: Proponer tareas del perfil oficial (Qwen3 con JSON Schema o Laya)
  I-->>A: Tareas + frase textual que lo respalda
  A->>A: Descarta códigos fuera de la lista y citas que no están en el texto
  A->>B: Guarda perfil y preguntas
  A-->>W: Hasta 5 preguntas
  P->>W: Responde Sí / A veces / No / No estoy seguro
  W->>A: PUT /api/perfiles/:id/respuestas
  W->>A: GET /api/perfiles/:id/transiciones
  A->>A: Fórmula fija: tareas del destino que ya hace / tareas del destino
  A-->>W: "Cajero de banco: 2 de 3 tareas · 67 %"
```

## 2. De dónde salen las tareas

1. **Matriz de Estándares de Competencia Laboral del MTPE** (04-09-2026): 449 estándares (`datos/procesados/`).
2. **Perfiles ocupacionales del MTPE**: cada estándar se divide en tareas (elementos de competencia) en `app/datos/tareas.csv`. La app cuenta tareas, no estándares (D-058): cobrar en una tienda no es lo mismo que operar la caja de un banco.
3. **Perfil referencial** (D-078): auxiliar administrativo no tiene perfil del MTPE; se usan las tareas del grupo 4417 del CNO 2015 (INEI), con su fuente en cada tarea.

## 3. Cómo se decide "ya la haces"

- Una tarea del destino cuenta si la persona confirmó **la misma** tarea o una **equivalente validada a mano** por el equipo (`app/datos/pares_marcados.csv`, `equivalencias.csv`). Ningún umbral de IA cuenta por sí solo (D-057).
- El porcentaje es `tareas que ya haces / tareas del puesto de entrada del destino`, con pesos iguales (D-052). **La IA nunca da el porcentaje.**

## 4. Qué hace la IA y qué no

| Paso | Modelo (QVAC, local) | Quién decide |
|---|---|---|
| Voz a texto | Parakeet TDT 0.6B (WER 5,1 % y 4,3 % en las pruebas, C-26) | La persona corrige el texto |
| Proponer tareas | Qwen3 (JSON Schema) o Laya (modelo de decisión) | La persona confirma cada una |
| ¿Dos tareas son la misma? | Laya o EmbeddingGemma | El equipo valida; la IA solo sugiere |
| Explicar la transición | Plantilla o Qwen3 | Reformula los mismos datos |

## 5. Cuentas y sesiones (nuevo)

- `POST /api/cuentas` crea la cuenta (celular o correo + clave + consentimiento) y abre sesión.
- `POST /api/sesion` entra; `DELETE /api/sesion` sale. La sesión vive en la cookie `__session` (el único nombre que deja pasar Firebase Hosting, D-088; HttpOnly, SameSite=Strict, Path=/api).
- `GET/PUT /api/cuentas/yo`, `PUT /api/cuentas/yo/clave`, `GET /api/cuentas/yo/datos`, `DELETE /api/cuentas/yo`.
- `POST /api/recuperacion` y `POST /api/recuperacion/confirmar`: código de un solo uso.
- Un hook de Fastify (`sesion.js`) pone `req.usuario` en cada pedido; `requerir('verificador','admin')` protege el panel.

## 6. Empresas y verificación (nuevo)

1. La empresa se registra con RUC: se valida el dígito verificador (módulo 11 de SUNAT) y, si el padrón está cargado, se guarda lo que dice SUNAT como evidencia.
2. Queda `pendiente`. Un verificador del MTPE la ve en `#/mtpe` con el estado y la condición del padrón y la verifica o rechaza (con motivo).
3. Verificada: sus avisos muestran el sello; con `SOLO_EMPRESAS_VERIFICADAS=si` solo esas se muestran. Rechazada: no publica y sus avisos se ocultan.
4. Cada decisión queda en `auditoria`.

## 7. API completa

| Método y ruta | Para qué |
|---|---|
| `GET /api/salud` | Estado de la base y de la IA |
| `GET /api/config` | URL pública para el QR |
| `GET /api/ocupaciones[?origen=true]`, `GET /api/ocupaciones/:id` | Ocupaciones y sus tareas |
| `POST /api/perfiles`, `POST /api/perfiles/:id/mas`, `PUT /api/perfiles/:id/respuestas` | Crear el pasaporte y confirmar tareas |
| `GET /api/perfiles/:id/transiciones[/:destino]` | Mapa y detalle con lo confirmado |
| `GET /api/transiciones?origen=`, `GET /api/transiciones/:o/:d`, `POST …/explicar` | Mapa sin perfil |
| `POST /api/perfiles/:id/compartir`, `GET /api/pasaporte/:token` | Pasaporte de solo lectura (y su QR) |
| `GET /api/vacantes`, `GET /api/avisos`, `POST /api/avisos/:id/postular` | Empleos |
| `POST /api/voz` | Voz a texto |
| `POST /api/empresas`, `GET /api/empresas/:token`, `POST /api/empresas/:token/avisos`, `GET …/postulantes` | Lado de la empresa |
| Cuentas: ver §5 | |
| `GET /api/admin/empresas?estado=`, `POST /api/admin/empresas/:id/verificacion`, `GET /api/admin/resumen`, `GET /api/admin/auditoria` | Panel MTPE |
