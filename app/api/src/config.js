// Configuración leída de variables de entorno (ver .env.example).
const num = (valor, porDefecto) => {
  const n = Number(valor);
  return Number.isFinite(n) ? n : porDefecto;
};

export const config = {
  databaseUrl: process.env.DATABASE_URL || 'postgres://postgres:dev@localhost:5432/pasaporte',
  puerto: num(process.env.PUERTO, 3000),
  // 127.0.0.1 por defecto. Para probar desde un celular en la misma red: HOST=0.0.0.0
  host: process.env.HOST || '127.0.0.1',
  // Clave para la demo por ngrok. Vacía = sin clave (solo en la propia máquina).
  accesoClave: process.env.ACCESO_CLAVE || '',
  iaModo: process.env.IA_MODO === 'qvac' ? 'qvac' : 'sin_ia',
  modeloEmbeddings: process.env.QVAC_MODELO_EMBEDDINGS || 'EMBEDDINGGEMMA_300M_Q8_0',
  modeloLlm: process.env.QVAC_MODELO_LLM || 'QWEN3_4B_INST_Q4_K_M',
  modeloVoz: process.env.QVAC_MODELO_VOZ || 'PARAKEET_TDT_0_6B_V3_Q8_0',
  umbralEmbeddings: num(process.env.UMBRAL_EMBEDDINGS, 0.6),
  umbralLexico: num(process.env.UMBRAL_LEXICO, 0.4),
};
