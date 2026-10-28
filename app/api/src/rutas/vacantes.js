import { consulta } from '../db.js';

export default async function rutasVacantes(app) {
  // "Vacantes para ti" (D-050): vacantes reales cargadas a mano desde Empleos Perú, con enlace y fecha.
  app.get('/vacantes', async (req, reply) => {
    const { ocupacion, region } = req.query;
    if (!ocupacion) return reply.code(400).send({ error: 'Falta ?ocupacion=' });
    const valores = [ocupacion];
    let filtro = '';
    if (region) {
      valores.push(region);
      filtro = 'AND lower(region) = lower($2)';
    }
    const { rows } = await consulta(
      `SELECT * FROM vacantes WHERE ocupacion_id = $1 ${filtro}
        ORDER BY fecha_publicacion DESC NULLS LAST LIMIT 10`,
      valores,
    );
    return rows;
  });
}
