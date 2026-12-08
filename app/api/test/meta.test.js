import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHmac } from 'node:crypto';
import { cargasDe, firmaMetaValida, mensajesDe } from '../src/meta.js';
import { crearBot } from '../src/whatsapp.js';

test('valida la firma X-Hub-Signature-256 sobre el cuerpo crudo', () => {
  const cuerpo = Buffer.from('{"object":"whatsapp_business_account","entry":[]}');
  const firma = `sha256=${createHmac('sha256', 'secreto').update(cuerpo).digest('hex')}`;
  assert.ok(firmaMetaValida('secreto', cuerpo, firma));
  assert.ok(!firmaMetaValida('otro', cuerpo, firma));
  assert.ok(!firmaMetaValida('secreto', Buffer.from(`${cuerpo} `), firma), 'un byte distinto invalida la firma');
  assert.ok(!firmaMetaValida('secreto', cuerpo, undefined));
  assert.ok(!firmaMetaValida('', cuerpo, firma), 'sin App Secret no se acepta nada');
});

test('lee texto, nota de voz, opción tocada y otros medios; ignora los avisos de estado', () => {
  const valor = (messages) => ({ metadata: { phone_number_id: 'PID' }, messages });
  const cuerpo = {
    object: 'whatsapp_business_account',
    entry: [{ changes: [
      { value: valor([{ id: 'm1', from: '51900000000', type: 'text', text: { body: 'hola' } }]) },
      { value: valor([{ id: 'm2', from: '51900000000', type: 'audio', audio: { id: 'AUD', voice: true } }]) },
      { value: valor([{ id: 'm3', from: '51900000000', type: 'interactive', interactive: { type: 'list_reply', list_reply: { id: '2', title: 'A veces' } } }]) },
      { value: valor([{ id: 'm4', from: '51900000000', type: 'interactive', interactive: { type: 'button_reply', button_reply: { id: '1', title: 'Sí' } } }]) },
      { value: valor([{ id: 'm5', from: '51900000000', type: 'image', image: { id: 'IMG' } }]) },
      { value: { metadata: { phone_number_id: 'PID' }, statuses: [{ id: 'm1', status: 'read' }] } },
    ] }],
  };
  const m = mensajesDe(cuerpo);
  assert.equal(m.length, 5);
  assert.deepEqual(m.map((x) => x.texto), ['hola', '', '2', '1', '']);
  assert.equal(m[1].audio, 'AUD');
  assert.equal(m[4].otroMedio, true);
  assert.equal(m[0].telefonoId, 'PID');
  assert.deepEqual(mensajesDe({}), []);
});

test('arma texto, botones (≤ 3) y lista (≤ 10) con los límites de largo de WhatsApp', () => {
  const [texto] = cargasDe('519', 'Mira tu mapa: https://x.test/#/m/1');
  assert.equal(texto.type, 'text');
  assert.equal(texto.text.preview_url, true);

  const [botones] = cargasDe('519', '¿Lo haces?', { filas: [{ id: '1', titulo: 'Sí' }, { id: '2', titulo: 'Un título larguísimo que no entra' }] });
  assert.equal(botones.interactive.type, 'button');
  assert.ok(botones.interactive.action.buttons[1].reply.title.length <= 20);

  const filas = ['Sí, lo hago', 'A veces o con ayuda', 'No', 'No estoy seguro'].map((t, i) => ({ id: String(i + 1), titulo: t }));
  const [lista] = cargasDe('519', '¿Lo haces?', { boton: 'Responder', filas });
  assert.equal(lista.interactive.type, 'list');
  assert.equal(lista.interactive.action.button, 'Responder');
  assert.deepEqual(lista.interactive.action.sections[0].rows.map((r) => r.id), ['1', '2', '3', '4']);

  const largas = cargasDe('519', 'x'.repeat(1500), { filas });
  assert.equal(largas.length, 2, 'un texto de más de 1024 caracteres va aparte');
  assert.equal(largas[0].type, 'text');
  assert.ok(largas[1].interactive.body.text.length <= 1024);
});

test('Puri ofrece opciones para tocar al elegir trabajo y al responder cada tarea', async () => {
  const enviados = [];
  const bot = crearBot({
    llamar: async (metodo, ruta) => {
      if (ruta.startsWith('/ocupaciones')) return [{ id: 'caja', nombre_simple: 'Cajero de tienda' }];
      if (ruta === '/perfiles') return { perfil_id: 'p', competencias: [{ id: 'C1', texto_simple: 'cobrar' }] };
      throw new Error(ruta);
    },
    enviar: async (para, desde, texto, opciones) => enviados.push({ texto, opciones }),
    audioATexto: async () => '',
    log: { error: () => {} },
  });
  const decir = (texto) => bot.recibir({ de: '519', para: 'PID', texto, base: '' });
  await decir('hola');
  assert.deepEqual(enviados.at(-1).opciones.filas, [{ id: '1', titulo: 'Cajero de tienda' }]);
  await decir('1');
  await decir('Cobro en caja');
  assert.equal(enviados.at(-1).opciones.filas.length, 4);
  assert.match(enviados.at(-1).texto, /1 Sí, lo hago/, 'el texto sigue trayendo los números');
});

test('si el mensaje no trae "from" (nombres de usuario), toma el número de contacts', () => {
  const [m] = mensajesDe({ entry: [{ changes: [{ value: {
    metadata: { phone_number_id: 'PID' },
    contacts: [{ wa_id: '51911111111', user_id: 'PE.123', profile: { name: 'Ana (ficticia)' } }],
    messages: [{ id: 'm9', from_user_id: 'PE.123', type: 'text', text: { body: 'hola' } }],
  } }] }] });
  assert.equal(m.de, '51911111111');
  assert.deepEqual(m.forma.campos, ['id', 'from_user_id', 'type', 'text']);
  const [sinNada] = mensajesDe({ entry: [{ changes: [{ value: { messages: [{ id: 'm10', type: 'text', text: { body: 'x' } }] } }] }] });
  assert.equal(sinNada.de, null);
});

test('con nombre de usuario y sin número, responde al identificador de usuario con "recipient"', () => {
  // Forma real de un webhook así (26-11-2026), con datos ficticios.
  const [m] = mensajesDe({ entry: [{ changes: [{ value: {
    metadata: { phone_number_id: 'PID' },
    contacts: [{ profile: { name: 'Ana (ficticia)', username: 'ana_ficticia' }, user_id: 'PE.1234567890123456' }],
    messages: [{ from_user_id: 'PE.1234567890123456', id: 'm11', timestamp: '1', text: { body: 'Hola' }, type: 'text' }],
  } }] }] });
  assert.equal(m.de, 'PE.1234567890123456');
  const [texto] = cargasDe(m.de, 'Hola');
  assert.equal(texto.recipient, 'PE.1234567890123456');
  assert.equal(texto.to, undefined);
  const [lista] = cargasDe(m.de, '¿Lo haces?', { filas: [1, 2, 3, 4].map((n) => ({ id: String(n), titulo: `Opción ${n}` })) });
  assert.equal(lista.recipient, 'PE.1234567890123456');
  assert.equal(cargasDe('51911111111', 'Hola')[0].to, '51911111111', 'un número sigue yendo en "to"');
});
