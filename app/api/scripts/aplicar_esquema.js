// Aplica, en orden, todos los archivos sql/NNN_*.sql a la base de datos de DATABASE_URL.
// Todos son idempotentes: se puede correr varias veces sin borrar datos.
import { readFileSync, readdirSync } from 'node:fs';
import { pool } from '../src/db.js';

const carpeta = new URL('../sql/', import.meta.url);
const archivos = readdirSync(carpeta).filter((a) => /^\d{3}_.+\.sql$/.test(a)).sort();
for (const archivo of archivos) {
  await pool.query(readFileSync(new URL(archivo, carpeta), 'utf8'));
  console.log(`✓ ${archivo}`);
}
console.log('✓ Esquema aplicado');
await pool.end();
