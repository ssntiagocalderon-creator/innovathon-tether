-- Cuentas, sesiones, recuperación de cuenta, verificación de empresas y auditoría (D-077 a D-081, plan v0.81).
-- Se aplica después de 001_esquema.sql con: npm run db:esquema   (desde app/api). Es idempotente.
--
-- Principios (Ley 29733 y su reglamento, DS 016-2024-JUS; ver docs/gobierno/02_MARCO_LEGAL.md):
--   * Minimización: la cuenta pide solo correo o celular (uno basta) y una clave. Sin DNI, sin dirección.
--   * La clave nunca se guarda: solo su hash scrypt con sal propia.
--   * Los tokens de sesión y los códigos de recuperación se guardan como hash SHA-256, nunca en claro.
--   * La persona puede descargar sus datos y borrar su cuenta (derechos ARCO).

-- Cuenta de una persona, de un verificador del MTPE o de un administrador.
CREATE TABLE IF NOT EXISTS usuarios (
  id                  uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  correo              text UNIQUE,                 -- en minúsculas
  telefono            text UNIQUE,                 -- celular peruano normalizado: +519XXXXXXXX
  nombre              text,                        -- opcional: cómo quiere que la app la llame
  clave_hash          text NOT NULL,               -- scrypt$N$r$p$sal$hash (src/claves.js)
  rol                 text NOT NULL DEFAULT 'persona' CHECK (rol IN ('persona', 'verificador', 'admin')),
  acepta_privacidad_en timestamptz NOT NULL,       -- consentimiento informado (art. 5 y 13 de la Ley 29733)
  intentos_fallidos   integer NOT NULL DEFAULT 0,
  bloqueado_hasta     timestamptz,                 -- tras 5 intentos fallidos, 15 minutos
  creado_en           timestamptz NOT NULL DEFAULT now(),
  actualizado_en      timestamptz NOT NULL DEFAULT now(),
  CHECK (correo IS NOT NULL OR telefono IS NOT NULL)
);

-- Sesiones: el navegador guarda el token en una cookie HttpOnly; aquí solo queda su hash.
CREATE TABLE IF NOT EXISTS sesiones (
  token_hash  text PRIMARY KEY,
  usuario_id  uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  creado_en   timestamptz NOT NULL DEFAULT now(),
  expira_en   timestamptz NOT NULL
);
CREATE INDEX IF NOT EXISTS sesiones_usuario_idx ON sesiones(usuario_id);

-- Códigos de recuperación de cuenta (6 dígitos, 15 minutos, 5 intentos, un solo uso).
CREATE TABLE IF NOT EXISTS recuperaciones (
  id           serial PRIMARY KEY,
  usuario_id   uuid NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  canal        text NOT NULL CHECK (canal IN ('correo', 'sms')),
  codigo_hash  text NOT NULL,
  intentos     integer NOT NULL DEFAULT 0,
  expira_en    timestamptz NOT NULL,
  usado_en     timestamptz,
  creado_en    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS recuperaciones_usuario_idx ON recuperaciones(usuario_id);

-- Bandeja de salida del modo de desarrollo (NOTIFICADOR=consola o demo). En producción, los mensajes salen por la
-- pasarela de correo y SMS del Estado o del proveedor contratado y esta tabla no se usa.
CREATE TABLE IF NOT EXISTS mensajes_salientes (
  id         serial PRIMARY KEY,
  canal      text NOT NULL,
  destino    text NOT NULL,
  asunto     text,
  cuerpo     text NOT NULL,
  creado_en  timestamptz NOT NULL DEFAULT now()
);

-- Los perfiles (pasaportes) pueden quedar a nombre de una cuenta. Sin cuenta siguen funcionando (D-077).
ALTER TABLE perfiles ADD COLUMN IF NOT EXISTS usuario_id uuid REFERENCES usuarios(id) ON DELETE CASCADE;
CREATE INDEX IF NOT EXISTS perfiles_usuario_idx ON perfiles(usuario_id);

-- Verificación de empresas (D-080): la hace una persona verificadora del MTPE, con el padrón de SUNAT como evidencia.
ALTER TABLE empresas ADD COLUMN IF NOT EXISTS verificacion_estado text NOT NULL DEFAULT 'pendiente';
ALTER TABLE empresas DROP CONSTRAINT IF EXISTS empresas_verificacion_estado_check;
ALTER TABLE empresas ADD CONSTRAINT empresas_verificacion_estado_check
  CHECK (verificacion_estado IN ('pendiente', 'verificada', 'rechazada'));
ALTER TABLE empresas ADD COLUMN IF NOT EXISTS verificacion_nota text;
ALTER TABLE empresas ADD COLUMN IF NOT EXISTS verificacion_fuente text;   -- p. ej. 'Padrón reducido SUNAT 2026-11-20'
ALTER TABLE empresas ADD COLUMN IF NOT EXISTS verificada_por uuid REFERENCES usuarios(id) ON DELETE SET NULL;
ALTER TABLE empresas ADD COLUMN IF NOT EXISTS verificada_en timestamptz;

-- Copia local del padrón reducido de SUNAT (público). Se carga con: npm run padron:importar -- <archivo>
CREATE TABLE IF NOT EXISTS padron_sunat (
  ruc          text PRIMARY KEY,
  razon_social text NOT NULL,
  estado       text NOT NULL,         -- ACTIVO, BAJA DE OFICIO, SUSPENSION TEMPORAL, ...
  condicion    text NOT NULL,         -- HABIDO, NO HABIDO, NO HALLADO, ...
  cargado_en   timestamptz NOT NULL DEFAULT now()
);

-- Bitácora de acciones sensibles (verificar empresas, borrar cuentas, cambiar roles). Sin contenido personal.
CREATE TABLE IF NOT EXISTS auditoria (
  id          bigserial PRIMARY KEY,
  usuario_id  uuid,                   -- quién lo hizo (sin FK: el registro sobrevive aunque se borre la cuenta)
  accion      text NOT NULL,
  objeto      text,
  detalle     jsonb,
  creado_en   timestamptz NOT NULL DEFAULT now()
);
