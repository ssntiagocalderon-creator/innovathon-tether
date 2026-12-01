// Guarda el avance del recorrido en esta pestaña (sessionStorage), para que recargar la página o volver
// con el botón Atrás del celular no borre lo que la persona ya contó y respondió.
// Solo vive en este navegador y se borra al cerrar la pestaña. Si el almacenamiento está bloqueado, la app sigue igual.
const PILA = 'purichamba_pila';
const SABES = 'purichamba_sabes_';

const leer = (clave) => {
  try { return JSON.parse(sessionStorage.getItem(clave)); } catch { return null; }
};
const escribir = (clave, valor) => {
  try { sessionStorage.setItem(clave, JSON.stringify(valor)); } catch { /* sin almacenamiento */ }
};

export const pilaGuardada = () => {
  const pila = leer(PILA);
  return Array.isArray(pila) && pila.length && pila.every((p) => p && typeof p.pantalla === 'string') ? pila : null;
};
export const guardarPila = (pila) => escribir(PILA, pila);

// Lo que la persona escribió, la propuesta de la IA y sus respuestas, por ocupación.
export const sabesGuardado = (ocupacionId) => leer(SABES + ocupacionId);
export const guardarSabes = (ocupacionId, datos) => escribir(SABES + ocupacionId, datos);
