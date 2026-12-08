// Puri por WhatsApp (demo con el sandbox de Twilio). La persona hace el mismo recorrido que en la web
// (ocupación → qué sabe hacer, por texto o nota de voz → confirma tareas → trabajos a los que puede pasar) y recibe
// un enlace a su mapa en la web. El bot no tiene lógica propia de negocio: llama a la misma API que usa la web.
//
// Privacidad: el número de teléfono no se guarda en la base. La conversación vive en memoria y se borra tras
// 30 minutos sin mensajes. El audio se transcribe en memoria y se descarta (Plan R9), pero antes pasa por los
// servidores de WhatsApp y Twilio: el primer mensaje lo avisa.
import { createHmac, timingSafeEqual } from 'node:crypto';
import { spawn } from 'node:child_process';

export const OPCIONES = [
  { valor: 'si', texto: 'Sí, lo hago' },
  { valor: 'a_veces', texto: 'A veces o con ayuda' },
  { valor: 'no', texto: 'No' },
  { valor: 'no_seguro', texto: 'No estoy seguro' },
];
const MENU_RESPUESTAS = '1 Sí, lo hago · 2 A veces o con ayuda · 3 No · 4 No estoy seguro';
// Opciones para tocar (Meta: botones o lista). El texto siempre trae los números: también se puede escribir o hablar.
const OPCIONES_RESPUESTA = { boton: 'Responder', filas: OPCIONES.map((o, i) => ({ id: String(i + 1), titulo: o.texto })) };
const MINUTOS_SESION = 30;

export const normalizar = (t) => (t || '')
  .toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '')
  .replace(/[^\w\s]/g, ' ').replace(/\s+/g, ' ').trim();

/** Lee "1".."4" o la respuesta en palabras (también sirve para lo transcrito de una nota de voz). */
export const leerRespuesta = (texto) => {
  const t = normalizar(texto);
  if (/^[1-4]$/.test(t)) return OPCIONES[Number(t) - 1].valor;
  if (/^(no se|no estoy segur|ni idea|tal vez|quiza|no recuerdo)/.test(t)) return 'no_seguro';
  if (/^(a veces|aveces|con ayuda|mas o menos|algunas veces|de vez en cuando|poco)/.test(t)) return 'a_veces';
  if (/^(si|claro|siempre|correcto|asi es|lo hago|todos los dias)\b/.test(t)) return 'si';
  if (/^(no|nunca|jamas)\b/.test(t)) return 'no';
  return null;
};

export const esReinicio = (texto) => /^(hola|menu|inicio|reiniciar|empezar|comenzar|buenas|buenos dias|buenas tardes|buenas noches)\b/.test(normalizar(texto));

/** Firma de Twilio: HMAC-SHA1 (base64) de la URL más cada parámetro (nombre y valor) en orden alfabético. */
export const firmaTwilio = (token, url, params) => {
  const datos = url + Object.keys(params).sort().map((k) => k + params[k]).join('');
  return createHmac('sha1', token).update(Buffer.from(datos, 'utf8')).digest('base64');
};

/** Detrás de ngrok la URL que firmó Twilio puede llegar con otro esquema: se prueba cada candidata. */
export const firmaValida = (token, urls, params, firma) => {
  if (!firma) return false;
  const recibida = Buffer.from(firma);
  return urls.some((url) => {
    const esperada = Buffer.from(firmaTwilio(token, url, params));
    return esperada.length === recibida.length && timingSafeEqual(esperada, recibida);
  });
};

const escaparXml = (t) => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const MAX_CARACTERES = 1500; // WhatsApp por Twilio acepta hasta 1600 por mensaje

/**
 * Respuesta TwiML al webhook. El número de prueba de Twilio solo deja mandar texto libre así (por la API pide
 * plantillas aprobadas: error 21654). Se juntan los mensajes en uno solo (gasta menos mensajes de la cuenta de
 * prueba) y se parte solo si pasa del largo máximo.
 */
export const twiml = (mensajes) => {
  const partes = [];
  for (const m of mensajes) {
    const ultima = partes.at(-1);
    if (ultima !== undefined && ultima.length + m.length + 2 <= MAX_CARACTERES) partes[partes.length - 1] = `${ultima}\n\n${m}`;
    else partes.push(m.slice(0, MAX_CARACTERES));
  }
  return `<?xml version="1.0" encoding="UTF-8"?><Response>${partes.map((p) => `<Message>${escaparXml(p)}</Message>`).join('')}</Response>`;
};

const autorizacion = ({ sid, token }) => `Basic ${Buffer.from(`${sid}:${token}`).toString('base64')}`;

export const enviarPorTwilio = async (credenciales, desde, para, cuerpo) => {
  const r = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${credenciales.sid}/Messages.json`, {
    method: 'POST',
    headers: { authorization: autorizacion(credenciales), 'content-type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({ From: desde, To: para, Body: cuerpo }),
  });
  if (!r.ok) throw new Error(`Twilio respondió ${r.status}: ${(await r.text()).slice(0, 300)}`);
};

export const descargarMedio = async (credenciales, url) => {
  const r = await fetch(url, { headers: { authorization: autorizacion(credenciales) } });
  if (!r.ok) throw new Error(`No se pudo descargar el audio (${r.status})`);
  return Buffer.from(await r.arrayBuffer());
};

/** Nota de voz de WhatsApp (OGG/Opus) → PCM s16le 16 kHz mono, lo que espera /api/voz. Máximo 2 minutos. */
export const aPcm16k = (ffmpeg, audio) => new Promise((resolver, rechazar) => {
  const p = spawn(ffmpeg, ['-hide_banner', '-loglevel', 'error', '-i', 'pipe:0', '-t', '120',
    '-f', 's16le', '-acodec', 'pcm_s16le', '-ac', '1', '-ar', '16000', 'pipe:1']);
  const partes = [];
  let errores = '';
  p.stdout.on('data', (d) => partes.push(d));
  p.stderr.on('data', (d) => { errores += d; });
  p.on('error', (e) => rechazar(new Error(`No se pudo abrir ffmpeg (${e.message})`)));
  p.on('close', (codigo) => (codigo === 0 ? resolver(Buffer.concat(partes)) : rechazar(new Error(`ffmpeg terminó con ${codigo}: ${errores.slice(0, 200)}`))));
  p.stdin.on('error', () => {});
  p.stdin.end(audio);
});

/** El bot llama a la misma API que la web, por dentro del proceso (con la clave de la demo si la hay). */
export const llamadaInterna = (app, clave) => {
  const cabeceras = clave ? { authorization: `Basic ${Buffer.from(`puri:${clave}`).toString('base64')}` } : {};
  return async (method, ruta, payload, binario = false) => {
    const r = await app.inject({
      method,
      url: `/api${ruta}`,
      payload,
      headers: { ...cabeceras, ...(binario ? { 'content-type': 'application/octet-stream' } : {}) },
    });
    const datos = r.json();
    if (r.statusCode >= 400) throw new Error(`${method} ${ruta}: ${datos.error || r.statusCode}`);
    return datos;
  };
};

const textoDe = (c) => c?.texto_simple || c?.descripcion || '';
const enMayuscula = (t) => (t ? t[0].toUpperCase() + t.slice(1) : t);
const faltan = (n) => (n === 1 ? 'te falta 1 tarea' : `te faltan ${n} tareas`);

/**
 * El bot. Dependencias:
 *   llamar(metodo, ruta, cuerpo?, binario?) → JSON de la API (/api/…)
 *   enviar(para, desde, texto, opciones?)    → manda un mensaje; opciones = { boton, filas: [{ id, titulo }] }
 *   audioATexto(url)                          → transcribe una nota de voz
 */
export const crearBot = ({ llamar, enviar, audioATexto, log = console }) => {
  const sesiones = new Map();
  const colas = new Map();

  const preguntaDe = (s) => {
    const c = s.competencias[s.indice];
    const cita = c.cita ? `\n_Me pareció que lo mencionaste: «${c.cita}»_` : '';
    return `*Tarea ${s.indice + 1} de ${s.competencias.length}*\n${enMayuscula(textoDe(c))}${cita}\n\n¿Lo haces? ${MENU_RESPUESTAS}`;
  };

  const bienvenida = async (s, decir) => {
    const ocupaciones = (await llamar('GET', '/ocupaciones?origen=true')).filter((o) => !o.sin_perfil);
    s.ocupaciones = ocupaciones;
    s.paso = 'ocupacion';
    await decir([
      '¡Hola! Soy *Puri*, tu guía de PURICHAMBA 👋',
      'Te ayudo a ver a qué otros trabajos puedes pasar con lo que ya sabes hacer. Son 3 pasos y toma unos 3 minutos.',
      '',
      '_Prototipo de concurso: no es un servicio oficial del MTPE. No guardamos tu número. Tus mensajes y notas de voz pasan por WhatsApp y Twilio; el audio no se guarda en nuestro sistema._',
    ].join('\n'));
    await decir([
      '*Paso 1 de 3* · ¿A qué te dedicas? Responde con el número:',
      ...ocupaciones.map((o, i) => `${i + 1}. ${o.nombre_simple}`),
      '',
      'Escribe *hola* en cualquier momento para empezar de nuevo.',
    ].join('\n'), {
      boton: 'Elegir mi trabajo',
      filas: ocupaciones.slice(0, 10).map((o, i) => ({ id: String(i + 1), titulo: o.nombre_simple })),
    });
  };

  const elegirOcupacion = async (s, texto, decir) => {
    const t = normalizar(texto);
    const n = Number(t);
    const ocupacion = Number.isInteger(n) && n >= 1 ? s.ocupaciones[n - 1]
      : s.ocupaciones.find((o) => t.length > 3 && normalizar(o.nombre_simple).includes(t));
    if (!ocupacion) {
      await decir(`No te entendí 🙈 Responde con un número del 1 al ${s.ocupaciones.length}.`);
      return;
    }
    s.ocupacion = ocupacion;
    s.paso = 'relato';
    await decir([
      `Perfecto: *${ocupacion.nombre_simple}*.`,
      '',
      '*Paso 2 de 3* · Cuéntame con tus palabras qué haces en un día normal de trabajo. Puedes *escribirlo* o mandarme una *nota de voz* 🎤 (hasta 2 minutos). No hay respuestas malas.',
      '',
      'Si prefieres no contarlo, responde *0* y te pregunto directo.',
    ].join('\n'));
  };

  const crearPerfil = async (s, relato, decir) => {
    const descripcion = normalizar(relato) === '0' ? '' : relato.trim();
    const perfil = await llamar('POST', '/perfiles', { ocupacion_id: s.ocupacion.id, descripcion });
    s.perfilId = perfil.perfil_id;
    s.competencias = perfil.competencias;
    s.respuestas = [];
    s.indice = 0;
    s.paso = 'preguntas';
    const reconocidas = perfil.competencias.filter((c) => c.propuesta).length;
    await decir([
      `Gracias 🙌 Ahora te pregunto por ${perfil.competencias.length} tareas oficiales de tu trabajo (estándares del MTPE).`,
      reconocidas ? `Reconocí ${reconocidas} en lo que me contaste, pero igual confírmalas tú: nada está marcado de antemano.` : 'Nada está marcado de antemano: tú decides.',
      '',
      `Responde con el número o con una nota de voz: ${MENU_RESPUESTAS}`,
    ].join('\n'));
    await decir(preguntaDe(s), OPCIONES_RESPUESTA);
  };

  const terminar = async (s, decir, base) => {
    await llamar('PUT', `/perfiles/${s.perfilId}/respuestas`, { respuestas: s.respuestas });
    const transiciones = await llamar('GET', `/perfiles/${s.perfilId}/transiciones`);
    const enlace = `${base}/#/m/${s.perfilId}`;
    s.paso = 'fin';
    if (!transiciones.length) {
      await decir([
        '*Paso 3 de 3* · Con lo que respondiste aún no encuentro trabajos cercanos.',
        'En este enlace puedes revisar tus respuestas y ver cómo certificar lo que sabes:',
        enlace,
        '',
        'Escribe *hola* para empezar de nuevo.',
      ].join('\n'));
      return;
    }
    const top = transiciones.slice(0, 3);
    const lineas = top.map((t, i) => `${i + 1}. *${t.nombre_simple}*: ${t.rotulo.toLowerCase()} (${t.total - t.tiene > 0 ? faltan(t.total - t.tiene) : 'ya haces todas'})`);
    await decir([
      '*Paso 3 de 3* · ¡Listo! Con lo que me dijiste, estos son trabajos donde ya usas parte de lo que sabes:',
      '',
      ...lineas,
      '',
      '_El número dice cuántas de sus tareas ya haces. No es la probabilidad de conseguir el trabajo._',
    ].join('\n'));
    // Lo que falta para el más cercano, y cuántos cursos o centros hay para aprenderlo.
    const mejor = await llamar('GET', `/perfiles/${s.perfilId}/transiciones/${top[0].destino}`).catch(() => null);
    const pendientes = mejor?.faltantes ?? [];
    const cursos = new Set(pendientes.flatMap((f) => (f.cursos || []).map((c) => c.id ?? c.nombre))).size;
    await decir([
      pendientes.length
        ? `Para *${top[0].nombre_simple}* ${faltan(pendientes.length)}:\n${pendientes.slice(0, 3).map((f) => `• ${enMayuscula(textoDe(f))}`).join('\n')}${cursos ? `\nHay ${cursos} ${cursos === 1 ? 'curso o centro' : 'cursos o centros'} para aprenderlo.` : ''}`
        : `Para *${top[0].nombre_simple}* ya haces todas las tareas: lo que sigue es certificarte.`,
      '',
      '🗺️ Mira tu mapa, dónde certificarte y vacantes aquí:',
      enlace,
      '',
      'Escribe *hola* para empezar de nuevo.',
    ].join('\n'));
  };

  const atender = async ({ de, para, texto, audio, otroMedio, base }) => {
    const decir = (mensaje, opciones) => enviar(de, para, mensaje, opciones);
    const ahora = Date.now();
    let s = sesiones.get(de);
    if (!s || ahora - s.ultimo > MINUTOS_SESION * 60_000) s = { paso: 'nuevo' };
    s.ultimo = ahora;
    sesiones.set(de, s);

    try {
      if (otroMedio && !audio) {
        await decir('Por ahora solo entiendo texto y notas de voz 🙂');
        return;
      }
      if (s.paso === 'nuevo' || (texto && esReinicio(texto) && s.paso !== 'relato')) {
        await bienvenida(s, decir);
        return;
      }
      // Las notas de voz sirven para contar el día de trabajo y para responder las tareas.
      let entrada = texto || '';
      if (audio) {
        if (!['relato', 'preguntas'].includes(s.paso)) {
          await decir('Para este paso responde con un número, por favor 🙂');
          return;
        }
        if (s.paso === 'relato') await decir('🎧 Escuchando tu nota de voz…');
        entrada = await audioATexto(audio);
        if (!entrada) {
          await decir('No logré entender el audio 😕 ¿Puedes intentarlo de nuevo o escribirlo?');
          return;
        }
        if (s.paso === 'relato') await decir(`Entendí: «${entrada}»`);
      }

      if (s.paso === 'ocupacion') await elegirOcupacion(s, entrada, decir);
      else if (s.paso === 'relato') {
        if (!entrada.trim()) {
          await decir('Cuéntame qué haces en tu trabajo, o responde *0* para seguir sin contarlo.');
          return;
        }
        await decir('Déjame leerlo… 📖');
        await crearPerfil(s, entrada, decir);
      } else if (s.paso === 'preguntas') {
        const respuesta = leerRespuesta(entrada);
        if (!respuesta) {
          await decir(audio ? `Escuché «${entrada}», pero no supe qué respuesta es 🙈 ${MENU_RESPUESTAS}` : `No te entendí 🙈 ${MENU_RESPUESTAS}`);
          return;
        }
        s.respuestas.push({ competencia_id: s.competencias[s.indice].id, respuesta });
        s.indice += 1;
        if (s.indice < s.competencias.length) await decir(preguntaDe(s), OPCIONES_RESPUESTA);
        else await terminar(s, decir, base);
      } else {
        await decir('Escribe *hola* para empezar de nuevo, o abre el enlace de tu mapa 🙂');
      }
    } catch (error) {
      log.error?.(`[whatsapp] ${error.message}`);
      await decir('Uy, algo falló de mi lado 😓 Escribe *hola* para intentarlo de nuevo.').catch(() => {});
    }
  };

  // Los mensajes de una misma persona se atienden en orden, uno a la vez.
  const recibir = (mensaje) => {
    const anterior = colas.get(mensaje.de) || Promise.resolve();
    const siguiente = anterior.then(() => atender(mensaje));
    colas.set(mensaje.de, siguiente);
    siguiente.finally(() => { if (colas.get(mensaje.de) === siguiente) colas.delete(mensaje.de); });
    return siguiente;
  };

  // Limpieza de conversaciones viejas (no quedan números en memoria más de lo necesario).
  const limpiar = setInterval(() => {
    const limite = Date.now() - MINUTOS_SESION * 60_000;
    for (const [de, s] of sesiones) if (s.ultimo < limite) sesiones.delete(de);
  }, 5 * 60_000);
  limpiar.unref?.();

  return { recibir, sesiones };
};
