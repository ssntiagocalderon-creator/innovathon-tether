// Precalcula coincidencias entre competencias y el grafo de transiciones.
//   1. Vectoriza las competencias con QVAC (si IA_MODO=qvac) y guarda los vectores.
//   2. Compara cada par de competencias de ocupaciones distintas.
//   3. Aplica las equivalencias validadas por el equipo (datos/equivalencias.csv), que mandan sobre el umbral.
//   4. Calcula la cobertura ocupación → ocupación con la fórmula fija.
// Imprime los pares más parecidos para ayudar a calibrar el umbral (Plan, sección 10.3).
import { readFileSync } from 'node:fs';
import { config } from '../src/config.js';
import { aVector, pool } from '../src/db.js';
import { calcularCobertura, decidirPar } from '../src/cobertura.js';
import { cerrarIa, vectorizar } from '../src/ia.js';
import { coseno, leerCsv, similitudLexica } from '../src/texto.js';

const equivalencias = new Map(
  leerCsv(readFileSync(new URL('../../datos/equivalencias.csv', import.meta.url), 'utf8'))
    .map((f) => [[f.codigo_a, f.codigo_b].sort().join('|'), f.es_equivalente.toLowerCase().startsWith('s')]),
);

try {
  const { rows: competencias } = await pool.query('SELECT id, ocupacion_id, descripcion, texto_simple FROM competencias ORDER BY id');
  const { rows: ocupaciones } = await pool.query('SELECT id FROM ocupaciones WHERE NOT sin_perfil');

  const usarEmbeddings = config.iaModo === 'qvac';
  const umbral = usarEmbeddings ? config.umbralEmbeddings : config.umbralLexico;
  console.log(`Modo: ${usarEmbeddings ? `embeddings QVAC (${config.modeloEmbeddings})` : 'léxico (sin IA)'} · umbral ${umbral}`);

  let vectores = new Map();
  if (usarEmbeddings) {
    const lista = await vectorizar(competencias.map((c) => c.descripcion));
    vectores = new Map(competencias.map((c, i) => [c.id, lista[i]]));
    for (const c of competencias) {
      await pool.query('UPDATE competencias SET embedding = $2 WHERE id = $1', [c.id, aVector(vectores.get(c.id))]);
    }
    console.log(`✓ ${competencias.length} competencias vectorizadas (${lista[0]?.length} dimensiones)`);
  }

  const pares = new Map();
  const filas = [];
  for (let i = 0; i < competencias.length; i += 1) {
    for (let j = i + 1; j < competencias.length; j += 1) {
      const a = competencias[i];
      const b = competencias[j];
      if (a.ocupacion_id === b.ocupacion_id) continue;
      const similitud = usarEmbeddings
        ? coseno(vectores.get(a.id), vectores.get(b.id))
        : similitudLexica(a.descripcion, b.descripcion);
      const clave = [a.id, b.id].sort().join('|');
      const decision = decidirPar({ similitud, validacion: equivalencias.get(clave), umbral });
      const par = { a: a.id, b: b.id, similitud: Number(similitud.toFixed(4)), ...decision };
      pares.set(`${a.id}|${b.id}`, par);
      filas.push(par);
    }
  }

  const porOcupacion = new Map(ocupaciones.map((o) => [o.id, competencias.filter((c) => c.ocupacion_id === o.id).map((c) => c.id)]));
  let total = 0;
  const cliente = await pool.connect();
  try {
    await cliente.query('BEGIN');
    await cliente.query('TRUNCATE coincidencias, transiciones');
    for (const p of filas) {
      await cliente.query(
        'INSERT INTO coincidencias (a, b, similitud, metodo, es_equivalente) VALUES ($1, $2, $3, $4, $5)',
        [p.a, p.b, p.similitud, p.metodo, p.es_equivalente],
      );
    }
    for (const origen of ocupaciones) {
      for (const destino of ocupaciones) {
        if (origen.id === destino.id) continue;
        const cob = calcularCobertura(porOcupacion.get(origen.id), porOcupacion.get(destino.id), pares);
        await cliente.query(
          'INSERT INTO transiciones (origen, destino, tiene, total, compartidas, faltantes) VALUES ($1, $2, $3, $4, $5, $6)',
          [origen.id, destino.id, cob.tiene, cob.total, JSON.stringify(cob.compartidas), JSON.stringify(cob.faltantes)],
        );
        total += 1;
      }
    }
    await cliente.query('COMMIT');
  } catch (error) {
    await cliente.query('ROLLBACK');
    throw error;
  } finally {
    cliente.release();
  }

  console.log(`✓ ${filas.length} pares comparados · ${filas.filter((p) => p.es_equivalente).length} equivalentes · ${total} transiciones`);
  console.log('\nPares más parecidos (para calibrar el umbral):');
  console.table(
    [...filas].sort((x, y) => y.similitud - x.similitud).slice(0, 15)
      .map((p) => ({ a: p.a, b: p.b, similitud: p.similitud, metodo: p.metodo, equivalente: p.es_equivalente })),
  );
} catch (error) {
  console.error('✗', error.message);
  process.exitCode = 1;
} finally {
  await cerrarIa();
  await pool.end();
}
