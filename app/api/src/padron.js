// Consulta del RUC en la copia local del padrón reducido de SUNAT (D-080). El padrón es un archivo público que
// SUNAT actualiza a diario; se carga con `npm run padron:importar -- <padron_reducido_ruc.txt>`.
// En producción, la consulta se hace por la Plataforma de Interoperabilidad del Estado (PIDE) con el convenio
// MTPE–SUNAT (docs/gobierno/01_ARQUITECTURA.md). Si el padrón no está cargado, devuelve null y la verificación
// queda en manos de la persona verificadora.
import { consulta } from './db.js';

export const consultarPadron = async (ruc) =>
  (await consulta('SELECT ruc, razon_social, estado, condicion, cargado_en FROM padron_sunat WHERE ruc = $1', [ruc])).rows[0] || null;

/** "Activo y habido" es la condición que pide D-068 para publicar como empresa formal. */
export const activoYHabido = (padron) => Boolean(padron && padron.estado === 'ACTIVO' && padron.condicion === 'HABIDO');

/**
 * Lee una línea del padrón reducido de SUNAT: campos separados por "|", en este orden:
 * RUC | NOMBRE O RAZÓN SOCIAL | ESTADO DEL CONTRIBUYENTE | CONDICIÓN DE DOMICILIO | UBIGEO | ...
 * Devuelve null para la cabecera o líneas que no son de un RUC.
 */
export const leerLineaPadron = (linea) => {
  const [ruc, razon, estado, condicion] = String(linea).split('|').map((c) => (c || '').trim());
  if (!/^\d{11}$/.test(ruc) || !razon) return null;
  return { ruc, razon_social: razon, estado: (estado || '').toUpperCase(), condicion: (condicion || '').toUpperCase() };
};
