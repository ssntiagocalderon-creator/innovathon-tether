// Recorrido de punta a punta de la app por la API: relato, «Cuéntanos más», respuestas, mapa, detalle, explicación,
// relato largo, auxiliar administrativo (D-078), voz, cuenta, pasaporte compartido y recuperación (D-077 a D-081).
// Sirve para probar con IA_MODO=qvac o sin_ia. Personas y textos FICTICIOS (AGENTS.md, regla 5); la voz usa el audio
// sintético de spike-qvac/audio. Crea perfiles y una cuenta: correrlo contra una base de prueba, no la de la demo.
// Uso (con la app corriendo):  node scripts/probar_recorrido.js [puerto]     (por defecto, PUERTO de .env o 3000)
// La recuperación muestra el código solo con NOTIFICADOR=demo.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const RAIZ = fileURLToPath(new URL('../../../', import.meta.url));
const BASE = `http://127.0.0.1:${process.argv[2] || process.env.PUERTO || 3000}/api`;
let cookie = '';
const pasos = [];

const llamar = async (metodo, ruta, cuerpo, { binario = false } = {}) => {
  const t0 = performance.now();
  const r = await fetch(BASE + ruta, {
    method: metodo,
    headers: {
      ...(cuerpo !== undefined ? { 'content-type': binario ? 'application/octet-stream' : 'application/json' } : {}),
      ...(cookie ? { cookie } : {}),
    },
    body: cuerpo === undefined ? undefined : binario ? cuerpo : JSON.stringify(cuerpo),
  });
  const sc = r.headers.get('set-cookie');
  if (sc) cookie = sc.split(';')[0];
  const texto = await r.text();
  let json; try { json = JSON.parse(texto); } catch { json = texto; }
  return { estado: r.status, json, s: Number(((performance.now() - t0) / 1000).toFixed(1)) };
};

const paso = (nombre, ok, detalle, s) => {
  pasos.push({ nombre, ok, detalle, s });
  console.log(`${ok ? '✔' : '✘'} ${nombre}${s !== undefined ? ` (${s} s)` : ''} · ${detalle}`);
};

const resumenPreguntas = (comps) => comps.map((c) => `${c.id}${c.cita ? ' [cita]' : ''}`).join(', ');

// 1. Cajero, relato corto (ficticio)
const corto = 'Trabajo en una bodega grande. Atiendo la caja: cobro en efectivo y con tarjeta, doy el vuelto, '
  + 'al cerrar cuento el dinero y cuadro la caja con el reporte, y cuando no hay gente repongo los productos.';
let r = await llamar('POST', '/perfiles', { ocupacion_id: 'cajero', descripcion: corto, region: 'Lima' });
const p1 = r.json.perfil_id;
const conCita1 = (r.json.competencias || []).filter((c) => c.cita).length;
paso('Cajero, relato corto: preguntas', r.estado === 200 && r.json.competencias?.length > 0,
  `${r.json.competencias?.length} preguntas, ${conCita1} con cita; propuesta_por=${r.json.propuesta_por}; ${resumenPreguntas(r.json.competencias || [])}`, r.s);

// 2. «Cuéntanos más»
r = await llamar('POST', `/perfiles/${p1}/mas`, { descripcion: 'También abro la caja en la mañana con el fondo que me dan y anoto los gastos.' });
paso('Cuéntanos más', r.estado === 200, `${r.json.competencias?.length} preguntas nuevas, ${r.json.reconocidas?.length} reconocidas ahora; propuesta_por=${r.json.propuesta_por}`, r.s);

// 3. Respuestas: «Sí» a todo lo preguntado, en un perfil nuevo con el mismo relato corto
const todas1 = new Set();
const r1 = await llamar('POST', '/perfiles', { ocupacion_id: 'cajero', descripcion: corto, region: 'Lima' });
for (const c of r1.json.competencias) todas1.add(c.id);
r = await llamar('PUT', `/perfiles/${r1.json.perfil_id}/respuestas`, { respuestas: [...todas1].map((id) => ({ competencia_id: id, respuesta: 'si' })) });
paso('Respuestas «Sí» a todas', r.estado === 200, `${r.json.confirmadas} confirmadas`, r.s);
const perfil = r1.json.perfil_id;

// 4. Mapa de transiciones y detalle
r = await llamar('GET', `/perfiles/${perfil}/transiciones`);
const trans = r.json.transiciones || r.json || [];
const lista = Array.isArray(trans) ? trans : [];
paso('Mapa de transiciones', r.estado === 200 && lista.length > 0,
  lista.slice(0, 4).map((t) => `${t.destino}: ${t.rotulo}`).join(' · '), r.s);
const destino = typeof lista[0]?.destino === "string" ? lista[0].destino : lista[0]?.destino?.id;
if (destino) {
  r = await llamar('GET', `/perfiles/${perfil}/transiciones/${destino}`);
  const faltan = r.json.faltantes ?? [];
  paso(`Detalle cajero → ${destino}`, r.estado === 200, `${faltan.length} tarea(s) por aprender, ${faltan.reduce((n, f) => n + (f.cursos?.length ?? 0), 0)} curso(s) sugeridos`, r.s);
  r = await llamar('POST', `/transiciones/cajero/${destino}/explicar`, {});
  const expl = typeof r.json === 'string' ? r.json : (r.json.explicacion ?? r.json.texto ?? JSON.stringify(r.json));
  paso('Explicación', r.estado === 200 && !/<think>/.test(expl), `generada_por=${r.json.generada_por} · ${String(expl).slice(0, 160).replace(/\s+/g, ' ')}`, r.s);
}

// 5. Relato largo (más de 2 500 caracteres: se lee por partes)
const largo = Array.from({ length: 9 }, (_, i) => `Parte ${i + 1}: en la tienda atiendo a los clientes en la caja registradora, `
  + 'registro cada producto con el lector, cobro en efectivo, con tarjeta y con billetera digital, entrego el comprobante, '
  + 'reviso que los billetes no sean falsos, doy el vuelto contado, y al final del turno hago el arqueo y entrego el dinero al supervisor. '
  + 'Además ordeno los productos en los estantes y limpio mi zona de trabajo.').join('\n');
r = await llamar('POST', '/perfiles', { ocupacion_id: 'cajero', descripcion: largo, region: 'Lima' });
paso(`Relato largo (${largo.length} caracteres)`, r.estado === 200,
  `${r.json.competencias?.length} preguntas, ${(r.json.competencias || []).filter((c) => c.cita).length} con cita; propuesta_por=${r.json.propuesta_por}`, r.s);

// 6. Auxiliar administrativo (perfil referencial CNO 4417, D-078)
const aux = 'Trabajo en una oficina pequeña: archivo los documentos, registro las facturas en Excel, contesto el teléfono, '
  + 'atiendo a las personas que llegan y redacto cartas y correos sencillos.';
r = await llamar('POST', '/perfiles', { ocupacion_id: 'auxiliar_administrativo', descripcion: aux, region: 'Lima' });
const pAux = r.json.perfil_id;
paso('Auxiliar administrativo: preguntas', r.estado === 200 && r.json.competencias?.length > 0,
  `${r.json.competencias?.length} preguntas, ${(r.json.competencias || []).filter((c) => c.cita).length} con cita; ${resumenPreguntas(r.json.competencias || [])}`, r.s);
if (pAux) {
  await llamar('PUT', `/perfiles/${pAux}/respuestas`, { respuestas: r.json.competencias.map((c) => ({ competencia_id: c.id, respuesta: 'si' })) });
  r = await llamar('GET', `/perfiles/${pAux}/transiciones`);
  const la = Array.isArray(r.json.transiciones) ? r.json.transiciones : Array.isArray(r.json) ? r.json : [];
  // Sin pares de tareas revisados para el CNO 4417, el mapa queda vacío (D-057: solo cuenta lo validado).
  paso('Auxiliar administrativo: mapa', r.estado === 200 && la.length > 0,
    `${la.length} transiciones; ${la.slice(0, 4).map((t) => `${t.destino}: ${t.rotulo}`).join(' · ')}`, r.s);
}

// 7. Voz (audio sintético del spike, convertido a PCM 16 kHz mono como lo manda la web)
try {
  const wav = readFileSync(`${RAIZ}/spike-qvac/audio/jhon.wav`);
  const fmt = wav.indexOf('fmt ');
  const canales = wav.readUInt16LE(fmt + 10); const hz = wav.readUInt32LE(fmt + 12); const bits = wav.readUInt16LE(fmt + 22);
  const datos = wav.indexOf('data'); const pcm = wav.subarray(datos + 8, datos + 8 + wav.readUInt32LE(datos + 4));
  if (canales === 1 && hz === 16000 && bits === 16) {
    r = await llamar('POST', '/voz', pcm, { binario: true });
    const guion = readFileSync(`${RAIZ}/spike-qvac/audio/jhon.txt`, 'utf8');
    paso('Voz (Parakeet)', r.estado === 200 && r.json.texto?.length > 0,
      `${r.json.segundos_audio} s de audio en ${r.json.segundos_transcripcion} s · "${String(r.json.texto).slice(0, 90)}…" (guion: "${guion.slice(0, 60)}…")`, r.s);
  } else paso('Voz (Parakeet)', false, `jhon.wav no es 16 kHz mono 16 bits (${hz} Hz, ${canales} canales, ${bits} bits)`);
} catch (e) { paso('Voz (Parakeet)', false, e.message); }

// 8. Cuenta, pasaporte compartido y recuperación (NOTIFICADOR=demo)
const tel = `9${String(Date.now()).slice(-8)}`;
r = await llamar('POST', '/cuentas', { telefono: tel, clave: 'Prueba-qvac-2026', nombre: 'Rosa (ficticia)', acepta_privacidad: true, perfil_id: perfil });
paso('Crear cuenta con celular', r.estado === 200, `usuario ${r.json.usuario?.id ? 'creado' : JSON.stringify(r.json)}`, r.s);
r = await llamar('GET', '/cuentas/yo');
paso('Mi cuenta', r.estado === 200, `${r.json.perfiles?.length ?? '?'} pasaporte(s) vinculados`, r.s);
r = await llamar('POST', `/perfiles/${perfil}/compartir`, {});
const token = r.json.token ?? r.json.token_publico;
paso('Compartir pasaporte (QR)', r.estado === 200 && !!token, `token ${token ? 'ok' : JSON.stringify(r.json)}`, r.s);
if (token) { r = await llamar('GET', `/pasaporte/${token}`); paso('Ver pasaporte compartido', r.estado === 200, `ocupación ${r.json.ocupacion?.nombre_simple ?? r.json.ocupacion ?? '?'}`, r.s); }
cookie = '';
r = await llamar('POST', '/recuperacion', { identificador: tel });
const codigo = r.json.codigo_demo ?? r.json.codigo ?? r.json.demo?.codigo;
paso('Pedir código de recuperación', r.estado === 200, codigo ? 'código mostrado (modo demo)' : JSON.stringify(r.json).slice(0, 120), r.s);
if (codigo) {
  r = await llamar('POST', '/recuperacion/confirmar', { identificador: tel, codigo, clave: 'Nueva-clave-2026' });
  paso('Confirmar código y nueva clave', r.estado === 200 && !!r.json.usuario, r.json.usuario ? 'clave cambiada y sesión abierta' : JSON.stringify(r.json).slice(0, 100), r.s);
}

const fallas = pasos.filter((p) => !p.ok).length;
console.log(`\n${pasos.length - fallas} de ${pasos.length} pasos bien`);
process.exit(fallas ? 1 : 0);
