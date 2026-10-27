// Capa de IA. Dos modos (IA_MODO):
//   - 'qvac':   @qvac/sdk dentro de este proceso (D-055): un proceso menos en la demo y QVAC no se expone.
//               El JSON de las propuestas lo garantiza `responseFormat` (json_schema). El servidor
//               `qvac serve --openai` también lo respeta (docs v0.16), así que un servidor remoto, como el
//               de Tether, puede usarse con el mismo esquema.
//   - 'sin_ia': reglas y similitud léxica, para desarrollar sin descargar modelos.
// En los dos modos la IA solo PROPONE; la persona confirma (D-004, D-012).
import { config } from './config.js';
import { citaEsTextual, frases, similitudLexica } from './texto.js';

let sdk = null;
// Se guarda la PROMESA de carga: si llegan dos pedidos a la vez, el modelo se carga una sola vez.
const modelos = {};
// Estado para /api/salud y para el script de prueba.
const estado = { embeddings: 'sin_cargar', llm: 'sin_cargar', voz: 'sin_cargar', segundos: {} };

const cargarSdk = async () => {
  if (!sdk) {
    try {
      sdk = await import('@qvac/sdk');
    } catch (error) {
      throw new Error(`IA_MODO=qvac pero @qvac/sdk no está instalado (${error.message}). Usa IA_MODO=sin_ia o corre npm install con Node >= 22.17.`);
    }
  }
  return sdk;
};

// Muestra el avance de la descarga como mucho cada 5 segundos (la primera vez baja varios GB).
const avance = (nombre) => {
  let ultimo = 0;
  return (progreso) => {
    const ahora = Date.now();
    if (ahora - ultimo < 5000) return;
    ultimo = ahora;
    const pct = progreso?.percentage ?? progreso?.progress ?? progreso?.percent;
    console.log(`  … ${nombre}: ${pct != null ? `${Math.round(Number(pct))} %` : JSON.stringify(progreso).slice(0, 120)}`);
  };
};

const nombreDe = { embeddings: () => config.modeloEmbeddings, llm: () => config.modeloLlm, voz: () => config.modeloVoz };
const opcionesDe = {
  embeddings: () => ({}),
  llm: () => ({ modelConfig: { ctx_size: 4096 } }),
  voz: () => ({ modelType: 'parakeet-transcription' }),
};

const modelo = (tipo) => {
  if (!modelos[tipo]) {
    modelos[tipo] = (async () => {
      const s = await cargarSdk();
      const nombre = nombreDe[tipo]();
      if (!s[nombre]) throw new Error(`El SDK de QVAC no tiene el modelo ${nombre}`);
      estado[tipo] = 'cargando';
      const inicio = performance.now();
      const id = await s.loadModel({ modelSrc: s[nombre], ...opcionesDe[tipo](), onProgress: avance(nombre) });
      estado.segundos[tipo] = Number(((performance.now() - inicio) / 1000).toFixed(1));
      estado[tipo] = 'listo';
      return id;
    })().catch((error) => {
      delete modelos[tipo];
      estado[tipo] = `error: ${error.message}`;
      throw error;
    });
  }
  return modelos[tipo];
};

export const modoIa = () => config.iaModo;

export const estadoIa = () => ({
  modo: config.iaModo,
  modelos: { embeddings: config.modeloEmbeddings, llm: config.modeloLlm, voz: config.modeloVoz },
  ...estado,
});

/**
 * Carga los dos modelos antes de abrir la app, para que la primera persona no espere
 * (en la demo, la primera llamada sin precarga puede tardar minutos).
 */
export const precargarModelos = async () => {
  if (config.iaModo !== 'qvac') return;
  await modelo('embeddings');
  await modelo('llm');
  // Primera inferencia corta: deja todo "caliente".
  const s = await cargarSdk();
  await s.embed({ modelId: await modelo('embeddings'), text: conPrefijo('prueba') });
  // La voz es opcional: si no carga, la app sigue funcionando por texto.
  await precargarVoz().catch((error) => console.log(`  ⚠ Voz no disponible (${error.message}). La app sigue por texto.`));
};

// ---------- Voz a texto (Parakeet, D-003) ----------

export const vozDisponible = () => config.iaModo === 'qvac' && estado.voz !== 'sin_cargar' && !estado.voz.startsWith('error');

export const precargarVoz = async () => {
  if (config.iaModo !== 'qvac') return;
  await modelo('voz');
};

/**
 * Transcribe audio PCM s16le, 16 kHz, mono (lo que manda la web). El audio no se guarda:
 * se transcribe en memoria y se descarta (Plan R9).
 */
export const transcribir = async (pcm) => {
  if (config.iaModo !== 'qvac') throw new Error('La voz necesita IA_MODO=qvac');
  const s = await cargarSdk();
  const texto = await s.transcribe({ modelId: await modelo('voz'), audioChunk: pcm });
  return texto.trim();
};

/** Transcribe un archivo WAV de 16 kHz mono (solo para el script de prueba). */
export const transcribirArchivo = async (ruta) => {
  const s = await cargarSdk();
  return (await s.transcribe({ modelId: await modelo('voz'), audioChunk: ruta })).trim();
};

// ---------- Embeddings ----------

// Instrucción de EmbeddingGemma para similitud de frases (Plan, C-66). Se usa la misma en los dos lados
// porque comparamos competencia contra competencia (comparación simétrica).
const conPrefijo = (texto) => `task: sentence similarity | query: ${texto}`;

/** Devuelve un vector por texto, o null en modo sin IA. */
export const vectorizar = async (textos) => {
  if (config.iaModo !== 'qvac') return textos.map(() => null);
  const s = await cargarSdk();
  const modelId = await modelo('embeddings');
  const { embedding } = await s.embed({ modelId, text: textos.map(conPrefijo) });
  return embedding;
};

// ---------- Propuesta de competencias a partir de lo que escribe la persona ----------

const esquemaPropuestas = {
  type: 'json_schema',
  json_schema: {
    name: 'propuestas',
    schema: {
      type: 'object',
      additionalProperties: false,
      required: ['propuestas'],
      properties: {
        propuestas: {
          type: 'array',
          items: {
            type: 'object',
            additionalProperties: false,
            required: ['codigo', 'cita'],
            properties: { codigo: { type: 'string' }, cita: { type: 'string' } },
          },
        },
      },
    },
  },
};

const proponerConQvac = async (descripcion, competencias) => {
  const s = await cargarSdk();
  const modelId = await modelo('llm');
  const lista = competencias
    .map((c) => `- ${c.id}: ${c.descripcion}${c.texto_simple ? ` (en palabras simples: ${c.texto_simple})` : ''}`)
    .join('\n');
  const sistema = [
    'Eres orientador laboral del Ministerio de Trabajo del Perú.',
    'Te doy lo que una persona cuenta de su trabajo y una lista de competencias oficiales.',
    'Devuelve SOLO las competencias de la lista que la persona describe claramente.',
    'Para cada una copia literalmente la frase de la persona que la respalda.',
    'Si ninguna calza, devuelve una lista vacía. No inventes. /no_think',
  ].join(' ');
  const run = s.completion({
    modelId,
    stream: false,
    responseFormat: esquemaPropuestas,
    history: [
      { role: 'system', content: sistema },
      { role: 'user', content: `Competencias:\n${lista}\n\nLo que cuenta la persona:\n${descripcion}` },
    ],
  });
  const { propuestas } = JSON.parse((await run.final).contentText.trim());
  return propuestas;
};

const proponerConReglas = (descripcion, competencias) => {
  const partes = frases(descripcion);
  const propuestas = [];
  for (const c of competencias) {
    let mejor = { cita: null, puntaje: 0 };
    for (const f of partes) {
      // Se compara por separado con el texto simple y con el oficial: juntos, el oficial (largo) diluye la coincidencia.
      const puntaje = Math.max(similitudLexica(f, c.texto_simple || ''), similitudLexica(f, c.descripcion));
      if (puntaje > mejor.puntaje) mejor = { cita: f, puntaje };
    }
    if (mejor.cita && mejor.puntaje >= config.umbralLexico) propuestas.push({ codigo: c.id, cita: mejor.cita });
  }
  return propuestas;
};

/**
 * Propone qué competencias de la lista describe la persona, cada una con la frase que la respalda.
 * Se descartan códigos fuera de la lista y citas que no están en el texto (la IA no puede inventarlas).
 */
export const proponerCompetencias = async (descripcion, competencias) => {
  if (!descripcion?.trim() || competencias.length === 0) return { propuestas: [], propuesta_por: null };
  const propuestaPor = config.iaModo === 'qvac' ? 'ia' : 'reglas';
  const crudas = propuestaPor === 'ia'
    ? await proponerConQvac(descripcion, competencias)
    : proponerConReglas(descripcion, competencias);
  const validos = new Set(competencias.map((c) => c.id));
  const vistos = new Set();
  const propuestas = crudas.filter((p) => {
    const ok = validos.has(p.codigo) && citaEsTextual(p.cita, descripcion) && !vistos.has(p.codigo);
    vistos.add(p.codigo);
    return ok;
  });
  return { propuestas, propuesta_por: propuestaPor };
};

// ---------- Explicación de una transición ----------

/** Explicación por plantilla (siempre disponible, sin latencia). */
export const explicarConPlantilla = ({ origen, destino, compartidas, faltantes }) => {
  if (compartidas.length === 0) {
    return `Según los perfiles oficiales, ${destino.nombre_simple} pide competencias distintas a las de ${origen.nombre_simple}. Es un cambio más largo.`;
  }
  const falta = faltantes.length === 0
    ? 'Ya tienes todas las competencias que pide.'
    : faltantes.length === 1
      ? 'Te falta 1 competencia para completar el perfil.'
      : `Te faltan ${faltantes.length} competencias para completar el perfil.`;
  return `Lo que haces como ${origen.nombre_simple} también se pide en ${destino.nombre_simple}: ${compartidas.length} competencia${compartidas.length === 1 ? '' : 's'} en común según los perfiles oficiales del MTPE. ${falta}`;
};

/** Explicación en lenguaje simple con el LLM de QVAC. Solo reformula; no agrega datos. */
export const explicarConQvac = async (contexto) => {
  if (config.iaModo !== 'qvac') return null;
  const s = await cargarSdk();
  const modelId = await modelo('llm');
  const datos = {
    desde: contexto.origen.nombre_simple,
    hacia: contexto.destino.nombre_simple,
    ya_tiene: contexto.compartidasTexto,
    le_falta: contexto.faltantesTexto,
  };
  const run = s.completion({
    modelId,
    stream: false,
    history: [
      {
        role: 'system',
        content: 'Explica en 2 o 3 frases simples, en español peruano y tuteando, por qué una persona puede pasar de una ocupación a otra. Usa SOLO los datos que te doy, sin cifras nuevas. Nunca digas que algo está certificado. /no_think',
      },
      { role: 'user', content: JSON.stringify(datos) },
    ],
  });
  return (await run.final).contentText.trim();
};

export const cerrarIa = async () => {
  if (sdk?.close) await sdk.close();
};
