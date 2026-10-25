import { crearApp } from './app.js';
import { config } from './config.js';
import { pool } from './db.js';
import { cerrarIa } from './ia.js';

const app = await crearApp();

const cerrar = async () => {
  await app.close();
  await cerrarIa();
  await pool.end();
  process.exit(0);
};
process.on('SIGINT', cerrar);
process.on('SIGTERM', cerrar);

await app.listen({ port: config.puerto, host: config.host });
app.log.info(`IA en modo: ${config.iaModo}`);
if (!config.accesoClave) {
  app.log.warn('ACCESO_CLAVE vacía: la app no pide clave. No la expongas con ngrok sin definirla en .env');
}
