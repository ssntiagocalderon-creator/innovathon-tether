// Descarga y prueba los modelos de QVAC que pide la configuración actual (IA_MODO, PROPUESTAS, EQUIVALENCIAS,
// EXPLICACION) y la voz, y sale. Lo usa el Dockerfile para dejar los modelos dentro de la imagen (~/.qvac/models):
// así Cloud Run no los descarga en cada arranque en frío.
// Uso: IA_MODO=qvac PROPUESTAS=decision EQUIVALENCIAS=decision EXPLICACION=plantilla node scripts/descargar_modelos.js
import { cerrarIa, estadoIa, precargarModelos } from '../src/ia.js';

if (estadoIa().modo !== 'qvac') {
  console.log('IA_MODO no es qvac: no hay modelos que descargar.');
  process.exit(0);
}
await precargarModelos();
const { voz, segundos, necesarios } = estadoIa();
console.log(`✓ Modelos listos (${necesarios.join(', ')}; voz: ${voz}):`, segundos);
await cerrarIa();
process.exit(voz === 'listo' ? 0 : 1);
