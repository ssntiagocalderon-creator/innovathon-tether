// Genera el QR que lleva a la app (D-081), en SVG y PNG, para afiches, volantes y los centros de empleo del MTPE.
// Uso: npm run qr -- <url pública de la app> [carpeta de salida]
//   npm run qr -- https://purichamba.trabajo.gob.pe ../../docs/gobierno/qr
// La URL de ejemplo es hipotética: el dominio oficial lo asigna el MTPE (docs/gobierno/01_ARQUITECTURA.md).
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import QRCode from 'qrcode';

const [url, carpeta = '../../docs/gobierno/qr'] = process.argv.slice(2);
if (!/^https:\/\//.test(url || '')) {
  console.error('Uso: npm run qr -- https://<dirección pública de la app> [carpeta de salida]');
  process.exit(1);
}
const salida = resolve(carpeta);
mkdirSync(salida, { recursive: true });
// Corrección de errores alta (H): el QR se sigue leyendo aunque el afiche esté gastado o con un logo encima.
const opciones = { errorCorrectionLevel: 'H', margin: 2, color: { dark: '#1b1f24', light: '#ffffff' } };
writeFileSync(join(salida, 'purichamba-qr.svg'), await QRCode.toString(url, { ...opciones, type: 'svg' }));
await QRCode.toFile(join(salida, 'purichamba-qr.png'), url, { ...opciones, width: 1024 });
writeFileSync(join(salida, 'URL.txt'), `${url}\n`);
console.log(`✓ QR de ${url} en ${salida}`);
