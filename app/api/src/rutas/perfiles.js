import { randomBytes } from 'node:crypto';
import { consulta, pool } from '../db.js';
import { rotulo } from '../cobertura.js';
import { proponerCompetencias } from '../ia.js';
import { cargarPares, competenciasDe, obtenerOcupacion } from '../repositorio.js';
import { detalleTransicion } from './transiciones.js';
import { coberturaPorTareas } from '../tareas.js';

const RESPUESTAS = new Set(['si', 'a_veces', 'no', 'no_seguro']);
const LIMITE_DESCRIPCION = 2000;

const obtenerPerfil = async (id) => {
  if (!/^[0-9a-f-]{36}$/i.test(id)) return null;
  return (await consulta('SELECT * FROM perfiles WHERE id = $1', [id])).rows[0] || null;
};

// Solo cuenta lo que la persona confirmó con "Sí, lo hago".
const confirmadasDe = async (perfilId) =>
  (await consulta(
    `SELECT competencia_id FROM perfil_competencia WHERE perfil_id = $1 AND respuesta = 'si'`,
    [perfilId],
  )).rows.map((r) => r.competencia_id);

export default async function rutasPerfiles(app) {
  // Pantalla 2: la persona elige su ocupación y escribe brevemente qué sabe hacer.
  // Devuelve las competencias de su ocupación; las que la IA o las reglas proponen vienen con su cita.
  app.post('/perfiles', async (req, reply) => {
    const { ocupacion_id: ocupacionId, descripcion = '', region = null } = req.body || {};
    const ocupacion = await obtenerOcupacion(ocupacionId);
    if (!ocupacion) return reply.code(400).send({ error: 'Ocupación no válida' });
    if (descripcion.length > LIMITE_DESCRIPCION) return reply.code(400).send({ error: 'Descripción demasiado larga' });

    const competencias = await competenciasDe(ocupacion.id);
    const { propuestas, propuesta_por: propuestaPor } = await proponerCompetencias(descripcion, competencias);
    const porCodigo = new Map(propuestas.map((p) => [p.codigo, p.cita]));

    const cliente = await pool.connect();
    try {
      await cliente.query('BEGIN');
      const { rows: [perfil] } = await cliente.query(
        'INSERT INTO perfiles (ocupacion_id, descripcion, region) VALUES ($1, $2, $3) RETURNING id',
        [ocupacion.id, descripcion || null, region],
      );
      for (const c of competencias) {
        // Ninguna respuesta queda marcada de antemano (D-004): respuesta = NULL.
        await cliente.query(
          `INSERT INTO perfil_competencia (perfil_id, competencia_id, respuesta, propuesta_por, cita)
           VALUES ($1, $2, NULL, $3, $4)`,
          [perfil.id, c.id, porCodigo.has(c.id) ? propuestaPor : null, porCodigo.get(c.id) || null],
        );
      }
      await cliente.query('COMMIT');
      return {
        perfil_id: perfil.id,
        ocupacion: { id: ocupacion.id, nombre_simple: ocupacion.nombre_simple },
        competencias: competencias.map((c) => ({
          ...c,
          propuesta: porCodigo.has(c.id),
          cita: porCodigo.get(c.id) || null,
        })),
        propuesta_por: propuestaPor,
      };
    } catch (error) {
      await cliente.query('ROLLBACK');
      throw error;
    } finally {
      cliente.release();
    }
  });

  // La persona responde Sí / A veces / No / No estoy seguro por cada competencia.
  app.put('/perfiles/:id/respuestas', async (req, reply) => {
    const perfil = await obtenerPerfil(req.params.id);
    if (!perfil) return reply.code(404).send({ error: 'Perfil no encontrado' });
    const respuestas = req.body?.respuestas;
    if (!Array.isArray(respuestas)) return reply.code(400).send({ error: 'Falta respuestas[]' });
    for (const r of respuestas) {
      if (!RESPUESTAS.has(r.respuesta)) return reply.code(400).send({ error: `Respuesta no válida: ${r.respuesta}` });
      await consulta(
        `UPDATE perfil_competencia SET respuesta = $3 WHERE perfil_id = $1 AND competencia_id = $2`,
        [perfil.id, r.competencia_id, r.respuesta],
      );
    }
    return { ok: true, confirmadas: (await confirmadasDe(perfil.id)).length };
  });

  // Pantalla 3 (con perfil): transiciones calculadas con lo que la persona confirmó.
  app.get('/perfiles/:id/transiciones', async (req, reply) => {
    const perfil = await obtenerPerfil(req.params.id);
    if (!perfil) return reply.code(404).send({ error: 'Perfil no encontrado' });
    const confirmadas = await confirmadasDe(perfil.id);
    const pares = await cargarPares();
    const { rows: destinos } = await consulta(
      'SELECT id, nombre, nombre_simple FROM ocupaciones WHERE id <> $1 AND NOT sin_perfil',
      [perfil.ocupacion_id],
    );
    const resultado = [];
    for (const d of destinos) {
      const ids = (await competenciasDe(d.id)).map((c) => c.id);
      if (ids.length === 0) continue;
      const cob = coberturaPorTareas(confirmadas, d.id, ids, pares);
      if (cob.tiene === 0) continue; // el mapa muestra solo caminos con alguna tarea en común
      resultado.push({
        destino: d.id, nombre_simple: d.nombre_simple, nombre: d.nombre,
        tiene: cob.tiene, total: cob.total, porcentaje: cob.porcentaje, rotulo: rotulo(cob),
      });
    }
    return resultado.sort((a, b) => b.porcentaje - a.porcentaje || b.tiene - a.tiene);
  });

  // Pantalla 4 (con perfil): detalle de la transición con lo que la persona confirmó.
  app.get('/perfiles/:id/transiciones/:destino', async (req, reply) => {
    const perfil = await obtenerPerfil(req.params.id);
    const destino = await obtenerOcupacion(req.params.destino);
    if (!perfil || !destino) return reply.code(404).send({ error: 'No encontrado' });
    const origen = await obtenerOcupacion(perfil.ocupacion_id);
    const cobertura = coberturaPorTareas(
      await confirmadasDe(perfil.id),
      destino.id,
      (await competenciasDe(destino.id)).map((c) => c.id),
      await cargarPares(),
    );
    return detalleTransicion({ origen, destino, cobertura });
  });

  // "Compartir mi perfil" (D-050): crea un enlace de solo lectura. Lo decide la persona.
  app.post('/perfiles/:id/compartir', async (req, reply) => {
    const perfil = await obtenerPerfil(req.params.id);
    if (!perfil) return reply.code(404).send({ error: 'Perfil no encontrado' });
    const token = perfil.token_publico || randomBytes(12).toString('base64url');
    await consulta('UPDATE perfiles SET token_publico = $2 WHERE id = $1', [perfil.id, token]);
    return { token };
  });

  // Pasaporte público: solo competencias confirmadas, sin datos personales ni la descripción.
  app.get('/pasaporte/:token', async (req, reply) => {
    const { rows: [perfil] } = await consulta(
      `SELECT p.id, o.nombre_simple AS ocupacion, p.creado_en
         FROM perfiles p JOIN ocupaciones o ON o.id = p.ocupacion_id
        WHERE p.token_publico = $1`,
      [req.params.token],
    );
    if (!perfil) return reply.code(404).send({ error: 'Pasaporte no encontrado' });
    const { rows: competencias } = await consulta(
      `SELECT c.id, c.descripcion, c.texto_simple, c.fuente, c.fuente_url
         FROM perfil_competencia pc JOIN competencias c ON c.id = pc.competencia_id
        WHERE pc.perfil_id = $1 AND pc.respuesta = 'si' ORDER BY c.id`,
      [perfil.id],
    );
    return {
      ocupacion: perfil.ocupacion,
      creado_en: perfil.creado_en,
      nivel_respaldo: 'declarado',
      aviso: 'Competencias declaradas por la persona y relacionadas con estándares oficiales del MTPE. No es una certificación.',
      competencias,
    };
  });
}
