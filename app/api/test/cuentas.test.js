import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  enmascarar, errorDeClave, hashClave, leerIdentificador, normalizarCorreo, normalizarTelefono, verificarClave, HASH_SENUELO,
} from '../src/claves.js';
import { crearLimite } from '../src/limite.js';
import { leerCookie } from '../src/sesion.js';
import { activoYHabido, leerLineaPadron } from '../src/padron.js';

test('la clave se guarda con hash y sal, y se verifica', async () => {
  const a = await hashClave('mi perro toby');
  const b = await hashClave('mi perro toby');
  assert.notEqual(a, b, 'cada hash lleva su propia sal');
  assert.ok(a.startsWith('scrypt$16384$8$1$'));
  assert.equal(await verificarClave('mi perro toby', a), true);
  assert.equal(await verificarClave('mi perro tobi', a), false);
  assert.equal(await verificarClave('lo que sea', HASH_SENUELO), false);
  assert.equal(await verificarClave('x', 'basura'), false);
});

test('claves cortas u obvias se rechazan con un mensaje claro', () => {
  assert.match(errorDeClave('1234567'), /8 caracteres/);
  assert.match(errorDeClave('12345678'), /fácil de adivinar/);
  assert.match(errorDeClave('aaaaaaaaa'), /fácil de adivinar/);
  assert.equal(errorDeClave('mi perro toby'), null);
  assert.ok(errorDeClave(undefined));
});

test('celular peruano: acepta espacios y +51, rechaza fijos y largos raros', () => {
  assert.equal(normalizarTelefono('987 654 321'), '+51987654321');
  assert.equal(normalizarTelefono('+51 987-654-321'), '+51987654321');
  assert.equal(normalizarTelefono('51987654321'), '+51987654321');
  assert.equal(normalizarTelefono('014567890'), null);
  assert.equal(normalizarTelefono('98765432'), null);
  assert.equal(normalizarTelefono(''), null);
});

test('correo en minúsculas; identificador decide entre correo y celular', () => {
  assert.equal(normalizarCorreo(' Ana.Perez@Correo.PE '), 'ana.perez@correo.pe');
  assert.equal(normalizarCorreo('ana@correo'), null);
  assert.deepEqual(leerIdentificador('ANA@correo.pe'), { correo: 'ana@correo.pe' });
  assert.deepEqual(leerIdentificador('987654321'), { telefono: '+51987654321' });
  assert.equal(leerIdentificador('hola'), null);
});

test('enmascarar no revela el dato completo', () => {
  assert.equal(enmascarar({ telefono: '+51987654321' }), '+51 ••• ••• 321');
  assert.equal(enmascarar({ correo: 'ana@correo.pe' }), 'a••@correo.pe');
});

test('límite por ventana', () => {
  const limite = crearLimite({ maximo: 2, ventanaMs: 1000 });
  assert.equal(limite.permitir('ip', 0), true);
  assert.equal(limite.permitir('ip', 10), true);
  assert.equal(limite.permitir('ip', 20), false);
  assert.equal(limite.permitir('otra', 20), true);
  assert.equal(limite.permitir('ip', 1001), true, 'la ventana se reinicia');
});

test('lee la cookie de sesión entre otras', () => {
  assert.equal(leerCookie('a=1; purichamba_sesion=abc%2Dd; b=2', 'purichamba_sesion'), 'abc-d');
  assert.equal(leerCookie('a=1', 'purichamba_sesion'), null);
  assert.equal(leerCookie(undefined, 'x'), null);
});

test('padrón reducido de SUNAT: lee la línea y decide activo y habido', () => {
  assert.equal(leerLineaPadron('RUC|NOMBRE O RAZÓN SOCIAL|ESTADO DEL CONTRIBUYENTE|CONDICIÓN DE DOMICILIO|UBIGEO'), null);
  const fila = leerLineaPadron('20131370645|MINISTERIO DE TRABAJO Y PROMOCION DEL EMPLEO|ACTIVO|HABIDO|150101|AV.|');
  assert.deepEqual(fila, { ruc: '20131370645', razon_social: 'MINISTERIO DE TRABAJO Y PROMOCION DEL EMPLEO', estado: 'ACTIVO', condicion: 'HABIDO' });
  assert.equal(activoYHabido(fila), true);
  assert.equal(activoYHabido({ ...fila, condicion: 'NO HABIDO' }), false);
  assert.equal(activoYHabido(null), false);
});
