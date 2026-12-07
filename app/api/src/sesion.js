// Sesiones con cookie HttpOnly (D-077). No usa la cabecera Authorization porque esa la ocupa la clave de la demo
// (acceso.js). La cookie es SameSite=Strict: otro sitio no puede hacer peticiones con la sesión de la persona.
import { config } from './config.js';
import { consulta } from './db.js';
import { nuevoToken, sha256 } from './claves.js';

// Se llama `__session` porque Firebase Hosting, que pone el dominio delante de Cloud Run (D-088), borra toda cookie
// con otro nombre antes de pasar la visita a la API.
export const COOKIE = '__session';

/** Lee una cookie de la cabecera Cookie. */
export const leerCookie = (cabecera, nombre) => {
  for (const parte of String(cabecera || '').split(';')) {
    const i = parte.indexOf('=');
    if (i > 0 && parte.slice(0, i).trim() === nombre) return decodeURIComponent(parte.slice(i + 1).trim());
  }
  return null;
};

export const cookieDeSesion = (token, segundos) => [
  `${COOKIE}=${token ? encodeURIComponent(token) : ''}`,
  'Path=/api',
  'HttpOnly',
  'SameSite=Strict',
  `Max-Age=${token ? segundos : 0}`,
  ...(config.cookieSegura ? ['Secure'] : []),
].join('; ');

/** Abre una sesión y pone la cookie en la respuesta. */
export const abrirSesion = async (reply, usuarioId) => {
  const token = nuevoToken();
  const segundos = config.sesionHoras * 3600;
  await consulta(
    `INSERT INTO sesiones (token_hash, usuario_id, expira_en) VALUES ($1, $2, now() + make_interval(secs => $3))`,
    [sha256(token), usuarioId, segundos],
  );
  reply.header('set-cookie', cookieDeSesion(token, segundos));
};

export const cerrarSesion = async (req, reply) => {
  const token = leerCookie(req.headers.cookie, COOKIE);
  if (token) await consulta('DELETE FROM sesiones WHERE token_hash = $1', [sha256(token)]);
  reply.header('set-cookie', cookieDeSesion(null, 0));
};

/** Hook: deja en req.usuario la cuenta de la sesión, o null. */
export const registrarSesiones = (app) => {
  app.decorateRequest('usuario', null);
  app.addHook('preHandler', async (req) => {
    const token = leerCookie(req.headers.cookie, COOKIE);
    if (!token) return;
    const { rows: [usuario] } = await consulta(
      `SELECT u.id, u.correo, u.telefono, u.nombre, u.rol
         FROM sesiones s JOIN usuarios u ON u.id = s.usuario_id
        WHERE s.token_hash = $1 AND s.expira_en > now()`,
      [sha256(token)],
    );
    req.usuario = usuario || null;
  });
};

/** preHandler para rutas que piden haber entrado; con roles, además, uno de ellos. */
export const requerir = (...roles) => async (req, reply) => {
  if (!req.usuario) return reply.code(401).send({ error: 'Entra a tu cuenta para continuar' });
  if (roles.length && !roles.includes(req.usuario.rol)) return reply.code(403).send({ error: 'Tu cuenta no tiene permiso para esto' });
};

export const auditar = (usuarioId, accion, objeto, detalle = null) =>
  consulta('INSERT INTO auditoria (usuario_id, accion, objeto, detalle) VALUES ($1, $2, $3, $4)',
    [usuarioId, accion, objeto, detalle ? JSON.stringify(detalle) : null]);
