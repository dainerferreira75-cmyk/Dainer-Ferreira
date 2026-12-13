import bcrypt from 'bcryptjs';
import cookieParser from 'cookie-parser';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import {
  SESSION_COOKIE_NAME,
  clearSessionCookie,
  setSessionCookie,
  verifyCsrfProtection,
  verifySessionToken,
} from './auth.ts';
import {
  DatabaseNotConfiguredError,
  ensureSchema,
  getPool,
  isDatabaseConfigured,
} from './db.ts';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface UsuarioRow {
  id: string | number;
  nombre: string;
  correo: string;
  password_hash?: string;
  creado_en: string;
}

interface InicioSesionRow {
  id: string | number;
  fecha_hora: string;
}

export function createApiApp() {
  const app = express();
  app.set('trust proxy', 1);

  app.use(express.json({ limit: '64kb' }));
  app.use(cookieParser());

  app.use('/api', (req: Request, res: Response, next: NextFunction) => {
    res.setHeader('Cache-Control', 'no-store');
    if (!verifyCsrfProtection(req)) {
      res.status(403).json({
        error: 'Solicitud rechazada por verificación de origen.',
      });
      return;
    }
    next();
  });

  app.get('/api/health', async (_req: Request, res: Response) => {
    if (!isDatabaseConfigured()) {
      res.status(200).json({
        ok: true,
        databaseConnected: false,
        message:
          'DATABASE_URL no configurada todavía. Ejecuta neon login y neon deploy o configura DATABASE_URL.',
      });
      return;
    }

    try {
      await ensureSchema();
      const db = getPool();
      await db.query('SELECT 1');
      res.status(200).json({
        ok: true,
        databaseConnected: true,
      });
    } catch {
      res.status(200).json({
        ok: true,
        databaseConnected: false,
        message: 'No se pudo conectar con PostgreSQL de Neon.',
      });
    }
  });

  app.post('/api/auth/register', async (req: Request, res: Response) => {
    try {
      const rawNombre = typeof req.body?.nombre === 'string' ? req.body.nombre.trim() : '';
      const rawCorreo =
        typeof req.body?.correo === 'string' ? req.body.correo.trim().toLowerCase() : '';
      const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';

      if (rawNombre.length < 2 || rawNombre.length > 100) {
        res.status(400).json({
          error: 'El nombre completo debe tener entre 2 y 100 caracteres.',
        });
        return;
      }

      if (!EMAIL_REGEX.test(rawCorreo) || rawCorreo.length > 150) {
        res.status(400).json({
          error: 'Ingresa un correo electrónico válido.',
        });
        return;
      }

      if (rawPassword.length < 8 || rawPassword.length > 128) {
        res.status(400).json({
          error: 'La contraseña debe tener entre 8 y 128 caracteres.',
        });
        return;
      }

      await ensureSchema();
      const db = getPool();

      const existing = await db.query<{ id: string }>(
        'SELECT id FROM usuarios WHERE correo = $1 LIMIT 1',
        [rawCorreo]
      );

      if (existing.rows.length > 0) {
        res.status(409).json({
          error: 'Ya existe una cuenta registrada con este correo electrónico.',
        });
        return;
      }

      const passwordHash = await bcrypt.hash(rawPassword, 12);

      const inserted = await db.query<UsuarioRow>(
        `INSERT INTO usuarios (nombre, correo, password_hash)
         VALUES ($1, $2, $3)
         RETURNING id, nombre, correo, creado_en`,
        [rawNombre, rawCorreo, passwordHash]
      );

      const user = inserted.rows[0];
      const userId = Number(user.id);

      setSessionCookie(req, res, {
        id: userId,
        nombre: user.nombre,
        correo: user.correo,
      });

      res.status(201).json({
        user: {
          id: userId,
          nombre: user.nombre,
          correo: user.correo,
          creadoEn: user.creado_en,
        },
        ultimoAcceso: null,
        totalAccesos: 0,
        historialAccesos: [],
      });
    } catch (err) {
      if (err instanceof DatabaseNotConfiguredError) {
        res.status(503).json({
          error: err.message,
          code: 'DB_NOT_CONFIGURED',
        });
        return;
      }
      const pgCode = (err as { code?: string })?.code;
      if (pgCode === '23505') {
        res.status(409).json({
          error: 'Ya existe una cuenta registrada con este correo electrónico.',
        });
        return;
      }
      console.error('Error en registro:', err);
      res.status(500).json({
        error: 'No se pudo completar el registro en este momento.',
      });
    }
  });

  app.post('/api/auth/login', async (req: Request, res: Response) => {
    try {
      const rawCorreo =
        typeof req.body?.correo === 'string' ? req.body.correo.trim().toLowerCase() : '';
      const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';

      if (!EMAIL_REGEX.test(rawCorreo) || rawPassword.length === 0) {
        res.status(400).json({
          error: 'Ingresa tu correo electrónico y contraseña.',
        });
        return;
      }

      await ensureSchema();
      const db = getPool();

      const found = await db.query<UsuarioRow>(
        `SELECT id, nombre, correo, password_hash, creado_en
         FROM usuarios
         WHERE correo = $1
         LIMIT 1`,
        [rawCorreo]
      );

      const user = found.rows[0];
      if (!user || !user.password_hash) {
        res.status(401).json({
          error: 'Correo o contraseña incorrectos.',
        });
        return;
      }

      const passwordMatches = await bcrypt.compare(rawPassword, user.password_hash);
      if (!passwordMatches) {
        res.status(401).json({
          error: 'Correo o contraseña incorrectos.',
        });
        return;
      }

      const userId = Number(user.id);

      const loginInsert = await db.query<InicioSesionRow>(
        `INSERT INTO inicios_sesion (usuario_id)
         VALUES ($1)
         RETURNING id, fecha_hora`,
        [userId]
      );

      const currentLogin = loginInsert.rows[0];

      const historyResult = await db.query<InicioSesionRow>(
        `SELECT id, fecha_hora
         FROM inicios_sesion
         WHERE usuario_id = $1
         ORDER BY fecha_hora DESC
         LIMIT 15`,
        [userId]
      );

      const countResult = await db.query<{ total: string }>(
        `SELECT COUNT(*)::text AS total
         FROM inicios_sesion
         WHERE usuario_id = $1`,
        [userId]
      );

      setSessionCookie(req, res, {
        id: userId,
        nombre: user.nombre,
        correo: user.correo,
      });

      res.status(200).json({
        user: {
          id: userId,
          nombre: user.nombre,
          correo: user.correo,
          creadoEn: user.creado_en,
        },
        ultimoAcceso: currentLogin.fecha_hora,
        totalAccesos: Number(countResult.rows[0]?.total ?? 1),
        historialAccesos: historyResult.rows.map((row) => ({
          id: Number(row.id),
          fechaHora: row.fecha_hora,
        })),
      });
    } catch (err) {
      if (err instanceof DatabaseNotConfiguredError) {
        res.status(503).json({
          error: err.message,
          code: 'DB_NOT_CONFIGURED',
        });
        return;
      }
      console.error('Error en inicio de sesión:', err);
      res.status(500).json({
        error: 'No se pudo iniciar sesión en este momento.',
      });
    }
  });

  app.post('/api/auth/logout', (req: Request, res: Response) => {
    clearSessionCookie(req, res);
    res.status(200).json({ ok: true });
  });

  app.get('/api/portal/me', async (req: Request, res: Response) => {
    const token = req.cookies?.[SESSION_COOKIE_NAME] as string | undefined;
    const session = verifySessionToken(token);

    if (!session) {
      res.status(401).json({
        error: 'Sesión no iniciada o expirada.',
      });
      return;
    }

    if (!isDatabaseConfigured()) {
      res.status(503).json({
        error:
          'La base de datos Neon aún no está conectada. Configura DATABASE_URL para consultar tu perfil.',
        code: 'DB_NOT_CONFIGURED',
      });
      return;
    }

    try {
      await ensureSchema();
      const db = getPool();

      const found = await db.query<UsuarioRow>(
        `SELECT id, nombre, correo, creado_en
         FROM usuarios
         WHERE id = $1
         LIMIT 1`,
        [session.uid]
      );

      const user = found.rows[0];
      if (!user) {
        clearSessionCookie(req, res);
        res.status(401).json({
          error: 'Tu cuenta ya no se encuentra disponible.',
        });
        return;
      }

      const historyResult = await db.query<InicioSesionRow>(
        `SELECT id, fecha_hora
         FROM inicios_sesion
         WHERE usuario_id = $1
         ORDER BY fecha_hora DESC
         LIMIT 15`,
        [session.uid]
      );

      const countResult = await db.query<{ total: string }>(
        `SELECT COUNT(*)::text AS total
         FROM inicios_sesion
         WHERE usuario_id = $1`,
        [session.uid]
      );

      const historial = historyResult.rows.map((row) => ({
        id: Number(row.id),
        fechaHora: row.fecha_hora,
      }));

      res.status(200).json({
        user: {
          id: Number(user.id),
          nombre: user.nombre,
          correo: user.correo,
          creadoEn: user.creado_en,
        },
        ultimoAcceso: historial[0]?.fechaHora ?? null,
        totalAccesos: Number(countResult.rows[0]?.total ?? 0),
        historialAccesos: historial,
      });
    } catch (err) {
      console.error('Error al consultar perfil:', err);
      res.status(500).json({
        error: 'No se pudo consultar tu información en Neon.',
      });
    }
  });

  return app;
}
