// Comprueba los enlaces a las bolsas de trabajo con los formatos revisados el 30-10 (sin navegador).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { enSlug, enlacesBolsas, terminoDe } from '../src/bolsas.js';

const banco = { id: 'caja_financiera', nombre_simple: 'Cajero de banco o financiera' };
const url = (enlaces, id) => enlaces.find((e) => e.id === id).url;

test('usa las palabras con que se busca el trabajo, no el nombre largo', () => {
  assert.equal(terminoDe(banco), 'cajero de banco');
  assert.equal(terminoDe({ id: 'otra', nombre_simple: 'Mozo de Restaurante' }), 'mozo de restaurante');
});

test('slugs sin tildes ni espacios', () => {
  assert.equal(enSlug('San Martín'), 'san-martin');
  assert.equal(enSlug('almacén'), 'almacen');
  assert.equal(enSlug('Madre de Dios'), 'madre-de-dios');
});

test('cajero de banco en Lima: los cinco enlaces revisados a mano', () => {
  const e = enlacesBolsas(banco, 'Lima');
  assert.equal(e.length, 5);
  assert.equal(url(e, 'empleos_peru'), 'https://mtpe-candidatos.empleosperu.gob.pe/search-jobs?what=cajero%20de%20banco&where=Lima');
  assert.equal(url(e, 'computrabajo'), 'https://pe.computrabajo.com/trabajo-de-cajero-de-banco-en-lima');
  assert.equal(url(e, 'bumeran'), 'https://www.bumeran.com.pe/en-lima/empleos-busqueda-cajero-de-banco.html');
  assert.equal(url(e, 'indeed'), 'https://pe.indeed.com/jobs?q=cajero%20de%20banco&l=Lima');
  assert.equal(url(e, 'linkedin'), 'https://www.linkedin.com/jobs/search/?keywords=cajero%20de%20banco&location=Lima%2C%20Per%C3%BA');
});

test('sin región busca en todo el Perú', () => {
  const e = enlacesBolsas(banco, null);
  assert.equal(url(e, 'computrabajo'), 'https://pe.computrabajo.com/trabajo-de-cajero-de-banco');
  assert.equal(url(e, 'bumeran'), 'https://www.bumeran.com.pe/empleos-busqueda-cajero-de-banco.html');
  assert.match(url(e, 'linkedin'), /location=Per%C3%BA$/);
});
