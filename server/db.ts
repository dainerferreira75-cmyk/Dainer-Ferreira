import { Pool } from 'pg';

let pool: Pool | null = null;
let schemaReadyPromise: Promise<void> | null = null;

export function isDatabaseConfigured(): boolean {
  const url = process.env.DATABASE_URL?.trim();
  return Boolean(url && url !== 'MY_DATABASE_URL');
}

export function getPool(): Pool {
  const connectionString = process.env.DATABASE_URL?.trim();
  if (!connectionString || connectionString === 'MY_DATABASE_URL') {
    throw new DatabaseNotConfiguredError();
  }

  if (!pool) {
    const needsSsl =
      connectionString.includes('neon.tech') ||
      connectionString.includes('sslmode=require') ||
      process.env.NODE_ENV === 'production';

    pool = new Pool({
      connectionString,
      max: 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 10000,
      ssl: needsSsl ? { rejectUnauthorized: false } : undefined,
    });
  }

  return pool;
}

export async function ensureSchema(): Promise<void> {
  const db = getPool();
  if (!schemaReadyPromise) {
    schemaReadyPromise = (async () => {
      await db.query(`
        CREATE TABLE IF NOT EXISTS usuarios (
          id BIGSERIAL PRIMARY KEY,
          nombre VARCHAR(100) NOT NULL,
          correo VARCHAR(150) UNIQUE NOT NULL,
          password_hash TEXT NOT NULL,
          creado_en TIMESTAMPTZ DEFAULT NOW()
        );
      `);
      await db.query(`
        CREATE TABLE IF NOT EXISTS inicios_sesion (
          id BIGSERIAL PRIMARY KEY,
          usuario_id BIGINT NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
          fecha_hora TIMESTAMPTZ DEFAULT NOW()
        );
      `);
      await db.query(`
        CREATE INDEX IF NOT EXISTS idx_inicios_sesion_usuario_fecha
          ON inicios_sesion (usuario_id, fecha_hora DESC);
      `);
    })().catch((err) => {
      schemaReadyPromise = null;
      throw err;
    });
  }
  await schemaReadyPromise;
}

export class DatabaseNotConfiguredError extends Error {
  constructor() {
    super(
      'La base de datos Neon aún no está conectada. Ejecuta "neon login" y "neon deploy" o configura DATABASE_URL en tus variables de entorno.'
    );
    this.name = 'DatabaseNotConfiguredError';
  }
}
