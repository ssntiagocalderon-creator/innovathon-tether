// Límite de intentos en memoria por clave (IP, cuenta, etc.), con ventana fija.
// Suficiente para un solo proceso; con varias réplicas en producción va en Redis o en el WAF (docs/gobierno/01).
export const crearLimite = ({ maximo, ventanaMs }) => {
  const cubetas = new Map();
  return {
    /** true si todavía se permite; cuenta el intento. */
    permitir(clave, ahora = Date.now()) {
      const cubeta = cubetas.get(clave);
      if (!cubeta || ahora - cubeta.inicio >= ventanaMs) {
        cubetas.set(clave, { inicio: ahora, cuenta: 1 });
        if (cubetas.size > 10_000) {
          for (const [k, c] of cubetas) if (ahora - c.inicio >= ventanaMs) cubetas.delete(k);
        }
        return true;
      }
      cubeta.cuenta += 1;
      return cubeta.cuenta <= maximo;
    },
  };
};
