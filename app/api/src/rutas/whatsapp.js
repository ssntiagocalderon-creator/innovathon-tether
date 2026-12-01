import { config } from '../config.js';
import { aPcm16k, crearBot, descargarMedio, firmaValida, llamadaInterna, twiml } from '../whatsapp.js';

// Twilio espera la respuesta del webhook hasta 15 s: se contesta a los 12 con lo que haya.
const ESPERA_MS = 12_000;

// Webhook de WhatsApp (número de prueba de Twilio). En la consola de Twilio, "When a message comes in" debe apuntar a
// https://<enlace-ngrok>/api/whatsapp (POST). Sin TWILIO_ACCOUNT_SID y TWILIO_AUTH_TOKEN la ruta no existe.
// No pasa por la clave de la demo (acceso.js): cada pedido se valida con la firma de Twilio.
export default async function rutasWhatsapp(app) {
  const { sid, token, ffmpeg } = config.whatsapp;
  if (!sid || !token) {
    app.log.info('WhatsApp apagado: faltan TWILIO_ACCOUNT_SID y TWILIO_AUTH_TOKEN en .env');
    return;
  }
  const credenciales = { sid, token };

  app.addContentTypeParser('application/x-www-form-urlencoded', { parseAs: 'string' },
    (req, cuerpo, listo) => listo(null, Object.fromEntries(new URLSearchParams(cuerpo))));

  const llamar = llamadaInterna(app, config.accesoClave);

  // Lo que el bot dice no sale por la API de Twilio: se junta por persona y va en la respuesta TwiML del webhook.
  const bandeja = new Map(); // número → mensajes por entregar
  const enCurso = new Map(); // número → la conversación que se está atendiendo
  const bot = crearBot({
    llamar,
    enviar: async (para, _desde, texto) => {
      if (!bandeja.has(para)) bandeja.set(para, []);
      bandeja.get(para).push(texto);
    },
    audioATexto: async (url) => {
      const pcm = await aPcm16k(ffmpeg, await descargarMedio(credenciales, url));
      return (await llamar('POST', '/voz', pcm, true)).texto?.trim() || '';
    },
    log: app.log,
  });

  app.post('/whatsapp', async (req, reply) => {
    const params = req.body || {};
    const host = req.headers['x-forwarded-host'] || req.headers.host;
    const proto = String(req.headers['x-forwarded-proto'] || 'http').split(',')[0];
    const urls = [`${proto}://${host}${req.url}`, `https://${host}${req.url}`];
    if (config.urlPublica) urls.push(`${config.urlPublica}${req.url}`);
    if (!firmaValida(token, urls, params, req.headers['x-twilio-signature'])) {
      return reply.code(403).send({ error: 'Firma de Twilio no válida' });
    }

    const medios = Number(params.NumMedia) || 0;
    const esAudio = medios > 0 && String(params.MediaContentType0 || '').startsWith('audio/');
    const de = params.From;
    req.log.info(`[whatsapp] mensaje de …${String(de || '').slice(-4)}${esAudio ? ' (nota de voz)' : ''}`);

    // Si la respuesta anterior aún se está preparando, este mensaje solo sirve para recogerla: no se le pasa al bot.
    let trabajo = enCurso.get(de);
    if (!trabajo) {
      trabajo = bot.recibir({
        de,
        para: params.To,
        texto: params.Body || '',
        audio: esAudio ? params.MediaUrl0 : null,
        otroMedio: medios > 0 && !esAudio,
        base: config.urlPublica || `https://${host}`,
      });
      enCurso.set(de, trabajo);
      trabajo.finally(() => enCurso.delete(de));
    }
    const listo = await Promise.race([
      trabajo.then(() => true),
      new Promise((resolver) => { setTimeout(resolver, ESPERA_MS, false).unref?.(); }),
    ]);
    const mensajes = bandeja.get(de) || [];
    bandeja.delete(de);
    if (!listo) {
      mensajes.push('Sigo en eso ⏳ En unos segundos mándame cualquier mensaje (por ejemplo *ok*) y te respondo.');
    }
    return reply.type('text/xml').send(twiml(mensajes));
  });
}
