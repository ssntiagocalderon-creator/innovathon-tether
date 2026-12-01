---
name: chatbot-whatsapp
description: Reglas para diseñar, construir y probar a Puri, el chatbot de PURICHAMBA por WhatsApp (Cloud API de Meta o Twilio). Usar al tocar api/src/whatsapp.js, api/src/meta.js, las rutas rutas/whatsapp*.js, los textos que dice Puri, o al agregar un canal de chat nuevo.
---

# Chatbot de WhatsApp (Puri)

Puri hace por chat el mismo recorrido que la web: ocupación → qué sabe hacer (texto o nota de voz) → confirmar tareas →
trabajos a los que puede pasar + enlace al mapa (`#/m/<perfil>`). **El bot no tiene lógica de negocio propia:** llama a la
misma API que la web (`app.inject`). Si una regla cambia en la web, cambia en el chat.

## Arquitectura (no romperla)
- `src/whatsapp.js`: conversación pura (`crearBot`), independiente del canal. Recibe `llamar`, `enviar`, `audioATexto`.
  Se prueba sin red en `test/whatsapp.test.js`: cada texto nuevo de Puri va con su prueba.
- Un archivo por canal: `rutas/whatsapp.js` (Twilio, TwiML) y `rutas/whatsapp-meta.js` + `src/meta.js` (Cloud API).
  Un canal sin sus variables en `.env` no se registra.
- `enviar(para, desde, texto, opciones)`: `opciones = { boton, filas: [{ id, titulo }] }`. Meta las muestra como
  botones (≤ 3) o lista (≤ 10); Twilio las ignora porque el texto ya trae los números. **El texto siempre debe
  funcionar solo**: la persona puede responder escribiendo el número o con voz.

## Diseño de la conversación (sector público, personas con poca práctica digital)
1. **Un mensaje = una idea y una pregunta.** Máximo ~600 caracteres por mensaje; el cuerpo interactivo de Meta admite 1024.
2. **Siempre decir en qué paso va** ("Paso 2 de 3") y cómo salir: "Escribe *hola* para empezar de nuevo".
3. **Toda pregunta acepta número, palabra y nota de voz.** Las palabras se leen con `leerRespuesta` (sí, a veces, no sé…).
4. **Nunca dejar a la persona sin respuesta:** ante un error, mensaje amable y cómo seguir. Ante algo no entendido, repetir las opciones.
5. **Honestidad (igual que la web):** el porcentaje no es probabilidad; nada es una certificación; la IA propone y la persona confirma; "Prototipo de concurso: no es un servicio oficial del MTPE" en el primer mensaje.
6. **Español sencillo, de tú, sin siglas sin explicar.** Emojis solo como apoyo (1 por mensaje como máximo), nunca en lugar de palabras.
7. **Ficticios marcados:** personas o empresas de ejemplo llevan "(ficticia)".

## Privacidad (Ley 29733, Plan R9)
- El número **no se guarda en la base**. La sesión vive en memoria y se borra a los 30 min sin mensajes.
- En el registro, el número va enmascarado (`…1234`). Nunca registrar el texto de la persona.
- El audio se transcribe en memoria y se descarta, pero **pasa por Meta o Twilio**: el primer mensaje lo avisa.
- Los enlaces llevan el id del perfil (UUID): solo a la persona que hizo el recorrido.

## Seguridad
- Cada pedido de webhook se valida: Meta con `X-Hub-Signature-256` (HMAC-SHA256 del cuerpo crudo con el App Secret),
  Twilio con `X-Twilio-Signature`. Sin firma válida: 403. La verificación GET de Meta exige `META_VERIFY_TOKEN`.
- Los webhooks no pasan por la clave de la demo (`acceso.js`) porque Meta/Twilio no pueden escribirla: los protege la firma.
- Tokens y secretos solo en `.env`; nunca en git, en el registro ni en mensajes.
- Meta reintenta webhooks: responder 200 enseguida, atender después, y descartar ids de mensaje repetidos.

## Límites de los canales (aprendidos)
- **Twilio de prueba (número +1 737…):** solo deja enviar plantillas aprobadas (21654) e ignora TwiML (12300). No sirve
  para conversar sin pagar. Con cuenta pagada, el sandbox clásico acepta TwiML.
- **Meta Cloud API, número de prueba:** gratis; hasta 5 números destinatarios registrados en el panel; texto libre solo
  dentro de las 24 h desde el último mensaje de la persona (en la demo siempre escribe ella primero). El token temporal
  dura 24 h: para la demo del jurado, usar un token de usuario del sistema.

## Cómo probar
1. `npm test` en `app/api` (conversación completa con API y canal falsos).
2. Webhook firmado contra el enlace de ngrok (scripts de prueba que calculan la firma con el secreto del `.env`).
3. Celular real registrado: recorrido completo por texto, una respuesta por nota de voz, "hola" a mitad de camino,
   un mensaje con foto (debe decir que solo entiende texto y voz), y abrir el enlace del mapa en el celular.

## Referencias
`C:\Center\Work\Projects\Ulima\INNOVATHON\referencias-chatbot\README.md` (ejemplos oficiales de Meta y enlaces a la documentación).
