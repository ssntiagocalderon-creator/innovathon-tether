// El último pasaporte hecho en este celular sin cuenta: al crear la cuenta o entrar, pasa a nombre de la persona.
// Se guarda solo en este navegador; si el almacenamiento está bloqueado, simplemente no se vincula.
const CLAVE = 'purichamba_perfil_pendiente';

export const recordarPerfilPendiente = (perfilId) => {
  try { localStorage.setItem(CLAVE, perfilId); } catch { /* sin almacenamiento */ }
};
export const perfilPendiente = () => {
  try { return localStorage.getItem(CLAVE) || undefined; } catch { return undefined; }
};
export const olvidarPerfilPendiente = () => {
  try { localStorage.removeItem(CLAVE); } catch { /* sin almacenamiento */ }
};
