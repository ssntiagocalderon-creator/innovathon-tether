import { test } from 'node:test';
import assert from 'node:assert/strict';
import { crearBot, firmaTwilio, firmaValida, leerRespuesta, twiml } from '../src/whatsapp.js';

test('lee las respuestas por número y en palabras (también lo transcrito de una nota de voz)', () => {
  assert.equal(leerRespuesta('1'), 'si');
  assert.equal(leerRespuesta(' 4 '), 'no_seguro');
  assert.equal(leerRespuesta('Sí, lo hago.'), 'si');
  assert.equal(leerRespuesta('si'), 'si');
  assert.equal(leerRespuesta('A veces'), 'a_veces');
  assert.equal(leerRespuesta('No sé'), 'no_seguro');
  assert.equal(leerRespuesta('no estoy segura'), 'no_seguro');
  assert.equal(leerRespuesta('No, nunca'), 'no');
  assert.equal(leerRespuesta('5'), null);
  assert.equal(leerRespuesta('sitio'), null);
  assert.equal(leerRespuesta('banana'), null);
});

test('valida la firma de Twilio y rechaza una alterada', () => {
  const params = { Body: 'hola', From: 'whatsapp:+51999999999', To: 'whatsapp:+14155238886' };
  const url = 'https://ejemplo.ngrok-free.dev/api/whatsapp';
  const firma = firmaTwilio('secreto', url, params);
  assert.ok(firmaValida('secreto', ['http://ejemplo.ngrok-free.dev/api/whatsapp', url], params, firma));
  assert.ok(!firmaValida('secreto', [url], { ...params, Body: 'otra cosa' }, firma));
  assert.ok(!firmaValida('otro', [url], params, firma));
  assert.ok(!firmaValida('secreto', [url], params, undefined));
});

// API y Twilio de mentira: se prueba la conversación completa sin red ni base.
const montar = () => {
  const enviados = [];
  const llamadas = [];
  const competencias = [
    { id: 'C1', texto_simple: 'cobrar en caja', propuesta: true, cita: 'cobro' },
    { id: 'C2', texto_simple: 'cuadrar la caja', propuesta: false, cita: null },
  ];
  const llamar = async (metodo, ruta, cuerpo) => {
    llamadas.push({ metodo, ruta, cuerpo });
    if (ruta === '/ocupaciones?origen=true') return [{ id: 'caja', nombre_simple: 'Cajero de tienda' }, { id: 'x', nombre_simple: 'Pronto', sin_perfil: true }];
    if (ruta === '/perfiles') return { perfil_id: 'p-1', competencias };
    if (ruta.endsWith('/respuestas')) return { ok: true };
    if (ruta === '/perfiles/p-1/transiciones') return [{ destino: 'banco', nombre_simple: 'Cajero de banco (ficticio)', tiene: 1, total: 3, rotulo: 'Tienes 1 de 3 tareas' }];
    if (ruta === '/perfiles/p-1/transiciones/banco') return { faltantes: [{ texto_simple: 'atender ventanilla', cursos: [{ id: 7 }] }, { texto_simple: 'contar billetes', cursos: [{ id: 7 }] }] };
    throw new Error(`ruta inesperada ${ruta}`);
  };
  const bot = crearBot({
    llamar,
    enviar: async (para, desde, texto) => enviados.push({ para, desde, texto }),
    audioATexto: async () => 'Sí, lo hago',
    log: { error: () => {} },
  });
  const de = 'whatsapp:+51900000000';
  const decir = (texto, extra = {}) => bot.recibir({ de, para: 'whatsapp:+14155238886', texto, base: 'https://demo.test', ...extra });
  return { bot, enviados, llamadas, decir };
};

test('recorrido completo: ocupación, relato, tareas (una por voz) y mapa con enlace', async () => {
  const { enviados, llamadas, decir } = montar();
  await decir('hola');
  assert.match(enviados.at(-1).texto, /1\. Cajero de tienda/);
  assert.doesNotMatch(enviados.at(-1).texto, /Pronto/, 'no ofrece ocupaciones sin perfil');
  assert.match(enviados[0].texto, /no es un servicio oficial/);
  assert.equal(enviados[0].desde, 'whatsapp:+14155238886', 'responde desde el número que recibió el mensaje');

  await decir('7');
  assert.match(enviados.at(-1).texto, /No te entendí/);
  await decir('1');
  assert.match(enviados.at(-1).texto, /Paso 2 de 3/);

  await decir('Cobro a los clientes y cuadro la caja');
  assert.deepEqual(llamadas.find((l) => l.ruta === '/perfiles').cuerpo, { ocupacion_id: 'caja', descripcion: 'Cobro a los clientes y cuadro la caja' });
  assert.match(enviados.at(-1).texto, /Tarea 1 de 2[\s\S]*Cobrar en caja[\s\S]*«cobro»/);

  await decir('mañana te digo');
  assert.match(enviados.at(-1).texto, /No te entendí/);
  await decir('', { audio: 'https://api.twilio.com/audio/1' });
  assert.match(enviados.at(-1).texto, /Tarea 2 de 2/);
  await decir('3');

  assert.deepEqual(llamadas.find((l) => l.ruta.endsWith('/respuestas')).cuerpo.respuestas, [
    { competencia_id: 'C1', respuesta: 'si' },
    { competencia_id: 'C2', respuesta: 'no' },
  ]);
  const final = enviados.slice(-2).map((m) => m.texto).join('\n');
  assert.match(final, /Cajero de banco \(ficticio\)\*: tienes 1 de 3 tareas \(te faltan 2 tareas\)/);
  assert.match(final, /No es la probabilidad/);
  assert.match(final, /Atender ventanilla/);
  assert.match(final, /Hay 1 curso o centro/);
  assert.match(final, /https:\/\/demo\.test\/#\/m\/p-1/);

  await decir('Hola');
  assert.match(enviados.at(-1).texto, /Paso 1 de 3/, '"hola" vuelve a empezar');
});

test('responder 0 sigue sin relato, y un error de la API no deja a la persona sin respuesta', async () => {
  const { enviados, llamadas, decir } = montar();
  await decir('buenas');
  await decir('Cajero');
  await decir('0');
  assert.equal(llamadas.find((l) => l.ruta === '/perfiles').cuerpo.descripcion, '');

  const roto = crearBot({
    llamar: async () => { throw new Error('base caída'); },
    enviar: async (para, desde, texto) => enviados.push({ texto }),
    audioATexto: async () => '',
    log: { error: () => {} },
  });
  await roto.recibir({ de: 'whatsapp:+51911111111', para: 'x', texto: 'hola', base: '' });
  assert.match(enviados.at(-1).texto, /algo falló/);
});

test('la respuesta TwiML junta los mensajes en uno, escapa el XML y parte los muy largos', () => {
  const xml = twiml(['Hola <Puri> & tú', 'Paso 1']);
  assert.equal((xml.match(/<Message>/g) || []).length, 1);
  assert.match(xml, /Hola &lt;Puri&gt; &amp; tú\n\nPaso 1/);
  assert.equal((twiml(['a'.repeat(1000), 'b'.repeat(1000)]).match(/<Message>/g) || []).length, 2);
  assert.equal(twiml([]), '<?xml version="1.0" encoding="UTF-8"?><Response></Response>');
});
