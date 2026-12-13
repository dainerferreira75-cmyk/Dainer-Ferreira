-- Esquema oficial de Mi Portal para PostgreSQL en Neon
-- Ejecuta este script en el SQL Editor de Neon si deseas inicializar las tablas manualmente.
-- El servidor también ejecuta CREATE TABLE IF NOT EXISTS automáticamente al conectarse.

CREATE TABLE IF NOT EXISTS usuarios (
  id BIGSERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  correo VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  creado_en TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS inicios_sesion (
  id BIGSERIAL PRIMARY KEY,
  usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  fecha_hora TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_inicios_sesion_usuario_fecha
  ON inicios_sesion (usuario_id, fecha_hora DESC);
