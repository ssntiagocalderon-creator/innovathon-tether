// Crea (o promueve) la cuenta oficial de una persona del MTPE con rol verificador o admin (D-080).
// Uso:  CLAVE_NUEVA='<clave>' npm run cuenta:mtpe -- <correo> [verificador|admin]
// La clave va por variable de entorno, no como argumento, para que no quede en el historial de la terminal.
// Si la cuenta ya existe, solo cambia su rol (y su clave, si se pasa CLAVE_NUEVA).
import { pool } from '../src/db.js';
import { errorDeClave, hashClave, normalizarCorreo } from '../src/claves.js';

const [correoCrudo, rol = 'verificador'] = process.argv.slice(2);
const correo = normalizarCorreo(correoCrudo);
if (!correo || !['verificador', 'admin'].includes(rol)) {
  console.error("Uso: CLAVE_NUEVA='<clave>' npm run cuenta:mtpe -- <correo> [verificador|admin]");
  process.exit(1);
}
const clave = process.env.CLAVE_NUEVA || '';
const { rows: [existe] } = await pool.query('SELECT id FROM usuarios WHERE correo = $1', [correo]);
if (!existe && !clave) {
  console.error('La cuenta no existe: pasa la clave en CLAVE_NUEVA.');
  process.exit(1);
}
if (clave && errorDeClave(clave)) {
  console.error(`✗ ${errorDeClave(clave)}`);
  process.exit(1);
}
if (existe) {
  await pool.query(
    `UPDATE usuarios SET rol = $2, clave_hash = coalesce($3, clave_hash), actualizado_en = now() WHERE id = $1`,
    [existe.id, rol, clave ? await hashClave(clave) : null],
  );
} else {
  await pool.query(
    `INSERT INTO usuarios (correo, clave_hash, rol, nombre, acepta_privacidad_en) VALUES ($1, $2, $3, 'Equipo MTPE', now())`,
    [correo, await hashClave(clave), rol],
  );
}
await pool.query(`INSERT INTO auditoria (accion, objeto, detalle) VALUES ('rol_asignado', $1, $2)`, [correo, JSON.stringify({ rol })]);
console.log(`✓ ${correo} es ${rol}. Entra en la app y abre #/mtpe`);
await pool.end();
