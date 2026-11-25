// Claves, tokens e identificadores de las cuentas (D-077). Solo librería estándar de Node (node:crypto).
//   - La clave se guarda como hash scrypt con sal aleatoria de 16 bytes: scrypt$N$r$p$sal$hash (base64url).
//   - Los tokens de sesión y los códigos de recuperación se guardan como SHA-256: si alguien copia la base,
//     no puede usarlos.
import { createHash, randomBytes, randomInt, scrypt, timingSafeEqual } from 'node:crypto';

const N = 16384;
const R = 8;
const P = 1;
const LARGO = 64;

const scryptAsync = (clave, sal, n, r, p) => new Promise((resolver, rechazar) => {
  scrypt(clave, sal, LARGO, { N: n, r, p, maxmem: 64 * 1024 * 1024 }, (error, hash) => (error ? rechazar(error) : resolver(hash)));
});

/** Hash de una clave para guardarlo en usuarios.clave_hash. */
export const hashClave = async (clave) => {
  const sal = randomBytes(16);
  const hash = await scryptAsync(String(clave).normalize('NFKC'), sal, N, R, P);
  return `scrypt$${N}$${R}$${P}$${sal.toString('base64url')}$${hash.toString('base64url')}`;
};

/** true si la clave corresponde al hash guardado. Compara en tiempo constante. */
export const verificarClave = async (clave, guardado) => {
  const partes = String(guardado || '').split('$');
  if (partes.length !== 6 || partes[0] !== 'scrypt') return false;
  const [, n, r, p, sal, hash] = partes;
  const esperado = Buffer.from(hash, 'base64url');
  const calculado = await scryptAsync(String(clave).normalize('NFKC'), Buffer.from(sal, 'base64url'), Number(n), Number(r), Number(p));
  return esperado.length === calculado.length && timingSafeEqual(esperado, calculado);
};

/** Un hash que no corresponde a ninguna clave: se verifica igual cuando la cuenta no existe, para no delatarla por el tiempo. */
export const HASH_SENUELO = 'scrypt$16384$8$1$AAAAAAAAAAAAAAAAAAAAAA$AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';

export const sha256 = (texto) => createHash('sha256').update(String(texto)).digest('hex');

/** Token de sesión aleatorio (256 bits). */
export const nuevoToken = () => randomBytes(32).toString('base64url');

/** Código de recuperación de 6 dígitos. */
export const nuevoCodigo = () => String(randomInt(0, 1_000_000)).padStart(6, '0');

/**
 * Motivo por el que una clave no sirve, o null. Pensado para personas que usan poco la tecnología:
 * se pide largo, no símbolos raros, y se rechazan las claves más obvias.
 */
const OBVIAS = new Set(['12345678', '123456789', '1234567890', '87654321', 'contraseña', 'contrasena', 'password', 'qwertyui', '11111111', '00000000', 'purichamba']);
export const errorDeClave = (clave) => {
  const c = typeof clave === 'string' ? clave : '';
  if (c.length < 8) return 'La clave debe tener al menos 8 caracteres';
  if (c.length > 128) return 'La clave es demasiado larga';
  if (OBVIAS.has(c.toLowerCase()) || /^(.)\1+$/.test(c)) return 'Esa clave es muy fácil de adivinar: prueba con una frase corta';
  return null;
};

const CORREO = /^[^\s@]{1,64}@[^\s@]+\.[^\s@]{2,}$/;

/** Correo en minúsculas, o null si no es válido. */
export const normalizarCorreo = (valor) => {
  const c = typeof valor === 'string' ? valor.trim().toLowerCase() : '';
  return c.length <= 200 && CORREO.test(c) ? c : null;
};

/** Celular peruano como +519XXXXXXXX (9 dígitos que empiezan con 9), o null. Acepta espacios, guiones y +51. */
export const normalizarTelefono = (valor) => {
  const digitos = typeof valor === 'string' || typeof valor === 'number' ? String(valor).replace(/[\s\-().]/g, '') : '';
  const sinPais = digitos.replace(/^(\+?51)(?=9\d{8}$)/, '');
  return /^9\d{8}$/.test(sinPais) ? `+51${sinPais}` : null;
};

/** La persona entra con su correo o su celular: devuelve { correo } o { telefono }, o null. */
export const leerIdentificador = (valor) => {
  const texto = typeof valor === 'string' ? valor.trim() : '';
  if (texto.includes('@')) {
    const correo = normalizarCorreo(texto);
    return correo ? { correo } : null;
  }
  const telefono = normalizarTelefono(texto);
  return telefono ? { telefono } : null;
};

/** "+51987654321" → "+51 ••• ••• 321"; "ana@correo.pe" → "a••@correo.pe". Para mostrar a dónde se envió el código. */
export const enmascarar = ({ correo, telefono }) => {
  if (correo) {
    const [usuario, dominio] = correo.split('@');
    return `${usuario[0]}${'•'.repeat(Math.max(2, usuario.length - 1))}@${dominio}`;
  }
  return telefono ? `+51 ••• ••• ${telefono.slice(-3)}` : '';
};
