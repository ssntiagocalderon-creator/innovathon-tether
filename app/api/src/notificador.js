// Envío de códigos de recuperación por correo o SMS (D-079).
//   NOTIFICADOR=consola  (por defecto) guarda el mensaje en la tabla mensajes_salientes y lo imprime en el registro.
//   NOTIFICADOR=demo     igual que consola y, además, la API devuelve el código en la respuesta para mostrarlo en
//                        pantalla durante una demostración. NUNCA en producción.
//   NOTIFICADOR=webhook  hace POST JSON {canal, destino, asunto, cuerpo} a NOTIFICADOR_URL con NOTIFICADOR_TOKEN.
//                        Es el punto de integración con la pasarela de mensajería que el MTPE contrate o ya tenga
//                        (correo institucional, proveedor de SMS). Ver docs/gobierno/01_ARQUITECTURA.md.
import { config } from './config.js';
import { consulta } from './db.js';

export const enviarMensaje = async ({ canal, destino, asunto, cuerpo }, log = console) => {
  if (config.notificador.modo === 'webhook') {
    const respuesta = await fetch(config.notificador.url, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${config.notificador.token}` },
      body: JSON.stringify({ canal, destino, asunto, cuerpo }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!respuesta.ok) throw new Error(`La pasarela de mensajes respondió ${respuesta.status}`);
    return;
  }
  await consulta(
    'INSERT INTO mensajes_salientes (canal, destino, asunto, cuerpo) VALUES ($1, $2, $3, $4)',
    [canal, destino, asunto || null, cuerpo],
  );
  log.info?.(`[notificador:${config.notificador.modo}] ${canal} a ${destino}: ${asunto || ''}`);
};
