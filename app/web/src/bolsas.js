// Enlaces de búsqueda a las bolsas de trabajo con más avisos en el Perú (D-076).
// La app no copia ni guarda sus avisos: solo abre la búsqueda en la página de cada bolsa, con el trabajo y la región.
// Formatos de URL revisados a mano el 30-10-2026 con "cajero de banco" en Lima.

// Palabras con las que la gente busca cada trabajo en las bolsas (el nombre de la app es más largo).
const TERMINOS = {
  limpieza: 'limpieza',
  auxiliar_administrativo: 'auxiliar administrativo',
  almacen: 'almacén',
  cajero: 'cajero',
  vendedor: 'vendedor',
  housekeeping: 'housekeeping',
  trabajador_hogar: 'trabajadora del hogar',
  compras: 'asistente de compras',
  caja_financiera: 'cajero de banco',
};

export const terminoDe = (ocupacion) => TERMINOS[ocupacion.id] || ocupacion.nombre_simple.toLowerCase();

// "Cajero de banco" -> "cajero-de-banco"; "San Martín" -> "san-martin" (para Computrabajo y Bumeran).
const sinTildes = (texto) => texto.normalize('NFD').replace(/[̀-ͯ]/g, '');
export const enSlug = (texto) =>
  sinTildes(texto).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');

const q = encodeURIComponent;

export const BOLSAS = [
  {
    id: 'empleos_peru',
    nombre: 'Empleos Perú (MTPE)',
    url: (t, r) => `https://mtpe-candidatos.empleosperu.gob.pe/search-jobs?what=${q(t)}${r ? `&where=${q(r)}` : ''}`,
  },
  {
    id: 'computrabajo',
    nombre: 'Computrabajo',
    url: (t, r) => `https://pe.computrabajo.com/trabajo-de-${enSlug(t)}${r ? `-en-${enSlug(r)}` : ''}`,
  },
  {
    id: 'bumeran',
    nombre: 'Bumeran',
    url: (t, r) => `https://www.bumeran.com.pe/${r ? `en-${enSlug(r)}/` : ''}empleos-busqueda-${enSlug(t)}.html`,
  },
  {
    id: 'indeed',
    nombre: 'Indeed',
    url: (t, r) => `https://pe.indeed.com/jobs?q=${q(t)}${r ? `&l=${q(r)}` : ''}`,
  },
  {
    id: 'linkedin',
    nombre: 'LinkedIn',
    nota: 'pide iniciar sesión',
    url: (t, r) => `https://www.linkedin.com/jobs/search/?keywords=${q(t)}&location=${q(r ? `${r}, Perú` : 'Perú')}`,
  },
];

/** Un enlace por bolsa para buscar ese trabajo en esa región. */
export const enlacesBolsas = (ocupacion, region) => {
  const termino = terminoDe(ocupacion);
  return BOLSAS.map((b) => ({ id: b.id, nombre: b.nombre, nota: b.nota || null, url: b.url(termino, region || '') }));
};
