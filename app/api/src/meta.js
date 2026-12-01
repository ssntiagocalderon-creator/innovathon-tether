// Canal de WhatsApp por la Cloud API de Meta (número de prueba gratis). La ruta está en rutas/whatsapp-meta.js y la
// conversación en whatsapp.js. Referencia: fbsamples/whatsapp-business-jaspers-market (ver referencias-chatbot).
import { createHmac, timingSafeEqual } from 'node:crypto';

/** Meta firma cada webhook: "sha256=" + HMAC-SHA256 (hex) del cuerpo crudo con el App Secret. */
export const firmaMetaValida = (secreto, cuerpoCrudo, cabecera) => {
  if (!secreto || !Buffer.isBuffer(cuerpoCrudo) || !String(cabecera || '').startsWith('sha256=')) return false;
  const esperada = Buffer.from(`sha256=${createHmac('sha256', secreto).update(cuerpoCrudo).digest('hex')}`);
  const recibida = Buffer.from(cabecera);
  return esperada.length === recibida.length && timingSafeEqual(esperada, recibida);
};

/** Saca los mensajes de un webhook. Los avisos de estado (entregado, leído) se ignoran. */
export const mensajesDe = (cuerpo) => {
  const lista = [];
  for (const entrada of cuerpo?.entry ?? []) {
    for (const cambio of entrada.changes ?? []) {
      const valor = cambio.value;
      for (const m of valor?.messages ?? []) {
        // Con los nombres de usuario de WhatsApp (2026), Meta puede no mandar el número ("from"): entonces solo llega el
        // identificador de usuario (BSUID, p. ej. "PE.1234…") en from_user_id, y se le responde con "recipient".
        const contacto = (valor.contacts || []).find((c) => !m.from_user_id || c.user_id === m.from_user_id) || valor.contacts?.[0];
        const base = {
          id: m.id,
          de: m.from || contacto?.wa_id || m.from_user_id || contacto?.user_id || null,
          telefonoId: valor.metadata?.phone_number_id,
          // Forma del mensaje sin su contenido, para el registro cuando algo no cuadra.
          forma: { tipo: m.type, campos: Object.keys(m), contactos: (valor.contacts || []).map((c) => Object.keys(c)) },
        };
        if (m.type === 'text') lista.push({ ...base, texto: m.text?.body || '' });
        else if (m.type === 'audio') lista.push({ ...base, texto: '', audio: m.audio?.id });
        else if (m.type === 'interactive') {
          lista.push({ ...base, texto: m.interactive?.list_reply?.id ?? m.interactive?.button_reply?.id ?? '' });
        } else if (m.type === 'button') lista.push({ ...base, texto: m.button?.text || '' });
        else lista.push({ ...base, texto: '', otroMedio: true });
      }
    }
  }
  return lista;
};

const recortar = (t, n) => (t.length > n ? `${t.slice(0, n - 1)}…` : t);

/**
 * Lo que Puri dice → cuerpos para POST /<phone_id>/messages. Con opciones: botones (hasta 3) o lista (hasta 10).
 * El cuerpo de un mensaje interactivo admite 1024 caracteres: si el texto es más largo, va aparte.
 */
export const cargasDe = (para, texto, opciones) => {
  // Un número de teléfono va en "to"; un identificador de usuario (BSUID, lleva letras y punto) va en "recipient".
  const destino = /^\d+$/.test(para) ? { to: para } : { recipient: para };
  const base = { messaging_product: 'whatsapp', recipient_type: 'individual', ...destino };
  if (!opciones?.filas?.length) {
    return [{ ...base, type: 'text', text: { body: recortar(texto, 4096), preview_url: /https?:\/\//.test(texto) } }];
  }
  const cargas = [];
  let cuerpo = texto;
  if (texto.length > 1024) {
    cargas.push(...cargasDe(para, texto));
    cuerpo = 'Elige una opción:';
  }
  const filas = opciones.filas.slice(0, 10);
  const interactivo = filas.length <= 3
    ? {
      type: 'button',
      body: { text: cuerpo },
      action: { buttons: filas.map((f) => ({ type: 'reply', reply: { id: f.id, title: recortar(f.titulo, 20) } })) },
    }
    : {
      type: 'list',
      body: { text: cuerpo },
      action: {
        button: recortar(opciones.boton || 'Elegir', 20),
        sections: [{ title: 'Opciones', rows: filas.map((f) => ({ id: f.id, title: recortar(f.titulo, 24) })) }],
      },
    };
  cargas.push({ ...base, type: 'interactive', interactive: interactivo });
  return cargas;
};

export const crearClienteMeta = ({ token, telefonoId, version }) => {
  const graph = async (ruta, cuerpo) => {
    const r = await fetch(`https://graph.facebook.com/${version}/${ruta}`, {
      method: cuerpo ? 'POST' : 'GET',
      headers: { authorization: `Bearer ${token}`, ...(cuerpo ? { 'content-type': 'application/json' } : {}) },
      body: cuerpo ? JSON.stringify(cuerpo) : undefined,
    });
    const datos = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Meta respondió ${r.status}: ${datos.error?.message || 'sin detalle'} (código ${datos.error?.code ?? '?'})`);
    return datos;
  };
  return {
    enviar: async (para, texto, opciones) => {
      for (const carga of cargasDe(para, texto, opciones)) await graph(`${telefonoId}/messages`, carga);
    },
    // Marca el mensaje como leído y muestra "escribiendo…" mientras Puri prepara la respuesta.
    leidoYEscribiendo: (idMensaje) => graph(`${telefonoId}/messages`, {
      messaging_product: 'whatsapp', status: 'read', message_id: idMensaje, typing_indicator: { type: 'text' },
    }),
    descargarMedio: async (idMedio) => {
      const { url } = await graph(idMedio);
      const r = await fetch(url, { headers: { authorization: `Bearer ${token}` } });
      if (!r.ok) throw new Error(`No se pudo descargar el audio (${r.status})`);
      return Buffer.from(await r.arrayBuffer());
    },
  };
};
