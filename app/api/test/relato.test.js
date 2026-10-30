import { test } from 'node:test';
import assert from 'node:assert/strict';
import { partesDelRelato } from '../src/ia.js';

test('un relato corto queda en una sola parte', () => {
  assert.deepEqual(partesDelRelato('Atiendo a los clientes. Cuadro la caja.'), ['Atiendo a los clientes. Cuadro la caja.']);
});

test('un relato largo se corta entre frases y no pierde texto', () => {
  const relato = Array.from({ length: 40 }, (_, i) => `Frase número ${i} de lo que hago en mi trabajo.`).join(' ');
  const partes = partesDelRelato(relato, 200);
  assert.ok(partes.length > 1);
  assert.ok(partes.every((p) => p.length <= 200));
  assert.equal(partes.join(''), relato);
  assert.ok(partes.slice(0, -1).every((p) => p.trimEnd().endsWith('.')));
});

test('una frase sin puntos más larga que el máximo también se corta', () => {
  const partes = partesDelRelato('a'.repeat(450), 200);
  assert.deepEqual(partes.map((p) => p.length), [200, 200, 50]);
});
