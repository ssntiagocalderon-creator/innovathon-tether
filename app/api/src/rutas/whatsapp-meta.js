import { timingSafeEqual } from 'node:crypto';
import { config } from '../config.js';
import { crearClienteMeta, firmaMetaValida, mensajesDe } from '../meta.js';
import { aPcm16k, crearBot, llamadaInterna } from '../whatsapp.js';

// Webhook de WhatsApp por la Cloud API de Meta. En el panel de la app de Meta (WhatsApp → Configuración):
//   URL de devolución de llamada: https://<enlace-ngrok>/api/whatsapp/meta
//   Token de verificación:        el valor de META_VERIFY_TOKEN
//   Campo suscrito:               messages
// No pasa por la clave de la demo (acceso.js): la verificación exige el token y cada mensaje la firma de Meta.
const iguales = (a, b) => {
  const x = Buffer.from(String(a ?? ''));
  const y = Buffer.from(String(b ?? ''));
  return x.length === y.length && timingSafeEqual(x, y);
};

export default async function rutasWhatsappMeta(app) {
  const { token, telefonoId, secreto, verificacion, version } = config.meta;
  if (!token || !telefonoId) {
    app.log.info('WhatsApp (Meta) apagado: faltan META_WA_TOKEN y META_WA_PHONE_ID en .env');
    return;
  }
  if (!secreto || !verificacion) {
    app.log.warn('WhatsApp (Meta) apagado: faltan META_APP_SECRET o META_VERIFY_TOKEN en .env (sin ellos no se puede validar a Meta)');
    return;
  }
  const meta = crearClienteMeta({ token, telefonoId, version });
  const llamar = llamadaInterna(app, config.accesoClave);

  // La firma se calcula sobre el cuerpo tal como llegó: aquí el JSON se lee a mano y se guarda el original.
  app.removeContentTypeParser('application/json');
  app.addContentTypeParser('application/json', { parseAs: 'buffer' }, (req, cuerpo, listo) => {
    req.cuerpoCrudo = cuerpo;
    try {
      listo(null, cuerpo.length ? JSON.parse(cuerpo.toString('utf8')) : {});
    } catch (error) {
      error.statusCode = 400;
      listo(error);
    }
  });

  const bot = crearBot({
    llamar,
    enviar: (para, _desde, texto, opciones) => meta.enviar(para, texto, opciones),
    audioATexto: async (idMedio) => {
      const pcm = await aPcm16k(config.whatsapp.ffmpeg, await meta.descargarMedio(idMedio));
      return (await llamar('POST', '/voz', pcm, true)).texto?.trim() || '';
    },
    log: app.log,
  });

  // Meta reintenta si no recibe 200 a tiempo: se recuerdan los últimos ids para no responder dos veces.
  const vistos = new Set();
  const nuevo = (id) => {
    if (!id || vistos.has(id)) return false;
    vistos.add(id);
    if (vistos.size > 500) vistos.delete(vistos.values().next().value);
    return true;
  };

  app.get('/whatsapp/meta', async (req, reply) => {
    const q = req.query || {};
    if (q['hub.mode'] === 'subscribe' && iguales(q['hub.verify_token'], verificacion)) {
      req.log.info('[whatsapp-meta] webhook verificado por Meta');
      return reply.type('text/plain').send(String(q['hub.challenge'] ?? ''));
    }
    return reply.code(403).send({ error: 'Token de verificación no válido' });
  });

  app.post('/whatsapp/meta', async (req, reply) => {
    if (!firmaMetaValida(secreto, req.cuerpoCrudo, req.headers['x-hub-signature-256'])) {
      return reply.code(403).send({ error: 'Firma de Meta no válida' });
    }
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    for (const m of mensajesDe(req.body)) {
      if (!nuevo(m.id)) continue;
      if (!m.de) {
        req.log.warn(`[whatsapp-meta] mensaje sin número de origen, no se puede responder: ${JSON.stringify(m.forma)}`);
        continue;
      }
      req.log.info(`[whatsapp-meta] mensaje de …${String(m.de).slice(-4)}${m.audio ? ' (nota de voz)' : ''}`);
      meta.leidoYEscribiendo(m.id).catch((e) => req.log.warn(`[whatsapp-meta] leído/escribiendo: ${e.message}`));
      // Se responde 200 a Meta enseguida; Puri contesta con mensajes aparte.
      bot.recibir({
        de: m.de,
        para: m.telefonoId,
        texto: m.texto,
        audio: m.audio || null,
        otroMedio: Boolean(m.otroMedio),
        base: config.urlPublica || `https://${host}`,
      });
    }
    return reply.send('EVENT_RECEIVED');
  });
}
