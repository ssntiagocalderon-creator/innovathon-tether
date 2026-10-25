// Prueba de QVAC con los datos del prototipo. NO necesita Postgres ni Docker: solo Node >= 22.17.
//   npm run qvac:probar
// Mide y guarda en resultados/qvac-<fecha>.json:
//   1. Cuánto tardan en cargar los modelos (la primera vez incluye la descarga).
//   2. Similitud de embeddings entre las competencias de ocupaciones distintas, y los pares de calibración
//      de datos/equivalencias.csv (incluidas las sugerencias comentadas) para elegir UMBRAL_EMBEDDINGS.
//   3. Propuestas del LLM para tres relatos ficticios, con su tiempo.
//   4. Una explicación de transición en lenguaje simple, con su tiempo.
// Los relatos son de personas FICTICIAS (AGENTS.md, regla 5).
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

process.env.IA_MODO = 'qvac';
const { config } = await import('../src/config.js');
const ia = await import('../src/ia.js');
const { coseno, leerCsv } = await import('../src/texto.js');

const ruta = (relativa) => new URL(relativa, import.meta.url);
const seg = (inicio) => Number(((performance.now() - inicio) / 1000).toFixed(1));

// ---------- Datos (los mismos que carga la app) ----------
const matriz = JSON.parse(readFileSync(ruta('../../../datos/procesados/mtpe_estandares_competencia.json'), 'utf8'));
const { ocupaciones } = JSON.parse(readFileSync(ruta('../../datos/ocupaciones.json'), 'utf8'));
const simples = new Map(leerCsv(readFileSync(ruta('../../datos/textos_simples.csv'), 'utf8')).map((f) => [f.codigo_ecl, f.texto_simple]));
const ecl = new Map(matriz.registros.map((r) => [r.codigo_ecl, r]));
const competencias = ocupaciones.flatMap((o) => o.ecl.map((codigo) => ({
  id: codigo,
  ocupacion: o.id,
  descripcion: ecl.get(codigo).descripcion_ecl,
  texto_simple: simples.get(codigo) || null,
})));
const porOcupacion = (id) => competencias.filter((c) => c.ocupacion === id);

// Pares de calibración: filas activas y sugerencias comentadas ("# A,B,si,...") de equivalencias.csv
const calibracion = readFileSync(ruta('../../datos/equivalencias.csv'), 'utf8')
  .split(/\r?\n/)
  .map((l) => l.replace(/^#\s*/, '').split(','))
  .filter(([a, b, v]) => ecl.has(a?.trim()) && ecl.has(b?.trim()) && /^(si|sí|no)$/i.test(v?.trim()))
  .map(([a, b, v]) => ({ a: a.trim(), b: b.trim(), esperado: v.trim().toLowerCase().startsWith('s') }));

const CASOS = [
  { ocupacion: 'cajero', relato: 'Atiendo a los clientes, cobro en caja con efectivo y tarjeta, y al cerrar cuadro la caja con mi supervisora.' },
  { ocupacion: 'limpieza', relato: 'Limpio las oficinas y los baños del edificio, y dejo todo listo antes de que lleguen los trabajadores.' },
  { ocupacion: 'almacen', relato: 'Recibo la mercadería, la ordeno en los estantes y la muevo con la carretilla hidráulica.' },
];

const resultado = {
  fecha: new Date().toISOString(),
  nota: 'Relatos de personas ficticias. Prueba del prototipo app/ (Plan, D-055).',
  equipo: { plataforma: process.platform, arquitectura: process.arch, node: process.version },
  modelos: { embeddings: config.modeloEmbeddings, llm: config.modeloLlm },
};

try {
  // 1. Carga
  console.log(`\n1) Cargando modelos (${config.modeloEmbeddings}, ${config.modeloLlm}). La primera vez se descargan…`);
  await ia.precargarModelos();
  resultado.carga_segundos = ia.estadoIa().segundos;
  console.log(`   ✓ embeddings ${resultado.carga_segundos.embeddings} s · LLM ${resultado.carga_segundos.llm} s`);

  // 2. Embeddings y calibración
  console.log(`\n2) Embeddings de ${competencias.length} competencias…`);
  let inicio = performance.now();
  const vectores = await ia.vectorizar(competencias.map((c) => c.descripcion));
  resultado.embeddings = { segundos: seg(inicio), dimensiones: vectores[0].length };
  const vec = new Map(competencias.map((c, i) => [c.id, vectores[i]]));
  console.log(`   ✓ ${resultado.embeddings.segundos} s · ${resultado.embeddings.dimensiones} dimensiones`);

  const pares = [];
  for (let i = 0; i < competencias.length; i += 1) {
    for (let j = i + 1; j < competencias.length; j += 1) {
      if (competencias[i].ocupacion === competencias[j].ocupacion) continue;
      pares.push({ a: competencias[i].id, b: competencias[j].id, similitud: Number(coseno(vec.get(competencias[i].id), vec.get(competencias[j].id)).toFixed(4)) });
    }
  }
  pares.sort((x, y) => y.similitud - x.similitud);
  const valores = pares.map((p) => p.similitud);
  resultado.similitudes = {
    minimo: Math.min(...valores), maximo: Math.max(...valores),
    mediana: valores[Math.floor(valores.length / 2)], top15: pares.slice(0, 15),
  };
  console.log(`   Rango de similitud entre ocupaciones distintas: ${resultado.similitudes.minimo} a ${resultado.similitudes.maximo} (mediana ${resultado.similitudes.mediana})`);
  console.table(pares.slice(0, 15).map((p) => ({ ...p, a_texto: simples.get(p.a), b_texto: simples.get(p.b) })));

  const cal = calibracion.map((p) => ({ ...p, similitud: Number(coseno(vec.get(p.a), vec.get(p.b)).toFixed(4)) }));
  const si = cal.filter((p) => p.esperado).map((p) => p.similitud);
  const no = cal.filter((p) => !p.esperado).map((p) => p.similitud);
  let sugerido = null;
  if (si.length && no.length && Math.min(...si) > Math.max(...no)) {
    sugerido = Number(((Math.min(...si) + Math.max(...no)) / 2).toFixed(3));
  } else if (si.length && !no.length) {
    sugerido = Number((Math.min(...si) - 0.02).toFixed(3));
  }
  resultado.calibracion = { pares: cal, umbral_sugerido: sugerido, umbral_actual: config.umbralEmbeddings };
  console.log('\n   Pares de calibración (equivalencias.csv, incluidas sugerencias por revisar):');
  console.table(cal);
  console.log(sugerido
    ? `   → Umbral sugerido: UMBRAL_EMBEDDINGS=${sugerido} (hoy: ${config.umbralEmbeddings}). Son pocos pares: tómalo como punto de partida.`
    : '   → Los pares "si" y "no" se mezclan: no hay un umbral que los separe. Agreguen más pares revisados o usen equivalencias validadas.');

  // 3. Propuestas del LLM
  console.log(`\n3) Propuestas del LLM (${config.modeloLlm}) para ${CASOS.length} relatos ficticios…`);
  resultado.propuestas = [];
  for (const caso of CASOS) {
    inicio = performance.now();
    const { propuestas } = await ia.proponerCompetencias(caso.relato, porOcupacion(caso.ocupacion));
    const fila = { ...caso, segundos: seg(inicio), propuestas: propuestas.map((p) => ({ ...p, texto: simples.get(p.codigo) })) };
    resultado.propuestas.push(fila);
    console.log(`   ${caso.ocupacion}: ${fila.segundos} s`);
    for (const p of fila.propuestas) console.log(`     · ${p.codigo} ${p.texto} ← "${p.cita}"`);
    if (!fila.propuestas.length) console.log('     · (ninguna propuesta)');
  }

  // 4. Explicación
  console.log('\n4) Explicación de una transición (cajero → cajero de banco)…');
  inicio = performance.now();
  const explicacion = await ia.explicarConQvac({
    origen: { nombre_simple: 'Cajero de tienda' },
    destino: { nombre_simple: 'Cajero de banco o financiera' },
    compartidasTexto: [simples.get('K2764001-1'), simples.get('K2764001-2')],
    faltantesTexto: [simples.get('K2764001-3')],
  });
  resultado.explicacion = { segundos: seg(inicio), texto: explicacion };
  console.log(`   ${resultado.explicacion.segundos} s\n   "${explicacion}"`);

  // Resumen para la demo
  const peor = Math.max(...resultado.propuestas.map((p) => p.segundos));
  resultado.veredicto = {
    propuestas_menos_de_10s: peor < 10,
    explicacion_menos_de_10s: resultado.explicacion.segundos < 10,
  };
  console.log(`\nResumen: propuestas ${peor < 10 ? '✓' : '⚠'} (peor ${peor} s) · explicación ${resultado.explicacion.segundos < 10 ? '✓' : '⚠'} (${resultado.explicacion.segundos} s). Meta para la demo: menos de 10 s.`);
  if (peor >= 10) console.log('  Si es lento: probar QVAC_MODELO_LLM con un modelo más chico, o dejar las propuestas por reglas y QVAC para embeddings y explicación.');
} catch (error) {
  resultado.error = error.message;
  console.error(`\n✗ ${error.message}`);
  process.exitCode = 1;
} finally {
  mkdirSync(ruta('../resultados/'), { recursive: true });
  const archivo = ruta(`../resultados/qvac-${resultado.fecha.slice(0, 16).replace(/[:T]/g, '-')}.json`);
  writeFileSync(archivo, JSON.stringify(resultado, null, 2));
  console.log(`\nResultados guardados en ${fileURLToPath(archivo)}`);
  await ia.cerrarIa().catch(() => {});
  process.exit(process.exitCode || 0);
}
