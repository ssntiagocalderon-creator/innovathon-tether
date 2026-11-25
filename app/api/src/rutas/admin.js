// Panel del MTPE (D-080): verificadores revisan las empresas registradas con el padrón de SUNAT como evidencia,
// y ven cifras agregadas del uso de la app (sin datos personales). Solo cuentas con rol verificador o admin.
import { consulta } from '../db.js';
import { auditar, requerir } from '../sesion.js';
import { consultarPadron } from '../padron.js';

const ESTADOS = new Set(['pendiente', 'verificada', 'rechazada']);

export default async function rutasAdmin(app) {
  const soloMtpe = { preHandler: requerir('verificador', 'admin') };

  // Empresas por estado de verificación, con lo que dice el padrón de SUNAT si está cargado.
  app.get('/admin/empresas', soloMtpe, async (req) => {
    const estado = ESTADOS.has(req.query.estado) ? req.query.estado : 'pendiente';
    const { rows } = await consulta(
      `SELECT e.id, e.ruc, e.razon_social, e.region, e.correo, e.verificacion_estado, e.verificacion_nota,
              e.verificacion_fuente, e.verificada_en, e.creado_en, count(a.id)::int AS avisos
         FROM empresas e LEFT JOIN avisos a ON a.empresa_id = e.id
        WHERE e.verificacion_estado = $1 GROUP BY e.id ORDER BY e.creado_en`,
      [estado],
    );
    const empresas = [];
    for (const e of rows) empresas.push({ ...e, padron: await consultarPadron(e.ruc) });
    return empresas;
  });

  // Verificar o rechazar una empresa. La decisión es de la persona verificadora, con una nota obligatoria si rechaza.
  app.post('/admin/empresas/:id/verificacion', soloMtpe, async (req, reply) => {
    const { estado, nota } = req.body || {};
    if (!['verificada', 'rechazada', 'pendiente'].includes(estado)) return reply.code(400).send({ error: 'Estado no válido' });
    const notaLimpia = typeof nota === 'string' ? nota.trim().slice(0, 500) : '';
    if (estado === 'rechazada' && !notaLimpia) return reply.code(400).send({ error: 'Escribe el motivo del rechazo' });
    if (!/^[0-9a-f-]{36}$/i.test(req.params.id)) return reply.code(404).send({ error: 'Empresa no encontrada' });
    const { rows: [empresa] } = await consulta('SELECT id, ruc FROM empresas WHERE id = $1', [req.params.id]);
    if (!empresa) return reply.code(404).send({ error: 'Empresa no encontrada' });
    const padron = await consultarPadron(empresa.ruc);
    const fuente = padron
      ? `Padrón reducido SUNAT (cargado ${padron.cargado_en.toISOString().slice(0, 10)}): ${padron.estado} / ${padron.condicion}`
      : 'Revisión manual (consulta RUC de SUNAT)';
    await consulta(
      `UPDATE empresas SET verificacion_estado = $2, verificada = ($2 = 'verificada'), verificacion_nota = $3,
              verificacion_fuente = $4, verificada_por = $5, verificada_en = now()
        WHERE id = $1`,
      [empresa.id, estado, notaLimpia || null, fuente, req.usuario.id],
    );
    // Una empresa rechazada deja de mostrar sus avisos.
    if (estado === 'rechazada') await consulta('UPDATE avisos SET activo = false WHERE empresa_id = $1', [empresa.id]);
    await auditar(req.usuario.id, `empresa_${estado}`, empresa.ruc, { nota: notaLimpia || null, fuente });
    return { ok: true, fuente };
  });

  // Cifras agregadas para el MTPE. Sin datos personales: solo conteos.
  app.get('/admin/resumen', soloMtpe, async () => {
    const uno = async (sql) => (await consulta(sql)).rows[0];
    const [cuentas, perfiles, empresas, avisos, postulaciones] = await Promise.all([
      uno(`SELECT count(*)::int AS total FROM usuarios WHERE rol = 'persona'`),
      uno(`SELECT count(*)::int AS total, count(*) FILTER (WHERE token_publico IS NOT NULL)::int AS compartidos FROM perfiles`),
      uno(`SELECT count(*) FILTER (WHERE verificacion_estado = 'pendiente')::int AS pendientes,
                  count(*) FILTER (WHERE verificacion_estado = 'verificada')::int AS verificadas,
                  count(*) FILTER (WHERE verificacion_estado = 'rechazada')::int AS rechazadas FROM empresas`),
      uno('SELECT count(*) FILTER (WHERE activo)::int AS activos FROM avisos'),
      uno('SELECT count(*)::int AS total FROM postulaciones'),
    ]);
    const { rows: porOcupacion } = await consulta(
      `SELECT o.nombre_simple AS ocupacion, count(p.id)::int AS perfiles
         FROM ocupaciones o LEFT JOIN perfiles p ON p.ocupacion_id = o.id
        WHERE o.es_origen GROUP BY o.nombre_simple ORDER BY perfiles DESC`,
    );
    return { cuentas, perfiles, empresas, avisos, postulaciones, por_ocupacion: porOcupacion };
  });

  // Últimas acciones del panel (quién verificó qué). Solo admin.
  app.get('/admin/auditoria', { preHandler: requerir('admin') }, async () => (await consulta(
    `SELECT a.id, a.accion, a.objeto, a.detalle, a.creado_en, coalesce(u.correo, u.telefono) AS quien
       FROM auditoria a LEFT JOIN usuarios u ON u.id = a.usuario_id ORDER BY a.id DESC LIMIT 100`,
  )).rows);
}
