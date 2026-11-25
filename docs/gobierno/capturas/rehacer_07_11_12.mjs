// Rehace las capturas 07, 11 y 12 de docs/gobierno/capturas (25-11-2026) con personas y empresas ficticias.
// Los RUC de las empresas (20999999990 y 20999999981) pasan el dígito verificador pero están muy por encima de los
// que SUNAT ha asignado, y la dirección es https://purichamba.example (nombre reservado para ejemplos, RFC 2606).
// Uso, en una carpeta aparte (no se agrega playwright-core al proyecto):
//   npm i playwright-core
//   app con IA_MODO=sin_ia, URL_PUBLICA=https://purichamba.example, una base vacía y la cuenta
//   CLAVE_NUEVA='Equipo-MTPE-2026' npm run cuenta:mtpe -- equipo.mtpe@purichamba.example admin
//   APP=http://127.0.0.1:3102 node rehacer_07_11_12.mjs <carpeta de salida>
import { chromium } from 'playwright-core';

const BASE = process.env.APP || 'http://127.0.0.1:3000';
const SALIDA = process.argv[2];
const navegador = await chromium.launch({ executablePath: process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome' });
const nuevoContexto = () => navegador.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, locale: 'es-PE' });
const ok = async (r, que) => { if (!r.ok()) throw new Error(`${que}: ${r.status()} ${await r.text()}`); return r.json(); };

// Dígito verificador del RUC (módulo 11, como app/api/src/ruc.js)
const ruc = (diez) => diez + ((11 - ([5, 4, 3, 2, 7, 6, 5, 4, 3, 2].reduce((s, p, i) => s + p * Number(diez[i]), 0) % 11)) % 10);

// --- 07: Mi cuenta de una persona ficticia con su pasaporte y el QR para el empleador
const persona = await nuevoContexto();
const perfil = await ok(await persona.request.post(`${BASE}/api/perfiles`, {
  data: { ocupacion_id: 'cajero', descripcion: 'Cobro en efectivo y con tarjeta, doy el vuelto y cuadro la caja al cerrar.', region: 'Lima' },
}), 'perfil');
await ok(await persona.request.put(`${BASE}/api/perfiles/${perfil.perfil_id}/respuestas`, {
  data: { respuestas: perfil.competencias.map((c) => ({ competencia_id: c.id, respuesta: 'si' })) },
}), 'respuestas');
await ok(await persona.request.post(`${BASE}/api/cuentas`, {
  data: { telefono: '912345600', nombre: 'Rosa (ficticia)', clave: 'Rosa-ficticia-2026', acepta_privacidad: true, perfil_id: perfil.perfil_id },
}), 'cuenta');
const p1 = await persona.newPage();
await p1.goto(`${BASE}/#/mi-cuenta`);
await p1.getByText('Mostrar QR para el empleador').first().click();
await p1.getByText('Descargar el QR').first().waitFor();
await p1.waitForTimeout(400);
await p1.screenshot({ path: `${SALIDA}/07_mi_cuenta_perfil.png`, fullPage: true });

// --- Empresas ficticias: una por verificar y otra verificada por el MTPE
const rucPendiente = ruc('2099999999');
const rucVerificada = ruc('2099999998');
const empresa = await nuevoContexto();
for (const [r, razon] of [[rucPendiente, 'Comercial Ejemplo SAC (ficticia)'], [rucVerificada, 'Servicios Demo SAC (ficticia)']]) {
  await ok(await empresa.request.post(`${BASE}/api/empresas`, { data: { ruc: r, razon_social: razon, region: 'Lima', correo: 'empleos@purichamba.example' } }), `empresa ${r}`);
}
const mtpe = await nuevoContexto();
await ok(await mtpe.request.post(`${BASE}/api/sesion`, { data: { identificador: 'equipo.mtpe@purichamba.example', clave: 'Equipo-MTPE-2026' } }), 'sesión MTPE');
const lista = await ok(await mtpe.request.get(`${BASE}/api/admin/empresas`), 'empresas');
const filas = Array.isArray(lista) ? lista : lista.empresas;
const aVerificar = filas.find((e) => e.ruc === rucVerificada);
await ok(await mtpe.request.post(`${BASE}/api/admin/empresas/${aVerificar.id}/verificacion`, {
  data: { decision: 'verificada', estado: 'verificada', nota: 'Revisado en la consulta RUC de SUNAT (empresa ficticia de prueba)' },
}), 'verificar');

// --- 11: Panel del MTPE
const p2 = await mtpe.newPage();
await p2.goto(`${BASE}/#/mtpe`);
await p2.getByText(rucPendiente, { exact: false }).first().waitFor();
await p2.waitForTimeout(400);
await p2.screenshot({ path: `${SALIDA}/11_panel_mtpe_verificacion.png`, fullPage: true });

// --- 12: QR que lleva a la app
await p2.goto(`${BASE}/#/qr`);
await p2.getByText('https://purichamba.example').first().waitFor();
await p2.waitForTimeout(400);
await p2.screenshot({ path: `${SALIDA}/12_qr_app.png`, fullPage: true });

await navegador.close();
console.log(`✓ capturas 07, 11 y 12 en ${SALIDA} · RUC ficticios ${rucPendiente} y ${rucVerificada}`);
