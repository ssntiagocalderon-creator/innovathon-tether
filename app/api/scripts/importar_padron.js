// Carga el padrón reducido de SUNAT a la tabla padron_sunat (D-080).
// Uso: npm run padron:importar -- <ruta a padron_reducido_ruc.txt> [--solo-20]
// El archivo se descarga de SUNAT (https://www.sunat.gob.pe/descargaPRR/mrc137_padron_reducido.html) y está en
// ISO-8859-1. --solo-20 carga solo personas jurídicas (RUC 20...), para que la base local no crezca de más.
import { createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
import { pool } from '../src/db.js';
import { leerLineaPadron } from '../src/padron.js';

const [archivo, ...opciones] = process.argv.slice(2);
if (!archivo) {
  console.error('Uso: npm run padron:importar -- <padron_reducido_ruc.txt> [--solo-20]');
  process.exit(1);
}
const solo20 = opciones.includes('--solo-20');

const lector = createInterface({ input: createReadStream(archivo, { encoding: 'latin1' }), crlfDelay: Infinity });
let lote = [];
let total = 0;
const guardar = async () => {
  if (lote.length === 0) return;
  const valores = [];
  const filas = lote.map((r, i) => {
    valores.push(r.ruc, r.razon_social, r.estado, r.condicion);
    return `($${i * 4 + 1}, $${i * 4 + 2}, $${i * 4 + 3}, $${i * 4 + 4})`;
  });
  await pool.query(
    `INSERT INTO padron_sunat (ruc, razon_social, estado, condicion) VALUES ${filas.join(',')}
     ON CONFLICT (ruc) DO UPDATE SET razon_social = EXCLUDED.razon_social, estado = EXCLUDED.estado,
       condicion = EXCLUDED.condicion, cargado_en = now()`,
    valores,
  );
  total += lote.length;
  lote = [];
  if (total % 100_000 < 1000) console.log(`  ${total.toLocaleString('es-PE')} RUC…`);
};

for await (const linea of lector) {
  const r = leerLineaPadron(linea);
  if (!r || (solo20 && !r.ruc.startsWith('20'))) continue;
  lote.push(r);
  if (lote.length >= 1000) await guardar();
}
await guardar();
console.log(`✓ ${total.toLocaleString('es-PE')} RUC cargados del padrón de SUNAT`);
await pool.end();
