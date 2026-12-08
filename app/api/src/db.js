import pg from 'pg';
import { config } from './config.js';

export const pool = new pg.Pool({ connectionString: config.databaseUrl });

// Conexión directa (sin pooler) para migraciones: en Neon, el pooler (PgBouncer) no es para cambios de esquema.
// En local es la misma base que `pool`.
export const crearPoolDirecto = () => new pg.Pool({ connectionString: config.databaseUrlDirecta, max: 1 });

export const consulta = (texto, valores) => pool.query(texto, valores);

// pgvector recibe los vectores como texto '[0.1,0.2,...]'
export const aVector = (arreglo) => (arreglo ? `[${arreglo.join(',')}]` : null);
