// Cliente de la API. Todas las rutas van bajo /api (en desarrollo, Vite las redirige al puerto 3000).
const pedir = async (ruta, opciones = {}) => {
  const respuesta = await fetch(`/api${ruta}`, {
    ...opciones,
    headers: opciones.body ? { 'content-type': 'application/json' } : undefined,
    body: opciones.body ? JSON.stringify(opciones.body) : undefined,
  });
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) throw new Error(datos.error || `Error ${respuesta.status}`);
  return datos;
};

// La voz va como audio crudo (PCM 16 kHz), no como JSON.
const transcribir = async (pcm) => {
  const respuesta = await fetch('/api/voz', { method: 'POST', headers: { 'content-type': 'application/octet-stream' }, body: pcm });
  const datos = await respuesta.json().catch(() => ({}));
  if (!respuesta.ok) throw new Error(datos.error || `Error ${respuesta.status}`);
  return datos;
};

export const api = {
  salud: () => pedir('/salud'),
  transcribir,
  ocupacionesOrigen: () => pedir('/ocupaciones?origen=true'),
  crearPerfil: (ocupacionId, descripcion, region) =>
    pedir('/perfiles', { method: 'POST', body: { ocupacion_id: ocupacionId, descripcion, region } }),
  guardarRespuestas: (perfilId, respuestas) =>
    pedir(`/perfiles/${perfilId}/respuestas`, { method: 'PUT', body: { respuestas } }),
  transicionesPerfil: (perfilId) => pedir(`/perfiles/${perfilId}/transiciones`),
  transicionesOcupacion: (origen) => pedir(`/transiciones?origen=${encodeURIComponent(origen)}`),
  detallePerfil: (perfilId, destino) => pedir(`/perfiles/${perfilId}/transiciones/${destino}`),
  detalleOcupacion: (origen, destino) => pedir(`/transiciones/${origen}/${destino}`),
  explicar: (origen, destino) => pedir(`/transiciones/${origen}/${destino}/explicar`, { method: 'POST' }),
  vacantes: (ocupacion, region) =>
    pedir(`/vacantes?ocupacion=${encodeURIComponent(ocupacion)}${region ? `&region=${encodeURIComponent(region)}` : ''}`),
  compartir: (perfilId) => pedir(`/perfiles/${perfilId}/compartir`, { method: 'POST' }),
  pasaporte: (token) => pedir(`/pasaporte/${encodeURIComponent(token)}`),
};
