// Cuentas de las personas (D-077 a D-079): crear cuenta, entrar, salir, mi perfil (correo y celular),
// recuperar la cuenta con un código, descargar mis datos y borrar mi cuenta (derechos ARCO, Ley 29733).
// La app sigue funcionando sin cuenta: la cuenta solo sirve para volver a ver tus pasaportes desde otro celular.
import { config } from '../config.js';
import { consulta, pool } from '../db.js';
import {
  HASH_SENUELO, enmascarar, errorDeClave, hashClave, leerIdentificador, normalizarCorreo, normalizarTelefono,
  nuevoCodigo, sha256, verificarClave,
} from '../claves.js';
import { crearLimite } from '../limite.js';
import { enviarMensaje } from '../notificador.js';
import { abrirSesion, auditar, cerrarSesion, requerir } from '../sesion.js';

const MAX_FALLOS = 5;
const BLOQUEO_MIN = 15;
const CODIGO_MIN = 15;
const CODIGO_INTENTOS = 5;

// Por IP: frena a quien prueba muchas claves o pide muchos códigos.
const limiteEntrar = crearLimite({ maximo: 20, ventanaMs: 15 * 60_000 });
const limiteRecuperar = crearLimite({ maximo: 5, ventanaMs: 15 * 60_000 });
const limiteCrear = crearLimite({ maximo: 10, ventanaMs: 60 * 60_000 });

const texto = (valor, maximo) => {
  const limpio = typeof valor === 'string' ? valor.trim() : '';
  return limpio && limpio.length <= maximo ? limpio : null;
};

const buscarPorIdentificador = async (id) => {
  const [campo, valor] = id.correo ? ['correo', id.correo] : ['telefono', id.telefono];
  return (await consulta(`SELECT * FROM usuarios WHERE ${campo} = $1`, [valor])).rows[0] || null;
};

const publico = (u) => ({ id: u.id, correo: u.correo, telefono: u.telefono, nombre: u.nombre, rol: u.rol });

const misPerfiles = async (usuarioId) => (await consulta(
  `SELECT p.id, p.ocupacion_id, o.nombre_simple AS ocupacion, p.region, p.token_publico, p.creado_en,
          count(pc.competencia_id) FILTER (WHERE pc.respuesta = 'si')::int AS confirmadas
     FROM perfiles p JOIN ocupaciones o ON o.id = p.ocupacion_id
     LEFT JOIN perfil_competencia pc ON pc.perfil_id = p.id
    WHERE p.usuario_id = $1 GROUP BY p.id, o.nombre_simple ORDER BY p.creado_en DESC`,
  [usuarioId],
)).rows;

// Si la persona hizo su pasaporte antes de crear la cuenta, lo pasa a su nombre (solo si aún no es de nadie).
const vincularPerfil = async (usuarioId, perfilId) => {
  if (!/^[0-9a-f-]{36}$/i.test(perfilId || '')) return;
  await consulta('UPDATE perfiles SET usuario_id = $1 WHERE id = $2 AND usuario_id IS NULL', [usuarioId, perfilId]);
};

export default async function rutasCuentas(app) {
  // Crear cuenta: correo o celular (uno basta), clave y aceptar el aviso de privacidad.
  app.post('/cuentas', async (req, reply) => {
    if (!limiteCrear.permitir(req.ip)) return reply.code(429).send({ error: 'Demasiados intentos. Prueba en una hora.' });
    const cuerpo = req.body || {};
    const correo = cuerpo.correo ? normalizarCorreo(cuerpo.correo) : null;
    const telefono = cuerpo.telefono ? normalizarTelefono(cuerpo.telefono) : null;
    if (cuerpo.correo && !correo) return reply.code(400).send({ error: 'El correo no es válido' });
    if (cuerpo.telefono && !telefono) return reply.code(400).send({ error: 'El celular debe tener 9 dígitos y empezar con 9' });
    if (!correo && !telefono) return reply.code(400).send({ error: 'Escribe tu correo o tu celular' });
    const errorClave = errorDeClave(cuerpo.clave);
    if (errorClave) return reply.code(400).send({ error: errorClave });
    if (cuerpo.acepta_privacidad !== true) {
      return reply.code(400).send({ error: 'Para crear tu cuenta tienes que aceptar el aviso de privacidad' });
    }
    const nombre = cuerpo.nombre ? texto(cuerpo.nombre, 60) : null;

    const { rows: [usuario] } = await consulta(
      `INSERT INTO usuarios (correo, telefono, nombre, clave_hash, acepta_privacidad_en)
       VALUES ($1, $2, $3, $4, now()) ON CONFLICT DO NOTHING RETURNING *`,
      [correo, telefono, nombre, await hashClave(cuerpo.clave)],
    );
    if (!usuario) return reply.code(409).send({ error: 'Ya hay una cuenta con ese correo o celular. Entra o recupera tu cuenta.' });
    await vincularPerfil(usuario.id, cuerpo.perfil_id);
    await abrirSesion(reply, usuario.id);
    return { usuario: publico(usuario) };
  });

  // Entrar con correo o celular y clave. 5 fallos seguidos bloquean la cuenta 15 minutos.
  app.post('/sesion', async (req, reply) => {
    if (!limiteEntrar.permitir(req.ip)) return reply.code(429).send({ error: 'Demasiados intentos. Prueba en 15 minutos.' });
    const { identificador, clave, perfil_id: perfilId } = req.body || {};
    const id = leerIdentificador(identificador);
    const usuario = id ? await buscarPorIdentificador(id) : null;
    const MENSAJE = 'Correo, celular o clave incorrectos';
    if (!usuario) {
      await verificarClave(String(clave || ''), HASH_SENUELO); // mismo tiempo de respuesta exista o no la cuenta
      return reply.code(401).send({ error: MENSAJE });
    }
    if (usuario.bloqueado_hasta && new Date(usuario.bloqueado_hasta) > new Date()) {
      return reply.code(429).send({ error: `Por seguridad, tu cuenta está en pausa ${BLOQUEO_MIN} minutos. También puedes recuperarla.` });
    }
    if (!(await verificarClave(String(clave || ''), usuario.clave_hash))) {
      await consulta(
        `UPDATE usuarios SET intentos_fallidos = intentos_fallidos + 1,
           bloqueado_hasta = CASE WHEN intentos_fallidos + 1 >= $2 THEN now() + make_interval(mins => $3) ELSE NULL END
         WHERE id = $1`,
        [usuario.id, MAX_FALLOS, BLOQUEO_MIN],
      );
      return reply.code(401).send({ error: MENSAJE });
    }
    await consulta('UPDATE usuarios SET intentos_fallidos = 0, bloqueado_hasta = NULL WHERE id = $1', [usuario.id]);
    await vincularPerfil(usuario.id, perfilId);
    await abrirSesion(reply, usuario.id);
    return { usuario: publico(usuario) };
  });

  app.delete('/sesion', async (req, reply) => {
    await cerrarSesion(req, reply);
    return { ok: true };
  });

  // Mi cuenta: datos y pasaportes.
  app.get('/cuentas/yo', { preHandler: requerir() }, async (req) => ({
    usuario: req.usuario,
    perfiles: await misPerfiles(req.usuario.id),
  }));

  // Cambiar nombre, correo o celular. Debe quedar al menos uno de los dos para poder recuperar la cuenta.
  app.put('/cuentas/yo', { preHandler: requerir() }, async (req, reply) => {
    const cuerpo = req.body || {};
    const cambios = { ...req.usuario };
    if ('nombre' in cuerpo) cambios.nombre = cuerpo.nombre ? texto(cuerpo.nombre, 60) : null;
    if ('correo' in cuerpo) {
      cambios.correo = cuerpo.correo ? normalizarCorreo(cuerpo.correo) : null;
      if (cuerpo.correo && !cambios.correo) return reply.code(400).send({ error: 'El correo no es válido' });
    }
    if ('telefono' in cuerpo) {
      cambios.telefono = cuerpo.telefono ? normalizarTelefono(cuerpo.telefono) : null;
      if (cuerpo.telefono && !cambios.telefono) return reply.code(400).send({ error: 'El celular debe tener 9 dígitos y empezar con 9' });
    }
    if (!cambios.correo && !cambios.telefono) {
      return reply.code(400).send({ error: 'Deja al menos tu correo o tu celular: sin ellos no podrías recuperar tu cuenta' });
    }
    try {
      const { rows: [u] } = await consulta(
        `UPDATE usuarios SET nombre = $2, correo = $3, telefono = $4, actualizado_en = now() WHERE id = $1 RETURNING *`,
        [req.usuario.id, cambios.nombre, cambios.correo, cambios.telefono],
      );
      return { usuario: publico(u) };
    } catch (error) {
      if (error.code === '23505') return reply.code(409).send({ error: 'Ese correo o celular ya es de otra cuenta' });
      throw error;
    }
  });

  // Cambiar la clave conociendo la actual. Cierra las demás sesiones.
  app.put('/cuentas/yo/clave', { preHandler: requerir() }, async (req, reply) => {
    const { actual, nueva } = req.body || {};
    const { rows: [u] } = await consulta('SELECT clave_hash FROM usuarios WHERE id = $1', [req.usuario.id]);
    if (!(await verificarClave(String(actual || ''), u.clave_hash))) return reply.code(400).send({ error: 'La clave actual no es correcta' });
    const errorClave = errorDeClave(nueva);
    if (errorClave) return reply.code(400).send({ error: errorClave });
    await consulta('UPDATE usuarios SET clave_hash = $2, actualizado_en = now() WHERE id = $1', [req.usuario.id, await hashClave(nueva)]);
    await consulta('DELETE FROM sesiones WHERE usuario_id = $1', [req.usuario.id]);
    await abrirSesion(reply, req.usuario.id);
    return { ok: true };
  });

  // Guardar en mi cuenta un pasaporte hecho sin haber entrado.
  app.post('/cuentas/yo/perfiles', { preHandler: requerir() }, async (req) => {
    await vincularPerfil(req.usuario.id, req.body?.perfil_id);
    return { perfiles: await misPerfiles(req.usuario.id) };
  });

  // Derecho de acceso: todo lo que la app guarda de la persona, en un JSON.
  app.get('/cuentas/yo/datos', { preHandler: requerir() }, async (req, reply) => {
    const { rows: [u] } = await consulta(
      'SELECT id, correo, telefono, nombre, rol, acepta_privacidad_en, creado_en, actualizado_en FROM usuarios WHERE id = $1',
      [req.usuario.id],
    );
    const { rows: perfiles } = await consulta('SELECT * FROM perfiles WHERE usuario_id = $1', [u.id]);
    const ids = perfiles.map((p) => p.id);
    const { rows: respuestas } = await consulta('SELECT * FROM perfil_competencia WHERE perfil_id = ANY($1)', [ids]);
    const { rows: postulaciones } = await consulta(
      `SELECT p.aviso_id, a.titulo, e.razon_social AS empresa, p.contacto, p.estado, p.creado_en
         FROM postulaciones p JOIN avisos a ON a.id = p.aviso_id JOIN empresas e ON e.id = a.empresa_id
        WHERE p.perfil_id = ANY($1)`,
      [ids],
    );
    reply.header('content-disposition', 'attachment; filename="mis-datos-purichamba.json"');
    return { generado_en: new Date().toISOString(), cuenta: u, perfiles, respuestas, postulaciones };
  });

  // Derecho de supresión: borra la cuenta, sus pasaportes, respuestas y postulaciones. No se puede deshacer.
  app.delete('/cuentas/yo', { preHandler: requerir() }, async (req, reply) => {
    const { clave } = req.body || {};
    const { rows: [u] } = await consulta('SELECT clave_hash, rol FROM usuarios WHERE id = $1', [req.usuario.id]);
    if (!(await verificarClave(String(clave || ''), u.clave_hash))) return reply.code(400).send({ error: 'La clave no es correcta' });
    await consulta('DELETE FROM usuarios WHERE id = $1', [req.usuario.id]); // perfiles y sesiones caen en cascada
    await auditar(req.usuario.id, 'cuenta_borrada', null, { rol: u.rol });
    await cerrarSesion(req, reply);
    return { ok: true };
  });

  // Recuperar la cuenta, paso 1: pedir un código. La respuesta es la misma exista o no la cuenta.
  app.post('/recuperacion', async (req, reply) => {
    if (!limiteRecuperar.permitir(req.ip)) return reply.code(429).send({ error: 'Demasiados pedidos. Prueba en 15 minutos.' });
    const id = leerIdentificador(req.body?.identificador);
    if (!id) return reply.code(400).send({ error: 'Escribe el correo o el celular de tu cuenta' });
    const respuesta = { ok: true, enviado_a: enmascarar(id), minutos: CODIGO_MIN };
    const usuario = await buscarPorIdentificador(id);
    if (!usuario) return respuesta;

    const codigo = nuevoCodigo();
    const canal = id.correo ? 'correo' : 'sms';
    await consulta('UPDATE recuperaciones SET usado_en = now() WHERE usuario_id = $1 AND usado_en IS NULL', [usuario.id]);
    await consulta(
      `INSERT INTO recuperaciones (usuario_id, canal, codigo_hash, expira_en)
       VALUES ($1, $2, $3, now() + make_interval(mins => $4))`,
      [usuario.id, canal, sha256(`${usuario.id}:${codigo}`), CODIGO_MIN],
    );
    await enviarMensaje({
      canal,
      destino: id.correo || id.telefono,
      asunto: 'Tu código de PURICHAMBA',
      cuerpo: `Tu código para recuperar tu cuenta de PURICHAMBA es ${codigo}. Vence en ${CODIGO_MIN} minutos. `
        + 'Si no lo pediste, ignora este mensaje. Nadie del Ministerio te pedirá este código.',
    }, req.log);
    return config.notificador.modo === 'demo' ? { ...respuesta, codigo_demo: codigo } : respuesta;
  });

  // Recuperar la cuenta, paso 2: código + clave nueva. Cierra todas las sesiones y entra.
  app.post('/recuperacion/confirmar', async (req, reply) => {
    if (!limiteRecuperar.permitir(`c:${req.ip}`)) return reply.code(429).send({ error: 'Demasiados intentos. Prueba en 15 minutos.' });
    const { identificador, codigo, clave } = req.body || {};
    const id = leerIdentificador(identificador);
    const usuario = id ? await buscarPorIdentificador(id) : null;
    const INVALIDO = 'El código no es correcto o ya venció. Pide uno nuevo.';
    if (!usuario) return reply.code(400).send({ error: INVALIDO });
    const errorClave = errorDeClave(clave);
    if (errorClave) return reply.code(400).send({ error: errorClave });

    const cliente = await pool.connect();
    try {
      await cliente.query('BEGIN');
      const { rows: [rec] } = await cliente.query(
        `SELECT * FROM recuperaciones WHERE usuario_id = $1 AND usado_en IS NULL AND expira_en > now()
          ORDER BY creado_en DESC LIMIT 1 FOR UPDATE`,
        [usuario.id],
      );
      if (!rec || rec.intentos >= CODIGO_INTENTOS) {
        await cliente.query('ROLLBACK');
        return reply.code(400).send({ error: INVALIDO });
      }
      if (rec.codigo_hash !== sha256(`${usuario.id}:${String(codigo || '').trim()}`)) {
        await cliente.query('UPDATE recuperaciones SET intentos = intentos + 1 WHERE id = $1', [rec.id]);
        await cliente.query('COMMIT');
        return reply.code(400).send({ error: INVALIDO });
      }
      await cliente.query('UPDATE recuperaciones SET usado_en = now() WHERE id = $1', [rec.id]);
      await cliente.query(
        `UPDATE usuarios SET clave_hash = $2, intentos_fallidos = 0, bloqueado_hasta = NULL, actualizado_en = now() WHERE id = $1`,
        [usuario.id, await hashClave(clave)],
      );
      await cliente.query('DELETE FROM sesiones WHERE usuario_id = $1', [usuario.id]);
      await cliente.query('COMMIT');
    } catch (error) {
      await cliente.query('ROLLBACK');
      throw error;
    } finally {
      cliente.release();
    }
    await abrirSesion(reply, usuario.id);
    return { usuario: publico(usuario) };
  });
}
